import { backendPath } from "@/lib/api";
import { ApiError } from "@/lib/api-error";

type Method = "GET" | "POST" | "PUT" | "DELETE";
type Options = { body?: unknown; csrfToken?: string };

const TIMEOUT = 20_000;
const WAIT_FOR_THE_OTHER_TAB = 500;

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function send(method: Method, path: string, options: Options = {}): Promise<Response> {
  const headers = new Headers();
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (options.csrfToken) headers.set("X-CSRF-Token", options.csrfToken);

  const response = await fetch(backendPath(path), {
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: AbortSignal.timeout(TIMEOUT),
  }).catch(() => {
    throw ApiError.noAnswer();
  });
  if (!response.ok) throw await ApiError.from(response);
  return response;
}

async function renew(): Promise<void> {
  try {
    await send("POST", "/api/auth/refresh");
  } catch (error) {
    if (!(error instanceof ApiError && error.code === "ALREADY_RENEWED")) throw error;
    // Another tab renewed first. Its new cookies are for this one too, and are about to arrive.
    await wait(WAIT_FOR_THE_OTHER_TAB);
  }
}

let renewal: Promise<void> | undefined;

/** Requests that fail together wait for the same renewal. */
function renewOnce(): Promise<void> {
  renewal ??= renew().finally(() => {
    renewal = undefined;
  });
  return renewal;
}

async function request<T>(method: Method, path: string, options?: Options): Promise<T> {
  const response = await send(method, path, options).catch(async (error: unknown) => {
    if (!(error instanceof ApiError && error.code === "ACCESS_EXPIRED")) throw error;
    // The API refused before doing anything, so even a write can be sent again.
    await renewOnce();
    return send(method, path, options);
  });
  const text = await response.text();
  const data: T = text ? JSON.parse(text) : undefined;
  return data;
}

/** Repeats nothing after a failure. src/lib/query-client.ts does it, and only for reads. */
export const http = {
  get<T>(path: string): Promise<T> {
    return request<T>("GET", path);
  },

  post<T>(path: string, body?: unknown, csrfToken?: string): Promise<T> {
    return request<T>("POST", path, { body, csrfToken });
  },

  put<T>(path: string, body?: unknown, csrfToken?: string): Promise<T> {
    return request<T>("PUT", path, { body, csrfToken });
  },

  delete(path: string, csrfToken?: string): Promise<void> {
    return request<void>("DELETE", path, { csrfToken });
  },
};
