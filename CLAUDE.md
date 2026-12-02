# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Tydee is a mobile-first envelope-style expense and savings tracker. Users create account "envelopes" (Budget, Savings, Emergency Fund), split income across them with a percentage template, and log expenses against the envelope they came from. Balances are always computed from allocations, adjustments, transfers, and expenses — never stored — so editing or deleting an entry cannot leave a stale balance behind.

The .NET 10 minimal API serves JSON under `api/v1/...`; the Next.js client in `src/Web.Client` is a separate app with a BFF for auth cookies. PostgreSQL is the only database.

## Commands

Run from the repository root unless noted.

```bash
dotnet build tydee.slnx
dotnet test tydee.slnx
dotnet test tydee.slnx --filter FullyQualifiedName~CreateIncomeCommandHandlerTests
dotnet run --project src/Web.Api                     # http://localhost:5000, Swagger at /swagger

docker compose up -d postgres                        # PostgreSQL on 5432
docker compose up -d seq                             # optional logs at http://localhost:8081
docker compose down

dotnet ef migrations add <Name> --project src/Infrastructure --startup-project src/Web.Api
dotnet ef database update --project src/Infrastructure --startup-project src/Web.Api

npm --prefix src/Web.Client run dev                  # http://localhost:3000
npm --prefix src/Web.Client run build
npm --prefix src/Web.Client run lint                 # ESLint
npm --prefix src/Web.Client run typecheck            # tsc --noEmit
npm --prefix src/Web.Client test                     # Vitest
npm --prefix src/Web.Client test -- lib/utils/currency.test.ts
npm --prefix tests/e2e test                          # Playwright (Docker + Chromium)
```

Local setup needs `ConnectionStrings:Database`, `Jwt:Secret`, and `EmailVerification:CodeSecret` (each at least 32 characters; the last keys the HMAC of verification codes, and the API will not start without it). They come from `src/Web.Api/appsettings.Development.json` (gitignored, contains secrets) or user secrets. Start PostgreSQL with `docker compose up -d postgres` (compose reads `TYDEE_DB_PASSWORD` from the gitignored `.env`, which `scripts/link-worktree-env.ps1` creates once in the main checkout), then `dotnet run --project src/Web.Api`; migrations apply on every startup.

## Architecture

```
src/SharedKernel    Result, Error, ErrorType, ValidationError, Entity, domain events, IDateTimeProvider (leaf)
src/Domain          entities, error catalogs, domain events; depends on SharedKernel
src/Contracts       flat HTTP request/response DTOs; leaf, no Tydee references
src/Application     commands, queries, handlers, validators, result records, abstractions; depends on Domain + SharedKernel (+ EF Core)
src/Infrastructure  EF Core/Npgsql, JWT, password hashing, SMTP; depends on Application
src/Web.Api         ASP.NET Core minimal API host and IEndpoint classes; depends on Contracts + Infrastructure
src/Web.Client      Next.js 16 App Router client (not in the solution)
tests/Tests         xUnit handler and architecture tests
tests/e2e           Playwright suite
```

Dependency direction is inward only and enforced by `tests/Tests/Architecture/LayerTests.cs`. `Contracts` and `SharedKernel` are leaves. `Application` deliberately references EF Core and exposes `IApplicationDbContext` with `DbSet<T>` properties — do not add a repository abstraction just for purity. `Infrastructure` must not reference `Contracts`. Web endpoints must not reference `Domain`.

Request flow: an `IEndpoint` class under `src/Web.Api/Endpoints/<Model>/` binds a Contracts request, reads `IUserContext.UserId`, builds a command or query, and calls `ICommandHandler`/`IQueryHandler`. Scrutor discovers handlers in `Application/DependencyInjection.cs` and wraps them: `LoggingDecorator` is outermost for commands and queries; `ValidationDecorator` is inner and wraps commands only. Handlers take `IApplicationDbContext` and `IDateTimeProvider`, perform the work, and return Application result records. Each endpoint maps those records to Contracts DTOs by hand. `ResultExtensions.Match` turns success into `Results.Ok`/`Results.NoContent` and failure into `CustomResults.Problem`.

Creates return `200 { id }`; updates and deletes return `204`. Endpoint paths are hard-coded `api/v1/...` and tagged through `Endpoints/Tags.cs`.

