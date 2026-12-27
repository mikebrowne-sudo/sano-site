-- Sano Sunday lead burst 2026-12-27 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 12 | A: 6 | B: 6
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 6 (50%) | Education: 2 (17%) | Hospitality: 4 (33%) | Clinic/Other: 0 (0%)
-- Batch 1 (16:05-17:40 NZT firing, 4 parallel report-only research forks + independent verification
--   of every email/MX/source by the coordinator before insertion): Offices via marketing/creative/IT
--   agencies (Newmarket/Parnell/Albany/Takapuna/Kingsland/Mt Eden) and via law/accounting firms
--   (Howick/St Heliers/Titirangi/Henderson/New Lynn); Education via ECE/flight-training
--   (Manurewa/Papakura/Flat Bush/Botany/Manukau/Papatoetoe/Otara/Mangere/Takanini/Drury/Ardmore);
--   Hospitality via restaurants/bars/function venues (New Lynn/Titirangi/Waimauku/Kumeu fringe).
--   Offices and Hospitality came in over-target this batch (A-grade was unusually thin for
--   Hospitality - 5 Hospitality candidates found, all B); next batches should favour Education
--   A-grade specifically to correct the mix. Dropped 1 candidate (The Hunting Lodge, Waimauku) as an
--   exact duplicate (same company + email) already seeded in docs/db/2026-07-06-sales-leads-seed-5.sql
--   - the research fork's dedup grep missed it, caught here by the coordinator's independent re-check.
--   Every email below was independently re-verified by the coordinator directly against the
--   business's own site (including decoding two Cloudflare-obfuscated data-cfemail addresses) and
--   every domain re-checked for MX records via dns.google, on top of the research forks' own checks.
-- Sectors/suburbs covered this file: Offices - marketing agencies (Takapuna), design agencies
--   (Newmarket), IT/MSP (Albany), law firms (Howick, St Heliers), accountants (Titirangi, small/4-
--   staff - flagged for human review as below the usual 5-staff floor but a genuine own-premises fit).
--   Education - ECE (Papakura), flight training (Ardmore). Hospitality - bar/restaurant (New Lynn x2),
--   restaurant (Titirangi), winery/function venue (Waimauku).
-- Dry this batch (don't re-try): independent ECE/PTE/driving schools across South Auckland (strong
--   candidate pool exists but almost none publish an email on an openable page - worth a follow-up
--   phone-based pass); independent property management and insurance brokers East/West Auckland
--   (dominated by franchise brands already excluded); Henderson/Kumeu/Manukau/Howick hospitality
--   (domains unreachable or sites down); Parnell/Kingsland/Mt Eden creative agencies (mostly
--   duplicates, acquired, oversized, or no published contact+email).
-- Cross-file dedup: checked against docs/db/*sales-leads*.sql, docs/db/leads-sunday-*.sql (main),
--   and the 5 unmerged prior Sunday branches (claude/sunday-leads-2026-11-22 through -12-20),
--   ~964 companies / ~1041 emails already logged. Prior runs heavily mined dental/physio/vet/
--   optometry/chiro/osteo clinics, accountants, law firms, insurance/mortgage brokers, architects/
--   engineers, recruitment, ECE, gyms/studios and showrooms across most Auckland suburbs. This run
--   prioritises Education + Hospitality (under-target historically) and fresh Offices niches
--   (marketing/creative agencies, IT/MSP, property management) in less-mined suburbs, and takes
--   Clinic/Other only as rare standouts.

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'numero', 'Marketing Agency', 'https://numeroagency.co.nz', '15-20', '4A, 51 Hurstmere Road, Takapuna, Auckland', 'Richard Gilbert', 'CEO & Founder', 'info@numeroagency.co.nz', '09 390 3997', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent NZ digital/performance marketing agency (Deloitte Fast50 finalist 2022), founded 2018 by Richard Gilbert, own leased office in Takapuna, not a chain. Name+role+email confirmed on https://numeroagency.co.nz/about and https://numeroagency.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('numero'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@numeroagency.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Galbraiths Lawyers', 'Law Firm', 'https://galbraiths.co.nz', '10', 'Units 1-3, Fencible Chambers, cnr Fencible Drive & Moore Street, Howick, Auckland', 'Stephen Munro', 'Director', 'stephen@galbraiths.co.nz', '09 535 4190', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. 40+ year independent law firm, own premises in Howick, not a chain. Name+role confirmed on https://galbraiths.co.nz/our-people/, personal email confirmed directly on the same page (not guessed). MX ok. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Galbraiths Lawyers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('stephen@galbraiths.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Gellert Ivanson', 'Law Firm', 'https://www.gellertivanson.co.nz', '13', '1st Floor, 20 St Heliers Bay Road, St Heliers, Auckland 1071', 'Pearl Butler', 'Director', 'pearl.butler@gellertivanson.co.nz', '09 575 2330', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Founded 1989, independent property/commercial/family law practice, own St Heliers premises (secondary Albany address is by-appointment-only, not a second trading branch). Name+role+email confirmed directly on https://www.gellertivanson.co.nz/pearlbutler/. MX ok. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Gellert Ivanson'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('pearl.butler@gellertivanson.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Bennett Advisory Ltd', 'Accountants', 'https://bennettadvisory.co.nz', '4', 'French Bay Yacht Club, cnr Otitori Bay Road & Valley Road, Titirangi, Auckland 0604', 'Melanie Bennett', 'Director', 'melanie@bennettadvisory.co.nz', '021 707 244', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Boutique tax/trust accounting practice working from real West Auckland office space (French Bay Yacht Club). Name+role+email confirmed directly on https://bennettadvisory.co.nz (homepage + schema.org JSON-LD). MX ok. FLAG FOR REVIEWER: only 4 staff on the team page, below the usual 5-staff office floor - kept for quality of fit (genuine own premises, named director, own-site email) but worth a human judgement call.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Bennett Advisory Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('melanie@bennettadvisory.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Papakura Childcare', 'Early Childhood Education', 'https://www.papakurachildcare.co.nz', NULL, '10 Menary Street, Pahurehure, Papakura 2110, Auckland', 'Alka Rani', 'Centre Manager', 'info@papakurachildcare.co.nz', '09 217 1020', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent single-site ECE centre, own business website naming a Centre Manager and Director on https://www.papakurachildcare.co.nz/team/. Email on https://www.papakurachildcare.co.nz/contact/ is Cloudflare-display-obfuscated; decoded directly by the coordinator to confirm it genuinely reads info@papakurachildcare.co.nz (not guessed). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Papakura Childcare'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@papakurachildcare.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'New Zealand Warbirds Association', 'Flight Training / Aviation', 'https://nzwarbirds.org.nz', NULL, '824 Harvard Lane, Ardmore Airport, Auckland', 'Kim Parker', 'General Manager/Secretary', 'office@nzwarbirds.org.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education (flight/trade training). Independent single-site flight training/warbirds association at Ardmore Airport (Papakura/Drury catchment) - hangar/clubrooms/office premises needing cleaning. Name+role+email confirmed directly on https://nzwarbirds.org.nz/about-us/. MX ok. Note: incorporated association rather than a standard SME - flag this nature for whoever does outreach.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('New Zealand Warbirds Association'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@nzwarbirds.org.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'White Rabbit', 'Design Agency', 'https://whiterabbit.nz', NULL, '292 Broadway, Newmarket, Auckland', NULL, NULL, 'hello@whiterabbit.nz', '0800 944 837', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent creative/design studio, 11+ years trading, own Newmarket premises, not a chain. No named decision-maker found (checked homepage, /about, /the-burrow); email confirmed directly on https://whiterabbit.nz/ footer. MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('White Rabbit'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@whiterabbit.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Vertech IT Services', 'IT/MSP', 'https://www.vertech.co.nz', NULL, '4 Whetu Place, Albany, Auckland 0632', NULL, NULL, 'servicedesk@vertech.co.nz', '09 972 0367', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent single-site Albany IT/MSP, real leased office (not flex/coworking). Owner bought the business in 2010 per own-site About page, but only a generic service-desk email is published, not a personal one - capped at B. Email confirmed directly on https://www.vertech.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Vertech IT Services'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('servicedesk@vertech.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Attic Bar & Restaurant', 'Bar/Restaurant (Function Venue)', 'https://theatticbar.co.nz', NULL, '3 Totara Avenue, New Lynn, Auckland', NULL, NULL, 'uptheattic@gmail.com', '09 521 0000', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Family-owned since 2009 (per own site), relocated Mission Bay to New Lynn in 2022, hosts functions of all sizes, independent (not a chain). No named contact found. Gmail address is the one the business itself publishes on its own contact page (https://theatticbar.co.nz/contact) - confirmed directly. MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Attic Bar & Restaurant'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('uptheattic@gmail.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'White Lotus Restaurant & Bar', 'Restaurant & Bar', 'https://whitelotus.co.nz', NULL, 'Corner Great North Road & Totara Avenue, New Lynn, Auckland 0600', NULL, NULL, 'admin@whitelotus.co.nz', '09 971 2244', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Independent, family-owned restaurant & bar with upstairs function room (seats ~60), recently rebranded from Black Salt Bar & Eatery - confirm current trading name before outreach. No named contact found. Email is Cloudflare-display-obfuscated on https://whitelotus.co.nz/; decoded directly by the coordinator to confirm it genuinely reads admin@whitelotus.co.nz (not guessed). MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('White Lotus Restaurant & Bar'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@whitelotus.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Deco Eatery', 'Restaurant/Eatery', 'https://www.decoeatery.co.nz', NULL, 'Lopdell House, 418 Titirangi Road, Titirangi, Auckland', NULL, NULL, 'info@decoeatery.co.nz', '09 817 2664', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Full-service restaurant/bar inside the Lopdell House arts centre in Titirangi village - likely 15+ staff given full kitchen+bar operation, but headcount not confirmed, worth a quick size check before prioritising outreach. No named contact found. Email confirmed directly on https://www.decoeatery.co.nz/. MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Deco Eatery'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@decoeatery.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Westbrook Winery', 'Winery / Function Venue', 'https://www.westbrook.co.nz', NULL, '215 Ararimu Valley Road, Waimauku RD2, Auckland 0882', NULL, NULL, 'info@westbrook.co.nz', '09 411 9924', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Independent, privately-owned winery with cellar door (open daily) plus kitchen and function/event bookings - multiple building areas needing regular cleaning. No named decision-maker found (winemaker named is a production role, not a cleaning decision-maker). Email confirmed directly on https://www.westbrook.co.nz/contact. MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Westbrook Winery'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@westbrook.co.nz'));
