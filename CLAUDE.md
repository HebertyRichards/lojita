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
2. Service in `src/services/`, which calls the API and passes the response through the schema.
3. Hook in `src/hooks/`: `useQuery` to read, `useMutation` to write. After a write, invalidate every query that shows that data.
4. Component, knowing only the hook.
5. `page.tsx` with `metadata`, plus the `*-client.tsx` with the interactive part.
6. The four states: loading, error with a retry button, empty and filled.
7. Look at it at 360 pixels wide, then on a wide screen, then with the keyboard only.
8. Run the gates from `AGENTS.md`.

## Validating forms

Validation here helps the person typing. The server repeats all of it and has the last word, so its error must also reach the field. Use React Hook Form with the Zod schema, never checks written by hand inside the component.

| Input | Rule |
|---|---|
| Text | trimmed; required fields refuse only spaces; same maximum length as the API |
| Email | valid format, sent in lowercase |
| Password | `BR-003`: 8 or more characters with upper and lower case, digit and special character, at most 72 bytes (`TextEncoder`, not `length`). One shared schema for sign-up, change and recovery; today all three accept 6 characters |
| Password at sign-in | only "not empty", so the screen does not reveal the rule or block an old password |
| Price | above 0, at most 2 decimal places, accepts the Brazilian comma |
| Stock and quantity | whole number; stock from 0, quantity from 1 up to the stock |
| Offer | price below the normal one, end after start |
| Photo | JPEG, PNG, WebP or GIF up to 15 MB, checked before the upload starts |
| Banner link and return address | starts with `/` and not with `//` |
| Page, filter and search in the address | parsed with Zod; an invalid value falls back to the default instead of breaking the page |
| Content of `localStorage` | parsed with Zod; invalid content becomes an empty cart |

- The error appears next to the field, in Portuguese, linked with `aria-describedby`. What was typed stays there.
- The submit button is disabled while sending. A double click never creates two records.
- Send only the fields of the schema. Never send role, status or a product price. The total the customer saw goes with the order only for the server to compare (`BR-012`).

## Data and state

- Server data lives in TanStack Query. Search, filter and page live in the address. The cart lives in `localStorage` (ADR 0003). `useState` is for what only that component needs, such as an open menu.
- Every filter used by a query is part of its `queryKey`.
- Prices are shown with `Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })` and dates in Brasília time. The site never adds up a total to charge: it shows the one the API returned.
- The cart, order and payment screens never show a value as final while the request is loading.

## Access and security

- Decide what to show from the role returned by the session request, never from something stored in the browser.
- Signed out (401): go to sign-in and return to the same page. No permission (403): say so, without a retry button. 404: the "not found" page, also for someone else's order.
- If the session check fails or times out, treat the person as signed out.
- No `dangerouslySetInnerHTML`. Product names and descriptions are shown as text.
- A `NEXT_PUBLIC_` variable is public. No key, internal address or token goes there, in the page's HTML or in `console.log`.
- The route handlers in `src/app/api/` never fetch an address that came from the request; the path is joined to `BACKEND_URL` and must stay inside `/api/`.
- A page with a signed-in person's data is never cached: `Cache-Control: private, no-store`.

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
- Never read or print `.env.local`. A new variable goes in the README table, without its value.
