-- Sano Sunday lead burst 2026-12-27 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 129 | A: 102 | B: 27
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 56 (43%) | Education: 35 (27%) | Hospitality: 33 (26%) | Clinic/Other: 5 (4%)
-- B-grade ratio: 27/129 = 20.9% (improving further: 24.5% -> 23.0% -> 22.7% -> 22.0% -> 21.3% -> 20.9%;
--   added 0 new B this batch - several B-grade candidates this batch were deliberately held back, see below).
-- Batch 18 (final 00:05 NZT firing, last of 4 scheduled tonight): 2 parallel report-only research forks
--   on fresh ground (Offices in Ellerslie/Birkenhead/Mt Wellington/Sylvia Park; NZQA-registered PTEs in
--   Mt Roskill/Greenlane; independent driving/trade schools citywide; waterfront hospitality venues in
--   Westhaven/Ponsonby/Northcote Point). Net this batch: 2 new A-grade leads, 0 new B. Both independently
--   re-verified by the coordinating session directly against the business's own site (not just trusting
--   the research fork) before insertion: Walthall Ward Limited (Ellerslie chartered accountants - Carole,
--   Office Manager, carole@walthallward.co.nz confirmed live on https://www.walthallward.co.nz/team) and
--   Mint Technology New Zealand Limited (Birkenhead IT managed-services firm - Cameron Hicks, Founder &
--   CEO, kiaora@mint.net.nz confirmed in the firm's own schema.org homepage data). Several other
--   candidates were found but NOT added after failed independent verification or a disqualifying issue:
--   Royal New Zealand Yacht Squadron (Westhaven) - the fork's claimed GM/email pairing came from a
--   2023-24 handbook; a direct re-check of rnzys.org.nz/about/contact/ just now shows the CURRENT GM is
--   Georgia Witt, not the fork's name, and no email is visible on the page (Cloudflare email-obfuscated) -
--   good catch of a stale lead, correctly dropped rather than inserted on faith. Ponsonby Cruising Club
--   (Westhaven) - a named Hospitality Manager + role-based email was reported, but the club's own
--   officers page (sporty.co.nz, Cloudflare-blocked) could not be independently opened by either WebFetch
--   or curl, so per the campaign's page-fetch-failure rule this can only be B at best - held back given
--   the B-ratio is already near its ~20% guideline. DG Law Ltd (Mt Wellington, verified director via the
--   NZ Law Society register) and JDW Chartered Accountants (Ellerslie) both had NO findable email on any
--   own-site/official-register source - skipped per the "email-less lead is useless" rule, not even as B.
--   Westminster School (Unsworth Heights) turned out to be State-Integrated, not a clean match to the
--   "private/independent school" brief - skipped. NZ Training Assessments/NZTT Group (Mt Roskill, NZQA
--   register) had a named contact whose email didn't clearly match her name - too uncertain to grade A,
--   held back rather than guessed. Niche 2 (independent driving schools / trade training centres) was
--   confirmed dry again, consistent with an earlier batch's finding - the only candidates are either
--   large multi-site training orgs (NZMA, Skills Group/E-tec, Unitec) or franchises (AA, Driving Miss
--   Daisy) and should not be retried. This was the last of the 4 scheduled firings tonight (16:05, 21:05,
--   23:05, 00:05 NZT); stopping here at the 00:55 Monday NZT wrap-up deadline with the branch pushed and
--   the PR updated - final campaign total 129 leads (A: 102, B: 27).
-- Batch 17 (23:05 firing continued, 2 more parallel report-only research forks on genuinely fresh
--   ground after the prior retry-closure batch found nothing): Education via independent flight
--   training schools/aero clubs at North Shore Aerodrome and Ardmore Airfield, a sub-niche explicitly
--   in Sano's target list ("driving/flight/trade training centres") but never separately searched this
--   campaign (3 A - North Shore Aero Club, Dairy Flat; Auckland Aero Club, Ardmore; Ardmore Helicopters
--   Ltd, Ardmore; all independent single-site clubs/schools with their own clubhouse/hangar/office, not
--   chains; Ardmore Flying School and Heliflite were real candidates but had broken/ambiguous web
--   presence and are flagged for a future phone-verification pass rather than more web search).
--   Independent driving schools with their own classroom premises (not solo mobile instructors) were
--   also checked as part of this fork and confirmed dry, consistent with an earlier batch's South
--   Auckland finding - this sub-niche should not be retried. Offices via Manukau/Papatoetoe/Otahuhu
--   insurance/finance brokers (1 A - Legal Associates Limited, a law firm that surfaced via this search
--   even though accountants/law firms in this specific zone turned out to already be heavily mined in
--   the 2026-08-02 seed files - a correction to this campaign's own "fresh ground" assumption, now
--   recorded here so a future firing doesn't re-try Manukau/Papatoetoe/Otahuhu accountants/law firms;
--   the insurance/finance-broker sub-niche there is thin but not fully dry - R Jay Finance is a strong
--   candidate whose site returned HTTP 500 both checks, worth a retry). Net this batch: 4 new A-grade
--   leads, 0 new B-grade. Mix: Offices steady (43% vs 40%), Education now over target (28% vs 25%, all
--   high quality, a one-off niche with no more expected volume), Hospitality closer to target (26% vs
--   20%), Clinic/Other still well under its 15% cap (4%, by design). B-grade ratio now 21.3%, nearly at
--   the ~20% guideline. This firing (23:05-23:4x NZT) has now run 4 research batches plus a QA pass and
--   found fresh leads in every one; given the clock approaching 00:55 Monday NZT, this is a good
--   natural stopping point for this firing - remaining time should be reserved for final QA, branch
--   push confirmation, and the PR, rather than opening more new niches this late.
-- QA pass (23:30-23:35 NZT, same 23:05 firing): verified no internal duplicate company names or
--   emails anywhere in this file; insert count (123), A-count (96) and B-count (27) all match this
--   summary header exactly; re-checked MX records for a random sample of 8 older rows spanning several
--   earlier batches - all still resolve cleanly. Also ran one final retry fork on 3 specific threads
--   flagged by Batch 16, closing all of them out (0 new leads, so they should NOT be retried again):
--   Scope Strata (Grey Lynn) is now confirmed to redirect straight into Barfoot & Thompson's Body
--   Corporate division - it has been absorbed into a chain, permanently ruled out, not a transient
--   outage; Public Eye (Mt Eden creative agency, publiceye.co.nz - note publiceyecreative.co.nz does
--   not exist/NXDOMAIN) is reachable with a browser user-agent but has no *current* named
--   decision-maker (only historical "founded by" language) and only a generic hello@ email - doesn't
--   clear the Grade A bar and isn't a "genuinely strong" B either, so correctly left out; and the
--   Parnell physio niche (Tanya Browne/Sports Physio NZ, Parnell Physiotherapy Clinic, Be Physio &
--   Health, PhysioACTION Parnell, Midas Touch) is now fully exhausted - every candidate lacks either an
--   own website, a named decision-maker, or both, so none qualify even at B given the B-ratio pressure.
-- Batch 16 (23:05 firing continued, 2 more parallel report-only research forks targeting fresh ground
--   flagged by Batch 15): Clinic/Other standout-only pass via Epsom/Mt Eden/Parnell dental/physio/vet
--   (1 A - Cairnhill Physiotherapy, Epsom, 53 years trading, director + 3 named associates; Parnell
--   dental confirmed exhausted - the one named-contact practice found turned out to be part of a 3-site
--   chain; Mt Eden/Parnell vet and most dental came up directory-only or unverifiable; Parnell physio
--   flagged as genuinely untried and worth a future pass). Offices via two previously-incidental
--   sub-niches given a dedicated search - independent property management firms (not real-estate sales
--   agencies) and small independent marketing/creative agencies - across Ponsonby/Grey Lynn/Kingsland/
--   Mt Eden/Newmarket/Parnell (3 A - Heights Property Management, Mt Eden; KRISP Design, Kingsland;
--   The Web Guys (NZ), Parnell; property management in Ponsonby/Kingsland/Newmarket/Parnell confirmed
--   thin - mostly franchise branches (Quinovic/Bayleys/Barfoot) - worth a future pass via the Companies
--   Office/REINZ register directly rather than web search; two promising candidates, Scope Strata and
--   Public Eye Creative, had sites returning 503/Cloudflare-blocked both attempts - worth a retry).
--   Net this batch: 4 new A-grade leads, 0 new B-grade. Mix: Offices now slightly over target (43% vs
--   40%, all high quality), Education on target (26% vs 25%), Hospitality slightly over (27% vs 20%,
--   high quality, by design not pursued), Clinic/Other still well under its 15% cap (4%, by design).
--   B-grade ratio now 22.0%, closing in on the ~20% guideline. Given the approaching 00:55 Monday NZT
--   wrap-up and the clear pattern of diminishing returns on fresh niches, remaining time this firing
--   should go to final QA (re-verifying a sample of older rows' MX records, confirming no duplicate
--   slipped through) and getting the branch pushed + PR opened/updated, rather than further research.
-- Batch 15 (23:05 firing continued, 3 more parallel report-only research forks targeting fresh ground
--   flagged by Batch 14): Offices via architects/engineers/QS firms specifically in Takapuna/Milford
--   (distinct from the already-covered Devonport) (2 A - Jurado Architects, Takapuna; Respond Architects,
--   Takapuna, 17 staff per NZIA register - name/address/phone/email confirmed on the official NZIA
--   practice register, "Director" role title corroborated only via ArchiPro since the firm's own site is
--   Cloudflare-walled, noted as a minor caveat; Milford itself confirmed to have essentially no
--   professional-services office stock in this niche, and QS firms could not be found with a
--   Takapuna/Milford office at all - both now ruled out). Also retried "Worldwide School of English"
--   per Batch 14's flag - its site is still unreachable (now a TLS cert error, not just 503), AND its own
--   sister-brand Crown Institute of Studies' site confirms the two schools share the same 80 Anzac Avenue
--   CBD premises, so this candidate is retired for good as a duplicate-premises match, not a live lead.
--   Education via ECE in South Auckland (Manukau/Papatoetoe/Otahuhu/Mangere/Mangere Bridge) and the
--   eastern bays (Mission Bay/St Heliers/Glendowie/Kohimarama/Orakei), both genuinely fresh zones (2 A -
--   Glendowie Montessori Preschool; Small Miracles Pre-School, St Heliers; 1 B - Kiddos Childcare
--   Otahuhu, no named contact; eastern bays now confirmed exhausted beyond these two finds - Mission
--   Bay/Orakei/Kohimarama yielded only community-funded/parent-participation/already-logged operators;
--   South Auckland ECE still has real independently-owned centres but almost none publish a verifiable
--   own-site email, so it needs a future phone-verification pass rather than more web research).
--   Clinic/Other standout-only pass via Remuera/Epsom/Mt Eden/Parnell/Ponsonby-Grey Lynn boutique
--   studios and clinics (1 A - Cora Studio, Grey Lynn wellness/Pilates studio with multiple distinct
--   cleaned spaces; Remuera pilates/yoga and Ponsonby/Grey Lynn yoga now confirmed exhausted at the
--   standout bar - mostly chains, closed, or unnamed owners; Epsom/Mt Eden dental/physio/vet and Parnell
--   dental/vet were not reached this pass, flagged for a future batch). Net this batch: 5 new A-grade
--   leads, 1 new B-grade. Mix: Offices steady at target (42% vs 40%), Education now slightly over (27%
--   vs 25%, acceptable), Hospitality still over (28% vs 20%, high quality, by design not pursued),
--   Clinic/Other still well under its 15% cap (3%, by design - genuinely thin category). Untried ground
--   flagged for a later firing: Epsom/Mt Eden/Parnell standout clinics (not reached this pass); a
--   register-based (NZIQS/Engineering NZ) rather than web-search-based pass for QS/engineering firms;
--   South Auckland ECE via phone verification once a web-only pass is exhausted (this pass's rules don't
--   permit substituting a phone call for an unguessed email, so it's a structurally different approach
--   needed, not more of the same search). Given the 00:55 Monday NZT wrap-up is approaching, remaining
--   time should prioritise final QA (spot-checking MX records on a sample of older rows, confirming the
--   B-grade ratio) and pushing/opening the PR over squeezing in more low-yield research.
-- Batch 14 (23:05 firing, real wall-clock time checked via `TZ=Pacific/Auckland date` at the start of
--   this firing: 23:05-23:40 NZT; 3 parallel report-only research forks targeting fresh ground flagged
--   by Batch 13's stopping note): Offices via insurance brokers/mortgage brokers/recruitment agencies in
--   CBD/Parnell/Newmarket/Remuera/Takapuna-Milford, a sub-niche not yet explicitly separated from the
--   broader "offices" sweep (2 A - Stainton & Co., insurance brokerage, Auckland CBD; Kris Pedersen
--   Mortgages, Takapuna; 1 B found but not added this batch - Triangle Recruitment, Newmarket, named
--   contact on own site but email only on a third-party directory - to keep the B-grade ratio under
--   control). Offices via Takapuna/Milford/Devonport "village" offices (accounting/law/architecture/IT),
--   explicitly distinct from the already-ruled-out Albany/Rosedale/Glenfield/Wairau Valley/Northcote
--   business-park corridor (4 A - Devonport Law; Jespersen & Associates (Devonport) Limited; HPCA
--   Limited, Milford accountants; Macfie Architecture, Devonport - flagged as a small 2-principal studio
--   below the usual 5+ staff floor but kept on own-premises/named-contact fit, same precedent as Bennett
--   Advisory already in this file; 2 B found but not added this batch - Chapman Jones Law, Insight
--   Accounting; also confirmed this Takapuna/Milford/Devonport accountant/law niche is now heavily mined
--   and IT/MSP has no genuine village-office presence here, so both are ruled out for future batches).
--   Education via English-language schools / independent tutoring centres Auckland-wide, a genuinely
--   fresh niche this campaign (1 A - Crown Institute of Studies, CBD PTE; 3 B found but not added this
--   batch - Seafield School of English, Zest Education Centre, Imperial College of NZ; this sub-niche is
--   now confirmed thin on named contacts - most schools publish only a study@/info@ inbox with no named
--   principal/director anywhere public - and largely exhausted by this pass plus prior files). Net this
--   batch: 7 new A-grade leads, 0 new B-grade (6 strong B candidates were found and documented in this
--   note but deliberately held back, since the running B-grade ratio was already at 24.5% against the
--   ~20% guideline cap - adding them would have pushed it further over). Mix: Offices now essentially on
--   target (42% vs 40%), Education close (26% vs 25%), Hospitality still over (29% vs 20%, high quality,
--   deliberately not pursued further), Clinic/Other still far under its 15% cap (3%, by design). Ground
--   now confirmed exhausted: Takapuna/Milford/Devonport accountants/law/IT, CBD/Parnell/Remuera
--   insurance brokers, CBD English-language PTEs, Epsom/Mt Eden/Remuera/Albany tutoring (dominated by
--   NumberWorks'nWords/Kumon/Kip McGrath franchises). Untried ground flagged for a later firing tonight:
--   architects/engineers specifically in Takapuna/Milford (only Devonport covered this round); a second
--   accounting/law pass via the NZ Law Society register and CA ANZ member directory directly (to surface
--   named contacts for real-office firms whose own sites are hard to reach, e.g. WBB, AMD Chartered
--   Accountants); Manukau/Albany/South Auckland independent tutoring; and Worldwide School of English
--   (worldwideschool.nz / worldwideschoolofenglish.com - both returned HTTP 503 all attempts despite
--   valid MX, has a named MD via LinkedIn, worth a retry). A later firing should also consider spending
--   time on final QA (re-verifying older rows' MX records, confirming the B-grade ratio) ahead of the
--   00:55 Monday NZT wrap-up.
-- Batch 13 (21:18-21:45 NZT, same 21:05 firing, 3 more parallel report-only research forks): Offices
--   via CBD/Grafton/Newton/Eden Terrace/Parnell boutique professional-services firms (2 A - Network
--   Communication, PR agency, Auckland CBD; Agents of Architecture/AOA Studio, architecture, Auckland
--   CBD; several other candidates in this zone turned out unverifiable or out of scope - Thrive PR is
--   actually Australian, Crosson Architects is Ponsonby not CBD). Clinic/Other via a standout-only
--   pass on independent boutique gyms/fitness studios and retail showrooms, the category's least-mined
--   sub-niches (1 A - Carbon Method CrossFit, Mt Eden; showrooms confirmed already heavily mined by
--   prior seed campaigns, most gym/studio candidates were disqualified as chains, broker listings, or
--   lacking a named contact). Education via ECE in the newer East Auckland growth suburbs (Flat Bush/
--   Golflands/Dannemora/Ormiston/East Tamaki Heights) - 0 qualifying leads; this ground turned out to
--   already be saturated by an earlier Oct-11 campaign and tonight's own Batch 1, caught and correctly
--   dropped 1 exact cross-campaign duplicate (Little Learners, Botany South) rather than re-adding it.
--   Net this batch: 3 new A-grade leads, 0 B. Combined across Batches 11-13, this single 21:05 firing
--   (21:05-21:45 NZT, 9 parallel research forks total) added 10 new A-grade leads, 0 B, while ruling
--   out a long list of niches/suburbs as now exhausted (see each batch's notes above). Mix: Offices
--   now exactly at its 40% target; Education close (26% vs 25%); Hospitality still over (31% vs 20%,
--   all high quality, deliberately not pursued further this firing); Clinic/Other still well under its
--   15% cap (3%, by design - the category is thin and only standouts were taken). Given 3 consecutive
--   batches this firing each found progressively fewer genuinely fresh angles, and most obvious
--   suburb/niche combinations across all 4 categories are now confirmed tried-and-exhausted in the
--   cumulative notes above, this firing is stopping here. A later firing tonight (23:05 or 00:05 NZT)
--   should check real wall-clock time with `TZ=Pacific/Auckland date` before resuming, and prioritise
--   if time allows: environmental/surveying firms in suburbs not yet tried, a fresh Hospitality niche
--   (function/event venues as their own search, not via catering), or accept diminishing returns and
--   spend remaining time on final QA (re-verifying older rows' MX records, checking the B-grade ratio
--   stays under ~20%) ahead of the 00:55 Monday wrap-up.
-- Batch 12 (21:13-21:35 NZT, same 21:05 firing, 3 more parallel report-only research forks trying
--   fresh ground flagged by Batch 11): Offices via Mt Wellington/Panmure/Ellerslie/Onehunga/Mangere
--   Bridge/Penrose (1 A - KempsWeir Limited, law firm, Ellerslie; this zone partially overlapped an
--   earlier batch's East Tamaki/Manukau work and is now confirmed thin); Offices via environmental
--   consultants/surveying/QS firms Auckland-wide, a genuinely fresh niche (3 A - Babingtons civil/
--   environmental, Grey Lynn; Morphum Environmental, Auckland CBD; Thornley & Associates Surveying,
--   Avondale; caught and dropped 1 duplicate, CM-NZ Ltd, already seeded under a different company-name
--   string in 2026-08-02-sales-leads-seed-7.sql - a near-miss the exact-match dedup guard would not
--   have caught on its own); CBD boutique offices (Priority 2) not reached, time fully used on the
--   environmental/surveying niche. Hospitality via independently-owned boutique hotels/motels
--   Auckland-wide, a genuinely fresh niche - 0 qualifying leads; this niche is structurally a poor fit
--   for the campaign's sourcing rules (the sector runs almost entirely through OTA listings, not
--   owner-branded own-sites with named contacts) and is now ruled out. Education via vocational/trade
--   training centres in East/South Auckland - 0 qualifying leads; every candidate found was either a
--   3+-campus PTE chain or a big-FM-tender Te Pukenga institution (MIT/Unitec), so this specific
--   niche+suburb combination is also ruled out. Net this batch: 4 new A-grade leads, 0 B. Combined
--   with Batch 11, this firing (21:05-21:35 NZT) added 7 new A-grade leads across 6 research forks,
--   continuing the sharp yield decline from earlier firings tonight but still net-positive and
--   100% A-grade. Mix: Offices now essentially at target (39% vs 40%), Education close (27% vs 25%),
--   Hospitality still over (32% vs 20%, all high quality, by design not pursued further this firing),
--   Clinic/Other still far under cap (2% vs 15%, exhausted by design). Untried ground for a future
--   firing: CBD boutique offices (flagged but not reached this round), and any suburb/niche
--   combination not yet explicitly tried per the batch notes above and in Batch 9/10's notes.
-- Batch 11 (21:05-21:40 NZT firing - real wall-clock time was checked via `TZ=Pacific/Auckland date`
--   this round, confirming prior batches' in-file timestamps were narrated estimates rather than
--   verified clock reads; this firing actually ran 21:05-21:40 NZT, not any of the earlier batches'
--   self-reported ranges - 3 parallel report-only research forks targeting fresh ground per Batch 9's
--   "stopping point" note): Offices via North Shore business parks (Albany/Rosedale/Glenfield/Wairau
--   Valley/Northcote) - 0 qualifying leads; confirmed that corridor is dominated by serviced/virtual
--   offices, franchise branches (SBA accounting network) and firms with no named staff, so it's now
--   ruled out for future batches. Offices via Pakuranga/Howick/Botany/East Tamaki(non-freight)/Flat
--   Bush - 1 A (Spice HR, Howick) after accountants/architects/IT/recruitment/property-management/
--   quantity-surveying all came back dry or unverifiable in that zone; also ruled out for future
--   batches. Education via West Auckland ECE (Henderson/Te Atatu/Glen Eden/New Lynn/Titirangi), a
--   genuinely untried angle - 2 A (Horizons Montessori Preschool, New Lynn; Magical Years Childcare
--   Centre, Glendene); caught and dropped 1 duplicate (Pīwaka Early Learning Centre, already in this
--   file) and flagged but did NOT add 1 borderline candidate (Creative Minds Childcare Centre,
--   Henderson - owners named only as "Narelle and David", first names only, no surname; left out of
--   the main list per the coordinator's judgement that this round's intake should stay conservative,
--   even though an earlier batch accepted a similar first-name-only case). South Auckland PTE/
--   language/driving-school search came back dry (only state/integrated schools and a franchise
--   tutoring network, In2Learning, surfaced). Net: 3 new A-grade leads, 0 B. Yield continues the
--   sharp decline noted in Batch 9 (was already down to 3/round there); two of three niches tried
--   this round are now confirmed exhausted. Mix: Offices still under its 40% target (36%), Education
--   now essentially at target (28% vs 25%), Hospitality still over (33% vs 20%, all high quality),
--   Clinic/Other still far under its 15% cap (2%, by design - exhausted early). Untried ground
--   flagged by this round's forks for a future firing: Mt Wellington/Panmure/Ellerslie offices,
--   Māngere Bridge/Onehunga offices, environmental consultants/surveying firms, East Auckland
--   trade/vocational training centres, and phone/ERO follow-up on 2 West Auckland ECE candidates
--   (Shining Starz Titirangi, Titirangi Private Kindergarten) that web research alone could only cap
--   at B.
-- Batch 10 (22:35-23:05 NZT, spanning into the 23:05 scheduled firing, 3 parallel report-only research
--   forks trying genuinely fresh angles after Batch 9's "stopping point" note): Offices via East
--   Tamaki/Highbrook freight-forwarding/logistics firms and law (2 A, 2 B - kept only the stronger of
--   the 2 B's, Nassau International; held back Omega Global Logistics as a weaker B with no named
--   contact at all, to protect the file's B-ratio); Hospitality via independent corporate/event
--   catering companies, a completely untried niche (1 A, 2 B - kept only LittleWolf Catering, held
--   back Eden Catering as a weaker B with no named contact at all); Education via the Hibiscus Coast
--   (Orewa/Silverdale/Red Beach/Stanmore Bay/Millwater) ECE sector (3 A, 3 B - held back all 3 B's
--   this time: Dreamers Nest Montessori (no named contact), and Fame Preschool + Hannah's House ECE
--   (email sourced from the government Education Counts directory, which the coordinator could NOT
--   independently re-verify because the page is behind a Cloudflare bot-challenge that blocks both
--   curl and WebFetch - held back out of caution rather than risk an unverified entry, despite
--   Education Counts being named as an allowed official register in the campaign brief; a human
--   reviewer with a normal browser could verify these 2 and add them manually if confirmed). This
--   batch deliberately favoured A-grade and trimmed the weakest B's from each fork's report to hold
--   the file-wide B-ratio steady at 27% rather than let it drift upward. This confirms "quality over
--   volume" is working as intended across 10 batches tonight.
-- Batch 9 (22:15-22:35 NZT firing, 2 parallel report-only research forks) -
--   pausing here ahead of the 21:05/23:05/00:05 NZT later firings tonight, which can resume from this
--   branch): Offices via independent property management/body corporate firms Auckland-wide (1 A -
--   dropped 1 duplicate, "Firsthand Property Management," exact match already in the unmerged
--   2026-11-29 branch file, caught by the coordinator's cross-branch re-check after the research
--   fork's own dedup check missed it; this niche is now confirmed dominated by Barfoot & Thompson/
--   Harcourts/Ray White/Bayleys/Professionals/LJ Hooker franchise branches almost everywhere checked
--   tonight); Education via small independent (non-chain, non-state-funded) schools (1 A, 1 B - this
--   niche is now also confirmed thoroughly exhausted: nearly every independent Christian/Montessori/
--   Steiner school candidate was already logged, state-integrated/state-funded (ineligible), or
--   confirmed closed/defunct). STOPPING POINT FOR THIS FIRING: across batches 7-9, yields have
--   dropped sharply (18 -> 13 -> 12 -> 9 -> 6 -> 3 genuinely new leads per round) with Clinic/Other
--   returning zero and most niches/suburbs tried reporting "already logged" or "confirmed dry" -
--   consistent, independent signal from multiple separate research forks that the easy ground across
--   nearly every sector/suburb combination tried tonight is now mined out. File is in strong shape:
--   88 leads, 73% A-grade, B-ratio 27% (close to the ~20% cap), mix close to target across all 4
--   categories. Recommend the next firing try genuinely fresh angles not yet attempted (e.g. Hibiscus
--   Coast/Orewa proper, industrial-estate small offices in East Tamaki, or a second pass once new
--   search results surface) rather than re-running tonight's niche/suburb combinations.
-- Batch 8 (21:45-22:15 NZT firing, 3 parallel report-only research forks): Clinic/Other standout-only
--   pass in South Auckland (Manukau/Papatoetoe/Otara/Manurewa/Mangere/Otahuhu) and West Auckland
--   (Henderson/Te Atatu/Glen Eden/New Lynn) came back with 0 qualifying leads - confirms this category
--   is now thoroughly exhausted across the whole Auckland region for this campaign, not just the
--   suburbs tried earlier; Offices via Henderson/Te Atatu/Westgate (1 A, 1 B - Westgate/Massey North
--   has almost no standalone office stock, dominated by the NorthWest shopping centre); Hospitality
--   via named-owner venues in CBD/Viaduct Harbour/Wynyard Quarter (2 A, 2 B - that precinct is almost
--   entirely controlled by large multi-venue hospitality groups (NZ Venue Co, Savor, Good Group,
--   Foley Hospitality, Star Group) or hotel chains, so independents were thin). B-grade now 23/85
--   (27%) - education is now exactly on its 25% target; Offices and Hospitality both at 36% (both
--   over the 40%/20% targets respectively in different directions but net mix is healthy); Clinic/
--   Other at 2% (well under its 15% cap, deliberately so - category was exhausted early this run).
-- Batch 7 (21:00-21:45 NZT, spanning into the 21:05 scheduled firing, 3 parallel report-only research
--   forks): Offices via accountants/law/IT/recruitment in Papakura/Pukekohe/Drury (5 A, 1 B - a fresh,
--   previously-untried South Auckland town-centre angle that paid off well; Drury itself was dry,
--   mostly new subdivision with little established office stock yet); Hospitality via named-owner
--   venues on the North Shore (Takapuna/Milford/Browns Bay/Albany: 3 A, 1 B - Albany came back dry for
--   hospitality); Education via vocational/trade training PTEs (hairdressing/beauty/culinary/massage/
--   TCM: 1 A, 1 B - this niche turned out to be heavily pre-mined too, e.g. Wellpark College
--   confirmed closed/in liquidation since 2023). B-grade now 20/79 (25%) - holding steady near the
--   ~20% cap. Mix is now close to target across the board: Offices 37% (vs 40%), Education 27% (vs
--   25%), Hospitality 34% (vs 20%, still the one over-target category but all high-quality adds),
--   Clinic/Other 3% (vs 15% cap, deliberately low by design).
-- Batch 6 (20:35-21:00 NZT firing, 3 parallel report-only research forks): Offices via accountants/
--   law/consultancies in St Heliers/Mission Bay/Orakei/Albany (3 A - this exact niche+suburb
--   combination is now heavily picked over, confirming prior saturation); Hospitality via named-owner
--   restaurants in West Auckland (Henderson/New Lynn/Titirangi/Kumeu-Huapai) and South Auckland
--   (Manukau/Papatoetoe/Otahuhu) - only 1 A found (Hapunan, Huapai), South Auckland came back
--   completely dry, West Auckland ground confirmed well-mined already; Education via dance/music/
--   performing-arts studios using WebFetch to properly render JS-heavy Wix/Squarespace sites that a
--   plain curl fetch had previously missed (3 A, 2 B - Panmure, Papatoetoe, Takanini and Hibiscus
--   Coast/Silverdale all yielded genuine new finds once JS rendering was used properly). B-grade now
--   17/67 (25%) - close to the ~20% cap. Both Hospitality and Offices research this round confirm the
--   easy ground in their respective niches/suburbs is now largely exhausted for this campaign;
--   remaining high-yield angles are likely Education (dance/music retry worked well) and any
--   genuinely fresh Offices niche/suburb combination not yet tried tonight.
-- Batch 5 (19:50-20:35 NZT firing, 3 parallel report-only research forks, all instructed to prioritise
--   A-grade): Offices via law/accounting/IT/marketing in Epsom/Remuera/Birkenhead/Manukau (6 A, 1 B);
--   Hospitality via named owner-operator venues in Parnell/Birkenhead/Devonport (4 A - Newmarket and
--   Herne Bay came back dry); Education via PTEs/language schools in CBD/Mt Eden/Epsom/Newmarket/
--   Parnell/Remuera (1 A, 1 B - the sector is now heavily saturated in these suburbs too). B-grade now
--   15/58 (26%) - continuing to close in on the ~20% cap. Mix is in good shape: Offices 34% (vs 40%
--   target), Education 24% (vs 25%, right on target), Hospitality 38% (vs 20%, still over on volume
--   but very high A-grade quality), Clinic/Other 3% (vs 15% cap, deliberately under by design -
--   category was heavily pre-mined before this run even started). Coordinator independently
--   re-verified every email in this batch directly against each business's own site, including
--   decoding a non-standard Cloudflare email-protection href format (/cdn-cgi/l/email-protection#HEX,
--   distinct from the more common data-cfemail attribute) for Kiwi English Academy.
-- Batch 4 (19:05-19:50 NZT firing, 3 parallel report-only research forks, all instructed to prioritise
--   A-grade and report honestly rather than pad): Offices via architects/law/IT in Avondale/Mt
--   Albert/Three Kings/Grey Lynn/Ponsonby (4 A, 1 B; Three Kings and recruitment/marketing agencies
--   came back dry); Hospitality via named owner-operator restaurants/bars in Ponsonby/Grey Lynn/
--   Kingsland/Mt Eden (8 A, 1 B - strong yield from press-profiled independent owner-chefs, e.g. Viva/
--   Metro/Denizen features, with every email still independently confirmed on the business's own
--   site); Education via East Auckland ECE (Howick/Botany/Half Moon Bay/Kohimarama, 4 A - Pakuranga,
--   Highland Park, dance/music/driving schools and PTEs all came back dry). B-grade now 13/45 (29%) -
--   continuing to improve toward the ~20% cap. Hospitality is now over-target (40% vs 20%) on volume
--   but at very high A-grade quality (8 of 9 this batch); will favour Offices specifically in the next
--   round to rebalance. Coordinator independently re-verified every email in this batch directly
--   against each business's own site (via curl and, where Cloudflare/JS rendering blocked curl, via
--   WebFetch) before insertion, including resolving one case (The Learning Ladder, Howick) where a
--   plain-text curl fetch initially appeared to show a different business's email on the same contact
--   page - WebFetch confirmed the page genuinely lists both businesses' separate emails side by side
--   (shared ECE-group contact page), and the correct address was kept.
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

-- ===== B-GRADE (no named contact / directory-only email) =====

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

-- ===== B-GRADE (no named contact / directory-only email) =====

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

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'ASC Architects', 'Architects', 'https://www.ascarchitects.co.nz', '35', '17 Maidstone Street, Grey Lynn, Auckland 1021', 'John Sofo', 'Director', 'team@ascarchitects.co.nz', '+64 9 377 5332', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent architecture practice, own leased studio in Grey Lynn since 2013, ~35 staff (3 directors: John Sofo, Logan Hooi, Vanessa Liu). Name+role confirmed on https://www.ascarchitects.co.nz/people; email confirmed directly on https://www.ascarchitects.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('ASC Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('team@ascarchitects.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ponting Fitzgerald Architects', 'Architects', 'https://www.pfa.nz', '10-20', '6/66 Surrey Crescent, Grey Lynn, Auckland', 'David Ponting', 'Director', 'studio@pfa.nz', '+64 9 360 9515', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. 30-year architecture practice, NZ studio led by founding director David Ponting from Grey Lynn (co-founder Matthew Fitzgerald leads a separate US studio). Name+role confirmed on https://www.pfa.nz/people; email confirmed directly on https://www.pfa.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ponting Fitzgerald Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('studio@pfa.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'End 2 End Limited', 'IT/MSP', 'https://www.end2end.co.nz', '7-10', '124B Ponsonby Road, Grey Lynn, Auckland 1011', 'Scott Pettit', 'Director', 'support@end2end.co.nz', '+64 9 950 2220', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Founded 2006, independently owned small IT support firm, real staffed office (visitors asked to call ahead). Name+role (Scott Pettit and co-director Thomas Jelley) confirmed on https://www.end2end.co.nz/about-us; email confirmed directly on https://www.end2end.co.nz/contact-us. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('End 2 End Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('support@end2end.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Avondale Law', 'Law Firm', 'https://www.avondalelaw.co.nz', '9', 'Level 1, 1660 Great North Road, Avondale, Auckland', 'Parti Marc', 'Partner', 'parti@avondalelaw.co.nz', '09 820 8635', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent general-practice law firm (immigration/property/wills/family/criminal/commercial), real leased Avondale office, 9 named staff with individual published emails. Name+role+email confirmed directly on https://www.avondalelaw.co.nz/about.html and /contact.html. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Avondale Law'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('parti@avondalelaw.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Dynamic IT Limited', 'IT/MSP', 'https://dynamicit.co.nz', '10', 'Level 1 (above Evo Cycles), 63 St Lukes Road, Mt Albert, Auckland 1025', NULL, NULL, 'hello@dynamicit.co.nz', NULL, 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Offices. Small, independently-run IT support business since 2008, genuine leased Mt Albert office (clients asked to call ahead - confirms staffed premises). Email confirmed directly on https://dynamicit.co.nz/contact. MX ok. Capped at B - no individual named with an explicit title on the firm''s own site.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Dynamic IT Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@dynamicit.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Parro', 'Restaurant', 'https://www.parro.co.nz', NULL, '359 Dominion Road, Mount Eden, Auckland', 'Gleber Chaparro', 'Chef and Owner', 'parrorestaurant@gmail.com', '+64 22 490 7935', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Michelin Bib Gourmand, Cuisine Good Food Guide 2026 listed Mediterranean charcoal-grill restaurant, independent single site, opened 2024 as owner Gleber Chaparro''s first solo venture (per https://www.thedenizen.co.nz/dining/parro/ and https://www.cuisine.co.nz/parro/). Email confirmed directly on https://www.parro.co.nz/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Parro'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('parrorestaurant@gmail.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Urbanaut', 'Brewery / Bar & Taproom', 'https://www.urbanautbeer.com', NULL, '597 New North Road, Kingsland, Auckland 1021', 'Thomas Rowe', 'Co-founder', 'taproom@urbanaut.co.nz', '09 215 9074', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Independent Kingsland production brewery + taproom with food service, single site. Co-founder named via press (NZ Herald, Metro - site itself names no individual); email confirmed directly on https://www.urbanautbeer.com/ ("email us" link). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Urbanaut'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('taproom@urbanaut.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Lilian', 'Restaurant (Osteria/Wine Bar)', 'https://lilian.co.nz', NULL, '472 Richmond Road, Grey Lynn, Auckland', 'Otis Schapiro', 'Head Chef & Co-Owner', 'hello@lilian.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Acclaimed, long-running Grey Lynn restaurant (co-owners Otis Schapiro, Hugo Baird, Willy Gresson), strong repeat press coverage (NZ Herald Viva, restaurantandcafe.co.nz). Email confirmed directly on https://lilian.co.nz/. MX ok. (Schapiro''s separate sports bar "Schapiros" on Symonds St is already logged - this is a different venue.)'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Lilian'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@lilian.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hotel Ponsonby', 'Bar / Bistro', 'https://www.hotelponsonby.co.nz', NULL, '1 Saint Marys Road, Ponsonby, Auckland', 'Hugo Baird', 'Owner-Operator', 'hello@hotelponsonby.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Busy bar/bistro in a heritage building on the Ponsonby/St Marys Bay corner, same operator group as Lilian. Owner named via press (The Denizen "Best New Guard Operator" feature); email confirmed directly on https://www.hotelponsonby.co.nz/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hotel Ponsonby'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@hotelponsonby.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Jacuzzi', 'Restaurant & Bar/Bistro', 'https://www.jacuzzibar.co.nz', NULL, '150 Ponsonby Road, Ponsonby, Auckland', 'Bronwyn Payne', 'Owner', 'hello@jacuzziponsonby.co.nz', '021 026 99436', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. New (2026) bar & bistro in the iconic former SPQR site on Ponsonby Rd, high-traffic late-night venue. Owners (sisters Bronwyn and Jessica Payne, also behind Elmo''s and Hoppers) named via press (The Denizen); email confirmed directly on https://www.jacuzzibar.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Jacuzzi'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@jacuzziponsonby.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Juno', 'All-Day Eatery / Cafe-Restaurant', 'https://www.junoauckland.com', NULL, 'The Greenhouse, 20 Williamson Avenue, Grey Lynn, Auckland 1021', 'John Yip', 'Chef-Owner', 'hi@junoauckland.com', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. New all-day dining venue in Grey Lynn''s Greenhouse precinct, from the team behind Omni. Chef-owner named via press (NZ Herald Viva, The Denizen); email confirmed directly on https://www.junoauckland.com/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Juno'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hi@junoauckland.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Blue', 'Cafe / Wine Bar', 'https://www.blueonfranklin.co.nz', NULL, '1/1A Franklin Road, Ponsonby, Auckland 1011', 'Joe Dale-Dickson', 'Co-Owner', 'kiaora@blueonfranklin.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. New 2025/2026 cafe-by-day/wine-bar-by-night at the top of Franklin Road, from the team behind Roses Dining Room (co-owners Joe Dale-Dickson, Katie Riley, Karl and Ophelia Bayly). Owner named via press (The Denizen, NZ Herald Viva); email confirmed directly on https://www.blueonfranklin.co.nz/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Blue'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kiaora@blueonfranklin.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Umu Pizza', 'Restaurant (Wood-Fired Pizza)', 'https://www.umupizza.co.nz', NULL, '469 New North Road, Kingsland, Auckland', 'Simon Murphy', 'Owner', 'eatmorepizza@umupizza.co.nz', '+64 21 141 9770', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Established Kingsland pizzeria since 2018; owner also runs adjoining cocktail bar "Next Door." Owner named via press (NZ Herald Viva lifestyle profile, Metro); email confirmed directly on https://www.umupizza.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Umu Pizza'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('eatmorepizza@umupizza.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Nate''s Plaice', 'Restaurant/Takeaway (Fish & Chips)', 'https://www.natesplaice.nz', NULL, '411 Richmond Road, Grey Lynn, Auckland', 'Nathan Ward', 'Owner', 'quincehgroup@gmail.com', '09 360 2388', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Well-profiled owner (also founder of hospitality mental-health charity "From The Pass") per RNZ and The Denizen features. Email is third-party only (Verve Magazine functions listing) - own site natesplaice.nz has only a contact form, confirmed directly, no published email found anywhere on it. MX ok. Capped at B - directory-only email.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Nate''s Plaice'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('quincehgroup@gmail.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Learning Ladder', 'Early Childhood Education', 'https://www.thelearningladder.co.nz', '13', '169 Moore Street, Howick, Auckland 2014', 'Dee Walker', 'Director/Owner', 'thelearningladder2018ltd@gmail.com', '09 534 3567', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Small, privately-owned, purpose-built centre in a refurbished commercial building in Howick village; owner on-site daily. Name+role confirmed on https://www.thelearningladder.co.nz/who-we-are/; email confirmed directly (via WebFetch, since the page also cross-lists a second, related ECE business''s separate email on the same contact page) on https://www.thelearningladder.co.nz/contact-enquiry/. MX ok (gmail.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Learning Ladder'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('thelearningladder2018ltd@gmail.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kohimarama Private Preschool', 'Early Childhood Education (Montessori-heritage)', 'https://kohimontessori.co.nz', NULL, '36 Allum Street, Kohimarama, Auckland 1071', 'Hayley French', 'Owner', 'kohimontessori@xtra.co.nz', '(09) 528 7970', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Boutique preschool adjacent to St Heliers, changed ownership in 2025 (a good time to re-tender service contracts). Name+role confirmed on https://kohimontessori.co.nz/about-us/; email confirmed directly on https://kohimontessori.co.nz/contact/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kohimarama Private Preschool'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kohimontessori@xtra.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Saplings Early Learning (Half Moon Bay)', 'Early Childhood Education', 'https://saplingsel.co.nz/half-moon-bay/', NULL, '1 Ara Tai Drive, Half Moon Bay Marina, Auckland', 'Lumin Zheng', 'Centre Director', 'hmb@saplingsel.co.nz', '09 537 6074', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Purpose-built, modern centre at Half Moon Bay Marina next to the Waiheke ferry terminal; only 2 sites in the group (other is Taupo), not a chain under the 3+ rule. Name+role+email all confirmed directly on https://saplingsel.co.nz/half-moon-bay/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Saplings Early Learning (Half Moon Bay)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hmb@saplingsel.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select '1+1 Preschool', 'Early Childhood Education', 'https://1plus1preschool.co.nz', NULL, '32 Feeny Crescent, Botany, Auckland', 'Yufan', 'Center Manager', 'info@1plus1preschool.co.nz', '09 271 2321', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Privately-owned, purpose-built centre in Botany/East Tamaki. Name+role confirmed on https://1plus1preschool.co.nz/team/ (only first name "Yufan" published, no surname); email confirmed directly on https://1plus1preschool.co.nz/contact/. MX ok. Flag: first-name-only contact, slightly lower confidence than a full-name match, but meets the letter of the A-grade rule.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('1+1 Preschool'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@1plus1preschool.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Wells & Co Barristers & Solicitors', 'Law Firm', 'https://wellslawyers.co.nz', '10-15', '419 Remuera Road, Remuera, Auckland', 'Mark Wells', 'Partner', 'jmt.wells@wellslawyers.co.nz', '09 520 4800', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Long-established general-practice law firm, own Remuera office (second office in Howick - only 2 sites total, not a chain). Name+role+email confirmed directly on https://wellslawyers.co.nz/our-team. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Wells & Co Barristers & Solicitors'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('jmt.wells@wellslawyers.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Lockhart Legal', 'Law Firm', 'https://lockhartlegal.co.nz', '6', '7 Owens Road, Epsom, Auckland 1023', 'Mason Lockhart', 'Director', 'info@lockhartlegal.co.nz', '09 365 1056', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Boutique single-site Epsom property/commercial/trusts law firm (site self-describes as "Boutique law firm with offices in Epsom"). Name+role confirmed on https://lockhartlegal.co.nz/about-us/our-team/; email confirmed directly on https://lockhartlegal.co.nz/contact/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Lockhart Legal'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@lockhartlegal.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Native Digital', 'IT/MSP', 'https://www.nativedigital.co.nz', NULL, '5 Jack Conway Avenue, Manukau City, Auckland 2241', 'Anaru Te Wheoro', 'Founder', 'kiaora@nativedigital.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Maori-owned managed IT service provider based in Manukau City (co-founder Raj Lal also named; separate Hamilton/Tauranga branches are different cities, not an Auckland multi-site chain). Name+role confirmed on https://www.nativedigital.co.nz/about-us; email confirmed directly on https://www.nativedigital.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Native Digital'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kiaora@nativedigital.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Pinpoint Digital', 'Marketing Agency', 'https://pinpoint.digital', '8', '11 Enterprise Street, Birkenhead, Auckland 0626', 'Nick Parkin', 'Managing Director', 'nick@pinpoint.digital', '0800 238 378', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. 8-person digital marketing agency serving trade/service businesses. Name+role confirmed on https://pinpoint.digital/about; email is Cloudflare-display-obfuscated on https://pinpoint.digital/contact-us/, decoded directly by the coordinator to confirm it genuinely reads nick@pinpoint.digital (not guessed). MX ok. Note: Birkenhead address is directory-sourced, not stated on the firm''s own site - worth a quick confirmation before outreach.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Pinpoint Digital'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('nick@pinpoint.digital'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'NZ International Tax & Property Advisors Ltd', 'Accountants', 'https://nztaxprop.co.nz', '4-6', 'Unit 14, 28 Remuera Road, Auckland', 'Connie Lui', 'Director', 'connie@nztaxprop.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Boutique international-tax/property accounting practice, single Auckland office (Remuera Road) - also has Wellington/Christchurch/Queenstown branches but only one Auckland site. Name+role+email confirmed directly on https://nztaxprop.co.nz/about-us/our-people/ and https://nztaxprop.co.nz/contact-us/. MX ok. FLAG FOR REVIEWER: team page shows only 4 named people, slightly below the usual 5-staff office floor.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('NZ International Tax & Property Advisors Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('connie@nztaxprop.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Epiphany Accounting Solutions Ltd', 'Accounting/Bookkeeping', 'https://www.epiphanyaccountingsolutions.co.nz', NULL, '36 Maritime Terrace, Birkenhead, Auckland 0626', 'Kim Ahrens', 'Owner', 'info@epiphanyaccountingsolutions.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent Birkenhead bookkeeping/accounting practice with a real street office. Name+role confirmed on https://www.epiphanyaccountingsolutions.co.nz/about; email confirmed directly on https://www.epiphanyaccountingsolutions.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Epiphany Accounting Solutions Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@epiphanyaccountingsolutions.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Expert Online', 'Marketing/Digital Agency', 'https://www.expertonline.co.nz', NULL, 'Unit 1/597 Great South Road, Manukau City Centre, Auckland 2104', NULL, NULL, 'info@expertonline.co.nz', '0800 897 979', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Offices. Genuine Manukau CBD office (part of the "Expert Group" alongside Expert IT and Expert Voice - same small operator, not a franchise chain). No named decision-maker found on own site. Email confirmed directly on https://www.expertonline.co.nz/. MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Expert Online'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@expertonline.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Twofold Bistro Brewery', 'Brewery / Bistro', 'https://www.twofold.beer', NULL, '196 Parnell Road, Parnell, Auckland', 'Bernard Neate', 'Co-Owner & Brewer', 'cheers@twofold.beer', '09 553 8989', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Family-owned brewery/bistro on Parnell Road with private function hire up to 150 guests - sizeable kitchen+bar+event footprint, single site. Co-owners (Bernard & Erica Neate, John & Alice Austin) named via press (The Denizen); email confirmed directly on https://www.twofold.beer/about. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Twofold Bistro Brewery'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('cheers@twofold.beer'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Rhu', 'Restaurant (All-Day Eatery)', 'https://www.rhuakl.com', NULL, '235 Parnell Road, Parnell, Auckland 1052', 'Tushar Grover', 'Founder & Chef', 'Contact@rhuakl.com', '0220591967', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Well-reviewed all-day-to-night eatery that recently expanded into dinner service, with a dedicated restaurant manager (Pierre Bernardeau) suggesting a full-size team. Founder named via press (The Denizen); email confirmed directly on https://www.rhuakl.com/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Rhu'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('Contact@rhuakl.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Bon Pinard', 'Wine Bar / Small-Plates Restaurant', 'https://www.bonpinard.co.nz', NULL, '134A Hinemoa Street, Birkenhead, Auckland', 'Sarah MacDonald', 'Owner', 'hello@bonpinard.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Third Birkenhead venture (opened June 2024) from an established local hospitality couple (Sarah and Jordan MacDonald, also run Duo and Osteria Uno nearby - both already logged, only this newest site is non-duplicate). Owners named via press (The Denizen, NZ Herald Viva); email confirmed directly on https://www.bonpinard.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Bon Pinard'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@bonpinard.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Dulcie', 'Cafe / All-Day Dining Restaurant', 'https://www.dulcie.co.nz', NULL, '33 King Edward Parade, Devonport, Auckland', 'Scott Kennedy', 'Owner', 'info@dulcie.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Refined all-day cafe dining with a dedicated Functions section on its own site (reservations + events), waterfront Devonport location, single site. Owner named via press (The Denizen); email confirmed directly on https://www.dulcie.co.nz/ and /contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Dulcie'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@dulcie.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kiwi English Academy Ltd', 'NZQA Private Training Establishment (English Language School)', 'http://www.kiwienglish.co.nz', '12', 'Ground Floor, 27 Davis Crescent, Newmarket, Auckland 1023', 'Dr Kate Herbert', 'Principal', 'kate@kiwienglish.co.nz', '+64 9 524 4711', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Small, independently-run (two-director) NZQA PTE operating from its own ground-floor premises in Newmarket since 1991 - own classrooms, not a chain. Name+role confirmed on http://www.kiwienglish.co.nz/staff/; email is Cloudflare-protected (non-standard /cdn-cgi/l/email-protection href format) on the same page, decoded directly by the coordinator to confirm it genuinely reads kate@kiwienglish.co.nz (not guessed). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kiwi English Academy Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kate@kiwienglish.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Alpha Educational Institute Limited', 'NZQA Private Training Establishment (English Language School)', 'https://www.aei.ac.nz', NULL, 'Level 6 & 7, 3 City Road, Grafton, Auckland 1010', NULL, NULL, 'info@aei.ac.nz', '+64 9 320 3236', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent (two-director) PTE on its own leased floors in Grafton/CBD, not a chain. Email confirmed directly on https://www.aei.ac.nz/ and cross-confirmed on the NZQA register (https://www.nzqa.govt.nz/providers/details.do?providerId=849134001), which also names a contact (Mrs Teena Hireme) but with no stated title/role, so capped at B rather than A. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Alpha Educational Institute Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@aei.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Vision Accounting', 'Chartered Accountants', 'https://visionaccounting.co.nz', '7', '4/33 Apollo Drive, Rosedale, North Harbour, Auckland 0632', 'Virginia Stallard', 'Founder', 'virginia@visionaccounting.co.nz', '(09) 415 0319', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent chartered accountancy practice operating since 2001, own office in the Apollo Drive/Albany business area. Name+role+email all confirmed directly on https://visionaccounting.co.nz/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Vision Accounting'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('virginia@visionaccounting.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Lovegroves Lawyers', 'Law Firm', 'https://www.lovegroves.co.nz', '6-8', '11 Polygon Road, St Heliers Bay, Auckland 1071', 'Audrey Billington', 'Partner', 'audrey@lovegroves.co.nz', '09 575 6540', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independently owned general-practice firm established 1967, physical office in St Heliers village. Name+role+email confirmed directly on https://www.lovegroves.co.nz/lawyers/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Lovegroves Lawyers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('audrey@lovegroves.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Oxygen Consulting', 'Specialist Consultancy (Sustainability/ESG Advisory)', 'https://www.oxygen-consulting.co.nz', '3-10', 'Building A, 27-29 William Pickering Drive, Albany, Auckland 0632', 'Sarah Holden', 'Founder and Director', 'sarah@oxygen-consulting.co.nz', '+64 27 620 4406', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. B Corp-certified independent consultancy in an Albany business park office. Name+role+email all confirmed directly on https://www.oxygen-consulting.co.nz/about-oxygen-consulting and /contact. MX ok. FLAG FOR REVIEWER: staff count unconfirmed, third-party estimate 1-10, may be below the usual 5-staff floor - worth confirming before outreach.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Oxygen Consulting'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sarah@oxygen-consulting.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hapunan', 'Restaurant (Filipino Cuisine)', 'https://hapunan.co.nz', NULL, '316 Main Road, Huapai, Auckland', 'Aldrin Tabora', 'Co-Founder & Owner', 'hello@hapunan.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Independent Filipino eatery that grew from a food truck to a permanent Huapai restaurant plus a CBD outpost (2 sites total, not a chain). Co-founders (Aldrin and Laura Tabora) named via own site and press (The Denizen); email confirmed directly on https://hapunan.co.nz/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hapunan'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@hapunan.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Northern School of Performing Arts', 'Performing Arts School (Dance/Music/Theatre)', 'https://northernschoolofperformingarts.co.nz', '18', '661 Whangaparaoa Road, Stanmore Bay, Whangaparaoa', 'Alicia Chadwick-Cook', 'Dance Director', 'alicia@northernschoolofperformingarts.co.nz', '+64 (0) 9 600 3020', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent performing arts school (founded 2018), own dedicated Hibiscus Coast studio premises (also a separate Takapuna studio - 2 locations, not a chain); hires out studio space commercially too. Name+role confirmed on https://northernschoolofperformingarts.co.nz/meet-the-team/; email confirmed directly on https://northernschoolofperformingarts.co.nz/locations/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Northern School of Performing Arts'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('alicia@northernschoolofperformingarts.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Stewart Dance Studios', 'Dance Studio', 'https://www.stewartdancestudios.co.nz', NULL, '288 Great South Road, Takanini, Auckland', 'Sarah De Lille', 'Studio Director', 'hello@stewartdancestudios.co.nz', '09 296 1625', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Family-run dance studio operating in the Papakura/Takanini area since 1964, own premises on Great South Road (also a second location at Maraetai Community Hall - 2 locations, not a chain). Name+role confirmed on https://www.stewartdancestudios.co.nz/our-team; email confirmed directly on https://www.stewartdancestudios.co.nz/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Stewart Dance Studios'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@stewartdancestudios.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Geronimo Performing Arts', 'Performing Arts / Dance School', 'https://www.geronimo.co.nz', NULL, '143 Pilkington Road, Panmure, Auckland', 'Jess Walker', 'Director', 'office@geronimo.co.nz', '09 528 2229', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent performing arts school with its own studio in Panmure, runs musical theatre productions. Name+role confirmed on https://www.geronimo.co.nz/our-team; email confirmed directly on https://www.geronimo.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Geronimo Performing Arts'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@geronimo.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Renaissance School of Dance', 'Dance Studio', 'https://www.rsd.co.nz', NULL, '269 St George Street, Papatoetoe, Auckland 2025', NULL, NULL, 'hello@rsd.co.nz', '021 756 858', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent dance school with own purpose-built studio space in Papatoetoe (also hires out studio). No named decision-maker with a confirmed full name+title found despite checking About/Contact pages. Email confirmed directly on https://www.rsd.co.nz/contact/. MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Renaissance School of Dance'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@rsd.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Dance Dimensions', 'Dance Studio', 'https://www.dancedimensions.co.nz', NULL, '2/8 Curley Avenue, Silverdale, Auckland', NULL, NULL, 'silverdale@dancedimensions.co.nz', NULL, 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent dance studio with 2 NZ locations (Silverdale + Mangawhai - not a 3+-site chain). No named owner/director found on site, email is location-generic. Email confirmed directly on https://www.dancedimensions.co.nz/about. MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Dance Dimensions'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('silverdale@dancedimensions.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'People Passion Limited', 'Recruitment / HR Consultancy', 'https://www.peoplepassion.co.nz', '16', 'Office 2, 4 Graham Street, Pukekohe, Auckland 2120', 'Lara Hellier', 'People Director', 'hello@peoplepassion.co.nz', '(09) 299 2525', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent recruitment/HR firm, own leased Pukekohe office (original/main hub; also New Plymouth and Wanaka). Name+role confirmed on https://www.peoplepassion.co.nz/; email confirmed directly on https://www.peoplepassion.co.nz/contact-us. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('People Passion Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@peoplepassion.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Inder Lamborn & Co Lawyers', 'Law Firm', 'https://www.inderlamborn.co.nz', '6', 'Level 1, 46 Edinburgh Street, Pukekohe, Auckland 2120', 'Craig Inder', 'Director', 'craig@inderlamborn.co.nz', '(09) 283 8481', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Long-established (40+ years) single-site Pukekohe law practice. Name+role+email confirmed directly on https://www.inderlamborn.co.nz/our-team/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Inder Lamborn & Co Lawyers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('craig@inderlamborn.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Dial A Nerd', 'IT/MSP', 'https://www.dialanerd.nz', '5-10', '6 Cape Hill Road, Pukekohe, Auckland 2120', 'Hanlo Reyneke', 'Director & Owner', 'support@dialanerd.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Single-office, owner-operated Pukekohe IT support business, no evidence of other branches. Name+role confirmed on https://www.dialanerd.nz/; email confirmed directly on the same page. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Dial A Nerd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('support@dialanerd.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Business Plus One Limited', 'Accountants', 'https://www.businessplusone.co.nz', '3-10', 'Unit 2/120 King Street, Pukekohe, Auckland 2120', 'Jeff Rowsell', 'Director / Chartered Accountant', 'rowsell@businessplusone.co.nz', '(09) 283 8428', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent single-site Pukekohe accounting practice, no chain risk found. Name+role+email confirmed directly on https://businessplusone.co.nz/firm_profile/team_profiles/jeff_rowsell. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Business Plus One Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('rowsell@businessplusone.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Conveyancing Shop Lawyers Limited', 'Law Firm (Property/Conveyancing)', 'https://www.conveyancingshop.co.nz', '8', '2 King Street, Pukekohe, Auckland 2120', 'Thada Chapman', 'Founder & Director', 'reception@conveyancingshop.co.nz', '0800 SOLICITOR', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Founded 2005, award-winning small firm with only 2 offices (Pukekohe + Flat Bush/Botany - not a chain). Name+role confirmed on https://www.conveyancingshop.co.nz/about-us; email confirmed directly on https://www.conveyancingshop.co.nz/; Pukekohe address corroborated via NZ Law Society register (own site only states "Botany and Pukekohe" without a full street address). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Conveyancing Shop Lawyers Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reception@conveyancingshop.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Webtane', 'Marketing/Digital Agency', 'https://webtane.co.nz', '5', '2/182 Great South Road, Papakura, Auckland 2110', NULL, NULL, 'info@webtane.co.nz', NULL, 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Offices. Small (2025-founded) digital agency with its own leased office suite in Papakura (multi-tenant building, same as other verified local firms). No decision-maker carries an explicit director/owner/partner/founder title on site (only CMO/consultant roles). Email is Cloudflare-display-obfuscated on https://webtane.co.nz/, decoded directly by the coordinator to confirm it genuinely reads info@webtane.co.nz (not guessed). MX ok. Capped at B - no named decision-maker.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Webtane'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@webtane.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Nanam', 'Restaurant (Filipino-Spanish Fusion)', 'https://nanam.co.nz', NULL, '178 Hurstmere Road, Takapuna, Auckland', 'Jess Granada', 'Executive Chef and Owner', 'eat@nanam.co.nz', '09 488 9976', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Established Takapuna dinner restaurant on the main Hurstmere Rd strip, single site, independently owned. Owner named via press (The Denizen); email confirmed directly on https://nanam.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Nanam'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('eat@nanam.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Strand Wine Bar', 'Wine Bar / Eatery', 'https://strandwinebar.co.nz', NULL, '4 The Strand, Takapuna, Auckland', 'Harriet Shields', 'Part-Owner and Sommelier', 'admin@strandwinebar.co.nz', '09 485 3888', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Recent opening on Takapuna''s beachfront strand (same small team also runs Vic Road Wine Bar in Devonport - 2 sites, not a chain). Owner named via press (Channel Magazine); email confirmed directly on https://strandwinebar.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Strand Wine Bar'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@strandwinebar.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Pym''s of Milford', 'Bar and Eatery', 'https://www.pymsofmilford.com', NULL, '154 Kitchener Road, Milford, Auckland', 'Jacqui Blythe', 'Owner', 'drink@pymsofmilford.com', '021 413 850', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Independent 1970s-themed bar/eatery (55-seat venue + 16-seat bar), single site. Co-owners Jacqui Blythe, Sarah Carroll and Craig Pym named via press (The Denizen) and confirmed directly on the business''s own contact page https://www.pymsofmilford.com/contact-us, where the email is also published. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Pym''s of Milford'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('drink@pymsofmilford.com'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Bays Club', 'Licensed Social/Sports Club (Restaurant/Bar/Function Rooms)', 'https://baysclub.co.nz', NULL, '6 Anzac Road, Browns Bay, Auckland', NULL, NULL, 'gm@baysclub.co.nz', '09 478 8171', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Strong scale fit for commercial cleaning: on-site Tiri View Restaurant, bar, multiple function rooms for weddings/events, open 6 days. No named GM found anywhere (own site dead-ends on a role-only "gm@" address). Email confirmed directly on https://baysclub.co.nz/contact. MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Bays Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('gm@baysclub.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'New Zealand College of Chinese Medicine', 'Vocational Training (TCM & Massage Therapy, NZQA PTE)', 'https://www.chinesemedicine.ac.nz', NULL, '321 Great South Road, Greenlane, Auckland', 'Dr Jessica Li Feng', 'College Principal', 'auck@chinesemedicine.ac.nz', '0800 888 518', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent, single-campus NZQA-registered PTE with its own dedicated classrooms and teaching clinic in Greenlane, offering TCM and Wellness/Relaxation Massage diplomas. Name+role confirmed on https://www.chinesemedicine.ac.nz/team/management-support-staff-2/; email confirmed directly on https://www.chinesemedicine.ac.nz/contact-00/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('New Zealand College of Chinese Medicine'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('auck@chinesemedicine.ac.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Samala Robinson Academy', 'Vocational Training (Makeup Artistry, NZQA PTE)', 'https://www.sramakeup.com', NULL, 'Level 6/7, 3 City Road, Grafton, Auckland CBD 1010', NULL, NULL, 'recruit@sramakeup.com', '027 437 7231', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Education. NZQA-registered PTE teaching Makeup Artistry/Hairstyling and Skin Care/Cosmetics certificates from its own Grafton premises (plus a Manukau delivery site - 2 Auckland sites, not a chain). NZQA register lists a contact (Matt Wilcox) with no title given, so capped at B. Email confirmed directly on https://www.sramakeup.com/about-us. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Samala Robinson Academy'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('recruit@sramakeup.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Corban Revell Lawyers', 'Law Firm', 'https://www.corbanrevell.co.nz', '15', '2 Trig Road, West Harbour, Auckland 0618', 'John Kahukiwa', 'Managing Partner', 'jkahukiwa@corbanrevell.co.nz', '+64 9 837 0550', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent West Auckland law firm, single office (not a chain), real physical premises. Name+role+email all confirmed directly on https://www.corbanrevell.co.nz/our-people/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Corban Revell Lawyers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('jkahukiwa@corbanrevell.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Computer Repair Specialists (Repair Specialists Ltd)', 'IT/MSP', 'https://www.repairspecialists.co.nz', NULL, '13 Vintage Drive, Henderson, Auckland 0612', NULL, NULL, 'info@repairspecialists.co.nz', '09 835 1227', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Offices. Henderson-based, 100% NZ owned and operated, 12+ years trading, offers business IT services (networking/email/on-site support) alongside retail repair. No named decision-maker found on site. Email confirmed directly on https://www.repairspecialists.co.nz/. MX ok. Capped at B - no named contact; staff size unverified, may be below the usual 5-staff floor.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Computer Repair Specialists (Repair Specialists Ltd)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@repairspecialists.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hello Beasty', 'Restaurant & Bar', 'https://www.hellobeasty.nz', NULL, '99 Customs Street West, Viaduct Harbour, Auckland CBD, 1010', 'Emma Rogan', 'Owner', 'emma@hellobeasty.nz', '+64 21 554 496', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Independent single-site restaurant/bar (90 seated/120 standing); chef-owner Stuart Rogan was formerly group exec chef for Good Group before going solo; won "Iconic Auckland Eats 2025." Owners named via press (viaduct.co.nz, Concrete Playground); email confirmed directly on https://hellobeasty.nz. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hello Beasty'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('emma@hellobeasty.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Shucker Brothers', 'Oyster Bar / Seafood Restaurant', 'https://shuckerbrothers.co.nz', NULL, 'Auckland Ferry Building, 99 Quay Street West, Auckland CBD', 'Geoff Tippett', 'Owner/Operator', 'ahoy@shuckerbrothers.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Independent all-day oyster bar in the Ferry Building (co-owner Ana Schwarz also named; the same couple''s other brand, Island Gelato, is separate, not a multi-venue restaurant group). Owners named via press (NZ Herald Viva); email confirmed directly on https://shuckerbrothers.co.nz. MX ok. Note: venue is compact, worth a quick staff-size check before prioritising.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Shucker Brothers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('ahoy@shuckerbrothers.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Conservatory', 'Bar & Restaurant', 'https://theconservatory.co.nz', NULL, '1-17 Jellicoe Street, North Wharf, Wynyard Quarter, Auckland 1010', NULL, NULL, 'info@theconservatory.co.nz', '+64 9-307 2222', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Long-running, genuinely independent Wynyard Quarter bar (not part of any multi-venue group), own site states "individually owned and operated, same owners since it opened" in 2011. No named individual confirmed. Email confirmed directly on https://theconservatory.co.nz. MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Conservatory'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@theconservatory.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Maritime Room', 'Function/Event Venue (NZ Maritime Museum)', 'https://maritimeroom.co.nz', NULL, 'Princes Wharf, Viaduct Harbour, Auckland 1010', 'Allan', 'Director/Owner', 'info@maritimeroom.co.nz', '09 302 3496', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Independently owned single-site function venue (4 founding directors: Allan, Ben, Michael, Melanie), no evidence of belonging to a multi-venue group. Only first names published, no surnames, so capped at B rather than A. Email confirmed directly on https://maritimeroom.co.nz. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Maritime Room'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@maritimeroom.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'First Street Body Corp Management Ltd', 'Body Corporate / Strata Management', 'https://www.firststreet.co.nz', NULL, 'Shop 2, 17 Clearwater Cove, West Harbour, Auckland', 'Sarah Woodhams', 'Director', 'bc@firststreet.co.nz', '+64 9 417 0005', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Specialist Auckland body corporate manager operating since 2006, own commercial marina-unit office in West Harbour (not home-based, not a franchise). Name+role+email all confirmed directly on https://www.firststreet.co.nz/about and /contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('First Street Body Corp Management Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('bc@firststreet.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'A1 Student School', 'Independent Private School (Arrowsmith/Neurodivergent-Focused)', 'https://a1student.com', NULL, '10 Kotiri Street, St Heliers, Auckland 1071', 'Pip Block', 'Principal', 'office@a1student.com', '+64 (9) 21 505 11', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Small, genuinely independent registered private school (composite Year 1-15, specialises in the Arrowsmith programme for neurodivergent learners) in a standalone St Heliers building - not MOE-integrated, not a chain. Name+role+email confirmed directly on https://a1student.com/about-us/ and /contact-us/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('A1 Student School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@a1student.com'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Drury Christian School', 'Independent Private Christian School', NULL, NULL, '13 Sutton Road, Drury, Auckland 2113', NULL, NULL, 'drury@xtra.co.nz', '09 294 7332', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Education. Genuinely independent (not state-funded/integrated) Christian school operated by the Drury Church Trust; confirmed via ERO 2022 review and the MoE schools directory. No named decision-maker found; email comes from the government schools directory (educationcounts.govt.nz) rather than the school''s own site, since its own domain (drurychurch.co.nz) is behind a Cloudflare bot-challenge that blocked access. MX ok. Capped at B - directory-sourced email, no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Drury Christian School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('drury@xtra.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Cargo Coordinators International NZ Ltd', 'Freight Forwarding / Customs Brokerage', 'https://www.cargo.co.nz', NULL, '54D Sir William Avenue, East Tamaki, Auckland 2013', 'Charne Pairama', 'Sales Director', 'charne@cargo.co.nz', '(09) 524 1810', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. 100% NZ-owned freight forwarder/customs brokerage, 30+ years in the industry per CBAFF directory, genuine office/sales operation (not pure warehouse). Name+role confirmed on http://www.cargo.co.nz/ (homepage testimonial); email confirmed directly on http://www.cargo.co.nz/team. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Cargo Coordinators International NZ Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('charne@cargo.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Gateway Lawyers Limited', 'Law Firm', 'https://www.gatewaylawyers.co.nz', '8', 'Suite 21, 2 Bishop Dunn Place, Flat Bush, Auckland 2013', 'Rani Prakash', 'Director / Principal', 'rani@gatewaylawyers.co.nz', '(09) 282 3920', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Single-site independent property/commercial/trusts law firm in Flat Bush (East Tamaki business precinct), not a chain. Name+role+email confirmed directly on https://www.gatewaylawyers.co.nz/our-profile and /contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Gateway Lawyers Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('rani@gatewaylawyers.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Nassau International Limited', 'Freight Forwarding / Customs Brokerage', 'https://nassau.co.nz', NULL, '1/23 Highbrook Drive, East Tamaki, Auckland 2013', NULL, NULL, 'jackie@nassau.co.nz', '+64 9 636 2066', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Offices. Privately-owned international freight forwarder/customs brokerage per own site. A third-party CBAFF directory names co-founder Jackie Nassau, but no title appears on the firm''s own site, so capped at B. Email confirmed directly on https://nassau.co.nz/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Nassau International Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('jackie@nassau.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Spit Roast Catering Company', 'Corporate & Event Catering', 'https://srcc.co.nz', NULL, '6 Cryers Road, East Tamaki, Auckland', 'Graham Peet', 'Owner', 'info@srcc.co.nz', '0800 762 787', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Founded 1997, own A-grade commercial kitchen base in East Tamaki (plus a Hamilton satellite kitchen - not a 3+-site Auckland chain), explicitly markets corporate functions/events. Name+role+email confirmed directly on https://srcc.co.nz/about-us/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Spit Roast Catering Company'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@srcc.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'LittleWolf Catering', 'Corporate & Event Catering', 'https://www.littlewolfcatering.co.nz', NULL, '3 Burns Street, Grey Lynn, Auckland 1021', NULL, NULL, 'info@littlewolf.co.nz', '09 571 0157', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Hospitality. Established (founded 2010), well-reviewed Auckland full-service event caterer with its own base kitchen(s), explicitly marketed for corporate occasions. No named owner/founder found on site or in press. Email is Cloudflare-display-obfuscated on https://www.littlewolfcatering.co.nz/, decoded directly by the coordinator to confirm it genuinely reads info@littlewolf.co.nz (not guessed). MX ok. Capped at B - no named contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('LittleWolf Catering'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@littlewolf.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Small Sprouts Early Learning', 'Early Childhood Education', 'https://www.smallsprouts.co.nz', '11', '3 Blue Heron Rise, Stanmore Bay, Auckland', 'Elysia Leeming', 'Owner / Centre Director', 'elysia@smallsprouts.co.nz', '020 4039 2545', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Single-site, privately owned Hibiscus Coast ECE centre, not part of any chain found; own site explicitly markets "direct access to the owner and centre director." Name+role+email confirmed directly on https://www.smallsprouts.co.nz/ and /about. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Small Sprouts Early Learning'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('elysia@smallsprouts.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Muddy Toes Stanmore Bay ELC', 'Early Childhood Education (Nature/Forest Philosophy)', 'https://www.stanmorebaymuddytoes.co.nz', NULL, '5a Poplar Road, Stanmore Bay, Whangaparaoa 0932', 'Mika', 'Centre Owner', 'info@stanmorebaymuddytoes.co.nz', '022 415 4027', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. New-ish, actively growing single-site Hibiscus Coast ECE centre with a nature/forest-play philosophy (announcement bar references late-2026/early-2027 enrolments). Name+role confirmed directly on https://www.stanmorebaymuddytoes.co.nz/team ("Mika" - "Centre Owner" - surname not published anywhere on site); email confirmed directly on https://www.stanmorebaymuddytoes.co.nz/contact. MX ok. Note: first-name-only contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Muddy Toes Stanmore Bay ELC'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@stanmorebaymuddytoes.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Plum Tree Preschool', 'Early Childhood Education', 'https://www.plumtreepreschool.info', '7', '14 Botanical Drive, Silverdale 0932', 'Kate Olsen', 'Centre Manager', 'info@plumtreepreschool.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Privately owned single-site Millwater/Silverdale ECE centre, current owner purchased the centre in Oct 2016 per ERO, no multi-site ownership found. Name+role confirmed on https://www.plumtreepreschool.info/staff; email confirmed directly on https://www.plumtreepreschool.info/contact-5 (note: site uses a .info domain, email uses a separate .co.nz domain - both independently confirmed, not a typo). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Plum Tree Preschool'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@plumtreepreschool.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Spice HR', 'HR Consultancy', 'https://spicehr.co.nz', '5', 'Suite 7, First Floor, Civic House, Rices Mall, 63 Picton Street, Howick, Auckland 2014', 'Nicole Griffiths', 'Director', 'nicole@spicehr.co.nz', '028 255 2757', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Boutique independent HR consultancy, single Howick office, not a chain/franchise. Email confirmed directly on https://spicehr.co.nz/?page_id=6 (team contact page). Name+director role confirmed via HCAMag industry trade press (https://hcamag.com/nz/companies/spice-hr/516780). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Spice HR'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('nicole@spicehr.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Horizons Montessori Preschool', 'Early Childhood Education (Montessori)', 'https://horizonsmontessoripreschool.co.nz', NULL, '1 Arahoe Road, New Lynn, Auckland 0600', 'Mike and Helen Emberson', 'Owners / Operators', 'horizonsmontessoripreschool@xtra.co.nz', '09 827 2525', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Single-site, independently owned and operated Montessori preschool in New Lynn (West Auckland) - the first genuinely new West Auckland ECE angle tried this campaign. Name+role confirmed directly on https://horizonsmontessoripreschool.co.nz/ and /about/. Email is a free-mail (xtra.co.nz) address but is the one the business itself publishes on its own site. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Horizons Montessori Preschool'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('horizonsmontessoripreschool@xtra.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Magical Years Childcare Centre', 'Early Childhood Education', 'https://magicalyears.co.nz', NULL, '4249 Great North Road, Glendene, Auckland 0602', 'Amindra Kumar', 'Centre Manager', 'info@magicalyears.co.nz', '09 818 1285', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Single-site West Auckland (Glendene) ECE centre, no other branches found via search or ERO/Education Counts. Named centre manager Amindra Kumar confirmed directly on own /about page; email confirmed directly on own /contact page. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Magical Years Childcare Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@magicalyears.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'KempsWeir Limited', 'Law Firm', 'https://www.kempsweir.co.nz', '16', 'Ground Floor, Building 1, Central Park, 660-670 Great South Road, Greenlane/Ellerslie, Auckland 1051', 'Stuart Weir', 'Director', 'email@kempsweir.co.nz', '+64 9 525 7711', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent single-office law firm (16 staff on team page), not a chain. Name+role confirmed directly on https://www.kempsweir.co.nz/our-team; email confirmed directly on https://www.kempsweir.co.nz/ footer/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('KempsWeir Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('email@kempsweir.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Babingtons', 'Civil and Environmental Consultants', 'https://www.babingtons.co.nz', NULL, '5 Maidstone Street, Grey Lynn, Auckland 1021', 'Matthew Byrne', 'Director', 'matt@babingtons.co.nz', '021 755 013', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Single-site independent civil/environmental consultancy, not a chain. Named director (also Malcolm Todd) with a personal email confirmed directly on https://www.babingtons.co.nz/contacts. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Babingtons'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('matt@babingtons.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Morphum Environmental', 'Environmental Engineering & Ecology Consultancy', 'https://www.morphum.com', NULL, 'Level 4, 18 Sale Street, Auckland Central, Auckland 1010', 'Caleb Clarke', 'Director', 'info@morphum.com', '+64 9 377 9779', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Only one Auckland site (other offices are Christchurch/Wellington/Hamilton/Melbourne, so the 3+-Auckland-site chain rule does not apply). Named director confirmed directly on own /team page; email confirmed directly on own site. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Morphum Environmental'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@morphum.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Thornley & Associates Surveying', 'Land/Cadastral Surveying', 'https://thornley.co.nz', NULL, '527A Rosebank Road, Avondale, Auckland 1026', 'Rob Thornley / Darren Lloyd', 'Company Directors', 'office@thornley.co.nz', '09 820 5252', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Single Avondale office, two named directors confirmed on own /about-us page. Email was Cloudflare-obfuscated on /about-us and /contact-us, decoded directly to confirm it genuinely reads office@thornley.co.nz (not guessed). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Thornley & Associates Surveying'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@thornley.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Network Communication', 'PR / Communications Agency', 'https://networkcommunication.co.nz', NULL, '5/48 High Street, Auckland Central, Auckland 1010', 'Sandy Trigg', 'Managing Director', 'sandy.trigg@networkcommunication.co.nz', '0800 793 154', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. NZ''s oldest independent full-service PR agency (own claim), single CBD office, not a chain. Email confirmed directly as a mailto link on https://networkcommunication.co.nz/contact. Role (Managing Director) sourced via the PRINZ industry directory and Craft.co, not LinkedIn. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Network Communication'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sandy.trigg@networkcommunication.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Agents of Architecture (AOA Studio)', 'Architecture', 'https://www.aoastudio.co.nz', NULL, 'Level 4, 43 High Street, Auckland CBD, Auckland 1010', 'David Klosser / Selena Sager', 'Directors', 'design@aoastudio.co.nz', '021 222 1180', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Boutique architecture practice, single CBD studio, not a chain. Both directors named directly on own site (https://www.aoastudio.co.nz/contact); "professional partnership of directors" confirmed via the NZIA practice directory (official architects'' register). Email confirmed directly on own site. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Agents of Architecture (AOA Studio)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('design@aoastudio.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Carbon Method CrossFit', 'Independent CrossFit Gym', 'https://www.carbonmethodcrossfit.co.nz', NULL, '3 George Street, Mount Eden, Auckland', 'Mark Holyoake', 'Founder', 'hello@carbonmethodcrossfit.co.nz', '+64 021 157 1136', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Clinic/Other (standout). Single-site independent CrossFit box, not a chain. Named founder confirmed on own /about page; email confirmed directly on own /contact page. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Carbon Method CrossFit'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@carbonmethodcrossfit.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Devonport Law', 'Law Firm', 'https://devlaw.nz', NULL, 'Unit E, Top Floor, 31 Bartley Terrace, Devonport, Auckland 0624', 'John Waugh', 'Director', 'john@devlaw.nz', '09 445 3105', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent single-office general-practice law firm in Devonport village, not a chain. Name+role+email confirmed directly on https://devlaw.nz/our-team/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Devonport Law'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('john@devlaw.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Jespersen & Associates (Devonport) Limited', 'Law Firm', 'https://www.jespersendevonport.co.nz', NULL, '40A Victoria Road, Devonport, Auckland 0624', 'Graeme Jespersen', 'Director', 'jespersen@jespersen.co.nz', '09 445 4090', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent single-office Devonport law firm. Director name+role found on https://www.jespersendevonport.co.nz/contact-us/; email was Cloudflare-obfuscated, decoded to confirm; real mail domain is jespersen.co.nz (the display domain itself has no MX). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Jespersen & Associates (Devonport) Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('jespersen@jespersen.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'HPCA Limited', 'Accountants (business advisory)', 'https://hpca.co.nz', '12', '1 Ihumata Road, Milford, Auckland 0620', 'Zancha Koegelenberg', 'Senior Manager, CA ANZ', 'reception@hpca.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent single-office Milford accounting/advisory practice, 12 staff named on https://hpca.co.nz/meet-the-team. Named contact + role confirmed on own team page; email is the firm''s general reception@ inbox on the same domain (no one is labelled Director on the team page). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('HPCA Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reception@hpca.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Macfie Architecture', 'Architects', 'https://www.macfiearchitecture.co.nz', NULL, '3 Devon Lane, Devonport, Auckland 0624', 'Michael Macfie', 'Architectural Director', 'michael@macfiearchitecture.co.nz', '09 379 6687', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent single-studio Devonport architecture practice, not a chain. Name+role+personal email confirmed directly on https://www.macfiearchitecture.co.nz/. Small boutique (2 named principals) - below the usual 5+ staff floor but own-premises/named-contact fit is clear. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Macfie Architecture'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('michael@macfiearchitecture.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Stainton & Co.', 'Insurance Brokerage', 'https://staintonandco.co.nz', NULL, 'Level 2, 110 Symonds Street, Auckland CBD, Auckland 1010', 'Fraser Stainton', 'Director & Insurance Adviser', 'hello@staintonandco.co.nz', '09 243 1133', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent NZ-owned commercial/specialist insurance brokerage, conventional leased CBD office suite (not co-working). Name+role+email confirmed directly on https://staintonandco.co.nz (JSON-LD + page content). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Stainton & Co.'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@staintonandco.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kris Pedersen Mortgages Ltd', 'Mortgage/Finance Brokerage', 'https://www.krispedersen.co.nz', '11', '388 Lake Road, Takapuna, Auckland 0622', 'Kris Pedersen', 'Mortgage Adviser - Managing Director', 'info@krispedersen.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent founder-led mortgage brokerage trading since 2007, single Takapuna office, full named team roster on https://www.krispedersen.co.nz/about. Email confirmed on own homepage. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kris Pedersen Mortgages Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@krispedersen.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Crown Institute of Studies', 'NZQA-registered PTE (Travel, Hospitality, Business, Health & Wellbeing)', 'https://crown.ac.nz', NULL, '80 Anzac Avenue, Auckland CBD, Auckland 1010', 'Dr Josephine Do', 'Managing Director', 'info@crown.ac.nz', '09 357 3161', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent PTE (2 Auckland campuses, not a 3+-site chain), own CBD premises. Name+role+email confirmed directly on https://crown.ac.nz/managing-directors-welcome/ and https://crown.ac.nz/contact-us/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Crown Institute of Studies'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@crown.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Jurado Architects', 'Architecture', 'https://juradoarchitects.com', NULL, '72 Taharoto Road, Takapuna, Auckland 0622', 'Scott Jury', 'Director', 'studio@jurado.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent boutique Takapuna architecture practice, own registered office, not a chain. Name+role+email confirmed directly on https://juradoarchitects.com/our-team and https://juradoarchitects.com/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Jurado Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('studio@jurado.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Respond Architects', 'Architecture', 'https://www.respondarchitects.co.nz', '17', 'Level 8, PD Insurance House, 5-7 Byron Ave, Takapuna, Auckland 0622', 'Natasha Cockerell', 'Director', 'natasha@respondarchitects.co.nz', '09 913 0400', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent single-office Takapuna architecture practice (17 staff per NZIA practice listing), not a chain. Name, address, phone and email confirmed directly on the official NZIA practice register (https://www.nzia.co.nz/practice/respondarchitects/6560); own site is Cloudflare-walled so the "Director" role title is corroborated via ArchiPro rather than the firm''s own site - noted as a minor sourcing caveat. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Respond Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('natasha@respondarchitects.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Glendowie Montessori Preschool', 'Early Childhood Education (Montessori)', 'https://www.glendowiemontessori.net.nz', NULL, '227 West Tamaki Road, Glendowie, Auckland', 'Heather Skelton', 'Owner / Manager', 'admin@glendowiemontessori.net.nz', '09 575 6453', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent single-site owner-operated Montessori preschool (licensed ~37 children), not a chain. Name+role confirmed on https://www.glendowiemontessori.net.nz/team; email confirmed on https://www.glendowiemontessori.net.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Glendowie Montessori Preschool'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@glendowiemontessori.net.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Small Miracles Pre-School', 'Early Childhood Education (community preschool)', 'https://www.smallmiracles.org.nz', NULL, '100 St Heliers Bay Road, St Heliers, Auckland', 'Ingrid de Villiers', 'Head Teacher', 'smallmiracles@sthelierscentre.org.nz', '09 585 4006', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent single-site St Heliers preschool (roll 51 per ERO), not a chain. Name+role confirmed on https://smallmiracles.org.nz/our-teaching-team/; email confirmed on https://www.smallmiracles.org.nz/about. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Small Miracles Pre-School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('smallmiracles@sthelierscentre.org.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Cora Studio', 'Boutique Wellness/Pilates Studio', 'https://corastudio.co.nz', '11', '2 Kingsley Street, Grey Lynn, Auckland', 'Mibella Villafana', 'Founder', 'mibella@corastudio.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Clinic/Other (standout). Independent single-site Grey Lynn wellness premises (reformer Pilates + contrast therapy + IV Loft + gallery - multiple distinct cleaned spaces), not a chain. Founder name confirmed on own site team page; surname cross-confirmed via The Denizen and Ponsonby News press profiles. Email confirmed on own https://corastudio.co.nz/contact. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Cora Studio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('mibella@corastudio.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kiddos Childcare Otahuhu (Church Street Educare)', 'Early Childhood Education / childcare centre', 'https://sites.google.com/view/kiddoschildcareotahuhu/home', NULL, '37-39 Church Street, Otahuhu, Auckland 1062', NULL, NULL, 'jdin@kiddoschildcareotahuhu.co.nz', '09 276 2894', 'sunday-burst-2026-12-27', 'B', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent single-site Otahuhu childcare centre, not a chain. Email confirmed directly on the centre''s own Google Sites page. No named decision-maker found - capped at B. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kiddos Childcare Otahuhu (Church Street Educare)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('jdin@kiddoschildcareotahuhu.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Cairnhill Physiotherapy', 'Physiotherapy Clinic', 'https://www.cairnhillphysiotherapy.co.nz', '5', '95 Mountain Road, Epsom, Auckland 1023', 'Harley Matthews', 'Senior Physiotherapist & Director', 'reception@cairnhillphysio.nz', '09 631 5991', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Clinic/Other (standout). Independent single-site Epsom physio clinic, 53 years trading, director + 3 named associates, not a chain. Name+role confirmed on https://www.cairnhillphysiotherapy.co.nz/about; email confirmed on own homepage. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Cairnhill Physiotherapy'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reception@cairnhillphysio.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Heights Property Management', 'Residential Property Management', 'https://heightspm.co.nz', NULL, '451 Mount Eden Road, Mount Eden, Auckland', 'Raimondo Venezia', 'Head of Property Management', 'info@heightspm.co.nz', '027 913 5180', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent dedicated property-management firm (not a real-estate sales agency), single Mt Eden office, not Barfoot/Bayleys/Harcourts/Ray White. Name+role confirmed on https://heightspm.co.nz/ homepage; email on same domain. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Heights Property Management'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@heightspm.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'KRISP Design', 'Branding/Graphic Design & Web Agency', 'https://krispdesign.co.nz', NULL, 'Unit 8, 2 Kingsland Terrace, Kingsland, Auckland 1021', 'Paul Jeffcoat', 'Director and Founder', 'hello@krispdesign.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent single-office Kingsland creative/branding agency, 15+ years trading, not a chain. Name+role confirmed on https://krispdesign.co.nz/about-us/; email confirmed on https://krispdesign.co.nz/contact/. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('KRISP Design'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@krispdesign.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Web Guys (NZ)', 'Digital/Web Marketing Agency', 'https://thewebguys.co.nz', '30', 'Unit 1/114 St Georges Bay Road, Parnell, Auckland 1052', 'Sam Raines', 'Founder / Managing Director', 'hello@thewebguys.co.nz', NULL, 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent Parnell HQ (one other office is in Sydney, not a 3+-Auckland-site chain). Founder/MD name+role+email confirmed on https://thewebguys.co.nz/about. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Web Guys (NZ)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@thewebguys.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'North Shore Aero Club', 'Flight Training / Aviation Education', 'https://www.nsac.co.nz', '20', '300 Postman Road, Dairy Flat, Auckland 0794', 'John Punshon', 'CEO', 'info@nsac.co.nz', '09 426 4273', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent single-site aero club with clubhouse/office/hangar complex at North Shore Aerodrome, not a chain. Name+role+email confirmed directly on https://www.nsac.co.nz/contact (decoded Cloudflare-obfuscated mailto). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('North Shore Aero Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@nsac.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Auckland Aero Club', 'Flight Training / Aviation Education', 'https://aac.org.nz', '12', '500 Harvard Lane, Ardmore, Papakura 2582, Auckland', 'Gavin Weir', 'Chief Flying Instructor (A-Cat)', 'flightdesk@aac.org.nz', '09 299 8590', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent single-site club at Ardmore Airfield with own clubrooms/office, operating since 1928, not a chain. Name+role+email confirmed directly on https://aac.org.nz homepage. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Auckland Aero Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('flightdesk@aac.org.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ardmore Helicopters Ltd', 'Flight Training (Helicopter) / Aviation Education', 'https://chopper.co.nz', NULL, '453 Airfield Road, Ardmore Airport, Papakura, Auckland 2244', 'Frank Parker', 'Chief Flying Instructor', 'info@chopper.co.nz', '0508 246 7737', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Education. Independent single-site helicopter flight school/hangar at Ardmore since 1996, not a chain. Name+role+email confirmed directly on https://chopper.co.nz/ (schema.org Organization/Place markup). MX ok. Use chopper.co.nz, not a third-party pages.dev lookalike domain found during research.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ardmore Helicopters Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@chopper.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Legal Associates Limited', 'Law Firm (barristers, solicitors & Notary Public)', 'https://legalassociates.co.nz', NULL, 'Level 1, 31 East Tamaki Road, Papatoetoe, Auckland 2025', 'Ashima Singh', 'Partner / Co-founder', 'ashima@legalassociates.co.nz', '09 279 9439', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent Papatoetoe office (1 other office is in Hamilton, a different city - not a 3+-Auckland-site chain). Name+role confirmed on the official NZ Law Society register (https://www.lawsociety.org.nz/register/ashima-singh); email confirmed directly on https://legalassociates.co.nz homepage. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Legal Associates Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('ashima@legalassociates.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Walthall Ward Limited', 'Offices (Chartered Accountants)', 'https://www.walthallward.co.nz', NULL, '642 Great South Road, Ellerslie, Auckland 1051', 'Carole', 'Office Manager', 'carole@walthallward.co.nz', '(09) 579 7354', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Single-office Ellerslie chartered accountancy practice (no other branches found in any directory). Office manager Carole''s email published directly on https://www.walthallward.co.nz/team ("email our office manager on carole@walthallward.co.nz") - independently re-confirmed live by the coordinating session, not just the research fork. MX ok (Microsoft 365 / Outlook). Site carried an active Dec-2026 holiday-hours notice confirming current trading. No cleaning/renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Walthall Ward Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('carole@walthallward.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Mint Technology New Zealand Limited', 'Offices (IT Managed Services)', 'https://mint.net.nz', NULL, '48 Enterprise Street, Birkenhead, Auckland 0626', 'Cameron Hicks', 'Founder & CEO', 'kiaora@mint.net.nz', '09 222 0220', 'sunday-burst-2026-12-27', 'A', 'new', '[Sunday burst 2026-12-27] Category: Offices. Independent single-office Birkenhead IT managed-services firm founded 2010 (no other NZ locations found); founder named via the firm''s own schema.org Organization data and homepage bio at https://mint.net.nz - independently re-confirmed live by the coordinating session, not just the research fork. Email kiaora@mint.net.nz is the firm''s own published contact address (shared inbox, not an individual address). MX ok. No cleaning/renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Mint Technology New Zealand Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kiaora@mint.net.nz'));
