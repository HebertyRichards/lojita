# Architecture Decision Records

Technical decisions that only touch the site. The ones that apply to the whole project (Railway, database, login, photos, payment, email) are in the [backend repository](https://github.com/HebertyRichards/lojita-backend/tree/main/docs/adr), together with the bar for writing an ADR. Each repository has its own numbering: when citing an ADR from the other one, say which.

An ADR here is a decision already taken. Whether it is built yet is in the release plan of the [PRD](../PRD.md).

Sections, in this order: Context, Decision, Alternatives (optional), Rejected alternatives (at least one) and Consequences. The file starts at the title, with no metadata block above it. A revisited decision gets `## Amendment (<reason>)` in the same file, without editing the original text.

## Index

| ADR | Decision |
| --- | --- |
| [0001](0001-browser-talks-only-to-the-site.md) | The browser talks only to the site, which relays to the API. Amended: a thin BFF, with the login cookies written by the API |
| [0002](0002-tanstack-query-without-trpc.md) | TanStack Query with services, without tRPC. Reversed: tRPC is the layer inside Next.js, between the hooks and the API. Redis caches public lists there |
| [0003](0003-cart-in-the-browser.md) | Cart in the browser, with only product and quantity. Amended: held by a Zustand store |
| [0004](0004-site-errors-in-sentry.md) | Unexpected errors of the site go to Sentry, without personal data. The API is not covered |
