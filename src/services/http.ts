import { backendPath } from "@/lib/api";

const MAX_ATTEMPTS = 3;

function isClientError(status: number): boolean {
  return status >= 400 && status < 500;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let lastError: Error = new Error("Unknown error");

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(backendPath(path), { credentials: "include", ...init });
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}: ${path}`);
        if (isClientError(res.status)) throw err;
        lastError = err;
        continue;
      }
      if (res.status === 204 || res.headers.get("content-length") === "0") {
        return undefined as T;
      }
      const data: T = await res.json();
      return data;
    } catch (err) {
      if (err instanceof Error && err.message.startsWith("HTTP 4")) throw err;
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError;
}

async function requestVoid(path: string, init?: RequestInit): Promise<void> {
  let lastError: Error = new Error("Unknown error");

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(backendPath(path), { credentials: "include", ...init });
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}: ${path}`);
        if (isClientError(res.status)) throw err;
        lastError = err;
        continue;
      }
      return;
    } catch (err) {
      if (err instanceof Error && err.message.startsWith("HTTP 4")) throw err;
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError;
}

function bearer(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

function json(token?: string): Record<string, string> {
  return { "Content-Type": "application/json", ...(token ? bearer(token) : {}) };
}

export const http = {
  get<T>(path: string, token?: string): Promise<T> {
    return request<T>(path, { headers: token ? bearer(token) : {} });
  },

  post<T>(path: string, body: unknown, token?: string): Promise<T> {
    return request<T>(path, {
      method: "POST",
      headers: json(token),
      body: JSON.stringify(body),
    });
  },

  put<T>(path: string, body: unknown, token?: string): Promise<T> {
    return request<T>(path, {
      method: "PUT",
      headers: json(token),
      body: JSON.stringify(body),
    });
  },

  delete(path: string, token?: string): Promise<void> {
    return requestVoid(path, {
      method: "DELETE",
      headers: token ? bearer(token) : {},
    });
  },
};
