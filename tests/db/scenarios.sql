-- Each check raises on failure (ON_ERROR_STOP) and prints PASS on success.
\set ON_ERROR_STOP 1
insert into auth.users values ('a0000000-0000-4000-8000-000000000001'),('a0000000-0000-4000-8000-000000000002'),('a0000000-0000-4000-8000-000000000003'),('a0000000-0000-4000-8000-0000000000ad');
insert into profiles(id,balance,is_admin) values ('a0000000-0000-4000-8000-000000000001',0,false),('a0000000-0000-4000-8000-000000000002',0,false),('a0000000-0000-4000-8000-000000000003',0,false),('a0000000-0000-4000-8000-0000000000ad',0,true);
insert into deposits(id,user_id,amount,payment_id) values
 ('d0000000-0000-4000-8000-00000000000a','a0000000-0000-4000-8000-000000000001',50,'100'),
 ('d0000000-0000-4000-8000-00000000000b','a0000000-0000-4000-8000-000000000002',20,'200'),
 ('d0000000-0000-4000-8000-00000000000c','a0000000-0000-4000-8000-000000000003',30,null),
 ('d0000000-0000-4000-8000-00000000000d','a0000000-0000-4000-8000-000000000002',15,'400'),
 ('d0000000-0000-4000-8000-00000000000e','a0000000-0000-4000-8000-000000000002',15,'500');

create function pg_temp.chk(cond boolean, name text) returns text language plpgsql as
$$ begin if not cond then raise exception 'FAIL: %', name; end if; return 'PASS ' || name; end $$;
create function pg_temp.p(dep text, pid text, st text, amt numeric, cur text default 'usd') returns text language sql as
$$ select public.process_nowpayments_payment(dep::uuid, pid, st, amt, cur, 1, 'btc') $$;

set role service_role;
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000a','100','waiting',50)='status_pending','waiting does not credit');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000a','100','confirmed',50)='status_confirmed','confirmed does not credit');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000a','100','finished',50)='credited','finished credits');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000a','100','finished',50)='already_credited','duplicate finished is idempotent');
select pg_temp.chk((select balance from profiles where id='a0000000-0000-4000-8000-000000000001')=50,'balance credited exactly once');
select pg_temp.chk((select count(*) from balance_transactions where deposit_id='d0000000-0000-4000-8000-00000000000a')=1,'one ledger row');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000a','100','refunded',50)='credited_then_refunded','refund after credit flagged');
select pg_temp.chk((select needs_review and balance=50 from deposits d join profiles p on p.id=d.user_id where d.id='d0000000-0000-4000-8000-00000000000a'),'refund after credit: review, no silent debit');

select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000b','200','finished',2000)='amount_mismatch','tampered amount rejected');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000b','200','finished',20,'eur')='currency_mismatch','wrong currency rejected');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000b','999','finished',20)='payment_mismatch','foreign payment id rejected');
select pg_temp.chk((select balance from profiles where id='a0000000-0000-4000-8000-000000000002')=0,'no credit after mismatches');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000b','200','partially_paid',20)='status_partial','partial recorded');
select pg_temp.chk((select status='partial' and needs_review from deposits where id='d0000000-0000-4000-8000-00000000000b'),'partial flagged for review, no credit');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000d','400','expired',15)='status_expired','expired recorded');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000d','400','waiting',15)='status_pending' and (select status from deposits where id='d0000000-0000-4000-8000-00000000000d')='expired','late waiting does not regress expired');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000e','500','failed',15)='status_failed','failed recorded');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-00000000000e','500','bogus',15)='unknown_status','unknown status ignored');
select pg_temp.chk(pg_temp.p('d0000000-0000-4000-8000-0000000000ff','600','finished',15)='deposit_not_found','unknown deposit');
select pg_temp.chk((select balance from profiles where id='a0000000-0000-4000-8000-000000000002')=0,'still no credit for user 2');
select pg_temp.chk((select count(*) from payment_events)=14,'events audited');
reset role;

-- Privileges / RLS
set role authenticated; set request.jwt.claim.sub = 'a0000000-0000-4000-8000-000000000002';
do $$ begin perform public.process_nowpayments_payment('d0000000-0000-4000-8000-00000000000b','200','finished',20,'usd',1,'btc');
  raise exception 'FAIL: authenticated could call process fn'; exception when insufficient_privilege then null; end $$;
select 'PASS user cannot call process_nowpayments_payment';
do $$ begin insert into public.deposits(user_id,amount,status) values ('a0000000-0000-4000-8000-000000000002',999,'completed');
  raise exception 'FAIL: user inserted deposit'; exception when insufficient_privilege then null; end $$;
select 'PASS user cannot insert deposits';
update public.profiles set balance=1000000 where id='a0000000-0000-4000-8000-000000000002';
update public.deposits set status='completed' where id='d0000000-0000-4000-8000-00000000000b';
do $$ begin perform public.admin_adjust_balance('a0000000-0000-4000-8000-000000000002',1000,'hack');
  raise exception 'FAIL: non-admin adjusted'; exception when insufficient_privilege then null; end $$;
select 'PASS non-admin cannot adjust balance';
do $$ begin perform 1 from public.payment_events; raise exception 'FAIL: user read payment_events';
  exception when insufficient_privilege then null; end $$;
select 'PASS user cannot read payment_events';
reset role;
select pg_temp.chk((select balance from profiles where id='a0000000-0000-4000-8000-000000000002')=0 and (select status from deposits where id='d0000000-0000-4000-8000-00000000000b')='partial','user direct updates had no effect (RLS)');

set role authenticated; set request.jwt.claim.sub = 'a0000000-0000-4000-8000-0000000000ad';
select pg_temp.chk(public.admin_adjust_balance('a0000000-0000-4000-8000-000000000002',10,'bonus')=10,'admin credit atomic');
do $$ begin perform public.admin_adjust_balance('a0000000-0000-4000-8000-000000000002',-50,'x');
  raise exception 'FAIL: negative balance allowed'; exception when check_violation then null; end $$;
select 'PASS negative balance blocked (rolled back)';
reset role;
select pg_temp.chk((select balance from profiles where id='a0000000-0000-4000-8000-000000000002')=10 and (select count(*) from balance_transactions where user_id='a0000000-0000-4000-8000-000000000002')=1,'ledger matches balance after rollback');
