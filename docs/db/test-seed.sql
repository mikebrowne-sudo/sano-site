-- Sano TEST database — fictional seed data.
--
-- Loaded by .github/workflows/test-db.yml after the test database has been
-- rebuilt from production's structure. NEVER run this against production
-- (the workflow refuses to). Every person, address, phone number and
-- company here is made up. Emails use example.com, which cannot receive
-- mail; phone numbers use the 021 555 range.
--
-- Document numbers (QUO-, JOB-, INV-) are assigned by the database triggers.

-- Logins are created by hand in the test project's Authentication page and
-- survive a rebuild; give each one its profile row back.
insert into public.profiles (id, full_name)
select id, coalesce(raw_user_meta_data->>'full_name', '') from auth.users
on conflict (id) do nothing;

-- ── Customers ────────────────────────────────────────────────────────
insert into public.clients (id, name, company_name, email, phone, service_address, billing_same_as_service, notes, client_type, payment_type, payment_terms) values
  ('00000000-0000-4000-a000-000000000001', 'Sarah Ngata',  null,                 'sarah.ngata@example.com',  '021 555 0101', '24 Kowhai Street, Papatoetoe, Auckland', true, 'TEST customer. Dog on site (Milo).',        'individual',       'prepaid',    null),
  ('00000000-0000-4000-a000-000000000002', 'Sarah Ngatai', null,                 'sarah.ngatai@example.com', '021 555 0102', '7 Rata Road, Henderson, Auckland',       true, 'TEST customer. Similar name on purpose.',   'individual',       'prepaid',    null),
  ('00000000-0000-4000-a000-000000000003', 'James Tane',   'Tui Dental',         'james@tuidental.example.com', '021 555 0103', '12 Marama Avenue, Otahuhu, Auckland', true, 'TEST commercial customer. Weekly office clean.', 'company',      'on_account', '20_of_month'),
  ('00000000-0000-4000-a000-000000000004', 'Aroha Pene',   'Harbour Property Management', 'aroha@harbourpm.example.com', '021 555 0104', '5 Pohutukawa Lane, Devonport, Auckland', true, 'TEST property manager.',  'property_manager', 'on_account', '14_days');

insert into public.contacts (client_id, full_name, contact_type, email, phone) values
  ('00000000-0000-4000-a000-000000000001', 'Sarah Ngata',  'primary',  'sarah.ngata@example.com',        '021 555 0101'),
  ('00000000-0000-4000-a000-000000000002', 'Sarah Ngatai', 'primary',  'sarah.ngatai@example.com',       '021 555 0102'),
  ('00000000-0000-4000-a000-000000000003', 'James Tane',   'primary',  'james@tuidental.example.com',    '021 555 0103'),
  ('00000000-0000-4000-a000-000000000003', 'Mere Accounts','accounts', 'accounts@tuidental.example.com', '021 555 0113'),
  ('00000000-0000-4000-a000-000000000004', 'Aroha Pene',   'primary',  'aroha@harbourpm.example.com',    '021 555 0104');

-- ── Cleaners ─────────────────────────────────────────────────────────
-- If a login with this email exists in the test project, the first cleaner
-- is linked to it so the contractor portal can be tested.
insert into public.contractors (id, full_name, email, phone, hourly_rate, status, worker_type, auth_user_id) values
  ('00000000-0000-4000-b000-000000000001', 'Emma Test-Cleaner', 'cleaner.test@example.com', '021 555 0201', 32, 'active', 'contractor',
     (select id from auth.users where lower(email) = 'cleaner.test@example.com' limit 1)),
  ('00000000-0000-4000-b000-000000000002', 'Tama Test-Cleaner', 'tama.test@example.com',    '021 555 0202', 30, 'active', 'contractor', null);

-- ── Quotes ───────────────────────────────────────────────────────────
insert into public.quotes (id, client_id, status, service_address, base_price, discount, gst_included, payment_type, service_category, notes, date_issued, valid_until) values
  ('00000000-0000-4000-c000-000000000001', '00000000-0000-4000-a000-000000000001', 'draft',    '24 Kowhai Street, Papatoetoe, Auckland', 550, 0, true,  'cash_sale',  'residential', 'TEST quote. 3 bed 2 bath end of tenancy.', current_date, current_date + 30),
  ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-a000-000000000003', 'accepted', '12 Marama Avenue, Otahuhu, Auckland',    180, 0, false, 'on_account', 'commercial',  'TEST quote. Weekly office clean, 2 hours.', current_date - 10, current_date + 20);

