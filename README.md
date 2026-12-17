# Recyclo

A recycling and recovered-materials marketplace with a React storefront and an Express API.

## Project structure

- `client/` contains the Vite app and its public images. `client/src/App.jsx` sets up providers and declares the routes. Pages live in `client/src/pages`, shared state in `context`, and cart, catalogue and authentication logic in `features`. Components are grouped under `common`, `layout`, `marketplace` and `home`.
- Keep source images in `client/public/images`. Vite serves them during development and copies them into `client/dist` when it creates a standalone deployment bundle. Git ignores that generated folder.
- `server/` contains the Express API, with endpoint wiring in `routes`, request handlers in `controllers`, and MongoDB schemas in `models`. `app.js` configures Express, and `server.js` connects to MongoDB and starts the listener.
- The root npm workspace manages both packages with one lockfile. Admin routes and views live in `client/src/dashboards/admin`.

## Frontend styles

- `client/src/styles/index.css` loads Tailwind CSS and imports the shared styles and component styles in order.
- `styles/base.css` handles resets and accessibility defaults. `styles/theme.css` holds light and dark tokens, and `styles/motion.css` handles shared scroll effects.
- Component and page styles live beside their JSX. Use Tailwind utilities in JSX for small layout details and a named stylesheet for shared or multi-state styles.

## Prerequisites

- Node.js 22 LTS or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Local setup

1. From the project root, where `package-lock.json` lives, run `npm ci` to install the client and server dependencies.
2. For a fresh checkout, use the root `.env.example` as the template for `server/.env`. Keep your local credentials in `server/.env`.
3. Set `MONGO_URI` and a strong `JWT_SECRET` in `server/.env`. For Atlas, use the connection string from **Connect > Drivers** with `/recyclo` as the database name.
4. Run `npm run dev:full`.
5. Open `http://localhost:5173`. The API runs at `http://localhost:5000`.

To check the backend on its own, run `npm run dev:server` and open `http://localhost:5000/api/health`. A `200` response with `"database":"connected"` means the API can reach MongoDB.

After pulling changes that update `package-lock.json`, stop the dev server and run `npm ci` again from the project root. If Nodemon reports `ERR_MODULE_NOT_FOUND` for `qrcode`, this refresh installs the server's QR code dependency. Then restart with `npm run dev:server`.

Email and mobile-number sign-in with a password use MongoDB. To enable Google sign-in, add the public Firebase web app settings from `.env.example` to the root `.env`, set the matching `FIREBASE_PROJECT_ID` in `server/.env`, and enable Google and the site's allowed domains in Firebase Authentication. Account profiles are stored in MongoDB.

The Express server imports the catalogue into MongoDB on startup. It copies bundled product photos into `productmedias` and links the products to `/api/product-media/:id`. The import reuses identical photos and preserves existing uploads, prices, stock, publication status and identifiers. To run it manually, use `npm run catalogue:import --workspace server`.

## Admin portal

Open `/admin/login` on the running site. The administrator must have a password-backed MongoDB account with the admin role.

To create an administrator or reset an existing password, run `npm run admin:credentials` from the project root. Enter the administrator's email, then enter and confirm the password at the hidden prompts. The command stores the account and a scrypt password hash in MongoDB.

For an email change, supply `ADMIN_CURRENT_EMAIL` with the old address for that command and enter the new address at the prompt. Email and password changes invalidate existing admin sessions. Automation can supply `ADMIN_EMAIL` and `ADMIN_PASSWORD` through the command environment. To promote an existing customer account, use `npm run admin:grant --workspace server -- admin@example.com`.

The admin dashboard reads catalogue, customer, order, payment and request records from MongoDB. Workspace and alert preferences are saved to each administrator’s account. In Settings, Marketplace & Pricing manages the checkout coupon and Integrations manages online payment methods. Gateway credentials stay on the server. In Storefront Content, select All storefront pages or a specific page to publish a scrolling message with an optional title.

Use **Needs attention** to open filtered lists across all dates. The reporting period applies to the charts and daily CSV export. Search by reference, product, SKU or customer in the top bar. Open a record using its reference or the eye button. To process several pending records, select them and confirm the action. **Inventory → Adjust stock** changes the quantity without opening the product editor.

Open **Customers** and select a customer to create a linked order, valuation, pickup, bulk enquiry or support ticket. An approved valuation can be scheduled for collection from its record. In **Pickups → Routes & Assignments**, filter by pickup date or choose **Unassigned**. Select pickups to assign a collector and optionally change their route.

