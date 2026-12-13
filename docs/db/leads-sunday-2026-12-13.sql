-- Sano Sunday lead burst 2026-12-13 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 3 | A: 1 | B: 2
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 2 (67%) | Education: 1 (33%) | Hospitality: 0 (0%) | Clinic/Other: 0 (0%)
-- Ground covered by prior Sunday runs (2026-10-11, 11-22, 11-29, 12-06), per their summary blocks -
--   avoid re-treading: Takapuna, Parnell, Albany, East Tamaki, St Heliers, Newmarket, Howick, Eden
--   Terrace, CBD, Ponsonby, Mt Eden, Ellerslie, Avondale, Mt Albert, Three Kings, Panmure, Glen Innes,
--   Pukekohe, Papakura, Takanini, Drury, Grey Lynn, Devonport, St Johns, Botany, Manukau, Mangere,
--   Otahuhu, Papatoetoe, Onehunga, Birkenhead, Grafton, Epsom, Morningside, Rosedale, Wairau Valley,
--   Hobsonville, Herne Bay, Gulf Harbour, Browns Bay/Milford/Glenfield (swept, mostly dead ends).
--   This run's target: fresh suburbs not yet logged above - West Auckland (Henderson, New Lynn, Te
--   Atatu, Glen Eden, Massey, Westgate), North Shore pockets (Northcote, Castor Bay, Mairangi Bay,
--   Forrest Hill), East Auckland (Remuera, Kohimarama, Mission Bay, Meadowbank, Half Moon Bay,
--   Highland Park), central (Kingsland, Sandringham, Mt Roskill, Blockhouse Bay).
-- Batch log:
-- Batch 1 (16:05 NZT firing, 3 parallel research forks: West Auckland offices, West/North Shore
--   education, central/east hospitality): yield was thin after dedup - 7 candidates surfaced, 4
--   dropped as exact duplicates already in the DB/repo under the same company name (Chapmans
--   Chartered Accountants, Smith and Partners Lawyers, Waitakere Gymnastics all already present from
--   earlier runs or the legacy seed file - correctly caught by the dedup grep before insertion).
--   Hospitality fork found zero qualifying new Hospitality leads in Kingsland/Sandringham/Mt
--   Roskill/Blockhouse Bay/Remuera/Kohimarama/Mission Bay/Meadowbank/Half Moon Bay/Highland Park -
--   candidates were either chains (Star Group/Five Knots, Good George, Satya), missing a published
--   email (Lord Kitchener), or already in the DB (Pie & Pinot). Education fork found thin yield too -
--   most independent ECE sites simply don't name an owner, and several candidates hit DNS resolution
--   failures in this sandbox for independent-business domains (recurring tooling limitation, also
--   noted in the 2026-12-06 file). Net new this batch: 1 A (No Brainer Creative, Te Atatu Peninsula,
--   Offices) + 2 B (Sullivan Hall Chartered Engineers, Henderson, Offices; Kindy Cottage, Windsor
--   Park/Mairangi Bay, Education). Dead ends worth remembering: Smith and Partners site is JS-rendered
--   (Duda builder), so individual lawyer emails can't be curl-scraped - only the published firm-wide
--   partners@smithpartners.co.nz is scrapable, and that company is already in the DB anyway.
--   Suburbs swept this batch: Henderson, New Lynn, Te Atatu, Glen Eden, Massey, Westgate, Northcote,
--   Mairangi Bay/Windsor Park, Castor Bay (partial), Kingsland, Sandringham, Mt Roskill, Blockhouse
--   Bay, Remuera, Kohimarama, Mission Bay, Meadowbank, Half Moon Bay, Highland Park. Forrest Hill not
--   covered. Next batch: push further into these same suburbs with different niches (property
--   managers, recruitment, insurance brokers for Offices; NZQA PTEs/tutoring for Education; function
--   venues/boutique motels for Hospitality), plus try Kingsland/Sandringham/Mt Roskill cafes >=15
--   staff which weren't searched directly.

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'No Brainer Creative', 'Marketing/Creative Agency', 'https://nobrainer.co.nz', 'approx 5', '2/86 Gloria Ave, Te Atatu Peninsula, Auckland 0610', 'Darsh Maisuriya', 'Director and Growth Strategist', 'hello@nobrainer.co.nz', NULL, 'sunday-burst-2026-12-13', 'A', 'new', '[Sunday burst 2026-12-13] Category: Offices. Small independent Auckland creative/marketing agency, own office in Te Atatu Peninsula (not co-working), founded 2017, single site. Named Director Darsh Maisuriya and the published email hello@nobrainer.co.nz both found on the firm''s own contact page (https://nobrainer.co.nz/contact). MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('No Brainer Creative'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@nobrainer.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Sullivan Hall Chartered Engineers', 'Engineering Consultancy', 'https://sullivanhall.co.nz', NULL, '2 Waipareira Avenue, Henderson, Auckland 0610', NULL, NULL, 'info@sullivanhall.co.nz', '09 839 7044', 'sunday-burst-2026-12-13', 'B', 'new', '[Sunday burst 2026-12-13] Category: Offices. Chartered structural/civil engineering consultancy; this is the firm''s only Auckland office (other offices Tauranga/Queenstown, outside Auckland so the 3-site chain rule does not apply). Email was published on the firm''s own contact page (https://sullivanhall.co.nz/contact) behind Cloudflare email-protection obfuscation - decoded directly from the page''s own markup, not guessed. No named owner/director could be confirmed on the firm''s own site (team page is JS-rendered); third-party profiles name a founder but are not an allowed A-grade source. MX ok (Sophos).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Sullivan Hall Chartered Engineers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@sullivanhall.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kindy Cottage', 'Early Childhood Education Centre', 'https://kindycottage.co.nz', NULL, '17 Graham Collins Drive, Windsor Park, Auckland 0632', NULL, NULL, 'info@kindycottage.co.nz', '09 478 4784', 'sunday-burst-2026-12-13', 'B', 'new', '[Sunday burst 2026-12-13] Category: Education. Single-site independent early childhood centre, Windsor Park/Mairangi Bay. Own-site email published on https://kindycottage.co.nz/contact. "Our Team" page returned 404 so no named owner/director could be confirmed. MX ok (Google).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kindy Cottage'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@kindycottage.co.nz'));
