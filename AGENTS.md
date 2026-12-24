<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md

The operating contract for every coding agent in this repository. Claude Code also reads `CLAUDE.md`, which holds the step-by-step way of working and the validation rules.

## Project

The site of Loja, an e-commerce with a public store and an admin area. The server (`lojita-backend`, in the sibling folder) decides price, stock, role and status; this repository shows them. Docs and code are in English. Text on screen is in Brazilian Portuguese, and the owner is answered in simple Portuguese.

Stack: Next.js 16, React 19, TypeScript strict, Tailwind v4, tRPC 11, TanStack Query 5, Zustand (from step 6), Redis as a cache, Zod 4, pnpm. Published on Railway next to the API.

**The code is not there yet.** Sign-in still uses the cookies and tokens of the previous login, replaced in step 2B of the PRD. Do not extend that code outside step 2B; new code follows the ADRs.

## Where things are written down

- `docs/PRD.md`: what each screen does, from `BR-101`, and the release plan of the screens.
- `../lojita-backend/docs/PRD.md`: business rules (`BR-001` onwards) and open decisions (`D-01` onwards).
- `../lojita-backend/CONTEXT.md`: the business vocabulary. `CONTEXT.md` here has only screen terms.
- `docs/adr/` and `../lojita-backend/docs/adr/`: decisions that are hard to reverse.

If a task contradicts one of them, say so before changing anything. An open decision is not settled in code: ask the owner.

## Commands

| What | Command | Gate | State on 2026-12-23 |
|---|---|---|---|
| Install | `pnpm install --frozen-lockfile` | | |
| Run | `pnpm dev` | | needs `BACKEND_URL` |
| Types | `pnpm exec tsc --noEmit` | yes | passes |
| Lint | `pnpm lint` | yes | fails: 7 errors, 2 warnings |
| Build | `pnpm build` | yes | fails on `/reset-password`: `useSearchParams` outside `Suspense` |

`pnpm check` does not work: it calls `next lint`, removed in Next.js 16. Step 2B fixes the build, with the page that breaks it. Step 2C fixes lint and `pnpm check` and updates this table. Until then, a change may not raise the number of errors. There are no automated tests; step 2C adds Vitest and Playwright, in Chrome and Firefox, and makes GitHub run everything on every push and pull request.

## Rules

- `page.tsx` is an async server component with `metadata`. The interactive part goes in a `*-client.tsx` next to it.
- Data flows from the API through service (`src/services/`, server only), tRPC procedure (`src/trpc/routers/`), hook (`src/hooks/`) and component, with one schema (`src/schemas/`) checking input and output. A component never calls `fetch`. Today the hooks still call the services from the browser; step 4 changes that.
- Types come from the schema, with `z.infer`. Do not create domain types in `src/types/`.
- `any`, `as` and `!` are lint errors by owner decision. Only `as const` is allowed. Outside data goes through the schema instead of `as`.
- Server data stays in TanStack Query, never copied into `useState` by a `useEffect`.
- Error messages live in one file, from the API's code to the Portuguese text. Today the screens show `error.message`, which is `HTTP 401: /api/...`, and several failures show nothing.
- `ProductForm` has no Zod resolver today, so it sends whatever was typed. It gets one in step 4.
- `src/lib/redis.ts` exists and nothing uses it. As written, a request waits through many reconnections when Redis is down; step 4 gives it short timeouts before the first use.
- Environment variables are read only through `src/lib/env.ts`, checked by `src/schemas/env.ts`. The exceptions are `NODE_ENV` and `NEXT_RUNTIME`, set by Next.js. `src/instrumentation.ts` runs the check when the server starts.
- Page titles and descriptions live in `src/lib/metadata.ts` (BR-118). The root layout already adds the store name, so a title there never repeats it. Today they do, and the tab reads "Produtos — Loja | Loja"; step 2B fixes it.
- Next.js calls `register()` in `src/instrumentation.ts` by itself when the server starts. No import of it exists, and it is not dead code.
- Sentry comes in step 4 (ADR 0004). Its default settings copy request bodies, so passwords and CPF, to another company: never run its install wizard or accept the defaults.
- Interface components come from `src/components/ui/` (shadcn over Base UI, not Radix: the props differ).
- `proxy.ts` must be in `src/`. At the root, where it is today, Next.js ignores it and `/admin` opens without a login.
- `src/services/http.ts` retries any request that gets a 5xx up to 3 times, including `POST`. Step 2B limits retries to `GET`, because a repeated sign-in would count as several wrong attempts.
- Pydantic sends `Decimal` as text in JSON by default, while `productSchema` expects a number. Settle one format in both repositories in backend step 3B.
- A page cannot fetch API data during the build: Railway's private network exists only while the service is running.
- The checkout is a page of this site. Never redirect to a Stripe page and never create a card field of our own: the card and Pix fields come from Stripe's library, embedded in our page ([decision in the backend](https://github.com/HebertyRichards/lojita-backend/blob/main/docs/adr/0005-stripe-hosted-payment-confirmed-by-webhook.md)).
- Hiding a button protects nothing. Every permission shown here must exist in the API.

## What must never break

The API is the guarantee; this table is what the site can spoil.

| Rule | Enforced in | Covered by |
|---|---|---|
| BR-102 nothing promised without a rule | `src/app/home-client.tsx`, **broken today**: it announces "até 50%" and free shipping | not covered yet |
| BR-107 "pago" only when the server says so | the API; the screen only asks, built in step 7 | not covered yet |
| BR-109 admin only for those who manage | the API, plus `proxy.ts`, **broken today** | not covered yet |
| Login tokens out of reach of the page's JavaScript | **broken today**: the sign-in response passes through the page before `src/app/api/auth/session/route.ts` stores it. From step 2B the API writes the HttpOnly cookies itself and that route is removed | not covered yet |

## What the checks don't prove

- Types and lint do not catch a difference between a schema here and the one in the API.
- The build opens no screen. A visual change is checked at 360 pixels wide.
- The Railway deploy has never been tested.

## Done when

- Types, lint and build ran and the output was shown, with old failures separated from new ones.
- The PRD, `CONTEXT.md` or an ADR changed in the same change when a rule, a term or a decision changed, and the step status in the PRD is current.
