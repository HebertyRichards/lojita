@AGENTS.md

# How Claude works in this repository

`AGENTS.md`, imported above, says what the project is and what must never break. This file says how to carry out a task and what to validate.

## Before writing code

1. Find the requirement (BR-1NN) in `docs/PRD.md` and read its acceptance criteria. If the screen depends on a business rule, read that one in the backend PRD too. No requirement for a new behaviour: write it there first and show it to the owner.
2. Check the release plan. If the task belongs to a later step, or needs an endpoint the API does not have yet, say so before starting.
3. Read the ADR the task touches, and the matching guide in `node_modules/next/dist/docs/` for any Next.js feature you will use.
4. Look for an existing component, hook or schema before creating one. Open the file in `src/components/ui/` to see its real props.

Stop and ask the owner when the task depends on an open decision (D-NN), changes a business rule, needs a new package, or puts a promise on a screen that the server does not back.

## Order of work for a new screen

1. Schema in `src/schemas/`, compared field by field with the Pydantic schema in `../lojita-backend/schemas/`.
2. Service in `src/services/`, which calls the API. It runs only on the server (`import "server-only"`).
3. tRPC procedure in `src/trpc/routers/`, with the schemas in `.input()` and `.output()`, calling the service.
4. Hook in `src/hooks/`: `useQuery` to read, `useMutation` to write. After a write, invalidate every query that shows that data.
5. Component, knowing only the hook.
6. `page.tsx` with `metadata`, plus the `*-client.tsx` with the interactive part.
7. The four states: loading, error with a retry button, empty and filled.
8. Look at it at 360 pixels wide, then on a wide screen, then with the keyboard only.
9. Run the gates from `AGENTS.md`.

## Validating forms

Validation here helps the person typing. The server repeats all of it and has the last word, so its error must also reach the field. Use React Hook Form with the Zod schema, never checks written by hand inside the component.

| Input | Rule |
|---|---|
| Text | trimmed; required fields refuse only spaces; same maximum length as the API |
| Email | valid format, sent in lowercase |
| Password | `BR-003`: 8 or more characters with upper and lower case, digit and special character, at most 72 bytes (`TextEncoder`, not `length`). One shared schema for sign-up, change and recovery: `newPasswordSchema` |
| Confirmation code | `BR-121`: text of 6 digits, may start with 0, numeric keyboard, `autoComplete="one-time-code"` |
| Password at sign-in | only "not empty", so the screen does not reveal the rule or block an old password |
| Price | above 0, at most 2 decimal places, accepts the Brazilian comma |
| Stock and quantity | whole number; stock from 0, quantity from 1 up to the stock |
| CPF | 11 digits with valid check digits, accepted with or without dots and dash, sent as digits only, numeric keyboard |
| Postal code (CEP) | 8 digits, sent as digits only, numeric keyboard |
| Offer | price below the normal one, end after start |
| Photo | JPEG, PNG, WebP or GIF up to 15 MB, checked before the upload starts |
| Banner link and return address | starts with `/` and not with `//` |
| Page, filter and search in the address | parsed with Zod; an invalid value falls back to the default instead of breaking the page |
| Content of `localStorage` | parsed with Zod; invalid content becomes an empty cart |

- The error appears next to the field, in Portuguese, linked with `aria-describedby`. What was typed stays there.
- Every write goes through the shared hook of BR-116, `useSingleSubmit`. Disabling the button is not enough: it only takes effect when React redraws, so the hook also refuses a second call at once. No component builds its own version.
- An order carries a key created when the checkout opens and sent again on a retry, so the API recognises a repetition.
- Send only the fields of the schema. Never send role, status or a product price. The total the customer saw goes with the order only for the server to compare (`BR-012`).

## Data and state

- Server data lives in TanStack Query. Search, filter and page live in the address. The cart lives in a Zustand store saved in `localStorage` (ADR 0003). `useState` is for what only that component needs, such as an open menu.
- Zustand holds what several components share and the server does not know: the cart, and in the catalogue the open filter panel and the choices not applied yet. Applying them writes to the address. Never copy products, prices or the session into a store.
- React Context delivers the session and the stores. A store is created inside its provider, once per page load, never at the top of a file: on the server that file is shared by every visitor.
- Every filter used by a query is part of its `queryKey`.
- Prices are shown with `Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })` and dates in Brasília time. The site never adds up a total to charge: it shows the one the API returned.
- The cart, checkout and order screens never show a value as final while the request is loading.
- What Stripe's library answers in the browser is only a message for the person. The order status comes from the API.

