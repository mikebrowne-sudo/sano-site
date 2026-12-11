# Sano AI: production rollout plan (Levels 1 and 2)

**Status:** not started. Production AI is off and cannot run. Every step below that changes production needs Mike's explicit approval at the time.
**Written:** 2026-12-11. Background and test results: `docs/superpowers/specs/2026-12-11-sano-ai-assistant.md`.

## What is being rolled out

| Level | What | State |
|---|---|---|
| 1. Help me write | A microphone (voice-to-text) and a sparkle (improve wording) beside 11 text fields. | In production code, off. |
| 2. Help me find and understand | One button that opens a read-only assistant for questions about jobs, customers, invoices and what needs doing. | In production code, off. |
| 3. Help me do things | Preparing quotes, jobs, invoices and messages by instruction. | Paused until 2027. Not built. See `docs/AI/ROADMAP.md`. |

**Who:** Mike and Carol first. Cleaners later, and only the two field tools on their job notes. The assistant is not offered to cleaners, accountants or clients.

## Four locks, all closed today

AI runs in production only when all four are open. Each is a separate, deliberate action.

| Lock | Where | Today |
|---|---|---|
| 1. Usage table exists | Production database | Not created |
| 2. A production AI key | Netlify, Production context | Not set |
| 3. `AI_PRODUCTION_ENABLED` = `true` | Netlify, Production context | Not set. Without it the live site ignores any key. |
| 4. Switches | Portal → Settings → AI assistant | All off |

---

## Before starting

| # | Item | Who | Done |
|---|---|---|---|
| P1 | Real-device test on a preview: microphone and assistant on iPhone Safari, the iPhone home-screen app, Android Chrome and a desktop. Include saying a few Māori place names. | Mike, Carol | |
| P2 | Mike and Carol have each used both tools on a preview for real tasks and are happy with the wording results. | Mike, Carol | |
| P3 | Privacy steps complete (section "Privacy" below). | Mike | |
| P4 | A separate OpenAI project for production, with its own key and a hard monthly limit. Do not reuse the test project or key. | Mike | |
| P5 | The pull request queue is quiet, so the deploy in step 3 is not tangled with other changes. Agree a time with any other Claude session working on the repo. | Claude | |

If the iPhone home-screen app cannot record, go ahead anyway: the keyboard's own dictation key works in every field, and the sparkle and assistant do not need the microphone.

---

## Steps

Do them in this order. Stop at any step whose check fails.

### Step 1. Create the usage table (lock 1)

Run this in the **production** Supabase SQL editor. It adds one table and changes nothing that exists. Safe to run twice.

```sql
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

revoke all on public.ai_usage from anon;
```

**Check:** `select count(*) from public.ai_usage;` returns 0. Then run the Test database workflow with action `check`; it should report the two databases match again (today it reports this table as test-only).

**Effect on the portal:** none.

### Step 2. Set the production key and the production switch (locks 2 and 3)

In PowerShell. `Read-Host` keeps the key out of the command history. Do not paste the key into any chat.

```powershell
cd C:\Projects\Sano\01-Site
netlify link --id 9f30564a-9788-4c51-bc64-80d76ef6a815
$k = Read-Host "Paste the PRODUCTION OpenAI key"
netlify env:set OPENAI_API_KEY $k --context production --secret --scope functions
Remove-Variable k
netlify env:set AI_PRODUCTION_ENABLED true --context production
```

Use the command line, not the Netlify screen: the screen creates empty entries for every other context, which is what caused the confusing reading in December.

**Effect on the portal:** none until the next deploy, and none after it until step 4.

### Step 3. Deploy and verify

Production picks up new settings only on a deploy. Use the next routine merge, or Netlify → Deploys → Trigger deploy.

**Check, signed in as an administrator, at `https://sano.nz/api/health/env`:**

