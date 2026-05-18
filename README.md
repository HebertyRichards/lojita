# Loja — Frontend

E-commerce frontend built with Next.js 16, React 19, tRPC 11, and TanStack Query 5.

## Tech Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19 |
| Language | TypeScript strict — no `any`, no type assertions |
| Validation / Types | Zod 4 — schemas are the single source of types |
| RPC | tRPC 11 + superjson |
| Server state | TanStack Query 5 via `@trpc/react-query` |
| Components | shadcn/ui (Base UI variant) |
| Styling | Tailwind CSS v4 |
| Cache | Redis — optional via `REDIS_ENABLED` |

## Prerequisites

- Node.js 20+
- pnpm 9+
- Backend running (see [projetinho-backend](../projetinho-backend))

## Getting Started

```bash
pnpm install
cp .env.example .env.local   # fill in values
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Public URL of this app |
| `BACKEND_URL` | Real backend URL — server-only, never exposed to client |
| `REDIS_URL` | Redis connection string |
| `REDIS_ENABLED` | `true` / `false` — toggle Redis cache |

`BACKEND_URL` is only used by `proxy.ts`. All backend calls from services go through `/api/backend/*` which the proxy rewrites at the edge.

## Scripts

```bash
pnpm dev      # development server with hot reload
pnpm build    # production build
pnpm start    # production server
pnpm check    # tsc --noEmit && next lint
```

`pnpm check` rules:
- TypeScript errors → **error**
- Unused vars / functions → **warning**
- Bad React / TS practices → **error**

## Project Structure

```
src/
├── app/                # Pages (App Router)
│   ├── page.tsx        # async Server Component → renders home-client.tsx
│   ├── products/       # Product listing
│   ├── admin/          # Admin area (guarded by proxy.ts)
│   └── api/trpc/       # tRPC HTTP handler
├── providers/          # TanStack Query + tRPC provider
├── schemas/            # Zod schemas — only source of types
│   ├── product.ts
│   ├── category.ts
│   └── auth.ts
├── services/
│   ├── http.ts         # Base HTTP client — get/post/put/delete + 3-attempt retry
│   ├── products.ts
│   ├── categories.ts
│   ├── auth.ts         # Centralized auth (login, register, logout)
│   └── main.ts         # Service registry consumed by tRPC routers
├── trpc/               # tRPC init, context, routers
├── hooks/              # TanStack Query hooks via tRPC
├── components/         # shadcn/ui + domain components
└── lib/
    ├── api.ts          # backendPath() — routes calls through /api/backend/*
    └── metadata.ts     # Per-page metadata service
proxy.ts                # Route guard (/admin) + backend rewrite — Next.js 16
```

## Architecture

**Request flow:**

```
Browser
  └── tRPC client → /api/trpc
        └── tRPC router → services/main.ts
              └── http.ts (retry ×3)
                    └── /api/backend/api/... → proxy.ts → FastAPI
```

**Page pattern** — every route has two files:
- `page.tsx` — async Server Component, exports `metadata`, renders one client component
- `xxx-client.tsx` — `"use client"`, owns all UI and state

**Schema-first** — no `types/` folder. Every type comes from `z.infer<typeof schema>`. tRPC routers import Zod schemas directly for input validation.

**Retry logic** — `http.ts` retries failed requests up to 3 times sequentially. 4xx responses stop immediately (client errors won't benefit from retrying). After 3 failures the last error is thrown.

## Deploy

Target: **Vercel**

```bash
pnpm build
```

Set all env variables in the Vercel dashboard. Point `BACKEND_URL` to the Railway backend URL.

For full architecture and implementation details see [especificacoes.md](./especificacoes.md).
