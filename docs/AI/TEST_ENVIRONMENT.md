# Sano test environment

Netlify deploy previews can run as a **test environment**: a separate, free Supabase project holding fictional data, with real emails, texts and payments switched off. Production is not changed by any of this.

## How it works

| Concern | What happens in a test environment |
|---|---|
| Switch | `NEXT_PUBLIC_SANO_ENV=test`, set in Netlify for the **Deploy Previews** context only. Production never sets it. |
| Database | The preview uses the test project (`sfwxsnfvryuaxkczcikw`). If a test environment is ever pointed at the production database, or the live site at the test database, every page fails with a clear error (`src/lib/test-env.ts`). |
| Email | No email reaches its real recipient (`src/lib/resend-client.ts`). With `SANO_TEST_INBOX` set, each email is delivered to that one inbox with the intended recipients shown in the subject. Without it, nothing is sent and the portal carries on as if it had. |
| Text messages | Never sent. The portal records them as sent with a made-up id (`src/lib/notifications/twilio.ts`). |
| Payments | A live Stripe key is refused outright (`src/lib/stripe.ts`). Use a Stripe test-mode key; only Stripe's test cards work. |
| Links, PDFs, auth redirects | Built with the preview's own address, never sano.nz (`netlify.toml`). |
| Analytics | Not counted. |
| Banner | A yellow strip on every page: "TEST ENVIRONMENT · fictional data · emails, texts and payments here are not real". |
| Scheduled jobs | Netlify only runs these on the live site. |

## Keeping the test database aligned with production

GitHub → Actions → **Test database** (`.github/workflows/test-db.yml`).

- **rebuild** (run by hand): wipes the test database and rebuilds it from production's structure, then loads the fictional data in `docs/db/test-seed.sql`. It copies configuration tables (pricing, settings, message templates, training modules) and **no** customer, contractor, job or financial rows. Production is only read.
- **check** (automatic, Monday and Thursday): compares the two structures and fails with a list if they differ. It also gives the free project some activity.

After running any production SQL file from `docs/db/`, run **rebuild** (or run the same SQL in the test project) so the two stay in step. Test logins survive a rebuild; test records do not.

The workflow refuses to run if the destination is the production project, or if it holds 50 or more invoices.

## One-off setup

1. **Supabase**: create a new organisation on the Free plan, then a project in it (name `sano-test`, region Sydney). Save the database password.
2. **Test logins**: in the test project, Authentication → Users → Add user (tick auto-confirm): `michael@sano.nz` and `carol@sano.nz`, with passwords that are different from the real ones. The portal decides who is staff by email address, so the test logins use the same addresses. Optional: `cleaner.test@example.com` for the contractor portal.
3. **GitHub**: repository → Settings → Secrets and variables → Actions → new secret `TEST_SUPABASE_DB_URL` = the test project's **Session pooler** connection string (Connect → Session pooler, port 5432), with the password filled in.
4. **GitHub**: Actions → Test database → Run workflow → `rebuild`.
5. **Netlify**: Site configuration → Environment variables. For each variable below choose "Different value for each deploy context" and set the **Deploy Previews** value only. Leave Production as it is.

| Variable | Deploy Previews value |
|---|---|
| `NEXT_PUBLIC_SANO_ENV` | `test` |
| `NEXT_PUBLIC_SUPABASE_URL` | test project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | test project anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | test project service role key |
| `STRIPE_SECRET_KEY` | a Stripe **test-mode** key (`sk_test_…`) |
| `STRIPE_WEBHOOK_SECRET` | `unused` |
| `CRON_SECRET` | any new random value |
| `SANO_TEST_INBOX` | optional: the inbox that should receive test emails |
| `OPENAI_API_KEY` | optional: a separate key for testing AI features |
| `NEXT_PUBLIC_GA_ID`, `PORTAL_MFA_REQUIRED` | empty |

`RESEND_API_KEY` and the `TWILIO_*` variables can stay as they are: the code will not use them to reach real people in a test environment.

6. Open any pull request's preview. The yellow banner should be showing, and signing in uses the test passwords.

## Limits to know about

- Free Supabase projects are paused after a period of inactivity and need a click in the dashboard to wake. The twice-weekly check is intended to prevent that; whether it is enough has not been confirmed.
- Supabase project settings (auth settings, redirect allow-list) are not copied. Password-reset links in the test environment need the preview address added under Authentication → URL configuration if that flow is being tested.
- Files in storage are not copied. Buckets and their access rules are.
- A preview built before the Netlify variables were set keeps its old settings until it is rebuilt.

## Checking an environment

Signed in as an administrator, open `/api/health/env` on the live site or on a preview. It reports the environment, which database, Stripe mode, what happens to emails and texts, whether an AI key is visible, whether AI is usable and switched on, and any preview-only setting that is visible to that site. It is not available to anyone else. `/api/health` is the public uptime check and says nothing about configuration.

A setting saved for Deploy Previews only can still be visible to the live site's code (found with `OPENAI_API_KEY` on 2026-12-11). Do not rely on Netlify's contexts alone to keep a test credential out of production: anything that must never be used live needs a check in the code, as email, texts, Stripe and AI have.
