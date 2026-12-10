# Accounts Action Centre — spec + plan

**Status:** APPROVED 2026-12-11 (all recommended options). Figures are from live data on 2026-12-11. Nothing is built yet. Needs Mike's approval before the build starts.
**Primary user:** Carol. **Secondary user:** Mike.
**Builds on:** #711 (invoice call contact), #712 (unbilled work), #713 (Accounts to-do email), #714 (Email it now).

---

## 1. The idea in one paragraph

There is one page, **Money → Accounts to-do** (`/portal/accounts`), and every accounts job Carol has lives there.

Every task comes from a real record: a job, an invoice or a customer. Each task says what to do, why it's on the list, and what the best next step is. Carol taps it and lands in the right workflow. The task disappears by itself once the underlying record is fixed.

The page, the Monday/Thursday email, the dashboard card and the "Email it now" button all read **one task list from one loader**. They can never disagree.

---

## 2. What exists today and what gets reused

| Existing piece | Where | Used for |
|---|---|---|
| Unbilled-job rule (`not_done` / `not_invoiced` / `invoice_draft` / `check_archived`) | `lib/unbilled-jobs.ts` | The job tasks. This stays the single rule. |
| Overdue by customer + who to call | `lib/overdue-chase.ts`, `lib/invoice-call-contact.ts`, `lib/invoice-reminder-candidates.ts` | The overdue customer tasks |
| Paid but no money found | `lib/paid-without-money.ts` + `PaidNoMoneyPanel` + `_actions-paid-check.ts` | The paid-no-money tasks and their two resolutions |
| Email builder + cron task G + Email it now | `lib/accounts-todo-email.ts`, `lib/accounts-todo-send.ts`, `alerts/_actions-accounts-todo.ts` | Refactored to take the shared task list |
| Create invoice from job | `lib/invoice-from-job.ts` (`createInvoiceFromJob`) | "Invoice this job" |
| Mark complete | `jobs/[id]/_actions.ts` `completeJob` | "Yes, it happened" |
| No charge | `jobs/[id]/_actions-no-charge.ts` | "Not chargeable" (a reason will be added) |
| Archive job | `_actions/archive.ts` `archiveJob` | Duplicate / didn't happen (a reason will be added) |
| Link invoice ↔ job | `clients/_actions-cleanup.ts` `linkInvoiceToJob` | "This invoice already covers it" |
| Bank match with allocations | `finance/reconcile/_actions.ts` `reconcileBankTransaction` | "Match this payment". It already refuses double-allocation. |
| Single-invoice reminder | `invoices/[id]` `SendReminderPanel` / `sendInvoiceReminder` | Customers with 1 overdue invoice |
| Customer statement (STM, all outstanding + Pay Now) | `clients/[id]/statement` (#697) | Customers with 2+ overdue invoices: one email, not five reminders |
| Reminder history | `invoice_reminders` table (stage, sent_at, sent_by) | Shown on the overdue task |
| Admin guard + audit | `assertAdminAction`, `audit_log` | Every action |
| Accountant read-only | middleware `FINANCE_PREFIXES`, `ACCOUNTANT_EMAILS` | Unchanged: accountants never see this page |

**Not reused, on purpose:**
- The reconcile page's `uninvoicedJobs` list. It helps match a bank credit to a job; it is not a to-do list.
- `matchCreditToInvoices`. It's the legacy "mark paid + clear" flow with no allocation, which would create *new* paid-no-money items. The centre only uses `reconcileBankTransaction`.

---

## 3. Gaps and conflicts found in the review

Each item is fixed in this plan.

1. **Creating an invoice from a job can double-bill if two people click at once.**
   - `createInvoiceFromJobCore` checks `job.invoice_id`, *then* inserts. It has no lock.
   - Fix: a DB rule, one live invoice per job (unique partial index on `invoices(job_id) where deleted_at is null`).
   - Today 0 jobs have two live invoices, so it's safe to add. Only two code paths set `job_id` (invoice-from-job and quote→job+invoice), and neither needs two.
   - The second click gets "Mike already created INV-0xxx for this job a moment ago — open it."
2. **A misleading all-clear is possible today, and it happened on 2026-12-11.**
   - Locally, the service-role variable held a publishable key. Row-level security hid every row and the loaders returned "nothing to do".
   - Also, if the cron's loader throws, no email goes out and nobody is told.
   - Fix: see §8.
3. **Draft detection only counts drafts that are linked to a job.** A custom or recurring draft never shows. Fix: draft tasks are keyed by invoice (every live non-test draft). The job's `invoice_draft` stage maps onto the same invoice task, so there's no double entry.
4. **"Record a payment" by hand is what created the paid-no-money problem.** "Mark as paid" with no bank evidence comes back later as a paid-no-money item. The centre steers to **match the bank line** instead. Plain "Mark as paid" stays available only on the invoice page.
5. **No charge and Archive job record no reason.** The audit history says *that* it happened, not *why*. Both get a reason picker (stored in the audit row).
6. **`linkInvoiceToJob` will happily link an archived invoice.** Add a guard.
7. **Money is spread over three places**: the dashboard's three separate money to-dos, Alerts (overdue list, unbilled, paid-no-money) and the email. Consolidate: see §7.
8. **Nothing stops Mike and Carol both sending the same reminder minutes apart.** The task shows recent activity ("Carol sent a reminder 4 min ago"). A reminder or send within 15 minutes asks "send another?".
9. **Deferral needs somewhere to live.** It's mutable state, so it can't go in `audit_log`. This needs one new table (§9).

---

## 4. Page layout (`/portal/accounts`)

Mobile-first. One column on a phone, the same column centred on desktop. No modals: each task opens as its own page (portal rule: full pages over modals).

```
Accounts to-do                               (updated 9:42am)
┌──────────────────────────────────────────────┐
│ 14 ready to do · 6 to check · $7,010.00 overdue │
└──────────────────────────────────────────────┘
[!] Couldn't load bank data — the list may be incomplete. (only if a loader failed)

READY TO DO
  Send draft invoices (1)
    INV-0650 · Maria Booysens · $515.00            ›
  Invoice finished jobs (5)
    JOB-0316 · B&T Ellerslie · cleaned 19 Aug · $350.00   ›
    ...
  Chase overdue payments (8 customers · $7,010.00)
    B&T Onehunga · 1 invoice · $2,005.00 · 27 days late   ›
    ...

TO CHECK
  Might already be billed (1)
    JOB-0324 · Admend · 14 Sep · $920.00            ›
  Marked paid — payment not found (5)
  (Confirm these jobs happened: none recent — all 5 are in Old records)

▸ Old records to tidy up (20)       ← collapsed: needs-checking items over 90 days old
▸ Waiting to follow up (2)          ← collapsed: deferred items with their dates
```

- Each row is one line of who/what/amount plus a chevron. The detail is on the task page (progressive disclosure).
- Empty state: "All sorted 🎉" is shown **only** when every loader succeeded and the data check passed (§8). Otherwise you get the error banner.
- Ready to do = money Carol can act on now. To check = she has to find something out first.

**Old records to tidy up** is how I've defined "historical records needing correction". It holds needs-checking items (confirm-happened, might-be-billed) dated more than 90 days ago. Live figures on 2026-12-11: 20 of the 21 job checks are older than 90 days (all 5 confirm-happened and 15 of 16 might-be-billed). Without it, April-era cleanup buries this week's work. Ready-to-do items such as JOB-0316 (Aug, $350) never go in this bucket, because they're real money.

---

## 5. Task types and their workflows

Every task page has the same shape:

```
← Accounts to-do                                  3 of 12
WHAT TO DO   Invoice this job
WHY          The clean was marked done on 19 Aug but there's no invoice.
[ Record card: customer · address · date · amount · Open job › ]
[ ███ Primary action ███ ]
Other options ▾   (alternatives, collapsed)
Recent activity:  Carol tapped Mark complete · 12 Dec
```

After a successful action you see "Sorted ✓", then **Next task ›** (the next in the same category, falling back to the next overall) and **Back to list**.

Work that needs a full existing page (editing an invoice, rescheduling) opens that page with `?from=accounts`. A thin **return bar** then sits at the top of the job or invoice page. It shows "Still to do: send this invoice" or "Sorted ✓ · Next task ›" and links back to the list.

| Task (key) | Why it's listed | Primary action | Other options |
|---|---|---|---|
| **Send draft invoice** (`invoice:<id>`) | Invoice made but never sent | Review & send → invoice page (existing Send panel), with the return bar | Open job |
| **Invoice finished job** (`job:<id>`, `not_invoiced`) | Done, no invoice | **Create invoice** → makes the draft and lands on it to review and send. If the job has no price, the first step is "Add a price". | **It's already billed** (link: shows possible matching invoices) · **No charge** (reason) |
| **Chase overdue** (`customer:<clientId>`) | Past due, by customer | 1 invoice: **Send reminder** (existing reminder, stage-aware). 2+ invoices: **Send statement** (one email, all invoices, Pay Now). | **Possible payment found → Match it** (only shown when the bank has a candidate) · **Follow up later** (date + note) · Call (tap-to-call). Reminder history is listed. |
| **Confirm job happened** (`job:<id>`, `not_done`) | Date passed, never marked done | **Yes, it happened** (Mark complete). This flows straight on to "Create invoice now?" | **It moved** → job edit page (change date) · **It didn't happen / duplicate** → Archive (reason) |
| **Might already be billed** (`job:<id>`, `check_archived`) | Its invoice was archived | Shows the job **side by side with possible matching invoices** (same customer, live, within ±21 days, same address first). Then: **This invoice covers it** (link). If that invoice is already linked to another job, the next step is "So this job is a duplicate → Archive". | **Bill it separately** (create invoice, behind a "No other invoice covers it" confirm) · **No charge** (reason) · **Archive as duplicate** (reason) |
| **Payment not found** (`invoice:<id>`, paid-no-money) | Says paid, no bank or card record | A guided check. 1) Possible bank payments (amount match, unallocated, ±45 days) → **Match it**. 2) "No card payment found" (auto-checked). 3) **Paid outside the bank…** (cash / personal account / other + note). | **Mark as unpaid** (confirm; back to owing, or draft if never sent). The flow never assumes it wasn't paid: matching and confirming come before unpaid. |

