-- Sano AI — usage log.
--
-- One row per AI request (voice-to-text or wording helper). Holds who,
-- which feature, the model, sizes and an ESTIMATED cost. It never holds
-- the text that was dictated or rewritten, and never holds audio.
--
-- The rate limit and the monthly budget stop are measured from this
-- table. Until it exists, every AI request is refused (the portal itself
-- is unaffected), so run this BEFORE switching AI on in
-- Settings -> AI assistant.
--
-- Additive and safe to re-run. Creates one new table; touches nothing
-- existing. Rows are written by the server only (service role); admins
-- can read them; nobody else can see or change them.

create table if not exists public.ai_usage (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  user_id       uuid references auth.users(id) on delete set null,
  actor_role    text not null,
  provider      text not null,
  feature       text not null,
  action        text not null,
  purpose       text,
  model         text not null,
  input_tokens  integer,
  output_tokens integer,
  audio_seconds numeric(8,2),
  cost_usd      numeric(12,6) not null default 0,
  ok            boolean not null,
  error_code    text,
  duration_ms   integer
);

create index if not exists ai_usage_created_at_idx on public.ai_usage (created_at desc);
create index if not exists ai_usage_user_created_idx on public.ai_usage (user_id, created_at desc);

alter table public.ai_usage enable row level security;

drop policy if exists "ai_usage admin read" on public.ai_usage;
create policy "ai_usage admin read"
  on public.ai_usage
  for select
  to authenticated
  using (public.is_admin());

-- No insert/update/delete policy on purpose: only the service role writes.
revoke all on public.ai_usage from anon;
