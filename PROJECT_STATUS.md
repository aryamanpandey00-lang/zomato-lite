# Zomato Lite — Project Status

## 1. Project overview

Zomato Lite is a minimal restaurant-review web app (a "Zomato" clone) built with the
Next.js App Router. Users can browse a restaurant listing, search by name/cuisine/area,
open a restaurant detail page, and submit reviews with a 1–5 rating. Review counts and
average ratings update automatically.

## 2. Tech stack

- **Next.js 15.5.24**
- **React**
- **TypeScript**
- **Neon Postgres** (hosted database)
- **@neondatabase/serverless** (Postgres client)

## 3. Database

Two tables (see `db/schema.sql`):

- **restaurants** — `id`, `name`, `cuisine`, `area`
- **reviews** — `id`, `restaurant_id` (FK → restaurants), `rating` (1–5), `comment`,
  `created_at`

Seeded with one restaurant (Ludhiana Burrito) and its reviews.

> **Average rating and review count are calculated dynamically via SQL aggregation and
> are NOT stored columns.**

## 4. API endpoints

- **`GET /api/restaurants`** — Lists all restaurants with dynamically computed
  `totalReviews` and `averageRating`. Accepts an optional `search` query param to filter
  by name, cuisine, or area (case-insensitive, done in the database).
- **`GET /api/restaurants/[id]`** — Returns a single restaurant's details, its average
  rating, total review count, the latest review, and all reviews newest-first.
- **`POST /api/reviews`** — Creates a review for a given `restaurantId`. Validates that
  `rating` is an integer 1–5 and `comment` is a non-empty string; returns `201` on
  success or `400` with an error message on invalid input.

## 5. Frontend features

- **Restaurant listing** — home page displays all seed restaurants as cards
- **Search by name, cuisine, and area** — search box filters via the API (database-side)
- **Restaurant detail page** — shows name, cuisine, area, average rating, total reviews,
  latest review, and all reviews newest-first
- **Review submission** — 1–5 rating selector + comment field with client-side
  validation
- **Dynamic rating/review updates** — aggregates refresh immediately after a submission
- **Loading, error, and not-found states** — present on the listing and detail pages

## 6. Verification status

- Browser end-to-end verification **passed**
- TypeScript check (`npx tsc --noEmit`) **passed**
- ESLint (`npm run lint`) **passed**
- No React hydration errors
- No known application issues

## 7. Current database state

- Restaurant: **Ludhiana Burrito** (Indian · Sector 32)
- **4 reviews**
- Current average rating: **4.5**

## 8. Development

To start the dev server:

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

A `.env.local` file is required and must contain:

```
DATABASE_URL=<your Neon Postgres connection string>
```

Database setup/reset is available via `npm run db:setup`.

## 9. Important notes

- **Do not include or expose the actual `DATABASE_URL` or any secrets.** The connection
  string lives only in `.env.local` (which is gitignored) and is never committed.
- The previous React hydration warning involving the attributes
  `data-new-gr-c-s-check-loaded` and `data-gr-ext-installed` was **caused by the
  Grammarly browser extension** injecting DOM attributes. It is **not an application
  issue** and requires no code changes.
