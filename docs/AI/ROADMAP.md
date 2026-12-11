# Sano - Roadmap

> Sequencing of upcoming phases. Not a commitment - a working ordering. The detailed per-phase content lives in [`docs/PORTAL.md`](../PORTAL.md). The immediate queue lives in [`docs/AI/NEXT.md`](./NEXT.md).

## Near-term (next 1-3 phases)
Rest of 2026. Decided by Mike on 2026-12-11: make Sano AI Levels 1 and 2 solid and ready for Mike and Carol; do not start Level 3.
- **Sano AI: production rollout of Levels 1 and 2.** Plan and checklist: [`AI_ROLLOUT_PLAN.md`](./AI_ROLLOUT_PLAN.md). Each production step needs Mike's approval. Starts with real-device testing and the privacy steps.
- **Sano AI: refinement from real use.** Voice-to-text reliability on phones (the iPhone home-screen app is the unknown); wording results by field; the remaining text fields; the assistant on production-sized data.
- **Portal bug workstream.** [`BUGFIX_WORKSTREAM.md`](./BUGFIX_WORKSTREAM.md). Done: internal notes, custom hours, payment text amounts, stale tests. Open: the first-day flood if customer texts are switched on; "times per week" and support-line chips that are never saved; staff checks on `updateJob` and `assignJob`; a "booked that day" note when assigning. Duplicate-invoice and repeat-send safeguards belong to the Accounts action centre.

## Mid-term (the quarter ahead, rough)
- **Sano AI Level 3: "help me do things" (2027, not started).** Paused by Mike on 2026-12-11 until he and Carol have used Levels 1 and 2 day to day. What they find should shape this, so treat everything below as a starting position.
  - **What it would be:** say or type a request and the assistant prepares a quote, a job, an assignment, an invoice or a customer message, then takes the user to the existing form or review step, filled in. The existing forms and business rules do the work. It never saves or sends on its own.
  - **Order, lowest risk first:** (1) drafting a customer email or text into the existing send panel; (2) opening the new-quote form filled in for an existing customer; (3) creating a job from an accepted quote through the existing wizard; (4) preparing an invoice for a completed job; (5) rescheduling and assigning.
  - **Must be in place before any of it is built:**
    - the one-live-invoice-per-job database rule and the repeat-send check (Accounts action centre);
    - a way to open the new-quote form pre-filled (it only supports the calculator hand-off today);
    - small shared functions behind `updateJob`, `assignJob` and quote saving that check permission themselves and return a result, where today they redirect or rely on the page;
    - a confirmation step that shows who, what, how much and when, is tied to the exact data shown, and is re-checked on the server when confirmed;
    - a one-time key on every action so a retry cannot run twice;
    - a record of each AI-assisted action in the audit log: who, what, which record, the approval and the outcome.
  - **Decisions to make first:** whether to hold real start and end times and cleaner availability (without them the assistant can move and assign jobs but cannot check for clashes); whether conversations should be kept, and for how long; whether cleaners get any of it.
  - **Never, whatever is asked:** deleting records, changing permissions, bank details, refunds, pay rates, pricing rules, security settings, or skipping a payment requirement.
  - **How it ships:** every action off by default, switched on one at a time, tested end to end in the test environment first. No real customer messages or financial records in testing.

## Longer-term (someday/maybe - capture only)
- _(empty)_

## How to use this doc
- One bullet per phase. A phase is roughly a week-or-more of focused work, ending with a Netlify-verified deploy.
- Phases that get scoped + actively worked on graduate to [`NEXT.md`](./NEXT.md).
- Phases that ship and get verified live drop off this doc and become a section in [`docs/PORTAL.md`](../PORTAL.md).
- Order is intent, not commitment. Reorder freely as priorities shift.
