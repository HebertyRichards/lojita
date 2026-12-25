<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

The operating contract for every coding agent in this repository. Claude Code also reads `CLAUDE.md`, which holds the step-by-step way of working and the validation rules.

## Project

The site of Loja, an e-commerce with a public store and an admin area. The server (`lojita-backend`, in the sibling folder) decides price, stock, role and status; this repository shows them. Docs and code are in English. Text on screen is in Brazilian Portuguese, and the owner is answered in simple Portuguese.

Stack: Next.js 16, React 19, TypeScript strict, Tailwind v4, tRPC 11, TanStack Query 5, Zustand (from step 6), Redis as a cache, Zod 4, pnpm. Published on Railway next to the API.

**The code is halfway.** Sign-in, sign-up, passwords and the entrance to the admin area are on the new login (step 2B). The product and category screens call endpoints the API does not have yet, so their lists show an error until steps 3B and 4. New code follows the ADRs.

## Where things are written down

- `docs/PRD.md`: what each screen does, from `BR-101`, and the release plan of the screens.
- `../lojita-backend/docs/PRD.md`: business rules (`BR-001` onwards) and open decisions (`D-01` onwards).
- `../lojita-backend/CONTEXT.md`: the business vocabulary. `CONTEXT.md` here has only screen terms.
- `docs/adr/` and `../lojita-backend/docs/adr/`: decisions that are hard to reverse.

If a task contradicts one of them, say so before changing anything. An open decision is not settled in code: ask the owner.

## Commands

| What | Command | Gate | State on 2026-12-24 |
|---|---|---|---|
| Install | `pnpm install --frozen-lockfile` | | |
| Run | `pnpm dev` | | needs `BACKEND_URL` |
| Types | `pnpm exec tsc --noEmit` | yes | passes |
| Lint | `pnpm lint` | yes | passes, with 1 warning: the product photo without `next/image`, until step 4 |
| Types and lint | `pnpm check` | | passes |
| Unit tests | `pnpm test` | yes | passes |
| Build | `pnpm build` | yes | passes |
| Browser tests | `pnpm test:browser` | on GitHub | passes |

`pnpm test:browser` opens the built site in Chrome and Firefox, on a wide screen and at 360 pixels, with the real API. It starts both servers itself and needs `pnpm build` before, `uv`, the backend in the sibling folder and a Postgres only for tests in `TEST_DATABASE_URL`: every table in it is erased.

GitHub runs all of this on every pull request and on `main` (`.github/workflows/ci.yml`), with the backend branch of the same name, or `main` when there is none. `pnpm audit --prod` runs there too. It turns red on any alert in a production package, but does not block the merge, because a new alert can appear without any change here.

## Rules

- `page.tsx` is an async server component with `metadata`. The interactive part goes in a `*-client.tsx` next to it.
- Data flows from the API through service (`src/services/`, server only), tRPC procedure (`src/trpc/routers/`), hook (`src/hooks/`) and component, with one schema (`src/schemas/`) checking input and output. A component never calls `fetch`. Today the hooks still call the services from the browser; step 4 changes that.
- Types come from the schema, with `z.infer`. Do not create domain types in `src/types/`: it holds only shapes that are not data, such as what a React context delivers. `global.d.ts` there declares the `meta` a mutation accepts, so a misspelled mark is a type error, and lets `style` take CSS variables without `as`.
- `any`, `as` and `!` are lint errors by owner decision. Only `as const` is allowed. Outside data goes through the schema instead of `as`.
- Server data stays in TanStack Query, never copied into `useState` by a `useEffect`.
- Error messages live in `src/lib/error-messages.ts`, from the API's code to the Portuguese text. A form shows them with `showFormError`. The product and category screens still let several failures pass in silence; step 4 fixes them.
- `ProductForm` has no Zod resolver today, so it sends whatever was typed. It gets one in step 4.
- `src/lib/redis.ts` exists and nothing uses it. As written, a request waits through many reconnections when Redis is down; step 4 gives it short timeouts before the first use.
- Environment variables are read only through `src/lib/env.ts`, checked by `src/schemas/env.ts`. The exceptions are `NODE_ENV` and `NEXT_RUNTIME`, set by Next.js. `src/instrumentation.ts` runs the check when the server starts.
- Page titles and descriptions live in `src/lib/metadata.ts` (BR-118). The root layout adds the store name, so a title there never repeats it. The home page is the exception: Next.js does not apply the layout's template to it.
- Next.js calls `register()` in `src/instrumentation.ts` by itself when the server starts. No import of it exists, and it is not dead code.
- Sentry comes in step 4 (ADR 0004). Its default settings copy request bodies, so passwords and CPF, to another company: never run its install wizard or accept the defaults.
- Interface components come from `src/components/ui/` (shadcn over Base UI, not Radix: the props differ).
- `proxy.ts` must be in `src/`. At the root Next.js ignores it, without a warning, and `/admin` opens without a login.
- A login that ended is announced only in `src/lib/query-client.ts`, and a login check that failed only in `src/components/layout/LoginNotice.tsx` (BR-112). A mutation whose form shows every refusal, the end of the login included, carries `meta: { showsOwnError: true }`.
- A read that failed is tried again at most 3 times, by owner decision, in `src/lib/query-client.ts` and nowhere else: a second loop would multiply the tries. `src/services/http.ts` repeats a request, even a write, in one case: the API answered `ACCESS_EXPIRED`, so it did nothing, and the login was renewed.
- The page asks for the session only when the `signed_in` cookie exists (backend ADR 0003). A visitor makes no request, so a 401 in the log always means that a login expired or ended. That cookie decides only whether to ask, never what to show.
- A new login route also goes in the list of the relay, `src/app/api/backend/[...path]/route.ts`. Anything outside the list answers 404.
- `Form` receives the whole `form` of React Hook Form. Without it every field breaks the page when it opens.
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
| BR-109 admin only for those who manage | the API, plus `src/proxy.ts` and `src/components/layout/AdminGate.tsx` | `tests/unit/proxy.test.ts`, `tests/browser/admin.spec.ts` |
| BR-121 an unconfirmed account does nothing | the API, which gives it no session; the code step in `src/components/layout/AuthModal.tsx` | the API's tests, `tests/browser/account.spec.ts` |
| BR-116 one click, one action | `src/hooks/useSingleSubmit.ts`, on the login screens; the others in step 4 | `tests/unit/single-submit.test.ts`, `tests/unit/http.test.ts`, `tests/browser/account.spec.ts` |
| Login tokens out of reach of the page's JavaScript | the API writes HttpOnly cookies and the relay passes them on; no answer carries a token | `tests/unit/relay.test.ts`, `tests/browser/login.spec.ts` |
| Another site cannot act for a signed-in person | the relay refuses a write that does not come from this site; the API asks for the CSRF token | the API's tests, `tests/unit/relay.test.ts` |

## What the checks don't prove

- Types and lint do not catch a difference between a schema here and the one in the API.
- The build opens no screen, and the browser tests do not judge the look. A visual change is checked by eye at 360 pixels wide.
- The browser tests leave out the product and category lists, which fail until steps 3B and 4, and Safari.
- They run on `localhost` without HTTPS, and no email leaves: the messages go to a file.
- A change only in the API is tried against the site at the next pull request here, or by running the workflow by hand.
- The Railway deploy has never been tested.

## Done when

- Types, lint, unit tests and build ran and the output was shown, with old failures separated from new ones.
- The PRD, `CONTEXT.md` or an ADR changed in the same change when a rule, a term or a decision changed, and the step status in the PRD is current.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
