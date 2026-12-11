# Bug-fix and safeguards workstream

Found during the Sano AI audit (2026-12-11). Each item is its own small PR. Nothing here is bundled with AI work. Line references were taken at `main` = #717.

**Progress at 2026-12-11:** items 1, 2, 3 and 6 are fixed and merged (#732, #733, #734; #737 for the tests). Items 4 and 5 sit with the Accounts action centre. Item 7 is not started.

Order is by risk to money and customers, then effort.

| # | Item | Status | Size | Needs DB change |
|---|---|---|---|---|
| 1 | Internal notes emailed to contractors | Confirmed | Small | No |
| 2 | Custom hours lost on quote edit | Confirmed, worse than first thought | Small | No |
| 3 | SMS payment reminder amount wrong | Confirmed (not yet known if SMS is switched on) | Small | No |
| 4 | Duplicate invoice emails | Confirmed | Medium | No |
| 5 | Duplicate job invoicing | Planned in the Accounts action centre (PR 3) | Medium | Yes |
| 6 | Three failing test suites, two type errors | Tests are stale; code is right | Small | No |
| 7 | Scheduling conflicts and availability | Nothing exists today | Medium, then large | Not for the first step |

## 1. Internal notes emailed to contractors

- **What happens:** the "Internal notes" box in the Assign job panel is pre-filled from the job's staff-only notes and emailed to the contractor as "Notes" when you press Assign + Notify (`jobs/[id]/_actions.ts` ~401/413 → `contractor-email-template.ts` ~74). Quote notes are copied into the same column when a quote becomes a job, and those can contain prices.
- **Everywhere else** the column is staff-only: the job form says "Staff-only notes", the contractor portal never shows it.
- **Fix:** stop passing the notes to the email; relabel the box "Internal notes (staff only, not sent to the contractor)"; point contractor-facing text at Access instructions, which is emailed and shown in the contractor portal.
- **Consequence:** anything typed there for the contractor stops arriving. If a separate "instructions for the cleaner" field is wanted, that is a new column, not a reuse of `contractor_notes` (contractors overwrite that one).

## 2. Custom hours lost on quote edit

- **What happens:** `updateQuote` has no `override_hours` and never recalculates `allowed_hours`. Also, the quote page does not load either column, so the Custom hours box is always blank on edit and the job wizard always starts from the engine's estimate.
- **Effect:** custom hours never reach the job through the wizard. Hours allocated to cleaners, contractor pay and margins are then based on the wrong figure.
- **Fix:** load both columns on the quote page; send `override_hours` from the edit form; save it and set `allowed_hours = override_hours ?? estimated_hours` in `updateQuote`, as `createQuote` already does. Add a case to `update-quote-accepted-guard.test.ts`.
- **Also found:** "Times per week" and the support-line chips on the quote builder are never saved. The support-line chips do nothing at all. Decide: remove, or add columns.

## 3. SMS payment reminder amount

- **What happens:** the daily job works out `base + items − discount`. It leaves off GST on GST-exclusive invoices, ignores part payments, and does not skip invoices with a direct debit in progress. The email reminder does all three correctly.
- **Fix:** use `loadReminderCandidates()` (the email path's list) for the amount and for who to skip.
- **Related:** the text sent with a re-sent invoice shows the full total, not the balance.
- **Before switching customer SMS on:** the day it is enabled, every invoice more than 3 days overdue would get a text at once, because skipped attempts are not counted. Fix this first.
- **To check in production (read-only):** whether customer SMS is on now.

## 4. Duplicate invoice emails

- **What happens:** invoice send, single reminder, bulk reminders and statements have no repeat-send check. Each repeat also re-sends the text, and a duplicate reminder pushes the next one to a firmer stage. Only the browser button stops a double click; two tabs, two people or a retry all send again. Quotes have a 5-second check that only catches some cases.
- **Fix:** a shared "sent in the last 15 minutes?" check reading the existing send history. If yes, the action returns "Sent 4 min ago by Carol. Send another?" and only sends when confirmed. Deliberate resends stay one click away.
- **Overlap:** this is in the Accounts action centre spec (PR 3). Build it once, there.
- **Limit:** two requests in the same second can still both send. Closing that needs a small table; not worth it yet.

## 5. Duplicate job invoicing

- **Planned:** unique index `invoices_one_live_per_job` on `invoices(job_id)` for live invoices (Accounts action centre, PR 3, migration 2).
- **Safe for:** monthly and consolidated invoices, recurring invoices, custom invoices, quote conversions and re-billing after an archive. None of them set `job_id` on the invoice.
- **Correction to that spec:** quote → job + invoice does not set `invoices.job_id`, so the index does not cover it.
- **Still open after the index:**
  - Invoice-from-job links the job without checking the job is still unbilled, so a race with a monthly invoice can bill a job twice. Add the same "only if not already invoiced" condition the monthly path uses.
  - Double-submitting "Create job + invoice" on a quote.
  - Recurring fixed-price invoices: check-then-insert, no index.
  - Restoring an archived invoice, or linking an invoice to a job, will show a raw database error once the index exists. Catch it and say what happened.
  - A test invoice on a real job would block the real invoice.
- **Before creating the index:** check production for existing duplicates (read-only).

## 6. Failing tests and type errors

All five are stale tests, not bugs.

- `Header.test.tsx`: the menu now closes after a 200 ms delay; the test checks immediately. Use fake timers.
- `services.test.ts`: expects every hero image to be an Unsplash address; five are now local files.
- `submit-application.test.ts`: the route now saves to the database; the test needs a mocked database client, and one test checks a log line that no longer exists.
- `bank-reconcile-payment-records.test.ts`: import `BankTxn` from `@/lib/asb-import`.
- `job-item-pay-guards.test.ts:218`: loosen one parameter type.

Fixing these makes the baseline zero failures, so any new failure is unmistakable.

## 7. Scheduling conflicts and availability

- **Today:** job times are free text ("9am", "6pm–10pm"), read by two different parsers that disagree. No availability data, no leave, no conflict check.
- **Step 1, no database change:** one shared time parser, and a non-blocking note when assigning: "Emma already has 2 jobs that day: 9:00am Office clean (2h), time not set Airbnb turnover." It reports known bookings only. It never says someone is available.
- **Step 2, if wanted:** real start and end times on jobs, plus availability and leave for each cleaner. This is the only route to "who is free on Wednesday", and it is a project of its own.

## Other things noticed

- `updateJob` and `assignJob` have no staff check of their own.
- Several payroll actions write audit rows that probably fail silently.
- Creating a job from a quote with a cleaner chosen does not notify them and may not add them to the job's roster. Not confirmed.
- `sage-400` is used about 500 times but is not a defined colour.
