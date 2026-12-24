import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/lib/api-error";
import { errorMessage } from "@/lib/error-messages";

export const SESSION_KEY = ["session"] as const;
/** With a fixed id, requests refused together show one notice. */
export const SESSION_ENDED_NOTICE = "session-ended";

const MAX_RETRIES = 3;
const FIRST_WAIT = 300;
const NOTICE_DURATION = 10_000;

/** A refusal would be the same the second time. Only a failure is worth another try. */
function shouldReadAgain(retries: number, error: Error): boolean {
  return retries < MAX_RETRIES && error instanceof ApiError && error.isTemporary;
}

/** Nothing the person who left had on screen may wait for the next one on the same device. */
export function forgetSession(client: QueryClient): void {
  client.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== SESSION_KEY[0] });
  client.setQueryData(SESSION_KEY, null);
}

export function createQueryClient(): QueryClient {
  function onError(error: Error, showsOwnError = false): void {
    if (!(error instanceof ApiError)) return;
    if (error.isSignedOut) {
      // null is a visitor, or someone who just signed out: for them no login ended (BR-112).
      const hadLogin = client.getQueryData(SESSION_KEY) !== null;
      forgetSession(client);
      if (hadLogin && !showsOwnError) {
        toast.error(errorMessage(error), { id: SESSION_ENDED_NOTICE, duration: NOTICE_DURATION });
      }
    }
    if (error.code === "FORBIDDEN" || error.code === "INVALID_CSRF") {
      void client.invalidateQueries({ queryKey: SESSION_KEY });
    }
  }

  const client = new QueryClient({
    queryCache: new QueryCache({ onError: (error) => onError(error) }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _result, mutation) =>
        onError(error, mutation.meta?.showsOwnError),
    }),
    defaultOptions: {
      queries: {
        retry: shouldReadAgain,
        retryDelay: (retries) => FIRST_WAIT * 3 ** retries,
        networkMode: "always",
      },
      // Never repeated: a write may have worked without the answer arriving (BR-116).
      mutations: { retry: false, networkMode: "always" },
    },
  });
  return client;
}
