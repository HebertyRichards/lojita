import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

export type TRPCContext = {
  headers: Headers;
};

export function createContext({
  req,
}: FetchCreateContextFnOptions): TRPCContext {
  return { headers: req.headers };
}
