# NOCTURNE

> **Somewhere beyond the familiar.**
>
> A full-stack personal travel planner and budget tracker with a cinematic
> travel-editorial interface.

NOCTURNE helps a solo traveller plan a journey, shape the day-by-day
itinerary, allocate a budget, record real expenses, and turn the result into a
printable travel report. Trips, itineraries, budgets, expenses, and gallery
images are stored per user in **Neon PostgreSQL**; uploaded media lives in
**Vercel Blob**. There is no localStorage database and no fabricated sample
data in the application flow.

---

## Table of contents

- [Project status](#project-status)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Database schema and ERD](#database-schema-and-erd)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [PostgreSQL setup (Neon via Vercel)](#postgresql-setup-neon-via-vercel)
- [Vercel Blob setup](#vercel-blob-setup)
- [Running locally](#running-locally)
- [Deploying to Vercel](#deploying-to-vercel)
- [Testing](#testing)
- [Project structure](#project-structure)
- [Implementation notes](#implementation-notes)
- [Screenshots](#screenshots)
- [Known limitations](#known-limitations)
- [Conclusion](#conclusion)

---

## Project status

NOCTURNE is implemented and passes its local static and production-build
checks. It has **not** been deployed to Vercel, because this workspace was not
given real Neon, Vercel Blob, or Vercel account credentials. No cloud CRUD,
upload, or production login test has been claimed or performed.

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | Pass |
| ESLint | `npm run lint` | Pass |
| Optimised production build | `npm run build` | Pass |
| Local render smoke test | `next start` + HTTP requests | Pass: `/login` and `/register` return 200; `/dashboard` and `/travel-plan` return 307 to `/login?next=â€¦` |
| Live Neon/Blob CRUD + upload test | manual | Pending credentials |
| Vercel deployment | `vercel` / dashboard | Not performed |

The application is intentionally built so that it fails with a clear message
when a required service is missing, rather than silently switching to mock
data.

---

## Features

The main navigation contains exactly five pages. Account settings and logout
live in the profile menu.

| Page | What it does |
| --- | --- |
| **Dashboard** | Hero greeting, trip and budget statistics, remaining-budget summary, budget-vs-expense chart, upcoming-journey card, and a recent-activity feed. |
| **Travel Plan** | Trip list with search, status filter, journey cards, create/edit/delete, detail view, cover image, gallery manager, and trip status. |
| **Itinerary** | Timeline grouped by day, category/date filters, create/edit/delete activities, optional map with OpenStreetMap markers, and estimated costs. |
| **Budget & Expense** | Category allocations with live totals and over-allocation prevention, expense ledger, category/date/search filters, receipts, create/edit/delete, and running remaining balance. |
| **Travel Report** | Per-trip summary, utilisation, category breakdown table, donut/bar/line charts, highest-spend category, and client-side PDF export. |
| **Settings** | Profile name, avatar upload, preferred currency, and logout. |

Additional behaviour:

- Email + password registration and login with bcrypt hashing.
- Signed, httpOnly session cookie and server-side ownership checks on every
  read and mutation.
- Responsive desktop sidebar and mobile drawer.
- Toasts for successful actions and validation errors.
- Empty, loading, error, and not-found states.
- Decimal-safe currency storage with `NUMERIC(14, 2)` totals recalculated from
  the database after edits and deletes.
- Best-effort geocoding through OpenStreetMap Nominatim. If geocoding fails,
  the itinerary still saves without inventing coordinates.
- Upload validation for type and a 4 MB application limit.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Server Actions, Route Handlers, `proxy.ts`) |
| UI | React 19, TypeScript 5, Tailwind CSS 4 |
| Icons | Lucide React |
| Charts | Recharts |
| Maps | Leaflet + React Leaflet + OpenStreetMap tiles |
| PDF | jsPDF (dynamic import, generated in the browser) |
| Database | Neon Serverless PostgreSQL via `@neondatabase/serverless` |
| Media | Vercel Blob via `@vercel/blob` |
| Auth | bcryptjs + `jose` (HS256 JWT in an httpOnly cookie) |
| Validation | Zod 4 |
| Deployment target | Vercel |

Fonts are loaded with `next/font/google`:

- **Cormorant Garamond** for display headings.
- **DM Sans** for body copy.

Design palette: Midnight Blue `#202A35`, Dusty Blue `#7895A5`, Muted Sage
`#A8B7B0`, Warm Ivory `#EAE7DC`, Soft White `#F8F7F2`, Warm Sand `#B7A18A`,
and Deep Charcoal `#343B39`.

---

## Architecture

### System overview

```mermaid
flowchart LR
  subgraph Browser["Browser"]
    UI["React 19 UI<br/>Tailwind Â· Lucide Â· Recharts Â· Leaflet"]
    PDF["jsPDF report export"]
  end

  subgraph Edge["Vercel edge"]
    Proxy["src/proxy.ts<br/>cookie-presence redirect"]
  end

  subgraph Next["Next.js 16 App Router"]
    RSC["Server Components<br/>pages, layouts, data loading"]
    Actions["Server Actions<br/>auth Â· profile Â· trips Â· itineraries<br/>budgets Â· expenses Â· gallery"]
    Upload["POST /api/upload<br/>multipart Route Handler"]
    Session["Session service<br/>jose JWT + httpOnly cookie"]
    Data["Feature data layer<br/>parameterised SQL + mappers"]
  end

  subgraph Cloud["Managed services"]
    Neon[("Neon PostgreSQL")]
    Blob[("Vercel Blob")]
    Nominatim["OpenStreetMap Nominatim<br/>best-effort geocoding"]
  end

  UI --> Proxy --> RSC
  UI --> PDF
  UI -->|"form actions"| Actions
  UI -->|"multipart image"| Upload
  RSC --> Session
  RSC --> Data
  Actions --> Session
  Actions --> Data
  Actions --> Nominatim
  Upload --> Session
  Upload --> Blob
  Data --> Neon
```

### Request lifecycle

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant P as proxy.ts
  participant S as Server Component / Action
  participant A as Auth service
  participant D as Feature data layer
  participant N as Neon PostgreSQL
  participant V as Vercel Blob

  B->>P: GET /dashboard
  P->>P: Check nocturne_session cookie
  alt no cookie
    P-->>B: 307 /login?next=/dashboard
  else cookie present
    P->>S: Forward request
    S->>A: Verify JWT + load user
    A->>N: SELECT user by id
    S->>D: Query trips / budgets / expenses for user
    D->>N: Parameterised SQL with user_id
    N-->>S: Rows
    S-->>B: Rendered HTML + RSC payload
  end

  B->>S: Submit create-expense action
  S->>A: getSessionUser()
  A-->>S: Authenticated user
  S->>S: Zod validation
  S->>D: Verify trip belongs to user
  D->>N: INSERT expense + SELECT totals
  S->>S: revalidatePath(...)
  S-->>B: ActionResult + refreshed UI
```

The edge proxy is only a fast cookie-presence gate. The authoritative check
is the JWT verification plus database lookup performed in the protected
layout and in every Server Action/Route Handler. This keeps the app safe even
if a request reaches a page handler with a stale or forged cookie value.

---

## Database schema and ERD

The canonical schema lives in
[`database/migrations/0001_init.sql`](database/migrations/0001_init.sql).
Every user-owned table is linked to `trips`, and every trip is linked to
`users` with `ON DELETE CASCADE`.

```mermaid
erDiagram
  users ||--o{ trips : owns
  trips ||--o{ itineraries : contains
  trips ||--o{ budgets : allocates
  trips ||--o{ expenses : records
  trips ||--o{ gallery : stores
  budgets ||--o{ expenses : groups

  users {
    uuid id PK
    text name
    text email UK
    text password_hash
    text avatar_url
    text preferred_currency
    timestamptz created_at
    timestamptz updated_at
  }

  trips {
    uuid id PK
    uuid user_id FK
    text trip_name
    text destination
    text city
    text country
    date departure_date
    date return_date
    int travelers
    text description
    text travel_mood
    numeric total_budget
    text cover_image_url
    text status
    timestamptz created_at
    timestamptz updated_at
  }

  itineraries {
    uuid id PK
    uuid trip_id FK
    text activity_name
    date activity_date
    time start_time
    time end_time
    text location_name
    text location_address
    numeric latitude
    numeric longitude
    text category
    text description
    numeric estimated_cost
    text image_url
    timestamptz created_at
    timestamptz updated_at
  }

  budgets {
    uuid id PK
    uuid trip_id FK
    text category
    numeric allocated_amount
    timestamptz created_at
    timestamptz updated_at
  }

  expenses {
    uuid id PK
    uuid trip_id FK
    uuid budget_id FK
    text expense_name
    numeric amount
    text category
    text payment_method
    date transaction_date
    text notes
    text receipt_url
    timestamptz created_at
    timestamptz updated_at
  }

  gallery {
    uuid id PK
    uuid trip_id FK
    text image_url
    text image_name
    text caption
    timestamptz created_at
  }
```

### Table notes

- `trips.user_id` identifies the owner. All feature queries include
  `user_id` directly or through a trip ownership join.
- `budgets` has a unique `(trip_id, category)` constraint, so each journey has
  at most one allocation per category. Updates use `ON CONFLICT ... DO UPDATE`.
- `expenses.budget_id` is nullable and uses `ON DELETE SET NULL`. An expense is
  still a real expense if its allocation is removed; it remains in trip totals.
- `travel_mood`, statuses, itinerary categories, budget categories, and payment
  methods are guarded by `CHECK` constraints as well as Zod validation.
- `trips` enforces `return_date >= departure_date` and non-negative budgets.
- `expenses` enforces `amount > 0`, so zero-value expense rows are impossible.
- Currency values use fixed-point `NUMERIC(14, 2)` and are converted to numbers
  only at the display/calculation boundary. Totals are summed by SQL, not by
  trusting a client-submitted total.
- Indexes cover owner lookups, trip relations, dates, categories, and budget
  references.

---

## Getting started

### Prerequisites

- Node.js 20.9 or newer (Next.js 16 requirement).
- npm 10 or newer.

Local development needs **no database server and no account**: the app ships
with PGlite, an embedded PostgreSQL (WASM) build that stores data in
`./.local-pglite`. A [Vercel](https://vercel.com) account is only needed for
Blob uploads or a production deployment. Production uses Neon PostgreSQL from
the Vercel Marketplace.

- Optional: the Vercel CLI, used here through `npm.cmd exec -- vercel@latest`
  to link the project and pull environment variables.

### 1. Install dependencies

```bash
npm install
```

### 2. Create the local environment file

PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS/Linux:

```bash
cp .env.example .env.local
```

For local development only `AUTH_SECRET` must be set. `DATABASE_URL` can stay
empty: the app detects an empty database URL and starts the embedded PGlite
database in `./.local-pglite`. Generate a secret with the command shown under
[Environment variables](#environment-variables).

`BLOB_READ_WRITE_TOKEN` is only needed for image uploads. Without it, trips,
itineraries, budgets, expenses, reports, and the demo login all work; the
upload endpoint returns a clear validation error.

If the database and Blob store are already connected to a Vercel project, the
fastest route is:

```powershell
npm.cmd exec -- vercel@latest link
npm.cmd exec -- vercel@latest env pull .env.local
```

`vercel env pull` overwrites `.env.local`, so add `AUTH_SECRET` to the Vercel
project first or re-add it afterwards.

### 3. Create the schema

```bash
npm run db:migrate
```

The runner reads `.env.local` (falling back to `.env`), executes
`database/migrations/0001_init.sql`, and prints a success message. The
migration is idempotent. With an empty `DATABASE_URL` it creates and migrates
the embedded PGlite database automatically; no PostgreSQL installation is
required.

### 4. Optional demo data

```bash
npm run db:seed
```

This creates a demo account with three trips, budgets, itineraries, expenses,
and gallery rows:

```text
Email:    alya@nocturne.app
Password: nocturne-2026
```

The seed also supports `npm run db:seed -- --reset` to remove and recreate the
demo user's data. Demo gallery images use public Unsplash URLs rather than
uploaded Blob objects. **Do not run the demo seed against a production database
you care about.**

To run migration and seed together, use `npm run db:setup`. Stop the dev
server before resetting an embedded database (`npm run db:reset`) because
PGlite keeps the data directory open while the app runs.

### 5. Start the development server

```bash
npm run dev
```

Open <http://localhost:3000>, sign in with the demo account above (or register
a new account), and explore the five main pages. The seeded data is stored in
`./.local-pglite` and survives restarts until you run `npm run db:reset`.

---

## Environment variables

| Variable | Required | Used by | Description |
| --- | --- | --- | --- |
| `DATABASE_DRIVER` | No | `src/lib/db.ts`, `scripts/db-client.mjs` | Optional override: `pglite`, `postgres`, or `neon`. Leave empty for auto-detection: empty `DATABASE_URL` â†’ embedded PGlite; localhost URL â†’ local PostgreSQL; anything else â†’ Neon. |
| `DATABASE_URL` | Production | `src/lib/db.ts`, `scripts/migrate.mjs`, `database/seed.mjs` | Neon PostgreSQL connection string. Use the pooled URL with `sslmode=require`. The Vercel Neon integration injects this automatically. Leave empty for local PGlite. |
| `BLOB_READ_WRITE_TOKEN` | Uploads | `src/lib/blob.ts`, `POST /api/upload` | Static Vercel Blob read/write token. Optional when the connected store supplies `BLOB_STORE_ID` and `VERCEL_OIDC_TOKEN` instead. |
| `BLOB_STORE_ID` | Uploads via OIDC | `@vercel/blob` SDK | Injected by a connected Vercel Blob store. The app accepts either this plus `VERCEL_OIDC_TOKEN`, or a static token. |
| `VERCEL_OIDC_TOKEN` | Uploads via OIDC | `@vercel/blob` SDK | Short-lived OIDC token injected by Vercel. Local development receives it from `vercel env pull`. |
| `AUTH_SECRET` | Yes | `src/lib/auth/session.ts` | Long random secret used to sign and verify session JWTs. |
| `GEOCODING_USER_AGENT` | No | `src/lib/geocode.ts` | Contact string sent to Nominatim. A sensible default is used when omitted. |
| `NODE_ENV` | Managed by Next.js | session cookie flags | `Secure` is added to the session cookie in production. |

Generate an auth secret:

```powershell
# PowerShell
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
$bytes = New-Object byte[] 48
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

```bash
# macOS / Linux
openssl rand -base64 48
```

Never commit `.env.local` or real tokens. `.env.example` is the only
environment file tracked by git.

---

## PostgreSQL setup (Neon via Vercel)

### Local development: embedded PGlite

Local development does not touch Neon. With `DATABASE_URL` empty, the app and
the migration/seed scripts load [PGlite](https://pglite.dev), the official
PostgreSQL WASM build, and persist it to `./.local-pglite`. This is a real
PostgreSQL engine â€” the same schema, `NUMERIC` currency semantics, constraints,
and indexes run locally.

```bash
npm run db:setup   # migrate + seed
npm run dev
```

`npm run db:reset` deletes the embedded database so the next migration starts
clean. Stop the dev server first, because PGlite keeps the directory open while
the app is running. To inspect the data, connect any PostgreSQL client to the
`DATABASE_URL` you configure, or set `DATABASE_DRIVER="postgres"` and point
`DATABASE_URL` at a normal local PostgreSQL server instead.

### Production: create the database from Vercel

Vercel no longer sells its own Postgres product. Its recommended path is the
**Neon integration from the Vercel Marketplace**, which still lives under
Vercel **Storage**.

1. Import this repository as a Vercel project (or open an existing one).
2. In Vercel, open **Storage â†’ Marketplace â†’ Neon**, then click **Install**.
3. Choose **Create New Neon Account** if you do not already have Neon, or link
   an existing Neon account.
4. Pick a region close to your Vercel Functions. `iad1` matches Neon's
   `aws-us-east-1`.
5. In **Connect a Project**, connect the database to this project and select
   **Production**, **Preview**, and **Development**. If you plan to run
   `vercel env pull` locally, turn **Sensitive** off; sensitive values cannot
   be read back through the CLI. Otherwise copy the connection string from
   **Open in Neon â†’ Connect**.
6. Vercel injects `DATABASE_URL` (pooled) and related variables automatically.
   To use them locally:

   ```powershell
   npm.cmd exec -- vercel@latest link
   npm.cmd exec -- vercel@latest env pull .env.local
   ```

7. Run the migration against the pulled connection string:

   ```powershell
   npm run db:migrate
   ```

The integration names the database a **project** inside Neon. You can click
**Open in Neon** from its Vercel Storage page to inspect tables and branches.

### Alternative: connect directly to Neon

1. Create a project at <https://console.neon.tech>.
2. Choose a region close to your users.
3. Open **Connect** and copy the **pooled** connection string. It resembles:

   ```text
   postgresql://user:password@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require
   ```

4. Paste it into `DATABASE_URL` in `.env.local`.
5. Run `npm run db:migrate`.

The app uses `@neondatabase/serverless`, which speaks HTTP to Neon and is a
good fit for Vercel Functions. The migration uses `pgcrypto` for
`gen_random_uuid()`, which Neon supports.

For production, run the migration once against the production connection
string. From PowerShell:

```powershell
$env:DATABASE_URL = "postgresql://..."
npm run db:migrate
```

From macOS/Linux:

```bash
DATABASE_URL="postgresql://..." npm run db:migrate
```

The migration runner deliberately keeps `updated_at` maintenance in the data
layer instead of using PL/pgSQL triggers, so it stays a portable sequence of
SQL statements.

---

## Vercel Blob setup

1. In the Vercel dashboard, open **Storage â†’ Blob â†’ Create Store**.
2. Choose **Public** access. This app stores public image URLs, so a private
   store would reject its uploads.
3. Choose a region, create the store, then connect it to this project.
4. When connecting, enable **Add a read-write token env var** so local
   development receives `BLOB_READ_WRITE_TOKEN`. Alternatively, rely on OIDC:
   Vercel injects `BLOB_STORE_ID` and `VERCEL_OIDC_TOKEN`, and the app supports
   those credentials too.
5. Pull the variables locally:

   ```powershell
   npm.cmd exec -- vercel@latest link
   npm.cmd exec -- vercel@latest env pull .env.local
   ```

6. Restart `npm run dev`.

Upload rules enforced server-side:

- Images: JPG, PNG, WebP, or AVIF.
- Receipts: the same image types plus PDF.
- Maximum application upload size: 4 MB. This stays below Vercel's
  serverless request-body limit once multipart overhead is included.
- Blob pathnames are namespaced as
  `nocturne/<userId>/<kind>/<uuid>-<filename>`.
- Deletion of a replaced/removed image is best-effort. The database row is the
  source of truth, and a Blob error never blocks a user's delete action.

If neither a static token nor OIDC credentials are available,
`POST /api/upload` returns a helpful 400 response and the form remains usable
for text fields; it does not pretend the upload succeeded.

---

## Running locally

```bash
npm run dev       # development server with Turbopack
npm run typecheck # TypeScript, no emit
npm run lint      # ESLint
npm run build     # production build
npm start         # serve the production build

npm run db:migrate  # apply database/migrations
npm run db:seed     # seed the demo account and journeys
npm run db:setup    # migrate + seed in one command
npm run db:reset    # delete the embedded PGlite database
```

Recommended first-run flow:

1. Run `npm run db:setup` (embedded PGlite by default; see
   [PostgreSQL setup](#postgresql-setup-neon-via-vercel)).
2. Sign in at `/login` with `alya@nocturne.app` / `nocturne-2026`, or open
   `/register` and create an account.
3. Create a trip with dates, budget, mood, and optional cover image.
4. Add itinerary activities. Add an address if you want map markers; failed
   geocoding is non-fatal.
5. Open **Budget & Expense**, allocate categories, and record expenses.
6. Open **Travel Report**, review the charts, and export a PDF.
7. Open **Settings** to change the display name, avatar, or preferred currency.

The currency setting changes the displayed currency label. Amounts are not
converted between currencies, because no exchange-rate service is part of the
project scope.

---

## Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. In Vercel, choose **Add New â†’ Project** and import the repository.
3. Keep the detected framework as **Next.js**. [`vercel.json`](vercel.json)
   declares the framework explicitly; no custom build command is needed
   (`npm run build` is the default).
4. Create and connect the managed services under **Storage**:

   - **Neon Postgres** from the Marketplace: injects `DATABASE_URL`.
   - **Blob** store with **Public** access: injects OIDC credentials, or a
     `BLOB_READ_WRITE_TOKEN` if you enable the read-write token option.
5. Add the remaining environment variables for **Production**, **Preview**, and
   **Development**:

   - `AUTH_SECRET` (required)
   - `GEOCODING_USER_AGENT` (optional)

6. Deploy.
7. Run `npm run db:migrate` once with the production `DATABASE_URL`.
8. Verify registration, login, trip creation, image upload, expense entry, and
   PDF export on the deployed URL.

### Honest deployment status

The codebase is ready for this flow, but **no Vercel deployment has been
performed or verified in this workspace**. Doing so requires the user's Neon
connection string, Vercel Blob token, `AUTH_SECRET`, and a Vercel account. This
README does not claim a live URL, a successful deployment, or production CRUD
testing.

---

## Testing

### Automated checks

```bash
npm run typecheck
npm run lint
npm run build
```

A successful build confirms that every Server Component, Server Action, route
handler, and client component compiles, that the route table is valid, and that
the edge proxy is recognised by Next.js.

### Manual acceptance checklist

Run this after connecting Neon and Blob:

| Area | Check |
| --- | --- |
| Auth | Register a new user; password is hashed and login creates an httpOnly session cookie. |
| Auth | Visiting `/dashboard` while signed out redirects to `/login?next=/dashboard`. |
| Ownership | Sign in as user B and request a trip ID owned by user A; the page returns not-found and mutations fail. |
| Trips | Create, edit, delete a trip; cover upload appears; deletion cascades to itineraries, budgets, expenses, and gallery. |
| Trips | Date order is validated; status changes from Planning to Upcoming/Ongoing/Completed by date, while Cancelled remains Cancelled. |
| Itinerary | Create activities, filter by category/date, edit, delete, and confirm map markers appear for geocoded addresses. |
| Itinerary | An invalid/offline geocode still saves the activity without coordinates. |
| Budget | Allocation total cannot exceed the trip budget; changing one category recalculates others correctly. |
| Expenses | Create/edit/delete expenses; remaining balance and category spend update immediately; a receipt PDF or image is accepted. |
| Validation | Upload a 5 MB file or an unsupported type and confirm a clear server-side rejection. |
| Report | Summary numbers, donut/bar/line charts, and table match the budget/expense ledger. |
| Report | PDF export downloads and contains the trip name, totals, category table, and expense list. |
| Settings | Name, avatar, and currency updates persist after reload. |
| Responsive | Sidebar collapses into the mobile drawer; navigation links close the drawer. |

### Test status

There is currently **no automated test suite** (no Vitest/Playwright tests).
The verification performed so far is static analysis, the production build,
and a local HTTP smoke test of the auth pages and protected-route redirects.
The manual checklist above is the intended end-to-end acceptance test and
remains pending until real Neon/Blob credentials are available.

---

## Project structure

```text
.
â”œâ”€â”€ database/
â”‚   â”œâ”€â”€ migrations/0001_init.sql   # canonical schema
â”‚   â””â”€â”€ seed.mjs                   # optional demo data
â”œâ”€â”€ scripts/
â”‚   â”œâ”€â”€ load-env.mjs               # reads .env.local / .env for Node scripts
â”‚   â””â”€â”€ migrate.mjs                # migration runner
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ (auth)/                # login, register
â”‚   â”‚   â”œâ”€â”€ (app)/                 # protected app shell and five main pages
â”‚   â”‚   â”‚   â”œâ”€â”€ dashboard/
â”‚   â”‚   â”‚   â”œâ”€â”€ travel-plan/
â”‚   â”‚   â”‚   â”œâ”€â”€ itinerary/
â”‚   â”‚   â”‚   â”œâ”€â”€ budget/
â”‚   â”‚   â”‚   â”œâ”€â”€ report/
â”‚   â”‚   â”‚   â””â”€â”€ settings/
â”‚   â”‚   â”œâ”€â”€ api/upload/route.ts    # authenticated Blob upload handler
â”‚   â”‚   â”œâ”€â”€ globals.css            # Tailwind 4 tokens and base styles
â”‚   â”‚   â””â”€â”€ layout.tsx             # fonts and root metadata
â”‚   â”œâ”€â”€ actions/                   # Server Actions (auth, trips, budgets, ...)
â”‚   â”œâ”€â”€ components/                # UI, forms, charts, maps, gallery, layout
â”‚   â”œâ”€â”€ features/                  # server-only data access per domain
â”‚   â”œâ”€â”€ lib/
â”‚   â”‚   â”œâ”€â”€ auth/                  # password hashing + JWT session
â”‚   â”‚   â”œâ”€â”€ data/mappers.ts        # snake_case SQL rows â†’ camelCase types
â”‚   â”‚   â”œâ”€â”€ validation/            # Zod schemas and action error helpers
â”‚   â”‚   â”œâ”€â”€ blob.ts                # Vercel Blob upload/delete
â”‚   â”‚   â”œâ”€â”€ db.ts                  # lazy Neon client
â”‚   â”‚   â”œâ”€â”€ geocode.ts             # Nominatim, best effort
â”‚   â”‚   â””â”€â”€ constants.ts           # palette/domain constants, 4 MB limit
â”‚   â”œâ”€â”€ proxy.ts                   # edge cookie-presence redirect
â”‚   â””â”€â”€ types/                     # shared domain and action types
â”œâ”€â”€ .env.example
â”œâ”€â”€ vercel.json
â””â”€â”€ README.md
```

---

## Implementation notes

### Authentication and session security

- Passwords are hashed with bcrypt (cost 12) and never returned to the client.
- Sessions are signed with `jose` using HS256 and stored in the
  `nocturne_session` httpOnly cookie.
- Cookie flags: `httpOnly`, `sameSite=lax`, `path=/`, 30-day expiry, and
  `secure` in production.
- `src/proxy.ts` performs a cheap cookie-presence redirect for the five main
  pages and settings. It is not the only check.
- The protected layout calls `requireUser()` to verify the JWT and load the
  user from Neon on every request.
- Every Server Action starts with `getSessionUser()` and returns an error
  instead of trusting form input.
- Feature data functions take `userId` and filter by it directly or through
  the owning trip. A guessed trip/expense/itinerary UUID cannot cross accounts.

### Money and totals

- Amounts are stored as PostgreSQL `NUMERIC(14, 2)`.
- SQL `SUM` produces the authoritative totals for dashboards, budgets, and
  reports.
- Editing or deleting a budget/expense triggers server revalidation, so derived
  totals are recomputed on the next render rather than patched in the browser.
- Budget allocation updates check the sum of the other categories and reject a
  total above the trip budget.
- Display formatting uses `Intl.NumberFormat` with the user's preferred
  currency label.

### Uploads

- The upload route requires a valid session and validates the upload kind,
  file size, and MIME type on the server.
- Files are stored publicly in Vercel Blob, but writes and deletes are gated by
  the application. The resulting URL is stored in PostgreSQL.
- The UI uses a hidden file input so normal form submissions carry the uploaded
  URL.
- Abandoned uploads can leave orphaned Blob objects; this is a known
  limitation, not a source of fake data.

### Dates, status, and geocoding

- Trip dates are stored as `DATE`; timestamps are `TIMESTAMPTZ`.
- Trip status is stored but also derived for display: a past trip reads as
  Completed, a current trip reads as Ongoing, a future trip with a stale
  Ongoing/Completed value reads as Upcoming, and Cancelled is preserved.
- Nominatim is called with a 4-second timeout and a descriptive User-Agent.
  Failure returns `null`, and the itinerary is saved without lat/long.

### Reports

- The report aggregates the trip, budget allocations, expenses, and itinerary
  count on the server.
- Recharts renders the donut, bar, and line charts on the client.
- PDF export uses a dynamic `import("jspdf")` so the library is not part of the
  initial page bundle.

---

## Screenshots

The authentication screens below were captured from the local production
build. Authenticated screens are intentionally not fabricated: capture them
after connecting Neon and Vercel Blob, then add the files to
`docs/screenshots/`.

### Login

![NOCTURNE login screen](docs/screenshots/login.png)

### Register

![NOCTURNE registration screen](docs/screenshots/register.png)

### Still to capture

| Screen | Suggested file | What to capture |
| --- | --- | --- |
| Dashboard | `docs/screenshots/dashboard.png` | Hero, statistic cards, budget chart, upcoming journey, activity feed |
| Travel Plan | `docs/screenshots/travel-plan.png` | Journey grid with cover imagery and status filters |
| Journey detail | `docs/screenshots/travel-plan-detail.png` | Trip summary, gallery, itinerary preview, budget snapshot |
| Itinerary | `docs/screenshots/itinerary.png` | Timeline and map with markers |
| Budget & Expense | `docs/screenshots/budget.png` | Allocations, remaining balance, filtered expense ledger |
| Travel Report | `docs/screenshots/report.png` | Summary, charts, category table, PDF button |
| Settings | `docs/screenshots/settings.png` | Profile, avatar, currency |
| Mobile | `docs/screenshots/mobile-dashboard.png` | Drawer/sidebar behaviour at a phone width |

See [`docs/screenshots/README.md`](docs/screenshots/README.md) for capture
guidance.

---

## Known limitations

- **No cloud deployment yet.** A live URL and production end-to-end testing
  require credentials that were not available in this workspace.
- **No automated test suite.** Type checking, linting, and the production build
  pass; browser-level regression tests are not included.
- **No currency conversion.** The settings page selects a display currency, but
  stored amounts are not converted using exchange rates.
- **No password reset or email verification.** Registration and login are
  complete, but account recovery is outside the current scope.
- **Orphaned uploads.** If a file upload succeeds and the form is abandoned, the
  Blob object can remain without a database reference.
- **Best-effort geocoding.** Nominatim availability and accuracy are not
  guaranteed; failed lookups simply omit map coordinates.
- **Scope.** Booking, payments, external travel APIs, and collaboration are not
  part of this personal planner.
- `npm audit` reported high-severity advisories in the dependency tree after
  installation. They have not yet been triaged or patched; review before a
  production launch.

---

## Conclusion

NOCTURNE treats a trip as one connected story: the plan, the days, the money,
the photographs, and the final report. The application keeps that story in a
real relational schema, enforces ownership at the server boundary, stores
media in object storage, and recalculates every total from source records
instead of trusting the browser.

The five-page flow, responsive editorial interface, authenticated CRUD,
allocation guardrails, charts, map, and PDF report are implemented. Local
type-checking, linting, and the production build pass. The remaining step is
operational rather than architectural: connect real Neon and Vercel Blob
credentials, run the migration, walk the manual acceptance checklist, and
deploy. Until that happens, NOCTURNE is a verified local build, not a claimed
live product.

