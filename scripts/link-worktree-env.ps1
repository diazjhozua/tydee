<#
.SYNOPSIS
Creates the local-only config files once in the main checkout and hard-links them into git worktrees.

.DESCRIPTION
These files are gitignored, so a new worktree starts without them:
  - .env                                       (compose: TYDEE_DB_PASSWORD, the dev database password)
  - src/Web.Api/appsettings.Development.json   (API: database connection, JWT secret)
  - src/Web.Client/.env.local                  (client: API and app URLs)

Steps:
  1. If a file is missing in the main checkout, create it with local dev defaults.
     The database password is random and shared by .env and appsettings.
     The JWT secret is random. Existing files are never overwritten.
  2. Hard-link each file into every worktree that does not already have it.
     A hard link needs no admin rights on the same drive, and an edit made in
     one place shows up everywhere.

An existing appsettings.Development.json keeps the password it already has. After a
new .env is created, change that password by hand and run ALTER USER (see README.md).

The API also reads user secrets, which every worktree shares because
src/Web.Api/Web.Api.csproj sets one UserSecretsId.

node_modules is never shared or linked. Each worktree installs its own copy with
`npm --prefix src/Web.Client install`. A junction into the main checkout's node_modules broke
`next dev` (Turbopack panics: "Symlink ... points out of the filesystem root"), and an install
in one session would rewrite packages for every other session sharing it.

.PARAMETER Worktree
Path to one worktree. It must be listed by `git worktree list`; any other path is refused
and nothing is linked. Omit it to link every worktree in `git worktree list`.

.EXAMPLE
powershell -ExecutionPolicy Bypass -File scripts\link-worktree-env.ps1

.EXAMPLE
powershell -ExecutionPolicy Bypass -File scripts\link-worktree-env.ps1 -Worktree .claude\worktrees\feat+12-something
#>
param(
    [string]$Worktree
)

$ErrorActionPreference = "Stop"

# `git worktree list` always prints the main checkout first.
$all = @(git worktree list --porcelain |
    Where-Object { $_ -like "worktree *" } |
    ForEach-Object { $_.Substring("worktree ".Length) })

$main = (Resolve-Path $all[0]).Path

# The database password lives in the gitignored .env that docker-compose.yml reads, and
# appsettings reuses it so the two always agree. It is hex only, so it needs no escaping
# in the connection string or in .env.
$envFile = Join-Path $main ".env"

if (Test-Path $envFile) {
    $envLine = Get-Content $envFile | Where-Object { $_ -like "TYDEE_DB_PASSWORD=*" } | Select-Object -First 1
    if (-not $envLine) {
        throw ".env exists but has no TYDEE_DB_PASSWORD line: $envFile"
    }
    $dbPassword = $envLine.Substring("TYDEE_DB_PASSWORD=".Length)
    if ($dbPassword -notmatch '^[0-9a-f]+$') {
        throw "TYDEE_DB_PASSWORD in .env must be non-empty lowercase hex: $envFile"
    }
} else {
    $dbPassword = [guid]::NewGuid().ToString("N")
}

# Local defaults.
$apiSettings = @'
{
  "ConnectionStrings": {
    "Database": "Host=localhost;Port=5432;Database=tydee;Username=tydee;Password=__DB_PASSWORD__"
  },
  "Jwt": {
    "Secret": "__JWT_SECRET__"
  }
}
'@

$clientEnv = @'
NEXT_PUBLIC_API_URL=http://localhost:5000
API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
'@

# GUIDs are random and work under PowerShell's constrained language mode,
# which blocks direct .NET crypto calls.
$jwtSecret = [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")

# .env is written as ASCII. Windows PowerShell 5.1's -Encoding utf8 adds a byte-order mark,
# which a dotenv file should not start with.
$localFiles = @(
    @{ Relative = ".env"; Content = "TYDEE_DB_PASSWORD=$dbPassword"; Encoding = "ascii" },
    @{ Relative = "src\Web.Api\appsettings.Development.json"; Content = $apiSettings.Replace("__DB_PASSWORD__", $dbPassword).Replace("__JWT_SECRET__", $jwtSecret); Encoding = "utf8" },
    @{ Relative = "src\Web.Client\.env.local"; Content = $clientEnv; Encoding = "utf8" }
)

# A new .env next to an existing API config means the two passwords can differ.
$warnPasswordMismatch = (-not (Test-Path $envFile)) -and (Test-Path (Join-Path $main "src\Web.Api\appsettings.Development.json"))

if ($Worktree) {
    # Only a worktree git lists may receive the secrets. git prints C:/ paths and Resolve-Path
    # prints C:\ paths, so both sides are normalized before comparing. String methods only:
    # constrained language mode blocks [System.IO.Path] calls.
    $requested = (Resolve-Path $Worktree).Path.Replace('/', '\').TrimEnd('\')
    $listed = $all | ForEach-Object { $_.Replace('/', '\').TrimEnd('\') }

    if (-not ($listed | Where-Object { $_ -ieq $requested })) {
        throw "Refusing '$requested': git worktree list does not list it. Create it with EnterWorktree or git worktree add first."
    }

    $targets = @($requested)
} else {
    $targets = $all | Select-Object -Skip 1 | ForEach-Object { (Resolve-Path $_).Path }
}

foreach ($file in $localFiles) {
    $source = Join-Path $main $file.Relative

    if (-not (Test-Path $source)) {
        Set-Content -Path $source -Value $file.Content -Encoding $file.Encoding -NoNewline
        Write-Host "created: $source"
    } else {
        Write-Host "exists, not overwritten: $source"
    }

    foreach ($target in $targets) {
        if ($target -eq $main) {
            continue
        }

        $dest = Join-Path $target $file.Relative

        if (Test-Path $dest) {
            Write-Host "already present, skipped: $dest"
            continue
        }

        New-Item -ItemType HardLink -Path $dest -Target $source | Out-Null
        Write-Host "linked: $dest"
    }
}

if ($warnPasswordMismatch) {
    Write-Warning "appsettings.Development.json already existed and was not changed, but .env was just created with a new TYDEE_DB_PASSWORD. Set Password in appsettings to the .env value and run ALTER USER (see README.md)."
}

Write-Host "node_modules: not linked. Run npm --prefix src/Web.Client install in each worktree."
