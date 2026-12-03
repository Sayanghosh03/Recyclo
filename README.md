# Recyclo — React and Express frontend

A full-stack recycling and recovered-materials marketplace prototype.

## Prerequisites

- Node.js 22 LTS or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Local setup

1. Run `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `MONGO_URI` and a strong `JWT_SECRET` in `.env`.
4. Run `npm run dev:full`.
5. Open `http://localhost:5173`. The API runs at `http://localhost:5000`.

The Express server automatically seeds the four demo products when the product collection is empty.

## Commands

- `npm run dev` — Vite frontend only
- `npm run dev:server` — Express API only
- `npm run dev:full` — Frontend and API together
- `npm run build` — Create the production frontend bundle
- `npm start` — Serve the built frontend and API from Express

## API

- `GET /api/health`
- `GET /api/products`
- `POST /api/requests/valuation`
- `POST /api/requests/pickup`
- `POST /api/requests/contact`
- `GET /api/tracking/:reference`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

## Routing

React Router provides the website pages and a catch-all 404 route. Static hosts must rewrite unknown paths to `index.html`. In production, Express serves the built `dist` folder and falls back to `index.html` for website routes.

## Demo behavior

Catalogue data is loaded from MongoDB with the local static catalogue as a fallback. Valuation, pickup and contact requests are saved in MongoDB and can be tracked by reference. Accounts use bcrypt password hashing and JWT sessions. Cart, wishlist and checkout remain local unless a database-backed checkout is added.