Errors: expected failures use `Result`/`Error`/`ErrorType` from `SharedKernel`, with catalogs such as `AccountErrors`, `IncomeErrors`, and `UserErrors`. `CustomResults.Problem` maps `ErrorType` to the HTTP status and puts `Error.Code` in `ProblemDetails.title`. Validation failures use `ValidationError` and appear under `extensions.errors`. `GlobalExceptionHandler` is the safety net and turns malformed requests into 400s and everything else into an opaque 500.

## Persistence

- `IApplicationDbContext` in Application is the persistence boundary. `ApplicationDbContext` in Infrastructure implements it with EF Core 10, Npgsql, and `UseSnakeCaseNamingConvention`; the default schema is `public`.
- DbSets: `Users`, `RefreshTokens`, `Accounts`, `Incomes`, `IncomeAllocations`, `Expenses`, `RecurringExpenses`, `Adjustments`, `Transfers`, `Suggestions`, `PendingEmails`. Entity configurations live beside each area under `src/Infrastructure/<Area>/`.
- `PendingEmails` is the outbox for account emails: forgot-password links (`PendingEmailKind.PasswordReset`) and verification resends (`VerificationResend`). The request path only inserts a row. `Web.Api/Workers/PendingEmailWorker` checks every 5 s for due rows, then drains up to 20 through `ProcessNextPendingEmailCommand`. Claims use `FOR UPDATE SKIP LOCKED` through `IApplicationDbContext.ClaimNextPendingEmailAsync`. A failed send backs off 30 s per attempt and is dropped after 5.
- Accepted trade-offs: delivery is at-least-once. The email goes out before the row delete and token save commit, so if that commit fails after the send, the row stays and the email is sent again. The SMTP send runs inside the claim transaction, so one connection and one row lock are held for the send; this is fine for a single worker at this volume. The worker's due-check calls `IApplicationDbContext` directly, skipping the handler layer, so an idle queue doesn't log a command pair every tick.
- Balances are computed in `Application/Accounts/BalanceCalculator.cs`: income allocations + adjustments + transfers in − transfers out − expenses, grouped per account. Never add a stored balance column.
- Migrations live in `src/Infrastructure/Database/Migrations` and are applied on every startup by `MigrationExtensions.ApplyMigrations()`.
- Domain events are raised on entities, collected in `ApplicationDbContext.SaveChangesAsync`, and dispatched after the save succeeds through `IDomainEventsDispatcher` (scoped handlers).
- `tests/e2e` starts its own disposable PostgreSQL container and database; it never touches the development database.

## Auth and security

