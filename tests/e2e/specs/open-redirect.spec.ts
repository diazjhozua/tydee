import { expect, test } from "../fixtures";
import { LoginPage } from "../pages/auth/login.page";
import { BASE_URL } from "../support/env";
import { refuseRequestsTo } from "../support/refuse-requests";

// Hostile `next` values, as the browser sends them. %09 decodes to a tab, which WHATWG parsing drops, so an unguarded
// "/\t/evil.example" resolves to https://evil.example. "/.//evil.example" normalizes to "//evil.example" the same way.
const TAB_NEXT = encodeURIComponent("/\t/evil.example");
const DOT_NEXT = encodeURIComponent("/.//evil.example");

// Anchored to the host: an unanchored match also catches the app's own URL, whose ?next= value contains "evil.example".
const EVIL_HOST = /^https?:\/\/evil\.example(?=[:/?#]|$)/;

// A rejected next falls back to the default page. Log expense is used because it settles on an exact URL with no
// query. Home would stay on /app?open=1, so a test could pass before AppOpenRedirect had run. Waiting for this URL
// means the redirect has happened before refused is read.
const LOG_EXPENSE = `${BASE_URL}/log-expense`;

test("the root redirect settles on the default page for a tab-smuggled next", async ({
  page,
  signedIn,
  userApi,
  seed,
}) => {
  await userApi.me.updateDefaultPage("LogExpense");
  await seed.withAccounts();
  const refused = await refuseRequestsTo(page.context(), EVIL_HOST);

  await page.goto(`/?next=${TAB_NEXT}`);

  await expect(page).toHaveURL(LOG_EXPENSE);
  expect(refused).toEqual([]);
});

test("the root redirect settles on the default page for a dot-segment next", async ({
  page,
  signedIn,
  userApi,
  seed,
}) => {
  await userApi.me.updateDefaultPage("LogExpense");
  await seed.withAccounts();
  const refused = await refuseRequestsTo(page.context(), EVIL_HOST);

  await page.goto(`/?next=${DOT_NEXT}`);

  await expect(page).toHaveURL(LOG_EXPENSE);
  expect(refused).toEqual([]);
});

test("the login redirect settles on the default page for a tab-smuggled next", async ({
  page,
  verifiedUser,
  userApi,
  seed,
}) => {
  await userApi.me.updateDefaultPage("LogExpense");
  await seed.withAccounts();
  const refused = await refuseRequestsTo(page.context(), EVIL_HOST);
  const login = new LoginPage(page);

  await login.goto(`/login?next=${TAB_NEXT}`);
  await login.fill(verifiedUser.email, verifiedUser.password);
  await login.submit();

  await expect(page).toHaveURL(LOG_EXPENSE);
  expect(refused).toEqual([]);
});

test("the app-open redirect settles on the default page for a tab-smuggled next", async ({
  page,
  signedIn,
  userApi,
  seed,
}) => {
  await userApi.me.updateDefaultPage("LogExpense");
  await seed.withAccounts();
  const refused = await refuseRequestsTo(page.context(), EVIL_HOST);

  await page.goto(`/app?open=1&next=${TAB_NEXT}`);

  await expect(page).toHaveURL(LOG_EXPENSE);
  expect(refused).toEqual([]);
});
