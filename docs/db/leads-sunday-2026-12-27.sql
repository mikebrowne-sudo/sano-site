-- Sano Sunday lead burst 2026-12-27 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 27 | A: 16 | B: 11
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 8 (30%) | Education: 8 (30%) | Hospitality: 9 (33%) | Clinic/Other: 2 (7%)
-- Batch 3 (18:20-19:05 NZT firing, 3 parallel report-only research forks, all instructed to prioritise
--   A-grade and report honestly rather than pad): Offices via recruitment firms in Penrose (2 A, rest
--   of Penrose/Mt Wellington/East Tamaki/Manukau/Ellerslie engineering/architecture/property-mgmt dry
--   - already saturated by prior campaigns); Offices via insurance/mortgage/finance in Botany/Flat
--   Bush/Albany/Browns Bay/East Tamaki (0 found - confirmed dry, dominated by Loan Market/NZHL/Mike
--   Pero franchise networks or multi-region groups with no named on-site contact); Clinic/Other via a
--   strict standout-only pass across ~20 candidates (2 genuine multidisciplinary-clinic standouts -
--   everything else was a duplicate, chain, single-practitioner, or lacked a named decision-maker).
--   B-grade now 11/27 (41%) - improving from 48%, still above the ~20% cap; continuing to favour
--   A-grade-only research for the rest of tonight's campaign to keep correcting this.
-- NOTE: B-grade is 11/23 (48%), well above the ~20% cap. Deliberately favouring A-grade and holding
--   back weaker B candidates in upcoming batches to correct this over the rest of tonight's campaign.
--   Already held back 7 marginal West/North Auckland ECE B-candidates this round (no named contact,
--   generic gmail/xtra inbox only) rather than pad the count - see Batch 2 note below for the list.
-- Batch 2 (17:40-18:20 NZT firing, 3 parallel report-only research forks + independent verification):
--   Education via North Shore + West Auckland ECE/flight/PTE (Takapuna/Milford/Browns Bay/Albany/
--   Glenfield/Birkenhead/Devonport and Henderson/New Lynn/Te Atatu/Glen Eden/Titirangi/Kelston/Massey/
--   West Harbour); Hospitality via East Auckland clubs/venues + mainland boutique motels (Botany
--   Downs/Panmure/Pakuranga/Remuera/Cockle Bay). Strongest yield came from independent member-owned
--   clubs (yacht/rugby/chartered social clubs), which reliably publish named office-holders plus
--   role-based emails on their own sites. Held back 7 real, verified-but-weaker ECE B-grade candidates
--   to protect the file's B-ratio rather than pad the count (not written to SQL, so not re-logged in
--   companies.txt/emails.txt either - a future session could pick these up if the B-ratio recovers):
--   Henderson Early Learning Centre, Happy Kids Preschool (Henderson), Learning Edge Montessori
--   Preschool (Titirangi), Biggles Childcare (Glen Eden), Rainbow Cottage Kindergarten (New Lynn),
--   Creative Minds Childcare Centre (Henderson), Natural Steps Albany - all real, dedup-clean,
--   MX-ok, just lacking any named decision-maker and often on a generic gmail/xtra inbox.
--   Dropped 1 candidate (Palms Educare, Browns Bay) as an exact duplicate (same company + email)
--   already seeded in the unmerged docs/db branch file leads-2026-12-06.sql - the research fork's
--   dedup grep missed it (that file isn't on main yet), caught here by the coordinator's cross-branch
--   re-check. CORRECTION: discovered this run's dedup files (companies.txt/emails.txt in the
--   coordinator's scratchpad) under-counted company names from the older `VALUES (...)` -style seed
--   files (2026-07-05/06/08-02-sales-leads-seed*.sql) - only emails.txt had full coverage of those,
--   companies.txt was missing ~200 entries. Rebuilt companies.txt properly before this batch's dedup
--   checks; also downgraded one candidate from the research fork's claimed Grade A to B after
--   independently re-checking its source (Duke Institute of Studies: NZQA register lists the named
--   contact only as "Contact", not an explicit decision-maker role/title, so it doesn't clear the
--   A-grade bar on inspection despite NZQA being an allowed official register).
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

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Feathers Early Learning Centre', 'Early Childhood Education', 'https://www.featherschildcare.co.nz', '12', '64 Lincoln Park Ave, Massey, Auckland 0614', 'Jasmin Roys', 'Centre Manager', 'admin@featherschildcare.co.nz', '09 832 7986', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Privately/family-owned (owner Narelle named on site), single-site independent ECE centre in Massey. Name+role confirmed on own team page; email confirmed directly on https://www.featherschildcare.co.nz/ homepage (admin@ and team@ both published). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Feathers Early Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@featherschildcare.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Pīwaka Early Learning Centre', 'Early Childhood Education', 'https://www.piwaka.nz', NULL, '4-6 Wilson Road, Glen Eden, Auckland 0602', 'Ginny and Grant Trethewey', 'Owners', 'enquiry@piwaka.nz', '+64 9 818 2407', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independently owned since 2005, single site in Glen Eden village. Homepage states centre is "privately owned... since 2005" immediately followed by the owners'' names; email confirmed directly on same page. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Pīwaka Early Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('enquiry@piwaka.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Devonport Methodist Childcare Centre', 'Early Childhood Education', 'https://dmcc.live', '10', '18 Owens Road, Devonport, Auckland 0624', 'Marilou Ibanez Diano', 'Centre Manager', 'manager@dmcc.live', '09 445 1072', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent, single-site, church-affiliated childcare centre with full named staff roster on own About page. Name+role+email all independently confirmed directly on https://dmcc.live/ and /about. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Devonport Methodist Childcare Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('manager@dmcc.live'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Howick Club', 'Hospitality - Members'' Club', 'https://www.howickclub.co.nz', NULL, '107 Botany Road, Botany Downs, Auckland', 'Tracey Paskell', 'General Manager', 'functions@howickclub.co.nz', '09 537 7100', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Chartered members'' club in Botany Downs with bar, restaurant/buffet dining and a large function room - real ongoing cleaning need. Name+role confirmed on https://www.howickclub.co.nz/contact-us; email is Cloudflare-display-obfuscated on the same page, decoded directly by the coordinator to confirm it genuinely reads functions@howickclub.co.nz (not guessed; info@howickclub.co.nz also published there). MX ok. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Howick Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('functions@howickclub.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Panmure Yacht and Boating Club', 'Hospitality - Yacht/Boating Club', 'https://pybc.org.nz', NULL, '104 Kings Road, Panmure, Auckland', 'Geoff Hingston', 'Commodore', 'info@pybc.org.nz', '09 570 2318', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Keelboat/powerboat/fishing club with clubhouse, bar and haul-out yard on the Tamaki estuary. Name+role confirmed directly on https://pybc.org.nz/our-club/ ("responsible for club operations"); email confirmed directly on https://pybc.org.nz/contact/. MX ok. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Panmure Yacht and Boating Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@pybc.org.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Pakuranga United Rugby Club', 'Hospitality - Sports Club & Function Centre', 'https://purc.co.nz', NULL, '78 Bells Road, Pakuranga, Auckland 2010', 'Rachael Sinclair', 'Events / Bar Manager', 'functions@purc.co.nz', '021 498 266', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Trades as Montressor''s Function Centre (300-capacity) out of this club''s own premises. Name+role+email confirmed directly on https://purc.co.nz/contact-us-1/Staff (also lists GM Mike Anderson, gm@purc.co.nz, as an alternate contact). MX ok. Two prior Sunday-burst passes checked Montressor''s via sporty.co.nz and found no contact - this is a genuinely new find via the club''s own purc.co.nz domain.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Pakuranga United Rugby Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('functions@purc.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Duke Institute of Studies Limited', 'NZQA Private Training Establishment (English Language School)', 'https://www.duke.ac.nz', NULL, '12/14 Huron Street, Takapuna Beach, Auckland', 'Seyoun Kim', NULL, 'english@duke.ac.nz', '09 488 0505', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Education. Small, independent, family-run English-language PTE on its own Takapuna Beach premises. Name+email both confirmed directly on the official NZQA provider register (https://www.nzqa.govt.nz/providers/details.do?providerId=744978001), which lists "Mr Seyoun Kim" under "Contact" - no explicit decision-maker title given there, and duke.ac.nz itself publishes no email (checked directly), so capped at B rather than A despite NZQA being an allowed official register. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Duke Institute of Studies Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('english@duke.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Shining Starz Early Learning Centre', 'Early Childhood Education', 'https://www.shiningstarz.co.nz', NULL, '131 Atkinson Road, Titirangi, Auckland 0604', NULL, NULL, 'info@shiningstarz.co.nz', '09 816 8072', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent, single-site ECE centre in Titirangi with named qualified teachers but no manager/owner title found on-site. Email confirmed directly on https://www.shiningstarz.co.nz/. MX ok. Capped at B - no named decision-maker.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Shining Starz Early Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@shiningstarz.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Fire Station Early Learning Centre', 'Early Childhood Education', 'https://www.thefirestation.co.nz', NULL, '2 Waipani Road, Te Atatu Peninsula, Auckland 0610', NULL, NULL, 'admin@thefirestation.co.nz', '09 834 5170', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent, single-site ECE centre (Kid Country Te Atatu Ltd) licensed for up to 120 children FTE - large roll, strong cleaning-contract fit, but no named contact found on-site. Email confirmed directly on https://www.thefirestation.co.nz/. MX ok. Capped at B - no named decision-maker.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Fire Station Early Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@thefirestation.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Aachen House Boutique Hotel', 'Hospitality - Boutique B&B/Hotel', 'https://aachenhouse.co.nz', NULL, '39 Market Road, Remuera, Auckland', NULL, NULL, 'booking@aachenhouse.co.nz', '+64-21-2548938', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. 1904 heritage villa B&B (10 rooms), renovated 2024, in Remuera (mainland Auckland). Third-party listings name hosts "Linda and Michael" but that is not on the business''s own site, so left unnamed per the strict sourcing rule. Email confirmed directly on https://aachenhouse.co.nz/contact. MX ok. Capped at B - no named contact on own site.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Aachen House Boutique Hotel'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('booking@aachenhouse.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Windross House Restaurant', 'Restaurant', 'https://windross.co.nz', NULL, '41 Shelly Beach Parade, Cockle Bay, Auckland 2014', NULL, NULL, 'windrosshouse@gmail.com', '09 535 8770', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Waterfront restaurant in a historic villa at Cockle Bay. No owner/chef named on site, only a general enquiry email, which is the one the business itself publishes. Email confirmed directly on https://windross.co.nz/contact. MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Windross House Restaurant'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('windrosshouse@gmail.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Scitex Recruitment Limited', 'Recruitment', 'https://www.scitex.co.nz', '9-15', '704a Great South Rd, Penrose, Auckland 1061', 'Gareth Robertson', 'Managing Director', 'hello@scitex.co.nz', '09 525 5520', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent NZ specialist/technical recruitment agency, 37 years trading, single Penrose office, not a chain. Name+role confirmed on https://www.scitex.co.nz/meet-the-team; email confirmed directly via mailto link on https://www.scitex.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Scitex Recruitment Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@scitex.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Tech Trade Recruitment Ltd', 'Recruitment', 'https://www.techtrade.co.nz', '7-10', 'Ground Floor, Suite 6, 101 Station Road, Penrose, Auckland 1061', 'Ewen Morgan', 'Business Manager', 'ewen@techtrade.co.nz', '021 991 186', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Trades as "Techtrade" - boutique, independently owned engineering/technical/trades recruitment agency, single Penrose office. Name+role+email all confirmed directly on https://www.techtrade.co.nz/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Tech Trade Recruitment Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('ewen@techtrade.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Auckland Wellness Centre', 'Multidisciplinary Clinic (Chiropractic/Acupuncture/TCM)', 'https://aucklandwellness.co.nz', '13', 'E2/27 William Pickering Drive, Rosedale, Auckland 0632', 'Dr Jun Chung', 'Principal Chiropractor', 'info@aucklandwellness.co.nz', '09 600 1939', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Clinic/Other (standout). Independent multidisciplinary practice (chiropractic + sizeable acupuncture/TCM team, 13 named practitioners) across 2 trading sites (Rosedale, Milford) - above the single-practitioner norm already heavily mined in this category. Name+role+email confirmed directly on https://aucklandwellness.co.nz/; surname "Chung" cross-confirmed via Healthpoint''s independent listing of the same clinic. MX ok. Expansion signal: 3rd Silverdale site announced for Feb 2027.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Auckland Wellness Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@aucklandwellness.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Premier Wellness', 'Multidisciplinary Clinic (Osteopathy/Physio/Acupuncture/Massage/Nutrition)', 'https://premierwellness.co.nz', '14', '1 View Road, Unit 2, Glenfield, North Shore, Auckland 0627', 'Tonia Peachey', 'Director', 'info@premierwellness.co.nz', '09 444 3231', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Clinic/Other (standout). Large, genuinely multidisciplinary independent clinic (osteo+physio+acupuncture+massage+nutrition+functional medicine) with 14 named practitioners across 2 North Shore/Hibiscus Coast sites - well above the single-practitioner norm already heavily mined in this category. Name+role+email all confirmed directly on https://premierwellness.co.nz/premier-staff and https://premierwellness.co.nz/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Premier Wellness'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@premierwellness.co.nz'));
