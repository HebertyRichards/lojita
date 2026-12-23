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
  - The quantity cannot go above the stock.
  - Signing out empties the cart on that device.

### BR-107: Placing the order

- **Rule:** the path is cart, sign-in if needed, delivery address, summary with shipping and total, and the Stripe page. After it there is a confirmation page and a page for a payment that did not go through. The confirmation says "pago" only when the server does.
- **Why:** the owner asked for more pages around the cart, with Stripe. Someone returning from Stripe may not have a confirmed payment yet.
- **Acceptance criteria:**
  - A visitor who goes to pay signs in or signs up and returns to the same point.
  - If the total changed while the summary was open, the summary shows the old and the new one and asks for confirmation.
  - While the payment is not confirmed, the page says it is waiting and updates itself.
  - Giving up on the Stripe page returns to the store with the cart intact.
  - Clicking pay twice does not create two orders.

### BR-108: My orders

- **Rule:** the customer sees a list of their own orders, newest first, and opens each one with items, values, address, status and tracking code when there is one.
- **Why:** the customer must be able to follow an order without depending on an email.
- **Acceptance criteria:**
  - A status changed in the admin appears after reloading the page.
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
  - An admin who is not a founder does not see the accounts screen, and opening its address is refused.

### BR-111: Phone first

- **Rule:** every screen, including the admin, works from 360 pixels wide without scrolling sideways. Buttons and fields are at least 48 pixels tall.
- **Why:** the brief asks for a responsive store and admin, and most customers will buy on a phone.
- **Acceptance criteria:**
  - At 360 pixels, buying and registering a product from start to finish needs no sideways scrolling.
  - On a phone the admin menu is collapsed and opens with a button.

### BR-112: Messages people understand

- **Rule:** errors, loading and empty lists have text in Portuguese saying what happened and what to do. Internal addresses and technical codes never appear.
- **Why:** a customer who does not understand an error gives up on the purchase.
- **Acceptance criteria:**
  - A wrong password shows "E-mail ou senha incorretos".
  - With the server down, a notice appears with a button to try again.
  - A field error appears next to the field, and what the person typed stays there.

### BR-113: Demo notice

- **Rule:** while the store is a demo (`BR-023`), every page says that no charge is real, sign-up warns that emails do not arrive yet, and the site stays out of search engines.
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

- **Rule:** the customer sees their own name, email and phone, changes the password and can close the account. Closing asks for the password and explains what is erased and what stays on past orders.
- **Why:** the data protection law gives the customer the right to have personal data erased (`BR-022`). Doing it on a screen is proposed; the other way is a request by email to the owner.
- **Acceptance criteria:**
  - After closing, the customer is signed out and can no longer sign in.
  - A wrong password closes nothing.

## Release plan

The numbers are the same as in the general plan, in the backend PRD. This table has only the screens; steps 3, 8 and 10 have none of their own.

| Step | What ships | Requirements | Depends on | Status |
|---|---|---|---|---|
| 1 | Documents | all | | in review |
| 2 | Sign-in, sign-up and password screens on the new login | BR-112 | 1 and backend 2 | todo |
| 4 | Repair of what exists: the build passes, the admin is protected, products can be created, edited and deleted, invented promotions are removed, errors are clear, tRPC and Redis are gone | BR-102, BR-109, BR-112 | backend 3 | todo |
| 5 | Complete admin, also on the phone | BR-109 to BR-112 | 4 | todo |
| 6 | Home page, product, offers, search and filters | BR-101 to BR-105, BR-111, BR-114 | 4 | todo |
| 7 | Cart, placing the order and my orders | BR-106 to BR-108, BR-110 (orders) | 5, 6 and backend 7 | todo |
| 9 | Demo published, with the account screen | BR-113 to BR-115 | 7 and backend 8 | todo |

## Out of scope

### Deferred

- **Wish list, reviews and product comparison:** not in the brief. They come back when real customers ask for them.
- **Other languages and currencies:** come back if the store sells outside Brazil.

### Rejected

- **Fake data on the screens:** the old specification planned invented banners and numbers. They help to show the look, but they become false promises (BR-102). Sample products come from the database.

## Constraints

- Site and server run on Railway, on the Hobby plan.
- There is no domain yet: the site uses the free Railway address.
- Dark theme with purple, and the components that already exist.

## Open decisions

The open decisions (shipping, domain, store name, wait between password changes) are in the backend PRD, from `D-01` to `D-04`.