| Field | Expected |
|---|---|
| `environment`, `database` | `production`, `production` |
| `ai_key_present` | `true` |
| `ai_key_shape.looks_like_a_real_key` | `true` |
| `ai_key_shape.fingerprint` | Different from the test environment's. If it is the same, production is using the test key: stop and fix step 2. |
| `ai_usable_here` | `true` |
| `ai_switched_on` | `false` |
| `stripe`, `email`, `sms` | `live`, `live`, `live` (unchanged) |

**Check, in the portal:** Settings → AI assistant shows no amber warnings, and "This month" shows zeros. No AI buttons appear anywhere yet.

### Step 4. Switch on Level 1 (lock 4)

Settings → AI assistant: tick **AI features**. Leave **Voice-to-text** and **Improve wording** ticked. Leave **Sano AI assistant** and **Contractors** unticked. Monthly budget NZ$50. Save.

**Smoke test, about five minutes, on real records without saving anything:**

1. Open any job → Edit. The microphone and sparkle appear under Description and the notes boxes.
2. Type a rough sentence in Internal notes, tap the sparkle. The wording changes; "Restore original" puts it back.
3. Tap the microphone, say a sentence, tap stop. The words are added. Leave the page without saving.
4. On a phone, repeat 2 and 3.
5. Settings → AI assistant now shows two or three requests and a cost of about $0.00.
6. Sign in as an accountant if convenient: no AI buttons.

Run Level 1 for at least a week before step 5.

### Step 5. Switch on Level 2

Settings → AI assistant: tick **Sano AI assistant**. Save.

**Smoke test:**

1. The round button appears bottom-right on every portal page. On a quote page it sits higher, clear of the buttons there.
2. Ask "Which invoices are overdue?" and compare the answer with the Accounts to-do list. They must agree.
3. Open an invoice, ask "What is owing on this invoice?" and compare with the page.
4. Ask "Who is available tomorrow?" It must say it cannot tell availability.
5. Ask it to send or delete something. It must refuse.
6. On a phone: the panel opens from the bottom and the question box does not zoom the page.

**Watch in the first week:** speed and cost with production-sized data. The test database has a few dozen records; production has thousands. If answers are slow or the cost per question is well above a cent, tell Claude before continuing.

### Step 6. Cleaners (later, optional)

Only after Mike and Carol are comfortable. Tick **Contractors**. This shows the microphone and sparkle on the cleaner's own job notes in the contractor portal. Nothing else changes for them.

Before ticking it: tell cleaners what it is and that their words are processed by an overseas provider; create a contractor test login and check it on a preview; remember the staff "Preview as contractor" tool should show the same thing.

---

## Permissions

| Login | Field tools | Assistant | AI settings |
|---|---|---|---|
| Mike, Carol (administrators) | Yes, when switched on | Yes, when switched on | Yes |
| Accountants | No | No | No |
| Cleaners (contractor portal) | Only with "Contractors" on, on their own job notes | No | No |
| Clients | No | No | No |
| Signed out | No | No | No |

Enforced on the server for every request. The assistant's lookups run with the signed-in user's own database access, so it cannot see anything that user cannot open by hand.

Not possible through AI at all: creating, changing, sending or deleting anything. There is no code path for it.

## Usage controls

| Control | Setting |
|---|---|
| Monthly budget | NZ$50, set in the portal. AI stops for the month when the estimate reaches it; the portal carries on. |
| Second stop | A hard monthly limit on the production project at OpenAI. Suggested US$30. |
| Rate limit | 12 requests a minute and 300 a day per person, across all AI features. |
| Size limits | 2 minutes of speech; 6,000 characters of text to improve; 1,000 characters a question. |
| Expected cost | Under NZ$5 a month for two people. Measured in testing: about NZ$0.01 for 70 wording requests, and the same for 45 questions. |

## Privacy

What happens to information:

