# ADR 0002: TanStack Query with services, without tRPC

## Context

The old specification asked for tRPC between the screen and the services. Commit `67f7872` replaced tRPC with plain TanStack Query, but the packages and the file `src/trpc/trpc.ts` stayed in the project, unused.

## Decision

- The path is Zod schema, service, hook and component. The service calls the API, the hook uses TanStack Query and the component knows only the hook.
- In step 4, remove the `@trpc/*`, `superjson` and `ioredis` packages, with `src/trpc/` and `src/lib/redis.ts`. None of them is used.

## Rejected alternatives

- **tRPC.** It carries the server's types to the screen without repeating them. Here the server is Python, so the types would still be written by hand, with one more layer.
- **Redis in the site.** It would keep ready-made lists. TanStack Query already caches in the browser, and the API has its own optional cache.

## Consequences

- The Zod schemas repeat the Pydantic ones. When only one changes, the screen breaks: it already happened with `categoryId` and `category_id`.
- Services do not pass the response through the schema today, so a difference shows up only on the screen. Step 4 makes the service check the response.