## Access and security

- Decide what to show from the role returned by the session request, never from something stored in the browser.
- On an `ACCESS_EXPIRED`, `src/services/http.ts` asks for one renewal through the relay and repeats the request. The tRPC client does the same from step 4. Any other 401 means signed out. Requests that fail at the same moment share one renewal. If the renewal is refused, the person is signed out.
- The login lives in the API. The site never creates, opens, renews on its own or stores a token; the relay passes `Cookie` and every `Set-Cookie` on unchanged.
- Signed out: go to sign-in and return to the same page. No permission (403): say so, without a retry button. 404: the "not found" page, also for someone else's order.
- If the session check fails or times out, treat the person as signed out.
- No `dangerouslySetInnerHTML`. Product names and descriptions are shown as text.
- A `NEXT_PUBLIC_` variable is public. No key, internal address or token goes there, in the page's HTML or in `console.log`.
- The route handlers in `src/app/api/` never fetch an address that came from the request; the path is joined to `BACKEND_URL` and must stay inside `/api/`.
- A page with a signed-in person's data is never cached: `Cache-Control: private, no-store`.
- Stripe's script loads only on the checkout, from `js.stripe.com`, never copied into the project. The security policy (CSP) allows only the addresses in the [Stripe guide](https://docs.stripe.com/security/guide).
- The checkout asks the API for the payment and receives only a client secret. It goes neither to the address, nor to storage, nor to a log.

## tRPC

- It is a layer inside Next.js, not the server of the store. No price, stock, status or permission is decided in a procedure: the API decides and the procedure passes the answer on.
- Reads are `query` and writes are `mutation`. A mutation is never retried by itself.
- API errors keep their meaning: 401 `UNAUTHORIZED`, 403 `FORBIDDEN`, 404 `NOT_FOUND`, 409 `CONFLICT`, 422 `BAD_REQUEST` with the fields, 429 `TOO_MANY_REQUESTS`. Anything else becomes a generic message, with the details only in the server log.
- The API sends a `code`, never a sentence. `src/lib/error-messages.ts` turns it into Portuguese, and a code it does not know gets the general message. Never show `error.message`. Every mutation handles its error.
- A procedure never returns a token, a cookie or an internal address.
- Sign-in, renewal, sign-out and photos go through the relay, and the webhook through its own route (ADR 0002).

## Cache in Redis

- Only the Next.js server uses it, inside the services of public reads: product list, product page, categories, banners and home sections.
- Never cache the session, a role, the cart, the checkout, an order, an admin list, or any answer that depends on who asks.
- Entries last at most 60 seconds, because an offer must leave the lists within a minute of ending (`BR-011`). A write in the admin, including a photo, clears them at once.
- The key has the version of the format and every filter. What is read passes through the Zod schema, like an answer from the API.
- The API keeps the login in Redis too, under `api:`. The site erases only its own keys, never the whole Redis.
- With Redis off, slow or missing, the site asks the API directly. It never waits more than a moment for the cache.
- The cart and the checkout always ask the API, so a list that is a minute old never decides a price or a sale.

## Look and accessibility

- Write the phone layout first and add `sm:`, `md:` and `lg:` for larger screens. Fields use at least 16px text, so iOS does not zoom in.
- Colours, spacing and radius come from the tokens in `src/app/globals.css`. No loose hex value in a component.
- Every photo has an alternative text, a defined size and `next/image`. A new image domain, such as Cloudinary, is added to `next.config.ts` by exact host.
- A button with only an icon has an `aria-label`. Colour is never the only sign of an error or a status.
- Text on screen is Brazilian Portuguese, short, and says what the person can do. No invented reviews, numbers or deadlines.

## Before saying it is done

- Run the gates and paste the real output, with the failures that were already there separated from new ones.
- Say which acceptance criteria were checked by hand and which were not.
- For sign-in, admin, cart or payment changes, review the diff for security and report what was found.
- Never commit, push or open a pull request unless the owner asks for it in that message. No Claude signature in commit messages.
- Never read or print `.env.local`. A new variable goes in `src/schemas/env.ts`, in `.env.example` and in the README table, without its value.