**Never automatic:** detecting a possible duplicate only *shows* candidates. Every create, link and archive is a human tap, with a confirm on create-invoice in the might-be-billed flow.

**Reasons** (stored in the audit row, shown in Recent activity):
- No charge: Family/friends · Re-clean or complaint · Test/demo · Other (note).
- Archive job: Duplicate · Cancelled · Never happened · Other (note).

---

## 6. Task generation, identity and lifecycle

**One loader:** `lib/accounts-tasks/load.ts` → `loadAccountsTasks(supabase, today)` returns `{ tasks, waiting, summary, problems }`.
- It calls the existing loaders: unbilled jobs, overdue by customer, paid-no-money, plus a new "all live drafts".
- A pure `classify.ts` turns that into tasks. It's unit-tested.

**Stable keys are entity-keyed, not type-keyed:** `job:<id>`, `invoice:<id>`, `customer:<clientId>`.
- Each entity is in at most one stage at a time; the existing classifier is already exclusive.
- So a record appears **once**. Its *type* moves as work happens:
  - `job:X` Confirm happened → (Mark complete) → Invoice finished job → (Create invoice) → becomes `invoice:Y` Send draft → (Send) → gone.
  - If it later goes overdue it reappears under `customer:Z`.
- A job's `invoice_draft` stage is emitted as `invoice:<draftId>`, so the job and its draft never both show.

