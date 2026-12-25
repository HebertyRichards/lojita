import {
  expect,
  expectSignedIn,
  FOUNDER,
  openSignIn,
  recordRequests,
  signInByApi,
  submitSignIn,
  test,
} from "./fixtures";

test("a wrong password says so and keeps the email (BR-112)", async ({
  page,
  context,
  customer,
}) => {
  await context.clearCookies();
  await page.goto("/");
  const dialog = await openSignIn(page);
  await submitSignIn(dialog, { ...customer, password: "Senha-errada1" });
  await expect(dialog.getByRole("alert")).toHaveText("E-mail ou senha incorretos.");
  await expect(dialog.getByLabel("E-mail")).toHaveValue(customer.email);
});

test("after 5 wrong passwords even the right one has to wait (BR-004)", async ({
  page,
  context,
  customer,
}) => {
  await context.clearCookies();
  await page.goto("/");
  const dialog = await openSignIn(page);
  for (let attempt = 1; attempt <= 5; attempt++) {
    const answer = page.waitForResponse("**/api/auth/login");
    await submitSignIn(dialog, { ...customer, password: `Senha-errada${attempt}` });
    expect((await answer).status()).toBe(401);
    await expect(dialog.getByRole("alert")).toHaveText("E-mail ou senha incorretos.");
  }

  await submitSignIn(dialog, customer);
  await expect(dialog.getByRole("alert")).toHaveText(
    /^Muitas tentativas\. Tente de novo em [0-9]+ minutos?\.$/,
  );
});

test("an expired access is renewed once and the person stays signed in (BR-004)", async ({
  page,
  context,
  customer,
}) => {
  await page.goto("/");
  await expectSignedIn(page, customer);

  await context.clearCookies({ name: "access_token" });
  const renewals = recordRequests(page, "refresh");
  await page.reload();
  await expectSignedIn(page, customer);
  expect(renewals).toEqual(["POST"]);
});

test("two people on two devices each see their own name (BR-004)", async ({
  page,
  customer,
  openDevice,
}) => {
  const otherPage = await openDevice();
  await signInByApi(otherPage.request, FOUNDER);

  await page.goto("/");
  await otherPage.goto("/");
  await expectSignedIn(page, customer);
  await expectSignedIn(otherPage, FOUNDER);

  await page.reload();
  await expectSignedIn(page, customer);
});

test("the page cannot read the login cookies", async ({ page, context, customer }) => {
  await page.goto("/");
  await expectSignedIn(page, customer);

  const cookies = await context.cookies();
  const httpOnly = Object.fromEntries(cookies.map((cookie) => [cookie.name, cookie.httpOnly]));
  expect(httpOnly).toEqual({ access_token: true, refresh_token: true, signed_in: false });
  expect(await page.evaluate(() => document.cookie)).toBe("signed_in=1");
});