- JWT access tokens last 15 minutes; refresh tokens last 7 days and are stored as SHA-256 hashes.
- The BFF keeps the refresh token in an httpOnly cookie that is a session cookie by default; ticking "Remember me" on the login page makes it persist for 7 days, recorded by an httpOnly `remember_me` companion cookie that the refresh route reads so rotation preserves the choice.
- Refresh tokens rotate on every use. Reusing a revoked token revokes every active session for that user (`TokenReuseDetected`). Password reset also revokes all active sessions. Logout (`POST api/v1/auth/logout`, called by the BFF with the refresh cookie) revokes every active session of that user, on every device. The client revokes first and clears local state only after the BFF confirms; a failed revoke keeps the cookie (503) so the user can retry. A second logout behind any in-flight refresh clears a cookie that refresh sets late.
- Login has no failed-attempt lockout. Each email gets a per-account budget per instance (`RateLimiting:User`, 10 attempts per 60 s, right or wrong) on top of the per-IP `auth` limit. Attempts over the budget get 429 with a ProblemDetails title `Users.TooManyAttempts`. The block clears once attempts stop, so a sustained wrong-password flood can keep that account's logins blocked, but it never locks the account. Admin-locked (`IsLocked`) and unknown accounts answer exactly like a wrong password.
- Email verification sends a 6-digit code that expires after 15 minutes and is spent after five wrong guesses across every code issued to the account. A resend inside a 60-second cooldown issues no new code; it only rebinds the browser. Registration returns a verification secret that only the registering browser can present: the BFF keeps it in the httpOnly `email_verification` cookie (path `/api/auth`, 15 minutes), and the API never sets cookies. The API stores only a SHA-256 of the secret and a keyed HMAC of the code. Verifying takes no password. A resend from a browser other than the one already bound to the account drops the registration password, so that account verifies with `hasPassword: false`. Password reset tokens expire after 1 hour, and a successful reset also verifies the account. Auth answers should not reveal account existence or state, timing included: login and register pay one hash on the unknown, locked, or already-registered paths; `ForgotPassword` and resend-verification only queue a row, so every address does the same request-time work. Register answers 200 for every address, sending an "already registered" email to existing ones. A reset token on an admin-locked account is refused and consumed.
- Passwords use ASP.NET Core Identity's `PasswordHasher`. The `Admin` policy requires the `Admin` role. `Admin:Emails` is authoritative: login and token refresh set `IsAdmin` to whether the email is on the list, so removing an address demotes that user on their next login or refresh. An access token keeps its role claim until it expires (up to 15 minutes).
- Rate limiting: a global fixed window, an `auth` policy on auth endpoints, a per-account login budget (`LoginAttemptLimiter`), and a `suggestion` policy. Configuration lives under `RateLimiting` in `appsettings.json`.
- The limiters count the client address that `ClientAddressMiddleware` sets before they run: `CF-Connecting-IP` when the TCP peer is inside `ClientAddress:TrustedNetworks`, otherwise the peer itself. Never enable `ASPNETCORE_FORWARDEDHEADERS_ENABLED`; it makes the API trust every sender's forwarded address.
- The anonymous endpoints that send email to an address from the request (`register`, `resend-verification`, `forgot-password`) refuse cross-site requests with 403 through `RejectCrossSiteRequestsFilter`. The filter refuses `Sec-Fetch-Site: cross-site`, and refuses any `Origin` not in `Cors:AllowedOrigins`, the same list that controls browser CORS. A missing header is allowed. Keep the client's origin in that list, or browser calls fail anyway. Keep the API and client on one registrable domain (`tydee-api` and `tydee`), or real browsers send `cross-site` and get refused. Bearer-protected endpoints need no such check, because browsers never attach an `Authorization` header cross-site. Login, verify-email, reset-password, refresh, and logout send no email and set no cookies, so a cross-site request to them gains nothing.
- CORS origins come from `Cors:AllowedOrigins`. Security headers (`nosniff`, `DENY`, `no-referrer`) are set in `UseSecurityHeaders`; HSTS is enabled outside Development; the Kestrel `Server` header is disabled.

## Client

- Next.js 16 App Router, React 19, Tailwind v4 with oklch tokens, Base UI shadcn (`base-nova`), TanStack Query, Zustand, axios.
- Routes: marketing `/`; auth `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`; app `/app`, `/log-expense`, `/accounts`, `/recurring`, `/recurring/[id]`, `/settings`, `/admin`, `/setup`; public legal pages under `/privacy`, `/terms`, and similar.
- Auth uses a BFF: `app/api/auth/*` route handlers keep the refresh token in an httpOnly `refresh_token` cookie and the verification secret in an httpOnly `email_verification` cookie; the browser holds only the short-lived access token in `lib/stores/authStore.ts`. The axios interceptor in `lib/api/client.ts` refreshes on 401 through `/api/auth/refresh`.
- Server data is fetched by `lib/api/<area>.ts` modules and wrapped in TanStack Query hooks under `lib/hooks/`. Zustand holds only local UI state: auth tokens, balance visibility, cookie consent.
- TanStack Query persists only queued offline writes (paused, registered mutations) to localStorage and replays them when the browser comes back online. Query data is never persisted. `providers/QueryProvider.tsx` registers replay functions through `registerReplay`; new offline-capable mutations must be registered there. A session that ends discards queued writes.
- The client is a PWA (`@serwist/next`) and is mobile-first: `AppShell` has a sticky header, bottom navigation, bottom-sheet entry forms, and a 375px-first layout. From `md` (768px) up, a left sidebar replaces the bottom navigation and the content widens to `max-w-5xl` at `lg`. Both navs render from `lib/navigation.ts`.
- `NEXT_PUBLIC_API_URL` is used by browser calls; `API_URL` is used server-side by the auth route handlers. `NEXT_PUBLIC_APP_URL` sets metadata; the API's `Smtp:FrontendUrl` builds the links in account emails (password reset and sign-in).

## Tests

