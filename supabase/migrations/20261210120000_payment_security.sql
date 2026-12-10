-- Payment security hardening (NOWPayments)
-- Apply BEFORE deploying the application code that calls these functions.
-- Backward compatible: only adds columns/indexes/functions and tightens one RLS policy.
-- Compatible with Supabase Cloud and self-hosted (uses auth.uid(), roles anon/authenticated/service_role).

begin;

-- 1. Deposit bookkeeping -------------------------------------------------------
alter table public.deposits
  add column if not exists price_currency text not null default 'usd',
  add column if not exists credited_at timestamptz,
  add column if not exists credited_amount numeric,
  add column if not exists last_ipn_status text,
  add column if not exists needs_review boolean not null default false;

-- One NOWPayments payment can belong to at most one deposit.
create unique index if not exists deposits_payment_id_key
  on public.deposits (payment_id) where payment_id is not null;

-- 2. Persistent idempotency: one credit per deposit -----------------------------
alter table public.balance_transactions
  add column if not exists deposit_id uuid references public.deposits(id) on delete restrict;

create unique index if not exists balance_transactions_deposit_id_key
  on public.balance_transactions (deposit_id) where deposit_id is not null;

-- 3. Webhook audit log (service role only; RLS on, no policies) -----------------
create table if not exists public.payment_events (
  id bigint generated always as identity primary key,
  deposit_id uuid references public.deposits(id) on delete set null,
  payment_id text not null,
  payment_status text not null,
  result text not null,
  detail text,
  received_at timestamptz not null default now()
);
create index if not exists payment_events_payment_id_idx on public.payment_events (payment_id);
alter table public.payment_events enable row level security;
revoke all on public.payment_events from anon, authenticated;
grant select, insert on public.payment_events to service_role;