**Lifecycle:**
- Tasks are recomputed on every page load and every email.
- A task disappears only when the records change. Viewing changes nothing.
- There is no "mark done" button anywhere.

**Grouping:** ready / check / old (>90 days, needs-checking types only) / waiting (deferred).

---

## 7. Email, dashboard and Alerts

**Email (Mon + Thu, plus Email it now):** the same task list.
- A big **Open Accounts to-do** button at the top.
- Summary line: ready / to check / overdue $.
- Grouped Ready to do / To check, one line per item.
- Each item links to its **task page** (`/portal/accounts/job/<id>` etc.), not the raw record.
- Old records and Waiting are one line each with a count and link, not listed. This keeps the email scannable on a phone.
- Links never perform actions. They open the portal, which requires sign-in.

**Old email links:** a task page for an entity that's already sorted says "This one's already sorted ✓", adds who and when if the audit log has it, and offers **Next task** / **Back to list**. If the entity has moved on to a different type, it shows the current task with "This has moved on: the invoice is made — it just needs sending."

**Dashboard:** one compact **Accounts to-do** card: total · ready · to check · overdue $ · Open ›. It replaces the three separate money to-dos in the staff checklist ("Bill past jobs", "Overdue invoices", "Send draft invoices"). Pay approvals and unassigned jobs stay as they are.

