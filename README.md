<<<<<<< HEAD
# SliceMatic

SliceMatic is a Next.js pizza-ordering website for a single-outlet pizza brand in New Ashok Nagar. Customers can build an order, review pricing, confirm payment mode, and place the order. Staff can sign in to an admin dashboard to view order and revenue analytics.

## Current Scope

- Customer-facing landing page
- Customer login and signup
- Step-based ordering flow
- Menu-driven base, pizza, and topping selection
- Generic `Popular Picks` combo section
- Server-side order persistence through Supabase
- Admin login through Supabase Auth
- Admin dashboard with revenue, orders, busiest hour, top pizza, filters, and CSV export

## Recommendation Difference

The current `Popular Picks` section is generic and curated. It is not AI-powered.

Current behavior:

- Uses stable menu IDs for curated combos
- Resolves names, active status, and prices from the current menu data
- Hides a combo if any referenced menu item is missing or inactive
- Applies the selected combo into the existing order state
- Uses the existing pricing engine for subtotal, discount, GST, and total

Future behavior:

- A separate Python FastAPI recommendation service can be added later
- That service can use mobile number and past order history from Supabase
- The website can keep the same recommendation contract and replace only the provider implementation

No Python, FastAPI, OpenRouter, or AI call is currently included.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase PostgreSQL
- Supabase Auth
- Supabase JavaScript client
- Vitest
- Vercel-compatible deployment

## Local Setup

Install dependencies:

```powershell
npm install
```

Create `web/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_service_role_key
```

Run the development server:

```powershell
npm.cmd run dev
```

Open:

```text
http://localhost:3000
```

If port `3000` is busy, Next.js will print the alternate local URL.

## Supabase Setup

Run the migration in Supabase SQL Editor:

```text
supabase/migrations/20260710_001_initial_schema.sql
```

Seed menu data after the migration:

```powershell
npm.cmd run seed:menu
```

The seed script reads these assignment files from the parent folder:

- `../Types_of_Base.txt`
- `../Types_of_Pizza.txt`
- `../Types_of_Toppings.txt`

## Admin Setup

Create an admin user in Supabase Auth, then insert the user ID into `admin_users`:

```sql
insert into public.admin_users (auth_user_id)
values ('your-auth-user-id');
```

Admin login route:

```text
/admin/login
```

## Vercel Deployment

Set Vercel root directory to:

```text
web
```

Use default Next.js build settings:

```text
Install Command: npm install
Build Command: npm run build
Output Directory: default
```

Add the same environment variables in Vercel:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_service_role_key
```

The `/order` page is dynamic so it reads current menu data from Supabase at request time.

## Scripts

```powershell
npm.cmd run dev
npm.cmd run build
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test
npm.cmd run seed:menu
```

## Verification

Before deployment, run:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
```
=======
THanks
>>>>>>> 73bef2cf7f559d3c349cbfe7dee487f7298faa84