-- 4. Atomic, idempotent payment processing --------------------------------------
-- Called only by the backend (service_role) AFTER the IPN signature was verified
-- AND the payment was re-fetched from the NOWPayments API. All amounts passed in
-- come from the NOWPayments API, never from the webhook body.
create or replace function public.process_nowpayments_payment(
  p_deposit_id uuid,
  p_payment_id text,
  p_status text,
  p_price_amount numeric,
  p_price_currency text,
  p_actually_paid numeric,
  p_pay_currency text
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  d public.deposits%rowtype;
  v_result text;
  v_new_status text;
begin
  if p_deposit_id is null or coalesce(p_payment_id, '') = '' or coalesce(p_status, '') = '' then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;

  -- Row lock serialises concurrent webhooks for the same deposit.
  select * into d from public.deposits where id = p_deposit_id for update;
  if not found then
    insert into public.payment_events(deposit_id, payment_id, payment_status, result)
      values (null, p_payment_id, p_status, 'deposit_not_found');
    return 'deposit_not_found';
  end if;

  -- The payment must be the one created for this deposit.
  if d.payment_id is not null and d.payment_id <> p_payment_id then
    v_result := 'payment_mismatch';
  elsif lower(coalesce(p_price_currency, '')) <> lower(d.price_currency) then
    v_result := 'currency_mismatch';
  elsif p_price_amount is null or p_price_amount <> d.amount then
    v_result := 'amount_mismatch';
  end if;

  if v_result is not null then
    update public.deposits set needs_review = true, last_ipn_status = p_status, updated_at = now()
      where id = d.id;
    insert into public.payment_events(deposit_id, payment_id, payment_status, result)
      values (d.id, p_payment_id, p_status, v_result);
    return v_result;
  end if;

  v_new_status := case p_status
    when 'waiting' then 'pending'
    when 'confirming' then 'confirming'
    when 'confirmed' then 'confirmed'
    when 'sending' then 'processing'
    when 'partially_paid' then 'partial'
    when 'finished' then 'completed'
    when 'failed' then 'failed'
    when 'refunded' then 'refunded'
    when 'expired' then 'expired'
    else null
  end;

  if v_new_status is null then
    insert into public.payment_events(deposit_id, payment_id, payment_status, result)
      values (d.id, p_payment_id, p_status, 'unknown_status');
    return 'unknown_status';
  end if;

  if d.credited_at is not null then
    -- Already credited: never credit again, never silently debit.
    if p_status in ('refunded', 'failed') then
      update public.deposits
        set needs_review = true, last_ipn_status = p_status, updated_at = now()
        where id = d.id;
      v_result := 'credited_then_' || p_status;
    else
      update public.deposits set last_ipn_status = p_status, updated_at = now() where id = d.id;
      v_result := 'already_credited';
    end if;

  elsif p_status = 'finished' then
    insert into public.balance_transactions(user_id, amount, reason, created_by, deposit_id)
      values (d.user_id, d.amount,
              'Crypto deposit via ' || upper(coalesce(p_pay_currency, '?')) || ' - Payment #' || p_payment_id,
              null, d.id);
    update public.profiles set balance = coalesce(balance, 0) + d.amount, updated_at = now()
      where id = d.user_id;
    if not found then
      raise exception 'profile % not found', d.user_id;
    end if;
    update public.deposits
      set status = 'completed', payment_id = p_payment_id, actually_paid = p_actually_paid,
          credited_at = now(), credited_amount = d.amount, last_ipn_status = p_status,
          updated_at = now()
      where id = d.id;
    v_result := 'credited';

  else
    -- Non-final or negative states: record, never credit.
    -- Do not regress a final state (e.g. a late 'waiting' after 'expired').
    update public.deposits
      set status = case when d.status in ('expired', 'failed', 'refunded') and p_status in ('waiting', 'confirming')
                        then d.status else v_new_status end,
          payment_id = p_payment_id,
          actually_paid = p_actually_paid,
          needs_review = d.needs_review or p_status = 'partially_paid',
          last_ipn_status = p_status,
          updated_at = now()
      where id = d.id;
    v_result := 'status_' || v_new_status;
  end if;

  insert into public.payment_events(deposit_id, payment_id, payment_status, result)
    values (d.id, p_payment_id, p_status, v_result);
  return v_result;
end;
$$;

revoke all on function public.process_nowpayments_payment(uuid, text, text, numeric, text, numeric, text) from public, anon, authenticated;
grant execute on function public.process_nowpayments_payment(uuid, text, text, numeric, text, numeric, text) to service_role;

-- 5. Atomic admin balance adjustment --------------------------------------------
create or replace function public.admin_adjust_balance(
  p_user_id uuid,
  p_amount numeric,
  p_reason text
) returns numeric
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := auth.uid();
  v_balance numeric;
begin
  if v_admin is null or not public.is_admin(v_admin) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if p_amount is null or p_amount = 0 then
    raise exception 'invalid amount' using errcode = '22023';
  end if;

  update public.profiles set balance = coalesce(balance, 0) + p_amount, updated_at = now()
    where id = p_user_id
    returning balance into v_balance;
  if not found then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  if v_balance < 0 then
    raise exception 'balance would become negative' using errcode = '23514';
  end if;

  insert into public.balance_transactions(user_id, amount, reason, created_by)
    values (p_user_id, p_amount,
            coalesce(nullif(trim(p_reason), ''),
                     case when p_amount > 0 then 'Manual credit adjustment' else 'Manual debit adjustment' end),
            v_admin);
  return v_balance;
end;
$$;

revoke all on function public.admin_adjust_balance(uuid, numeric, text) from public, anon;
grant execute on function public.admin_adjust_balance(uuid, numeric, text) to authenticated, service_role;

-- 6. RLS: users can no longer insert deposits directly --------------------------
-- (previously any user could insert deposits with arbitrary status/amount via the
--  public REST API). Deposits are now created by the backend with service_role.
drop policy if exists deposits_insert_own on public.deposits;

commit;
