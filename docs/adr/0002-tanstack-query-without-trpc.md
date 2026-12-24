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

## Amendment (tRPC returns as the BFF layer, by owner decision)

This reverses the title and the rejection of tRPC. The rejection looked at tRPC as if its server were the Python API. The owner's point is that it runs inside Next.js: the browser talks to tRPC, and tRPC talks to the API. That makes it the BFF of ADR 0001.

- The path is component, hook, tRPC procedure, service and API. TanStack Query stays in the hooks, fed by tRPC.
- Procedures and services run only on the Next.js server. The browser never learns an address of the API.
- Every procedure has a Zod schema for the input and another for the output. If the API answers something different, it fails on the server with a clear log, instead of breaking the screen.
- A procedure holds no business rule and decides no permission. It passes the login cookies, the CSRF header and the visitor's IP on, and turns the API's error into the matching tRPC error.
- Three things stay out of tRPC. Sign-in, renewal and sign-out use the relay, because the API writes the cookies. Photos use the relay, to go through without being held in memory. The Stripe webhook has its own route, because its body cannot be changed.
- Use `@trpc/tanstack-react-query`, which the [tRPC guide](https://trpc.io/docs/client/react) recommends for new projects, with the [fetch adapter](https://trpc.io/docs/server/adapters/nextjs) and `httpBatchLink`.
- In step 4, remove `@trpc/react-query`, `@trpc/next` and `superjson`. The first is replaced and the second is for the old Pages Router.
- `superjson` carries values JSON does not have, such as `Date` and `Map`. Here every answer comes from Python already as JSON, so there is nothing for it to carry. It is [optional](https://trpc.io/docs/server/data-transformers) and must be set on both ends; today it is set only on the server, which would break the first real call.

What it costs:

- tRPC carries the types from Next.js to the screen, not from Python to Next.js. The Zod schemas still repeat the Pydantic ones, and the output check is what reveals a difference.
- One more file per subject, and one more place to look when a request fails.
- The project left tRPC once, in the commit cited above. The hooks written since then are rewritten in step 4.

## Amendment (Redis as the cache of the site, by owner decision)

This reverses the rejection of Redis. The owner wants the catalogue cached in the site.

- Redis runs as a private service on Railway, and only the Next.js server reaches it. `ioredis` stays.
- It keeps public lists for at most 60 seconds, and a write in the admin clears them. What may never be cached is in `CLAUDE.md`.
- The API stops using Redis (backend ADR 0002). Two caches in a row add up their delays, and after an edit nobody would know which one is showing the old price.

Alternatives:

- **The cache built into Next.js (`use cache`).** It [keeps entries in the memory of the server](https://nextjs.org/docs/app/api-reference/directives/use-cache) and needs no extra service. Switch if Redis takes too much of the US$ 5. It costs losing the cache on every deploy, and a separate cache per copy if the site ever runs on more than one.

What it costs:

- Redis has no plan of its own: it uses the same US$ 5 as the site and the API. Memory costs [US$ 10 per GB a month](https://docs.railway.com/reference/pricing/plans), so 100 MB are about US$ 1.
- A list may show a product that has just sold out for up to a minute. The cart and the checkout ask the API and refuse it.
- If clearing fails, the old list lasts until the 60 seconds end, and then corrects itself.

## Amendment (the API uses Redis for the login)

"The API stops using Redis" was about a cache and holds for the cache. The API now keeps sessions, attempts and codes in Redis (backend ADR 0003). If both use the same one, the site erases only its own keys and never the whole Redis: that would sign everyone out. Whether they share it is settled in step 4, because a full cache wants to drop keys and the login must not lose any.
