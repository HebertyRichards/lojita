import { randomInt, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  test as base,
  expect,
  type APIRequestContext,
  type BrowserContext,
  type Locator,
  type Page,
} from "@playwright/test";
import { z } from "zod";

export { expect };

export const SITE = "http://localhost:3100";
export const EMAILS_FILE = path.join(tmpdir(), "loja-browser-emails.jsonl");
export const NEW_PASSWORD = "Outra-boa2";

export type Person = { name: string; email: string; password: string };

/** The API creates this account when it starts. Every test shares it, so none changes it. */
export const FOUNDER: Person = {
  name: "Bia Fundadora",
  email: "fundadora@example.com",
  password: "Senha-boa1",
};

export function newPerson(): Person {
  const id = randomUUID().slice(0, 8);
  return { name: `Ana ${id}`, email: `ana-${id}@example.com`, password: "Senha-boa1" };
}

/** The API limits attempts by address, so each device has its own. */
function newAddress(): Record<string, string> {
  return { "X-Real-IP": `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}` };
}

function collectPageErrors(context: BrowserContext): string[] {
  const errors: string[] = [];
  context.on("weberror", (webError) => errors.push(String(webError.error())));
  return errors;
}

type Fixtures = {
  /** A confirmed account, signed in on `page`. */
  customer: Person;
  /** Opens a page on another device: other cookies and another address. */
  openDevice: () => Promise<Page>;
};

export const test = base.extend<Fixtures>({
  extraHTTPHeaders: async ({}, provide) => {
    await provide(newAddress());
  },

  context: async ({ context }, provide) => {
    const errors = collectPageErrors(context);
    await provide(context);
    expect(errors, "uncaught errors in the page").toEqual([]);
  },

  customer: async ({ page }, provide) => {
    const person = newPerson();
    await register(page.request, person);
    const code = await readCode(person.email);
    await send(page.request, "POST", "verify-email", {
      email: person.email,
      password: person.password,
      code,
    });
    await provide(person);
  },

  openDevice: async ({ browser }, provide) => {
    const devices: { context: BrowserContext; errors: string[] }[] = [];
    await provide(async () => {
      const context = await browser.newContext({ extraHTTPHeaders: newAddress() });
      devices.push({ context, errors: collectPageErrors(context) });
      return context.newPage();
    });
    for (const { context, errors } of devices) {
      await context.close();
      expect(errors, "uncaught errors on the other device").toEqual([]);
    }
  },
});

// Through the relay of the site, without the screen.

async function send(
  request: APIRequestContext,
  method: "POST" | "PUT",
  route: string,
  data: Record<string, string>,
  csrfToken = "",
) {
  const response = await request.fetch(`/api/backend/api/auth/${route}`, {
    method,
    data,
    // The relay refuses a write that does not come from the site.
    headers: { Origin: SITE, "X-CSRF-Token": csrfToken },
  });
  await expect(response, `${method} ${route}`).toBeOK();
  return response;
}

export async function register(request: APIRequestContext, person: Person): Promise<void> {
  await send(request, "POST", "register", person);
}

const sessionSchema = z.object({ csrfToken: z.string() });

/** Returns the CSRF token of the new login. */
export async function signInByApi(
  request: APIRequestContext,
  { email, password }: Person,
): Promise<string> {
  const response = await send(request, "POST", "login", { email, password });
  return sessionSchema.parse(await response.json()).csrfToken;
}

/** Ends the logins of this person on every other device. */
export async function changePasswordOn(device: Page, person: Person): Promise<void> {
  const csrfToken = await signInByApi(device.request, person);
  const passwords = { currentPassword: person.password, newPassword: NEW_PASSWORD };
  await send(device.request, "PUT", "change-password", passwords, csrfToken);
}

/** The page keeps its cookies, but the API no longer accepts them. */
export async function endLoginBehindThePage(page: Page, csrfToken: string): Promise<void> {
  const cookies = await page.context().cookies();
  await send(page.request, "POST", "logout", {}, csrfToken);
  await page.context().addCookies(cookies);
}

