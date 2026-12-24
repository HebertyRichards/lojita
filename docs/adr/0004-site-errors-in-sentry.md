# ADR 0004: Errors of the site are collected in Sentry, without personal data

## Context

An error in the customer's browser leaves no trace today: Railway's log only has what happened on the server, and nobody reads it unless a customer complains. The owner asked for Sentry on the Next.js site (BR-119).

The Sentry library collects almost everything [by default](https://docs.sentry.io/platforms/javascript/guides/nextjs/data-management/data-collected/): the visitor's IP, cookies, headers and the body of each request, which here would hold passwords, CPF and addresses.

## Decision

- Use `@sentry/nextjs` in the browser and on the Next.js server, on the free Developer plan.
- Send only unexpected errors. An answer the site understands, such as a wrong password, no permission or a sold-out product, is not one.
- Turn off every category of [`dataCollection`](https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/), except the browser's name and version. The setting uses the type that demands every key, so a new category in a later version fails the type check instead of being collected in silence.
- No session recording, no performance tracing, no console messages and no user id.
- The browser sends its errors to the site itself, which passes them on (Sentry's `tunnel`). ADR 0001 stays true, and ad blockers do not drop the reports.
- When the error came from the API, the report carries the request id, which finds the cause in the API's log.
- Without the Sentry address in the environment nothing is sent. That is the case on the owner's machine and on GitHub.
- Keep the data in the European Union (proposed). Sentry does not let an organisation [change region later](https://docs.sentry.io/organization/data-storage-location/).

## Rejected alternatives

- **Only Railway's log.** No new service. It never sees an error in the browser and warns nobody.
- **The library's default settings.** Less to configure and more detail in each report. It would copy passwords and CPF to another company.
- **Session recording.** It shows what the person did before the error. The checkout has personal data on screen, and the free plan has 50 recordings a month.
- **Sentry's `trpcMiddleware`.** Ready-made for tRPC. It attaches the input of the procedure by default, and the hook tRPC already has for errors is enough.

## Consequences

- The free plan has [5,000 errors a month, 30 days of history and one user](https://sentry.io/pricing/). Past that, reports are dropped until the next month. The store keeps working.
- Reports have less detail: they tell the page and the line, not what was typed or who the customer was.
- The text of an error goes to Sentry as written. An error message in the code never includes an email, a CPF or anything typed.
- The API is not covered. Its unexpected errors stay in Railway's log. Adding it later is a decision of the backend.
