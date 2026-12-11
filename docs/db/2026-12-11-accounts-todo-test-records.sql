-- SUPERSEDED (2026-12-11) — DO NOT RUN ON PRODUCTION.
--
-- This file used to create Accounts to-do test records in the production
-- database for the /portal/accounts?test=1 view. Mike decided test records
-- stay out of production: the Accounts to-do test data now lives in the
-- separate TEST database, loaded by the "Test database → rebuild" workflow
-- from docs/db/test-seed.sql (section "Accounts to-do").
--
-- How to test: docs/AI/ACCOUNTS_TODO_TEST_PLAN.md.
--
-- Nothing from the old seed was ever run in production (checked 2026-12-11:
-- no clients named 'TEST Accounts to-do%'). The old SQL is in git history
-- if it is ever needed (commit 65abf1db).

select 'Superseded — see docs/db/test-seed.sql and docs/AI/ACCOUNTS_TODO_TEST_PLAN.md' as note;
