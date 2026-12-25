import {
  expect,
  expectSignedIn,
  fillSignUp,
  newPerson,
  openSignIn,
  openSignUp,
  readCode,
  recordRequests,
  register,
  signOut,
  submitSignIn,
  test,
} from "./fixtures";

test("a new customer confirms the email, signs out and signs in again (BR-121, BR-004)", async ({
  page,
}) => {
  const person = newPerson();
  await page.goto("/");
  const dialog = await openSignUp(page);
  await fillSignUp(dialog, person);
  await dialog.getByLabel("Senha").press("Enter");

  await expect(dialog.getByRole("heading", { name: "Confirme seu e-mail" })).toBeVisible();
  await expect(dialog.getByText(person.email)).toBeVisible();
  await dialog.getByLabel("Código").fill(await readCode(person.email));
  await dialog.getByRole("button", { name: "Confirmar e entrar" }).click();
  await expect(dialog).toBeHidden();
  await expectSignedIn(page, person);

  await signOut(page);
  await submitSignIn(await openSignIn(page), person);
  await expect(dialog).toBeHidden();
  await expectSignedIn(page, person);
});

test("an unconfirmed account goes to the code step, where a wrong code stays in the field (BR-121)", async ({
  page,
}) => {
  const person = newPerson();
  await register(page.request, person);
  const code = await readCode(person.email);
  const wrongCode = code === "000000" ? "111111" : "000000";

  await page.goto("/");
  const dialog = await openSignIn(page);
  await submitSignIn(dialog, person);
  await expect(dialog.getByRole("heading", { name: "Confirme seu e-mail" })).toBeVisible();
  await expect(dialog.getByText("Esta conta ainda não foi confirmada.")).toBeVisible();

  const field = dialog.getByLabel("Código");
  await field.fill(wrongCode);
  await field.press("Enter");
  await expect(field).toHaveAccessibleDescription(/Código incorreto ou vencido\./);
  await expect(field).toHaveValue(wrongCode);

  await field.fill(code);
  await field.press("Enter");
  await expect(dialog).toBeHidden();
  await expectSignedIn(page, person);
});

test("an email in use shows the error in the form and keeps what was typed (BR-112)", async ({
  page,
  context,
  customer,
}) => {
  await context.clearCookies();
  const person = { ...newPerson(), email: customer.email };
  await page.goto("/");
  const dialog = await openSignUp(page);
  await fillSignUp(dialog, person);
  await dialog.getByLabel("Senha").press("Enter");

  await expect(dialog.getByRole("alert")).toHaveText(
    "Já existe uma conta com este e-mail. Entre ou recupere a senha.",
  );
  await expect(dialog.getByLabel("Nome")).toHaveValue(person.name);
  await expect(dialog.getByLabel("E-mail")).toHaveValue(person.email);
  await expect(dialog.getByLabel("Senha")).toHaveValue(person.password);
});

test("two clicks at once on Criar conta send one request (BR-116)", async ({ page }) => {
  const requests = recordRequests(page, "register");
  await page.goto("/");
  const dialog = await openSignUp(page);
  await fillSignUp(dialog, newPerson());

  // In the same instant, before React redraws the button as disabled.
  await dialog.getByRole("button", { name: "Criar conta" }).last().evaluate((button) => {
    for (let click = 1; click <= 2; click++) {
      button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    }
  });

  await expect(dialog.getByRole("heading", { name: "Confirme seu e-mail" })).toBeVisible();
  expect(requests).toEqual(["POST"]);
});