- `dotnet test tydee.slnx` runs xUnit with Shouldly and NSubstitute. Handlers are constructed directly against an EF Core InMemory database (`TestDb.Create()`) and seeded with `Seed.User` / `Seed.Account`; fakes live in `TestInfrastructure/Fakes.cs`.
- InMemory does not enforce relational constraints or migrations. Do not rely on it to prove indexes, SQL behavior, or migration correctness; verify those on a throwaway PostgreSQL database.
- `tests/Tests/Architecture/LayerTests.cs` uses NetArchTest to enforce the layer rules and that endpoints are sealed and do not reference Domain.
- Vitest + React Testing Library tests are colocated with the client code as `*.test.ts(x)`; setup is `src/Web.Client/vitest.setup.ts`.
- Playwright runs against an isolated API on 5100 and client on 3100 with `ASPNETCORE_ENVIRONMENT=Testing`, a disposable PostgreSQL container, fake email, and `reuseExistingServer: false`. It must not reuse the developer servers on 5000/3000 or the development database.

## Conventions

- Minimal APIs only; no controllers or MediatR. CQRS uses Tydee's own `ICommand`/`IQuery` + handler interfaces, with Scrutor registration and decorators.
- Put HTTP request and response DTOs in `Contracts`; Application result records stay in Application and are mapped to Contracts in the endpoint.
- Expected failures return `Result<T>`; infrastructure failures may throw and are mapped by `GlobalExceptionHandler`. Never change an existing route, JSON field name, enum casing, `Error.Code`, cookie name, or migration without updating the client and tests.
- Persistence goes through `IApplicationDbContext`. `Contracts` and `SharedKernel` stay leaves; `Infrastructure` never references `Contracts`; endpoints never reference `Domain`.
- `TreatWarningsAsErrors`, nullable, and file-scoped namespaces are mandatory for all .NET projects; Sonar analyzers run in the build. Central package versions live in `Directory.Packages.props`.
- Use `IDateTimeProvider` for timestamps in application code so tests can substitute it.
- No hardcoded colors in client components; use the oklch tokens in `src/Web.Client/app/globals.css`. Render amounts through `Money` and `lib/utils/currency.ts`.
- Conventional Commits via the `/commit` skill; `guard-commit.mjs` blocks non-conforming messages. No attribution trailers.
- `CLAUDE.md` and `.claude/{settings.json,agents,hooks,skills}` are committed. `.claude/settings.local.json`, `.claude/plans/`, and `.claude/cache/` are local only.

## Agentic workflow

- Run the `verify` skill (`/verify`) before every commit: fast tier for a narrow edit, standard tier for code changes, full tier (adds Playwright) before a release.
- The `review` skill (`/review`) is the pre-commit checklist for this repo; run it on the working diff.
- The `create-issue` skill (`/create-issue`) files a GitHub issue as a bug, feature, or task: it verifies the claim with `code-explorer`, checks for duplicates, shows a preview, then creates it with `gh issue create` after confirmation.
- The `close-issue` skill (`/close-issue`) closes a resolved issue after the fix is merged and verified: it drafts a summary comment with commit or PR references, shows the exact comment and close reason, then comments and closes with `gh` after confirmation.
- The `cleanup-worktree` skill (`/cleanup-worktree`) removes a feature's worktree and local branch after its pull request has merged. It refuses unmerged, locked, or dirty worktrees and deletes the branch with `git branch -d` only.
- `/feature-dev` is the entry point for multi-layer features: it explores with `code-explorer`, designs with `code-architect` (plus the `frontend-design` skill for UI), builds with the slice skills, reviews with `code-reviewer` + `architecture-reviewer` + `ui-reviewer`, and finishes with `verify`, then offers `/commit` and, when an issue is tracked, `/close-issue`.
- Sub-agents: `code-explorer` traces existing slices, `code-architect` writes blueprints, `code-reviewer` checks bugs and simplicity, `architecture-reviewer` for layer and DI checks, `feature-builder` for multi-file vertical slices, `test-runner` to diagnose failures, `ui-reviewer` for accessibility and token usage.
- `add-api-endpoint` and `add-client-feature` encode the vertical-slice patterns used by the `IEndpoint` slices and the home/accounts screens; `code-architect` preloads both, and `code-reviewer` preloads `review`.
- `feature-dev`, `frontend-design`, and the `code-*` agents are vendored from the Claude plugins of the same name (Apache-2.0, licenses kept beside the skills) and customized for Tydee; the plugins are disabled in `.claude/settings.json` to avoid duplicate agents.

## Subdirectory instructions

| Path | Scope |
|---|---|
| `src/Web.Client/CLAUDE.md` | Next client state, tokens, API modules, offline behavior, tests |
| `tests/e2e/CLAUDE.md` | Playwright isolation rules |
