create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  last_ordered_at timestamptz
);

create table if not exists public.menu_items (
  id text primary key,
  category text not null check (category in ('base', 'pizza', 'topping')),
  name text not null,
  price_inr numeric(10, 2) not null check (price_inr >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (category, name)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete restrict,
  customer_name_snapshot text not null,
  customer_phone_snapshot text not null,
  quantity integer not null check (quantity between 1 and 10),
  payment_mode text not null check (payment_mode in ('cash', 'card', 'upi')),
  subtotal_inr numeric(10, 2) not null check (subtotal_inr >= 0),
  discount_inr numeric(10, 2) not null check (discount_inr >= 0),
  taxable_subtotal_inr numeric(10, 2) not null check (taxable_subtotal_inr >= 0),
  gst_inr numeric(10, 2) not null check (gst_inr >= 0),
  total_inr numeric(10, 2) not null check (total_inr >= 0),
  recommendation_summary text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id text references public.menu_items (id) on delete set null,
  category text not null check (category in ('base', 'pizza', 'topping')),
  quantity integer not null check (quantity between 1 and 10),
  item_name_snapshot text not null,
  unit_price_snapshot numeric(10, 2) not null check (unit_price_snapshot >= 0),
  line_total_snapshot numeric(10, 2) not null check (line_total_snapshot >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.admin_users (
  auth_user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_menu_items_category_active on public.menu_items (category, is_active);
create index if not exists idx_orders_customer_id_created_at on public.orders (customer_id, created_at desc);
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_payment_mode on public.orders (payment_mode);
create index if not exists idx_order_items_order_id on public.order_items (order_id);
create index if not exists idx_order_items_category on public.order_items (category);

drop trigger if exists trg_customers_updated_at on public.customers;
create trigger trg_customers_updated_at
before update on public.customers
for each row
execute function public.set_updated_at();

drop trigger if exists trg_menu_items_updated_at on public.menu_items;
create trigger trg_menu_items_updated_at
before update on public.menu_items
for each row
execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row
execute function public.set_updated_at();

alter table public.customers enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "menu readable by everyone" on public.menu_items;
create policy "menu readable by everyone"
on public.menu_items
for select
using (is_active = true);

drop policy if exists "admins can read customers" on public.customers;
create policy "admins can read customers"
on public.customers
for select
using (exists (select 1 from public.admin_users a where a.auth_user_id = auth.uid()));

drop policy if exists "admins can read orders" on public.orders;
create policy "admins can read orders"
on public.orders
for select
using (exists (select 1 from public.admin_users a where a.auth_user_id = auth.uid()));

drop policy if exists "admins can read order items" on public.order_items;
create policy "admins can read order items"
on public.order_items
for select
using (exists (select 1 from public.admin_users a where a.auth_user_id = auth.uid()));

drop policy if exists "admins can read admin_users" on public.admin_users;
create policy "admins can read admin_users"
on public.admin_users
for select
using (auth.uid() = auth_user_id);