Customers can see confirmed quotes in **My Account → Bulk Enquiries** and approved valuations in their selling requests. **Reply to customer** posts to the signed-in customer’s ticket. Internal notes, route assignments and unconfirmed amounts stay private. Guest submissions remain separate from customer accounts.

Under **Marketing**, product promotions update catalogue prices for future orders. Newsletter subscribers can be searched and exported. **Content (CMS)** manages storefront announcements by page. Save a draft to keep it private, publish to display it on the storefront, or unpublish to remove the notice while retaining the draft.

The admin product editor links to the product’s public review section. Each customer account can publish and update one review per product. The storefront calculates ratings from published MongoDB reviews, and the home page shows recent reviews when they exist.

Signed-in business accounts can publish a business review from the homepage feedback form. The form asks before publishing the business name and review. Other submissions stay in the private feedback queue.

## Deploy

1. Use a Node.js host and configure `NODE_ENV=production`, your MongoDB connection string in `MONGO_URI`, and a unique `JWT_SECRET` of at least 32 characters in the host environment.
2. Run `npm ci --include=dev && npm run build` as the build command and `npm start` as the start command. Express serves the storefront and API together on the host’s assigned `PORT`.
3. Open `/api/health` on the public HTTPS URL to confirm the database connection. Then open `/admin/login` and sign in with a database-backed administrator.
4. If online checkout is enabled, enter the Razorpay credentials and register the webhook on the same public HTTPS URL. For a classroom walkthrough, use Razorpay test mode to avoid actual charges.

## Commands

- `npm run dev` — Vite frontend only
- `npm run dev:server` — Express API only
- `npm run dev:full` — Frontend and API together
- `npm run build` — Build the frontend into `client/dist`
- `npm run preview` — Preview the frontend after building
- `npm start` — Serve the built frontend and API from Express after running `npm run build`
- `npm test --workspace server` — Run the admin and account integration checks against a temporary database on local MongoDB at port 27017
- `npm run marketplace:import --workspace server` — With `NODE_ENV=development`, insert 96 customers, 720 operational records and 24 reviews per active product. Imported rows are tagged `developmentOnly` and filtered from application queries and reports in other environments. Use a separate development database. The import skips existing records and does not initiate payments or change stock.
- `npm run activity:import --workspace server` — Add two customers and 17 linked requests to the configured development database after catalogue setup. Set `NODE_ENV=development` and supply unique passwords in `ACTIVITY_INDIVIDUAL_PASSWORD` and `ACTIVITY_BUSINESS_PASSWORD` on first use. The importer skips existing records and never resets credentials, alters stock or records payment captures.

## API

