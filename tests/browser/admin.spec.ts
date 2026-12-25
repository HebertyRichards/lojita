import type { Page } from "@playwright/test";
import {
  expect,
  expectSignedIn,
  expectSignedOut,
  FOUNDER,
  openMenu,
  SITE,
  signInByApi,
  test,
} from "./fixtures";

const ADDRESSES = ["/admin", "/admin/products", "/admin/categories"];
/** In the side menu of every admin page. */
const ADMIN_TEXT = "Dashboard";

/** Watches from the start of each load: a look only at the end would miss a flash of the admin. */
async function watchForAdmin(page: Page): Promise<() => Promise<boolean>> {
  await page.addInitScript((text) => {
    new MutationObserver(() => {
      if (document.body?.innerText.includes(text)) sessionStorage.setItem("admin-shown", "yes");
    }).observe(document, { childList: true, subtree: true, characterData: true });
  }, ADMIN_TEXT);
  return () => page.evaluate(() => sessionStorage.getItem("admin-shown") === "yes");
}

test("a visitor ends at the home page without seeing the admin (BR-109)", async ({ page }) => {
  const adminWasShown = await watchForAdmin(page);
  for (const address of ADDRESSES) {
    await page.goto(address);
    await expect(page).toHaveURL("/");
  }
  await expectSignedOut(page);
  expect(await adminWasShown()).toBe(false);
});

test("a customer ends at the home page without seeing the admin (BR-109)", async ({
  page,
  customer,
}) => {
  const adminWasShown = await watchForAdmin(page);
  for (const address of ADDRESSES) {
    await page.goto(address);
    await expect(page).toHaveURL("/");
  }
  await expectSignedIn(page, customer);
  await expect(page.getByRole("link", { name: "Admin" })).toHaveCount(0);
  expect(await adminWasShown()).toBe(false);
});

test("made-up login cookies do not open the admin (BR-109)", async ({ page, context }) => {
  const adminWasShown = await watchForAdmin(page);
  await context.addCookies([{ name: "refresh_token", value: "made-up", url: SITE }]);
  await page.goto("/admin");
  await expect(page).toHaveURL("/");

  // With this one too, the page asks the API who it is.
  await context.addCookies([{ name: "signed_in", value: "1", url: SITE }]);
  await page.goto("/admin");
  await expect(page).toHaveURL("/");
  expect(await adminWasShown()).toBe(false);
});

test("the founder enters by the link of the header (BR-109)", async ({ page }) => {
  const adminWasShown = await watchForAdmin(page);
  await signInByApi(page.request, FOUNDER);
  await page.goto("/");
  await openMenu(page);
  await page.getByRole("banner").getByRole("link", { name: "Admin" }).click();
  await expect(page).toHaveURL("/admin");
  await expect(page.getByRole("heading", { name: ADMIN_TEXT })).toBeVisible();
  // Proves that the watch of the tests above sees the admin when it is there.
  expect(await adminWasShown()).toBe(true);
});

test("without an answer from the API the admin stays closed and offers another try (BR-109, BR-112)", async ({
  page,
}) => {
  const adminWasShown = await watchForAdmin(page);
  await signInByApi(page.request, FOUNDER);
  await page.route("**/api/auth/session", (route) => route.abort());
  await page.goto("/admin");
  const message = page.getByText("Não conseguimos confirmar quem está entrando.");
  await expect(message).toBeVisible();
  expect(await adminWasShown()).toBe(false);

  await page.unroute("**/api/auth/session");
  await page.getByRole("button", { name: "Tentar de novo" }).click();
  await expect(page.getByRole("heading", { name: ADMIN_TEXT })).toBeVisible();
  await expect(message).toBeHidden();
});