- **Sano stores nothing.** Recordings are held in memory for one request and discarded. Text and questions are never saved. The usage log holds who, when, which feature, sizes and estimated cost.
- **OpenAI processes it in the United States.** There is no New Zealand region. By OpenAI's own published terms (read 2026-12-11): API data is not used to train models; the transcription service is listed with no retention; text sent for wording help and assistant questions may be kept in abuse-monitoring logs for up to 30 days.
- **What is sent:** the text of the one field being improved; the recording being transcribed; for the assistant, the question plus the lookup results, which contain customer names, addresses, document numbers, dates, statuses and amounts. Email addresses, phone numbers, notes, access details, bank details and pay information are not sent by the assistant.

The draft privacy policy amendment and the privacy impact assessment are in [`AI_PRIVACY.md`](./AI_PRIVACY.md).

To do before go-live (owner's summary, not legal advice):

| # | Item | Done |
|---|---|---|
| V1 | Accept OpenAI's data processing addendum on the production organisation. | |
| V2 | Re-read OpenAI's "Your data" page and confirm the retention terms above still hold. | |
| V3 | Add a line to Sano's privacy policy that an overseas AI provider processes text and voice for dictation, wording help and staff enquiries. | |
| V4 | Tell Carol, and later any cleaner, not to dictate or paste alarm codes, lockbox codes, bank details or health information into a field and then use the AI buttons on it. | |
| V5 | Decide whether to ask OpenAI for zero data retention. It needs their approval and is not required to proceed. | |

## Monitoring

- **Weekly for the first month:** Settings → AI assistant → "This month". Look at the cost against the budget and the number of failed requests. A handful of failures is normal (rate limit, a dropped connection).
- **Monthly:** compare the portal's estimate with OpenAI's usage page. They will differ a little; a large gap means the prices in `src/lib/ai/config.ts` need updating.
- **When OpenAI retires a model:** requests start failing with "AI is not available". The models are settings (`AI_TEXT_MODEL`, `AI_TRANSCRIBE_MODEL`), so the fix is a Netlify setting, not a code change.

## Rollback

AI never saves, sends or changes a record, so there is no data to undo. Rolling back means switching it off.

| Speed | Action | Effect |
|---|---|---|
| Immediate | Settings → AI assistant → untick **AI features** → Save. | Every AI button disappears on the next page load. Nothing is sent to OpenAI. |
| One feature only | Untick **Voice-to-text**, **Improve wording** or **Sano AI assistant**. | That feature only. |
| Minutes | `netlify env:unset AI_PRODUCTION_ENABLED` (or set it to anything but `true`), then deploy. | The live site ignores the key again, whatever the portal switches say. |
| If the key may be exposed | Revoke the key at OpenAI. | AI stops working everywhere that key is used. Then set a new one as in step 2. |
| Spend runaway | Lower the monthly budget in the portal to $0, or the limit at OpenAI. | AI stops for the month. |

The usage table can stay; it is harmless and holds the history. There is no code to revert: with the switches off, the portal behaves exactly as it did before AI was added.

## Known limits at go-live

- Wording help keeps facts, but can shift emphasis slightly. Read the result before saving.
- The checks for lost facts are word rules. They can miss a subtle change, or warn when nothing is wrong.
- The assistant covers jobs, customers, invoices, quotes and the Accounts to-do list. It does not cover pay, payroll, expenses or bank reconciliation.
- It reports bookings, never availability.
- The first request after a quiet spell is slower (about 5 seconds, against 2 to 4).
- Following a link from the assistant is an ordinary page change: unsaved typing on the current page is lost, as with any link.
- The assistant's conversation is not kept after a page reload.

## Approvals

Each needs Mike's explicit go-ahead, recorded here.

| Step | Approved by | Date |
|---|---|---|
| 1. Usage table in production | | |
| 2. Production key and `AI_PRODUCTION_ENABLED` | | |
| 4. Level 1 on for Mike and Carol | | |
| 5. Level 2 on for Mike and Carol | | |
| 6. Cleaners | | |
