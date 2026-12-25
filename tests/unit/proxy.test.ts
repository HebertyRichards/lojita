import { getRedirectUrl, unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { config, proxy } from "@/proxy";

const SITE = "https://loja.test";

function open(cookie: string) {
  return proxy(new NextRequest(`${SITE}/admin/products?page=2`, { headers: { cookie } }));
}

it.each(["", "signed_in=1"])("BR-109: goes to the home page with the cookies '%s'", (cookie) => {
  expect(getRedirectUrl(open(cookie))).toBe(`${SITE}/`);
});

it("BR-109: goes on with the login cookie, even without the access one", () => {
  const response = open("refresh_token=abc");

  expect(getRedirectUrl(response)).toBeNull();
  expect(response.headers.get("x-middleware-next")).toBe("1");
});

it.each([
  ["/admin", true],
  ["/admin/products/new", true],
  ["/", false],
  ["/products", false],
  ["/api/backend/api/auth/session", false],
])("BR-109: the check on %s runs: %s", (path, runs) => {
  expect(unstable_doesMiddlewareMatch({ config, url: `${SITE}${path}` })).toBe(runs);
});
