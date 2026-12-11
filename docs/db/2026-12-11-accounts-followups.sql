-- Accounts to-do (PR 4 prerequisite): "Follow up later".
-- One row each time Carol parks an overdue customer or a payment check until a date.
-- Rows are never deleted: replacing a date or "Bring it back now" sets cleared_at.
-- Admin-only (Mike + Carol), like bank_transactions; accountants get no access.
-- Safe to run more than once. Creates one new table; changes nothing that exists.

create table if not exists public.accounts_followups (
  id uuid primary key default gen_random_uuid(),
  task_key text not null,                 -- 'customer:<clientId>' | 'invoice:<invoiceId>'
  follow_up_on date not null,             -- back on the list this day
  note text,
  covers jsonb,                           -- { invoiceIds: [...], amount } when it was set
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  cleared_at timestamptz,
  cleared_by uuid references auth.users(id),
  constraint accounts_followups_key_format check (task_key ~ '^(customer|invoice):.+'),
  constraint accounts_followups_max_30_days check (follow_up_on <= (created_at at time zone 'Pacific/Auckland')::date + 30)
);

create index if not exists accounts_followups_open
  on public.accounts_followups (task_key) where cleared_at is null;

alter table public.accounts_followups enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'accounts_followups' and policyname = 'accounts_followups_admin'
  ) then
    create policy accounts_followups_admin on public.accounts_followups
      for all using (public.is_admin()) with check (public.is_admin());
  end if;
end $$;

revoke all on public.accounts_followups from anon;

-- Check: should return one row with rls = true and policies = 1.
select c.relname as table_name, c.relrowsecurity as rls,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = 'accounts_followups') as policies
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname = 'accounts_followups';
