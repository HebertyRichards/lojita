import type { Locator, Page, Route } from "@playwright/test";
import {
  changePasswordOn,
  endLoginBehindThePage,
  expect,
  expectSignedIn,
  expectSignedOut,
  FOUNDER,
  NEW_PASSWORD,
  openChangePassword,
  openSignIn,
  recordRequests,
  signInByApi,
  signOut,
  submitChangePassword,
  submitSignIn,
  test,
} from "./fixtures";

const ENDED = "Sua sessão terminou. Entre de novo para continuar.";
const CHECK_FAILED = /^Não conseguimos confirmar seu login\./;
const LOGIN_CHECK = "**/api/auth/session";

function notices(page: Page): Locator {
  return page.getByRole("region", { name: "Notifications" }).getByRole("listitem");
}

function tryAgain(page: Page): Locator {
  return notices(page).getByRole("button", { name: "Tentar de novo" });
}

/** What the page sees when the API is down. */
async function failLoginCheck(page: Page): Promise<void> {
  await page.route(LOGIN_CHECK, (route) => route.abort());
}

function refuse(route: Route): Promise<void> {
  return route.fulfill({ status: 401, json: { code: "SESSION_ENDED", fields: {}, params: {} } });
}

test("a visitor asks nothing about the login and sees no notice (BR-112)", async ({ page }) => {
  const checks = recordRequests(page, "session");
  await page.goto("/");
  await openSignIn(page);
  expect(checks).toEqual([]);
  await expect(notices(page)).toHaveCount(0);
});

test("a login that ended gives one notice, which leaves by itself and is not repeated (BR-112)", async ({
  page,
  customer,
  openDevice,
}) => {
  await page.clock.install();
  await page.goto("/");
  await expectSignedIn(page, customer);

  await changePasswordOn(await openDevice(), customer);
  await page.reload();
  await expect(notices(page)).toHaveText([ENDED]);
  await expectSignedOut(page);
  await page.clock.fastForward("00:11");
  await expect(notices(page)).toHaveCount(0);

  const checks = recordRequests(page, "session");
  await page.reload();
  await openSignIn(page);
  expect(checks).toEqual([]);
  await expect(notices(page)).toHaveCount(0);
});

test("signing in removes the notice of the login that ended (BR-112)", async ({
  page,
  customer,
  openDevice,
}) => {
  await changePasswordOn(await openDevice(), customer);
  await page.goto("/");
  await expect(notices(page)).toHaveText([ENDED]);

  await submitSignIn(await openSignIn(page), { ...customer, password: NEW_PASSWORD });
  await expectSignedIn(page, customer);
  // Well before the 10 seconds after which it would leave by itself.
  await expect(notices(page)).toHaveCount(0, { timeout: 2000 });
});

test("a login check that failed gives a notice that stays until a new try works (BR-112, BR-111)", async ({
  page,
  customer,
}) => {
  await page.clock.install();
  await failLoginCheck(page);
  await page.goto("/");
  await expect(notices(page)).toHaveText([CHECK_FAILED]);
  expect((await tryAgain(page).boundingBox())?.height).toBeGreaterThanOrEqual(48);
  await page.clock.fastForward("01:00");
  await expect(notices(page)).toHaveText([CHECK_FAILED]);

  await tryAgain(page).click();
  await expect(notices(page)).toHaveText(["Confirmando seu login..."]);
  await expect(notices(page)).toHaveText([CHECK_FAILED]);

  await page.unroute(LOGIN_CHECK);
  await tryAgain(page).click();
  await expect(notices(page)).toHaveCount(0);
  await expectSignedIn(page, customer);
});

test("the button of the notice works by keyboard (BR-112)", async ({ page, customer }) => {
  await failLoginCheck(page);
  await page.goto("/");
  await expect(tryAgain(page)).toBeVisible();
  await page.unroute(LOGIN_CHECK);

  await expect(async () => {
    await page.keyboard.press("Tab");
    await expect(tryAgain(page)).toBeFocused({ timeout: 100 });
  }).toPass({ intervals: [0] });
  await page.keyboard.press("Enter");
  await expect(notices(page)).toHaveCount(0);
  await expectSignedIn(page, customer);
});

