# Loja, the screens

The site where the customer buys and the admin runs the catalogue. The business vocabulary (product, offer, featured, order, reservation and so on) is in the [backend CONTEXT](https://github.com/HebertyRichards/lojita-backend/blob/main/CONTEXT.md) and applies here too. This file has only the terms of the screens. Docs and code use the English term; the word in brackets is the one shown on screen.

## Language

**Site**:
This repository, the part people see.
_Avoid_: front, app (it may sound like a mobile app)

**Admin area** (screens: Admin):
The pages under `/admin`, for admins and founders. "Admin" alone is the person.
_Avoid_: dashboard (it is only the first screen of the admin area), panel

**Section** (screens: Seção):
A block of the home page: banners, offers, featured, latest or all products.
_Avoid_: showcase, carousel (it is only one way to display it)

**Product card**:
The box with photo, name and price shown in the lists. In code: `ProductCard`.
_Avoid_: card alone (it may mean a credit card)

**Checkout** (screens: Finalizar compra):
The store's own page with address, items, total and payment. Stripe only draws the payment fields inside it. In the API, `checkout session` is the charge, not this page.
_Avoid_: cart, Stripe page (there is none)

**Summary** (screens: Resumo):
The part of the Checkout with items, shipping and total.
_Avoid_: cart

**Confirmation** (screens: Confirmação):
The page after the Checkout. It shows the status of the order and does not decide it.
_Avoid_: success, thank you

**Relay**:
The `/api/backend` route, which passes sign-in and photos from the browser on to the API.
_Avoid_: proxy (see below)

**BFF**:
The part of the site that runs on the server and talks to the API: the tRPC procedures and the Relay. It holds no business rule.
_Avoid_: backend, API (both mean the Python server)

## Relationships

- The home page has several **Sections**; each **Section** has **Product cards** or banners.
- The purchase path is cart, **Checkout** and **Confirmation**.
- The **Checkout** contains the **Summary**.

## Flagged ambiguities

- `proxy` is two things: the Next.js `proxy.ts`, which runs before a page, and the `/api/backend` route. In the docs, the second one is the **Relay**.
