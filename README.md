# Recyclo

A recycling and recovered-materials marketplace with a React storefront and an Express API.

## Project structure

- `client/` contains the Vite app and its public images. React Router pages live in `client/src/pages`, route definitions in `routes`, and shared state in `context`. Components are grouped under `common`, `layout`, `marketplace` and `home`.
- Keep source images in `client/public/images`. Vite serves them during development and copies them into `client/dist` when it creates a standalone deployment bundle. Git ignores that generated folder.
- `server/` contains the Express API, with endpoint wiring in `routes`, request handlers in `controllers`, and MongoDB schemas in `models`. `app.js` configures Express, and `server.js` connects to MongoDB and starts the listener.
- The root npm workspace manages both packages with one lockfile. Directories for dashboards and future features are reserved for when those workflows are implemented.

## Frontend styles

- `client/src/styles/index.css` loads Tailwind CSS and imports the shared styles and component styles in order.
- `styles/base.css` handles resets and accessibility defaults. `styles/theme.css` holds light and dark tokens, and `styles/motion.css` handles shared scroll effects.
- Component and page styles live beside their JSX. Use Tailwind utilities in JSX for small layout details and a named stylesheet for shared or multi-state styles.

## Prerequisites

- Node.js 22 LTS or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Local setup

1. Run `npm install`.
2. Copy the root `.env.example` to `server/.env`.
3. Set `MONGO_URI` and a strong `JWT_SECRET` in `server/.env`. For Atlas, use the connection string from **Connect > Drivers** with `/recyclo` as the database name.
4. Run `npm run dev:full`.
5. Open `http://localhost:5173`. The API runs at `http://localhost:5000`.

To check the backend on its own, run `npm run dev:server` and open `http://localhost:5000/api/health`. A `200` response with `"database":"connected"` means the API can reach MongoDB.

Email and mobile-number sign-in with a password use MongoDB. To enable Google sign-in, add the public Firebase web app settings from `.env.example` to the root `.env`, set the matching `FIREBASE_PROJECT_ID` in `server/.env`, and enable Google and the site's allowed domains in Firebase Authentication. Account profiles are stored in MongoDB.

The Express server imports the catalogue into MongoDB on startup. Existing products retain their prices, stock, publication status and identifiers. To run the import manually, use `npm run catalogue:import --workspace server`.

## Catalogue administration

Register the Recyclo account that will manage the shop. From a trusted terminal with the server environment configured, run `npm run admin:grant --workspace server -- admin@example.com` with that account's email. Sign in and open `/admin` to manage products, pricing, stock, bulk rates, descriptions, specifications and photos. Use the publication checkbox to show or hide a product.

The admin editor links to a labelled review preview for each published product. You can also open any product URL with `?reviewPreview=1`. Actual customer feedback and review photos use MongoDB.

## Commands

- `npm run dev` — Vite frontend only
- `npm run dev:server` — Express API only
- `npm run dev:full` — Frontend and API together
- `npm run build` — Build the frontend into `client/dist`
- `npm run preview` — Preview the frontend after building
- `npm start` — Serve the built frontend and API from Express after running `npm run build`

## API

- `GET /api/health`
- `GET /api/products`
- `POST /api/newsletter`
- `POST /api/requests/valuation`
- `POST /api/requests/pickup`
- `POST /api/requests/bulk-quote`
- `POST /api/requests/electronics`
- `POST /api/requests/contact`
- `POST /api/requests/feedback`
- `GET /api/tracking/:reference`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/address`

## Routing

React Router provides the website pages and a catch-all 404 route. The marketplace at `/shop` links to `/shop/raw-materials`, `/shop/refurbished`, and `/shop/recycled-products`. Item pages are at `/products/:id`. Static hosts must rewrite unknown paths to `index.html`. In production, Express serves `client/dist` and uses its `index.html` for client-side routes.

The homepage uses scroll-driven photo layers and section reveals. The motion follows the visitor’s reduced-motion preference.

## Store data

MongoDB supplies catalogue data, product photo uploads and customer reviews. Valuation, pickup and contact requests are saved in MongoDB and can be tracked by reference. Accounts use bcrypt password hashing and JWT sessions. Cart and wishlist are saved in the browser, and cart prices are read from the current catalogue.

Newsletter signups are stored in MongoDB. Sending campaigns requires an email delivery service.

To link the footer's social icons to Recyclo profiles, set the corresponding `VITE_*_URL` values from `.env.example` in the root `.env`.
