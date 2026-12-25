import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { http } from "@/services/http";

const API = "http://api.test";
const REFRESH = "/api/auth/refresh";
const PATH = "/api/auth/change-password";

const api = vi.fn<typeof fetch>();

beforeEach(() => {
  api.mockReset();
  vi.stubGlobal("fetch", api);
  vi.stubEnv("BACKEND_URL", API);
});

afterEach(() => {
  vi.useRealTimers();
});

function refusal(status: number, code: string): Response {
  return Response.json({ code }, { status });
}

/** An API whose access cookie has expired until `renew` answers without a refusal. */
function expiredLogin(renew: () => Promise<Response>): void {
  let renewed = false;
  api.mockImplementation(async (url) => {
    if (url !== `${API}${REFRESH}`) {
      return renewed ? Response.json({ ok: true }) : refusal(401, "ACCESS_EXPIRED");
    }
    const answer = await renew();
    // With ALREADY_RENEWED, the other tab is the one that renewed.
    renewed = answer.ok || answer.status === 409;
    return answer;
  });
}

function requestsTo(path: string) {
  return api.mock.calls.filter(([url]) => url === `${API}${path}`);
}

it("BR-116: a write that failed is sent once", async () => {
  api.mockImplementation(async () => refusal(500, "INTERNAL_SERVER_ERROR"));

  await expect(http.post(PATH, {})).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
  expect(api).toHaveBeenCalledOnce();
});

it("BR-116: a write whose connection dropped is sent once", async () => {
  api.mockRejectedValue(new TypeError("fetch failed"));

  await expect(http.post(PATH, {})).rejects.toMatchObject({ code: "NO_ANSWER" });
  expect(api).toHaveBeenCalledOnce();
});

it("five requests refused together share one renewal and all succeed", async () => {
  expiredLogin(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
    return new Response(null, { status: 204 });
  });
  const paths = ["/api/1", "/api/2", "/api/3", "/api/4", "/api/5"];

  const answers = await Promise.all(paths.map((path) => http.get(path)));

  expect(answers).toEqual(paths.map(() => ({ ok: true })));
  expect(requestsTo(REFRESH)).toHaveLength(1);
});

it("a write refused with an expired access is sent again once, with the same body and CSRF token", async () => {
  expiredLogin(async () => new Response(null, { status: 204 }));

  await expect(http.put(PATH, { name: "Ana" }, "csrf")).resolves.toEqual({ ok: true });

  const writes = requestsTo(PATH);
  expect(writes).toHaveLength(2);
  for (const [, init] of writes) {
    expect(init?.method).toBe("PUT");
    expect(init?.body).toBe('{"name":"Ana"}');
    expect(new Headers(init?.headers).get("x-csrf-token")).toBe("csrf");
  }
  expect(requestsTo(REFRESH)).toHaveLength(1);
});

it("waits for the cookies of another tab that renewed first, then repeats", async () => {
  vi.useFakeTimers();
  expiredLogin(async () => refusal(409, "ALREADY_RENEWED"));

  const answer = http.get(PATH);
  await vi.advanceTimersByTimeAsync(400);
  expect(requestsTo(REFRESH)).toHaveLength(1);
  expect(requestsTo(PATH)).toHaveLength(1);

  await vi.advanceTimersByTimeAsync(1_000);
  await expect(answer).resolves.toEqual({ ok: true });
  expect(requestsTo(REFRESH)).toHaveLength(1);
  expect(requestsTo(PATH)).toHaveLength(2);
});

it("a refused renewal ends as signed out, without repeating anything", async () => {
  expiredLogin(async () => refusal(401, "SESSION_ENDED"));

  await expect(http.get(PATH)).rejects.toMatchObject({ code: "SESSION_ENDED", isSignedOut: true });
  expect(requestsTo(PATH)).toHaveLength(1);
  expect(requestsTo(REFRESH)).toHaveLength(1);
});

it("does not loop when the access is still expired after the renewal", async () => {
  api.mockImplementation(async (url) =>
    url === `${API}${REFRESH}`
      ? new Response(null, { status: 204 })
      : refusal(401, "ACCESS_EXPIRED"),
  );

  await expect(http.get(PATH)).rejects.toMatchObject({ isSignedOut: true });
  expect(requestsTo(PATH)).toHaveLength(2);
  expect(requestsTo(REFRESH)).toHaveLength(1);
});
