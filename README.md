# Loja: frontend

Site of an e-commerce, with a public store and an admin area, built with Next.js 16 and React 19. The API is in [lojita-backend](https://github.com/HebertyRichards/lojita-backend).

> **Work in progress.** This README describes the target. Today sign-in, sign-up and passwords work. The product list and part of the admin area exist, but show no products until the API has them again. Cart, payment and orders do not exist yet. The [release plan](docs/PRD.md) says what comes in each step.

- [What each screen does, and the release plan](docs/PRD.md)
- [Technical decisions](docs/adr/README.md)
- [Vocabulary](CONTEXT.md)
- [Rules for working on the code](AGENTS.md)

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19 |
| Language | TypeScript strict, without `any` or type assertions |
| Validation and types | Zod 4: the schemas are the only source of types |
| Server data | TanStack Query 5, fed by tRPC 11 running inside Next.js (from step 4) |
| Shared screen state | Zustand, delivered by React Context (from step 6) |
| Cache | Redis, optional, only for public lists (from step 4) |
| Components | shadcn/ui, over Base UI |
| Styling | Tailwind CSS v4 with oklch design tokens |
| Login | Handled by the API: accounts confirmed by email, and a 1-hour JWT that renews itself, in HttpOnly cookies |
| Payment | Our own checkout page, with Stripe's payment fields embedded |
| Hosting | Railway |

## Requirements

- Node.js 24 or newer
- pnpm 12.30.1, the version pinned in `package.json`
- The [API](https://github.com/HebertyRichards/lojita-backend) running

## Setup

```bash
pnpm install
cp .env.example .env.local   # and fill in the variables below
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

The server checks them when it starts, with the rules in `src/schemas/env.ts`. If one is missing or wrong, it stops and says which one and why, without showing the value.

| Variable | Required | Description |
|---|---|---|
| `BACKEND_URL` | yes | Address of the API, such as `http://localhost:8000`. Server only, never sent to the browser |
| `REDIS_URL` | no | Address of the cache, used from step 4. Server only. Without it the site works, with no cache |
| `REDIS_ENABLED` | no | `true` turns the cache on. Server only |
| `NEXT_PUBLIC_APP_URL` | no | Public address of the site, used in the page metadata |

## Scripts

```bash
pnpm dev                 # development server
pnpm build               # production build
pnpm start               # production server
pnpm lint                # ESLint
pnpm exec tsc --noEmit   # types
pnpm check               # types and ESLint
pnpm test                # unit tests (Vitest)
pnpm test:browser        # the built site in Chrome and Firefox, with the real API (Playwright)
```

The browser tests need `pnpm build` before, [uv](https://docs.astral.sh/uv/), `lojita-backend` in the sibling folder and a Postgres only for tests in `TEST_DATABASE_URL`, because they erase every table in it. They use the Google Chrome of the machine; Firefox comes from `pnpm exec playwright install firefox`.

GitHub runs all of them on every pull request and on `main`. The state of each command is in [AGENTS.md](AGENTS.md).

## Structure

```
src/
├── app/                         # pages (App Router)
│   ├── page.tsx                 # server component, renders home-client.tsx
│   ├── products/                # product list
│   ├── admin/                   # admin area
│   ├── reset-password/          # new password, opened from the email link
│   └── api/
│       └── backend/[...path]/   # relay to the API
├── schemas/                     # Zod schemas, the only source of types
├── services/                    # calls to the API
├── hooks/                       # TanStack Query hooks
├── components/
│   ├── layout/                  # header, sign-in window and entrance to the admin area
│   ├── products/, categories/   # components of each subject
│   └── ui/                      # shadcn/ui
├── lib/
│   ├── api.ts                   # backendPath(): direct on the server, through the relay in the browser
│   ├── error-messages.ts        # from the API's error code to the text on screen
│   └── metadata.ts              # title and description of each page
└── proxy.ts                     # sends whoever is signed out away from /admin
```

## How a request travels

```
Browser
  ├── /api/trpc/...           screen data
  │     └── tRPC procedure, then service    (checks input and output, Redis for public lists)
  ├── /api/backend/...        sign-in, renewal, sign-out and photos
  │     └── relay                           (passes the login cookies on)
  └── both reach FastAPI, on Railway's private network
```

This is the target. Today everything still goes through the relay.

The browser never calls the API directly and its JavaScript never sees the login tokens. The reasons are in [ADR 0001](docs/adr/0001-browser-talks-only-to-the-site.md).

## Roles

| Role | What they can open |
|---|---|
| `CUSTOMER` | Store, cart and their own orders |
| `ADMIN` | Store and admin area |
| `FOUNDER` | Store, admin area and account management |

## Deploy

Railway, in the same project as the API. Only the site has a public address, and `BACKEND_URL` points to the API's internal one. The deploy has not been tested yet.
