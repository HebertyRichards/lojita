import type { QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api-error";
import { createQueryClient, SESSION_KEY } from "@/lib/query-client";
import type { ErrorCode } from "@/schemas/api-error";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

const SESSION = {
  account: { name: "Ana", email: "ana@example.com", role: "CUSTOMER" },
  csrfToken: "csrf",
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(toast.error).mockClear();
});

afterEach(() => {
  vi.useRealTimers();
});

function refusal(status: number, code: ErrorCode): ApiError {
  return new ApiError(status, { code, fields: {}, params: {} });
}

/** Reads until the client gives up and returns how many times it tried. */
async function countReads(client: QueryClient, error: ApiError, key = "products") {
  const queryFn = vi.fn().mockRejectedValue(error);
  const failure = expect(client.fetchQuery({ queryKey: [key], queryFn })).rejects.toBe(error);
  await vi.runAllTimersAsync();
  await failure;
  return queryFn.mock.calls.length;
}

async function countWrites(client: QueryClient, error: ApiError, meta = {}) {
  const mutationFn = vi.fn().mockRejectedValue(error);
  const mutation = client.getMutationCache().build(client, { mutationFn, meta });
  const failure = expect(mutation.execute(undefined)).rejects.toBe(error);
  await vi.runAllTimersAsync();
  await failure;
  return mutationFn.mock.calls.length;
}

describe("trying again", () => {
  it.each([refusal(500, "INTERNAL_SERVER_ERROR"), ApiError.noAnswer()])(
    "a read that keeps failing with $code is tried again 3 times and no more",
    async (error) => {
      expect(await countReads(createQueryClient(), error)).toBe(4);
    },
  );

  it.each([refusal(403, "FORBIDDEN"), refusal(404, "NOT_FOUND")])(
    "a read refused with $code is not tried again",
    async (error) => {
      expect(await countReads(createQueryClient(), error)).toBe(1);
    },
  );

  it.each([refusal(500, "INTERNAL_SERVER_ERROR"), ApiError.noAnswer()])(
    "BR-116: a write that failed with $code is never repeated",
    async (error) => {
      expect(await countWrites(createQueryClient(), error)).toBe(1);
    },
  );
});

describe("BR-112: a login that ended", () => {
  const ended = refusal(401, "SESSION_ENDED");

  function clientWith(session: typeof SESSION | null): QueryClient {
    const client = createQueryClient();
    client.setQueryData(SESSION_KEY, session);
    client.setQueryData(["orders"], ["an order"]);
    return client;
  }

  it("forgets what the person had on screen and shows one notice", async () => {
    const client = clientWith(SESSION);

    await Promise.all([countReads(client, ended, "a"), countReads(client, ended, "b")]);

    expect(client.getQueryData(["orders"])).toBeUndefined();
    expect(client.getQueryData(SESSION_KEY)).toBeNull();
    expect(toast.error).toHaveBeenCalledOnce();
    expect(toast.error).toHaveBeenCalledWith(
      "Sua sessão terminou. Entre de novo para continuar.",
      expect.anything(),
    );
  });

  it("is announced when a write finds out", async () => {
    await countWrites(clientWith(SESSION), ended);

    expect(toast.error).toHaveBeenCalledOnce();
  });

  it("shows no notice to a visitor", async () => {
    await countReads(clientWith(null), ended);

    expect(toast.error).not.toHaveBeenCalled();
  });

  it("shows no notice when the form shows its own error, but still forgets the data", async () => {
    const client = clientWith(SESSION);

    await countWrites(client, ended, { showsOwnError: true });

    expect(toast.error).not.toHaveBeenCalled();
    expect(client.getQueryData(["orders"])).toBeUndefined();
    expect(client.getQueryData(SESSION_KEY)).toBeNull();
  });
});
