import type { Page } from "@playwright/test";
import { expect, openSignUp, test } from "./fixtures";

const TITLES = {
  "/": "Início | Loja",
  "/products": "Produtos | Loja",
  "/reset-password": "Redefinir senha | Loja",
};

async function expectNoSidewaysScroll(page: Page): Promise<void> {
  const hiddenWidth = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(hiddenWidth, "pixels outside the screen").toBe(0);
}

for (const [address, title] of Object.entries(TITLES)) {
  test(`${address} has its title and does not scroll sideways (BR-118, BR-111)`, async ({
    page,
  }) => {
    await page.goto(address, { waitUntil: "networkidle" });
    await expect(page).toHaveTitle(title);
    await expectNoSidewaysScroll(page);
  });
}

test("the sign-in, sign-up and recovery windows fit the screen (BR-111)", async ({ page }) => {
  await page.goto("/");
  const dialog = await openSignUp(page);

  async function expectToFit(title: string): Promise<void> {
    await expect(dialog.getByRole("heading", { name: title })).toBeVisible();
    await expect(dialog).toBeInViewport({ ratio: 1 });
    await expectNoSidewaysScroll(page);
  }

  await expectToFit("Criar conta");
  await dialog.getByRole("button", { name: "Entrar" }).first().click();
  await expectToFit("Entrar");
  await dialog.getByRole("button", { name: "Esqueci minha senha" }).click();
  await expectToFit("Recuperar senha");
});

test("an incomplete recovery link says so (BR-112)", async ({ page }) => {
  await page.goto("/reset-password");
  await expect(page.getByText("Este link está incompleto.")).toBeVisible();
  await expect(page.getByLabel("Nova senha")).toHaveCount(0);
});
