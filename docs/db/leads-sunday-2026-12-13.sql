-- Sano Sunday lead burst 2026-12-13 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 4 | A: 1 | B: 3
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 3 (75%) | Education: 1 (25%) | Hospitality: 0 (0%) | Clinic/Other: 0 (0%)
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
-- Batch 2 (16:20 NZT, same firing, 3 more parallel research forks: North Shore offices, NZQA
--   PTE/language-school/tutoring education, West Auckland + North Shore hospitality): yield was thin
--   again. North Shore offices fork found Hounsell Accounting (Birkenhead) - correctly caught as an
--   exact duplicate already in the 12-06 file - and Mint Technology (Birkenhead MSP, founder only
--   known by first name "Cam", no surname confirmable, so capped at B). NZQA PTE/tutoring fork found
--   zero survivors - this niche overwhelmingly doesn't publish owner names or emails (Zest Education,
--   Thinking2morrow, Servilles Academy, NumberWorks'nWords all dead-ended on missing/unconfirmable
--   contact info). Hospitality fork found one borderline candidate, Bon Pinard (Birkenhead wine bar),
--   DELIBERATELY NOT added: its email came only from a third-party tourism directory (aucklandnz.com),
--   not the business's own site (which is JS-rendered Squarespace and unreadable via curl/WebFetch),
--   and its owners also run two other venues on the same street (Duo Eatery, Osteria Uno) - a
--   judgment call that this reads as a small hospitality group rather than a clean independent
--   single-site business, so it was left out rather than stretched. Net new this batch: 1 B (Mint
--   Technology, Birkenhead, Offices/IT-MSP). Suburbs swept: Northcote, Birkenhead, Hillcrest, Mairangi
--   Bay, Castor Bay, Titirangi, Henderson, New Lynn, Te Atatu (function-venue angle). Beach Haven,
--   Forrest Hill, Sunnynook, Totara Vale, Glen Eden (hospitality) got no meaningful coverage - general
--   web search returns little suburb-specific signal there; a Google-Maps/Places-style discovery
--   method would likely do better than this session's WebSearch/WebFetch/curl toolset for these
--   smaller pockets. Three straight rounds averaging ~1 survivor each across ~6 forks signal this
--   session's easy ground (independent SME offices/education/hospitality with an own-site published
--   email) within reach of this toolset is thinning out quickly outside the already-well-mined core
--   suburbs - next round will try a different method (NZ Companies Office director register,
--   East/South Auckland business parks) rather than repeating general web search on more suburbs.
-- Batches 3-5 (16:27-17:10 NZT, same firing, 6 more forks across 3 rounds trying different
--   discovery methods: East/South Auckland business-park general search; NZ Charities Register
--   office-holders for incorporated-society sports/dance clubs; function-venue/boutique-hotel
--   general search; NZ professional-body directories (NZIA, NZRAB, Law Society) for Offices;
--   standout-only Clinic/Other sweep + Wynyard Quarter/One Tree Hill hospitality; LinkedIn
--   company-page + trade-press discovery for Offices; food-media press-profile discovery for
--   Hospitality): net ZERO new leads survived across all 6 forks - every genuine candidate was
--   either an exact duplicate already in this DB (Tri Star Gymnastics Club Mt Roskill - same GM
--   Luke Dobney, already in the 12-06 file; The Garden Shed Mt Eden, already in 12-06; Ambler Pt
--   Chevalier, already in 11-29), a chain/franchise (Loan Market/Mike Pero-style mortgage adviser
--   networks, Star Group/Good George/Mosaic/Xenia multi-venue hospitality groups), had no
--   findable own-site email at all (the single most common failure mode tonight across every
--   category), or had an unresolved address conflict too risky to guess (Archifact Architecture -
--   Mt Roskill vs Grafton conflict between NZIA directory and own site, left out). This is a
--   strong, consistent signal (3 dry rounds in a row, 6 forks, 0 survivors) that this session's
--   easy-to-moderate-effort ground - independent Auckland SMEs that both have a real own-site-
--   published email AND a clearly named decision-maker - is genuinely thinning out for tonight's
--   toolset, not just one method or one suburb cluster. Recurring structural blockers noted across
--   almost every fork tonight: many independent-business domains fail DNS resolution entirely from
--   this sandbox (ENOTFOUND on both WebFetch and curl - e.g. thomasco.co.nz, daclan.co.nz,
--   kiwikapers.co.nz, cornerlaw.co.nz), many sites are JS-rendered (Duda/Squarespace/Wix) so
--   curl-scraping returns only CSS/boilerplate and team/contact pages can't be read as plain text,
--   and most solo-operator/small-partnership businesses (tutoring, driving schools, small cafes,
--   boutique trades) simply never publish an email at all, only a phone number. Pausing active
--   research for this 16:05 NZT firing here rather than keep spending large per-fork budgets for an
--   increasingly unlikely payoff - everything found and verified this firing is pushed. Recommended
--   angles for the next firing (21:05 NZT): (1) actually use the NZ Companies Office director
--   register as primary discovery (not just cross-reference) for small limited companies in fresh
--   suburbs - no fork got to try this properly tonight; (2) try genuinely untouched suburbs: Mangere
--   Bridge, Favona, Otara centre, Te Atatu South, Ranui, Swanson, Hobsonville town centre (not just
--   Hobsonville Point waterfront), Stonefields retail strip, Orakei/Shore Road; (3) for Hospitality
--   specifically, consider that this session's own-site-only email rule may be a poor fit for most
--   independent Auckland restaurants/bars (very low web-presence quality observed all night) -
--   function/event venues attached to wineries or dedicated event spaces (not restaurants) may do
--   better; (4) a fresh round of general web search (not association/press/LinkedIn discovery) in
--   suburbs genuinely not yet touched by ANY method this campaign may simply outperform cleverer
--   methods, since the bottleneck tonight was business-side (no site/no email/JS-rendered), not
--   search-method quality.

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

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Mint Technology', 'IT Managed Services', 'https://mint.net.nz', 'approx 4-10', '48 Enterprise Street, Birkenhead, Auckland 0626', NULL, NULL, 'kiaora@mint.net.nz', NULL, 'sunday-burst-2026-12-13', 'B', 'new', '[Sunday burst 2026-12-13] Category: Offices. Small independent IT managed-services provider, single Birkenhead office. Own-site email found on https://mint.net.nz/contact. Site names the founder/CEO only as "Cam" with no confirmable surname, so capped at B rather than a fully named A-grade contact. MX ok (mxthunder).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Mint Technology'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kiaora@mint.net.nz'));
