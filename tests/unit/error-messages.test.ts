import { expect, it } from "vitest";
import { ApiError } from "@/lib/api-error";
import { errorMessage } from "@/lib/error-messages";

const GENERAL = "Algo deu errado. Tente de novo em alguns minutos.";

async function messageFor(body: string, status: number): Promise<string> {
  return errorMessage(await ApiError.from(new Response(body, { status })));
}

it("BR-112: a wrong password has its own message", async () => {
  expect(await messageFor('{"code":"INVALID_CREDENTIALS"}', 401)).toBe(
    "E-mail ou senha incorretos.",
  );
});

it.each([
  ["a code the site does not know", '{"code":"DB_DOWN","message":"psycopg error at 10.0.0.5"}'],
  ["an HTML error page", "<html><body>502 Bad Gateway nginx</body></html>"],
  ["an empty answer", ""],
  ["JSON that is not an object", "null"],
])("BR-112: %s becomes the general message", async (_case, body) => {
  expect(await messageFor(body, 502)).toBe(GENERAL);
});

it("BR-112: an error that did not come from the API becomes the general message", () => {
  expect(errorMessage(new Error("Cannot read properties of undefined"))).toBe(GENERAL);
});

it.each([
  [{ minutes: 1 }, "Muitas tentativas. Tente de novo em 1 minuto."],
  [{ minutes: 15 }, "Muitas tentativas. Tente de novo em 15 minutos."],
  [{}, "Muitas tentativas. Espere um pouco e tente de novo."],
])("too many attempts with %o says how long to wait", async (params, message) => {
  expect(await messageFor(JSON.stringify({ code: "TOO_MANY_REQUESTS", params }), 429)).toBe(message);
});