-- ── Jobs ─────────────────────────────────────────────────────────────
insert into public.jobs (id, client_id, status, title, description, address, scheduled_date, scheduled_time, allowed_hours, job_price, contractor_id, assigned_to, payment_status) values
  ('00000000-0000-4000-d000-000000000001', '00000000-0000-4000-a000-000000000003', 'assigned',  'Office clean',       'TEST job. Weekly office clean.',            '12 Marama Avenue, Otahuhu, Auckland',   current_date + 1, '9:00am', 2, 180, '00000000-0000-4000-b000-000000000001', 'Emma Test-Cleaner', 'on_account'),
  ('00000000-0000-4000-d000-000000000002', '00000000-0000-4000-a000-000000000004', 'completed', 'Airbnb turnover',    'TEST job. Completed, not yet invoiced.',    '5 Pohutukawa Lane, Devonport, Auckland', current_date - 3, '10:00am', 3, 240, '00000000-0000-4000-b000-000000000001', 'Emma Test-Cleaner', 'on_account'),
  ('00000000-0000-4000-d000-000000000003', '00000000-0000-4000-a000-000000000001', 'draft',     'End of tenancy clean','TEST job. Not scheduled yet.',              '24 Kowhai Street, Papatoetoe, Auckland', null,             null,     6, 550, null, null, 'not_required');

insert into public.job_workers (job_id, contractor_id, hours_allocated, pay_rate) values
  ('00000000-0000-4000-d000-000000000001', '00000000-0000-4000-b000-000000000001', 2, 32),
  ('00000000-0000-4000-d000-000000000002', '00000000-0000-4000-b000-000000000001', 3, 32);

-- ── Invoices ─────────────────────────────────────────────────────────
insert into public.invoices (id, client_id, status, service_address, service_description, base_price, discount, gst_included, payment_type, date_issued, due_date) values
  ('00000000-0000-4000-e000-000000000001', '00000000-0000-4000-a000-000000000003', 'sent',  '12 Marama Avenue, Otahuhu, Auckland', 'TEST invoice. Office clean, overdue.', 180, 0, false, 'on_account', current_date - 40, current_date - 20),
  ('00000000-0000-4000-e000-000000000002', '00000000-0000-4000-a000-000000000001', 'draft', '24 Kowhai Street, Papatoetoe, Auckland', 'TEST invoice. Draft.',              550, 0, true,  'cash_sale',  null,              null);

-- ══ Accounts to-do (Money → Accounts to-do) ═════════════════════════
-- One fictional record for every kind of task, so the whole flow can be
-- tested here instead of with test records in production. These are
-- ordinary records (not is_test): in the test database the normal list,
-- the Mon + Thu email and the dashboard card are what get tested.
-- The records above already give: a job done but not invoiced (Airbnb
-- turnover, $240), an overdue invoice (Tui Dental) and a draft invoice.
-- Amounts are GST-inclusive unless noted. Dates are relative to the day of
-- the rebuild, so re-run the rebuild to reset them.

insert into public.clients (id, name, company_name, email, phone, service_address, billing_same_as_service, notes, client_type, payment_type, payment_terms) values
  ('00000000-0000-4000-a000-000000000005', 'Kauri Cafe',    'Kauri Cafe Ltd', 'accounts@kauricafe.example.com', '021 555 0105', '3 Totara Street, Mount Eden, Auckland',  true, 'TEST. Two overdue invoices (statement). Parked, then a new one went overdue.', 'company',    'on_account', '7_days'),
  ('00000000-0000-4000-a000-000000000006', 'Wiremu Hohaia', null,             'wiremu.hohaia@example.com',      '021 555 0106', '18 Matai Road, Greenlane, Auckland',     true, 'TEST. Overdue, but a matching payment is in the bank.', 'individual', 'on_account', '7_days'),
  ('00000000-0000-4000-a000-000000000007', 'Lena Brooks',   null,             'lena.brooks@example.com',        '021 555 0107', '9 Nikau Close, Remuera, Auckland',       true, 'TEST. Invoice marked paid, no money matched yet.', 'individual', 'on_account', '7_days'),
  ('00000000-0000-4000-a000-000000000008', 'Rimu Lodge',    'Rimu Lodge',     'bookings@rimulodge.example.com', '021 555 0108', '40 Rimu Road, Titirangi, Auckland',      true, 'TEST. Job whose invoice was archived — might already be billed.', 'company', 'on_account', '14_days');

