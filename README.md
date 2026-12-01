# Fire Watch — Website & Payload CMS Admin

Official website and integrated headless CMS / company management portal for **Fire Watch**, built with **Next.js 16 (App Router)**, **Payload CMS 3**, **MongoDB**, **Tailwind CSS v4**, and **Resend**.

---

## Tech Stack

- **Framework:** Next.js `16.3.4` (App Router, Turbopack) + React `19`
- **CMS / Admin Panel:** Payload CMS `3.90.2` (`@payloadcms/next`, `@payloadcms/richtext-lexical`)
- **Database:** MongoDB via `@payloadcms/db-mongodb` (Mongoose)
- **Media Storage:** Local (`public/assets/uploads`) or Vercel Blob (`@payloadcms/storage-vercel-blob`)
- **Email Service:** Resend (`resend`) for contact & inquiry submissions
- **Styling & Animation:** Tailwind CSS v4, Framer Motion

---

## CMS Collections & Features

The admin dashboard is available at **`/admin`** with custom **Fire Watch** branding (custom logo, favicon, and page title suffix `- Fire Watch`).

| Collection | Slug | Purpose |
| --- | --- | --- |
| **Users** | `users` | Admin authentication and dashboard user accounts (`/admin/forgot` redirects to `/admin/login`) |
| **Media** | `media` | Upload images and PDF datasheets (`image/*`, `application/pdf`) |
| **Categories** | `categories` | Top-level product categories (e.g., Intelligent System, Conventional System, Gas Releasing System) |
| **Sub Categories** | `sub-categories` | Sub-categories linked to parent Categories |
| **Products** | `products` | Full product catalog with part numbers, descriptions, features, galleries, and PDF documents |
| **Our Product Range** | `home-product-range` | Cards rendered in the homepage **Our Product Range** section |
| **Latest News** | `news` | Articles rendered in the homepage **Latest From Fire Watch** section |
| **Team Members** | `team-members` | Leadership & team profiles displayed on `/team` |
| **Contact & Company Info** | `contact-info` | Phone, 24/7 emergency line, support & sales emails, multi-office `addresses` list, auto-synced `address` dashboard column, Google Maps embed URL, and footer copy |
| **Our Certifications** | `certifications` | Certification badges (UL Listed, FM Approved, NFPA, etc.) displayed in the website footer |

### Additional Highlights
- **Dynamic Contact Info & Footer:** Contact page (`/contact`), Contact Modal Popup (triggered by **Explore Our Solutions** / **Explore Our Systems** and contact CTAs), and Footer pull live data from `contact-info` and `certifications` with in-memory caching (`src/lib/payload.ts`) and static fallbacks.
- **Multiple Office Addresses:** Admins can manage multiple branch/headquarters locations inside `Contact & Company Info`; the primary address automatically syncs to the `Address` column in the dashboard table view.

---

## Prerequisites

- **Node.js** `20+` (LTS recommended) and **npm**
- **MongoDB** (Local MongoDB instance or **MongoDB Atlas** cluster)
- **Resend API Key** (for contact form email delivery)
- **Vercel Blob Token** (optional, recommended for media uploads in serverless production)

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone git@github.com:harshitgupta008/FireWatch-cms-CRM-.git
cd FireWatch-cms-CRM-
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root with the following variables:

```env
# Database (MongoDB / MongoDB Atlas)
DATABASE_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority

# Payload CMS
PAYLOAD_SECRET=your-long-random-secret-string
NEXT_PUBLIC_SERVER_URL=http://localhost:3000

# Default Admin Account (auto-initialized on startup if not present)
ADMIN_EMAIL=admin@fire-watch.co
ADMIN_PASSWORD=your-strong-password

# Contact Form Email (Resend)
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxx
CONTACT_EMAIL=info@fire-watch.co
CONTACT_FROM=Fire Watch <noreply@yourdomain.com>

# Optional: Vercel Blob Storage for CMS Media uploads in production
# BLOB_READ_WRITE_TOKEN=vercel_blob_rw_xxxxxxxxx

# Optional: Source MongoDB URI when cloning/migrating databases via npm run migrate:db
# SOURCE_DATABASE_URI=mongodb://127.0.0.1:27017/firewatch
```

