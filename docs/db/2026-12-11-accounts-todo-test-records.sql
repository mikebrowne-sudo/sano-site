-- Accounts to-do — TEST RECORDS for the admin test view (/portal/accounts?test=1).
--
-- Creates two clearly-named test customers (email michael@sano.nz, so any
-- email the buttons send goes to Mike, never a customer) and one record per
-- task type. Every job/invoice is is_test = true: it never shows on the real
-- Accounts to-do, the Mon + Thu email, the dashboard, reports, P&L, GST or
-- the accountant pack. Explicit TEST-* numbers, so no real invoice/job
-- numbers are used up.
--
-- PART 1 = seed. PART 2 = cleanup (archives the test records — nothing is
-- hard-deleted — and renames their numbers so you can seed again later).
-- Run PART 1 on its own; run PART 2 when you've finished testing.

-- ═════════════════════════ PART 1 — SEED ═════════════════════════
do $$
declare
  d date := (now() at time zone 'Pacific/Auckland')::date;
  ca uuid;  -- statement customer (several overdue invoices)
  cb uuid;  -- single-invoice customer
  j_maybe uuid;
  i_arch uuid;
begin
  if exists (select 1 from public.clients where name like 'TEST Accounts to-do%' and not is_archived) then
    raise exception 'Test records already exist. Run PART 2 (cleanup) first.';
  end if;

  insert into public.clients (name, email, payment_type, payment_terms, service_address)
  values ('TEST Accounts to-do — Statement customer', 'michael@sano.nz', 'on_account', '7_days', '1 Test Street, Testville')
  returning id into ca;
  insert into public.clients (name, email, payment_type, payment_terms, service_address)
  values ('TEST Accounts to-do — Single invoice', 'michael@sano.nz', 'on_account', '7_days', '2 Test Road, Testville')
  returning id into cb;

  -- 1. Send draft invoice (work done 5 days ago, never sent)
  insert into public.invoices (invoice_number, client_id, status, base_price, gst_included, payment_type, service_address, scheduled_clean_date, is_test)
  values ('TEST-INV-01', ca, 'draft', 150.00, true, 'on_account', '1 Test Street, Testville', d - 5, true);

  -- 2. Invoice finished job (has a price) → "Create the invoice" (makes INV-9901, a test invoice)
  insert into public.jobs (job_number, client_id, status, title, address, scheduled_date, completed_at, job_price, payment_status, is_test)
  values ('TEST-9901', ca, 'completed', 'TEST clean — invoice me', '1 Test Street, Testville', d - 6, (d - 6)::timestamptz, 180.00, 'on_account', true);

  -- 3. Invoice finished job with NO price → "Add the price first"
  insert into public.jobs (job_number, client_id, status, title, address, scheduled_date, completed_at, job_price, payment_status, is_test)
  values ('TEST-9902', ca, 'completed', 'TEST clean — no price yet', '1 Test Street, Testville', d - 7, (d - 7)::timestamptz, null, 'on_account', true);

  -- 4. Confirm it happened (date passed, never marked done)
  insert into public.jobs (job_number, client_id, status, title, address, scheduled_date, job_price, payment_status, is_test)
  values ('TEST-9903', cb, 'assigned', 'TEST clean — did it happen?', '2 Test Road, Testville', d - 4, 120.00, 'on_account', true);

  -- 5. Might already be billed: job whose invoice was archived, plus a live
  --    invoice for the same address/date that could cover it.
  insert into public.jobs (job_number, client_id, status, title, address, scheduled_date, completed_at, job_price, payment_status, is_test)
  values ('TEST-9904', ca, 'completed', 'TEST clean — billed already?', '1 Test Street, Testville', d - 8, (d - 8)::timestamptz, 200.00, 'invoice_sent', true)
  returning id into j_maybe;
  insert into public.invoices (invoice_number, client_id, job_id, status, base_price, gst_included, payment_type, service_address, scheduled_clean_date, date_issued, due_date, deleted_at, is_test)
  values ('TEST-INV-02', ca, j_maybe, 'sent', 200.00, true, 'on_account', '1 Test Street, Testville', d - 8, d - 8, d - 1, now(), true)
  returning id into i_arch;
  update public.jobs set invoice_id = i_arch where id = j_maybe;
  insert into public.invoices (invoice_number, client_id, status, base_price, gst_included, payment_type, service_address, scheduled_clean_date, date_issued, due_date, is_test)
  values ('TEST-INV-03', ca, 'sent', 200.00, true, 'on_account', '1 Test Street, Testville', d - 8, d - 7, d + 10, true);

  -- 6. Chase overdue — 2 invoices for one customer → "Send one statement"
  insert into public.invoices (invoice_number, client_id, status, base_price, gst_included, payment_type, service_address, scheduled_clean_date, date_issued, due_date, is_test)
  values ('TEST-INV-04', ca, 'sent', 140.00, true, 'on_account', '1 Test Street, Testville', d - 19, d - 19, d - 12, true),
         ('TEST-INV-05', ca, 'sent', 95.50, true, 'on_account', '1 Test Street, Testville', d - 12, d - 12, d - 5, true);

  -- 7. Chase overdue — 1 invoice → "Send a reminder"
  insert into public.invoices (invoice_number, client_id, status, base_price, gst_included, payment_type, service_address, scheduled_clean_date, date_issued, due_date, is_test)
  values ('TEST-INV-06', cb, 'sent', 230.00, true, 'on_account', '2 Test Road, Testville', d - 16, d - 16, d - 9, true);

  -- 8. Marked paid, money not found → guided check (Paid outside the bank / Mark as unpaid)
  insert into public.invoices (invoice_number, client_id, status, base_price, gst_included, payment_type, service_address, scheduled_clean_date, date_issued, due_date, date_paid, is_test)
  values ('TEST-INV-07', cb, 'paid', 160.00, true, 'on_account', '2 Test Road, Testville', d - 70, d - 70, d - 63, d - 60, true);
