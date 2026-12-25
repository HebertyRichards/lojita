import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/backend/[...path]/route";

const SITE = "https://loja.test";
const API = "http://api.internal:8000";
const LOGIN = "/api/auth/login";
const SESSION = "/api/auth/session";
const SAME_SITE = { "sec-fetch-site": "same-origin" };

const api = vi.fn<typeof fetch>();

beforeEach(() => {
  api.mockReset().mockImplementation(async () => Response.json({ ok: true }));
  vi.stubGlobal("fetch", api);
  vi.stubEnv("BACKEND_URL", API);
});

function context(path: string) {
  return { params: Promise.resolve({ path: path.slice(1).split("/") }) };
}

function get(path: string, headers: HeadersInit = {}): Promise<Response> {
  return GET(new NextRequest(`${SITE}/api/backend${path}`, { headers }), context(path));
}

function post(path: string, headers: HeadersInit = SAME_SITE, body = "{}"): Promise<Response> {
  const request = new NextRequest(`${SITE}/api/backend${path}`, { method: "POST", headers, body });
  return POST(request, context(path));
}

describe("the list of routes", () => {
  it("sends a listed request to the API and returns its answer", async () => {
    api.mockResolvedValue(Response.json({ code: "INVALID_CREDENTIALS" }, { status: 401 }));

    const response = await post(LOGIN, SAME_SITE, '{"email":"ana@example.com"}');

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ code: "INVALID_CREDENTIALS" });
    const [url, init] = api.mock.calls[0];
    expect(url).toBe(`${API}${LOGIN}`);
    expect(init?.method).toBe("POST");
    expect(await new Response(init?.body).text()).toBe('{"email":"ana@example.com"}');
  });

  it.each(["/api/accounts", "/docs", "/api/auth/session/other", "/api/auth/../accounts"])(
    "answers 404 to %s without asking the API",
    async (path) => {
      expect((await get(path)).status).toBe(404);
      expect(api).not.toHaveBeenCalled();
    },
  );

  it("answers 404 to a listed path with the wrong method", async () => {
    expect((await get(LOGIN)).status).toBe(404);
    expect((await post(SESSION)).status).toBe(404);
    expect(api).not.toHaveBeenCalled();
  });
});

describe("a write from another site", () => {
  it.each([
    ["cross-site", { "sec-fetch-site": "cross-site" }],
    ["same-site", { "sec-fetch-site": "same-site" }],
    [
      "cross-site with the Origin of this site",
      { "sec-fetch-site": "cross-site", host: "loja.test", origin: SITE },
    ],
    ["another Origin", { host: "loja.test", origin: "https://evil.test" }],
    ["Origin null", { host: "loja.test", origin: "null" }],
    ["no Origin", { host: "loja.test" }],
  ])("is refused: %s", async (_case, headers) => {
    expect((await post(LOGIN, headers)).status).toBe(403);
    expect(api).not.toHaveBeenCalled();
  });

  it("is not confused with a write whose Origin is this site", async () => {
    expect((await post(LOGIN, { host: "loja.test", origin: SITE })).status).toBe(200);
  });
});

describe("the body", () => {
  it("is refused above 10,000 bytes, even with fewer characters", async () => {
    expect((await post(LOGIN, SAME_SITE, "é".repeat(5_001))).status).toBe(413);
    expect(api).not.toHaveBeenCalled();
  });

  it("goes on with exactly 10,000 bytes", async () => {
    expect((await post(LOGIN, SAME_SITE, "x".repeat(10_000))).status).toBe(200);
  });
});

describe("the headers", () => {
  it("sends to the API only the ones it needs", async () => {
    await post(LOGIN, {
      ...SAME_SITE,
      cookie: "refresh_token=abc",
      "x-csrf-token": "csrf",
      "x-real-ip": "203.0.113.7",
      "x-forwarded-for": "1.2.3.4",
      authorization: "Bearer made-up",
    });

    const sent = new Headers(api.mock.calls[0][1]?.headers);
    expect(sent.get("cookie")).toBe("refresh_token=abc");
    expect(sent.get("x-csrf-token")).toBe("csrf");
    expect(sent.get("x-real-ip")).toBe("203.0.113.7");
    expect(sent.has("x-forwarded-for")).toBe(false);
    expect(sent.has("authorization")).toBe(false);
  });

  it("passes on every cookie of the API, one by one and unchanged", async () => {
    const cookies = [
      "access_token=a; HttpOnly; Secure; Path=/; Expires=Thu, 24 Dec 2026 12:00:00 GMT",
      "refresh_token=b; HttpOnly; Secure; Path=/",
      "signed_in=1; Path=/",
    ];
    const headers = new Headers();
    for (const cookie of cookies) headers.append("Set-Cookie", cookie);
    api.mockResolvedValue(new Response("{}", { headers }));

    expect((await post(LOGIN)).headers.getSetCookie()).toEqual(cookies);
  });
});

it("answers 503 without the internal address when the API does not answer", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  api.mockRejectedValue(new TypeError(`connect ECONNREFUSED ${API}`));

  const response = await get(SESSION);
  const body = await response.text();

  expect(response.status).toBe(503);
  expect(JSON.parse(body)).toMatchObject({ code: "NO_ANSWER" });
  expect(body).not.toContain("api.internal");
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(log).toHaveBeenCalledOnce();
  log.mockRestore();
});

it("never lets an answer be cached, whatever the API says", async () => {
  api.mockResolvedValue(new Response("{}", { headers: { "Cache-Control": "public, max-age=60" } }));

  const answers = [
    await get(SESSION),
    await get("/docs"),
    await post(LOGIN, { "sec-fetch-site": "cross-site" }),
    await post(LOGIN, SAME_SITE, "x".repeat(10_001)),
  ];

  expect(answers.map((answer) => answer.status)).toEqual([200, 404, 403, 413]);
  for (const answer of answers) {
    expect(answer.headers.get("cache-control")).toBe("private, no-store");
  }
});
