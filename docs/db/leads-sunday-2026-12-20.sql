-- Sano Sunday lead burst 2026-12-20 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 3 | A: 1 | B: 2
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 1 (33%) | Education: 1 (33%) | Hospitality: 1 (33%) | Clinic/Other: 0 (0%)
-- NOTE: B-grade share is 2/3 (67%), well above the ~20% cap - this is only batch 1, expect this to
--   come down as more A-grade supply is found tonight; don't pad further B without matching A.
-- Ground covered by prior Sunday runs (2026-10-11, 11-22, 11-29, 12-06, 12-13), per their summary
--   blocks - avoid re-treading: Takapuna, Parnell, Albany, East Tamaki, St Heliers, Newmarket,
--   Howick, Eden Terrace, CBD, Ponsonby, Mt Eden, Ellerslie, Avondale, Mt Albert, Three Kings,
--   Panmure, Glen Innes, Pukekohe, Papakura, Takanini, Drury, Grey Lynn, Devonport, St Johns, Botany,
--   Manukau, Mangere, Otahuhu, Papatoetoe, Onehunga, Birkenhead, Grafton, Epsom, Morningside,
--   Rosedale, Wairau Valley, Hobsonville, Herne Bay, Gulf Harbour, Browns Bay/Milford/Glenfield,
--   Henderson, New Lynn, Te Atatu, Glen Eden, Massey, Westgate, Northcote, Mairangi Bay/Windsor Park,
--   Castor Bay, Kingsland, Sandringham, Mt Roskill, Blockhouse Bay, Remuera, Kohimarama, Mission Bay,
--   Meadowbank, Half Moon Bay, Highland Park, Hillcrest, Titirangi, Sunnynook, Totara Vale, Unsworth
--   Heights, Flat Bush/Ormiston, Birkdale/Beach Haven/Northcote Point, Pakuranga, Mangere Bridge,
--   Favona, Otara, Te Atatu South, Ranui, Swanson, Stonefields, Mount Wellington, Kumeu, Huapai,
--   Riverhead, Waimauku, Manurewa, Clendon, Sunnyvale, Waiheke Island, Silverdale, Orewa,
--   Whangaparaoa, Red Beach, Warkworth, Matakana, Howick village, Wynyard Quarter/Viaduct, Royal Oak,
--   One Tree Hill, Glen Innes.
-- 2026-12-13 file wrap-up noted the easy-to-moderate ground for this toolset (own-site-published
--   email + named decision-maker) is thinning hard campaign-wide, especially Hospitality (0-for-11
--   forks on its last night). NZ Companies Office director register and Education Counts ECE
--   licensee directory are both confirmed Cloudflare/JS-blocked - do not retry. NZ Law Society
--   register, ACENZ, NZIA practice directories work well as official sources for Offices.
--   Recommended fresh angles for tonight: trade/flight/driving training centres as a NEW Education
--   niche (not yet tried); larger independent cafes (15+ staff) as a NEW Hospitality niche (not yet
--   tried as its own angle, vs restaurants/bars/venues which are heavily mined); outer-fringe
--   suburbs not yet logged above (Waiuku, Tuakau, Helensville, Kaukapakapa, Point Chevalier,
--   Glendowie, Omaha, New Windsor, Hillsborough, Avondale business park, Royal Oak offices).
-- Batch log:
-- Batch 1 (16:05 NZT firing, 3 parallel research forks: Offices in outer-fringe suburbs, Education via
--   trade/flight/driving training (new niche), Hospitality via larger independent cafes (new niche)):
--   yield was thin after coordinator dedup/verification - several fork-reported candidates turned out
--   to be exact duplicates already sitting A-grade in prior unmerged branch files (Ambler Cafe & Bistro
--   = 'Ambler' already in 11-29; Browne St = 'Browne Street' already in 11-22; PassRite Driving Academy
--   already in a prior file under a different email) - correctly caught by the coordinator's
--   cross-branch exclusion list even though the forks' own in-context dedup missed them. Two more
--   candidates were downgraded on independent re-verification: Franklin Law (Waiuku) was DROPPED
--   entirely - the fork claimed a Waiuku office matching Gold Legal's address, but a direct fetch of
--   franklinlaw.co.nz confirms only Pukekohe and Papakura offices (both already-swept suburbs), no
--   Waiuku location anywhere on the firm's own site, so the claimed address could not be trusted; The
--   Point Early Childhood Centre (Point Chevalier) was downgraded A->B - the fork sourced the centre
--   director's surname "Mildon" from a third-party MOE Gazette vacancy ad, but the centre's own site
--   (independently re-fetched) names only "Toni" with no surname, matching this campaign's established
--   precedent (Kindy Cottage, The Grange, etc.) of capping first-name-only contacts at B; also corrected
--   the street number from 16 to 14 Buxton Street per the site's own schema.org data. DRK Chartered
--   Accountants Ltd was dropped as an exact company-name duplicate already in a seed file. Net new this
--   batch: 1 A-grade Offices (Gold Legal Ltd, Waiuku - email independently re-decoded from the firm's
--   own Cloudflare-obfuscated markup, confirmed a.gold@goldlegal.co.nz), 1 B-grade Education (The Point
--   Early Childhood Centre, Point Chevalier), 1 B-grade Hospitality (Bungalo Cafe, Birkenhead). Dry
--   suburbs/niches recorded by the forks for next batch to avoid repeating: Tuakau (fully dry, no
--   office businesses findable at all), Kaukapakapa (not a real standalone commercial suburb - all
--   hits resolve to Helensville/Warkworth), Omaha (search swamped by Omaha, Nebraska), New Windsor
--   (industrial/warehousing, not office tenants), Hillsborough offices (real addresses, zero web
--   presence), Royal Oak offices (thin, mostly chains), Avondale business park (Coverstaff Recruitment
--   found but is a 4+ branch chain), flight schools at Ardmore (no named contact/email reachable),
--   ETCO/E-tec/ICE trade training (all rolled into the multi-site Skills Consulting Group, too
--   corporate/chain-like to pin down), NZ Welding School (confirmed 3+ site chain), independent driving
--   instructors (no email at all, only third-party aggregator phone numbers), Waiuku/Tuakau/Helensville
--   ECE centres (genuinely independent candidates found but no discoverable email within budget - worth
--   a direct site-by-site follow-up), Hillsborough/Northcote/New Lynn/Mt Wellington/Panmure/Royal Oak
--   hospitality (no named contact, no website, or venue run by a centralised management/group company -
--   Star Group, Heritage Hotel Management, Sidart group venues all correctly excluded as chain/managed
--   risk). NZ Law Society register confirmed blocked to WebFetch/curl (Incapsula bot protection) -
--   register-sourced facts need corroboration against the firm's own site, as the Franklin Law
--   correction above shows why. Next batch: try Waiuku/Tuakau/Helensville ECE centres directly (named
--   owners already surfaced, just need the email-finding step); a second attempt at the NZQA PTE
--   register for trade training; and push Clinic/Other (still at 0%) for a standout pickup.

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Gold Legal Ltd', 'Law firm (barristers & solicitors)', 'https://www.goldlegal.co.nz', 'approx 6-8', '74 Queen Street, Waiuku, Auckland', 'Asta Gold', 'Director - Barrister & Solicitor', 'a.gold@goldlegal.co.nz', '09 235 0440', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent law firm, real street-front office in Waiuku town centre (also a Pukekohe branch) - 2 sites, under the chain threshold. Director Asta Gold named with role on the firm''s own About Us page (https://www.goldlegal.co.nz/about-us/). Email independently re-decoded from the firm''s own Cloudflare email-protection markup on that same page (not guessed) - confirmed a.gold@goldlegal.co.nz. MX ok (goldlegal-co-nz.mail.protection.outlook.com). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Gold Legal Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('a.gold@goldlegal.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Point Early Childhood Centre', 'Education - early childhood / childcare centre', 'https://www.thepointchildcare.co.nz', NULL, '14 Buxton Street, Point Chevalier, Auckland', NULL, NULL, 'hello@thepointchildcare.co.nz', '09 846 4118', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Education. Independent, single-site, family-run ECE centre (3 rooms). Centre director is named only as "Toni" (first name only) on the centre''s own About page - no surname published there, so capped at B rather than taking a surname from a third-party MOE Gazette vacancy ad. Email independently re-verified via WebFetch on the centre''s own Contact page (hello@thepointchildcare.co.nz), MX ok (mta.hosts.net.nz). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Point Early Childhood Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@thepointchildcare.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Bungalo Cafe', 'Hospitality - larger independent cafe', 'https://www.bungalo.co.nz', NULL, '96 Mokoia Road, Birkenhead, Auckland', NULL, NULL, 'info@bungalo.co.nz', '09 480 2819', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Hospitality. One of Birkenhead''s busiest independent cafes per its own job listing (describes a fast-paced daytime kitchen requiring staff able to supervise junior team members), single site, no group affiliation found. No owner/manager named anywhere on the site, so capped at B. Email confirmed via mailto link on the business''s own homepage, MX ok (mail.bungalo.co.nz). Would benefit from a follow-up phone call to get a named decision-maker before outreach.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Bungalo Cafe'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@bungalo.co.nz'));
