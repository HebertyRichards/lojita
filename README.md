# Loja — Frontend

Frontend de e-commerce construído com Next.js 16 e React 19.

## Tech Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19 |
| Linguagem | TypeScript strict — sem `any`, sem type assertions |
| Validação / Tipos | Zod 4 — schemas são a única fonte de tipos |
| Server state | TanStack Query 5 |
| Componentes | shadcn/ui (Base UI variant) |
| Estilização | Tailwind CSS v4 + design tokens oklch |
| Auth | Cookies HTTP-only gerenciados pelo backend (Supabase Auth) |

## Pré-requisitos

- Node.js 20+
- pnpm 9+
- Backend rodando (ver [projetinho-backend](../projetinho-backend))

## Setup

```bash
pnpm install
cp .env.example .env.local   # preencher variáveis abaixo
pnpm dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Variáveis de Ambiente

| Variável | Descrição |
|---|---|
| `BACKEND_URL` | URL do backend — apenas server-side, nunca exposta ao cliente |

`BACKEND_URL` é usada exclusivamente pelo proxy `/api/backend/[...path]`.  
Todo request do browser passa por esse proxy, que injeta o token do cookie como Bearer.

## Scripts

```bash
pnpm dev      # servidor de desenvolvimento com hot reload
pnpm build    # build de produção
pnpm start    # servidor de produção
pnpm check    # tsc --noEmit && next lint
```

## Estrutura

```
src/
├── app/                         # Páginas (App Router)
│   ├── page.tsx                 # Server Component → home-client.tsx
│   ├── products/                # Listagem de produtos
│   ├── admin/                   # Área admin (guards no middleware)
│   ├── reset-password/          # Redefinição de senha via link
│   └── api/
│       ├── auth/session/        # GET/POST/DELETE — gerencia cookies de auth
│       └── backend/[...path]/   # Proxy reverso → FastAPI
├── schemas/                     # Zod schemas — única fonte de tipos
│   ├── product.ts
│   ├── category.ts
│   └── auth.ts
├── services/                    # Funções de acesso à API
│   ├── auth.ts                  # login, register, logout, recoverPassword
│   ├── session.ts               # setSession, getSession
│   ├── products.ts
│   └── categories.ts
├── hooks/                       # TanStack Query hooks
├── components/
│   ├── layout/
│   │   ├── AuthModal.tsx        # Login / registro / recuperação de senha
│   │   └── Header.tsx
│   └── ui/                     # shadcn/ui + componentes de domínio
└── lib/
    ├── api.ts                   # backendPath() — SSR direto, browser via proxy
    └── metadata.ts              # Metadados por página
middleware.ts                    # Guard /admin + rewrite de /api/backend
```

## Arquitetura

**Fluxo de request:**

```
Browser
  └── fetch → /api/backend/api/...
        └── middleware.ts (proxy)
              └── injeta sb-access-token como Bearer
                    └── FastAPI
```

**SSR vs browser:**

```typescript
// lib/api.ts
backendPath("/api/products")
  // server: process.env.BACKEND_URL + "/api/products"  (direto)
  // browser: "/api/backend/api/products"               (pelo proxy)
```

**Schema-first** — sem pasta `types/`. Todo tipo vem de `z.infer<typeof schema>`.

**Padrão de página** — cada rota tem dois arquivos:
- `page.tsx` — Server Component assíncrono, exporta `metadata`
- `*-client.tsx` — `"use client"`, dono de toda UI e estado

## Auth

Fluxo baseado em cookies HTTP-only — o browser nunca vê os tokens.

```
Login
  └── POST /api/auth/login (backend)
        └── retorna { accessToken, refreshToken }
              └── POST /api/auth/session (Next.js)
                    └── seta sb-access-token (1h) + sb-refresh-token (30d)

Request autenticado
  └── browser envia cookie automaticamente
        └── proxy lê sb-access-token → Authorization: Bearer <token>
              └── backend valida com Supabase Auth
```

Recuperação de senha: o backend envia e-mail com link `/reset-password?access_token=...`.  
Não há entrada manual de código — fluxo 100% link-based.

## Roles

| Role | Acesso no frontend |
|---|---|
| `CUSTOMER` | Loja pública |
| `ADMIN` | Loja + painel `/admin` |
| `FOUNDER` | Loja + painel `/admin` + gestão de usuários |

## Deploy

Target: **Vercel**

```bash
pnpm build
```

Configure `BACKEND_URL` no painel da Vercel apontando para a URL do Railway.
