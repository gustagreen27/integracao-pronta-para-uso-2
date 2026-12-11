-- Minimal replica of the LIVE production schema (audited 2026-12-10 via read-only access),
-- limited to the objects the payment migration touches. Test use only.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade, email text, full_name text, avatar_url text,
  is_admin boolean default false, balance numeric default 0.00, referral_code text unique,
  referred_by uuid references public.profiles(id), created_at timestamptz default now(),
  updated_at timestamptz default now(), is_blocked boolean not null default false);
create table public.deposits (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric not null default 0, status text not null default 'pending', payment_method text,
  crypto_amount numeric, crypto_currency text, crypto_address text, payment_id text, actually_paid numeric,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.balance_transactions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric not null, reason text, created_by uuid, created_at timestamptz not null default now());

create function public.is_admin(uid uuid) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.profiles p where p.id = uid and p.is_admin = true); $$;

alter table public.profiles enable row level security;
alter table public.deposits enable row level security;
alter table public.balance_transactions enable row level security;
create policy deposits_insert_own on public.deposits for insert to authenticated with check (auth.uid() = user_id);
create policy deposits_select_own on public.deposits for select to authenticated using (auth.uid() = user_id or public.is_admin(auth.uid()));
create policy deposits_admin_all on public.deposits for update to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy profiles_select_admin on public.profiles for select to authenticated using (public.is_admin(auth.uid()));
create policy profiles_update_admin on public.profiles for update to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy balance_transactions_select_own on public.balance_transactions for select to authenticated using (auth.uid() = user_id or public.is_admin(auth.uid()));
create policy balance_transactions_admin_all on public.balance_transactions for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