> **Note:** On server boot (`onInit` in `src/payload.config.ts`), Payload checks for `ADMIN_EMAIL` in the `users` collection and automatically creates the admin user using `ADMIN_PASSWORD` if it does not already exist.

### 4. Seed the database

To populate a fresh MongoDB database with all initial CMS collections (Users, Categories, SubCategories, Products, Team Members, Home Product Range, News, Contact Info, and Certifications):

```bash
npm run seed
```

### 5. Run the development server

```bash
npm run dev
```

- **Website:** [http://localhost:3000](http://localhost:3000)
- **CMS Admin Dashboard:** [http://localhost:3000/admin](http://localhost:3000/admin)

---

## Database Seeding & Migration Scripts

All scripts automatically read `.env` from the project root. If you switch `DATABASE_URI` to a new MongoDB database, you can immediately re-seed or clone your data using these commands:

| Command | Description |
| --- | --- |
| `npm run seed` / `npm run seed:all` | Master seeder (`scripts/seed-all.ts`) — seeds all 7 phases (Users, Categories/SubCategories/Products, Team, Home Product Range, News, Contact Info, Certifications) |
| `npm run seed:products` | Seeds Categories, SubCategories, and Products |
| `npm run seed:home` | Seeds Homepage Product Range & Latest News |
| `npm run seed:team` | Seeds Team Members |
| `npm run seed:contact` | Seeds Contact & Company Info and Footer Certifications |
| `npm run seed:users` / `npm run seed:admin` | Seeds admin user(s); supports CLI overrides, e.g. `npm run seed:users -- --email you@example.com --password YourPassword --name "Admin"` |
| `npm run migrate:db` | Clones all MongoDB collections from `SOURCE_DATABASE_URI` (or local `mongodb://127.0.0.1:27017/firewatch`) to `DATABASE_URI` (`scripts/migrate-db.ts`); also accepts `--from=<uri>` and `--to=<uri>` |
| `npm run export:products` | Exports products data via `scripts/export.mjs` |
| `npm run migrate:products` | Runs legacy product migration (`scripts/migrate.mjs`) |
| `npm run migrate:images` | Downloads product images (`scripts/download-product-images.mjs`) |
| `npm run migrate:pdfs` | Downloads product PDFs (`scripts/download-product-pdfs.mjs`) |

### Example: Cloning local MongoDB to MongoDB Atlas

```bash
npx tsx --env-file=.env scripts/migrate-db.ts --from="mongodb://127.0.0.1:27017/firewatch" --to="mongodb+srv://user:pass@cluster.mongodb.net/firewatch"
```

---

## Application Routes & APIs

### Frontend Routes
- `/` — Home page (Hero, Solutions, Our Product Range, Latest From Fire Watch, Contact CTA)
- `/about` — About Fire Watch & systems overview
- `/products` — Product catalog landing
- `/products/[category]` — Category overview
- `/products/[category]/[subCategory]` — Sub-category product listing
- `/products/[category]/[subCategory]/[product]` — Product detail page with specifications & PDF datasheets
- `/team` — Team members page
- `/contact` — Contact page with interactive map, branch addresses, and inquiry form

### Admin & API Routes
- `/admin` — Payload CMS Admin Dashboard
- `/api/[...slug]` — Payload CMS REST endpoints
- `POST /api/contact` — Validates and emails contact inquiries via Resend
- `GET /api/contact-info` — Returns dynamic `contactInfo` and `certifications` JSON for client components (Contact Modal Popup, Footer, Contact section)

---

## Build & Deployment

### Local Production Build

```bash
npm run build
npm run start
```

### Deploying to Vercel

1. Connect the repository to Vercel (or deploy via Vercel CLI).
2. Add all required environment variables (`DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `RESEND_API_KEY`, `CONTACT_EMAIL`, `CONTACT_FROM`) in **Vercel → Project Settings → Environment Variables**.
3. Set **`BLOB_READ_WRITE_TOKEN`** in Vercel so CMS uploads in `media` persist in Vercel Blob storage instead of ephemeral serverless disk.
4. Deploy (`vercel --prod`).
