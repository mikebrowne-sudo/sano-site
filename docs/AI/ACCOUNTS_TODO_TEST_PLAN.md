# Accounts to-do — test plan (test environment)

Run this on a **deploy preview that shows the yellow TEST ENVIRONMENT banner** (see `docs/AI/TEST_ENVIRONMENT.md`). Never on sano.nz. Sign in with the test login for `carol@sano.nz` (or `michael@sano.nz`).

**Reset the data first:** GitHub → Actions → Test database → Run workflow → `rebuild`. The Accounts to-do records come from `docs/db/test-seed.sql` (section "Accounts to-do"), dated relative to the day of the rebuild. Re-run `rebuild` to start again.

## What the seed gives you

The list shows each customer by its client name, so two appear under a person: **Tui Dental = James Tane**, **Harbour Property Management = Aroha Pene**.

| Customer / record | Task it should create | Use it to test |
|---|---|---|
| Harbour Property Management · Airbnb turnover ($240) | Ready → Invoice finished jobs | Create the invoice; double-tap guard |
| Sarah Ngatai · Oven and windows (no price) | Ready → Invoice finished jobs | "Add the price first" |
| Sarah Ngata · draft invoice ($550) | Ready → Send draft invoices | Review and send |
| Tui Dental, listed as James Tane ($207, 20 days late) | Ready → Chase overdue | Follow-up **due today** → shows "Follow-up due" |
| Kauri Cafe ($320 + $185.50) | Ready → Chase overdue | One statement; follow-up **back early** (new invoice overdue) |
| Wiremu Hohaia ($230, 9 days late) | Ready → Chase overdue | "Possible payment found" → match the $230.00 bank line |
| Harbour Property Management, listed as Aroha Pene ($410) | Waiting to follow up | Parked until next week; Bring it back now |
| Wiremu Hohaia · Regular clean (4 days ago) | To check → Confirm these jobs happened | "Yes, it happened" |
| Rimu Lodge · Lodge turnover ($210) | To check → Might already be billed | Pick the covering invoice |
| Lena Brooks · paid ($195), no money | To check → Marked paid, payment not found | Match the $195.00 bank line |
| Sarah Ngata · Deep clean (120 days ago) | Old records to tidy up | Old bucket stays out of the way |

## Checklist

1. **Dashboard counts** — `/portal`: the Accounts to-do card's Ready / To check / Overdue match the list; "1 waiting to follow up" shows.
2. **Manual email** — Accounts to-do → bottom → Email it now. It arrives in the test inbox (`SANO_TEST_INBOX`), not to Carol or customers. Check: summary line, sections, Waiting line, Kauri Cafe says "Back early", Tui Dental says "Follow-up due".
3. **Task links from the email** — tap three items in the email (a job, an invoice, a customer). Each opens its task page, not a raw record.
4. **Scheduled email** — only on a NZ Monday or Thursday (the daily cron). Trigger the preview's `/api/cron/daily-notifications` once with the preview's `CRON_SECRET`; a second run the same day must say "already sent today".
5. **Guided resolution, no hunting** — for each row in the table above, do the task from its task page only. Note any time you had to leave the page or guess what to tap.
6. **Automatic removal** — after each action the page says "This one's sorted" and offers Next task; the item is gone from the list and the dashboard count drops.
7. **Duplicate billing** — on the Airbnb turnover job tap Create the invoice twice quickly (or on two phones): one invoice only, the second tap says it was already created. On Rimu Lodge, linking the covering invoice must not create a new one.
8. **Payment reconciliation** — Lena Brooks: Step 1 shows the $195.00 bank line → match it → the task disappears and the bank line is no longer offered. Wiremu: match the $230.00 line from the chase page → his customer task disappears.
9. **Follow-up dates** — on Tui Dental (or any overdue customer) tap Follow up later → Tomorrow → it moves to Waiting; Bring it back now returns it. Kauri Cafe is already back early; Harbour PM is waiting. Reminders to several at once must not include Harbour PM.
10. **Resend guard** — send Kauri Cafe's statement, then again: the second asks "sent X minutes ago — send another?".
11. **Mobile** — do items 5–9 on a phone: rows easy to tap, buttons full width, nothing needs zooming or sideways scrolling, date picker works.

Record anything confusing in plain words ("I didn't know what X meant") — wording problems matter as much as bugs.
