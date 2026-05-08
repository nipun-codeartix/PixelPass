# PixelPASS — Digital Goods Marketplace

A modern, premium **light-theme** digital products marketplace with a glassmorphic UI, customer data collection, and a full admin dashboard. Built with Next.js 14, TypeScript, Tailwind CSS, and Postgres (via `@neondatabase/serverless`, ready for Neon + Vercel).

> Sells templates, fonts, presets, ebooks and design systems — but the schema is generic enough to drop in any digital category.

## Branding

- **Site name:** PixelPASS
- **Default admin:** `admin@pixelpass.test` / `pixelpass123`
- **Customer numbers:** auto-generated `PX-XXXXXX` per customer
- **Order references:** `PXL-{ts36}-{rand}` per order

---

## Features

### Storefront
- **Editorial homepage** with hero, featured collection, value props and "new in shop" rail
- **Catalog page** with category filters
- **Product detail** with description, what's-included list, and related products
- **Cart** with quantity edits and per-line removal (server actions; cart persists via cookie)
- **Checkout** that collects customer data: name, email, country, optional notes and a newsletter opt-in
- **Order success** page with mock download links per item and order reference

### Admin (`/admin`)
- Cookie-based session auth (bcrypt-hashed passwords, 7-day sessions in Postgres)
- **Dashboard** with revenue, orders, customers and product counts plus a recent-orders feed
- **Products CRUD** — create / edit / delete, draft & published statuses, featured toggle
- **Orders** — every checkout with customer + total + reference + warranty
- **Customers** — table of everyone who's checked out (with their `PX-XXXXXX` customer number)
  - Click any row to open a customer detail page with editable info + their full order history
  - Set / clear a **warranty period** per order from the customer detail view
  - One-click **CSV export** of the full audience including customer number + newsletter opt-ins

### Design system
- Premium light palette (cream backgrounds, near-black ink, restrained green accent)
- Display serif (Fraunces) paired with Inter
- Generous whitespace, soft shadows, rounded-2xl cards, pill buttons

---

## Project structure

```
app/
  (store)/                # public storefront (header + footer layout)
    page.tsx              # home
    products/             # catalog + detail
    cart/                 # cart
    checkout/             # checkout + success
  admin/                  # admin shell (sidebar layout)
    page.tsx              # dashboard
    login/                # admin login
    products/             # list, new, [id]/edit
    orders/               # list
    customers/            # list + CSV export
  actions/                # all server actions (cart, checkout, admin, products)
components/
  storefront/             # header, footer, product card
  admin/                  # sidebar, product form
lib/
  db.ts                   # Neon Postgres pool + async query/transaction helpers + idempotent migrate()
  products.ts             # product queries (async)
  customers.ts            # customer queries (async, uses ON CONFLICT upsert)
  orders.ts               # order + order-item queries (async, uses BEGIN/COMMIT transaction)
  cart.ts                 # cookie-backed cart helpers
  auth.ts                 # session + bcrypt helpers (async)
  format.ts               # price/date formatters
  types.ts                # shared types
scripts/
  migrate.ts              # creates all 6 tables idempotently (CREATE TABLE IF NOT EXISTS)
  seed.ts                 # runs migrate(), then seeds admin user + sample products
```

---

## Getting started

### Prerequisites
- Node.js 18.18+ (tested on Node 22)
- npm
- A Postgres database. The app is wired for [Neon](https://neon.tech) (serverless Postgres with a generous free tier), but any Postgres 13+ instance works.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure your database

Create a `.env.local` from the template:

```bash
cp .env.example .env.local
```

Then set `DATABASE_URL` to your Postgres connection string. For Neon, use the **pooled** connection (the one with `-pooler` in the hostname):

```
DATABASE_URL=postgresql://user:password@ep-xxxx-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### 3. Migrate + seed (creates all tables, default admin and 8 sample products)

```bash
npm run migrate   # CREATE TABLE IF NOT EXISTS for all 6 tables
npm run seed      # also runs migrate, then inserts admin + sample products (idempotent)
```

Both commands are safe to re-run.

Default admin credentials:
- **Email:** `admin@olemark.test`
- **Password:** `olemark123`

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront and [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for admin.

### Production build

```bash
npm run build
npm run start
```

### Lint / typecheck

```bash
npm run lint
npm run typecheck
```

---

## Data model

| Table          | Notes                                                                         |
| -------------- | ----------------------------------------------------------------------------- |
| `products`     | `slug`, `title`, `tagline`, `description`, `price_cents`, `category`, `image_url`, `file_url`, `featured`, `status` |
| `customers`    | `email` (unique), `name`, `country`, `newsletter`, `created_at`               |
| `orders`       | `reference`, `customer_id`, `total_cents`, `status`, `notes`                  |
| `order_items`  | `order_id`, `product_id`, `title_snapshot`, `price_cents`, `quantity`         |
| `admin_users`  | `email` (unique), `password_hash`, `name`                                     |
| `admin_sessions` | `token`, `admin_id`, `expires_at`                                           |

All tables are created idempotently by `scripts/migrate.ts` (run via `npm run migrate`). `npm run seed` runs the migration first and then idempotently inserts the default admin and sample products.

---

## Deploy to Vercel + Neon

1. **Create a Neon project** at [neon.tech](https://neon.tech) and copy the **pooled** connection string from Connection Details.
2. **Push your repo to GitHub** (already done if you're cloning this).
3. **Import the project on Vercel** (`Add New → Project → Import` your repo). Framework Preset is auto-detected as Next.js.
4. **Set the `DATABASE_URL` env var** in Vercel for Production + Preview + Development. Use the same pooled Neon connection string.
5. **Deploy.** First build takes ~2 min.
6. **Run migrations against your Neon DB** the first time — either by running `npm run migrate` locally (with `DATABASE_URL` set in `.env.local`) or by hitting the deployed app once (the migration will need to be triggered manually via the Vercel CLI/console). The simplest approach is `npm run seed` locally before your first deploy, which both migrates and seeds.

---

## Notes / next steps

- Payments are mocked: orders move directly to `paid` on form submit. Drop in Stripe Checkout in `app/actions/checkout-actions.ts` when you're ready to take real money.
- Downloads are mocked too — `file_url` can be anything (a signed S3 URL, a relative `/downloads/*` path served from `public/`, etc.).
- The customer CSV export runs entirely in the browser from the already-rendered table — for very large lists, swap in a server endpoint that streams CSV.
