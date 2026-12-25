import type { Page } from "@playwright/test";
import {
  expect,
  expectSignedIn,
  expectSignedOut,
  NEW_PASSWORD,
  openChangePassword,
  openSignIn,
  readRecoveryLink,
  signInByApi,
  submitChangePassword,
  submitSignIn,
  test,
} from "./fixtures";

async function openLinkAndSubmit(page: Page, link: string, password: string): Promise<void> {
  await page.goto(link);
  await page.getByLabel("Nova senha").fill(password);
  await page.getByLabel("Confirmar senha").fill(password);
  await page.getByRole("button", { name: "Redefinir senha" }).click();
}

test("a forgotten password is replaced by the link of the email, which works once (BR-004)", async ({
  page,
  context,
  customer,
}) => {
  await context.clearCookies();
  await page.goto("/");
  const dialog = await openSignIn(page);
  await dialog.getByRole("button", { name: "Esqueci minha senha" }).click();
  await dialog.getByLabel("E-mail").fill(customer.email);
  await dialog.getByRole("button", { name: "Enviar link" }).click();
  await expect(dialog.getByRole("heading", { name: "Confira seu e-mail" })).toBeVisible();

  const link = await readRecoveryLink(customer.email);
  await openLinkAndSubmit(page, link, NEW_PASSWORD);
  await expect(page.getByText("Senha redefinida. Agora entre com a nova senha.")).toBeVisible();

  await page.getByRole("button", { name: "Ir para a loja" }).click();
  await expect(page).toHaveURL("/");
  await submitSignIn(await openSignIn(page), { ...customer, password: NEW_PASSWORD });
  await expect(dialog).toBeHidden();
  await expectSignedIn(page, customer);

  await openLinkAndSubmit(page, link, "Terceira-boa3");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Este link já foi usado ou venceu. Peça outro em “Esqueci minha senha”.",
  );
});

test("a wrong current password shows next to its field (BR-112)", async ({ page, customer }) => {
  await page.goto("/");
  const dialog = await openChangePassword(page, customer);
  await submitChangePassword(dialog, "Senha-errada1", NEW_PASSWORD);

  const current = dialog.getByLabel("Senha atual");
  await expect(current).toHaveAccessibleDescription(/Senha incorreta/);
  await expect(current).toHaveValue("Senha-errada1");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
});

test("a new password keeps this device signed in and ends the other one (BR-004)", async ({
  page,
  customer,
  openDevice,
}) => {
  const other = await openDevice();
  await signInByApi(other.request, customer);
  await other.goto("/");
  await expectSignedIn(other, customer);

  await page.goto("/");
  const dialog = await openChangePassword(page, customer);
  await submitChangePassword(dialog, customer.password, NEW_PASSWORD);
  await expect(
    dialog.getByText("Senha alterada. Seus outros aparelhos precisam entrar de novo."),
  ).toBeVisible();

  await page.reload();
  await expectSignedIn(page, customer);
  await other.reload();
  await expect(other.getByText("Sua sessão terminou.")).toBeVisible();
  await expectSignedOut(other);
});
