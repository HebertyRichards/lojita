# PRD: Loja, the screens

What the customer and the admin see and can do on the site. The business rules (price, stock, payment, permission) live in the [backend PRD](https://github.com/HebertyRichards/lojita-backend/blob/main/docs/PRD.md), with ids from `BR-001` to `BR-099`. Ids here start at `BR-101`, so a number never means two things. The screens show the rules; the server enforces them.

## Problem

Loja is an e-commerce: the site has to turn a visit into a paid order. The customer needs to find a product, trust the price they see, build a cart, pay and follow the delivery without asking anyone for help. The owner needs to keep products, offers, banners and orders up to date from an admin area, without touching code.

## Users and goals

- **Visitor and customer:** find a product, buy it and follow the order, almost always on a phone.
- **Admin and founder:** run the store on their own, without touching code.

It works when the owner fills the whole store through the admin on a phone, and someone who has never seen the site makes a test purchase without help.

## Requirements

New ids continue from the highest one; a removed requirement keeps its id retired. Quoted messages are in Portuguese because that is what the screen shows.

### BR-101: Home page

- **Rule:** it shows, in this order: banners, offers, featured, latest and all products, with pages. Each product has a photo, name, short description and price. A section with no content does not appear.
- **Why:** the brief asks for featured, latest and the full product list on the home page. Banners and offers were requested by the owner, as in other stores.
- **Acceptance criteria:**
  - With everything registered, the five parts appear in order.
  - With no offer running, the offers section is gone, leaving no loose title or empty space.
  - If one section fails to load, the others keep working.

### BR-102: Nothing promised without a rule

- **Rule:** discount, shipping, deadline and quantity appear only when they come from the server. No promotional number is written into a screen.
- **Why:** a store is bound by the offer it advertises, so the site can only show offers that exist.
- **Acceptance criteria:**
  - With no offers and no shipping rule in the store, no screen mentions a discount or free shipping.

### BR-103: Product page

- **Rule:** each product has its own page, opened by clicking it, with photo, name, description, price, stock situation and a button to add it to the cart.
- **Why:** required by the brief, and it is where the customer decides to buy.
- **Acceptance criteria:**
  - Clicking a product in any list opens its page.
  - A sold-out product shows "Esgotado" and cannot be added.
  - An inactive or unknown product shows a "not found" page with a way back.

### BR-104: List, search and filters

- **Rule:** products can be searched by name and filtered by category and by offers, 20 per page. Search, filter and page are kept in the address.
- **Why:** offers have their own page at the owner's request. With everything in the address, the customer can share a search and the back button works.
- **Acceptance criteria:**
  - Copying the address and opening it on another device shows the same result.
  - A search with no result says so and offers to clear the filters.
  - Changing a filter goes back to the first page.

### BR-105: How an offer looks

- **Rule:** a product on offer shows the normal price struck through, the current price and the end date, in every list, on the product page and in the cart.
- **Why:** the customer needs the comparison and the deadline to trust the discount.
- **Acceptance criteria:**
  - A screen reader announces the struck-through price as the previous price.
  - An offer that ends while the page is open changes to the normal price no later than when the customer opens the cart.

### BR-106: Cart

- **Rule:** the visitor adds, changes the quantity and removes. The cart is still there after closing the browser and after signing in. The top of the site shows how many items it has.
- **Why:** the cart is in the brief. Losing it at sign-in would drive customers away, since an account is required to buy.
- **Acceptance criteria:**
  - Adding, closing the browser, coming back and signing in keeps the items.
  - A product that sold out or was deactivated is marked and blocks the order until it is removed.
  - A product whose price changed after it was added shows the current price, with a notice that it changed (`BR-021`).
  - The quantity cannot go above the stock.
  - Signing out empties the cart on that device.

### BR-107: Our own checkout

- **Rule:** the path is cart, sign-in if needed, checkout and confirmation, all inside the store. The checkout is one page of our own, with the buyer's name and CPF (`BR-024`), the delivery address, the shipping options (`BR-025`), the items, the total and payment by card or Pix. A returning customer finds their data already filled in and can change it. The customer is never sent to a Stripe page. Placing the order starts the 30 minutes to pay (`BR-016`), and the page shows how much time is left. A payment that did not go through is explained on the same page. The confirmation says "pago" only when the server does.
- **Why:** the owner wants a checkout of their own, with the look of the store. Pix, and some cards, are confirmed only moments later, so the page cannot assume the payment went through.
- **Acceptance criteria:**
  - From the cart to the confirmation, the address in the browser is always the store's. The only exception is when the card's bank asks the customer to approve the purchase, and they come back afterwards.
  - A visitor who goes to pay signs in or signs up and returns to the same point.
  - If the total changed while the checkout was open, it shows the old and the new one and asks for confirmation.
  - A refused card shows a message in Portuguese next to the payment, and the customer can try another one without filling in the address again.
  - An invalid CPF is pointed out next to the field, before the payment.
  - Typing the postal code shows the shipping options, and picking one updates the total.
  - Pix shows the code to scan and a button to copy it.
  - While the payment is not confirmed, the page says it is waiting and updates itself.
  - When the 30 minutes end, the page says so and offers to go back to the cart.
  - Leaving the checkout keeps the cart. Coming back within the 30 minutes reopens the same order.
  - Clicking pay twice does not create two orders.

### BR-108: My orders

- **Rule:** the customer sees a list of their own orders, newest first, and opens each one with items, values, address, status and tracking code when there is one.
- **Why:** the customer must be able to follow an order without depending on an email.
- **Acceptance criteria:**
  - A status changed in the admin appears after reloading the page.
  - Signed out, the address of an order leads to sign-in and then back to it.
  - The address of someone else's order shows "not found".

### BR-109: Entering the admin

- **Rule:** admins and founders enter and see the link in the menu. Everyone else is sent to the home page before any content appears.
- **Why:** the admin holds customer data and controls prices, and the brief asks for it to be behind a login.
- **Acceptance criteria:**
  - Signed out or as a customer, opening any admin address leads to the home page.
  - A founder sees the link and enters.
  - An admin disabled while using the screen is sent out on the next action.

### BR-110: What the admin has

- **Rule:** dashboard, products, categories, banners, orders, accounts (founder only) and changing one's own password. Products and orders have search, filters and pages. Deleting, deactivating and disabling an account ask for confirmation naming the item.
- **Why:** these are the items in the brief, plus banners. Without a confirmation, one wrong tap on a phone deletes something.
- **Acceptance criteria:**
  - The owner registers a product with photo, offer, featured mark and stock on a single screen.
  - An inactive product appears in the admin, marked as such.
  - The dashboard shows numbers from the server: orders by status, active products, sold-out products and featured products.
  - The orders table shows customer, products, quantity, value, date and status.
  - A paid order has a button to generate the shipping label, and shows the tracking code afterwards.
  - An admin who is not a founder does not see the accounts screen, and opening its address is refused.

### BR-111: Phone first

- **Rule:** every screen, including the admin, works from 360 pixels wide without scrolling sideways. Buttons and fields are at least 48 pixels tall.
- **Why:** the brief asks for a responsive store and admin, and most customers will buy on a phone.
- **Acceptance criteria:**
  - At 360 pixels, buying and registering a product from start to finish needs no sideways scrolling.
  - On a phone the admin menu is collapsed and opens with a button.

### BR-112: Messages people understand

- **Rule:** errors, loading and empty lists have text in Portuguese saying what happened and what to do. The server says which error it was and the site writes the message. Internal addresses, technical codes and the server's own text never appear.
- **Why:** a customer who does not understand an error gives up on the purchase.
- **Acceptance criteria:**
  - A wrong password shows "E-mail ou senha incorretos".
  - With the server down, a notice appears with a button to try again.
  - An error the site does not know shows a general message, and the cause can be found in the server's log.
  - Every action that fails says so. None ends in silence.
  - When a login ends while the person uses the site (password changed on another device, new role, disabled account), one notice says so and asks them to sign in again, even when several requests are refused together.
  - When the site cannot confirm who is signed in, a notice says so with a button to try again, and leaves by itself once the check works. In the admin area the page itself says it, without a second notice.
  - A visitor, and whoever signed out or reset the password, sees neither notice. A form that already shows the refusal does not get the notice too.
  - A field error appears next to the field, and what the person typed stays there.

### BR-113: Demo notice

- **Rule:** while the store is a demo (`BR-023`), every page says that no charge is real, sign-up warns that the code only arrives once the store has a domain (`D-02`), and the site stays out of search engines.
- **Why:** the address is public, and someone could think they really bought something.
- **Acceptance criteria:**
  - The notice appears on every page, also on a phone, without covering buttons.
  - Once the store is really open, the notice goes away without a code change.

### BR-114: Accessibility

- **Rule:** screens follow WCAG level AA: contrast, keyboard use, named fields and photos with alternative text.
- **Why:** owner rule for every project. Some customers depend on it to buy.
- **Acceptance criteria:**
  - A purchase can be made with the keyboard alone.
  - The automatic check finds no level A or AA failure on the purchase screens.

### BR-115: My account

- **Rule:** the customer sees their own name, email, CPF partly hidden and phone, changes the password and can close the account. Closing asks for the password and explains what is erased and what stays on past orders.
- **Why:** the data protection law gives the customer the right to have personal data erased (`BR-022`). Doing it on a screen is proposed; the other way is a request by email to the owner.
- **Acceptance criteria:**
  - After closing, the customer is signed out and can no longer sign in.
  - Before confirming, the screen says that past orders are kept because the law requires it.
  - A wrong password closes nothing.

### BR-116: One click, one action

- **Rule:** an action that saves, deletes, sends or pays happens once, however many times the person clicks. The button shows that it is working and is released only when the answer arrives.
- **Why:** requested by the owner. On a slow phone people tap again, and the second tap could create a repeated product or order.
- **Acceptance criteria:**
  - Two quick clicks on creating a category or a product create one.
  - Pressing Enter twice in a form sends it once.
  - If the connection drops while saving, the site does not repeat the action by itself. It says it could not confirm and lets the person decide.
  - Placing the same order again after a lost answer returns the first order (`BR-016`).

### BR-117: Who is selling

- **Rule:** once the store is open, every page shows the company name, CNPJ, address and contact in the footer. A page explains deliveries and how to give up a purchase. In the demo, the notice of `BR-113` takes this place.
- **Why:** the store sells as a company to people, and [Decree 7.962/2013](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm), articles 2 and 5, requires this of online stores.
- **Acceptance criteria:**
  - The four pieces of information appear on every page, also on a phone.
  - With one of them missing from the configuration, the store cannot leave demo mode.

### BR-118: Title of each page

- **Rule:** every page has its own title in the browser tab, followed by the store name once. On a product page the title is the product's name, and the description and the photo come from the product too. No price goes in the title or description.
- **Why:** requested by the owner. With several products open, the customer finds the right tab, and a link sent to a friend shows which product it is. A price there would stay old in copies the store cannot update (BR-102).
- **Acceptance criteria:**
  - Two products open in two tabs show two different titles, each with the product's name.
  - After an admin renames a product, its page shows the new name within a minute.
  - An inactive or unknown product shows the title of the "not found" page, never the name of the hidden product.
  - No title shows the store name twice.

### BR-119: The owner learns about errors

- **Rule:** an unexpected error on the site, in the customer's browser or on the site's server, is recorded in an error panel outside the store, with the page and the moment, and the owner gets an email about a new kind of error. It never carries personal data, a password or what was typed. An answer the store expects, such as a wrong password or a sold-out product, is not recorded.
- **Why:** requested by the owner. Most customers leave without telling anyone that a page broke.
- **Acceptance criteria:**
  - An error forced on a screen appears in the panel with the page and the place in the code, and the owner gets an email.
  - An error forced on the site's server appears too, and one that came from the API carries the id that finds it in the API's log.
  - A wrong password creates no record.
  - An error on the sign-in, password recovery and checkout screens carries no email, password, CPF, address or recovery code.
  - With the error panel down, the store works the same.

### BR-120: Portuguese and English

- **Rule:** the site can be used in Brazilian Portuguese and in English. Portuguese is the default. The person switches language on any page and stays on the same page. Prices stay in reais. Only the screens are translated: what the admin types (product names and descriptions, categories and banner texts) stays in Portuguese until D-08 is settled.
- **Why:** requested by the owner, who approved the screens and is still studying the catalogue.
- **Acceptance criteria:**
  - Switching language on a product page keeps the person on that product, with the whole screen in the other language, except what the admin typed.
  - On the English screens, a text that stays in Portuguese is marked as Portuguese, so a screen reader pronounces it correctly.
  - The choice is still there on the next visit.
  - Error messages, field errors and page titles follow the language too.
  - A text with no translation fails the checks before it is published, instead of appearing empty or as a code.

### BR-121: Confirming the email

- **Rule:** after sign-up, the same window asks for the 6-digit code sent to the email (`BR-026`). Typing it signs the person in. Someone who left before that signs in with the email and the password and lands on the same step. Until then the person is a visitor: they look around, and the checkout asks them to sign in.
- **Why:** owner decision. Without this step, a person who created an account would not understand why it does nothing.
- **Acceptance criteria:**
  - After sign-up the window asks for the code, says which email it went to, and the header still shows nobody signed in.
  - The right code closes the window with the person signed in.
  - A wrong or expired code shows the message next to the field, and what was typed stays there.
  - Signing in to an unconfirmed account opens the code step and sends nothing by itself. The person asks for another code with a button.
  - The answer to "another code" promises no delivery the server cannot confirm, and says how many are sent in a minute and in an hour.
  - Closing the window forgets the password.

### BR-122: The login renews with the cache on

- **Rule:** when the access expires (`BR-004`), the site renews it by itself and repeats what the person asked for, whether the screen came from the cache or from the API. Requests that expire together, in the same tab or in several, share one renewal. The cache never decides who is signed in, never keeps an answer that depends on the person, and never keeps a refusal.
- **Why:** requested by the owner. The renewal code works only once, so two renewals at the same moment compete, and the one that loses could sign out a person whose login is still good.
- **Acceptance criteria:**
  - With the access expired and the list in the cache, the list appears, there is one renewal and the person stays signed in.
  - With the access expired, a screen that asks for several things at once makes one renewal, and everything loads.
  - Two tabs that expire together, on a slow connection too, both stay signed in.
  - A product saved in the admin with the access expired is saved once. The lists show it afterwards, and no older answer stays in the cache for more than 60 seconds.
  - A login that really ended (too long without use, by the limits of `BR-004`, password changed on another device, disabled account) is not renewed: the person becomes a visitor and the public lists still open.
  - After one person signs out and another signs in on the same browser, no tab shows data of the first one.
  - With the cache full, emptied or off, nobody is signed out.
  - When the answer to a renewal is lost on the way, or the store is updated in the middle of one, the person at worst signs in again. They never see an error that does not go away, and nothing is saved twice.
  - Passing on a developer's computer is not enough: everything above is tried again on the published demo (step 9), where the network, the database and Redis are slower and the site is updated while people use it.

### BR-123: It looks like this store

- **Rule:** the store has a look and a voice of its own, chosen by the owner from what it sells. The product comes first: photo, name and price take more room than any decoration, and search and categories are within reach on every page of the store. Text says something true about the store or the product, or it is not there.
- **Why:** requested by the owner. Today the screens look like a software landing page made by a generator, with phrases that would fit any shop. A customer who does not recognise a store does not trust it with a card.
- **Acceptance criteria:**
  - On a phone 360 pixels wide, the home page shows the search and at least one product with its photo and price without scrolling.
  - With the name of the store covered, someone who sees the home page can say what it sells.
  - No sentence would fit any other store unchanged, such as "os melhores produtos, os melhores preços".
  - The same letter, colours, buttons and spacing appear in the store, in the login windows and in the admin, and they are written down in one place.
  - The screens are light, with white as the base, and nothing of the dark theme with purple is left.
  - The owner approves the look in images before any screen changes.

## Release plan

The numbers are the same as in the general plan, in the backend PRD. This table has only the screens; steps 2A, 3A, 3B and 8 have none of their own.

| Step | What ships | Requirements | Depends on | Status |
|---|---|---|---|---|
| 1 | Documents | all | | done |
| 2B | Sign-in, sign-up and password screens on the new login, which renews itself, and the admin area closed to everyone else | BR-109, BR-112 and BR-116, on these screens; BR-118 on the pages that exist; BR-121 | backend 2B | done |
| 2C | Automated tests, and the whole site tried in Chrome and Firefox, run by GitHub on every pull request and on `main`. Lint and build pass | none on its own; it protects the ones already built | 2B and backend 2B | done |
| 2D | Next.js upgraded to a version without the known critical vulnerabilities, and `shadcn` out of the production packages. A pull request of its own | none on its own; it is needed before publishing | 2C | done |
| 4 | Repair of what exists: products open their own page and can be created, edited and deleted, invented promotions are removed, errors are clear, a double click counts once, the existing screens fit a phone, screen data goes through tRPC and public lists are cached in Redis. Unexpected errors of the site go to Sentry (ADR 0004) | BR-102, BR-103, BR-111, BR-112, BR-116, BR-118 on the product page, BR-119 | 2D and backend 3B | todo |
| 4A | The look and the texts of the store redone with the `impeccable` skill, because today they look generated and not like a store. In this order: the owner says what the store sells and shows stores they like; two or three light directions as images, and the owner picks one; the colours, letters, spacing and shared components; then the header, footer, product card, lists, login windows and the frame of the admin, with every text rewritten. The new home and product pages come in step 6, on this base. It ends with the `impeccable` critique and audit, the contrast check and a look at 360 pixels | BR-123, with BR-102, BR-111 and BR-114 on these screens | 4 and D-03 (backend PRD) | todo |
| 4B | Storybook with the shared components and the existing screens, each in its states (loading, error, empty and filled), at 360 pixels and on a wide screen, with the API faked by MSW. It opens without the API, the database or Redis. The fake answers pass through the same Zod schemas as the real ones, so a changed schema breaks them. It is a tool for development: only development packages, and neither the stories nor the file of MSW reach the published site. From here on a new screen ships with its stories | none on its own; it makes BR-111 and BR-112 easy to look at | 4A, so no story is made twice; steps 5 and 6 do not wait for it | todo |
| 4C | The renewal of the login proven together with the cache and tRPC, by automated tests that force the access to expire at the worst moments. They run on the production build with a real Redis, not an imitation, and with delays and lost answers added on purpose. Only the browser asks for a renewal, through the relay and from one place shared by `src/services/http.ts` and the tRPC client. The Next.js server never renews, or it would compete with the browser for the same code. The tabs of a browser take turns instead of waiting a fixed half second | BR-122 | 4 | todo |
| 5 | Complete admin, also on the phone | BR-109 to BR-112, BR-116 | 4A | todo |
| 6 | Home page, product, offers, search and filters | BR-101 to BR-105, BR-111, BR-114, BR-123 | 4A | todo |
| 7 | Cart, our own checkout and my orders | BR-106 to BR-108, BR-110 (orders), BR-116 | 4C, 5, 6 and backend 7 | todo |
| 9 | Demo published, with the account screen, and the error panel turned on for the published site | BR-113 to BR-115, BR-119 and BR-122 on the published site | 7 and backend 8 | todo |
| 10 | Company data in the footer and the page on deliveries and giving up a purchase | BR-117 | 9 and backend 10 | todo |
| 11 | The screens in Portuguese and English, with `next-intl`. Every text leaves the components for one file per language. Its `proxy.ts` joins the one that protects the admin and still never covers `/api/backend` (ADR 0001) | BR-120 | 9 | todo |

## Out of scope

### Deferred

- **Wish list, reviews and product comparison:** not in the brief. They come back when real customers ask for them.
- **Products, categories and banners in English:** out of step 11 while the owner studies it (D-08).
- **Other currencies, and languages beyond Portuguese and English (BR-120):** come back if the store sells outside Brazil.

### Rejected

- **Fake data on the screens:** the old specification planned invented banners and numbers. They help to show the look, but they become false promises (BR-102). Sample products come from the database. The fake answers of Storybook (step 4B) are a different thing: they exist only on the developer's machine.

## Constraints

- Site and server run on Railway, on the Hobby plan.
- There is no domain yet: the site uses the free Railway address.
- Light theme, white at its base, by owner decision. Step 4A replaces the dark one with purple, which stays on the screens until then. The components that already exist are kept and get the new look.

## Open decisions

The open decisions (domain, store name, how long orders are kept, invoices) are in the backend PRD, with ids `D-NN`.