**Alerts:** its three money sections (Overdue invoice list + bulk reminders, Unbilled work, Marked paid — no money) are replaced by one summary card linking to Accounts to-do. The bulk-reminder panel moves into the overdue section of the centre. Alerts keeps its non-money items (tomorrow's job reminders, training, compliance). **One home for accounts.**

**Nav:** Money → **Accounts to-do** (first item in Money, admin only, *not* `finance: true`). Accountants keep their current read-only finance access and never see this page; middleware already redirects them.

---

## 8. Reliability and safeguards

| Risk | Safeguard |
|---|---|
| A loader error makes tasks vanish | Each loader is wrapped. A failure becomes a `problem` ("Couldn't load overdue invoices"), and that section shows a warning instead of an empty list. |
| A bad key or permissions makes it look "all sorted" (the 2026-12-11 case) | **Data-visibility check:** if the session can't see any invoices at all, the result is "Can't see the accounts data", never "nothing to do". The all-clear state needs every loader OK *and* this check passed. |
| The cron fails silently | On a loader failure the scheduled email still goes, with a red "Some sections couldn't load" line. If everything fails, a short "Accounts to-do couldn't be built" email goes to Mike. |
| Double invoice from a double click | Unique index (one live invoice per job) plus a friendly message (§3.1). |
| Double bank allocation | Already enforced by `reconcileBankTransaction` and the DB (one live allocation per pair, amounts re-validated). |
| Duplicate reminder emails | "Sent 4 min ago by Carol — send another?" within 15 minutes, plus recent activity on the task. |
| Duplicate scheduled emails | Existing 20-hour `accounts_todo.sent` marker (cron and manual share it). |
| Unauthorised changes | Every action calls `assertAdminAction`; links never act; the page isn't on the accountant allow-list. |
| History lost | Nothing is deleted. Archive is a soft delete, reasons go to `audit_log`, follow-ups are kept (cleared, never deleted). |
| Errors in jargon | Every action returns a plain sentence plus what to do next ("Couldn't send — check the email address on the invoice, then try again"). |

---

## 9. Follow up later

- Available on **overdue customer** tasks, and on **payment not found** (e.g. "waiting to hear from Mike").
- Fields: date (quick picks: tomorrow · Monday · 1 week, or choose a date; **max 30 days ahead**) and an optional note.
- The task moves to **Waiting to follow up** and comes back on that date by itself. Its balance, status and due date are untouched.
- **It also comes back early if the situation changes:** a new invoice goes overdue for that customer, or the amount owing goes up. (The follow-up stores the set of invoices it covered.)
- It can't be dismissed for good. After 30 days it must come back to the list, and it only leaves for real when the money is matched or the record is fixed. Waiting items are always counted in the summary, so they're never invisible.

**New table (migration, Mike runs it):**
```sql
create table public.accounts_followups (
  id uuid primary key default gen_random_uuid(),
  task_key text not null,                 -- 'customer:<id>' | 'invoice:<id>'
  follow_up_on date not null,
  note text,
  covers jsonb,                           -- invoice ids + balance at the time
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  cleared_at timestamptz,
  cleared_by uuid references auth.users(id),
  check (follow_up_on <= (created_at at time zone 'Pacific/Auckland')::date + 30)
);
create index accounts_followups_open on public.accounts_followups (task_key) where cleared_at is null;
alter table public.accounts_followups enable row level security;
create policy accounts_followups_admin on public.accounts_followups
  for all using (public.is_admin()) with check (public.is_admin());
```

**Second migration: one live invoice per job:**
```sql
create unique index invoices_one_live_per_job
  on public.invoices (job_id) where deleted_at is null and job_id is not null;
```

No other schema changes. Reasons, confirmations and "paid outside the bank" all use `audit_log`, as they do today.

---

## 10. Delivery: 4 PRs

1. **Foundations (no UI change, no migration).**
   - `lib/accounts-tasks/` (types, pure classify, load with problems + data-visibility check, invoice-keyed drafts).
   - Email, cron and Email it now switch to it. Error-state email.
   - Tests for classify, dedupe, grouping, stage moves, the all-clear guard.
2. **The centre (read + hand-offs).**
   - `/portal/accounts` list and task pages, the return bar on job/invoice pages, and the stale-link handling.
   - Nav item, dashboard card, Alerts consolidation.
   - Email links go to task pages.
3. **In-centre actions.**
   - Confirm happened, No charge + reason, Archive + reason, possible-invoice matching + link (with the archived guard), create invoice (with the unique index).
   - The paid-no-money guided check with bank-candidate matching via `reconcileBankTransaction`.
   - Reminder/statement hand-off and the 15-minute resend check.
   - **Needs migration 2 run first.**
4. **Follow up later.** Waiting section, early return, email line. **Needs migration 1 run first.**

Each PR goes through the gauntlet, the Netlify preview and your click-to-merge. Migrations are paste-ready SQL for you to run; nothing touches the production DB from me.

---

## 11. Testing (no live records, no customer emails)

- **Unit (pure):**
  - Classification and dedupe across stages.
  - Grouping (old/ready/check), deferral expiry and early return.
  - Possible-invoice and bank-candidate matching rules.
  - Email builder, stale-link resolution.
  - The all-clear guard (empty data + failed visibility check → error, not "sorted").
- **Action tests with a mocked Supabase:**
  - Reasons required; link refuses an archived invoice.
  - Unique-violation → friendly message; deferral capped at 30 days.
  - Actions refuse non-admins.
- **Smoke on the deploy preview:** the preview talks to the production database, so smoke testing is **read-only** on real records: open the page, open each task type, check links and the return bar.
- **Exercising the buttons safely (recommended):**
  - You run a seed SQL that creates a **test customer** (email `michael@sano.nz`) with `is_test = true` jobs/invoices, one per task type.
  - An admin-only `?test=1` view shows only test records, so every button can be tried end-to-end.
  - Any email goes to you, never a customer. The seed is removable with a matching cleanup SQL.
- The gauntlet on every PR (3 baseline failing suites, tsc baseline, lint 0 errors).

---

## 12. Decisions (Mike, 2026-12-11)

1. **Alerts:** replace the money sections with a link card; bulk reminders move into the centre.
2. **Old records:** a separate collapsed bucket for needs-checking items over 90 days old.
3. **Testing:** a test-records seed SQL (Mike runs it) plus an admin-only `?test=1` view.
4. **Accountants:** no access (the default; middleware already redirects them).
5. **Go:** build all 4 PRs autonomously. Stop at each merge click and before each migration.
