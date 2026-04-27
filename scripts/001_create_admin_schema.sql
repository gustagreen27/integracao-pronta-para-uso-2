-- =====================================================
-- Verif Tools Admin - Database Schema
-- =====================================================

-- Drop existing helper if any
drop function if exists public.is_admin();

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  is_admin boolean not null default false,
  is_blocked boolean not null default false,
  balance numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
drop policy if exists "profiles_update_own_or_admin" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_delete_admin" on public.profiles;

-- helper function: is_admin (security definer to bypass RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;

create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "profiles_update_own_or_admin" on public.profiles
  for update using (auth.uid() = id or public.is_admin());

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

create policy "profiles_delete_admin" on public.profiles
  for delete using (public.is_admin());

-- 2. MENU_ITEMS (categorias e geradores hierárquicos)
create table if not exists public.menu_items (
  id text primary key,
  parent_id text references public.menu_items(id) on delete cascade,
  name text not null,
  icon text,
  href text,
  sort_order int not null default 0,
  is_leaf boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists menu_items_parent_idx on public.menu_items(parent_id);

alter table public.menu_items enable row level security;

drop policy if exists "menu_items_public_read" on public.menu_items;
drop policy if exists "menu_items_admin_write" on public.menu_items;

create policy "menu_items_public_read" on public.menu_items
  for select using (true);

create policy "menu_items_admin_write" on public.menu_items
  for all using (public.is_admin()) with check (public.is_admin());

-- 3. NEWS (artigos da homepage)
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  content text,
  image_url text,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.news enable row level security;

drop policy if exists "news_public_read" on public.news;
drop policy if exists "news_admin_write" on public.news;

create policy "news_public_read" on public.news
  for select using (published = true or public.is_admin());

create policy "news_admin_write" on public.news
  for all using (public.is_admin()) with check (public.is_admin());

-- 4. FAQ_ITEMS
create table if not exists public.faq_items (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  href text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.faq_items enable row level security;

drop policy if exists "faq_public_read" on public.faq_items;
drop policy if exists "faq_admin_write" on public.faq_items;

create policy "faq_public_read" on public.faq_items
  for select using (is_active = true or public.is_admin());

create policy "faq_admin_write" on public.faq_items
  for all using (public.is_admin()) with check (public.is_admin());

-- 5. SITE_SETTINGS (key/value)
create table if not exists public.site_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "settings_public_read" on public.site_settings;
drop policy if exists "settings_admin_write" on public.site_settings;

create policy "settings_public_read" on public.site_settings
  for select using (true);

create policy "settings_admin_write" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- 6. ORDERS (pedidos de geração de documentos)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  user_email text,
  generator_id text references public.menu_items(id) on delete set null,
  generator_name text,
  amount numeric(12,2) not null default 0.99,
  status text not null default 'pending',
  payload jsonb,
  result_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders(user_id);
create index if not exists orders_status_idx on public.orders(status);

alter table public.orders enable row level security;

drop policy if exists "orders_select_own_or_admin" on public.orders;
drop policy if exists "orders_insert_own" on public.orders;
drop policy if exists "orders_update_admin" on public.orders;
drop policy if exists "orders_delete_admin" on public.orders;

create policy "orders_select_own_or_admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

create policy "orders_insert_own" on public.orders
  for insert with check (auth.uid() = user_id);

create policy "orders_update_admin" on public.orders
  for update using (public.is_admin());

create policy "orders_delete_admin" on public.orders
  for delete using (public.is_admin());

-- 7. BALANCE_TRANSACTIONS
create table if not exists public.balance_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  amount numeric(12,2) not null,
  reason text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists balance_tx_user_idx on public.balance_transactions(user_id);

alter table public.balance_transactions enable row level security;

drop policy if exists "balance_tx_select_own_or_admin" on public.balance_transactions;
drop policy if exists "balance_tx_admin_write" on public.balance_transactions;

create policy "balance_tx_select_own_or_admin" on public.balance_transactions
  for select using (auth.uid() = user_id or public.is_admin());

create policy "balance_tx_admin_write" on public.balance_transactions
  for all using (public.is_admin()) with check (public.is_admin());

-- 8. AUTO-CREATE PROFILE TRIGGER
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', null)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists menu_items_set_updated_at on public.menu_items;
create trigger menu_items_set_updated_at before update on public.menu_items
  for each row execute function public.set_updated_at();

drop trigger if exists news_set_updated_at on public.news;
create trigger news_set_updated_at before update on public.news
  for each row execute function public.set_updated_at();

drop trigger if exists faq_items_set_updated_at on public.faq_items;
create trigger faq_items_set_updated_at before update on public.faq_items
  for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
  for each row execute function public.set_updated_at();
