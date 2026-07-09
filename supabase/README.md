# Supabase Setup

This project is wired for a real Supabase-backed Phase 1 deployment.

## What The Migration Creates

- `customers`
- `menu_items`
- `orders`
- `order_items`
- `admin_users`

It also adds:

- snapshot fields for historical pricing accuracy
- indexes for analytics queries
- RLS scaffolding

## Apply The Schema

1. Open the Supabase SQL editor for your project.
2. Run [`migrations/20260710_001_initial_schema.sql`](D:/Sameer/FDE/Assignment/web/supabase/migrations/20260710_001_initial_schema.sql).

## Seed Menu Records From The Provided Files

After the schema exists and `SUPABASE_SERVICE_ROLE_KEY` is configured locally:

1. From `web/`, run `npm install`
2. Run `npm run seed:menu`

The seed script reads:

- `../Types_of_Base.txt`
- `../Types_of_Pizza.txt`
- `../Types_of_Toppings.txt`

and upserts them into `menu_items`.

## Admin Login

- Create the admin user in Supabase Auth.
- Insert that user’s `auth.users.id` into `admin_users`.

## Known Manual Step

Codex does not have authenticated access to your remote Supabase project from this environment, so the migration and seed script were prepared locally but not executed remotely.