insert into public.contacts (client_id, full_name, contact_type, email, phone) values
  ('00000000-0000-4000-a000-000000000005', 'Hana Kauri',    'accounts', 'accounts@kauricafe.example.com', '021 555 0115'),
  ('00000000-0000-4000-a000-000000000006', 'Wiremu Hohaia', 'primary',  'wiremu.hohaia@example.com',      '021 555 0106'),
  ('00000000-0000-4000-a000-000000000007', 'Lena Brooks',   'primary',  'lena.brooks@example.com',        '021 555 0107'),
  ('00000000-0000-4000-a000-000000000008', 'Tom Rimu',      'primary',  'bookings@rimulodge.example.com', '021 555 0108');

-- Jobs: confirm it happened · invoice with no price · might already be billed · an old record.
insert into public.jobs (id, client_id, status, title, description, address, scheduled_date, scheduled_time, allowed_hours, job_price, contractor_id, assigned_to, payment_status, completed_at) values
  ('00000000-0000-4000-d000-000000000004', '00000000-0000-4000-a000-000000000006', 'assigned',  'Regular clean',      'TEST. Date passed, never marked done → "Did this clean happen?"', '18 Matai Road, Greenlane, Auckland',     current_date - 4,   '9:00am',  3, 160, '00000000-0000-4000-b000-000000000002', 'Tama Test-Cleaner', 'on_account', null),
  ('00000000-0000-4000-d000-000000000005', '00000000-0000-4000-a000-000000000002', 'completed', 'Oven and windows',   'TEST. Done, no price yet → "Add the price first".',               '7 Rata Road, Henderson, Auckland',       current_date - 5,   '1:00pm',  2, null, '00000000-0000-4000-b000-000000000001', 'Emma Test-Cleaner', 'on_account', now() - interval '5 days'),
  ('00000000-0000-4000-d000-000000000006', '00000000-0000-4000-a000-000000000008', 'completed', 'Lodge turnover',     'TEST. Its invoice was archived → "Might already be billed".',     '40 Rimu Road, Titirangi, Auckland',      current_date - 9,   '10:00am', 3, 210, '00000000-0000-4000-b000-000000000002', 'Tama Test-Cleaner', 'invoice_sent', now() - interval '9 days'),
  ('00000000-0000-4000-d000-000000000007', '00000000-0000-4000-a000-000000000001', 'assigned',  'Deep clean (April)', 'TEST. Over 90 days old → "Old records to tidy up".',               '24 Kowhai Street, Papatoetoe, Auckland', current_date - 120, '9:00am',  4, 320, null, null, 'on_account', null);

-- Invoices.
insert into public.invoices (id, client_id, job_id, status, service_address, service_description, base_price, discount, gst_included, payment_type, scheduled_clean_date, date_issued, due_date, date_paid, deleted_at) values
  -- Kauri Cafe: two overdue → "Send one statement". The second went overdue after the follow-up below was set.
  ('00000000-0000-4000-e000-000000000003', '00000000-0000-4000-a000-000000000005', null, 'sent', '3 Totara Street, Mount Eden, Auckland', 'TEST. Cafe clean.',            320.00, 0, true, 'on_account', current_date - 22, current_date - 22, current_date - 15, null, null),
  ('00000000-0000-4000-e000-000000000004', '00000000-0000-4000-a000-000000000005', null, 'sent', '3 Totara Street, Mount Eden, Auckland', 'TEST. Cafe clean.',            185.50, 0, true, 'on_account', current_date - 9,  current_date - 9,  current_date - 2,  null, null),
  -- Wiremu: overdue, and the bank has a matching $230.00 → "Possible payment found — check before chasing".
  ('00000000-0000-4000-e000-000000000005', '00000000-0000-4000-a000-000000000006', null, 'sent', '18 Matai Road, Greenlane, Auckland',    'TEST. Regular clean.',         230.00, 0, true, 'on_account', current_date - 16, current_date - 16, current_date - 9,  null, null),
  -- Lena: marked paid 20 days ago, nothing matched → "Marked paid — payment not found"; bank line below matches.
  ('00000000-0000-4000-e000-000000000006', '00000000-0000-4000-a000-000000000007', null, 'paid', '9 Nikau Close, Remuera, Auckland',      'TEST. Spring clean.',          195.00, 0, true, 'on_account', current_date - 30, current_date - 30, current_date - 23, current_date - 20, null),
  -- Rimu Lodge: the archived invoice for the lodge job, and a live one for the same address and date that covers it.
  ('00000000-0000-4000-e000-000000000007', '00000000-0000-4000-a000-000000000008', '00000000-0000-4000-d000-000000000006', 'sent', '40 Rimu Road, Titirangi, Auckland', 'TEST. Archived by mistake.', 210.00, 0, true, 'on_account', current_date - 9, current_date - 9, current_date + 5, null, now() - interval '5 days'),
  ('00000000-0000-4000-e000-000000000008', '00000000-0000-4000-a000-000000000008', null, 'sent', '40 Rimu Road, Titirangi, Auckland',     'TEST. Lodge turnover.',        210.00, 0, true, 'on_account', current_date - 9,  current_date - 8,  current_date + 5,  null, null),
  -- Harbour PM: overdue, parked until next week → "Waiting to follow up".
  ('00000000-0000-4000-e000-000000000009', '00000000-0000-4000-a000-000000000004', null, 'sent', '5 Pohutukawa Lane, Devonport, Auckland', 'TEST. Property clean.',       410.00, 0, true, 'on_account', current_date - 20, current_date - 20, current_date - 11, null, null);