- `GET /api/health`
- `GET /api/products`
- `GET /api/products/review-highlights`
- `POST /api/newsletter`
- `POST /api/requests/valuation`
- `POST /api/requests/pickup`
- `POST /api/requests/bulk-quote`
- `POST /api/requests/electronics`
- `POST /api/requests/contact`
- `POST /api/requests/order`
- `POST /api/payments/start`
- `GET /api/payments/options`
- `POST /api/payments/status`
- `POST /api/payments/verify`
- `POST /api/payments/razorpay/webhook`
- `POST /api/requests/feedback`
- `GET /api/requests/business-reviews`
- `PUT /api/requests/business-reviews`
- `GET /api/tracking/:reference`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/address`
- `GET /api/delivery/:pin`
- `GET /api/admin/delivery` and `PATCH /api/admin/delivery`
- `GET /api/admin/search?q=...` and `GET /api/admin/overview`
- `GET /api/admin/operations/:section` and `GET /api/admin/operations/:section/:id`
- `PATCH /api/admin/operations/:section/:id` and `POST /api/admin/operations/waste/:id/pickup`
- `PATCH /api/admin/products/:id/stock`
- `GET /api/auth/account`
- `PATCH /api/auth/account/:section` for profile, addresses, methods and preferences
- `PATCH /api/auth/account/pickups/:reference`
- `POST /api/auth/account/tickets/:id/replies`
- `DELETE /api/auth/account/sessions/:id`
- `POST /api/auth/account/security/:action` for password, enable, disable and recovery
- `DELETE /api/auth/account/security/delete`

## Routing

React Router provides the website pages and a catch-all 404 route. The marketplace at `/shop` links to `/shop/raw-materials`, `/shop/refurbished`, and `/shop/recycled-products`. Item pages are at `/products/:id`. Static hosts must rewrite unknown paths to `index.html`. In production, Express serves `client/dist` and uses its `index.html` for client-side routes.

The homepage uses scroll-driven photo layers and section reveals. The motion follows the visitor’s reduced-motion preference.

## Store data

MongoDB supplies catalogue data, product photo uploads and customer reviews. Valuation, pickup and contact requests are saved in MongoDB and can be tracked by reference. Accounts use bcrypt password hashing and JWT sessions. The browser saves separate cart and wishlist lists for each account and for signed-out browsing. Cart prices come from the current catalogue.

Checkout at `/checkout` records cash on delivery and direct UPI orders in MongoDB. The server recalculates the total from the catalogue. With Razorpay, it creates the order and tracking reference after the gateway captures the matching payment. Orders created with Razorpay test credentials are labeled as test orders and excluded from captured revenue.

### Shop delivery

The server uses the offline `india-post-pincode` directory for Indian postal codes. The directory snapshot is updated by upgrading the dependency. All recognised PINs start enabled. In **Admin → Settings → Pickup & Logistics**, enter one or more PIN codes and choose **Pause delivery** or **Restore delivery**. MongoDB stores the exceptions in `deliveryexclusions`. The product page, checkout address form and order pricing check the same rules. Pickup requests are independent of shop delivery. Carrier capacity and transit times require separate confirmation.

### Customer accounts

Signed-in orders, valuations, pickup requests and support tickets are linked to the authenticated customer ID. Guest submissions remain accessible by reference. Private imported activity lives in `accounthistories` and is excluded from warehouse, payment and public tracking flows. Saved payment references contain only masked UPI labels or the last four digits. They cannot initiate a charge.

**My Account → Security & Login** shows active sessions, sign-in activity and privacy preferences. Password accounts can set up an authenticator app and single-use recovery codes. Keep the server JWT secret stable and confidential because the authenticator secrets are encrypted using a key derived from it. Changing the password or verification setup signs out existing sessions. Account deletion requires reauthentication and explicit confirmation. It removes the account, private history, reviews and sessions. Previously submitted operational records remain available for fulfilment. Notification preferences are stored in MongoDB. Sending notifications requires a delivery service.

### Direct UPI setup

Use the Git-ignored `server/.env.local` for local payment settings. The server reads process variables first, followed by `server/.env.local`, `server/.env` and the root `.env`. Restart the API after changing settings. Use your hosting provider’s private environment variables on a deployed server.

1. Set `UPI_DIRECT_ENABLED=true`, `UPI_MERCHANT_ID` to the receiving UPI ID and `UPI_MERCHANT_NAME` to the payee name. Leave the Razorpay keys empty. Check that UPI is enabled under **Admin → Settings → Integrations**.
2. Customers who choose UPI receive an order-specific QR and app link on the tracking page. The amount and reference come from the saved order. Direct transfers can move real money even on localhost. Verify the beneficiary in the banking app before paying.
3. Open **Admin → Payments → Awaiting payment**. Match the order with the bank credit, then enter the credited amount and the bank’s 12-digit UPI reference. Select **Confirm bank credit** only after verifying receipt in your account. A screenshot or a submitted order does not establish payment. Each reference can be recorded once. Orders awaiting direct UPI verification cannot be shipped.
4. Valid Razorpay keys switch new online orders to the gateway automatically, even in test mode. Keep the previous UPI ID configured until outstanding direct orders have been reconciled.

### Razorpay setup

1. Complete [Razorpay activation](https://razorpay.com/blog/instant-payment-gateway-activation-india/) and generate keys under Accounts & Settings → API Keys. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env.local`. Start with test credentials. Keep secrets out of client variables and Git.
2. Enable automatic capture and request UPI, credit and debit cards, net banking, wallets and EMI in the Razorpay Dashboard. Availability depends on provider approval and transaction eligibility. Select approved methods in **Admin → Settings → Integrations** and save.
3. Under [Accounts & Settings → Webhooks](https://razorpay.com/docs/payments/payments/dashboard/), register `https://YOUR-DOMAIN/api/payments/razorpay/webhook` with `payment.captured` and, for inline QR, `qr_code.credited`. Set the matching `RAZORPAY_WEBHOOK_SECRET` in `server/.env.local`. Use a public HTTPS URL so Razorpay can confirm orders even after shoppers leave checkout.
4. To show a scannable QR directly on the payment step, activate the Razorpay QR Code API for your live account and set `RAZORPAY_UPI_QR_ENABLED=true` with live keys. With test keys or without inline QR enabled, UPI opens in Razorpay Checkout.

5. Restart the API, test successful and cancelled transactions, then configure live keys and the live webhook on your host when approved. Cash on delivery stays available.

Newsletter signups are stored in MongoDB. Sending campaigns requires an email delivery service.

To link the footer's social icons to Recyclo profiles, set the corresponding `VITE_*_URL` values from `.env.example` in the root `.env`.
