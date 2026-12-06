-- Sano Sunday lead burst 2026-12-06 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 15 | A: 12 | B: 3
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 7 (47%) | Education: 4 (27%) | Hospitality: 4 (27%) | Clinic/Other: 0 (0%)
-- Batch 1 (16:30 NZT Sunday, coordinator, 16:05 firing, from three parallel report-only forks plus
--   three follow-up forks): starting fresh file. Prior Sunday runs (2026-10-11 merged to main,
--   2026-11-22 and 2026-11-29 still open as PRs #706/#708) have already logged ~749 unique company
--   names across docs/db/*sales-leads*.sql and the two pending leads-sunday files, so ground already
--   covered there is being actively avoided this run. Targeted suburb/sector combinations not yet
--   prominent in those files: East Tamaki/Mt Wellington/Manukau engineering & accounting offices,
--   Albany/Takapuna law & IT offices, Newmarket architecture, Browns Bay/Howick/Panmure ECE and
--   NZQA PTEs, and Takapuna/Kumeū hospitality & function venues. Added 12 A-grade (6 Offices, 3
--   Education, 3 Hospitality) and 3 B-grade (1 each). Held back 6 further verified B-grade
--   candidates found this batch (Leuschke Group Architects, Confident Learners ELC, The Learning
--   Castle, Carnmore Hotel Takapuna, The Attic Bar & Restaurant, Kingi) to keep the B-ratio at the
--   ~20% cap for this first batch - they're solid fallback candidates for a later batch once more
--   A-grade leads land. Dead-end niches this round (no own-site named contact/email, or
--   already-flagged chains): East Tamaki/Manukau/Henderson/Smales Farm offices were low-yield;
--   Britomart/Wynyard Quarter/Kingsland hospitality was low-yield (most lack own-site contact
--   emails or belong to multi-venue hospitality groups); Takapuna/Albany/Henderson/Botany ECE/PTE
--   niches are heavily saturated with chains, directory-only listings, or already-dedup'd entries.

-- ===== A-GRADE =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Copeland Associates Architects', 'Offices', 'https://www.copelandassociates.co.nz', NULL, 'Level 1, 8 Railway Street, Newmarket, Auckland 1023', 'Barry Copeland', 'Founder/Director', 'barry@copelandassociates.co.nz', '+64 9 522 5259', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Architecture practice in Newmarket, established 1997, independent single-office firm. Named Founder/Director Barry Copeland, email published in the firm''s own schema.org JSON-LD site markup (www.copelandassociates.co.nz), consistent with his NZIA practice-directory listing. MX ok (copelandassociates.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Copeland Associates Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('barry@copelandassociates.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Lautrec Technology Group Limited', 'Offices', 'https://www.lautrec.co.nz', 'approx 9', 'Level 12, BDO Tower, 19 Como Street, Takapuna, Auckland', 'Kevin Brown', 'Managing Director', 'kevin@lautrec.co.nz', '09 972 1595', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Structural & civil engineering consultancy, Takapuna, ~9 staff all named on own site. Named Managing Director Kevin Brown, personal email from own Our People page (lautrec.co.nz/our-people). MX ok (lautrec.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Lautrec Technology Group Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kevin@lautrec.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Albany Legal Limited', 'Offices', 'https://www.albanylegal.co.nz', 'approx 5-8', '222 Dairy Flat Highway, Albany, Auckland 0632', 'Rick Phillips', 'Director', 'rick@albanylegal.co.nz', '09 415 0000', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Law firm (property, commercial, trusts/estates), Albany, single office. Named Director Rick Phillips (Richard Scott Phillips), personal email on firm''s own team page, consistent with his NZ Law Society register listing. MX ok (albanylegal.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Albany Legal Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('rick@albanylegal.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'DG Law Limited', 'Offices', 'https://www.dglaw.co.nz', 'approx 16', '54 Lunn Avenue, Mount Wellington, Auckland 1072', 'Kelly McCullough', 'Director', 'kellym@dglaw.co.nz', '09 574 5316', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Law firm (commercial, trusts, property, multilingual practice), Mount Wellington, ~16 staff named on own site. Named Director Kelly McCullough, email on firm''s own Meet the Team page (Cloudflare-obfuscated, decoded), consistent with her NZ Law Society register listing. MX ok (dglaw.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('DG Law Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kellym@dglaw.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Caliber Design', 'Offices', 'https://caliberdesign.co.nz', NULL, 'Level 1, Unit 3, 9 Allens Rd, East Tamaki, Auckland 2013', 'Daniel du Plessis', 'Auckland Regional Manager', 'daniel.duplessis@caliberdesign.co.nz', '+64 9 379 7357', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Engineering design consultancy, East Tamaki office. Named Auckland Regional Manager Daniel du Plessis (de facto Auckland lead - firm has multiple regional offices nationwide, not a 3+ site Auckland chain), personal email on own homepage contact section. MX ok (caliberdesign.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Caliber Design'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('daniel.duplessis@caliberdesign.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Business Like NZ Ltd', 'Offices', 'https://www.businesslike.co.nz', 'approx 9', '116E Cavendish Drive, Manukau, Auckland 2104', 'Debbie Ngawaka', 'Office Manager', 'info@blnz.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Chartered accountants, Manukau, ~9 staff named on own team page. Named Office Manager Debbie Ngawaka (businesslike.co.nz/our-people); contact email published on own Contact page (blnz.co.nz domain). MX ok (blnz.co.nz -> smxemail.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Business Like NZ Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@blnz.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Palms Educare', 'Education', 'https://www.palmseducare.co.nz', NULL, '26-28 Anzac Road, Browns Bay, Auckland', 'Fang Yang', 'Owner and Director', 'info@palmseducare.co.nz', '09 880 5181', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Early childhood education centre, Browns Bay, single site. Named Owner and Director Fang Yang on own Team page (palmseducare.co.nz/team), email from own Browns Bay contact page. MX ok (palmseducare.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Palms Educare'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@palmseducare.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Beachcomber Early Learning Centre', 'Education', 'https://www.beachcomberelc.co.nz', NULL, '95 Hutchinsons Road, Bucklands Beach, Auckland 2014', 'Dee Walker', 'Centre Owner', 'admin@beachcomberelc.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Early childhood education centre, Bucklands Beach/Howick South. Named Centre Owner Dee Walker on own Team page (owns this centre plus one sister centre - 2 sites total, not a chain). Email from own Contact page. MX ok (beachcomberelc.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Beachcomber Early Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@beachcomberelc.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'CNSST Education Institute', 'Education', 'https://cnsstei.ac.nz', NULL, '15 Clifton Court, Panmure, Auckland', 'Jenny Wang, QSM', 'Principal', 'info@cnsstei.ac.nz', '+64 9 570 1188', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. NZQA-registered PTE, adult/community education and vocational training, Panmure (plus a Pakuranga delivery site per TEC''s PELT directory - 2 sites total, not a chain). Named Principal Jenny Wang, QSM, from own homepage "Message from the Principal". Email from own Contact Us page. MX ok (cnsstei.ac.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('CNSST Education Institute'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@cnsstei.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Gather Eatery', 'Hospitality', 'https://gathereatery.co.nz', NULL, '78-94 Taharoto Road, Takapuna, Auckland 0622', 'Gemma Heffernan', 'General Manager', 'events@gathereatery.co.nz', '09 212 4466', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Large cafe/eatery with licensed bar, private events & catering, purpose-built glasshouse venue at Smales Farm, Takapuna, breakfast/lunch 7 days licensed to 1am - 15+ staff plausible. Named GM Gemma Heffernan per The Denizen press profile, cross-referenced against own site; email from own homepage. MX ok (gathereatery.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Gather Eatery'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('events@gathereatery.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Prospect of Howick', 'Hospitality', 'https://theprospect.co.nz', NULL, '78 Picton St, Howick, Auckland 2014', 'Barry O''Shaughnessy', 'Proprietor', 'admin@theprospect.co.nz', '09 534 3199', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Gastropub with B&B accommodation, Howick, long-established community venue (30-year anniversary per a Nov 2025 Times.co.nz piece - possible service-refresh renewal timing). Named Proprietor Barry O''Shaughnessy on own About page; email from own Contact page. MX ok (theprospect.co.nz -> Orcon mail).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Prospect of Howick'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@theprospect.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Markovina Vineyard Estate', 'Hospitality', 'https://markovina.co.nz', NULL, '84 Old Railway Road, Kumeu, Auckland 0892', 'Rina Markovina', 'Owner & Director', 'info@markovina.co.nz', '(09) 412 8608', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Function/event venue (weddings, corporate events) on a vineyard estate, Kumeu. Named Owners & Directors Rina and Mark Markovina on own About Us page; sizeable events/catering team (4 Events Managers + Venue Manager + Head Chef all named on site) implies 15+ staff. Email from own Contact Us page. MX ok (markovina.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Markovina Vineyard Estate'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@markovina.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'MiIT Limited', 'Offices', 'https://www.miit.co.nz', NULL, '2B William Pickering Drive, Albany, Auckland 0632', 'Tolla Baroutsos', 'Managing Director', 'info@miit.co.nz', '+64 9 476 4540', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Offices. Managed IT services/helpdesk and infrastructure support firm, Albany. Named Managing Director Tolla Baroutsos identified on own about-us page, but email is the firm''s general contact address rather than his personal one, so capped at B. MX ok (miit.co.nz -> Sophos email hosting).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('MiIT Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@miit.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Active Institute', 'Education', 'https://www.activeinstitute.co.nz', NULL, '23 Norman Spencer Drive, Manukau, Auckland', NULL, NULL, 'office@activeinstitute.co.nz', '09 278 0849', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Education. NZQA PTE, English language/vocational training, serving Manukau/South Auckland since 1988 (2 Auckland campuses - Manukau + Panmure - not a chain). No named decision-maker found on own site or NZQA/TEC listings, so capped at B. Email from own homepage. MX ok (activeinstitute.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Active Institute'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@activeinstitute.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Allely Estate', 'Hospitality', 'https://www.allelyestate.co.nz', NULL, '393 State Highway 16, Kumeu, Auckland', NULL, NULL, 'info@allelyestate.co.nz', '09 412 7206', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Function/wedding/corporate event venue, Kumeu. Site mentions only an unnamed "Client Manager" role, no individual named, so capped at B. Email decoded from own site''s Cloudflare email-protection link. MX ok (allelyestate.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Allely Estate'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@allelyestate.co.nz'));
