#!/bin/bash
# Isolated DB test: throwaway postgres:17 container, no network exposure.
set -euo pipefail
cd "$(dirname "$0")"
N=veriftools-paytest-$$
docker run -d --rm --name $N --network none -e POSTGRES_PASSWORD=test -v "$PWD/../..":/src:ro postgres:17-alpine >/dev/null
trap 'docker rm -f $N >/dev/null' EXIT
for i in $(seq 30); do docker exec $N pg_isready -U postgres -q && break; sleep 1; done; sleep 2
P="docker exec -i $N psql -U postgres -v ON_ERROR_STOP=1 -qAt"
$P < schema_from_live.sql
$P -f /src/supabase/migrations/20261210120000_payment_security.sql
$P -f /src/supabase/migrations/20261210120000_payment_security.sql   # idempotent re-run
$P < scenarios.sql
# Concurrency: 20 simultaneous 'finished' webhooks for the same deposit
for i in $(seq 20); do
  echo "set role service_role; select public.process_nowpayments_payment('d0000000-0000-4000-8000-00000000000c','900','finished',30,'usd',0.001,'btc');" | $P &
done | sort | uniq -c
wait
echo "concurrency check: $($P -c "select case when (select count(*) from balance_transactions where deposit_id='d0000000-0000-4000-8000-00000000000c')=1 and (select balance from profiles where id='a0000000-0000-4000-8000-000000000003')=30 then 'PASS one credit, balance 30' else 'FAIL' end")"
