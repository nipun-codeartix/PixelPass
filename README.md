# Olemark — Digital Goods Marketplace

A modern, premium **light-theme** digital products marketplace with a full storefront, customer data collection, and an admin dashboard. Built with Next.js 14, TypeScript, Tailwind CSS, and SQLite (via `better-sqlite3`).

> Sells templates, fonts, presets, ebooks and design systems — but the schema is generic enough to drop in any digital category.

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
- Cookie-based session auth (bcrypt-hashed passwords, 7-day sessions in SQLite)
- **Dashboard** with revenue, orders, customers and product counts plus a recent-orders feed
- **Products CRUD** — create / edit / delete, draft & published statuses, featured toggle
- **Orders** — every checkout with customer + total + reference
- **Customers** — table of everyone who's checked out, plus a one-click **CSV export** of the full audience including newsletter opt-ins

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
  db.ts                   # SQLite bootstrap + schema (auto-migrates on import)
  products.ts             # product queries
  customers.ts            # customer queries
  orders.ts               # order + order-item queries
  cart.ts                 # cookie-backed cart helpers
  auth.ts                 # session + bcrypt helpers
  format.ts               # price/date formatters
  types.ts                # shared types
scripts/
  seed.ts                 # seed admin user + sample products
data/
  app.db                  # SQLite database (gitignored)
```

---

## Getting started

### Prerequisites
- Node.js 18.18+ (tested on Node 22)
- npm

### Install

```bash
npm install
```

### Seed (creates default admin + 8 sample products)

```bash
npm run seed
```

Default admin credentials:
- **Email:** `admin@olemark.test`
- **Password:** `olemark123`

### Run the dev server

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

The schema is created automatically when `lib/db.ts` is first imported — no separate migration step is required.

---

## Notes / next steps

- Payments are mocked: orders move directly to `paid` on form submit. Drop in Stripe Checkout in `app/actions/checkout-actions.ts` when you're ready to take real money.
- Downloads are mocked too — `file_url` can be anything (a signed S3 URL, a relative `/downloads/*` path served from `public/`, etc.).
- The customer CSV export runs entirely in the browser from the already-rendered table — for very large lists, swap in a server endpoint that streams CSV.
