-- Accounts to-do (PR 3 prerequisite): one live invoice per job.
-- Stops a double-click, or Mike + Carol at the same moment, creating two invoices for one job.
-- The app turns a clash into "INV-0xxx was already created for this job a moment ago — open it".
-- Safe to run more than once. Changes nothing if a job already has two live invoices.
do $$
declare dupes int;
begin
  select count(*) into dupes from (
    select job_id from public.invoices
    where deleted_at is null and job_id is not null
    group by job_id having count(*) > 1
  ) d;
  if dupes > 0 then
    raise exception 'Stopped: % job(s) already have two live invoices. Nothing was changed - tell Claude.', dupes;
  end if;
end $$;

create unique index if not exists invoices_one_live_per_job
  on public.invoices (job_id) where deleted_at is null and job_id is not null;

-- Check: should return exactly one row.
select indexname from pg_indexes
where schemaname = 'public' and indexname = 'invoices_one_live_per_job';