-- Sarah Ngata's draft ($550) is the "Send draft invoices" task. A draft only
-- counts once its work date has passed, and with no job or clean date the
-- work date is the day it was created (the rebuild day), so give it one.
update public.invoices set scheduled_clean_date = current_date - 3 where id = '00000000-0000-4000-e000-000000000002';

update public.jobs set invoice_id = '00000000-0000-4000-e000-000000000007'
where id = '00000000-0000-4000-d000-000000000006';

-- A job's lead contractor must also be one of its workers, or the job edit
-- form refuses to save (e.g. adding JOB-0009's price from "Add the price first").
insert into public.job_workers (job_id, contractor_id, hours_allocated, pay_rate) values
  ('00000000-0000-4000-d000-000000000004', '00000000-0000-4000-b000-000000000002', 3, 32),
  ('00000000-0000-4000-d000-000000000005', '00000000-0000-4000-b000-000000000001', 2, 32),
  ('00000000-0000-4000-d000-000000000006', '00000000-0000-4000-b000-000000000002', 3, 32);

-- Bank: a $195.00 credit for Lena's invoice and a $230.00 credit for Wiremu's (unmatched), plus one unrelated.
insert into public.bank_transactions (id, unique_id, account, txn_date, tran_type, payee, memo, amount, direction) values
  ('00000000-0000-4000-9000-000000000001', 'TEST-BANK-0001', 'TEST 12-3456-7890123-00', current_date - 19, 'Direct Credit', 'L BROOKS',   'SPRING CLEAN',  195.00, 'in'),
  ('00000000-0000-4000-9000-000000000002', 'TEST-BANK-0002', 'TEST 12-3456-7890123-00', current_date - 3,  'Direct Credit', 'W HOHAIA',   'CLEANING',      230.00, 'in'),
  ('00000000-0000-4000-9000-000000000003', 'TEST-BANK-0003', 'TEST 12-3456-7890123-00', current_date - 2,  'Direct Debit',  'TEST POWER',  'POWER BILL',     88.40, 'out');

-- "Follow up later" in each state, so reappearance can be checked straight away:
--   Tui Dental  — due today → back on the list, "Follow-up due".
--   Kauri Cafe  — set 3 days ago for one invoice; another has gone overdue since → back early.
--   Harbour PM  — still waiting until next week → in "Waiting to follow up".
insert into public.accounts_followups (id, task_key, follow_up_on, note, covers, created_at) values
  ('00000000-0000-4000-f000-000000000001', 'customer:00000000-0000-4000-a000-000000000003', current_date,     'Said they would pay this week', '{"invoiceIds":["00000000-0000-4000-e000-000000000001"],"amount":207}', now() - interval '7 days'),
  ('00000000-0000-4000-f000-000000000002', 'customer:00000000-0000-4000-a000-000000000005', current_date + 4, 'Owner away until next week',    '{"invoiceIds":["00000000-0000-4000-e000-000000000003"],"amount":320}', now() - interval '3 days'),
  ('00000000-0000-4000-f000-000000000003', 'customer:00000000-0000-4000-a000-000000000004', current_date + 6, 'Waiting on the owner to approve', '{"invoiceIds":["00000000-0000-4000-e000-000000000009"],"amount":410}', now() - interval '1 day');
