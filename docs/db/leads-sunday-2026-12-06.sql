-- Sano Sunday lead burst 2026-12-06 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 130 | A: 107 | B: 23
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 56 (43%) | Education: 29 (22%) | Hospitality: 28 (22%) | Clinic/Other: 17 (13%)
-- Batch 36 (00:10 NZT Monday, coordinator, 23:05 firing, winding down toward the 00:55 wrap-up): two
--   more report-only forks [NZQA culinary schools + wholesale bakeries; office-based corporate/event
--   catering companies] both came back empty - Loaf (named Founder Sean Armstrong, no email
--   anywhere on site) and Scratch Bakers (email Cloudflare-obfuscated, no named owner) were the
--   closest misses; The Great Catering Company and Sherry Kitchen (both already in the file from
--   earlier tonight) were the only qualifying caterers found. A final fork re-checked Pukekohe/
--   Papakura/Takanini/Drury for Offices and correctly identified this ground as already swept by an
--   earlier batch tonight (not fresh) - it surfaced one reusable B-grade, Hunter Withers (Pukekohe
--   chartered accountants, named Director Brigette Fulton, general inbox email), which was held
--   back earlier to protect the B-ratio; with the ratio now comfortably under cap (17.7%), it was
--   added. Verified Hunter Withers for dedup (clean, no actual duplicate insert existed) and MX
--   (pass) before insertion. Three consecutive largely-empty rounds confirm tonight's easy ground is
--   now genuinely exhausted across every category and niche tried. A recurring, consistent tooling
--   limitation throughout tonight: many independent-business sites (Wix/Squarespace/Cloudflare JS
--   challenges) could not be read as plain text by this session's curl/WebFetch, which blocked
--   several otherwise-promising leads from being confirmed (noted candidate-by-candidate throughout
--   this file's batch history) - a session with browser-capable tooling would likely find
--   meaningfully more leads from the same search results. This is very likely the final batch of
--   tonight's campaign; wrapping up now with everything pushed and the draft PR updated.
-- Batch 35 (00:05 NZT Monday, coordinator, 23:05 firing, from two more parallel report-only forks
--   [boutique accountants in Avondale/Mt Albert/Three Kings/Panmure/Glen Innes/Ellerslie via
--   directory discovery; standout-only optometry/physio in fresh suburbs]): the accountants fork
--   found 1 A-grade (JDW Chartered Accountants, Ellerslie, named Director Serena Irving) - notably,
--   an earlier batch tonight had wrongly flagged this firm as having no locatable website; this
--   fork found the real site (jdw.co.nz) and confirmed it directly, a useful reminder that some
--   "dead end" notes from earlier in the night reflect search-tooling misses rather than confirmed
--   absence. The optometry/physio fork found 0 usable leads across Avondale/Browns Bay/Milford/
--   Glenfield/Panmure/Glen Innes/Three Kings - directory listings name practitioners but not
--   ownership, and candidate sites were mostly unreachable. Verified JDW for dedup (clean - no
--   actual duplicate insert existed, only a prior commentary note) and MX (pass) before insertion.
--   Offices is now meaningfully over target (43%) - the remaining runtime before the 00:55 wrap-up
--   should prioritize Education/Hospitality/Clinic if any fresh angle appears, and otherwise move to
--   final verification and PR wrap-up.
-- Batch 34 (00:00 NZT Monday, coordinator, 23:05 firing, from two more parallel report-only forks
--   [West/South Auckland recruitment in Henderson/New Lynn/Manukau/Papatoetoe with direct site
--   checks; boutique engineering in Albany/Browns Bay/Milford/Three Kings/Kingsland/Ponsonby/Mt
--   Eden]): the recruitment fork found 0 usable leads - no agency with a genuine Henderson/New
--   Lynn/Manukau/Papatoetoe address surfaced a named owner+own-site-email combo; the market appears
--   genuinely concentrated in CBD/Takapuna/Albany or dominated by national brands (Hays, Robert
--   Half, Robert Walters, Beyond Recruitment) rather than this being a tooling gap. The engineering
--   fork found 1 A-grade (TD Structures, Eden Terrace, named Directors Guy Wood and Damian Linehan)
--   after confirming Markplan Consulting (named directors, but already a duplicate in an earlier
--   seed file) and AMX Structures (no contact detail) as unusable, and finding no engineering firm
--   at all in Albany/Browns Bay/Kingsland/Ponsonby. Verified TD Structures for dedup (clean) and MX
--   (pass) before insertion. Tonight's easy ground is now very thin across nearly every niche tried;
--   remaining runtime should be reserved mostly for final verification and wrap-up as the 00:55
--   deadline approaches.
-- Batch 33 (23:55 NZT Sunday, coordinator, 23:05 firing, from two more parallel report-only forks
--   [CBD/Newmarket/Parnell/Mt Eden/North Shore freight forwarding & customs brokers (outside the
--   industrial suburbs already mined); boutique recruitment in West/South Auckland + independent
--   importers/wholesalers with an office]): the recruitment/importer fork found 1 A-grade (84
--   Recruitment, Takapuna, named Founder & MD Mark Fisher - genuinely independent from Consult
--   Recruitment which is a chain in the same suburb) after confirming Draft NZ (named founder only
--   via third-party HCAMAG, own site has no name) and the importer/wholesaler niche generally
--   (Mt Meru, French Country Collections, Idiya) as thin/unnamed on their own sites. The freight
--   fork found 0 usable leads - Hemisphere Freight (named founders but no email anywhere on site),
--   Crawford & Walker and Transolve (unreachable domains) - this niche outside the industrial
--   suburbs is now confirmed thin too. Verified 84 Recruitment for dedup (clean) and MX (pass)
--   before insertion. West/South Auckland recruitment specifically (Henderson/New Lynn/Manukau/
--   Papatoetoe) remains unconfirmed-dead rather than exhausted - worth a direct attempt if time
--   allows, though most categories are now showing strong diminishing returns across the board.
-- Batch 32 (23:50 NZT Sunday, coordinator, 23:05 firing, from two more parallel report-only forks
--   [insurance brokers via FSPR-register-style discovery in North Shore beyond Albany/West
--   Auckland/South Auckland; one more ECE push in Pukekohe/Papakura/Te Atatu/Titirangi/Birkenhead/
--   Blockhouse Bay/Ellerslie/Mt Wellington/Three Kings/Howick/Pakuranga, since Education sat
--   slightly under target]): the insurance fork found 1 A-grade (Elan Insurance, Newmarket, named
--   Founder & Adviser Richard Pykett) - genuinely independent despite being in Newmarket, which was
--   broadly flagged dead for insurance earlier (most of that suburb's brokers are AUB-Group-owned,
--   but this one slipped through) - after confirming Browns Bay/Milford/Glenfield/Henderson/New
--   Lynn/Manukau insurance as dominated by AJG/Howden/BMS/PIC/BrokerWeb branches with no independent
--   broker surfacing. The ECE fork found 0 usable leads - Wise Owl ELC (Pukekohe) has a confirmed
--   owner-operator per ERO but no name/role stated on its own site; Magic Kingdom (Blockhouse Bay)
--   and Natural Steps (Ellerslie) both turned out to be small multi-centre groups - confirming
--   independent Auckland ECE centres essentially never publish a named owner/manager alongside an
--   email on their own site, across every suburb tried tonight. ECE is now fully exhausted as a
--   niche for the rest of this campaign. Verified Elan for dedup (clean) and MX (pass) before
--   insertion.
-- Batch 31 (23:45 NZT Sunday, coordinator, 23:05 firing, from two more parallel report-only forks
--   [furniture/appliance/blinds/joinery showrooms (empty - mostly Cloudflare/Wix-blocked sites);
--   performing-arts/dance/music academies (empty - same JS-rendering tooling limitation); law firms
--   via official NZ Law Society register in South/East Auckland (empty - named directors confirmed
--   via register for Inder Lynch (3-site chain, excluded), Fencible Law, Sutcliffe Matson etc, but
--   none had a plain-text email confirmable on their own site - contact-form-only or unreachable
--   domains); specialty showrooms - marine/AV/recording-studio/art-gallery]): the specialty-showroom
--   fork found 1 A-grade (Gow Langsford Gallery, 2-site commercial art gallery CBD+Onehunga, named
--   Directors Anna Jackson/Gary Langsford/John Gow) after confirming marine chandlery and AV/smart-
--   home firms as chain-dominated, third-party-only, or JS-blocked. Verified Gow Langsford for
--   dedup (clean) and MX (pass) before insertion. Clinic/Other now at 14%, right at its ~15% cap -
--   stop pushing this category for the rest of tonight. A recurring tooling limitation is now clear
--   across several categories: many independent-business sites (Wix/Squarespace/Cloudflare-JS-
--   challenge) can't be read as plain text by this session's curl/WebFetch, which blocks otherwise-
--   promising leads (Lahood Window Furnishings, Sundream Studios, Fencible Law, several dance
--   academies) - these are NOT confirmed dead, just unreachable with current tooling, and shouldn't
--   be marked as permanently excluded ground in future sessions that might have browser access.
-- Batch 30 (23:40 NZT Sunday, coordinator, 23:05 firing, from two more parallel report-only forks
--   [more showroom verticals - bathroom/tile/lighting/flooring/pool & spa/outdoor furniture,
--   avoiding Mt Wellington/Parnell for this niche; vet/dental/physio standout sweep specifically in
--   Mt Wellington and Henderson, not reached by earlier passes]): the showroom fork found 1 A-grade
--   (The PoolHouse, Henderson pool/spa showroom, named Co-owner/MD Chris Connors via an NZ Herald
--   sponsored article) after confirming Sarsfield Brooke (named directors third-party-only, caps at
--   B) and tile/flooring/carpet showrooms generally as franchise-dominated or contact-less. The
--   vet/dental/physio fork found 0 usable leads - Abbotts Way Vet and CareVets Mt Wellington
--   confirmed as VetPartners/CareVets chains, Waitakere Physiotherapy confirmed chain-like (part of
--   a multi-clinic "Massey Physiotherapy" group), and McIntosh Dental Henderson too unreliable
--   (stale/conflicting directory data, no own site found) - Mt Wellington and Henderson now
--   confirmed thin for vet/dental/physio specifically. Verified The PoolHouse for dedup (clean) and
--   MX (pass) before insertion. Showrooms continue to be this category's most productive fresh
--   angle (3 found so far: Kitchen Mania, Cavit+Co, The PoolHouse) - worth one more sweep of
--   different showroom types/suburbs if time allows, while other Clinic/Other sub-niches (vet,
--   dental, physio, gym/martial-arts) are now largely exhausted for tonight.
-- Batch 29 (23:35 NZT Sunday, coordinator, 23:05 firing, from a synchronous fork directive: revisit
--   Forge Creative and Authentic Digital via direct site fetch, and try furniture/kitchen/bathroom
--   showrooms): Forge Creative (forge.co.nz) and Authentic Digital (authenticdigital.nz) both
--   confirmed dead on direct inspection - neither names a founder/director anywhere on its own site
--   (Authentic Digital has a published email, info@authenticdigital.nz, but no name attached, so it
--   would only reach B, not worth pursuing with Offices already over target). Found 2 new A-grade
--   showroom leads instead: Kitchen Mania (Mt Wellington kitchen showroom/factory/HQ, 2-site with
--   an Avondale showroom, named MD Carl Arnold + GM Greg Arnold with personal own-domain emails) and
--   Cavit+Co (Parnell furniture/home-furnishings showroom, named Founder Debbie Cavit, founded 1991).
--   Both verified for dedup (clean) and MX (both pass). Clinic/Other now at 12%, still comfortably
--   under its 15% cap - showrooms proved a productive fresh angle for this category. A parallel
--   async fork is still checking boutique gyms/martial arts academies.
-- Batch 28 (23:50 NZT Sunday, coordinator, 23:05 firing, from two more parallel report-only forks
--   [standout-only dental in Pukekohe/Papakura/Titirangi/Birkenhead/Ellerslie/Mt Wellington/
--   Henderson/Glen Eden; Education via a fresh angle - independent/private school Business/
--   Facilities Managers]): the dental fork found 1 standout A-grade (Pukekohe Dental, named Owners
--   Dr. Richard Eilenberg and Leslea Eilenberg, explicit OWNER labels on own site) after confirming
--   The Dental Company/Lumino Pukekohe as a chain and Titirangi Dental Centre as having no clear
--   current owner stated. The school-business-manager fork found 1 candidate, Carmel College
--   (Milford, named Business Manager Claudia Officer) - flagged as state-integrated rather than
--   fully private, but judged in-scope since its proprietor (Catholic Diocese) owns the building and
--   procures its own cleaning independently, and it is not one of the brief's excluded big-FM-tender
--   institutions (not a university/DHB/council) - included with the caveat noted in the row for the
--   human reviewer's judgment. Diocesan School for Girls, Kristin School, King's College (only
--   general department emails, no named Business/Facilities Manager) and ACG Parnell (chain)
--   confirmed dead/out-of-scope. Both new leads verified for dedup (clean) and MX (pass) before
--   insertion. All four category shares are now comfortably within or close to target (Offices 42%,
--   Education 24%, Hospitality 23%, Clinic/Other 11%) - remaining runtime should keep hunting fresh
--   angles across all categories as most obvious suburb sweeps are now confirmed dry.
-- Batch 27 (23:45 NZT Sunday, coordinator, 23:05 firing, from two more parallel report-only forks
--   [standout-only Clinic/Other in fresh suburbs Papakura/Pukekohe/Te Atatu/Titirangi/Birkenhead/
--   Henderson/Glen Eden/Blockhouse Bay; Offices via insurance/accountants in East Auckland Botany/
--   Howick/Pakuranga/Mt Wellington/Ellerslie + boutique recruitment CBD]): the Clinic/Other fork
--   found 1 genuine standout A-grade (Cassidy Eyecare, independent optometrist, Te Atatu Peninsula +
--   New Lynn, named Owners Troy and Stephanie Cassidy, own site explicitly states "not part of a
--   corporate chain") after confirming Pukekohe GP clinics (named Practice Manager only via third-
--   party directory, own site unreachable) as unusable. The Offices fork found 0 qualifying leads -
--   East Auckland insurance/accountants are dominated by multi-branch groups or thin/no-website
--   candidates (JDW Chartered Accountants, Carter & Associates); Altitude Recruitment (CBD) checked
--   out on paper (named founder/MD + own-site email) but was correctly disqualified as a 1-2 person
--   micro operation, under the 5-100 staff threshold. Verified Cassidy Eyecare for dedup (clean) and
--   MX (pass) before insertion. Clinic/Other now at 10%, comfortably under its 15% cap with one more
--   genuine standout added. East Auckland insurance/accountants and CBD recruitment are not
--   confirmed fully dry (just didn't yield in the time spent) - a register-based check (NZ Law
--   Society, Companies Office) rather than general web search might do better if revisited.
-- Batch 26 (23:40 NZT Sunday, coordinator, 23:05 firing, from two more parallel report-only forks
--   trying genuinely fresh angles [private membership clubs with a clubhouse - golf/yacht/bowling;
--   boutique architecture in Parnell/Newmarket/Kingsland/Three Kings + QS/PM consultancies + print/
--   signage companies]): the architecture/QS/signage fork found 1 A-grade (Crosson Architects,
--   Ponsonby, named Principal Jerome Buckwell + Creative Director Ken Crosson) after confirming
--   Cuesko (3-office borderline chain), Abri Architects (no role stated, caps at B) and most print/
--   signage candidates (Blink, Vivid Icon, Smartgraphics - no confirmed named-founder + own-site-
--   email combo) as dead/unusable. The private-clubs fork found 0 usable leads - this niche proved
--   a poor fit for this session's tooling: most club sites use JS-rendered contact forms or
--   Cloudflare-obfuscated emails this session's curl/WebFetch can't decode, so even where a named GM
--   exists (e.g. Royal Akarana Yacht Club's Ray Parry, Auckland Bowling Club's manager@ address) the
--   email could only be sourced from a third-party directory (Yachting NZ, Bowls NZ), which the hard
--   rule against third-party-only emails rules out - don't re-try golf/yacht/bowling clubs tonight
--   unless browser-based fetching becomes available. Verified Crosson for dedup (clean) and MX
--   (pass). Offices remains over target (43%) but this batch's one A-grade was still a worthwhile
--   find on a fresh angle. Remaining runtime should keep hunting fresh angles across categories
--   rather than re-sweeping suburbs already confirmed dry tonight.
-- Batch 25 (23:35 NZT Sunday, coordinator, 23:05 firing, from two more parallel report-only forks
--   [Offices: boutique accountants in Mt Eden/Kingsland/Ponsonby/Grey Lynn/Three Kings/Avondale,
--   insurance brokers CBD/Parnell/Newmarket, boutique law North Shore beyond Albany/Takapuna;
--   Education: fresh niche angles - allied-health/project-management/hospitality-management PTEs,
--   multi-tutor tutoring centres, single-site trade apprenticeship providers]): Offices fork found 1
--   A-grade (VGA Chartered Accountants, Mt Eden, named Founder/Director Virginia Gomes) after
--   confirming Baker Accounting/Cleaver Partners/SBA Ponsonby (no verifiable own-site email),
--   Prestige Insurance (no official website), BrokerWeb (AUB-Group-owned) and Browns Bay/Glenfield
--   law (no search results at all, possibly under-indexed rather than confirmed absent) as
--   dead/unusable. Education fork found 0 usable leads - allied-health/project-management PTEs all
--   trace back to the already-excluded Aspire2 Group or unreachable/unreliable providers; tutoring
--   centres are dominated by business-for-sale listings and franchises; trade apprenticeship training
--   is dominated by national chains (Skills Group, ETCO, Endeavour); swim schools beyond Ross Millar
--   (Dean Greenwood - confirmed 4-site chain) also dead. Education's easy ground is now effectively
--   exhausted for tonight. Verified VGA for dedup (clean) and MX (pass) before insertion. Offices is
--   now meaningfully over target (43% vs 40%) with its own easy ground also thinning - the remaining
--   runtime should lean toward a genuinely fresh angle (e.g. Browns Bay/Glenfield law via NZ Law
--   Society register directly rather than web search, or a last Hospitality/Clinic sweep) rather than
--   more generic suburb-by-suburb sweeps of the same four categories.
-- Batch 24 (23:30 NZT Sunday, coordinator, 23:05 firing, from three more parallel report-only
--   forks targeting fresh geography per batch 23's recommendation [Hospitality: breweries/taprooms
--   with kitchen + North Shore (Albany/Takapuna/Browns Bay/Milford/Northcote/Glenfield) and South
--   Auckland (Manukau/Papatoetoe/Otahuhu/Mangere Bridge); Offices: boutique law/property-
--   management/recruitment in Takapuna/Albany/Mt Eden/Kingsland/Newmarket/Parnell/CBD; ECE: fresh
--   South Auckland + North Shore suburbs]): Hospitality fork found 1 A-grade (Epic Beer, Onehunga
--   craft brewery, named Founder Luke Nicholas) after confirming Hallertau (no name+email),
--   Browns Bay/Milford wine bars (named only vaguely in press) and Manukau/Papatoetoe/Otahuhu
--   function venues (business-for-sale listings naming brokers, not operators) as dead/thin - North
--   Shore and South Auckland independent restaurant/bar ground is now confirmed thin city-wide for
--   A-grade. Offices fork found 1 A-grade (DK Law, Kingsland, named Director Kristine King via NZ
--   Law Society register) after confirming Quinovic (nationwide franchise, excluded), Debbie Graham
--   & Associates (no named contact on own site, borderline chain) and Takapuna/Albany boutique law
--   searches as dead/unusable - Albany property management is dominated by franchise brands. ECE
--   fork found 0 usable leads across Manukau/Papatoetoe/Otahuhu/Mangere Bridge/Manurewa/Albany/
--   Browns Bay/Milford/Takapuna/Northcote/Glenfield - confirmed that independent Auckland ECE
--   centres overwhelmingly don't publish an owner/manager name alongside a working email on their
--   own site; general ECE suburb sweeps are no longer worth running for the rest of tonight (one
--   found, Kiddos Childcare Otahuhu, turned out to be a 2-site Birkdale/Otahuhu group - not used).
--   Both new A-grade leads verified for dedup (clean) and MX (both pass) by the coordinator.
--   Hospitality independent-restaurant/bar ground is now confirmed essentially exhausted citywide;
--   remaining yield for the rest of tonight is likely to come from Offices niches not yet tried
--   (e.g. boutique law in North Shore beyond Albany/Takapuna, insurance brokers CBD/Parnell) or
--   incidental finds while researching other categories.
-- Batch 23 (23:20 NZT Sunday, coordinator, 23:05 firing, from three more parallel report-only
--   forks targeting fresh ground per batch 22's recommendation [Hospitality: boutique catering with
--   own venue space + breakfast/brunch/larger cafes in Henderson/Mt Albert/Blockhouse Bay/Pt
--   Chevalier/Westmere/Freemans Bay/Eden Terrace/Sandringham/Morningside; Offices: engineering/
--   architecture/marketing in Mt Albert/Pt Chevalier/Henderson/Manukau/Howick/Pakuranga plus IT in
--   CBD/Newmarket/Parnell; Education+standout-Clinic: single-site NZQA business/IT colleges and
--   standout-only clinics in fresh suburbs]): Hospitality fork found 1 A-grade (The Alderman,
--   Henderson, named owners Donna Hutchins & Shaun Margan) after confirming Seabreeze/Garnet Station
--   (no locatable own domain), Taste/Great Catering (no confirmed current owner+email), Platter
--   Express/Mustard Kitchen/Pt Chev and Sandringham cafes (no named-owner+email combo) as dead/thin.
--   Offices fork found 1 A-grade (Vemo IT Solutions, Epsom, named MD Ahmed Al-joubory + Director Tony
--   Cox) after confirming Pakuranga engineering (Robust Engineering, Designport - no own site/email),
--   Howick marketing agencies (too small or no named contact), Henderson/Manukau architecture and
--   Kinetics IT group (too close to a multi-brand chain structure) as dead/unusable. Education+
--   standout-Clinic fork found 0 usable leads: Techtorium IT college (Newmarket) confirmed single-
--   site but no named leader (B at best, correctly skipped to protect B-ratio and because Education
--   is already on target); Clinic/Other sweep (Mt Albert/Pt Chevalier/Westmere/Freemans Bay/Eden
--   Terrace dental/vet/gym) found named contacts only via third-party sources (e.g. The Cobalt Club
--   co-founders Amber Reid/Willis Alatini - email only on a third-party App Store listing, not the
--   business's own site, so correctly skipped per the no-third-party-email rule) or in explicitly
--   excluded ground (Lynfield Vets, Mt Roskill). Both new A-grade leads verified for dedup (clean)
--   and MX (both pass) by the coordinator before insertion. Hospitality's easy independent-cafe/
--   restaurant ground is now confirmed thin across nearly all of inner Auckland; Clinic/Other and
--   single-site PTEs are both confirmed hard to mine for A-grade. Next batches should keep leaning
--   Offices/Education where a fresh angle exists (e.g. licensed bars/breweries with taproom+kitchen,
--   boutique law/engineering/property-management in suburbs not yet tried) and accept a slower
--   per-batch yield as tonight's easy ground continues to run out.
-- Batch 22 (23:05 NZT Sunday, coordinator, 23:05 firing, from three parallel report-only forks
--   targeting fresh ground per batch 21's recommendation [Offices: recruitment/insurance-brokers/
--   property-managers/digital-agencies in Newmarket/Parnell/Takapuna/Albany/Mt Eden/Kingsland;
--   Education: ECE + fresh PTE niches in Mt Eden/Epsom/Remuera/Parnell/Newmarket/Grey Lynn/Ponsonby/
--   Herne Bay/St Heliers/Kingsland/Three Kings/One Tree Hill; Hospitality: CBD/Britomart/Wynyard/
--   K Road/Kingsland/Grey Lynn/Ponsonby/Mt Eden Village/Three Kings/Avondale/New Lynn, with South/
--   North fallback]): Offices fork found 1 A-grade (Blackmore Virtue & Owens, Newmarket chartered
--   accountants, 3 named Directors) after confirming Kea Property Group (no email), Consult
--   Recruitment (nationwide chain), Public Eye/Forge Creative and Authentic Digital (no named
--   contact found) and all Albany-area insurance/wealth-management firms as dead or chain-dominated.
--   Education fork found 1 A-grade (Our Family Early Learning Ltd, Sunnynook, named Owner/Manager
--   Debby) after confirming the named inner-suburb ECE list (Mt Eden/Epsom/Remuera/Parnell/
--   Newmarket/Grey Lynn/Ponsonby/Herne Bay/St Heliers) is dominated by chains (BestStart, Kindercare,
--   Evolve, ACG, Bear Park, a newly-identified 4-site Remuera Montessori group) or no-email centres,
--   and beauty/welding/driving/flight-school PTE niches as liquidated, chain-owned, or contact-less.
--   Hospitality fork found 0 A-grade (ground confirmed dry/chain-dominated - CBD/Britomart run by
--   Nourish Group, Wynyard Quarter by NZVC, most Kingsland/K Road/Grey Lynn/Ponsonby/Avondale/New
--   Lynn venues directory-listing-only) but surfaced 2 B-grade (The Garden Shed function venue Mt
--   Eden, Wander eatery/bar Wynyard Quarter - both own-domain general emails, no named contact).
--   All 4 verified for dedup (clean) and MX (all pass) by the coordinator before insertion. Added 2
--   A-grade + 2 B-grade. B-ratio now 19.6%, still under the ~20% cap. Hospitality A-grade and most
--   inner-suburb ECE ground now confirmed essentially exhausted for tonight; next batches should try
--   boutique catering companies with their own event space, independent breakfast/brunch venues in
--   Henderson/Mt Albert/Blockhouse Bay, or pivot further into Offices/Education niches not yet tried
--   (e.g. engineering/architecture in fresh suburbs, NZQA business/IT colleges with a confirmed-live
--   own site).
-- Batch 21 (23:05 NZT Sunday, coordinator, 21:05 firing, from a single report-only research round
--   targeting fresh Education niches [NZQA-registered English language schools and trade/vocational
--   training colleges]): Aspiring Language Institute (ALI Education Ltd) was identified and
--   correctly excluded as a 3-Auckland-site chain (CBD/Botany/Browns Bay per the TEC provider
--   directory). New Zealand School of Food and Wine (Viaduct) turned out to be an exact duplicate
--   already in leads-sunday-2026-11-22.sql. New Zealand Language Centres (NZLC, Queen Street) had
--   only ever been mentioned in this file's own batch-2 commentary as a "held back" B-grade
--   candidate (no actual insert row existed for it) - fresh research this round found its own 2025
--   student handbook names three directors (Miles Stewart, Justin Mastoyo, Makiko Kunitate), which
--   upgrades it to A-grade per tonight's established pattern (named decision-maker + general
--   own-site email = A, as used for Fundagroup and The Engineering Collective earlier). Added 1
--   A-grade (NZLC). Professional Business and Restaurant School, Imperial College of New Zealand,
--   and Seafield School of English dead-ended on no locatable own website or no named contact.
-- Batches 17-20 (22:12-22:55 NZT Sunday, coordinator, 21:05 firing): four consecutive research
--   rounds (8 parallel forks total) across a wide spread of niches came back almost entirely dry or
--   duplicate - confirming tonight's easy ground is now heavily mined out. Niches tried and
--   confirmed dead/exhausted this stretch (do not re-research any of these for the rest of the
--   campaign): West Auckland accountants/law firms (2 candidates found were both exact duplicates -
--   McLean Law already in 2026-11-29 batch, Davenports West already in seed-7.sql under a slightly
--   different legal-suffix name); boutique hotels/motels/function venues anywhere in Auckland;
--   independent/private schools, music/dance schools, standalone event/wedding venues; independent
--   retail showrooms and car/boat/appliance/flooring dealers; independent travel agencies (one
--   near-miss, 360edge Glendowie, flagged as possibly home-based so not used) and funeral homes (all
--   either 3+-site chains or now part of InvoCare/Propel corporate groups); independent audiology
--   clinics and genuinely non-franchise boutique real estate agencies; a second architecture/
--   insurance-broker sweep in South/West Auckland/North Shore (one flagged Jurado Architects
--   candidate had a co-working-space address conflict, not used). Added 1 A-grade from a second
--   freight-forwarding sweep in industrial suburbs (Penrose/Mt Wellington/East Tamaki/Wiri/Otahuhu/
--   Airport Oaks): Freight Direct NZ Ltd, Penrose, named founder/MD with personal email. IT/MSP
--   firms in the same industrial suburbs were also thin (no A-grade). Given how dry this stretch
--   was, the next batch should either try a genuinely different category framing or accept a slower
--   per-batch yield for the remainder of tonight's firing.
-- Batch 16 (22:12 NZT Sunday, coordinator, 21:05 firing, from two parallel report-only forks
--   targeting Hospitality + standout Clinic/Other in fresh East Auckland ground [Howick/Pakuranga/
--   Botany/East Tamaki/Highland Park/Bucklands Beach/Half Moon Bay] and fresh Offices niches
--   [independent financial planning/wealth management/mortgage brokers; boutique digital/web/
--   branding agencies, distinct from the advertising/PR/media niche already found weak]): the East
--   Auckland sweep came back completely dry (0 A, 0 B) - that ground is dominated by chains (Star
--   Group, Pet Doctors, fitness franchises) or businesses with no email published anywhere on their
--   own basic/template sites, even checking raw HTML/schema markup. Financial planning/mortgage
--   brokers were also thin (named directors mostly surface only in third-party trade-press, not on
--   their own sites). Added 1 A-grade (The Web Guys, boutique Parnell digital/web agency, ~20 staff,
--   named Founder/MD Sam Raines with personal-page email). Held back 2 B-grade (Star Mortgage &
--   Insurance Albany - named founder unconfirmed on own site; Mortgage Managers Hobsonville - named
--   advisers with personal emails but no decision-maker title) to protect the B-ratio. Confirmed
--   East Auckland hospitality/clinics and financial-advice firms as thin ground - don't re-mine
--   either. Offices remains the only category meaningfully over target (42%); next batches should
--   keep favouring Education/Hospitality/Clinic-Other, or accept Offices staying slightly over since
--   it is still the most reliable yield.
-- Batch 15 (21:55 NZT Sunday, coordinator, 21:05 firing, from two parallel report-only forks
--   targeting standout-only Clinic/Other [Remuera/Epsom/St Heliers/Mission Bay/Glendowie/Ellerslie/
--   Royal Oak/One Tree Hill/Sandringham/Mt Roskill] and fresh Offices suburbs [boutique accountants/
--   law/engineering in Albany/Henderson/Manukau/Takapuna/Mt Wellington/Ellerslie/Greenlane/
--   Remuera]): Clinic/Other sweep found zero standout A-grade (confirmed genuinely thin - mostly
--   directory-only dental/physio/chiropractic/optometry listings with no official own-site found;
--   the one B candidate, Neo Design Glenfield showroom, had a template-bug email issue across its
--   named directors so was not used). Offices fork proposed 3 candidates, but 2 (Sweetman Law
--   Takapuna, Integrity Law Papatoetoe) turned out to already be inserted in
--   2026-08-02-sales-leads-seed-8.sql - correctly skipped as duplicates. Added 1 A-grade (The
--   Engineering Collective, boutique structural engineering consultancy, Ellerslie, named Director
--   Greg Davies). Clinic/Other remains comfortably under its 15% cap at 10% - per the fork's
--   recommendation, it's fine to leave this category under-target rather than force weak leads;
--   next standout-only attempt should try Howick/Pakuranga/Titirangi or a different vertical
--   (independent car dealerships/showrooms, specialist retail with real back-office staff) rather
--   than re-mining Remuera/Epsom/St Heliers. Offices is now the only category meaningfully over
--   target (42% vs 40%) - ease off Offices for the next batch or two.
-- Batch 14 (21:40 NZT Sunday, coordinator, 21:05 firing, from two parallel report-only forks
--   targeting fresh Hospitality [Mission Bay/Devonport/Birkenhead/Beachlands/Clevedon/Kumeu/
--   Viaduct] and fresh Education [PTEs/tutoring centres in Manukau/Henderson/East Tamaki/
--   Papatoetoe/Takapuna-Northcote]): both niches came back thin with mostly duplicates of earlier
--   research. Homai Study Centre and Soljans Estate Winery turned out to already be inserted in
--   leads-sunday-2026-11-22.sql and 2026-07-06-sales-leads-seed-5.sql respectively - correctly
--   skipped as duplicates. Duo Eatery (Birkenhead) had been checked in a prior batch (Nov 22) and
--   rejected for "no email found on own site," but a closer re-check of its own site's raw HTML
--   found a published email inside the site's own schema.org LocalBusiness JSON-LD markup
--   (hello@duoeatery.co.nz) - this counts as the business's own site, so added as A-grade. Added 1
--   A-grade total (Hospitality: Duo Eatery). Held back 4 B-grade Hospitality candidates found by the
--   fork (Vin Alto Clevedon, Hallertau Riverhead/Clevedon, Moxie Birkenhead, The Esplanade Hotel
--   Devonport - all own-site email, no named contact) and 2 B-grade Education candidates (Techtorium
--   Newmarket, International Travel College East Tamaki - both own-site general emails, no named
--   contact) to protect the B-ratio, now back under cap at 19%. Devonport/Birkenhead/Mission Bay
--   hospitality and Manukau/Henderson/East Tamaki Education PTEs are now confirmed thin for A-grade -
--   next batches should try different ground.
-- Batch 13 (21:18 NZT Sunday, coordinator, 21:05 firing - this is the first batch of this firing,
--   resuming from batch 12's handoff. From two parallel report-only forks targeting fresh Offices
--   niches [boutique architecture, recruitment, insurance brokers, boutique property management in
--   Albany/Takapuna/Henderson/Manukau/Mt Wellington/Newmarket] and a second round of standout-only
--   Clinic/Other plus fresh-niche Education [Pakuranga/Howick/Albany/Takanini/Papatoetoe/Mt
--   Wellington clinics; flight/trade-training PTEs]): added 5 A-grade (4 Offices: Studio2 Architects
--   Parnell [named co-principal, own-site email], Becroft Howie Architects Hillcrest [named director,
--   own-site email], Argyle Property Group Newmarket [named MD + alt director, both personal
--   @argyle.co.nz emails], Fundagroup Insurance Brokers Papatoetoe [named CEO]; 1 Clinic/Other:
--   Marina Dentists Pine Harbour/Half Moon Bay [named owner-principal dentist, 2-site independent
--   practice]). Held back 4 verified B-grade candidates to keep the B-ratio under its ~20% cap (it
--   was already at 20.4% before this batch): Alignworks Ltd Epsom architects (named principals, but
--   directory-sourced email), Auckland Aero Club Ardmore flight training (named Chief Flying
--   Instructor, general team email only), English Teaching College Browns Bay (general office email,
--   no named contact, multi-campus - needs confirming as single-Auckland-site before reuse), TomFit
--   Gym Albany (independent, own-site email, no named owner) - see scratchpad pending-b-grade.md.
--   Clinic/Other sweep (Pakuranga/Howick/Albany/Takanini/Papatoetoe/Mt Wellington) is now confirmed
--   thin: most candidates were multi-site chains (Takanini Veterinary Hospital/NZVHG, Unity Studios,
--   Visique, NumberWorks'nWords) or lacked a named contact + own-site email. Several Offices
--   candidates dead-ended too (Recruit I.T., ERG Recruitment, Insurance Design, Cato Bolam - a
--   4-Auckland-site chain, excluded). All four categories remain close to target; Offices is now
--   slightly over (42% vs 40%) so the next batch should favour Hospitality/Education/Clinic-Other.
-- Batch 12 (19:28 NZT Sunday, coordinator, 16:05 firing, from a report-only fork targeting fresh
--   Offices niches: immigration consultancies, freight forwarding/logistics office admin,
--   translation/interpreting, advertising/PR/media): added 2 A-grade (Hemisphere Freight Services
--   Ltd Parnell - 30 staff per own site, named co-founder with personal email; Vertical Logistics
--   Ltd Takanini - 5+ named staff with personal own-domain emails, boutique NZ-owned freight
--   forwarder) and 1 B-grade (Immigration Chambers/"iclegal" CBD - named Founder David Fisher with
--   full professional title, general firm email only). Held back 2 more verified B-grade
--   candidates (GO Logistics Group Wiri, Jenners Worldwide Freight Airport Oaks [street address
--   needs re-confirmation before use] - see scratchpad pending-b-grade.md). Translation/
--   interpreting and advertising/PR/media confirmed as weak niches for the 5-100-staff-with-named-
--   contact bar - almost all are sole-trader operations or lack any published email. Offices is now
--   back almost exactly at its 40% target (40%) after several batches of deliberate rebalancing;
--   all four categories are now close to their ideal mix. This is the last batch of the 16:05 NZT
--   firing - a draft PR (#709) tracking this file has been open since 84 leads and kept updated
--   with each batch; the 21:05/23:05/00:05 NZT firings tonight should resume by reading this file
--   and continuing to append.
-- Batch 11 (19:22 NZT Sunday, coordinator, 16:05 firing, from two parallel report-only forks
--   deliberately avoiding Offices again: Education [independent swim schools and gymnastics/martial
--   arts clubs with their own dedicated premises, not shared public facilities] and Hospitality
--   [catering companies with real commercial-kitchen premises, plus remaining boutique hotels]):
--   added 9 A-grade (5 Education: Trent Bray Swim School Mt Eden, Eastern Suburbs Gymnastics Club
--   Glen Innes, GroundControl BJJ Academy East Tamaki, Tri Star Gymnastics Club Mt Roskill,
--   Waitakere Gymnastics New Lynn - all own-premises facilities with named GM/chairperson/head
--   coach, several cross-verified via the official NZ Charities Register; 4 Hospitality: Sherry
--   Kitchen Northcote catering, Cook and Butler Cuisine Albany catering, The Great Catering Company
--   Grey Lynn [named owner from press, email from own site], The Boatshed Hotel Waiheke Island) and
--   2 B-grade (Ross Millar Swim School Mt Eden - own-premises pool, no named contact, email on an
--   xtra.co.nz address published on own site; The Oyster Inn Waiheke Island - own-site email, no
--   named contact). Held back 2 more B-grade candidates to keep the ratio at exactly the 20% cap
--   (Waterhole Swimming Centre Glen Eden, The Great Ponsonby ArtHotel - possible pending ownership
--   change per an undated "For Sale" article, worth rechecking later - see scratchpad
--   pending-b-grade.md). This is the FIRST batch tonight where Offices has dropped below its 40%
--   target (now 38%) after several batches of deliberately steering toward Education/Hospitality -
--   both are now slightly over target (27% and 24%) so the next batches should rebalance back
--   toward Offices and/or Clinic/Other (still comfortably under its cap at 11%).
-- Batch 10 (19:02 NZT Sunday, coordinator, 16:05 firing, from two parallel report-only forks
--   deliberately steered AWAY from Offices per the batch-9 course correction, targeting Education
--   [West Auckland/outer ECE: Riverhead/Sandringham/Blockhouse Bay/Te Atatu/Whangaparaoa] and
--   Hospitality [Mt Eden/Kingsland/Avondale/New Lynn/Kumeu-area venues]): added 5 A-grade (3
--   Education: Riverhead Montessori Learning Centre, Caterpillar Kids ELC Sandringham, Happy Hearts
--   Riverhead ELC; 2 Hospitality: Forest Restaurant Mt Eden [independently owned by two named
--   chef/host owners], New Lynn Memorial RSA) and 1 B-grade (Auckland RSA, inside the Eden Park
--   stadium precinct, Mt Eden - named President and Secretary via the official RSA national
--   directory, but the club''s own site was down [HTTP 503] so the email couldn''t be freshly
--   re-confirmed live, capping it at B). Held back 5 more verified B-grade candidates to keep the
--   ratio at ~20% (The Village ELC Blockhouse Bay, The Fire Station ELC Te Atatu Peninsula, Pukeko
--   ELC Whangaparaoa [recent ownership change - timing hint], Avondale RSA, Mt Eden Bowling Club -
--   see scratchpad pending-b-grade.md). Education and Hospitality are now both close to their
--   targets (24% and 21% respectively). Offices remains the only category still meaningfully over
--   target (43% vs 40%) - continue avoiding further Offices research for now. Confirmed this exact
--   Mt Eden/Kingsland/Avondale/New Lynn/Three Kings/Blockhouse Bay/Kumeu hospitality cluster and the
--   Mt Albert/Massey/Westgate/Kumeu/Waiuku/Clevedon/Orewa ECE cluster are both now heavily mined -
--   most remaining candidates in either are chains, lack any named contact, or have real owners
--   named only in press/job ads with no own-site email.
-- Batch 9 (18:50 NZT Sunday, coordinator, 16:05 firing, from two parallel report-only forks
--   targeting Offices [quantity surveyors/building certifiers/valuers/project managers - a fresh
--   niche rather than suburb sweep] and a third standout-only Clinic/Other round [independent
--   vets/optometry/podiatry/fitness, found to be heavily pre-mined]): added 5 A-grade (1 Clinic/
--   Other: Perform Podiatry Remuera; 4 Offices: MPM Projects Grey Lynn, Hampton Jones CBD building
--   surveying, Rawlinsons CBD quantity surveyors [est. 1933], CPMC Limited Northcote development/
--   project management) and 2 B-grade Offices (Argest East Tamaki building compliance, BC Group
--   Onehunga BWOF/compliance - NZ''s largest per own copy, 17 head-office staff, no currently-
--   verified named contact). IMPORTANT COURSE CORRECTION: Offices is now notably over-target at
--   46% (vs 40%) after several consecutive Offices-heavy batches - STOP researching more Offices
--   for the next few batches and prioritise Hospitality and Education instead, which are both
--   slightly under target. Clinic/Other remains right at its 15% cap after a genuinely
--   standout-only round (every vet/optometry/podiatry candidate this round was either a confirmed
--   duplicate - Lynfield Vets was already in leads-sunday-2026-10-11.sql - a multi-site chain, or
--   lacked a verifiable named contact + own-site email). B-ratio is 16/78 = 20.5%, essentially at
--   the campaign cap.
-- Batch 8 (18:32 NZT Sunday, coordinator, 16:05 firing, from two parallel report-only forks
--   targeting Hospitality [South Auckland: Papakura/Pukekohe/Manukau/Botany, and separately North
--   Shore: Milford/Albany/Glenfield/Browns Bay/Orewa/Silverdale]): added 2 A-grade (Franklin Club
--   Pukekohe private members' club, Wainui Golf Club Silverdale) and 1 B-grade (Hibiscus Coast
--   Community RSA Stanmore Bay - named Club Manager from the official RSA national directory, but
--   the email couldn't be independently re-confirmed on the club's own heavy-Wix site, so graded B
--   on the directory-sourced-email rule rather than A). Held back 6 more verified B-grade
--   candidates to keep the ratio near 20% (Pukekohe Cosmopolitan Club, Stampede Restaurant & Bar
--   Papakura [recent ownership change - good timing hint], Milford Motel [a bar/gastropub despite
--   the name], Bays Club Browns Bay, Gao Albany, Vaughan Park Retreat Torbay, The Hub Milford - see
--   scratchpad pending-b-grade.md). Confirmed golf clubs are now a fully dead end (the existing
--   seed-4.sql batch already exhaustively covered Auckland golf clubs); South Auckland and North
--   Shore hospitality beyond Milford/Pukekohe/Papakura are dominated by multi-site chains (Lone
--   Star, The Good Home, The Beer Spot, Star Group''s Postman''s Leg/Merchant Pub Co, Xi''an Food
--   Bar) or venues with no own-site email at all. Mix remains excellent across all four categories.
-- Batch 7 (18:12 NZT Sunday, coordinator, 16:05 firing, from two parallel report-only forks
--   targeting Education [Remuera/Parnell/Kohimarama/St Heliers/Orakei/Meadowbank/Glen Innes
--   independent ECE/small schools/tutoring] and Offices [Rosebank Rd/Wairau Valley/Mt
--   Wellington/Southdown/Wiri/Otahuhu/Mangere light-industrial precincts]): added 7 A-grade (3
--   Education: Orakei Montessori Pre-School, Thinking2morrow Remuera tutoring, Kohi Learning
--   Centre Kohimarama [trust-operated but a standard fee-charging commercial ECE]; 4 Offices: Birch
--   Surveyors Penrose, Gaia Engineers Mt Wellington geotechnical, Apex Water Mt Wellington water
--   treatment engineering, Carter & Associates Ellerslie chartered accountants) and 1 B-grade
--   (Bumblebees Childcare Centre Glen Innes - own-site email, no named contact). Held back 2 more
--   verified B-grade candidates to keep the ratio under the 20% cap (Remuera Montessori Ltd -
--   directory-sourced email rather than own-site; Tse Architects Ellerslie - own-site email, no
--   named contact - see scratchpad pending-b-grade.md). Education now sits EXACTLY at its 25%
--   target for the first time tonight. Offices is now 44% (notably over its 40% target) and
--   Clinic/Other is comfortably under its 15% cap at 13% - recommend future batches ease off
--   Offices and prioritise Hospitality/Clinic-Other (or keep pushing Education, which still has the
--   most verified-candidate momentum) rather than more Offices research. Confirmed Rosebank
--   Rd/Wairau Valley/Southdown/Wiri/Otahuhu/Mangere are overwhelmingly light-industrial/
--   manufacturing precincts with very few standalone professional-office tenants meeting the
--   5-staff-plus-named-contact bar - most "Engineers - Consulting" directory hits there turned out
--   to be firms merely listing those suburbs as service areas, physically based elsewhere.
-- Batch 6 (17:55 NZT Sunday, coordinator, 16:05 firing, from two parallel report-only forks
--   targeting Offices [Epsom/Mt Eden/Milford further coverage, after North Shore coastal suburbs
--   Half Moon Bay/Bucklands Beach/Murrays Bay/Mairangi Bay/Castor Bay/Beach Haven/Greenhithe proved
--   barren - residential beach suburbs with little real office stock] and Education [music/art/drama
--   schools and fresh NZQA trade PTEs, also found exceptionally thin after exhausting the niche]):
--   added 4 A-grade Offices (Sellar Bone & Partners Epsom law firm, HPCA Limited Milford chartered
--   accountants, Young+Richards Mt Eden architecture studio, Morrison Architects Mt Eden) and 1
--   B-grade Education (Edvance Limited, Epsom NZQA workplace-literacy/leadership PTE, ~13 staff,
--   named Associate Director but general email only). Held back a second Education B-grade
--   candidate (Transformation Academy, Northcote youth foundation-skills PTE) to keep the B-ratio
--   exactly at the 20% cap - its named contact is weaker (two different people, no confirmed title
--   for either) - see scratchpad pending-b-grade.md. Mix is now very tight: Offices 43% (slightly
--   over its 40% target), Education 22%, Hospitality exactly at its 20% target, Clinic/Other
--   exactly at its 15% cap. Confirmed the North Shore coastal suburbs and the
--   music/art/drama/tutoring/trade-PTE niche are both now close to exhausted at the quality bar
--   this campaign requires - every genuine candidate found was either a sole-trader/boutique
--   practice below the 5-staff floor, a franchise branch (SBA Milford/Mairangi Bay/Browns Bay), or
--   already a confirmed duplicate from a prior session. Recommend future batches prioritise
--   Education specifically (now the furthest under its 25% target) via a different angle -
--   Remuera/Parnell/Kohimarama/St Heliers independent schools or ECE, or relaxing to adjacent
--   categories - and ease off Offices/Clinic-Other until the other two catch up.
-- Batch 5 (17:42 NZT Sunday, coordinator, 16:05 firing, from three parallel report-only forks
--   targeting Offices [Howick-proper/Birkenhead/Northcote/Devonport], Hospitality [Mission
--   Bay/St Heliers/Northcote/function venues] and a second standout-only Clinic/Other round): added
--   10 A-grade (4 Offices: Fencible Law Howick, Spice HR Howick, Hounsell Accounting Birkenhead,
--   Chapman Jones Law Devonport; 4 Clinic/Other standouts: AJP Studio Herne Bay independent pilates
--   [9 staff], Beachlands Medical Centre [~26 staff], Beachlands Physio [10 staff, co-located with
--   the medical centre], Thompson Dental Mt Roskill; 2 Hospitality: The Engine Room Northcote Point
--   [20th-anniversary restaurant], Annabelles St Heliers waterfront restaurant) and 2 B-grade
--   (Porch Bar & Eatery St Heliers, Stafford Road Wine Bar Northcote Point - both own-site emails,
--   no currently-confirmed named contact). Mix is now excellent - Offices exactly at its 40% target,
--   Education/Hospitality both close to their targets, Clinic/Other at 16% (just over its 15% cap,
--   acceptable given this batch was standout-only). B-ratio is now exactly 20% (11/55) - right at
--   the campaign cap, so future batches should skew toward A-grade only until more A's create
--   headroom. Caught and dropped several near-miss candidates rather than padding B (Celsius
--   Gastrobar - no MX; Hello Sailor Half Moon Bay - exact duplicate of an existing row; Moretons Bar
--   - now Star Group-owned, excluded as a chain; three Birkenhead venues under the same
--   husband-wife ownership - treated as a single 3-site operator per this file's existing Water
--   Boy/The Corner convention, excluded). Howick/Birkenhead/Northcote/Devonport offices and the
--   Mission Bay/St Heliers/Remuera/Avondale/New Lynn hospitality cluster are both now close to
--   exhausted - recommend future batches try Takapuna CBD proper, Albany, Glenfield, or wider South
--   Auckland function venues next.
-- Batch 4 (17:25 NZT Sunday, coordinator, 16:05 firing, from three parallel report-only forks
--   targeting Offices [Papakura/Drury/Pukekohe, and separately Glen Eden/Titirangi/Hillsborough/
--   Mangere/Flat Bush/Botany] and Education [South Auckland ECE/PTE]): added 4 A-grade (2 Offices:
--   Tael Solutions Glen Eden chartered accountants, Mana Law East Tamaki; 2 Education: Oceania
--   Career Academy Mangere NZQA Pasifika workforce PTE, Young Petals ELC Drury) and 1 B-grade
--   (Complete Legal, a South Auckland family-law firm with two offices in Papakura and Pukekohe,
--   ~18 staff, named Director Grant Litchfield but only a general inbox tied to him). Caught and
--   EXCLUDED a duplicate: one parallel fork re-surfaced "Caliber Design" (same company, same East
--   Tamaki address, same email daniel.duplessis@caliberdesign.co.nz already added in batch 2) -
--   correctly identified via a fresh grep of this file before writing, not re-inserted. Held back 5
--   more verified B-grade candidates to keep the ratio near ~20% (Hunter Withers Pukekohe
--   accountants, Hurley Architects Pukekohe, Vision College Papakura PTE, People Potential Papakura
--   PTE, South Pacific Insurance Brokers Hillsborough - see scratchpad pending-b-grade.md). This
--   round confirmed the Papakura/Drury/Pukekohe/Takanini/Manurewa and Glen Eden/Titirangi/
--   Hillsborough/Blockhouse Bay/Mangere/Mangere Bridge suburb clusters are now thin for BOTH Offices
--   and Education - low-density residential suburbs dominated by 1-4 person boutique practices
--   below the 5-staff floor, or firms already mined in prior sessions (Chester Grey, Drumm Nevatt &
--   Associates, Murray Sharma & Associates, Pukekohe Christian School all hit as confirmed dupes
--   this round). Recommend future batches tonight pivot to suburbs not yet tried: Howick-proper
--   (law/accounting, flagged as promising by this round's dead-end notes), North Shore further out
--   (Browns Bay/Albany CBD further coverage), or revisit Hospitality/Clinic-Other now that Offices/
--   Education have caught up to their targets.
-- Batch 3 (17:10 NZT Sunday, coordinator, 16:05 firing, from three parallel report-only forks
--   targeting Offices [Grafton/Eden Terrace/Penrose/Rosedale, and separately Remuera/Onehunga] and
--   Education [Avondale outdoor-ed PTE, Ardmore flight training, independent hairdressing PTE]):
--   added 7 A-grade (4 Offices: Whitlock Williams Rosedale law firm, Team Recruitment Penrose
--   staffing agency, Goodwin Turner Albany commercial lawyers, Daniel Overton & Goulding/"DOG Law"
--   Onehunga; 3 Education: Heliflite Ardmore helicopter academy, The Dance Studio Morningside, 9
--   Geddes Terrace AdventureWorks Avondale outdoor-ed PTE) and 2 B-grade (HLK Jacob Eden Terrace
--   engineering consultancy - named director + personal email, capped at B only on an unconfirmed
--   Auckland staff count; Unique Academy of Hair & Beauty Pukekohe - independent NZQA hairdressing
--   PTE, specifically sought out as a non-chain alternative to the already-flagged 5-site Servilles
--   brand). Mix is now very close to ideal across every category - Offices 39% (vs 40% target),
--   Education 26% (vs 25%), Hospitality 21% (vs 20%), Clinic/Other 13% (under its 15% cap). Held
--   back 4 more verified B-grade candidates to keep the ratio near ~20% (Chatfield & Co Grafton
--   accountants, Yellowjelly St Heliers creative agency, Gandhi Lala Lawyers Royal Oak, Southern
--   Wings Ardmore flight academy - see scratchpad pending-b-grade.md). Dead-end niches this round:
--   Westhaven/Victoria Park/Silverdale offices (marina/retail/light-industrial, not professional-
--   office precincts); most suburban Remuera/Onehunga/Royal Oak/Mt Roskill law and accounting firms
--   are 1-3 person boutiques below the staff floor; Avondale/Mt Albert/Sandringham/Blockhouse Bay
--   tutoring centres remain thin (chains or unverifiable); independent (non-chain) hairdressing PTEs
--   are now essentially exhausted (Mr Barber Training Centre and Ardmore Flying School both have
--   named operators but genuinely no published email anywhere, so correctly dropped).
-- Batch 2 (16:50 NZT Sunday, coordinator, 16:05 firing, from four parallel report-only forks): added
--   11 A-grade (2 Offices: PageProof Birkenhead SaaS, Heights Property Management Mt Eden; 2
--   Education: PassRite Driving Academy Onehunga, Languages International CBD language school; 3
--   Hospitality: Atelier/Chapel Bar & Bistro/Farina, all Ponsonby/K Road restaurants with named
--   owners from press cross-referenced against own-site emails; 4 Clinic/Other standouts: 09 Thrive
--   and CrossFit JGN and CrossFit Hibiscus Coast [independent CrossFit boxes, named owners/
--   directors], Jag Kitchens [Flat Bush kitchen/joinery showroom+factory, 3 named owners]) and 3
--   B-grade (CodeBlue Mt Eden IT - named Sales Manager but general email only; The Esplanade Hotel
--   Devonport - substantial boutique hotel, no named contact; Neo Design Glenfield - showroom+
--   factory, no currently-confirmed named contact). Dropped RedSpark Creative (Ponsonby marketing
--   agency) despite named owners with personal own-site emails - its own site flags itself as a
--   tiny "small... nimble team" likely under the 5-staff floor, and its exact address is
--   unconfirmed, so too risky to grade even B. Held back 7 further verified B-grade candidates to
--   keep the B-ratio near the ~20% cap (Bold Insurance, Marketing Minds, Auckland Welding School,
--   NZLC, Meraki Montessori, Prego, Freeman & Grey - see scratchpad pending-b-grade.md) for a later
--   batch. Clinic/Other is now at 17%, just over its ~15% cap - no more Clinic/Other leads until
--   other categories catch up. Offices remains furthest under its 40% target (34%) - priority for
--   the next batch.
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

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'PageProof', 'Offices', 'https://pageproof.com', 'approx 30-40', '80A Hinemoa Street, Birkenhead, Auckland 0626', 'Gemma Rann', 'CEO & Founder', 'hello@pageproof.com', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. SaaS company (online proofing/review software), Birkenhead office. Named CEO & Founder Gemma Rann with role on own About page; email published alongside her on the same page (pageproof.com/about). Staff size (~30-40) and address are consistent across three independent third-party directories, not stated on pageproof.com itself - worth a quick visual confirm before outreach. MX ok (pageproof.com -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('PageProof'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@pageproof.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Heights Property Management', 'Offices', 'https://www.heightspm.co.nz', NULL, '451 Mount Eden Road, Mount Eden, Auckland', 'Raimondo Venezia', 'Head of Property Management', 'info@heightspm.co.nz', '027 913 5180', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Independent (non-franchise) residential property management firm, Mt Eden. Named Head of Property Management Raimondo Venezia with direct mobile and email published on own homepage contact block. MX ok (heightspm.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Heights Property Management'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@heightspm.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'PassRite Driving Academy Ltd', 'Education', 'https://www.passrite.co.nz', 'approx 15-20', '49 Neilson Street, Onehunga, Auckland', 'Iain King', 'Managing Director', 'iain@passrite.co.nz', '09 636 0111', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Driving/heavy-vehicle & trade training academy, Onehunga (plus an Albany office - 2 Auckland locations, not a 3+ site chain). Named Managing Director Iain King, personal email on own Our Team page. MX ok (passrite.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('PassRite Driving Academy Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('iain@passrite.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Languages International Ltd', 'Education', 'https://www.languages.ac.nz', NULL, '27 Princes Street, Auckland 1010', 'Darren Conway', 'Managing Director', 'info@languages.ac.nz', '+64 9 309 0615', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. English language school for international students, single Auckland CBD campus, operating since 1977/78, independently owned since a 2017 management buyout from the founders. Named Managing Director Darren Conway on own "Our People" page; email from own Contact Us page (general address, tied to his named/titled bio on the same site). MX ok (languages.ac.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Languages International Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@languages.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Atelier', 'Hospitality', 'https://www.atelierkrd.co.nz', NULL, '292 Karangahape Road, Newton, Auckland 1010', 'Matt Gossett', 'Co-owner', 'hello@atelierkrd.co.nz', '+64 9 873 4657', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. French-tapas restaurant and wine bar on K Road. Named Co-owner Matt Gossett per NZ Herald coverage (July 2025); email published on own Contact page. MX ok (atelierkrd.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Atelier'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@atelierkrd.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Chapel Bar & Bistro', 'Hospitality', 'https://www.chapel.co.nz', NULL, '147 Ponsonby Road, Auckland 1011', 'Kyle Anderson', 'Director/Owner', 'bar@chapel.co.nz', '+64 9 360 0996', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Bar/bistro on Ponsonby Road. Named Director/owner Kyle Anderson per NZ Herald receivership coverage; business restructured in 2024 under a new operating company still ultimately owned by Kyle & Deborah Anderson - fresh ownership is a good opener. Email published in the site''s own schema.org contact markup. MX ok (chapel.co.nz -> 1stdomains mail).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Chapel Bar & Bistro'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('bar@chapel.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Farina', 'Hospitality', 'https://www.farina.co.nz', NULL, '244 Ponsonby Road, Ponsonby, Auckland', 'Sergio Maglione', 'Owner', 'info@farina.co.nz', '09 390 6213', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Italian restaurant on Ponsonby Road, recently reopened after a full renovation - good pitch moment as they re-establish vendor relationships. Named Owner Sergio Maglione (and co-owner Mike Ross) per NZ Herald review; email from own Contact page. MX ok (farina.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Farina'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@farina.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select '09 Thrive', 'Clinic/Other', 'https://09thrive.co.nz', NULL, 'Unit 2, 49 Sainsbury Road, St Lukes Business Park, Mount Albert, Auckland 1025', 'Krista Sandford-Hill', 'Founder', 'krista@09thrive.co.nz', '021 1588776', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other. Independent CrossFit box (Built To Thrive CrossFit), Mt Albert business park, not home-based. Named Founder Krista Sandford-Hill cross-verified on own site and CrossFit.com''s official affiliate registry at the same address. Email from own homepage/contact. MX ok (09thrive.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('09 Thrive'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('krista@09thrive.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'CrossFit JGN', 'Clinic/Other', 'https://jgncrossfit.com', 'approx 8', '16c View Road, Henderson, Auckland 0612', 'Jamie Henry', 'Director', 'juggernautfitness1@gmail.com', '021 0262 4659', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other. Independent CrossFit box, Henderson, unusually large fully-named staff roster (8 incl. 2 Directors + an Operations lead) for a single-site box. Recently rebranded/re-affiliated from "Juggernaut Fitness" to official CrossFit JGN status - good opener re the rebrand. Named Director Jamie Henry (co-Director Malakai Otutaha), email from own homepage "Find Us" section (the business''s own published gmail address, not a directory pull). MX ok (gmail.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('CrossFit JGN'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('juggernautfitness1@gmail.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'CrossFit Hibiscus Coast', 'Clinic/Other', 'https://cfhc.co.nz', NULL, '4/675 Whangaparaoa Road, Stanmore Bay, Whangaparaoa 0932', 'Julz Halkyard', 'Owner & Head Coach', 'info@crossfithibiscuscoast.co.nz', '021 054 1349', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other. Independent CrossFit box, Hibiscus Coast, est. 2012. Named Owner & Head Coach Julz Halkyard matches own site and CrossFit.com''s official affiliate directory. Whangaparaoa is a satellite town roughly 35-45 min from the CBD - flag for service-radius/logistics before dialling. Email domain (crossfithibiscuscoast.co.nz) differs from the vanity site (cfhc.co.nz, which carries no MX itself) - MX ok on the email''s own domain, crossfithibiscuscoast.co.nz -> Google Workspace.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('CrossFit Hibiscus Coast'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@crossfithibiscuscoast.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Jag Kitchens', 'Clinic/Other', 'https://www.jagkitchens.co.nz', NULL, 'Unit 2, 1 Bishop Dunn Place, Flat Bush, Auckland 2013', 'Jen McLagan, Nick McLagan and Neal Parker', 'Owners', 'info@jagkitchens.co.nz', '09 271 3131', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other. Kitchen & joinery design/manufacture showroom with its own factory, Flat Bush - second-generation family business. Named Owners Jen McLagan, Nick McLagan and Neal Parker on own About page; recent ownership change (new co-owner Neal Parker) is a good opener. Email from own site footer/contact. MX ok (jagkitchens.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Jag Kitchens'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@jagkitchens.co.nz'));


insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Whitlock Williams Limited', 'Offices', 'https://www.whitlockwilliams.co.nz', 'approx 12', '44 Constellation Drive, Rosedale, Auckland 0632', 'Gillian Williams', 'Director', 'gillian@whitlockwilliams.co.nz', '(09) 489 2457', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Commercial/property/business law firm, Rosedale, ~12 staff all named on own team page with individual emails. Named Director Gillian Williams (co-director Lauren Willis also named), personal email from own Our Team page. MX ok (whitlockwilliams.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Whitlock Williams Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('gillian@whitlockwilliams.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Team Recruitment Ltd', 'Offices', 'https://www.teamrecruitment.co.nz', 'approx 12', '79A Rockfield Road, Penrose, Auckland 1061', 'Marie Howley-Watson', 'Managing Director', 'marie@teamrecruitment.co.nz', '+64 (09) 525 6400', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Recruitment/staffing agency (freight & supply-chain logistics specialism), Penrose, established 1995. Named Managing Director Marie Howley-Watson, personal email from own Consultants page (full named roster with individual emails). MX ok (teamrecruitment.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Team Recruitment Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('marie@teamrecruitment.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Goodwin Turner Commercial Lawyers', 'Offices', 'https://www.goodwinturner.co.nz', 'approx 5', 'Unit B3, 63 Apollo Drive, Albany, Auckland 0632', 'Scott Goodwin', 'Director', 'scott@goodwinturner.co.nz', '(09) 973 7350', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Commercial/franchise/IP law firm, Albany (5 named staff on own site - right at the staff floor). Named Director Scott Goodwin, personal email from own individual bio page (DDI + mobile + email all published). MX ok (goodwinturner.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Goodwin Turner Commercial Lawyers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('scott@goodwinturner.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Daniel Overton & Goulding', 'Offices', 'https://www.doglaw.co.nz', 'approx 30', '33 Selwyn Street, Onehunga, Auckland 1061', 'Tara Wratten', 'Managing Partner', 'tara@doglaw.co.nz', '09 622 2222', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Law firm (property, wills/trusts/estates, family, business, employment, litigation), trading as "DOG Law", Onehunga - ~30 staff (19 lawyers/partners + 11 support) all named on own site with individual emails; a Pukekohe satellite office doesn''t count toward the Auckland-chain rule. Named Managing Partner Tara Wratten, personal email from own Our People page. MX ok (doglaw.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Daniel Overton & Goulding'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('tara@doglaw.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Heliflite', 'Education', 'https://www.heliflite.co.nz', 'approx 12-15', '57 Victa Lane, Ardmore Airport, Papakura, Auckland 2582', 'Brett Sanders', 'CEO, Operations Manager & Maintenance Controller', 'sylvia@heliflite.nz', '+64 9 299 9103', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Helicopter flight training academy + charter, Ardmore Airport, ~12-15 named staff (family-run: Brett, Sylvia and Jake Sanders all named). Named CEO Brett Sanders on own Our Team page; email published on own site (Sylvia Sanders, Stores Manager/Accounts). MX ok (heliflite.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Heliflite'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sylvia@heliflite.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Dance Studio', 'Education', 'https://thedancestudio.co.nz', 'approx 24', '15 Morningside Drive, Morningside, Auckland', 'Jacqui Cesan', 'Director', 'admin@thedancestudio.co.nz', '09 849 3269', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Independent dance/performing-arts academy (incl. Boyzdance2 boys'' ballet programme), Morningside - ~24 named staff on own Our Team page. Named Director Jacqui Cesan with role on own site; email published on own site. MX ok (thedancestudio.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Dance Studio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@thedancestudio.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'AdventureWorks Limited', 'Education', 'https://www.adventureworks.co.nz', 'approx 15', '9 Geddes Terrace, Avondale, Auckland 1026', 'Mark Mandeno', 'Owner & Director', 'hello@adventureworks.co.nz', '09 846 2644', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. NZQA-registered outdoor-education PTE (Diploma in Outdoor Adventure Education, instructor quals, Duke of Edinburgh and school/youth programmes), Avondale, 15 named staff plus a contracted instructor pool. Named Owner & Director Mark Mandeno cross-verified between own site and the NZQA official provider register (providerId 803555001). MX ok (adventureworks.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('AdventureWorks Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@adventureworks.co.nz'));


insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Tael Solutions Ltd', 'Offices', 'https://www.taelsolutions.nz', NULL, 'Unit 1, 66 Glenmall Place, Glen Eden, Auckland 0602', 'Natasha McDowall', 'CEO & Founder', 'info@tael.co.nz', '+64 9 869 2200', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Chartered accountants / business advisory firm ("Tael Business Advisors"), Glen Eden. Named CEO & Founder Natasha McDowall (co-director Elton McDowall also named) on own site; site describes distinct office management/customer service/accounting/strategic planning functions implying a team beyond the two named leaders. Email from own Contact Us and Our People pages. MX ok (tael.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Tael Solutions Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@tael.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Mana Law', 'Offices', 'https://manalaw.co.nz', 'approx 7', 'First Floor, 320 Ti Rakau Drive, East Tamaki, Auckland 2013', 'Kevin K.H. Lo', 'Director', 'kevin.lo@manalaw.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Law firm (property, commercial, trust law), East Tamaki, 7+ staff named on own site (2 Directors + Senior Solicitor + Solicitor + 3 further named staff). Named Director Kevin K.H. Lo, personal email on own Meet the Team page. MX ok (manalaw.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Mana Law'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kevin.lo@manalaw.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Oceania Career Academy', 'Education', 'https://www.oca.nz', 'approx 15', '3A Rennie Drive, Mangere, Auckland', 'Anthony Tuitahi', 'Executive Director', 'info@oca.nz', '0800 622 871', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. NZQA-registered PTE (Pasifika workforce/career-pathways training), Mangere, ~15 staff per NZQA evaluation report. Named Executive Director Anthony Tuitahi (also named: Executive Chair and General Manager) on own Our Team page. Email from own Our Team and Contact Us pages. MX ok (oca.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Oceania Career Academy'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@oca.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Young Petals Early Learning Centre Drury Limited', 'Education', 'https://www.youngpetals.co.nz', NULL, '12A Cross Street, Drury, Auckland 2113', 'Sujata Patel', 'Centre Owner/Manager', 'hello@youngpetals.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Early childhood education centre, Drury, single site (relicensed under this ownership in 2018, no evidence of other branches). Named Centre Owner/Manager Sujata Patel (co-owner Jitu Patel also named) on own Our Team page. Email from own homepage/contact. MX ok (youngpetals.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Young Petals Early Learning Centre Drury Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@youngpetals.co.nz'));


insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Fencible Law', 'Offices', 'https://fenciblelaw.co.nz', 'approx 9', 'Office 1, Howick Village Mall, Central Terrace, Howick, Auckland 2014', 'Leanne Swan', 'Senior Associate', 'leanne@fenciblelaw.co.nz', '09 533 3539', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Law firm (conveyancing, subdivisions, family law, wills/estates, trusts), Howick Village, ~9 staff named on own team page. Named Senior Associate Leanne Swan, personal email cross-verified against the NZ Law Society official register. Recent change in firm leadership following the founder''s death is a natural vendor-review moment. MX ok (fenciblelaw.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Fencible Law'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('leanne@fenciblelaw.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Spice HR', 'Offices', 'https://www.spicehr.co.nz', NULL, 'Suite 7, First Floor, Civic House, Rices Mall, 63 Picton Street, Howick, Auckland 2014', 'Nicole Griffiths', 'Co-Founder/Director', 'nicole@spicehr.co.nz', '021 653 559', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Boutique HR consultancy (SME-focused), Howick. Named Co-Founder/Director Nicole Griffiths (co-founder Nichola Gold also named), personal email on own About Us page. MX ok (spicehr.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Spice HR'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('nicole@spicehr.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hounsell Accounting Ltd', 'Offices', 'https://www.hounsell.co.nz', 'approx 9', '90 Mokoia Road, Birkenhead, Auckland 0626', 'Don Hounsell and David Hounsell', 'Directors', 'office@hounsell.co.nz', '09 418 2729', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Chartered accountants/auditors, Birkenhead, 9 staff named on own Our People page. Named Directors Don and David Hounsell, email confirmed on own site. MX ok (hounsell.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hounsell Accounting Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@hounsell.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Chapman Jones Law', 'Offices', 'https://www.chapmanjones.co.nz', 'approx 7', '11D Wynyard Street, Devonport, Auckland 0624', 'Lesley Chapman', 'Director', 'info@chapmanjones.co.nz', '09 445 6225', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Law firm (general practice, commercial/property), Devonport village, ~7 staff named across own site and press. Named Director Lesley Chapman cross-verified against the NZ Law Society official register; email on own Contact page. Firm was previously "Alan Jones Law" (30+ year Devonport practice) and has recently taken on Chapman as a new partner - a leadership/branding transition that''s often a good pitch moment. MX ok (chapmanjones.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Chapman Jones Law'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@chapmanjones.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'AJP Studio (Anna Jane Pilates)', 'Clinic/Other', 'https://annajanepilates.com', 'approx 9', '172 Jervois Road, Herne Bay, Auckland', 'Anna Jane Miles', 'Owner & Founder', 'anna@annajanepilates.com', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other. Independent Pilates studio, Herne Bay, 9 staff (Owner/Founder + 8 named instructors) on own team page. Named Owner & Founder Anna Jane Miles, personal email on own About page. MX ok (annajanepilates.com -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('AJP Studio (Anna Jane Pilates)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('anna@annajanepilates.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Beachlands Medical Centre', 'Clinic/Other', 'https://www.beachlandsmedicalcentre.co.nz', 'approx 26', '129A Beachlands Road, Beachlands, Auckland 2018', 'Christine Jones', 'Practice Manager', 'reception@beachmed.co.nz', '(09) 536-6006', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other. GP/medical centre, Beachlands (Pohutukawa Coast, a lightly-mined outer-Auckland suburb) - ~26 staff (11 doctors, 8 RNs, admin team) per own Our Team page. Named Practice Manager Christine Jones, email confirmed on own site. MX ok (beachmed.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Beachlands Medical Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reception@beachmed.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Beachlands Physio', 'Clinic/Other', 'https://www.beachlandsphysio.co.nz', 'approx 10', '129 Beachlands Road, 1st Floor, Beachlands, Auckland 2018', 'Oliver Low, Derek Timmins and Joanna Cook', 'Principal Physiotherapists', 'office@beachlandsphysio.co.nz', '09 222 4120', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other. Physiotherapy clinic, Beachlands, co-located in the same building as Beachlands Medical Centre (added this same batch) - 10 staff (3 Principal Physiotherapists + 5 further physios + 2 receptionists) per own The Team page. Email confirmed on own site. MX ok (beachlandsphysio.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Beachlands Physio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@beachlandsphysio.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Thompson Dental', 'Clinic/Other', 'https://thompsondental.co.nz', 'approx 10', '377 Mt Albert Road, Mt Roskill, Auckland 1041', 'Mike Thompson', 'Principal Dentist', 'info@thompsondental.co.nz', '09 620 8066', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other. General/cosmetic dental clinic, Mt Roskill (a suburb untouched by prior dental sweeps), named for its Principal Dentist Mike Thompson - dental team of 6+ named clinicians plus Practice Manager Jo Thompson, comfortably 8-10+ total. Email published in own-site schema.org markup and contact page. MX ok (thompsondental.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Thompson Dental'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@thompsondental.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Engine Room', 'Hospitality', 'https://www.engineroom.net.nz', 'approx 20-25', '115 Queen Street, Northcote Point, Auckland 0627', 'Natalia Schamroth and Carl Koppenhagen', 'Owner-Operators', 'customers@theengineroom.net.nz', '09 480 9502', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Established fine-dining/neighbourhood bistro, Northcote Point, occupied since 2006 - repeat Metro Top 50 entrant. Named Owner-Operators Natalia Schamroth and Carl Koppenhagen on own Our Story page; email from own Contact page. 2026 marks the restaurant''s 20th anniversary (per a 2026 NZ Herald review) - a natural milestone to pitch a service refresh. MX ok (theengineroom.net.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Engine Room'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('customers@theengineroom.net.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Annabelles Restaurant', 'Hospitality', 'https://www.annabelles.co.nz', 'approx 15-20', '409-411 Tamaki Drive, St Heliers, Auckland', 'Susan Cho', 'Owner & Front of House Lead', 'info@annabelles.co.nz', '09 575 5239', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Upscale European/seafood waterfront restaurant, St Heliers, 7-day lunch+dinner, NZ Beef & Lamb Award winner 2006-2019. Named Owner Susan Cho, consistently named across multiple NZ Herald pieces as the restaurant''s maitre d; email from own site homepage. MX ok (annabelles.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Annabelles Restaurant'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@annabelles.co.nz'));


insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Sellar Bone & Partners', 'Offices', 'https://sellarbone.co.nz', 'approx 11', 'Ground Floor, 3 Owens Road, Epsom, Auckland 1023', 'Luke Crawford', 'Managing Partner', 'lukec@sellarbone.co.nz', '(09) 631 0541', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Law firm (commercial, property, trusts, relationship property), Epsom, 11 staff confirmed on own Our Lawyers page. Named Managing Partner Luke Crawford, personal email on own site (firstname+initial format, individually tied to him). MX ok (sellarbone.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Sellar Bone & Partners'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('lukec@sellarbone.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'HPCA Limited', 'Offices', 'https://www.hpca.co.nz', 'approx 12', '1 Ihumata Road, Milford, Auckland 0620', 'Sean Parsons and Daimon Puddle', 'Directors', 'sean@hpca.co.nz', '+64 9 489 5041', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Chartered accountants/business advisory, Milford, 12 staff confirmed on own Meet the Team page. Named Directors Sean Parsons and Daimon Puddle, personal own-site emails. MX ok (hpca.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('HPCA Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sean@hpca.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Young+Richards', 'Offices', 'https://youngrichards.com', 'approx 12-15', '4d Edwin Street, Mount Eden, Auckland 1024', 'Harriet Pilkington', 'Director', 'harriet@youngrichards.com', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Architecture & interiors studio, Mt Eden HQ (plus Hawke''s Bay and Queenstown offices - only 1 Auckland site, not a 3+ Auckland chain), 12-15 staff named across the firm''s own People page. Named Director Harriet Pilkington, personal email on own site. MX ok (youngrichards.com -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Young+Richards'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('harriet@youngrichards.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Morrison Architects', 'Offices', 'https://www.morrisonarchitects.co.nz', 'approx 8', '269A Dominion Road, Mount Eden, Auckland 1024', 'Roger Morrison', 'Architect & Director', 'roger@morrisonarchitects.co.nz', '+64 (0)9 630 7756', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Architecture practice, Mt Eden, 8 staff confirmed on own team/about page, matching the firm''s NZIA practice-directory listing. Named Architect & Director Roger Morrison, personal email on own site, cross-verified against the NZ Institute of Architects official practice directory. MX ok (morrisonarchitects.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Morrison Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('roger@morrisonarchitects.co.nz'));


insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Orakei Montessori Pre-School', 'Education', 'https://www.omp.school.nz', 'approx 5', '16 Sudeley Street, Orakei, Auckland 1071', 'Azaria Muldoon', 'Owner / Fantail Team Leader', 'admin@omp.school.nz', '(09) 529-2518', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Montessori preschool, Orakei, single site, licensed for 40 children. Named Owner Azaria Muldoon on own site; email from own homepage. MX ok (omp.school.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Orakei Montessori Pre-School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@omp.school.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Thinking2morrow', 'Education', 'https://www.thinking2morrow.co.nz', NULL, '305a Remuera Road, Remuera, Auckland 1541', 'Sarah-Louise Hayton', 'Founder and Principal', 'contact@thinking2morrow.co.nz', '09-520 0220', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Independent tutoring centre (primary/intermediate maths, English, literacy), Remuera (plus a Botany site - 2 Auckland sites, under the 3-site chain threshold). Named Founder and Principal Sarah-Louise Hayton, email from own site. MX ok (thinking2morrow.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Thinking2morrow'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('contact@thinking2morrow.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kohi Learning Centre', 'Education', 'https://www.barfootstadium.co.nz/kohi-learning-centre.html', 'approx 9', '203-237 Kohimarama Road, Kohimarama, Auckland 1071', 'Shona McHugh', 'Manager', 'preschool@eastcitytrust.org.nz', '(09) 521-0009', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Early childhood centre attached to Barfoot & Thompson Stadium, operated by East City Community Trust as a standard fee-charging commercial childcare service (not a church/parent-committee operation), single site, 9 staff, licensed for 38 children. Named Manager Shona McHugh, email from the centre''s own-domain Parent Handbook document. MX ok (eastcitytrust.org.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kohi Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('preschool@eastcitytrust.org.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Birch Surveyors Ltd', 'Offices', 'https://birch.nz', NULL, 'Level 1/710 Great South Road, Penrose, Auckland 1061', 'Mark Hatten', 'General Manager & Auckland Branch Manager', 'auckland@birch.nz', '09 571 2004', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Land surveying/property development consultancy, Penrose branch of a multi-region firm (Pukekohe HQ, Tairua, Hamilton, Tauranga). Named GM & Auckland Branch Manager Mark Hatten on own Senior Team page; Auckland-specific email from own Contact Us page. MX ok (birch.nz -> mail.birch.nz).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Birch Surveyors Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('auckland@birch.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Gaia Engineers Ltd', 'Offices', 'https://gaia-engineers.co.nz', NULL, 'Level 1, 5 Carmont Place, Mount Wellington, Auckland 1060', 'Dr Ka-Ching Cheung', 'Director', 'kaching.cheung@gaia-engineers.co.nz', '+64 9 276 5673', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Geotechnical engineering consultancy, Mt Wellington - 3 named Directors, major Waka Kotahi/KiwiRail infrastructure project credentials (SH1 Northern Corridor, Transmission Gully, Waikato Expressway). Named Director Dr Ka-Ching Cheung, personal email published on own Contact page. MX ok (gaia-engineers.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Gaia Engineers Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kaching.cheung@gaia-engineers.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Apex Water Ltd', 'Offices', 'http://www.apexwater.co.nz', NULL, 'Unit B1/570 Mt Wellington Highway, Mount Wellington, Auckland 1062', 'Andrew Paton', 'General Manager', 'sales@apexwater.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Water & wastewater treatment design/build/operate engineering, Mt Wellington branch of a 6-branch NZ firm. Named General Manager Andrew Paton on own Meet the Team page (company-wide role, not confirmed Auckland-specific) and Auckland-specific email on own Contact page. MX ok (apexwater.co.nz -> vetta.net mail).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Apex Water Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sales@apexwater.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Carter & Associates Chartered Accountants Ltd', 'Offices', 'http://www.carterassociates.co.nz', 'approx 9', '6 Mitchelson Street, Ellerslie, Auckland 1051', 'Aaron Carter', 'Director', 'info@carterassociates.co.nz', '09 579 9157', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Chartered accountancy/business advisory, Ellerslie, ~9 staff per own Team page. Named Director Aaron Carter (Xero Practice Advisory Council member), email from own site. MX ok (carterassociates.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Carter & Associates Chartered Accountants Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@carterassociates.co.nz'));


insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Franklin Club', 'Hospitality', 'https://www.franklinclub.co.nz', NULL, '7 East Street, Pukekohe 2120', 'Angela Pirret', 'Manager', 'manager@franklinclub.co.nz', '09 238 9465', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Private members'' club (restaurant, bar, off-licence, gaming room, function hire), Pukekohe, long-established, multi-department operation. Named Manager Angela Pirret on own site; email from own Contact section. MX ok (franklinclub.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Franklin Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('manager@franklinclub.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Wainui Golf Club', 'Hospitality', 'https://wainui.online', 'approx 20', '35 Windmill Drive, Wainui, Silverdale, Auckland 0992', 'Terry Yacyshen', 'General Manager', 'admin@wainui.online', '09 444 3437', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Full 18-hole golf club with clubhouse restaurant, bar, pro shop and function rooms, Silverdale. Named General Manager Terry Yacyshen on own Our People page; email from own site (general club inbox). MX ok (wainui.online -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Wainui Golf Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@wainui.online'));


insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Perform Podiatry', 'Clinic/Other', 'https://performpodiatry.co.nz', 'approx 6', 'Ground Floor, One Health Building, 122 Remuera Road, Remuera, Auckland 1050', 'Hanan Kane', 'Principal Podiatrist & Managing Director', 'info@performpodiatry.co.nz', '(09) 523 2333', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other. Podiatry clinic in a multi-practitioner allied-health building, Remuera, ~6 registered podiatrists. Named Principal Podiatrist & Managing Director Hanan Kane (title confirmed via Healthpoint, email sourced from the clinic''s own site). MX ok (performpodiatry.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Perform Podiatry'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@performpodiatry.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'MPM Projects', 'Offices', 'https://www.mpm.co.nz', 'approx 14', '6 Kirk Street, Grey Lynn, Auckland 1021', 'Mark Bramley', 'Managing Director', 'info@mpm.co.nz', '+64 9 303 9420', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Project management / quantity surveying consultancy, Grey Lynn, ~14 staff named on own site. Named Managing Director Mark Bramley; email from own Contact page. MX ok (mpm.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('MPM Projects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@mpm.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hampton Jones', 'Offices', 'https://www.hamptonjones.com', NULL, 'Level 13 Alberts, 1 Albert Street, Auckland CBD 1010', 'Matt Earley', 'Director, New Zealand', 'info@hamptonjones.com', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Building surveying / quantity surveying / project management consultancy, Auckland CBD (NZ head office; also Wellington and Christchurch). Named Director New Zealand Matt Earley on own site; email from own Contact Us page. MX ok (hamptonjones.com -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hampton Jones'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@hamptonjones.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Rawlinsons', 'Offices', 'https://rawlinsons.co.nz', NULL, 'Suite 5.1, 1 Albert Street, Auckland Central', 'Tim Sawyer', 'Director (Auckland office)', 'info@rawlinsons.co.nz', '0800 729 546', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Quantity surveyors / cost managers, Auckland CBD, long-established (1933), multi-office NZ firm. Named Director Tim Sawyer specifically tagged to the Auckland office on own People page; email from own Contact page. MX ok (rawlinsons.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Rawlinsons'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@rawlinsons.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'CPMC Limited', 'Offices', 'https://www.cpmcgroup.co.nz', 'approx 10', 'Level 1, 412 Lake Road, Auckland 0622', 'Martin Russell', 'Founding Director', 'martin@cpmcnz.com', '09 950 4095', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Development/project management consultancy, Northcote/Takapuna, 10 staff named on own About page with individual emails. Named founding Director Martin Russell, personal email on own team page (firstname@cpmcnz.com pattern confirmed against all 10 named staff). MX ok (cpmcnz.com -> Sophos-hosted mail; note the public-facing site is cpmcgroup.co.nz but staff emails are on the cpmcnz.com domain).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('CPMC Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('martin@cpmcnz.com'));


insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Riverhead Montessori Learning Centre', 'Education', 'https://www.riverheadmontessori.co.nz', NULL, '280E Riverhead Road, Riverhead 0892, Auckland', 'Mehak Jain', 'Centre Owner', 'admin@riverheadmontessori.co.nz', '09 412 7171', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Montessori preschool, Riverhead, single site. Named Centre Owner Mehak Jain on own Our Team page; email from own site (general, own domain). MX ok (riverheadmontessori.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Riverhead Montessori Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@riverheadmontessori.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Caterpillar Kids Early Learning Centre', 'Education', 'https://www.caterpillarkids.co.nz', NULL, '202 Mount Albert Road, Sandringham, Auckland', 'Lavinia Li', 'Centre Director', 'info@caterpillarkids.co.nz', '09 620 7822', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Early childhood centre, Sandringham, licensed for 44 children, single site. Named Centre Director Lavinia Li on own Our Team page; email from own site. MX ok (caterpillarkids.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Caterpillar Kids Early Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@caterpillarkids.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Happy Hearts Riverhead Early Learning Centre', 'Education', 'https://www.happyheartselc.co.nz', NULL, '2 Albert Street, Riverhead, Auckland', 'Alina Cook and John Cook', 'Centre Director and Business Director', 'office@happyheartselc.co.nz', '(09) 412 7745', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Early childhood centre, Riverhead (plus a sister centre in Red Beach - 2 Auckland sites total, under the 3-site chain threshold). Named Centre Director Alina Cook and Business Director John Cook on own dedicated Directors page; email from own site. MX ok (happyheartselc.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Happy Hearts Riverhead Early Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@happyheartselc.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Forest Restaurant', 'Hospitality', 'https://www.forestrestaurant.co.nz', NULL, '243 Dominion Road, Mount Eden, Auckland 1024', 'Plabita Florence and Kate Underwood', 'Owner & Head Chef, and Owner & Restaurant Host', 'hello@forestrestaurant.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Vegetarian/vegan bistro, Mt Eden, independently owned (not part of a chain). Named Owners Plabita Florence (Head Chef) and Kate Underwood (Restaurant Host), stated directly on the restaurant''s own homepage; email also from own site. MX ok (forestrestaurant.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Forest Restaurant'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@forestrestaurant.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'New Lynn Memorial RSA', 'Hospitality', 'https://newlynnrsa.org.nz', NULL, '2 Veronica Street, New Lynn, Auckland 0600', 'Phil Agent', 'Secretary/Manager', 'manager@newlynnrsa.org.nz', '+64 9 827 3411', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Licensed members'' club (bar, dining room, gaming room, function hire), New Lynn. Named Secretary/Manager Phil Agent (also Evette Roache, Office Manager) on own Contact page; email confirmed on same page. MX ok (newlynnrsa.org.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('New Lynn Memorial RSA'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('manager@newlynnrsa.org.nz'));


insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Trent Bray Swim School', 'Education', 'https://www.tbss.co.nz', NULL, '2 Sandringham Rd, Mount Eden, Auckland 1024', 'Trent Bray', 'Director', 'info@tbss.co.nz', '09 845 4599', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Independent swim school with its own exclusively-operated indoor pool (not a shared public facility), Mt Eden, family-run and long-established. Named Director Trent Bray (co-directors Medea Bray, Sandra Burrow, Ian Burrow also named) on own About Us page; email from own site. MX ok (tbss.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Trent Bray Swim School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@tbss.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Eastern Suburbs Gymnastics Club', 'Education', 'https://esgc.co.nz', NULL, '89 Apirana Avenue, Glen Innes, Auckland 1072', 'Andrea Penman', 'General Manager', 'office@esgc.co.nz', '09 528 0941', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Gymnastics club with its own dedicated gymnasium, Glen Innes, 25+ years operating, serves ~600 children. Named General Manager Andrea Penman via the official NZ Charities Register; email from own About page. MX ok (esgc.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Eastern Suburbs Gymnastics Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@esgc.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'GroundControl (Brazilian Jiu-Jitsu Academy)', 'Education', 'https://groundcontrol.net.nz', NULL, '20 Stonedon Drive, East Tamaki, Auckland', 'Mike Fooks', 'Head Coach', 'info@groundcontrol.net.nz', '0800 255 662', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Brazilian Jiu-Jitsu academy with its own dedicated training centre, East Tamaki, East Auckland''s longest-running BJJ academy (20+ years). Named Head Coach Mike Fooks (3rd-Degree Black Belt) on own About page; email from own site. MX ok (groundcontrol.net.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('GroundControl (Brazilian Jiu-Jitsu Academy)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@groundcontrol.net.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Tri Star Gymnastics Club Incorporated', 'Education', 'https://www.tristar.org.nz', NULL, 'Auckland Regional Gymsports Centre, Keith Hay Park, 55 Arundel Street, Mount Roskill, Auckland', 'Luke Dobney', 'General Manager', 'team@tristar.org.nz', '09 625 4354', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Gymnastics club in a purpose-built regional gymsports centre it fundraised for and predominantly operates (a community-access agreement allows some outside public hire, but Tri Star is the owning/operating club, not a casual booker), Mt Roskill. Named General Manager Luke Dobney via the official NZ Charities Register, confirmed on own site. MX ok (tristar.org.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Tri Star Gymnastics Club Incorporated'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('team@tristar.org.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Waitakere Gymnastics Incorporated', 'Education', 'https://www.waitakeregymnastics.co.nz', NULL, 'Olympic Park, 36-38 Portage Road, New Lynn, Auckland 0600', 'Joan Thomas', 'Chairperson', 'office@waitakeregymnastics.co.nz', '09 827 5394', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Gymnastics club with its own dedicated facility, New Lynn. Named Chairperson Joan Thomas via the official NZ Charities Register, confirmed on own site. MX ok (waitakeregymnastics.co.nz -> Spark Business Mail).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Waitakere Gymnastics Incorporated'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@waitakeregymnastics.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Sherry Kitchen', 'Hospitality', 'https://sherrykitchen.co.nz', NULL, '48 Lake Road, Northcote, Auckland 0627', 'Anita Sherry', 'Owner/Operator', 'info@sherrykitchen.co.nz', '(+64) 21 811 085', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Deli and event catering company, Northcote, grew into a staffed deli premises in 2019 (not home-based). Named Owner/Operator Anita Sherry on own About page; email from own Contact page. MX ok (sherrykitchen.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Sherry Kitchen'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@sherrykitchen.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Cook and Butler Cuisine', 'Hospitality', 'https://www.cookandbutler.co.nz', NULL, '2/18 Airborne Road, Albany, Auckland 0632', 'Nick Little', 'Chef & Owner', 'info@cookandbutler.co.nz', '09 278 2112', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Corporate/wedding/private-event catering company, Albany, real commercial premises. Named Chef & Owner Nick Little on own About Us page; email from own site. MX ok (cookandbutler.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Cook and Butler Cuisine'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@cookandbutler.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Great Catering Company', 'Hospitality', 'https://www.greatcatering.co.nz', 'approx 18-20 FT + casual wait staff', '14 Putiki Street, Grey Lynn, Auckland 1021', 'Martin Smith', 'Owner/Director', 'sales@greatcatering.co.nz', '+64 9 376 1424', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Corporate and wedding catering company, Grey Lynn, long-established (30 years), 18-20 full-time plus 40-80 casual wait staff per trade press. Named current Owner/Director Martin Smith per a 2025 trade-press profile and his own LinkedIn (acquired the business in 2019, still current), consistent with a client testimonial on the live site; email from the business''s own Contact page. MX ok (greatcatering.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Great Catering Company'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sales@greatcatering.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Boatshed Hotel', 'Hospitality', 'https://www.boatshed.co.nz', NULL, 'Cnr Tawa & Huia Street, Little Oneroa, Waiheke Island, Auckland 1081', 'Jonathan Scott', 'Owner/Manager', 'jonathan@boatshed.co.nz', '+64 (09) 372 3242', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Boutique hotel, Waiheke Island, 7 suites/bungalows, family-owned ~35 years, single property (not a chain). Named Owner/Manager Jonathan Scott (son of original owner David Scott), personal email embedded in the hotel''s own site JSON-LD structured data. MX ok (boatshed.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Boatshed Hotel'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('jonathan@boatshed.co.nz'));


insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hemisphere Freight Services Ltd', 'Offices', 'https://www.hemispherefreight.com', 'approx 30', '19 Garfield Street, Parnell, Auckland 1051', 'John Crook', 'Co-founder / Sales, NZ', 'john@hemispherefreight.com', '(64) 9 357 2000', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Freight forwarding/customs brokerage (office/admin premises, not a warehouse), Parnell, NZ head office - 30 staff stated on own About page. Named Co-founder John Crook, personal email on own Contact Us page. MX ok (hemispherefreight.com -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hemisphere Freight Services Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('john@hemispherefreight.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Vertical Logistics Ltd', 'Offices', 'https://www.verticallogistics.co.nz', 'approx 5+', '20 Popes Road, Takanini, Auckland', 'Leanne Hudspith', 'Business Development Manager, Auckland West and North', 'leanne@vll.co.nz', '09 320 3104', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Boutique NZ-owned freight forwarding/customs broker/logistics firm, Takanini, 5+ staff named with individual own-domain emails on own homepage. Named Business Development Manager Leanne Hudspith; email from own site. MX ok (vll.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Vertical Logistics Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('leanne@vll.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Studio2 Architects', 'Offices', 'https://s2a.co.nz', 'approx 5', 'Studio 2.7, Axis Building, 1 Cleveland Road, Parnell, Auckland 1052', 'Paul Clarke', 'Co-Principal', 'office@s2a.co.nz', '09 304 0090', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Boutique architecture practice, Parnell, co-led by two named principals (Paul Clarke and Brett Gerrard) on own /people page. Email confirmed via mailto link in own site header/footer (https://s2a.co.nz). MX ok (s2a.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Studio2 Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@s2a.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Becroft Howie Architects Ltd', 'Offices', 'https://becrofthowie.co.nz', 'approx 2-5', '86 Hillcrest Avenue, Hillcrest, Auckland 0627', 'Rachel Howie', 'Director', 'rachel@becrofthowie.com', '027 406 5125', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Small residential/commercial architecture practice, North Shore. Named Director Rachel Howie confirmed live on own site /contact page (https://becrofthowie.co.nz/contact), role per own site and ArchiPro professional listing. MX ok (becrofthowie.com -> own-hosted mail).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Becroft Howie Architects Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('rachel@becrofthowie.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Argyle Property Group', 'Offices', 'https://argyle.co.nz', 'approx 11', 'Unit C, 6-8 Melrose Street, Newmarket, Auckland 1012', 'Ashton Geissler', 'Managing Director, Argyle Asset Management', 'ashton@argyle.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Boutique Auckland-owned commercial property/asset management and development firm, Newmarket, 11 staff named on own /about page with personal @argyle.co.nz emails. Named MD Ashton Geissler (alt contact: Nigel Powell, Director, nigel@argyle.co.nz). MX ok (argyle.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Argyle Property Group'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('ashton@argyle.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Fundagroup Insurance Brokers', 'Offices', 'https://fundagroup.co.nz', 'approx 5', 'Unit 1D, 39 East Tamaki Road, Papatoetoe, Auckland', 'Payal Sharma', 'CEO & Lead Underwriter', 'admin@fundagroup.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Small family-shareholder-owned independent insurance brokerage, Papatoetoe (not a multi-branch chain), 4 named principals linked from own site. Named CEO Payal Sharma per Insurance Business NZ magazine interview and own site disclosure-statement links. Email confirmed on own homepage. MX ok (fundagroup.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Fundagroup Insurance Brokers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@fundagroup.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Marina Dentists Ltd', 'Clinic/Other', 'https://marinadentists.co.nz', 'approx 8', 'Ranger House, 190 Jack Lachlan Drive, Pine Harbour, Beachlands, Auckland 2571', 'Dr Alex Mechkov', 'Owner / Principal Dentist', 'pineharbour@marinadentists.co.nz', '09 536 4361', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other (standout). Independent 2-site (Pine Harbour + Half Moon Bay) dental practice, not a 3+-site chain. Dr Mechkov founded the practice in 2009 and is named as owner on the practice''s own "Professional Team" page (https://marinadentists.co.nz). Email confirmed on own site. MX ok (marinadentists.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Marina Dentists Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('pineharbour@marinadentists.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Duo Eatery', 'Hospitality', 'https://www.duoeatery.co.nz', NULL, '138 Hinemoa Street, Birkenhead, Auckland 0626', 'Jordan and Sarah Macdonald', 'Owners', 'hello@duoeatery.co.nz', '027 213 8591', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Independent husband-and-wife-owned restaurant/eatery with dinner, catering and private-dining service, Birkenhead (standalone premises, not a chain). Owners named via NZ Herald/Broadsheet press coverage. Email confirmed inside the site''s own schema.org LocalBusiness JSON-LD markup at https://www.duoeatery.co.nz/contact (a prior batch missed this because it only checked rendered text). MX ok (duoeatery.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Duo Eatery'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@duoeatery.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Engineering Collective', 'Offices', 'https://tec.net.nz', NULL, 'Suite B, Unit F, Building 3, 195 Main Highway, Ellerslie, Auckland 1051', 'Greg Davies', 'Director', 'info@tec.net.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Boutique structural engineering consultancy, Ellerslie, founded 2020. Named Director Greg Davies (also Tina Nelson, Operations Manager) per ArchiPro professional-directory listing. Email confirmed on own site at https://tec.net.nz (general address, decision-maker separately named). MX ok (tec.net.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Engineering Collective'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@tec.net.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Web Guys', 'Offices', 'https://thewebguys.co.nz', 'approx 20', 'Unit 1/114 St Georges Bay Road, Parnell, Auckland 1052', 'Sam Raines', 'Founder / Managing Director', 'hello@thewebguys.co.nz', '09 390 8909', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Boutique Auckland-founded digital/web agency, Parnell, ~20 staff per own careers page (small Australia office too, not a multi-Auckland-site chain). Named Founder/MD Sam Raines with email published under his name on own /contact page. MX ok (thewebguys.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Web Guys'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@thewebguys.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Freight Direct NZ Limited', 'Offices', 'https://www.freightdirect.co.nz', NULL, 'Penrose, Auckland (also a Drury warehouse - both Auckland, within the 1-2 site allowance)', 'Rahul Varma', 'Founder & Managing Director', 'rahul@freightdirect.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Boutique Auckland-founded (2006) freight forwarding/customs brokerage/3PL warehousing firm. Named founder plus three other named staff (Mayura Varma, Director Finance & HR; Natasha Makutu, Ops Manager; Mike Tuiloma, Warehouse Manager) each with personal emails on own /about-us page. Staff size left NULL - a third-party estimate suggested 11-50 but the firm also runs Wellington/Christchurch operations so true Auckland-only headcount is unconfirmed; worth a quick sanity check before outreach. MX ok (freightdirect.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Freight Direct NZ Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('rahul@freightdirect.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'New Zealand Language Centres (NZLC)', 'Education', 'https://nzlc.ac.nz', NULL, 'Level 3, 242 Queen Street, Auckland 1010', 'Miles Stewart, Justin Mastoyo, Makiko Kunitate', 'Directors', 'info@nzlc.ac.nz', '09 303 1962', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. NZQA Category 1, NZQA-registered English language school for international students, single Auckland campus (Queen Street CBD). Three named Directors confirmed on the school''s own 2025 Student Handbook (published at https://nzlc.ac.nz/wp-content/uploads/2025/01/Student-Handbook-2025-Auckland-V10.201224.pdf). General info@nzlc.ac.nz email published on own site. MX ok (nzlc.ac.nz -> idctek.com/premiumit.co.nz).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('New Zealand Language Centres (NZLC)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@nzlc.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Blackmore Virtue & Owens', 'Offices', 'https://bvo.co.nz', 'approx 15', 'Level 2, 18 Broadway, Newmarket, Auckland', 'Alex Houghton, Mike Bowden, Julia Owens', 'Directors', 'bvo@bvo.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Chartered accountancy firm, single-office Newmarket, not a chain. Three named Directors on own site (bvo.co.nz). General firm email on own domain - same named-decision-makers + general own-domain-email pattern used elsewhere tonight (Fundagroup, The Engineering Collective). Staff size approximate, not stated on site. MX ok (bvo-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Blackmore Virtue & Owens'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('bvo@bvo.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Our Family Early Learning Ltd', 'Education', 'https://www.ourfamilyearlylearning.co.nz', NULL, '1 Jonathan Place, Sunnynook, Auckland', 'Debby', 'Centre Owner / Manager', 'info@ourfamilyearlylearning.co.nz', '09 410 1261', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Small single-site early childhood centre, Sunnynook, North Shore, not part of a chain. Named Owner/Manager Debby on own site''s Our Team page (https://www.ourfamilyearlylearning.co.nz/our-team). Email published on own site contact section. MX ok (mta.hosts.net.nz).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Our Family Early Learning Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@ourfamilyearlylearning.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Alderman', 'Hospitality', 'https://aldermanhenderson.co.nz', NULL, '22 Alderman Drive, Henderson, Auckland', 'Donna Hutchins and Shaun Margan', 'Owners', 'info@aldermanhenderson.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Restaurant/eatery in a heritage building (former Falls Hotel), Henderson, independently owned single site. Named owners Donna Hutchins and Shaun Margan confirmed via The Denizen and an Auckland Tourism feature article (each with 25 years'' hospitality experience, introduced as "the proud new owners"); own site itself only says "independently owned" without a dedicated team page. Email on own site contact section. MX ok (aldermanhenderson-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Alderman'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@aldermanhenderson.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Vemo IT Solutions', 'Offices', 'https://vemo.co.nz', 'approx 16', 'Level 2, 10 Manukau Road, Epsom, Auckland 1023', 'Ahmed Al-joubory, Tony Cox', 'Managing Director; Director', 'enquire@vemo.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. IT managed services provider, single Auckland office (Epsom) with a nationwide contractor network, not a multi-site chain. 16 staff and named leadership (MD Ahmed Al-joubory, Director Tony Cox) on own site''s leadership listing. General own-domain email from own /contact page. MX ok (vemo-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Vemo IT Solutions'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('enquire@vemo.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Epic Beer', 'Hospitality', 'https://epicbeer.com', NULL, '230B Neilson Street, Onehunga, Auckland', 'Luke Nicholas', 'Founder', 'taproom@epicbeer.com', '0800 212 337', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Independent craft brewery with a single taproom and kitchen (pizza/calzone/antipasto), Onehunga, not a chain. Own site''s About Us names Founder Luke Nicholas. Taproom/bookings email published on own site (https://epicbeer.com/pages/epic-taproom). MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Epic Beer'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('taproom@epicbeer.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'DK Law (Duncan King Law Limited)', 'Offices', 'https://dklaw.co.nz', 'approx 15', '40 George Street, Kingsland, Auckland 1024', 'Kristine King', 'Director', 'reception@dklaw.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Law firm, single Kingsland office (incorporates several older merged practices under one current office, not active branches). 15-person team on own site. Named Director Kristine King confirmed via NZ Law Society register; own site says she and Campbell McGill lead the firm. Email on own site. MX ok (dklaw-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('DK Law (Duncan King Law Limited)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reception@dklaw.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'VGA Chartered Accountants', 'Offices', 'https://vgaca.co.nz', NULL, 'Unit G12, 23 Edwin Street, Mount Eden, Auckland', 'Virginia Gomes', 'Founder & Director', 'reception@vgaca.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Boutique chartered accountancy practice, single-site Mt Eden, no evidence of other locations. Named Founder/Director Virginia Gomes (BBS, DipBS Tax Consultancy, CA, CPP) confirmed on the firm''s own "Who We Are" page - she founded the firm 25+ years ago and leads it. Email on own Contact page. MX ok (vgaca-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('VGA Chartered Accountants'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reception@vgaca.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Crosson Architects', 'Offices', 'https://crosson.co.nz', NULL, 'Level 1, 223 Ponsonby Road, Ponsonby, Auckland 1011', 'Jerome Buckwell, Ken Crosson', 'Principal | Architect; Creative Director', 'studio@crosson.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Architecture practice, single Ponsonby office, not a chain. Named Principal Jerome Buckwell and Creative Director Ken Crosson confirmed on own About page (crosson.co.nz/about). Email published on own Contact page (Cloudflare-obfuscated but decodes to a real own-domain address, same pattern used elsewhere tonight e.g. BC Group). MX ok (crosson-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Crosson Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('studio@crosson.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Cassidy Eyecare', 'Clinic/Other', 'https://cassidyeyecare.co.nz', NULL, '84 Gunner Drive, Te Atatu Peninsula, Auckland (also New Lynn - both Auckland, within the 1-2 site allowance)', 'Troy and Stephanie Cassidy', 'Owners', 'info@cassidyeyecare.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other (optometrist). Standout per the brief''s bar - named owners Troy and Stephanie Cassidy confirmed on own About Us page, which explicitly states "We are not part of a corporate chain." Email confirmed via mailto link on own Contact page. MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Cassidy Eyecare'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@cassidyeyecare.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Pukekohe Dental', 'Clinic/Other', 'https://pukekohedental.co.nz', 'approx 10-15', '190 King Street, Pukekohe 2120', 'Dr. Richard Eilenberg and Leslea Eilenberg', 'Owners', 'info@pukekohedental.co.nz', '09 238 6490', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other (dental). Standout per the brief''s bar - named Owners Dr. Richard Eilenberg and Leslea Eilenberg confirmed on own "Meet the Team"/About Us page, explicitly labeled OWNER for each, with a clear founding story (opened 2007). Team of ~10+ (dentists/therapists/assistants/receptionist). Email published on own homepage footer and About page. MX ok (pukekohedental-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Pukekohe Dental'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@pukekohedental.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Carmel College', 'Education', 'https://carmel.school.nz', NULL, 'Milford, Auckland', 'Claudia Officer', 'Business Manager', 'cofficer@carmel.school.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Education. Catholic girls'' secondary school, Milford - single site, proprietor (Catholic Diocese) owns/maintains the building and procures its own cleaning contract independently of the Ministry of Education, same as a private school. Note: state-integrated (receives government operational funding), not a fully private school - flagging for reviewer judgment, but it is not one of the brief''s excluded big-FM-tender institutions (not a university/DHB/council). Named Business Manager Claudia Officer with personal email confirmed on own Contact page. MX ok (pphosted.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Carmel College'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('cofficer@carmel.school.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kitchen Mania', 'Clinic/Other', 'https://kitchenmania.co.nz', NULL, '525 Mount Wellington Highway, Mount Wellington, Auckland (also an Avondale showroom - both Auckland, within the 1-2 site allowance)', 'Carl Arnold, Greg Arnold', 'Managing Director; General Manager', 'carl@kitchenmania.co.nz', '09 588 4045', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other (showroom). Kitchen design/manufacturing showroom which doubles as the company''s factory and head office, Mt Wellington. Named Managing Director Carl Arnold ("director Carl Arnold saw an opportunity" founding the business in 2009) and GM Greg Arnold on own About Us page, each with a personal own-domain email (Cloudflare-obfuscated, decoded). MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kitchen Mania'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('carl@kitchenmania.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Cavit+Co', 'Clinic/Other', 'https://cavitco.com', NULL, '463 Parnell Road, Parnell, Auckland 1052', 'Debbie Cavit', 'Founder', 'hello@cavitco.com', '09 358 3771', 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other (showroom). Boutique home-furnishings importer/showroom, Parnell, single site, founded 1991. Named Founder Debbie Cavit confirmed on own site. Email published in own site''s contact panel. MX ok (cavitco-com.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Cavit+Co'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@cavitco.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The PoolHouse', 'Clinic/Other', 'https://thepoolhouse.co.nz', NULL, '27 The Concourse, Henderson, Auckland', 'Chris Connors', 'Co-owner and Managing Director', 'sales@thepoolhouse.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other (showroom). Pool/spa display showroom (fibreglass pools), Henderson, single site, no evidence of a franchise structure. Named Co-owner and Managing Director Chris Connors confirmed via an NZ Herald sponsored article ("Connors bought the business after a frustrating experience trying to buy a pool himself"). Email published on own site. MX ok (thepoolhouse-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The PoolHouse'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sales@thepoolhouse.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Gow Langsford Gallery', 'Clinic/Other', 'https://gowlangsfordgallery.co.nz', NULL, '28-36 Wellesley Street East, Auckland CBD (also an Onehunga gallery - both Auckland, within the 1-2 site allowance)', 'Anna Jackson, Gary Langsford, John Gow', 'Directors', 'info@gowlangsfordgallery.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other (gallery/showroom). Commercial art gallery, 2 Auckland sites (CBD + Onehunga), each with a named Gallery Manager (Cass Pettifer, Priya Patel) and dedicated staff. Named Directors Anna Jackson, Gary Langsford, John Gow confirmed on own Team page. General own-domain email published on own Contact page - same pattern used elsewhere tonight (Fundagroup, NZLC, Blackmore Virtue & Owens). MX ok (gowlangsfordgallery-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Gow Langsford Gallery'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@gowlangsfordgallery.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Elan Insurance', 'Offices', 'https://elan.co.nz', NULL, '1 George Street, Newmarket, Auckland 1023', 'Richard Pykett', 'Founder & Adviser', 'info@elan.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Independent insurance brokerage, Newmarket, not part of an AUB-Group-style chain. Named Founder & Adviser Richard Pykett confirmed on own About page (he and wife Barbara Pykett established the group in 1992). Email published on own site. MX ok (elan-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Elan Insurance'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@elan.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select '84 Recruitment', 'Offices', 'https://84recruitment.co.nz', NULL, 'Level 1, B:HIVE building, Smales Farm, 74 Taharoto Road, Takapuna, Auckland', 'Mark Fisher', 'Founder & Managing Director', 'info@84recruitment.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Permanent/temp recruitment agency, Takapuna, genuinely independent (separate from Consult Recruitment, already confirmed a chain in the same suburb). Named Founder & Managing Director Mark Fisher confirmed on own site. General own-domain email published on own site. MX ok (84recruitment-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('84 Recruitment'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@84recruitment.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'TD Structures', 'Offices', 'https://tdstructures.co.nz', NULL, '8b Charlotte Street, Eden Terrace, Auckland 1021', 'Guy Wood, Damian Linehan', 'Directors', 'engineer@tdstructures.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Structural engineering consultancy, single Eden Terrace office. Named Directors Guy Wood and Damian Linehan confirmed on own About page (took over from founders Steve Thorne and Steve Dwyer in 2017/18). General own-domain email published on own Contact page - same pattern used elsewhere tonight. MX ok (tdstructures-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('TD Structures'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('engineer@tdstructures.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'JDW Chartered Accountants', 'Offices', 'https://jdw.co.nz', NULL, 'Level 1, 127 Main Highway, Ellerslie, Auckland 1051', 'Serena Irving', 'Director', 'serenai@jdw.co.nz', NULL, 'sunday-burst-2026-12-06', 'A', 'new', '[Sunday burst 2026-12-06] Category: Offices. Chartered accountancy firm, single Ellerslie office (also names Directors Rohit Prasad and Principals Murray and Brian Sheridan, all same office). Named Director Serena Irving (BCom, CA, DipCom) confirmed on own "Our Directors" page with her personal email published there. MX ok (jdw.co.nz -> spe.idctek.com). Note: an earlier batch tonight flagged this firm as having "no locatable official website" - that was a search-tooling miss, the site does exist at jdw.co.nz.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('JDW Chartered Accountants'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('serenai@jdw.co.nz'));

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

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'CodeBlue', 'Offices', 'https://codeblue.co.nz', NULL, 'Level 5, 5/12 Normanby Road, Mount Eden, Auckland 1024', 'James Muir', 'Sales Manager', 'servicedesk@codeblue.co.nz', '0508 487 378', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Offices. Managed IT services provider, single Mt Eden branch (confirmed - national NZ/Australia MSP but only one Auckland branch, so does not trip the 3+ site rule). Named Sales Manager James Muir identified on own site''s branch page, but email is the general service-desk address, not personally tied to him, so capped at B. MX ok (codeblue.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('CodeBlue'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('servicedesk@codeblue.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Esplanade Hotel', 'Hospitality', 'https://www.esplanadehotel.co.nz', NULL, '1 Victoria Road, Devonport, Auckland', NULL, NULL, 'reservations@esplanadehotel.co.nz', '+64 9 445 1291', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Boutique heritage hotel, Devonport waterfront - 16-17 rooms, restaurant, 2 bars, 3 function/conference venues, substantial operation. No named decision-maker found on own site. Email from own Contact section. MX ok (esplanadehotel.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Esplanade Hotel'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reservations@esplanadehotel.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Neo Design', 'Clinic/Other', 'https://neodesign.co.nz', NULL, '96 Hillside Road, Glenfield, Auckland 0627', NULL, NULL, 'info@neodesign.co.nz', '09 443 4461', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Clinic/Other. Custom kitchens/bathrooms/cabinetry showroom with its own 6,000 sq ft factory, Glenfield, trading since 1991. Current live site''s team page no longer names any individual (an archived 2019 page named directors who may have since left), so capped at B. Email confirmed on current live site. MX ok (neodesign.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Neo Design'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@neodesign.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'HLK Jacob', 'Offices', 'https://www.hlkjacob.co.nz', NULL, '25 Dacre Street, Eden Terrace, Auckland 1010', 'Brian Jacob', 'Director', 'bj@hlkjacob.co.nz', '09 377 5622', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Offices. Civil & structural engineering consultancy, Eden Terrace (with a further office in Fiji). Named Director Brian Jacob, personal email on own Leadership page - would otherwise read as A, but capped at B because the firm''s own "Meet the Auckland Team" page names only 3 people and the true Auckland headcount could not be confirmed as clearing the 5-staff floor. MX ok (hlkjacob.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('HLK Jacob'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('bj@hlkjacob.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Unique Academy of Hair & Beauty Limited', 'Education', 'https://uniqueacademy.co.nz', NULL, '91 Edinburgh Street, Pukekohe, Auckland', 'Ezaira Santos', NULL, 'admin@uniqueacademy.co.nz', '09 590 1048', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Education. NZQA-registered independent hairdressing & beauty PTE with an in-house Academy Salon, Pukekohe - specifically sought out as a non-chain alternative to the already-flagged 5-site Servilles brand. Ezaira Santos named as lead educator on both the NZQA official provider register and the business''s own site, but neither source states a formal owner/director/principal title, so capped at B. Email published on own contact page. MX ok (uniqueacademy.co.nz -> 1stdomains mail).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Unique Academy of Hair & Beauty Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@uniqueacademy.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Complete Legal Limited', 'Offices', 'https://completelegal.co.nz', 'approx 18', 'Unit 4, Ground Floor, Selwyn Centre, 182 Great South Road, Papakura, Auckland 2244', 'Grant Litchfield', 'Director', 'info@completelegal.co.nz', '(09) 238 7004', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Offices. Family law and general practice firm, two South Auckland offices (Papakura and Pukekohe - not a 3+ Auckland site chain), ~18 staff named on own team page. Named Director Grant Litchfield (co-founded with his wife Helen in 2015) identified with role on his own bio page, but only a general inbox is published, not tied to him personally, so capped at B. MX ok (completelegal.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Complete Legal Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@completelegal.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Porch Bar & Eatery', 'Hospitality', 'http://www.porchstheliers.co.nz', 'approx 15-20', '1 St Heliers Bay Road, St Heliers, Auckland', NULL, NULL, 'info@porchstheliers.co.nz', '09 575 2919', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. All-day bistro/bar in an 1908 heritage building, St Heliers waterfront. A 2017 press piece named co-owners at opening but that is too dated to reconfirm, so no current named contact is used. Email from own site homepage. MX ok (porchstheliers.co.nz -> mta.hosts.net.nz).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Porch Bar & Eatery'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@porchstheliers.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Stafford Road Wine Bar', 'Hospitality', 'https://staffordroadwinebar.co.nz', NULL, '141 Queen Street, Northcote Point, Auckland', NULL, NULL, 'info@staffordroadwinebar.co.nz', '09 480 2690', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Intimate "speakeasy-style" wine bar, Northcote Point, standalone premises. No owner/manager named on own site. Email from own site homepage. MX ok (staffordroadwinebar.co.nz -> Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Stafford Road Wine Bar'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@staffordroadwinebar.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Edvance Limited', 'Education', 'https://edvance.co.nz', 'approx 13', '29 Great South Road, Epsom, Auckland 1023', 'Alex McKegg', 'Associate Director, Quality Assurance', 'info@edvance.co.nz', '0800 773 368', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Education. NZQA-registered PTE (workplace literacy, numeracy, business/leadership training), Epsom, ~13 staff named across own site team page. Named Associate Director Alex McKegg (also the official NZQA-registered contact), but email is a general address not personally tied to him and his role is QA rather than clearly the top decision-maker, so capped at B. Note: own site shows a "we''ve moved" notice to this Epsom address; the NZQA register still lists the prior Greenlane address - worth a quick confirm before outreach. MX ok (edvance.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Edvance Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@edvance.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Bumblebees Childcare Centre', 'Education', 'https://www.bumblebeeschildcare.co.nz', NULL, '4 Taniwha Street, Glen Innes, Auckland', NULL, NULL, 'info@bumblebeeschildcare.co.nz', '09 972 9406', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Education. Early childhood centre, Glen Innes, licensed capacity ~59-70 children. Email from own site, but no reliably named contact (a parent testimonial mentions only a first name with no title). MX ok (bumblebeeschildcare.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Bumblebees Childcare Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@bumblebeeschildcare.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hibiscus Coast Community RSA', 'Hospitality', 'https://www.hbcrsa.org.nz', NULL, '43A Vipond Road, Stanmore Bay, Silverdale, Auckland 0932', 'Vini Rangihaeta-Stockman', 'Club Manager', 'reception@hbcrsa.org.nz', '09 424 9026', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Members'' club (bar, restaurant/dining room, gaming lounge, function/event space), Stanmore Bay. Named Club Manager Vini Rangihaeta-Stockman per the official RSA national directory listing for this club, but the email could not be independently re-confirmed on the club''s own heavy-Wix site, so capped at B on the directory-sourced-email rule. MX ok (hbcrsa.org.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hibiscus Coast Community RSA'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reception@hbcrsa.org.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Argest', 'Offices', 'https://www.argest.com', NULL, 'Unit 9, 63 Lady Ruby Drive, East Tamaki, Auckland 2013', NULL, NULL, 'auckland@argest.com', NULL, 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Offices. Building compliance / BWOF & IQP management, East Tamaki (single Auckland office within a nationwide regional team structure). No named decision-maker found on own site. Auckland-specific email from own Contact Us page. MX ok (argest.com -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Argest'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('auckland@argest.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'BC Group (Building Compliance Group Ltd)', 'Offices', 'https://bcgroup.co.nz', 'approx 17', '90 Mays Road, Onehunga, Auckland 1061', NULL, NULL, 'enquiries@bcgroup.co.nz', '+64 9 577 1061', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Offices. Building compliance / BWOF management, Onehunga HQ, 17 head-office support staff per own site. Describes itself as NZ''s largest BWOF/compliance company, but no currently-verified named contact (an older cached staff page could not be re-located live). Email from own Contact page (Cloudflare-decoded, confirmed in two places). MX ok (bcgroup.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('BC Group (Building Compliance Group Ltd)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('enquiries@bcgroup.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Auckland RSA', 'Hospitality', 'https://aucklandrsa.org.nz', NULL, 'Eden Park, Entry B, Level 3, 52 Walters Road, Mount Eden, Auckland', 'Graham Gibson and Glennis Mills', 'President and Secretary', 'info@aucklandrsa.org.nz', '09 624 0064', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Licensed members'' club inside the Eden Park stadium precinct, Mt Eden - described in press as "New Zealand''s smallest RSA". Named President Graham Gibson and Secretary Glennis Mills via the official RSA national directory listing for this specific club; the club''s own site returned HTTP 503 at research time so the email could not be freshly re-confirmed live on it, capping this at B. MX ok (aucklandrsa.org.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Auckland RSA'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@aucklandrsa.org.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ross Millar Swim School', 'Education', 'https://rossmillarswim.co.nz', NULL, 'Three Kings Primary School grounds, 944 Mt Eden Road, Auckland', NULL, NULL, 'rossmillarswim@xtra.co.nz', '021 047 7099', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Education. Independent swim school with its own indoor pool (not open to the public for casual swimming), Three Kings, operating since 1990. No named decision-maker on own site. Email (xtra.co.nz address) published on own homepage - note rossmillarswim.co.nz itself has no MX record, but the published email''s actual domain (xtra.co.nz) is MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ross Millar Swim School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('rossmillarswim@xtra.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Oyster Inn', 'Hospitality', 'https://www.theoysterinn.co.nz', NULL, '124 Ocean View Road, Oneroa Village, Oneroa, Waiheke Island 1081', NULL, NULL, 'info@theoysterinn.co.nz', '+64 9 372 2222', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Boutique hotel, Waiheke Island, small (3 rooms per third-party source), single property. No named owner/manager found on own site. Email from own Contact page. MX ok (theoysterinn.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Oyster Inn'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@theoysterinn.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Immigration Chambers', 'Offices', 'https://iclegal.co.nz', 'approx 11', 'Level 14, 191 Queen Street, Auckland 1010', 'David Fisher', 'Founder, Immigration Law Specialist, Barrister & Solicitor', 'advice@iclegal.co.nz', NULL, 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Offices. Licensed immigration advisers / immigration law firm (trades as "iclegal"), Auckland CBD, ~11 staff named on own site. Named Founder David Fisher with full professional title on own site, but only a general firm email, not personal, so capped at B. MX ok (iclegal.co.nz -> Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Immigration Chambers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('advice@iclegal.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hunter Withers', 'Offices', 'https://hunterwithers.co.nz', NULL, 'Pukekohe, Auckland', 'Brigette Fulton', 'Director', 'info@hunterwithers.co.nz', NULL, 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Offices. Chartered accountancy firm, single Pukekohe office. Named Director Brigette Fulton confirmed on own site, but only a general firm inbox email (info@hunterwithers.co.nz), not personal, so capped at B. MX ok (hunterwithers-co-nz.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hunter Withers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@hunterwithers.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Garden Shed', 'Hospitality', 'https://thegardenshed.kiwi', NULL, '470 Mt Eden Road, Mount Eden, Auckland 1024', NULL, NULL, 'admin@thegardenshed.kiwi', '09 630 3393', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. Function/event venue, Mt Eden. No named owner/manager found on homepage, function page, or /about (404''d). Email on own domain from site contact section. MX ok (thegardenshed-kiwi.mail.protection.outlook.com).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Garden Shed'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@thegardenshed.kiwi'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Wander', 'Hospitality', 'https://wanderwynyard.co.nz', NULL, '2 Madden Street, Wynyard Quarter, Auckland 1010', NULL, NULL, 'hello@wanderwynyard.co.nz', '+64 9 873 4673', 'sunday-burst-2026-12-06', 'B', 'new', '[Sunday burst 2026-12-06] Category: Hospitality. All-day eatery/bar, Wynyard Quarter, single site. No currently-named owner/GM confirmed on own site (stale 2020-era press names unverified for today). General email on own domain. MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Wander'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@wanderwynyard.co.nz'));
