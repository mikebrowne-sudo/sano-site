-- Sano Sunday lead burst 2026-11-29 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 4 | A: 2 | B: 2
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 2 (50%) | Education: 0 (0%) | Hospitality: 2 (50%) | Clinic/Other: 0 (0%)
-- Context: prior runs (2026-10-11, 2026-11-22, plus multiple sales-leads-seed files on main) have
--   heavily mined inner/central Auckland suburbs (Ponsonby, Parnell, Newmarket, Mt Eden, Grey Lynn,
--   Herne Bay, CBD, Takapuna, Devonport) across most sectors. This run's strategy: push out to
--   East Auckland (Howick/Botany/Pakuranga/Flat Bush), West Auckland (Henderson/New Lynn/Te Atatu),
--   South Auckland (Manukau/Papakura/Pukekohe), and North Shore suburbs not yet hit (Albany/Browns
--   Bay/Milford/Glenfield/Birkenhead/Northcote), favouring sectors/niches not yet exhausted there.
-- Batch 1 (parallel research fan-out): Offices - McLean Law (New Lynn, boutique litigation,
--   named Director) and Studio Nine (Takapuna, boutique branding studio, named founder). Hospitality -
--   Bracu (Bombay/south fringe, fine-dining + function venue, B - no current named contact) and
--   Hello Sailor (Half Moon Bay Marina, waterfront restaurant/bar, B - role-based email only). West
--   Auckland/North Shore office search and outer-suburb hospitality search both proved much harder
--   than inner suburbs - most small firms/venues there lack a standalone site, publish only a generic
--   inbox, or are franchise branches (Loan Market, NZHL, Pukeko, Quinovic, Barfoot & Thompson).
-- Sectors/suburbs covered this run: law (New Lynn), design/branding (Takapuna), fine-dining/function
--   venue (Bombay), waterfront restaurant/bar (Half Moon Bay Marina). Dead ends logged in research
--   notes (not duplicated here) for: accountants (Howick/Henderson/Albany/Glenfield/Birkenhead/
--   Takapuna), law (Howick/Botany/New Lynn), engineering/QS (Pakuranga/Albany), ECE (Howick),
--   insurance brokers (Albany/Henderson/New Lynn), recruitment (Albany), property management
--   (Albany/Henderson), IT (Wairau Valley), marketing (Henderson/Albany), function venues
--   (Henderson/Te Atatu - all council-run), restaurants (Howick/Milford/Titirangi/Birkenhead/
--   Browns Bay/West Lynn/Riverhead/East Tāmaki).

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'McLean Law Limited', 'Offices', 'https://www.mcleanlaw.co.nz', 'approx 5', 'Suite B, 3049 Great North Road, New Lynn, Auckland 0600', 'Callum McLean', 'Director', 'callum@mcleanlaw.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique litigation law firm, single office in New Lynn (not a chain). Named Director Callum McLean with own-site personal email (firm''s own About/Team page). MX ok (mcleanlaw.co.nz -> Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('McLean Law Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('callum@mcleanlaw.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Studio Nine', 'Offices', 'https://studionine.co.nz', 'approx 5-10', '33-45 Hurstmere Rd, Takapuna, Auckland', 'Katrina Knapp', 'Founder & Creative Director', 'katrina@studionine.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique branding/design studio, single Takapuna office. Named founder/Creative Director Katrina Knapp with own-site personal email (studionine.co.nz/about). MX ok (studionine.co.nz -> 1stdomains.net.nz).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Studio Nine'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('katrina@studionine.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Bracu', 'Hospitality', 'https://bracu.co.nz', NULL, '49 Main Road, Bombay, Auckland', NULL, NULL, 'events@bracu.co.nz', '09 236 1030', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Fine-dining restaurant + wedding/corporate events venue at Simunovich Olive Estate, Bombay (south Auckland fringe) - Pavilion/Velarium function spaces, cap 100-190. Family-owned (Simunovich family), single site. events@bracu.co.nz confirmed via own site https://bracu.co.nz, MX ok (Google Workspace). No current named manager/director found - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Bracu'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('events@bracu.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hello Sailor', 'Hospitality', 'https://www.hellosailor.co.nz', NULL, 'Half Moon Bay Marina, East Auckland', NULL, NULL, 'manager@hellosailor.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Waterfront restaurant/bar at Half Moon Bay Marina, East Auckland - single site. manager@hellosailor.nz confirmed via own site https://www.hellosailor.co.nz, MX ok (Outlook/Microsoft 365). Role-based address, no named venue manager found - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hello Sailor'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('manager@hellosailor.nz'));
