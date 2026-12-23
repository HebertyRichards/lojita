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