test("the notice of a failed check can be closed, and signing in removes it (BR-112)", async ({
  page,
  customer,
}) => {
  await failLoginCheck(page);
  await page.goto("/");
  await notices(page).getByRole("button", { name: "Fechar aviso" }).click();
  await expect(notices(page)).toHaveCount(0);
  await openSignIn(page);
  await expect(notices(page)).toHaveCount(0);

  await page.reload();
  await expect(notices(page)).toHaveText([CHECK_FAILED]);
  await submitSignIn(await openSignIn(page), customer);
  await expectSignedIn(page, customer);
  await expect(notices(page)).toHaveCount(0);
});

test("the admin says it in the page, and only outside it becomes a notice (BR-112)", async ({
  page,
}) => {
  const csrfToken = await signInByApi(page.request, FOUNDER);
  await failLoginCheck(page);
  await page.goto("/admin");
  await expect(page.getByText("Não conseguimos confirmar quem está entrando.")).toBeVisible();
  await expect(notices(page)).toHaveCount(0);
  await page.getByRole("banner").getByRole("link", { name: "Loja" }).click();
  await expect(notices(page)).toHaveText([CHECK_FAILED]);

  await page.unroute(LOGIN_CHECK);
  await endLoginBehindThePage(page, csrfToken);
  await page.goto("/admin");
  await expect(page).toHaveURL("/");
  await expect(notices(page)).toHaveText([ENDED]);
});

test("several requests refused together give one notice (BR-112)", async ({ page, customer }) => {
  await page.goto("/");
  await expectSignedIn(page, customer);

  let refusals = 0;
  await page.route("**/api/backend/**", async (route) => {
    await refuse(route);
    refusals++;
  });
  await page.goto("/products");
  await expect.poll(() => refusals).toBeGreaterThan(1);
  await expect(notices(page)).toHaveText([ENDED]);
  await expectSignedOut(page);
  await expect(notices(page)).toHaveText([ENDED]);
});

test("a login that ends while the page is open gives the notice (BR-112)", async ({
  page,
  customer,
}) => {
  await page.goto("/");
  await expectSignedIn(page, customer);

  await page.route("**/api/backend/**", refuse);
  await page.getByRole("banner").getByRole("link", { name: "Produtos" }).click();
  await expectSignedOut(page);
  // A notice removed at once would still be on the page for a moment, so this wait is real.
  await page.waitForTimeout(1000);
  await expect(notices(page)).toHaveText([ENDED]);
});

test("the password form shows its own refusal, without a notice (BR-112)", async ({
  page,
  customer,
  openDevice,
}) => {
  await page.goto("/");
  const dialog = await openChangePassword(page, customer);
  await changePasswordOn(await openDevice(), customer);

  await submitChangePassword(dialog, customer.password, "Terceira-boa3");
  await expect(dialog.getByRole("alert")).toHaveText(ENDED);
  await expect(page.getByText(ENDED)).toHaveCount(1);
});

test("whoever signs out gets no notice, not even from an answer still on its way (BR-112)", async ({
  page,
  customer,
}) => {
  const signedOut = Promise.withResolvers<void>();
  await page.route("**/api/backend/api/products**", async (route) => {
    await signedOut.promise;
    await refuse(route);
  });
  const lateRequest = page.waitForRequest("**/api/backend/api/products**");
  await page.goto("/products");
  await expectSignedIn(page, customer);
  await signOut(page);

  signedOut.resolve();
  const lateAnswer = await (await lateRequest).response();
  expect(lateAnswer?.status()).toBe(401);
  await openSignIn(page);
  await expect(page.getByText(ENDED)).toHaveCount(0);
});
