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
