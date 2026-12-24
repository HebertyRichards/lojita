# ADR 0001: The browser talks only to the site, which relays to the API

## Context

The relay already exists in `src/app/api/backend/[...path]/route.ts`. Site and API now both run on Railway and the API will have no public address (backend ADR 0001). The relay stops being a convenience and becomes the only path.

Two current defects show why it needs rules. `/admin` opens without a login, because `proxy.ts` is at the root and Next.js only recognises it [next to the `app` folder](https://nextjs.org/docs/app/api-reference/file-conventions/proxy), which here means `src/`. It also looks for a cookie named `access_token`, which nothing creates.

## Decision

- Every browser request goes to `/api/backend/...`. `BACKEND_URL` exists only on the server and never gets the `NEXT_PUBLIC_` prefix.
- The site keeps the session in an HttpOnly cookie and sends it to the API. The page's JavaScript never reads it.
- The relay forwards a short list of headers, with the IP taken from `X-Real-IP`, and drops any identity or IP header made up by the browser.
- The Stripe webhook has its own route on the site, which forwards the original body without reading or converting it.
- `src/proxy.ts` stops whoever has no cookie. The admin layout confirms the role with the API before showing content. The API checks again on every action.

## Rejected alternatives

- **Browser calling the API directly.** It would remove one hop. It would require exposing the API, opening CORS and using a cookie across different addresses, which browsers block more and more.
- **Protecting the admin only in `proxy.ts`.** Simple, but it only sees that a cookie exists, not who the person is.

## Consequences

- Every request goes through two services. If the site is down, everything is down, including the Stripe notifications, which are retried.
- If the `matcher` in `src/proxy.ts` includes `/api/backend`, Next.js buffers only the [first 10 MB](https://nextjs.org/docs/app/api-reference/config/next-config-js/proxyClientMaxBodySize) of the upload and cuts large photos without refusing them. Keep the `matcher` on `/admin` only.

## Amendment (a classic BFF, with the login in the API)

The owner asked for a classic BFF, perhaps with a reverse proxy. It is both, inside Next.js: tRPC for the data and the relay as a small reverse proxy. What changes is who takes care of the login (backend ADR 0003).

- Screen data goes through tRPC, which runs in Next.js (ADR 0002). The relay keeps only the login routes and the photo upload, from a fixed list of paths. This narrows the first bullet of the Decision.
- The API writes, renews and clears the two login cookies. The relay passes `Cookie` and `Set-Cookie` on without opening them. This replaces the second bullet of the Decision.
- The notifications of Melhor Envio (backend ADR 0007) arrive the same way as Stripe's: on their own route, with the body untouched.
- Neither has a business rule. They choose which headers go on and never accept an address from the browser.
- When the API answers 401, the browser asks for one renewal and repeats the request. This happens in one place, the tRPC client.
- `/admin` opened with an expired access shows only the loading state until the same code renews the login. `src/proxy.ts` looks for the refresh cookie, because the access one may have expired.

Rejected in this review:

- **A separate reverse proxy, such as Nginx or Caddy.** It is the usual choice on a server of our own. On Railway it would be a third service sharing the US$ 5, only to do what one route already does.
- **Sign-in handled in Next.js.** The usual shape of a BFF. It would put the login in two places, and the owner wants it only in Python.
