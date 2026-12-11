-- PREPARED, NOT APPLIED AUTOMATICALLY (kept outside supabase/migrations on purpose).
-- Run ONLY after:
--   1. the new code is deployed and reads NOWPAYMENTS_API_KEY / NOWPAYMENTS_IPN_SECRET from env;
--   2. at least one real IPN was accepted with the env secret;
--   3. a backup of these rows was taken (select key, value from public.settings ...).
-- Removing them does not affect the app: no code path reads these keys anymore.
begin;
delete from public.settings where key in ('nowpayments_api_key', 'nowpayments_ipn_secret');
commit;