const emailSchema = z.object({ to: z.string(), text: z.string() });

/** The email leaves after the answer of the API, so it may take a moment to reach the file. */
async function readEmail(to: string, pattern: RegExp): Promise<string> {
  let found = "";
  await expect
    .poll(async () => {
      const lines = (await readFile(EMAILS_FILE, "utf8")).split("\n").slice(0, -1);
      for (const line of lines) {
        const email = emailSchema.parse(JSON.parse(line));
        if (email.to === to) found = pattern.exec(email.text)?.[0] ?? found;
      }
      return found;
    }, `email to ${to}`)
    .not.toBe("");
  return found;
}

export function readCode(to: string): Promise<string> {
  return readEmail(to, /^[0-9]{6}$/m);
}

export function readRecoveryLink(to: string): Promise<string> {
  return readEmail(to, /http\S+#token=\S+/);
}

// On the screen.

/** On a phone the actions of the header are inside the menu. */
export async function openMenu(page: Page): Promise<void> {
  if ((page.viewportSize()?.width ?? 0) >= 768) return;
  const close = page.getByRole("button", { name: "Fechar menu" });
  // A click before React takes over the page does nothing, so it may take another.
  await expect(async () => {
    if (!(await close.isVisible())) await page.getByRole("button", { name: "Abrir menu" }).click();
    await expect(close).toBeVisible({ timeout: 1000 });
  }).toPass();
}

function headerButton(page: Page, name: string | RegExp): Locator {
  return page.getByRole("banner").getByRole("button", { name });
}

/** Opens the sign-in window and returns it. */
export async function openSignIn(page: Page): Promise<Locator> {
  await openMenu(page);
  await headerButton(page, /^Entrar/).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Entrar" })).toBeVisible();
  return dialog;
}

/** Opens the sign-up window and returns it. */
export async function openSignUp(page: Page): Promise<Locator> {
  const dialog = await openSignIn(page);
  await dialog.getByRole("button", { name: "Criar conta" }).click();
  await expect(dialog.getByRole("heading", { name: "Criar conta" })).toBeVisible();
  return dialog;
}

export async function submitSignIn(dialog: Locator, person: Person): Promise<void> {
  await dialog.getByLabel("E-mail").fill(person.email);
  await dialog.getByLabel("Senha").fill(person.password);
  await dialog.getByLabel("Senha").press("Enter");
}

export async function fillSignUp(dialog: Locator, person: Person): Promise<void> {
  await dialog.getByLabel("Nome").fill(person.name);
  await dialog.getByLabel("E-mail").fill(person.email);
  await dialog.getByLabel("Senha").fill(person.password);
}

/** Opens the window that changes the password and returns it. */
export async function openChangePassword(page: Page, person: Person): Promise<Locator> {
  await openMenu(page);
  await headerButton(page, person.name).click();
  return page.getByRole("dialog", { name: "Alterar senha" });
}

export async function submitChangePassword(
  dialog: Locator,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  await dialog.getByLabel("Senha atual").fill(currentPassword);
  await dialog.getByLabel("Nova senha", { exact: true }).fill(newPassword);
  await dialog.getByLabel("Confirmar nova senha").fill(newPassword);
  await dialog.getByRole("button", { name: "Alterar senha" }).click();
}

export async function signOut(page: Page): Promise<void> {
  await openMenu(page);
  await headerButton(page, "Sair").click();
  await expectSignedOut(page);
}

export async function expectSignedIn(page: Page, person: Person): Promise<void> {
  await openMenu(page);
  await expect(headerButton(page, person.name)).toBeVisible();
}

export async function expectSignedOut(page: Page): Promise<void> {
  await openMenu(page);
  await expect(headerButton(page, /^Entrar/)).toBeVisible();
}

/** Fills with the method of each request the page sends to a route of the login. */
export function recordRequests(page: Page, route: string): string[] {
  const methods: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(`/api/auth/${route}`)) methods.push(request.method());
  });
  return methods;
}