end $$;

-- Check: should list 2 customers, 4 jobs, 7 invoices (one archived).
select 'client' as kind, name as ref, null as status from public.clients where name like 'TEST Accounts to-do%' and not is_archived
union all
select 'job', job_number, status from public.jobs where is_test and job_number like 'TEST-99%' and deleted_at is null
union all
select 'invoice', invoice_number, status || case when deleted_at is not null then ' (archived)' else '' end
from public.invoices where is_test and invoice_number like 'TEST-INV-%'
order by 1, 2;


-- ═════════════════════════ PART 2 — CLEANUP ═════════════════════════
-- Run this separately when you've finished testing. Archives (soft-deletes)
-- every test job and invoice for the two test customers — including any the
-- buttons created (e.g. INV-9901) — archives the customers, and renames the
-- numbers so the seed can be run again. Real records are untouched: every
-- statement is limited to is_test rows of the two TEST customers.
/*
with tc as (select id from public.clients where name like 'TEST Accounts to-do%')
update public.invoices
set deleted_at = coalesce(deleted_at, now()),
    invoice_number = invoice_number || '-old-' || to_char(now(), 'YYMMDDHH24MISS')
where is_test and client_id in (select id from tc) and invoice_number not like '%-old-%';

with tc as (select id from public.clients where name like 'TEST Accounts to-do%')
update public.jobs
set deleted_at = coalesce(deleted_at, now()),
    job_number = job_number || '-old-' || to_char(now(), 'YYMMDDHH24MISS')
where is_test and client_id in (select id from tc) and job_number not like '%-old-%';

-- Clear (not delete) any "Follow up later" left on the test records. Skipped if that table isn't there yet.
do $$
begin
  if to_regclass('public.accounts_followups') is not null then
    update public.accounts_followups f
    set cleared_at = now()
    where f.cleared_at is null
      and (
        f.task_key in (select 'customer:' || c.id::text from public.clients c where c.name like 'TEST Accounts to-do%')
        or f.task_key in (
          select 'invoice:' || i.id::text from public.invoices i
          join public.clients c on c.id = i.client_id
          where i.is_test and c.name like 'TEST Accounts to-do%'
        )
      );
  end if;
end $$;

update public.clients
set is_archived = true,
    name = name || ' (old ' || to_char(now(), 'YYMMDD HH24MI') || ')'
where name like 'TEST Accounts to-do%' and not is_archived;
*/
