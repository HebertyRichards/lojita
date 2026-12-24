# ADR 0003: Cart in the browser, with only product and quantity

## Context

The visitor builds the cart without an account and signs in only to pay (BR-106, BR-107). The old specification used `sessionStorage`, which is lost when the tab closes and is not shared with another tab.

## Decision

- Keep the cart in `localStorage`, with only the product id and the quantity.
- Name, photo, price and stock come from the API every time the cart opens. The total that counts is the one the API computes.
- Empty it when the API confirms the order as paid, and on sign-out.

## Alternatives

- **Cart saved to the account.** The customer would start on the phone and finish on the computer. Switch when the store wants that or the abandoned cart email. It costs a table, routes and merging with the visitor's cart.

## Rejected alternatives

- **`sessionStorage`.** It was already planned. It loses everything when the tab closes.
- **Keeping the price too.** It would save a request. The customer would see an old price and the server would charge another.

## Consequences

- The cart does not follow the customer to another device.
- Whoever uses the browser can alter its content. It has no effect, because the API checks product, quantity and price.
- The server does not know the cart when it builds the page, so the number at the top appears a moment later.

## Amendment (Zustand holds the cart)

The owner asked for Zustand with the Context API to coordinate cart, catalogue and filters. The cart stays in `localStorage` with only the id and the quantity; what changes is who reads and writes it.

- One Zustand store holds the cart and saves it with the `persist` option, with a version number. Header, product page and cart read the same store, so the number at the top always matches.
- The store is created inside a provider and delivered by Context, as [Zustand recommends for Next.js](https://zustand.docs.pmnd.rs/learn/guides/nextjs). A store at the top of a file is shared by everyone the server attends.
- It is read from `localStorage` only after the page appears, so the server and the browser draw the same thing first.
- [`persist` does not check what it reads](https://zustand.docs.pmnd.rs/reference/middlewares/persist). It goes through the Zod schema, and invalid content becomes an empty cart.

Rejected in this review:

- **Products, prices and filters in Zustand too.** One place for everything is tempting. Products already live in TanStack Query, and a second copy shows an old price. Applied filters live in the address, or sharing a search and the back button stop working (BR-104). Only the choices not applied yet stay in the store.
- **Only Context, without Zustand.** No new package. Every change redraws all the components that use the context, and saving, versions and reading after the page appears would be written by hand.
