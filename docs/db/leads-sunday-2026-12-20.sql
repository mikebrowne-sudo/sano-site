-- Sano Sunday lead burst 2026-12-20 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 70 | A: 46 | B: 24
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 32 (46%) | Education: 16 (23%) | Hospitality: 12 (17%) | Clinic/Other: 9 (13%)
-- Batch 21 (00:05 NZT firing, final firing of the night - 2 parallel A-grade-first forks: Offices via
--   untried-angle suburbs (boutique IT/MSP + architecture firms), Education via trade-training centres
--   + independent South/West Auckland ECE centres): Offices added 1 A (Authentic Digital, Kingsland
--   digital agency) + 2 B; Education added 1 A (North Shore Aero Club, flight training) + 1 B (First
--   Training Ltd). Full per-fork detail is in the Batch 21 / 21b comments just below. Offices is now
--   meaningfully over target (46% vs 40%); this is a good point to wrap up for the night - the file is
--   in good shape across all 4 categories (all within 6 points of target) and ready for human review.
--   Given the 00:55 NZT hard wrap-up and how dry most fresh angles proved tonight across 21 batches,
--   this firing is stopping here rather than chasing a weaker-quality batch 22.
-- NOTE for human reviewer: the overall B-grade share across the whole file is now 24/70 (~34%), above
--   this campaign's own ~20% B-cap guideline. This drift predates tonight's 00:05 firing (it was
--   already 21/65, ~32%, at the start of this firing) and reflects several earlier firings tonight
--   accepting B leads category-by-category rather than tracking the file-wide B ratio. Not corrected
--   retroactively (would mean deleting otherwise-good leads under time pressure) - flagging so a human
--   reviewer can decide whether to prune some B rows, or whether future Sunday firings should tighten
--   the B bar / hold B leads back once the running B ratio is already over ~20%.
-- Batch 20 (23:05 NZT firing, continuing - 2 parallel forks: Clinic/Other standout-only round 7
--   (showrooms + specialty wellness studios, deliberately stricter-than-usual bar since this category
--   is capped), Education via independent swim schools with their own dedicated pool premises (a
--   genuinely new niche)): swim schools came back almost entirely dry (chains, defunct sites, or
--   school-owned pools) with one marginal candidate (Northern Arena, Silverdale) that this session
--   DELIBERATELY DROPPED rather than add - its founder/COO name+role only appears in the site's hidden
--   JSON-LD structured data, never in the actual rendered page a visitor (or this session's own
--   WebFetch re-check of /about-us and /contact) would see, so it doesn't genuinely satisfy "name+role
--   together on the business''s own site" even though the underlying facts are probably true.
--   Clinic/Other''s stricter standout pass found 2 clean adds, both independently re-verified by this
--   session: Hana (Grey Lynn + Parnell, infrared sauna/red-light-therapy wellness studio, Founder Sara
--   Higgins - ex-pharmacist, NZ''s first of its kind per own site) and K.S. Thompson Picture Framers
--   (Epsom, est. 1928, owned & operated by Bill & Christine Hart since 1972 - independently re-
--   confirmed via curl fallback after WebFetch was Cloudflare-challenged on first try, address
--   separately confirmed via WebFetch after the curl text-strip missed it inside a map widget). Many
--   near-misses this round for the same recurring reasons: first-name-only owners (Sgraffito, Skin
--   Moment, Artedomus), no email published (Rug Gallery, Masterworks Gallery, Peach Boxing has no
--   address), ambiguous/by-appointment-only premises (SLOW Store, European Antiques - same caution
--   applied to We Are Loud Music School earlier tonight), or a franchise despite looking boutique
--   (O-Studio, 6 sites nationally). Clinic/Other is now right at its ~15% target (14%) - this is a
--   good point to stop pushing it further tonight. All 4 categories are now within 5 points of target
--   - the file is in excellent shape. Given the hour (23:55 NZT) and how consistently dry most fresh
--   angles tried this firing have proven (Hospitality x3, Education PTEs/tutoring, swim schools),
--   this is a reasonable point for this firing to wrap up; the 00:05 firing can pick up from here if
--   there''s appetite for one more targeted push, otherwise the file is ready for human review as-is.
-- Batch 19 (23:05 NZT firing, continuing - 2 parallel A-grade-only forks, deliberately steering away
--   from Offices per the note above: Education via dance/drama/art/pottery studios in fresh suburbs,
--   Hospitality via boutique B&Bs/lodges with function rooms + independent catering companies (2nd
--   pass on the niche that found Southern Spit Roast earlier tonight)): Hospitality came back
--   completely dry again (0 survivors from ~14 candidates checked) - the exclusion corpus's own
--   running notes already flagged this as the campaign's hardest category across 80+ prior batches,
--   and this round reproduced that exactly (centralised-group-managed lodges, first-name-only owners,
--   businesses for sale with no named founder, or no locatable own-domain site at all). Education
--   found 2 clean A adds after 3 near-misses turned out to be exact duplicates already in the
--   exclusion corpus (Patricia Rowley Dance Studio, The Dance Studio/Morningside, Excel School of
--   Performing Arts - all caught at the dedupe-grep step before wasting verification time): Mairangi
--   Arts Centre (Mairangi Bay, a long-established community arts-centre charitable trust with 3
--   galleries + 4 dedicated studios incl. a Clay Studio, GM Clint Taniguchi) and Apollo Clay and Art
--   (Rosedale, independent pottery studio that moved into and fitted out its own unit in 2024,
--   Founder & Tutor Joanne Fairley). Both independently re-verified by this session, including a
--   specific premises-dedication check for each (given the earlier We Are Loud Music School drop
--   tonight) - both confirmed as real fitted-out teaching studios, not ambiguous/trust-only addresses.
--   Mix is now in good shape (all 4 categories within 6 points of target); Offices remains the only
--   one meaningfully over (46% vs 40%) - continue steering away from it. Given how consistently dry
--   Hospitality has proven across 3 fresh-angle attempts tonight (bars/breweries, standalone function
--   venues, B&Bs/catering), it's reasonable to treat Hospitality as near-exhausted for this toolset
--   this week unless a genuinely different discovery method becomes available.
-- Batch 18 (23:05 NZT firing, continuing - 3 more parallel A-grade-only forks: Education via NZQA
--   business/IT/hospitality-management PTEs + independent primary/intermediate schools in untried
--   West/South/North Shore suburbs, Offices via general land surveying + wider mortgage/finance broker
--   net + civil/geotechnical engineering, Hospitality via standalone function/conference centres +
--   larger restaurants/bars in untried West/South suburbs): Education and Hospitality both came back
--   with ZERO survivors this round (full dry detail below) but Offices had its best batch of the
--   night - 5 clean A adds, every one independently re-verified by this session (own-site WebFetch/
--   curl + MX + Cloudflare-hex-decode where needed, not taken on the fork's word): RPC Land Surveyors
--   (East Tamaki, 4 named Directors, independently decoded via curl after WebFetch hit a Cloudflare
--   verification wall), MSC Consulting Group Ltd (Takapuna, civil/structural, Director Geoff
--   Chilcott), Geoconsult (NZ) Ltd (Rosedale, geotechnical, Principal Marco Holtrigter - email
--   confirmed on a different page than the fork first tried, since the team-bio page itself had no
--   visible email), MortgageHQ/MHQ (Mt Wellington, MD Simon McDonald - email was Cloudflare-hex-
--   obfuscated, independently byte-decoded by this session), The Mortgage Centre Auckland (Albany,
--   Director Kevin Liu - independently confirmed only 1 Auckland office despite the brand having
--   Rotorua/Hamilton/Waikato/BOP teams too, so it clears the "3+ AUCKLAND sites" chain rule). Education
--   dry notes: NZQA business/IT/hospitality PTEs are either already-excluded, confirmed 3+-site
--   chains (NZSE, NZ Career College), multi-address red-flag entities (International College of
--   Auckland - NZQA rated it "Not Yet Confident" in April 2025, also address-ambiguous), or have
--   bot-blocked/unreachable/unedited-template own-sites with no named contact; independent (non-
--   state/non-integrated) schools in Te Atatu/Henderson/Titirangi/Papatoetoe/Otahuhu/Beach
--   Haven/Glenfield are confirmed genuinely zero via the complete ISNZ national member-schools
--   register (~58 schools, none in these suburbs) - several promising-looking candidates (KingsWay,
--   Jireh, Waitakere SDA, South Auckland SDA) were correctly caught as actually STATE-INTEGRATED on
--   a second check despite search snippets implying otherwise, consistent with this campaign's
--   standing discipline around unverified claims. Hospitality dry notes: standalone function/
--   conference centres publish only generic enquiry contacts (no owner/manager named on-site) or are
--   trust/council-operated (Ellerslie Events, Due Drop); larger restaurants/bars in New Lynn/
--   Henderson/Titirangi are dominated by "The Trusts" (a 14+-venue centralised West Auckland
--   hospitality trust - correctly excluded as a chain/group); Manukau/Papatoetoe candidates either
--   don't resolve, have no named contact, or are confirmed multi-site chains (Khanz). Offices is now
--   well OVER its ~40% target (48%) after two strong Offices-heavy batches in a row - ease off
--   Offices hard next batch regardless of how good a standout looks, and lean entirely into
--   Education/Hospitality/Clinic-other even though recent rounds there have been dry, since the file's
--   balance matters more than raw count at this point. B-grade ratio holds steady at 34% (21/61),
--   still above the ~20% cap but well down from the 42% peak earlier tonight - no B added in 2
--   batches running A-grade-only.
-- Batch 17 (23:05 NZT firing, resuming this file - 3 parallel research forks, all A-grade-only and
--   all given direct grep access to the cross-branch exclusion corpus (built fresh this firing from
--   every unmerged Sunday-leads branch + all merged seed files, not just the current file) before
--   spending any verification time: Education via untried niches (tutoring/exam-prep, vocational
--   training, music schools), Hospitality via untried niches (independent bars/pubs/breweries,
--   function/event venues, larger bakeries), Offices via untried niches (patent/IP attorneys, land/
--   building surveyors & BCA consultants, translation agencies, one more careful customs-broker
--   pass): a deliberately A-grade-only push to bring the B-ratio down (was 42%, now 38%). 6 net new A
--   adds, every one independently re-verified by this session via its own WebFetch/curl + MX lookup
--   before being added (not taken on a fork's word): Auckland Drum Studio (Eden Terrace, Principal
--   Tutor & Director Callum Goldie), Ansari Consulting & Project Management Ltd (Hillsborough,
--   structural-engineering/PS1-PS4 certifying firm, MD Idris Ansari), Cedar Tree Building Consultants
--   Ltd (CBD, building-code-compliance consultancy, 4 co-equal Directors named together with title on
--   own /directors page), ASJ Property Consultancy Ltd (Takapuna, building-surveying/passive-fire
--   consultancy, Director Jake Woolgar - email was Cloudflare-hex-obfuscated on the firm's own site,
--   independently decoded byte-for-byte by this session rather than trusted on the fork's partial
--   decode), Galbraith's Alehouse (Grafton, independent brewpub, Founder Keith Galbraith), Stonyridge
--   Vineyard (Waiheke Island, boutique winery/function venue, Owner Stephen White). ONE candidate was
--   investigated and deliberately DROPPED despite a clean-looking report: We Are Loud Music School
--   (Glen Eden) - independently re-verified name/role/email/MX all genuine, but a direct fetch of the
--   venue's own Contact page found the published address is explicitly "Visit us (by appointment
--   only)" with no confirmation it's an actual teaching studio (two entities - "We Are Loud Studio"
--   and "We Are Loud Charitable Trust" - share the site and it's unclear which one uses that address)
--   - this exact business was already flagged with this exact concern in an earlier unmerged branch's
--   notes (found via the exclusion-corpus grep), so the standing caution was honoured rather than
--   re-added on a second fork's independent-looking pass. Patent/IP attorneys, translation agencies,
--   tutoring/exam-prep centres and vocational training (security/real-estate/barista/first-aid/beauty)
--   all confirmed DRY at the strict A-grade bar - drop these specific niches from future bursts unless
--   relaxed to allow B-grade. Customs brokers/freight forwarders confirmed dry a second time (this
--   time with an extra-careful pass specifically hunting for a named Branch Manager/Director) - the
--   two genuine finds (Freight Direct Ltd, Jenners Worldwide Freight) were both already in the
--   exclusion corpus from a prior week. All 4 categories are now within 1-2 points of target share -
--   the file is in excellent balance. Next batch: the B-grade ratio (38%) is still above the ~20% cap
--   so keep pushing A-grade-only; genuinely fresh untried ground is now very thin campaign-wide (see
--   every batch's dry-niche notes below) - worth trying land surveying (general, not just BCA) and
--   independent veterinary/physio one more time if a standout surfaces, or simply treating the file as
--   in good shape to hand to the human reviewer given how dry most remaining angles are proving.
-- Batch 16 (21:05 NZT firing, continuing - 2 final parallel forks before this firing wraps up: Offices
--   via independent chartered accountancy firms Auckland-wide (niche-first), Offices via wedding/event
--   planning companies + Clinic/Other via a niche-first vet-clinic pass): the chartered-accountancy
--   niche is now confirmed heavily saturated (the exclusion list already held ~35 named Auckland CA
--   firms from prior weeks) but still yielded 1 clean A (Campbell Tyson Chartered Accountants,
--   Pukekohe/Franklin ward - Managing Director Mathew Robertson independently re-verified with role and
--   firm email on the firm's own About page; surfaced via a niche-first search, not a suburb re-sweep).
--   Gilligan Sheppard (a well-known independent CA firm) is Cloudflare-bot-walled from this session's
--   tooling - worth a manual follow-up outside WebFetch/curl. Wedding/event planning is almost entirely
--   home-based sole operators in Auckland with no office at all - confirmed dry, only one weak
--   first-name-only candidate found (Only Events Limited) and it was NOT added, fails even the B bar.
--   Niche-first vet search found one genuinely bulletproof match (Normanby Road Vet Clinic / Chris
--   Laurenson, Owner) but it was already in the exclusion list as a duplicate from a prior week - no
--   new Clinic/Other candidate this round, consistent with it already sitting at its ~15% cap. This
--   firing (21:05 NZT) is now well into diminishing returns across every category/niche tried tonight -
--   PR #748 title updated to reflect 50 leads (29 A, 21 B) and the running summary is current for
--   whichever firing (23:05 or 00:05 NZT) picks this up next. Suggested fresh ground for the next
--   firing: a different discovery method entirely (e.g. a careful NZ Companies Office director search
--   if it''s not blocked for a fresh session, or Google Maps "website" link clicking rather than general
--   web search) rather than more niche variations on the same web-search approach, since that well is
--   now running dry everywhere.
-- Batch 15 (21:05 NZT firing, continuing - 2 parallel forks: Offices via software/tech + environmental/
--   RM consultancies + independent property valuers, Education via fresh fringe suburbs (Blockhouse
--   Bay/Green Bay/Mt Wellington/One Tree Hill/Royal Oak/Highbrook/Flat Bush town centre/Botany
--   Downs/etc.) + independent beauty-therapy PTEs): 1 A add (Bentley & Co Limited, CBD resource
--   management/planning consultancy, Director Craig McGarr independently re-verified with role and
--   personal email on the firm''s own Our People page) and 1 B add (Superstart Childcare, East
--   Tamaki/Panmure, 2-site ECE operator - real premises and clean emails, but no named decision-maker
--   anywhere on-site). IMPORTANT CATCH: a 2nd candidate from the Offices fork, "Seagars (Seagar &
--   Partners)" property valuers, was independently re-verified by this session as clean (named director,
--   email, MX) but turned out to be an EXACT DUPLICATE already sitting in a 2026-07-05 seed file
--   (info@seagars.co.nz) - correctly caught by the exclusion-list grep before being added, good reminder
--   that every candidate needs the dedup check even after independent re-verification passes everything
--   else. Education''s fringe-suburb sweep was almost entirely dry - most centres in these specific
--   suburbs are either confirmed 3+-site chains (Treetops Early Learning, Aspiring Language Institute)
--   or have no own-domain website at all, only third-party directory listings which don''t qualify.
--   Independent beauty-therapy PTEs are largely consolidated into multi-brand groups (New Zealand
--   School of Tourism Ltd owns Cut Above/Elite/Face and Beauty) or already-excluded (Servilles). All 4
--   categories are now within 1-2 points of their target share - the file is in strong shape. Next
--   batch: campaign-wide easy ground is thinning fast across every category and niche tried tonight;
--   worth a final push on genuinely untried ground (e.g. independent medical centres/urgent care - note
--   this overlaps Clinic/Other which is at cap, so only if truly standout) or simply wrapping up what''s
--   already a solid, well-balanced file for the human reviewer.
-- Batch 14 (21:05 NZT firing, continuing - A-grade only, 2 parallel forks: Offices via graphic
--   design/branding studios + HR/training consultancies + wholesale/import distributors, Offices via
--   customs brokers/freight forwarders + independent travel agencies + boutique architecture): added 2
--   clean A (Dave Clark Design Associates - CBD, GM NZ Katie Tat named with role, note: part of a
--   larger multi-city/multi-country agency group but only 1 Auckland site so it clears the chain rule;
--   Marx Design - Birkenhead, Owner/Executive Creative Director Ryan Marx), both independently
--   re-verified by this session. Deliberately held back 2 weaker candidates to keep the B-ratio
--   improving: UB Freight Ltd (Airport Oaks freight forwarder, clean MX but zero named contact or email
--   on-site, just a phone) and Profile Ltd (Mt Wellington workwear distributor, corporate-subsidiary-
--   owned, no named local decision-maker). HR/training/coaching consultancies and independent travel
--   agencies both confirmed as weak niches for this toolset - most either have no stated physical
--   address on-site (home-based/virtual pattern) or rely on third-party-only address data this session
--   couldn't independently confirm; recommend a NZ Companies Office register cross-check for Burnard
--   International and Advanced Customs Service next time (real premises + MX, just couldn't load a
--   named contact from the live site tonight). Offices has now reached its ~40% target share almost
--   exactly; Clinic/Other is right at its ~15% cap too. All 4 categories are now close to target. Next
--   batch: this is a good point to ease off broad Offices sweeps and try one more genuinely fresh angle
--   if time/usage allows (e.g. veterinary practice groups under the 3-site threshold, or independent
--   optometrists/physio one more careful pass), otherwise the file is in good shape to hand to the human
--   reviewer as-is.
-- Batch 13 (21:05 NZT firing, continuing - 3 parallel forks: Offices via recruitment agencies +
--   PR/comms agencies + medical back-office niches, Clinic/Other round 6 via eyewear/skin-clinic/
--   jewellery/showroom niches, Hospitality via independent catering companies with their own kitchen):
--   another strong A-heavy batch - 5 clean A adds, all independently re-verified by this session
--   (name+role+email personally confirmed on each business's own site, MX ok, not on exclusion list):
--   Niche Recruitment (Fort St CBD, MD Carl Church), Boyd PR (Fort St CBD, Founder/CEO John Boyd),
--   Michael Holmes Premium Eyewear (Newmarket, Owner Michael Holmes), La Pelle Skin Clinic (K Road,
--   Founder Dr Rachel Lee), Southern Spit Roast & BBQ Catering (Takanini, Founder Graham Corse-Scott -
--   new Hospitality niche, independent catering with its own commercial kitchen, not venue-based). Also
--   added 1 B (Gatting's Events & Catering, St Johns - named contact Sally Gatting but no role stated
--   next to her name, so capped at B). Medical billing/practice-management back-office companies
--   confirmed as an essentially non-existent Auckland business category (NZ GPs handle billing in-house
--   via PHOs/software) - drop this sub-niche from future bursts. Clinic/Other is now at 16%, just over
--   its ~15% cap - STOP adding Clinic/Other leads for the rest of the night unless something truly
--   exceptional surfaces. B-grade share is now 20/45 (44%) - a big improvement from 59% four batches
--   ago, still above the ~20% cap but the trend is strongly in the right direction after 4 of the last 5
--   batches ran A-grade-heavy. All 4 categories are now close to their target shares. Next batch: push
--   Offices (still the single biggest target share) via another genuinely fresh niche (e.g. independent
--   graphic design/branding studios, specialist training/HR consultancies, or customs brokers/freight
--   forwarders with an Auckland office) and ease off Clinic/Other and Education; Hospitality is close to
--   target too, only pursue if a standout surfaces.
-- Batch 12 (21:05 NZT firing, continuing - A-grade only, 2 parallel forks: Education via English
--   language schools + NZQA PTEs Auckland-wide (fresh niche, not yet tried this campaign), Clinic/Other
--   round 5 via independent vets/pet grooming/bridal boutiques/driving schools/dance-martial-arts
--   studios): strong batch, 4 clean A adds, all independently re-verified by this session (name+role+
--   email personally confirmed on each business's own site, MX ok, not on exclusion list): Auckland
--   English Academy (CBD language school, 2 Directors of Studies named), Crown Institute of Studies
--   (CBD/Parnell NZQA PTE, Managing Director Dr Josephine Do - note: a historical TEC compliance report
--   exists for this PTE, flagging for human judgment before outreach even though it''s still trading from
--   both addresses per its own current site), Three Poodles Dog Grooming (Howick, Owner Bridget Jones -
--   dog grooming is a genuinely new niche for this campaign), Republic Home (Parnell showroom, Owner
--   David Peez). B-grade share is now 19/39 (49%) - a real improvement from 59% two batches ago, though
--   still above the ~20% cap; this is now the best run of the night, 3 batches in a row A-grade only.
--   Offices eased back toward target (38%, was briefly at 43%). Clinic/Other is now at 13%, closing in
--   on its 15% cap - 1-2 more standouts and it''s done for the night. Next batch: Hospitality is now
--   slightly under target (21%) for the first time tonight - worth one more careful attempt if a
--   genuinely fresh angle appears (e.g. independent catering companies with their own kitchen premises,
--   not yet tried), otherwise continue leaning on Offices (still the biggest share needed) via a fresh
--   niche not yet tried (e.g. independent recruitment firms beyond Kinetic Recruitment, or small PR/
--   comms agencies, or specialist medical billing/practice-management office tenants) and Clinic/Other
--   standouts until the cap is reached.
-- Batch 11 (21:05 NZT firing, continuing - 3 parallel forks: Offices via architecture studios +
--   mortgage/financial advisers + independent insurance brokers, Offices via a 2nd law-firm pass in
--   Mt Wellington/Three Kings/One Tree Hill/Royal Oak + engineering/QS consultancies, Clinic/Other
--   standout round 4 via optometrists/chiropractors/salons/showrooms): deliberately A-grade-only this
--   batch - 3 clean A adds (Kripa Financial Solutions, Sumich Chaplin Architects, Cuesko Limited), all
--   independently re-verified by this session (name+role+email all personally confirmed on each firm's
--   own site, MX ok, not on the exclusion list) - 2 B candidates from the same forks (Mortgages Online,
--   White Associates) were deliberately held back to keep working the B-grade ratio down. Clinic/Other
--   came back with 0 survivors again - closest near-miss was NVISION Eyecare (Rosedale optometrist,
--   owner+role clearly stated on own site) but no email published anywhere on the site, only a phone/
--   contact form, so it can't be used for this email-based campaign. Law firms in Mt Wellington/Three
--   Kings/One Tree Hill/Royal Oak confirmed dry a second time via a Google-Maps-style discovery method -
--   recommend the campaign stop re-trying law firms specifically in those 4 suburbs. Independent
--   insurance brokers confirmed as the weakest niche tonight - the space is dominated by networks
--   (Gallagher/AJG, Howden, Marsh, Crombie Lockwood, BMS, NZbrokers) and acquisition targets (Certus ->
--   Honan -> Marsh); remaining small independents mostly have no resolvable own-domain site. B-grade
--   share is now 19/35 (54%) - improving from 59% but still well above the ~20% cap; Offices is now
--   ahead of its 40% target (43%) after 2 strong batches in a row - ease off Offices next batch unless a
--   standout surfaces; push Clinic/Other again (still well under its 15% cap) with a genuinely fresh
--   niche not yet tried (e.g. driving schools with real premises re-tried via the own-site-only method,
--   or independent pet groomers/vets, or boutique bridal/formal-wear showrooms); Education and
--   Hospitality are both roughly on target, no urgency either way.
-- NOTE: B-grade share is 19/32 (59%), still well above the ~20% cap. Batch 10 (21:05 NZT firing,
--   resuming this file) deliberately ran 4 parallel forks tilted at A-grade-only Offices/Education/
--   Clinic-Other/Hospitality, but 3 of 4 came back thin or B-only - the easy own-site-name+role+email
--   ground really is close to exhausted campaign-wide now, consistent with every prior week's wrap-up
--   note. Offices is now under its 40% target share (was briefly at/above it) and should be pushed hard
--   next batch; Education and Hospitality are both now slightly over target, ease off both unless a
--   standout surfaces; Clinic/Other remains well under its 15% cap - keep pushing standouts there.
--   Applied a consistent rule this batch: a sub-agent's unverifiable claim (couldn't independently
--   resolve the business's own domain, and found 3 conflicting third-party-listed addresses across
--   different suburbs) was dropped entirely rather than trusted on the fork's word alone - same standing
--   lesson as the Franklin Law address correction in batch 1 tonight (Yeomans Survey Solutions, claimed
--   Eden Terrace office with a full team page, DROPPED - this session's own WebFetch to the claimed
--   domain failed to resolve and a web search surfaced conflicting Eden Terrace/Mt Eden/Ellerslie
--   addresses with no confirmable official site; worth a fresh look next time if the domain can be
--   pinned down). A previous batch's judgment call (restaurant/venue "Created by X" / "Curated by X"
--   branding without an explicit owner/founder/director word caps at B) continues to apply.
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

-- Batch 2 (16:05 NZT firing, continuing - 3 parallel research forks: Offices via marketing/IT agencies
--   niche-first (not suburb-restricted), Education following up on specific Waiuku/Tuakau/Helensville
--   ECE centres named in batch 1's dry-ends list, Clinic/Other standout sweep + Hospitality via
--   dedicated event/function venues): good yield, 6 net new leads (3 A, 3 B). Two candidates dropped as
--   exact duplicates already sitting in the merged main-branch 2026-10-11 file (Lynfield Vets, Glow
--   Dental - same address/email) and one dropped as an exact duplicate already in the unmerged
--   2026-12-13 branch file (Mint Technology, Birkenhead - this fork found the founder's full name
--   "Cameron Hicks" vs the existing B-grade row's first-name-only "Cam", which could upgrade that
--   existing row to A, but per the no-duplicates rule it was not re-added here; worth flagging to the
--   human reviewer when merging PRs). Waiuku Montessori Preschool's only findable email came from
--   third-party directories and its domain returned NXDOMAIN on MX lookup - dropped. Independently
--   re-verified (own-site WebFetch + MX + Cloudflare-hash decode) before adding: Kinetics (Managing
--   Director/Founder Andrew Hunt confirmed on the firm's own Team page, email on the firm's own Contact
--   page) and Webzilla (Director Bowen He confirmed on the firm's own About Us page, email decoded from
--   the firm's own Cloudflare-protected markup) both check out cleanly. La Maison (Clevedon wedding
--   venue, co-founders Megan McQuinn and Ben Calway named on the venue's own Our Story page) also
--   independently re-verified. Dry niches/suburbs recorded for next batch: most Auckland independent
--   IT MSPs (Mace IT, OneHQ, Cyclone, The IT Team, Terabyte) have real offices but systematically
--   publish no email anywhere on their own site, only a contact form - a structural pattern for this
--   niche, not worth repeating without a different discovery angle (e.g. a phone-call step); several
--   named creative-agency principals (Rainger & Rolfe, Good Lemon Creative, Seed Studio, Human Digital)
--   have weak/unfindable own-domain web presence despite strong press coverage; Education Counts
--   profile pages are confirmed blocked (HTTP 403) as an official-register fallback for ECE
--   owner/licensee names; outer-fringe independent ECE centres (Little Stars/A1 Kids Tuakau, Creative
--   Garden Waiuku - also flagged as possibly a 5-site chain operator) mostly have no website at all;
--   Snells Beach/Algies Bay/Kawakawa Bay have no commercial event venues, only council/community halls
--   (out of scope); Kauri Bay Boomrock (Clevedon) only has a press-named "managing director", not an
--   owner named on its own site, so held back; Deer Valley (Drury rural) has no email at all, only a
--   contact form. Next batch: push Offices harder (still under its 40% target share) via a second
--   niche-first pass (recruitment firms, insurance/finance brokers, property managers, independent
--   engineering/surveying consultancies) Auckland-wide rather than suburb-restricted; try one more
--   Clinic/Other standout pass since two candidates were lost to duplicates this batch; Hospitality and
--   Education are both already at their target share or above, so ease off unless a standout surfaces.

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kinetics', 'IT Managed Service Provider', 'https://kinetics.co.nz', 'approx 38-43', '3 Melrose Street, Newmarket, Auckland', 'Andrew Hunt', 'Managing Director & Founder', 'info@kinetics.co.nz', '09 379 8200', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent, Auckland-headquartered managed IT services provider (also a Christchurch office - 1 Auckland site, under the chain threshold). Founder/Managing Director Andrew Hunt named with role on the firm''s own Team page (https://kinetics.co.nz/team/). Email independently re-verified as a mailto link on the same page - info@kinetics.co.nz. MX ok (mx1/mx2.securemx.biz). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kinetics'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@kinetics.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Webzilla', 'Digital marketing / creative agency', 'https://webzilla.global', 'approx 16 (NZ office)', 'Unit 2, Building I/4 Orbit Drive, Rosedale, Auckland', 'Bowen He', 'Director', 'info@webzilla.global', '09 600 1667', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Auckland-headquartered digital marketing/creative agency (secondary offices in Australia and China - 1 Auckland site, under the chain threshold). Director Bowen He named with role on the agency''s own About Us page (https://webzilla.global/nz/about-us/). Email independently re-decoded from the agency''s own Cloudflare-protected Contact page markup (not guessed) - confirmed info@webzilla.global. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Webzilla'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@webzilla.global'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'La Maison', 'Hospitality - wedding/event venue', 'https://www.lamaison.co.nz', NULL, '262 Creightons Road, Clevedon, Auckland', 'Megan McQuinn', 'Co-founder', 'info@lamaison.co.nz', NULL, 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Hospitality. Independent single-site wedding/event venue (~120 guest capacity), not part of any hotel/event management group found. Co-founders Megan McQuinn and Ben Calway named on the venue''s own Our Story page (https://www.lamaison.co.nz/our-story) - independently re-verified. Email independently re-verified on the venue''s own Contact page footer - info@lamaison.co.nz. MX ok (mx1/mx2.titan.email). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('La Maison'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@lamaison.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Gumboots Early Learning Centre', 'Education - early childhood / childcare centre', 'https://gumbootselc.co.nz', NULL, '1157 Peak Road, RD2, Helensville, Auckland', NULL, 'Centre Manager', 'office@gumbootselc.co.nz', '09 411 9038', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Education. Independent, single-site ECE centre (roll of 81 children per ERO). Centre Manager named only as "Lucy" (first name only, no surname published) on the centre''s own single-page site, so capped at B. Email found via raw HTML of the centre''s own site (office@gumbootselc.co.nz), MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Gumboots Early Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@gumbootselc.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Chasing Joy Early Learning', 'Education - early childhood / childcare centre', 'https://chasingjoy.co.nz', NULL, '49 Mahutonga Avenue, Beachlands, Auckland', NULL, 'Centre Manager', 'manager@chasingjoy.co.nz', '09 281 3615', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Education. Independent, single-site ECE centre under new ownership since Oct 2022 per ERO. Centre Manager named only as "Emma" (first name only) on the centre''s own Our People page, so capped at B. Email on the centre''s own site footer and Our People page, MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Chasing Joy Early Learning'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('manager@chasingjoy.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Nocton Woolshed', 'Hospitality - rustic wedding/event venue', 'https://www.noctonwoolshed.co.nz', NULL, '684 North Road, Clevedon, Auckland', NULL, NULL, 'nikki@noctonwoolshed.co.nz', '+64 21 973 799', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Hospitality. Independent single-site rustic wedding/event venue. Contact is named only as "Nikki" (first name only, no surname published) on the venue''s own Contact page, so capped at B even though the email is a personal (not generic) address on the venue''s own domain. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Nocton Woolshed'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('nikki@noctonwoolshed.co.nz'));

-- Batch 3 (16:05 NZT firing, continuing - 2 parallel research forks: Offices via recruitment/
--   insurance/engineering niches Auckland-wide, standout-only Clinic/Other): heavy duplicate/
--   verification losses this batch - 4 of 7 Offices candidates (Dobbie Engineers, Donaldson Brown
--   (DBIB), Draft NZ, Jamie & Co) turned out to be exact duplicates already sitting A-grade in earlier
--   seed files or unmerged branch files, and a 5th (Cato Bolam Consultants) was independently
--   re-verified to have 4 Auckland-region offices (Henderson, Highbrook, Orewa, Waiheke) via its own
--   site - a confirmed chain under the 3-site threshold, matching the exact same exclusion already
--   made for this firm in the 2026-12-13 file. All 3 Clinic/Other candidates (Cora Studio, Zaveri
--   Orthodontic & Periodontic Centre, Oral & Facial Surgery) were independently re-verified and NOT
--   added: Cora Studio's founder's full surname only appeared in what reads as leftover lorem-ipsum
--   placeholder text on the site (only the first name "Mibella" is reliably confirmed); Zaveri's own
--   site describes Dr Zaveri only as the treating specialist, never as owner/principal/director despite
--   the practice bearing his name; Oral & Facial Surgery's email is a generic reception@ inbox with no
--   stated owner role either. Given the task brief's explicit "only take a clinic if it is a standout
--   A" bar for this capped category, none were stretched in. Net new this batch: 1 A-grade Offices
--   (APM - Auckland Property Management, Grafton - independently re-verified GM Celia Burbery and the
--   Cloudflare-obfuscated email, both genuinely on the business's own site) and 1 B-grade Offices
--   (Kinetic Recruitment, Auckland CBD - independently re-verified address and email, no named
--   decision-maker found). Dry/method notes for next batch: the ACENZ "Find a Consultant" directory
--   lists member names/sites only, with no addresses/staff/contacts on the directory page itself - slow
--   to use, budget per-firm time rather than expecting a shortcut; search queries with boolean
--   exclusions (e.g. "-Loan Market -NZHL") don't reliably filter out franchise/chain results, so chain
--   candidates still need manual filtering; independent property managers are hard to find via generic
--   web search (dominated by Barfoot/Bayleys/Ray White/Harcourts SEO content) - try REINZ's property
--   management members list or NZ Property Investors Federation partner lists next time instead.

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'APM - Auckland Property Management', 'Property management', 'https://residential.apm.kiwi', 'approx 70+', 'Level 2, Spartik House, 6 Edward Wayte Place, Grafton, Auckland', 'Celia Burbery', 'General Manager', 'residential@apm.kiwi', NULL, 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent (100% Kiwi-owned per third-party reporting) property management company, single Grafton premises - not a franchise/branch network. General Manager Celia Burbery named with role on the business''s own site (testimonial section). Email independently re-decoded from the business''s own Cloudflare-protected markup (not guessed) - confirmed residential@apm.kiwi. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('APM - Auckland Property Management'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('residential@apm.kiwi'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kinetic Recruitment', 'Recruitment / staffing agency', 'https://www.kinetic.co.nz', 'approx 20 (nationwide, 1 Auckland office)', 'Level 5/3 Te Kehu Way, Auckland', NULL, NULL, 'auckland@kinetic.co.nz', '09 366 9977', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent NZ recruitment agency (founded Wellington 1997, 3 NZ offices total - Auckland/Wellington/Tauranga, not a 3+ Auckland-site chain). No named owner/director/GM found anywhere on the site (named staff hold BD/consultant/ops titles, none decision-maker-equivalent), so capped at B. Address and email independently re-verified on the firm''s own Contact page, MX ok (Proofpoint). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kinetic Recruitment'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('auckland@kinetic.co.nz'));

-- Batch 4 (16:05 NZT firing, continuing - 3 parallel research forks, all given direct grep access to
--   the cross-branch exclusion list this time: Offices via property managers/accountants,
--   Education via private schools/language schools, Hospitality via larger cafes/boutique motels):
--   the exclusion-list grep worked well - the Offices fork dropped 7 exact duplicates (First Hand
--   Property Management, VGA/Allan/Chapmans/Carter & Associates/JDW/Twigley accountants) before
--   spending any verification time on them. Offices came up empty this batch for a different reason:
--   its only 2 candidates (Smart Rental Property Management, Renthub Ltd) both had a named contact and
--   a working own-site email, but NEITHER could produce a confirmed physical street address - third-
--   party sources gave conflicting or PO-box-only addresses, and neither firm's own site publishes
--   one. Since a cleaning lead is useless without a real premises to clean, both were dropped entirely
--   rather than guessed. Independent (non-state, non-state-integrated) schools proved genuinely scarce
--   in the specific target suburbs (Three Kings/One Tree Hill/Royal Oak/Glendowie/Mission
--   Bay/Kohimarama/St Heliers/Sandringham/Mt Roskill are served almost exclusively by state/integrated
--   schools, confirmed via Wikipedia's Auckland schools list cross-checked against ERO/Education
--   Counts authority types) - the fork widened to adjacent Mt Eden/Onehunga and found 2 genuine
--   independent primary schools instead. Net new this batch: 1 A-grade Education (Ficino School, Mt
--   Eden - independently re-verified as a private school on its own About page, Principal Peter
--   Crompton confirmed on the Our People page, email re-decoded from the site''s own Cloudflare
--   markup), 1 B-grade Education (Golden Grove School, Onehunga - Montessori private primary, Principal
--   named via the official Education Counts register but the email is only published on a third-party
--   Montessori Association directory, not the school''s own site, so capped at B), 1 B-grade
--   Hospitality (Mission Bay Cafe - independently re-verified email, no named owner anywhere on the
--   site, only first names "Mark & Eco" via a magazine profile). Dry/method notes: OTA booking
--   aggregators (Expedia/Hotels.com/Trip.com/TradeMe/LINK Business broker listings) dominate search
--   results for independent Auckland motels, crowding out the operators'' own sites almost entirely -
--   next attempt should try clicking through Google Maps listings' own "website" button directly
--   rather than general web search; several multi-venue hospitality groups (Hip Group, Browns, Star
--   Group) keep surfacing under what look like independent single-venue names - always check for a
--   parent group before verifying further; NZPIF/REINZ don't have an openly search-indexed member
--   directory reachable via web search - would need a direct site visit to nzpif.org.nz/reinz.co.nz.

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ficino School', 'Education - independent primary school', 'https://ficino.school.nz', NULL, '27 Esplanade Road, Mount Eden, Auckland', 'Peter Crompton', 'Principal', 'office@ficino.school.nz', '09 623 3385', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Education. Genuinely independent, privately-governed primary school (Years 1-8) - own site''s About page explicitly describes it as "a philosophically-inspired, private school education", not state or state-integrated. Principal Peter Crompton independently re-verified on the school''s own Our People page. Email independently re-decoded from the school''s own Cloudflare-protected markup (not guessed) - confirmed office@ficino.school.nz. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ficino School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@ficino.school.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Golden Grove School', 'Education - independent primary school (Montessori)', 'https://www.goldengrove.school.nz', NULL, '57 Grey Street, Onehunga, Auckland', 'Helena Royden', 'Principal', 'helena@goldengrove.school.nz', '09 636 4461', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Education. Independent/private Montessori primary school - own site describes itself as a "Montessori Private school in Onehunga". Principal Helena Royden named via the official Education Counts government register. Email only found on a third-party Montessori Association of NZ directory listing (not the school''s own site, which publishes no email), so capped at B. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Golden Grove School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('helena@goldengrove.school.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Mission Bay Cafe', 'Hospitality - larger independent cafe/restaurant', 'https://missionbaycafe.co.nz', NULL, '85 Tamaki Drive, Mission Bay, Auckland', NULL, NULL, 'Manager@missionbaycafe.co.nz', '09 528 0017', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Hospitality. Independent, single-site beachfront cafe/restaurant operating in Mission Bay for over 20 years, not part of a chain. Owners referenced only as "Mark & Eco" (first names only) in a magazine profile - no full name found anywhere, including the business''s own site, so capped at B. Email independently re-verified on the business''s own site footer. MX ok (Spark Business Mail / Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Mission Bay Cafe'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('Manager@missionbaycafe.co.nz'));

-- Batch 5 (16:05 NZT firing, continuing - 2 parallel research forks: Offices via insurance brokers/
--   small law firms in genuinely untouched outer suburbs, Clinic/Other with a much stricter
--   "name+role stated outright on the business's own site" bar after 5 earlier candidates failed on
--   looser inference): both forks were explicitly warned about the earlier Franklin Law address
--   mistake (batch 1) and told to always confirm a firm's address directly on its own site, not a
--   directory or assumption - this worked: the Offices fork independently re-confirmed Franklin Law's
--   real offices are Pukekohe + Papakura (matching this session's own earlier correction), and
--   reported it again with the correct address this time - independently re-verified (email decoded
--   from the firm's own Cloudflare markup), so it's added now. Also added Webster Malcolm Law
--   (Warkworth) - independently re-verified partners Jackie Woolerton and Les Miller, single-office
--   firm. Both are B-grade (general firm inbox, not a named individual's email). The stricter Clinic/
--   Other bar finally paid off: True Pilates NZ (Grey Lynn) - founder Helen Leahy's name and "Founder &
--   Director" role appear together on the studio's own Meet the Team page, independently re-verified
--   along with the email and MX. Many other Clinic/Other candidates were investigated and rejected
--   this batch for having the role/ownership claim only on a third-party site (Healthpoint, ArchiPro,
--   Verve Magazine) rather than the business's own - a good discipline to keep applying. Dry suburbs
--   recorded: Patumahoe, Clarks Beach, Ardmore, Alfriston, Brookby, Coatesville, Snells Beach town
--   centre, Leigh, Point Wells had no independent office-tenant businesses findable at all (genuinely
--   outside any firm's footprint, not a search miss); Dairy Flat had an ambiguous directory address
--   conflating two different firm names - dropped rather than risk a misattribution, same lesson as
--   Waiuku. Next batch: Warkworth/Pukekohe corridor is productive for Offices but largely worked
--   through now; try Three Kings/One Tree Hill/Royal Oak/Mt Wellington one more time for Offices via a
--   fresh niche (e.g. small marketing/web design studios, or independent veterinary/physio - no, hold
--   that for Clinic/Other), or push further into genuinely untouched far-north/far-south Auckland
--   fringe (Wellsford town centre offices, Bombay, Pokeno-adjacent) for Offices and Education.

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'True Pilates NZ', 'Clinic/Other - boutique Pilates studio', 'https://truepilatesnz.co.nz', 'approx 5', '22 Rose Road, Grey Lynn, Auckland', 'Helen Leahy', 'Founder & Director', 'helen@truepilatesnz.co.nz', '021 02775198', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Clinic/Other (standout). Independent single-site boutique Pilates studio founded 2007, not a chain. Founder Helen Leahy''s name and "Founder & Director" role appear together on the studio''s own Meet the Team page - independently re-verified, as is the personal email (helen@truepilatesnz.co.nz). MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('True Pilates NZ'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('helen@truepilatesnz.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Webster Malcolm Law', 'Law firm', 'https://www.webstermalcolm.co.nz', 'approx 12', '15 Neville Street, Warkworth, Auckland', 'Jackie Woolerton', 'Partner', 'info@webstermalcolm.co.nz', '09 425 8037', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent single-office law firm (formed from a historical merger, now operates as one standalone Warkworth office). Partners Jackie Woolerton and Les Miller independently re-verified on the firm''s own Our Team page. Email is the firm''s general inbox rather than an individual''s, so capped at B. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Webster Malcolm Law'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@webstermalcolm.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Franklin Law', 'Law firm', 'https://www.franklinlaw.co.nz', 'approx 15-20', 'Level 2, 1 Wesley Street, Pukekohe, Auckland', 'Kelly Jones', 'Partner', 'info@franklinlaw.co.nz', '09 237 0226', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent law firm with 2 Auckland-region offices (Pukekohe + Papakura, under the chain threshold) - address independently re-confirmed directly on the firm''s own site after an earlier batch tonight mistakenly reported a Waiuku address for this firm (corrected and dropped at the time). Partner Kelly Jones named with role on the firm''s own Our People page. Email independently re-decoded from the firm''s own Cloudflare-protected markup - confirmed info@franklinlaw.co.nz. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Franklin Law'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@franklinlaw.co.nz'));

-- Batch 6 (16:05 NZT firing, continuing - 2 parallel research forks: Offices via web design/digital
--   agencies + small architecture firms Auckland-wide, plus a far-fringe suburb sweep (Wellsford,
--   Bombay, Karaka, Kingseat); Education via driving schools with dedicated premises, dance/drama/art
--   studios, and a second NZQA PTE pass): far-fringe Offices sweep came back almost entirely dry -
--   Wellsford/Bombay/Karaka/Kingseat have real small accounting/law/engineering practices but almost
--   none have a locatable firm website with a published email (small enough that they haven't built
--   out a web presence) - this ground needs a phone-call or Companies-Office-register approach, out of
--   scope for this toolset. Education found 2 solid new A-grade dance/theatre studios plus 1 B; 1
--   ambiguous B (Howick Little Theatre, a volunteer-run community theatre with no named decision-maker)
--   was investigated but NOT added - a community org is a weaker commercial fit and the file already
--   has plenty of B-grade leads. Offices found 3 web/digital-agency B-grade candidates but only 1
--   (Black Box Architects) was added after review - independently re-verified the two named contacts
--   (Jonathan Hawksworth, Tony Davis) and their individual emails directly on the firm''s own Contact
--   page, following the standing lesson to verify addresses on the firm''s own site rather than a
--   directory (this address had conflicting directory data too). The other 2 (Kiwi Web Design,
--   Kickstart Digital) were held back - Kiwi Web Design is likely under the 5-staff floor, and
--   Kickstart Digital has no named contact at all, just a generic inbox - not worth padding the B count
--   further. Next batch: Education is now ahead of target share, ease off; lean into Hospitality and
--   Clinic/Other, and try a fresh Offices angle (e.g. small IT/telecom resellers, or a second NZ Law
--   Society pass in Three Kings/One Tree Hill/Royal Oak/Mt Wellington, still not tried for law firms
--   specifically even though hospitality/physio were tried there).

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Neverland Studios', 'Education - dance studio', 'https://neverlandstudios.co.nz', 'approx 10-15', '45D Ben Lomond Crescent, Pakuranga, Auckland', 'Ash Habgood', 'Owner/Director', 'eastoffice@neverlandstudios.co.nz', '09 479 9321', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Education. Independent dance studio with dedicated premises (2 NZ locations - Albany and Pakuranga - under the chain threshold). Owner/Director Ash Habgood independently re-verified on the studio''s own About Us page (co-owners Alley Williams and studio director Michelle Christensen also named). Email and address confirmed on the studio''s own Connect page. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Neverland Studios'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('eastoffice@neverlandstudios.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Children''s Musical Theatre Studio', 'Education - musical theatre / drama school', 'https://cmtsnz.squarespace.com', NULL, '120 Vincent Street, Howick, Auckland', 'Lynnette Leggett', 'Co-founder', 'cmtsnz@gmail.com', '021 224 2687', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Education. Independent, single-site musical theatre/drama school with dedicated studio premises. Co-founders Lynnette Leggett and Susanne Dell independently re-verified on the school''s own About page ("formed Children''s Musical Theatre Studio in 2013"). Email is a gmail address but is genuinely the one published on the business''s own Contact page - noting as free-mail per campaign rules. MX ok. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Children''s Musical Theatre Studio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('cmtsnz@gmail.com'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'SABA Young Ballet', 'Education - ballet/dance studio', 'https://www.saba.co.nz', NULL, '386 Manukau Road, Epsom, Auckland', NULL, NULL, 'emma@saba.co.nz', '021 116 1267', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Education. Long-established (since 1952) independent ballet/dance studio, single site. Contact named only as "Emma" (first name only, no surname) on the studio''s own site, so capped at B. MX ok. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('SABA Young Ballet'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('emma@saba.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Black Box Architects Ltd', 'Architecture firm', 'https://www.blackboxarchitects.co.nz', NULL, '47 Mt Eden Road, Newton, Auckland', 'Jonathan Hawksworth', 'Key Contact', 'jh@blackboxarchitects.co.nz', NULL, 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent boutique architecture firm (1 Auckland site, plus a Paihia/Bay of Islands office - not a chain). Jonathan Hawksworth and Tony Davis independently re-verified as named contacts with individual emails on the firm''s own Contact page; a third-party source (uptown.co.nz) describes them as the firm''s founders but that role isn''t stated on the firm''s own site, so capped at B. Address independently re-verified directly on the firm''s own site after conflicting directory data. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Black Box Architects Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('jh@blackboxarchitects.co.nz'));

-- Batch 7 (16:05 NZT firing, continuing - 2 parallel research forks: Hospitality via function venues
--   attached to gardens/farms, independent catering companies, and larger cafes in fresh suburbs;
--   Offices via law firms in Three Kings/One Tree Hill/Royal Oak/Mt Wellington plus IT resellers
--   Auckland-wide): Hospitality continues to be the hardest category - garden/orchard/farm function
--   venues are now confirmed as dead a niche as golf/bowling clubs (every candidate routes through
--   third-party booking marketplaces instead of an owned domain, or has only first-name "hosts"); only
--   1 of ~20+ candidates investigated survived (Meadow Restaurant, St Johns/Meadowbank - independently
--   re-verified "owned and run by your hosts Clint and Gina" on the venue's own homepage, first names
--   only so capped at B). Offices found 5 candidates but only the 2 strongest were added to manage the
--   B-grade ratio: Rocket IT Ltd (Rosedale, A-grade - independently re-verified MD Simon Gibson named
--   in a case study on the firm's own site, plus address and email) and Resolute Lawyers (Mt Wellington,
--   B-grade - named Anitesh Govind referenced in an own-site testimonial but no formal role stated, and
--   the email is a generic web@ inbox). GandhiLala Lawyers, Vertech IT, and Technology Distributors
--   were held back despite being clean (own-site address/email, MX pass) because none had a named
--   contact and the file is already B-heavy. Genuinely dry: law firms physically located IN Three Kings
--   or One Tree Hill itself (directory hits all resolve to neighbouring suburbs with different
--   addresses) - this is a real gap, not a search miss. Next batch: Hospitality may be near fully
--   exhausted for this toolset campaign-wide - consider accepting the current B-heavy mix there rather
--   than spending more budget; push Clinic/Other again (still under target) and try Offices in
--   genuinely fresh suburbs not yet logged (Beachlands/Maraetai/Clevedon offices angle - only tried for
--   hospitality/education so far).

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Rocket IT Ltd', 'IT Managed Service Provider', 'https://www.rocketit.co.nz', 'approx 5-10', 'Unit BB1, 16 Saturn Place, Rosedale, Auckland', 'Simon Gibson', 'Managing Director', 'support@rocketit.co.nz', NULL, 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent, single-site IT managed services provider. Managing Director Simon Gibson independently re-verified, named in a client case study on the firm''s own site. Email and address confirmed on the same site. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Rocket IT Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('support@rocketit.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Meadow Restaurant, Bar & Cafe', 'Hospitality - restaurant/bar/cafe', 'https://meadowrestaurant.co.nz', NULL, '20 St Johns Road, St Johns, Auckland', NULL, NULL, 'info@meadowrestaurant.co.nz', '09 521 1462', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Hospitality. Independent, single-site all-day restaurant/bar/cafe. Own site independently re-verified: "Proudly independent, owned and run by your hosts Clint and Gina" - first names only, no surname published on the venue''s own site, so capped at B. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Meadow Restaurant, Bar & Cafe'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@meadowrestaurant.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Resolute Lawyers', 'Law firm', 'https://resolutelawyers.co.nz', NULL, 'Level 5, 3 Te Kehu Way, Sylvia Park, Mount Wellington, Auckland', 'Anitesh Govind', NULL, 'web@resolutelawyers.co.nz', NULL, 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent single-site law firm. Anitesh Govind is referenced on the firm''s own site via a client testimonial, but no formal decision-maker role is stated there, and the email is a generic web@ inbox, so capped at B. MX ok. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Resolute Lawyers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('web@resolutelawyers.co.nz'));

-- Batch 8 (16:05 NZT firing, continuing - 2 parallel research forks: Clinic/Other standout round 2
--   with the same strict "name+role stated outright on own site" bar that found True Pilates NZ;
--   Offices via Beachlands/Maraetai/Clevedon plus accountants in Ellerslie/Panmure/Glen
--   Innes/St Heliers/Kohimarama): Beachlands/Maraetai/Clevedon turned out to have almost no staffed
--   professional-services offices at all - what exists is either franchise real-estate branches
--   (excluded as chains), sole practitioners/barristers below the 5-staff floor, or businesses based
--   elsewhere that just list these towns as a service area - a genuine gap in the office-tenant
--   footprint, not a search miss. The accountant sweep found most small independent Ellerslie/Panmure/
--   St Heliers firms have only a Xero advisor profile or directory listing, no owned website - fails
--   this campaign''s address-verification rule outright. Net 1 new B-grade Offices (Mint Advisory
--   Limited, St Heliers - independently re-verified Director Susan Hall and email on the firm''s own
--   site; downgraded from A to B only because staff headcount can''t be confirmed on-site). Clinic/
--   Other found 1 new A-grade (Ornament, Birkenhead - independently re-verified Owner Ginamarie Riley
--   and email on the business''s own About page; a boutique homewares/furniture showroom, which fits
--   this category''s explicit "showrooms" subtype) and 1 borderline B (Devonport Optometrists) that was
--   investigated and correctly held back by the fork itself - the clinic''s own site never literally
--   pairs the named optometrist''s name with an owner/director title, only says "independently owned"
--   nearby, so it doesn''t clear the strict bar and wasn''t added. Both forks confirm this campaign''s
--   remaining ground (Offices in far-fringe towns, generic clinics) is now quite thin - future batches
--   should keep leaning on strict verification and niche-first (not suburb-first) discovery rather than
--   sweeping more suburbs generically.

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ornament', 'Clinic/Other - boutique homewares/furniture showroom', 'https://ornament.co.nz', NULL, '100 Hinemoa Street, Birkenhead, Auckland', 'Ginamarie Riley', 'Owner', 'store@ornament.co.nz', '0276 386 386', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Clinic/Other (standout showroom). Independent boutique homewares/furniture retail studio (2 Auckland locations - Birkenhead + Grey Lynn - under the chain threshold). Owner Ginamarie Riley independently re-verified on the business''s own About page, email on the same page. MX ok. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ornament'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('store@ornament.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Mint Advisory Limited', 'Chartered accountancy', 'https://mintadvisory.co.nz', NULL, 'Suite 6, Level 1, 8 Turua Street, St Heliers, Auckland', 'Susan Hall', 'Director & Chartered Accountant', 'susan.hall@mintadvisory.co.nz', NULL, 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent chartered accountancy practice. Director Susan Hall independently re-verified with role, and email, on the firm''s own site. Downgraded from A to B purely because staff headcount (5-100 floor) can''t be confirmed anywhere on-site - appears to be a small boutique practice. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Mint Advisory Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('susan.hall@mintadvisory.co.nz'));

-- Batch 9 (16:05 NZT firing, continuing - 1 research fork trying a new discovery angle: Auckland
--   businesses that opened in the last 1-3 years, Hospitality + Offices, no suburb restriction):
--   this angle worked well for Hospitality (fresh press + newer About pages surface named owners more
--   reliably) but Offices niches other than marketing/creative agencies were dry - law, accounting,
--   recruitment, insurance, property management and engineering searches found only acquisitions,
--   leadership-appointment news at large existing firms, or large international-firm NZ-branch
--   openings, not genuinely new independent SMB offices. Net new: 1 A-grade Offices (Foundry
--   Collective, Takapuna - independently re-verified CEO Emily Ostrowska, email and address all on
--   the agency''s own Contact page), 2 B-grade Hospitality (First Mates Last Laugh, Westhaven and The
--   College Hill Wine Room, Freemans Bay - both independently re-verified as genuinely new venues with
--   own-site email/address, but both are branded "Created by X" / "Curated by X" without an explicit
--   owner/founder/director word anywhere on-site, so capped at B per the standard applied earlier
--   tonight to similar cases). Next batch: this new-business discovery angle is worth repeating for
--   Education and Clinic/Other too (new ECE centres, new dental/physio practices, new boutique studios
--   often get "opening soon" local press that names the owner).

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Foundry Collective', 'Marketing / creative agency', 'https://foundrycollective.nz', 'approx 20', '464 Lake Road, Takapuna, Auckland', 'Emily Ostrowska', 'CEO', 'emily@foundrycollective.nz', NULL, 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Newly launched (2025/2026), independent Auckland marketing/creative agency group, single site. CEO Emily Ostrowska independently re-verified with role, email and address on the agency''s own Contact page. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Foundry Collective'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('emily@foundrycollective.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'First Mates, Last Laugh', 'Hospitality - restaurant/bar', 'https://firstmateslastlaugh.co.nz', NULL, '121 Westhaven Drive, Westhaven Marina, Auckland', 'Judith Tabron', NULL, 'restaurant@fmll.co.nz', '09 414 4410', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Hospitality. Newly opened (2025) waterfront restaurant/bar at Westhaven Marina, single site. Own site independently re-verified: "Created by Judith Tabron" - no explicit owner/founder/director title given, so capped at B. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('First Mates, Last Laugh'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('restaurant@fmll.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The College Hill Wine Room', 'Hospitality - wine bar/retail/private dining', 'https://www.thewineroom.nz', NULL, '2/43 College Hill, Freemans Bay, Auckland', 'David Nash', NULL, 'concierge@thewineroom.nz', '09 302 1921', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Hospitality. Newly opened (Nov 2024) wine bar/retail/private dining venue with a substantial fit-out, single site. Own site independently re-verified: "Curated by David Nash" - no explicit owner/founder/director title given, so capped at B. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The College Hill Wine Room'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('concierge@thewineroom.nz'));

-- Batch 10 (21:05 NZT firing, resuming this file - 4 parallel research forks: Offices via Beachlands/
--   Maraetai/Clevedon + a second law-firm pass in Three Kings/One Tree Hill/Royal Oak/Mt Wellington +
--   insurance/accountant/IT/engineering niches Auckland-wide; Education via a new-business/ownership-
--   change angle plus Beachlands/Maraetai/Clevedon + Wellsford + Bombay/Karaka/Kingseat +
--   Three Kings/One Tree Hill/Royal Oak/Mt Wellington; Clinic/Other standout round 3 with the same
--   strict name+title-together-on-own-site bar; Hospitality via boutique hotels/motels + standalone
--   function venues + larger bakeries/caterers): confirms this campaign's easy ground is now genuinely
--   thin everywhere. Offices came back with ZERO survivors - every candidate either duplicated the
--   exclusion list (DG Law), resolved to an already-covered suburb on the firm's own site despite
--   directory data suggesting otherwise (Craig Griffin & Lord - directories say Royal Oak, own site says
--   Mt Eden), was unverifiable (NZ Law Society register bot-blocked, no firm website findable for
--   Gandhi Lala Lawyers / Lawler & Co), or - most interesting - Yeomans Survey Solutions Ltd (Eden
--   Terrace, full "Our People" page allegedly with 10 named staff incl. 2 directors) was independently
--   re-checked by this session and DROPPED: the claimed domain failed to resolve (DNS ENOTFOUND) and a
--   web search surfaced 3 conflicting addresses for the company across Eden Terrace/Mt Eden/Ellerslie
--   with no confirmable official site reachable from here - same standing lesson as the Franklin Law
--   address correction earlier tonight, don't trust a single fork's domain claim without independently
--   resolving it. Education found 3 clean B-grade candidates (no A survived - every ECE/tutoring/dance
--   candidate in the assigned suburbs named no one, or a first name only) - took the 2 strongest
--   (Early Connections Childcare, genuine "under new ownership 2021" hook) and held back 2 weaker ones
--   (Pohutukawa Kidz - no named contact at all beyond an unnamed "Team"; Farmhouse Preschool - 2-site
--   ownership structure plus only a first name) to keep the B-grade ratio from growing further.
--   Clinic/Other''s strict bar finally found another standout: Parnell Gallery (Parnell) - co-directors
--   Sally and Anna Souness named with "Director and joint owner" title together on the gallery''s own
--   About page, independently re-verified by this session along with the email, address and MX.
--   Hospitality''s boutique-hotel/motel angle came back almost entirely dry (Mollies and Cotter House
--   are both closed/sold, most small motels publish only a phone or contact form, Montressor''s and
--   Orams turned out to be club-attached/data-mismatch) - took the one clean survivor (Greenlane Manor
--   Motel, independently re-verified "NZ owned & operated" + email + MX) and held back Scratch Bakers
--   (flagged by its own researcher as a possible multi-site operation, too chain-adjacent to risk).
--   Net new this batch: 1 A (Parnell Gallery, Clinic/Other), 2 B (Early Connections Childcare -
--   Education, Greenlane Manor Motel - Hospitality). Next batch: push Offices hard (now under target)
--   via a genuinely fresh niche/suburb combo not yet tried (e.g. small architecture/design studios,
--   independent mortgage/finance brokers, or a NZ Law Society pass restricted to firms whose own site
--   can be independently confirmed before relying on the register); push Clinic/Other again (still well
--   under its 15% cap) with the same strict standout bar; ease off Education and Hospitality unless a
--   standout surfaces.

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Parnell Gallery', 'Clinic/Other - boutique art gallery / showroom (standout)', 'https://parnellgallery.co.nz', 'approx 4-6', '263 Parnell Rd, Parnell, Auckland 1052', 'Sally Souness / Anna Souness', 'Director & Joint Owner', 'art@parnellgallery.co.nz', '09 377 3133', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Clinic/Other (standout showroom). Independent, single-site heritage-building art gallery in the heart of Parnell''s gallery strip, established 1976, not a chain. Co-directors Sally Souness (founder) and Anna Souness independently re-verified on the gallery''s own About page - "her current position alongside Sally as Director and joint owner of Parnell Gallery" (https://parnellgallery.co.nz/about). Email and address independently re-verified on the gallery''s own Contact page (https://parnellgallery.co.nz/contact-us). MX ok (parnellgallery-co-nz.mail.protection.outlook.com). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Parnell Gallery'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('art@parnellgallery.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Early Connections Childcare Centre', 'Education - early childhood / childcare centre', 'https://earlyconnections.co.nz', NULL, '66 Seventh View Avenue, Beachlands, Auckland', NULL, NULL, 'admin@earlyconnections.co.nz', '09 536 6099', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Education. Independent, single-site, family-owned ECE centre (roll ~64). Own site''s Our Story page independently re-verified: "Under new ownership in 2021", "a family owned and run centre", "jointly owned and managed by three sisters" - no surnames published anywhere on-site, so capped at B rather than taking a name from an uncorroborated third-party press article. Email independently re-decoded from the centre''s own Cloudflare-protected Contact Us page (not guessed) - confirmed admin@earlyconnections.co.nz. MX ok (Cloudflare-routed). Renewal hint: recent change of ownership (2021) may mean an existing cleaning contract is newer/renegotiable.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Early Connections Childcare Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@earlyconnections.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Greenlane Manor Motel', 'Hospitality - boutique motel', 'https://www.greenlanemanor.co.nz', NULL, '353 Great South Road, Ellerslie, Auckland 1051', NULL, NULL, 'info@greenlanemanor.co.nz', '0800 766 648', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Hospitality. Independent, single-site boutique motel (20+ units). Own site independently re-verified: "Proudly New Zealand owned & operated by passionate motelier''s" (https://www.greenlanemanor.co.nz/contact) - confirms independent, non-chain status, but no named owner/manager appears anywhere on-site, so capped at B. Email independently re-verified on the same page. MX ok (self-hosted mail.greenlanemanor.co.nz). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Greenlane Manor Motel'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@greenlanemanor.co.nz'));

-- Batch 11 (21:05 NZT firing, continuing - A-grade only, see summary above)

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kripa Financial Solutions', 'Mortgage & insurance advisory', 'https://www.kripa.co.nz', 'approx 9', '7 Culdaff Place, Mount Roskill, Auckland 1041', 'Simi Sethu', 'Principal Financial Adviser & Founder', 'simi@kripa.co.nz', '022 523 2303', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent mortgage/insurance advisory firm (9 named staff on own site), single Auckland premises, not part of a network brand. Founder Simi Sethu independently re-verified on the firm''s own About Us page - "Principal Financial Adviser & Founder" title directly under her name (https://www.kripa.co.nz/about-us). Email independently re-verified as a link on the same page. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kripa Financial Solutions'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('simi@kripa.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Sumich Chaplin Architects', 'Architecture practice', 'https://www.sumichchaplin.com', 'approx 15-25 (medium practice per NZIA)', '6 Roxburgh Street, Newmarket, Auckland 1023', 'Lawrence Sumich / Matt Chaplin / Sam Baxter', 'Directors', 'enquiries@sumichchaplin.com', NULL, 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent architecture practice (45+ years, residential/commercial/interiors/hotel work), single Auckland site. Directors Lawrence Sumich, Matt Chaplin and Sam Baxter independently re-verified on the firm''s own homepage - "Directors:" heading followed by all three names (https://www.sumichchaplin.com). Email independently re-verified on the same page. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Sumich Chaplin Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('enquiries@sumichchaplin.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Cuesko Limited', 'Quantity surveying & construction cost consultancy', 'https://cuesko.co.nz', 'approx 20+ (NZ-wide, Auckland branch office)', 'B:Hive Building, Smales Farm, 74 Taharoto Road, Takapuna, Auckland 0622', 'Tristram van der Meijden', 'Director', 'tristram.vandermeijden@cuesko.co.nz', '09 477 4880', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent quantity surveying & construction cost consultancy, Auckland branch office, surfaced via an engineering/QS niche search rather than a Takapuna suburb sweep. Director Tristram van der Meijden independently re-verified with role and individual email together on the firm''s own People page (https://cuesko.co.nz/people). MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Cuesko Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('tristram.vandermeijden@cuesko.co.nz'));

-- Batch 12 (21:05 NZT firing, continuing - A-grade only, see summary above)

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Auckland English Academy', 'Education - English language school (international students)', 'https://www.english.co.nz', 'approx 20-30', '10-14 Lorne Street, Auckland CBD, Auckland 1010', 'James Fleming', 'Director of Studies - Language Division', 'info@icl.ac.nz', '09 368 4343', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Education. Independent CBD English language school for international students (part of ICL Education Group - single Auckland site under this brand, not a 3+ site chain). Director of Studies James Fleming (and a second Director of Studies, Leah Winsley) independently re-verified with title on the school''s own Our Staff page (https://www.english.co.nz/about/our-staff). Email independently re-verified in the site footer. MX ok (Microsoft 365, icl.ac.nz). No renewal hint found. Real classroom/common-area premises needing regular high-frequency cleaning.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Auckland English Academy'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@icl.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Crown Institute of Studies', 'Education - NZQA-registered PTE (travel/tourism, hospitality, business, health & wellbeing)', 'https://www.crown.ac.nz', 'approx 20-40', '80 Anzac Avenue, Auckland CBD, Auckland 1010 (also a Parnell campus)', 'Dr Josephine Do', 'Managing Director', 'info@crown.ac.nz', '09 357 3161', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Education. NZQA-registered private training establishment, 2 Auckland campuses under one ownership (CBD + Parnell, not a chain). Managing Director Dr Josephine Do independently re-verified with title on the PTE''s own site (https://crown.ac.nz/managing-directors-welcome/). Email and both addresses independently re-verified on the Contact Us page. MX ok (Microsoft 365). CAUTION for human reviewer: a historical TEC compliance investigation report exists online for this PTE - still trading from both addresses per its own current site, but worth a quick check before outreach. No cleaning-contract renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Crown Institute of Studies'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@crown.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Three Poodles Dog Grooming', 'Clinic/Other - pet grooming salon (standout)', 'https://www.threepoodles.co.nz', 'approx 4', 'Shop 2, 59 Juliet Avenue, Howick, Auckland 2014', 'Bridget Jones', 'Owner', 'info@threepoodles.co.nz', '09 537 2244', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Clinic/Other (standout - new niche, pet grooming). Independent, single-site standalone shopfront grooming salon in Howick. Owner Bridget Jones independently re-verified on the salon''s own About page - "Bridget Jones - Owner" (https://www.threepoodles.co.nz/about). Email independently re-verified on the salon''s own Contact page. MX ok (mta.hosts.net.nz). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Three Poodles Dog Grooming'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@threepoodles.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Republic Home', 'Clinic/Other - boutique homewares/furniture showroom', 'https://republichome.com', NULL, '1 Shipwright Lane, Parnell, Auckland 1010', 'David Peez', 'Owner', 'info@republichome.com', '09 361 1137', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Clinic/Other (standout showroom). Independent flagship homewares/furniture showroom - own site''s About page states "today, all roads lead to our flagship showroom in Parnell", confirming a single current site (prior Ponsonby/Newmarket locations have been consolidated). Owner David Peez independently re-verified on the business''s own "Meet the Owner" page (https://republichome.com/pages/meet-the-owner) - "David acquired Republic Home in 2011". Email and address independently re-verified on the Contact page. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Republic Home'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@republichome.com'));

-- Batch 13 (21:05 NZT firing, continuing - see summary above)

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Niche Recruitment', 'Recruitment & executive search (legal, professional services)', 'https://www.nicherecruitment.co.nz', 'approx 9-18', 'Level 9, 53 Fort Street, Auckland 1010', 'Carl Church', 'Managing Director (Kaiwhakahaere Matua)', 'carl.church@nicherecruitment.co.nz', '09 377 2248', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent boutique legal/professional-services recruitment firm, single CBD office. Managing Director Carl Church (and co-owner/Director Moana Jane Kara Temel) independently re-verified with role and individual email on the firm''s own About Us page (https://www.nicherecruitment.co.nz/about-us). MX ok. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Niche Recruitment'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('carl.church@nicherecruitment.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Boyd PR', 'PR / communications agency', 'https://www.boydpr.co.nz', 'approx 9', '2/85 Fort Street, Auckland CBD, Auckland 1010', 'John Boyd', 'Founder / CEO', 'info@boydpr.co.nz', NULL, 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent boutique PR/communications agency, single CBD office, not a network chain. Founder/CEO John Boyd independently re-verified on the agency''s own About page (https://www.boydpr.co.nz/about). Email and address independently re-verified on the agency''s own homepage. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Boyd PR'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@boydpr.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Michael Holmes Premium Eyewear', 'Clinic/Other - boutique eyewear showroom & optometry (standout)', 'https://www.premiumeyewear.co.nz', 'approx 8-9', '25 Teed Street, Newmarket, Auckland 1023', 'Michael Holmes', 'Owner', 'reception@premiumeyewear.co.nz', '09 523 0343', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Clinic/Other (standout - eyewear showroom + clinical optometry rooms, new subtype this campaign). Independent, single-site boutique eyewear retail + optometry clinic. Owner Michael Holmes independently re-verified on the business''s own Optometry Team page - "our owner and head of the clinical team, Michael Holmes" (https://www.premiumeyewear.co.nz/optometry-team). Email independently re-verified on the homepage. MX ok (Microsoft 365). No renewal hint found. NOTE: Clinic/Other is now at its ~15% target cap - hold off adding more unless truly exceptional.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Michael Holmes Premium Eyewear'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reception@premiumeyewear.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'La Pelle Skin Clinic', 'Clinic/Other - boutique skin/cosmetic-medicine clinic (standout)', 'https://www.lapelle.nz', 'approx 3-5', '582 Karangahape Road, Auckland (within Ponsonby Doctors)', 'Dr Rachel Lee', 'Founder', 'info@lapelle.co.nz', '09 280 2923', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Clinic/Other (standout - skin/cosmetic-medicine clinic, new subtype this campaign). Independent, single-site boutique skin clinic (skin checks, mole removal, injectables) operating within the Ponsonby Doctors building. Founder Dr Rachel Lee independently re-verified on the clinic''s own homepage - "Dr. Rachel Lee Founder, La Pelle" (https://www.lapelle.nz). Email independently re-verified on the same page. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('La Pelle Skin Clinic'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@lapelle.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Southern Spit Roast & BBQ Catering', 'Hospitality - independent event/corporate catering (own commercial kitchen)', 'https://southernspitroast.co.nz', NULL, '14 Westbrook Avenue, Takanini, Auckland 2105', 'Graham Corse-Scott', 'Founder', 'graham@ssbbq.co.nz', '09 268 9990', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Hospitality (new niche - independent catering with its own commercial kitchen, not venue-based). Family-run spit roast/BBQ catering business, own A-grade-certified kitchen premises, founded 1998, caters 50+ events/week. Founder Graham Corse-Scott independently re-verified on the business''s own About page - "Graham Corse-Scott - Founder... The man who started it all" (https://southernspitroast.co.nz/about). Email independently re-verified as the mailto link behind the published "Email" contact on the Contact page (https://southernspitroast.co.nz/contact). MX ok (Spark Business Mail). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Southern Spit Roast & BBQ Catering'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('graham@ssbbq.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Gatting''s Events & Catering', 'Hospitality - independent event catering (own premises)', 'https://gattings.co.nz', NULL, '52 Simkin Avenue, St Johns, Auckland 1072', 'Sally Gatting', NULL, 'info@gattings.co.nz', NULL, 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Hospitality. Independent event caterer (20+ years trading), own premises, not venue-based. Sally Gatting is named on the business''s own About page but with no role/title stated next to her name (surname matches the company name, strongly implying ownership, but this isn''t confirmed on-site), so capped at B. Email independently re-verified on the Contact page. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Gatting''s Events & Catering'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@gattings.co.nz'));

-- Batch 14 (21:05 NZT firing, continuing - A-grade only, see summary above)

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Dave Clark Design Associates', 'Graphic design / branding agency', 'https://www.daveclarkdesign.com', 'approx 15-30 (Auckland studio; 70+ across the wider group)', 'Level 1, Hayman Kronfeld Building, 15 Galway Street, Auckland CBD 1010', 'Katie Tat', 'General Manager, New Zealand', 'auckland@daveclark.co.nz', '09 300 1610', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Established (25+ year) design/branding agency, single Auckland studio (part of a wider group with Australian/Singapore/Wellington studios under the same brand - not a 3+ Auckland-site chain). General Manager NZ Katie Tat independently re-verified with role on the agency''s own About page (https://www.daveclarkdesign.com/about), alongside Managing Director/Partner Andy Brown and founder Dave Clark. Email and address independently re-verified on the Contact page. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Dave Clark Design Associates'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('auckland@daveclark.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Marx Design', 'Graphic design / branding studio', 'https://www.marxdesign.co.nz', 'approx 13', '92B Hinemoa Street, Birkenhead, Auckland 0626', 'Ryan Marx', 'Owner, Executive Creative Director & Managing Director', 'enquire@marxdesign.co.nz', NULL, 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent design/branding studio (established 2012), single Birkenhead site. Owner Ryan Marx independently re-verified on the studio''s own Studio page - "Ryan Marx / Executive Creative Director & Managing Director" and "As our owner, design leader and creative director..." (https://www.marxdesign.co.nz/studio). Email and address independently re-verified on the Contact page. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Marx Design'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('enquire@marxdesign.co.nz'));

-- Batch 15 (21:05 NZT firing, continuing - see summary above)

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Bentley & Co Limited', 'Resource management & planning consultancy', 'https://www.bentley.co.nz', 'approx 8-10', 'Citigroup Centre, Level 12, 23 Customs Street East, Auckland CBD 1010', 'Craig McGarr', 'Director', 'cmcgarr@bentley.co.nz', '09 309 5367', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent resource management/planning consultancy (RMA consenting, Māori planning), founded 1981, single CBD office. Director Craig McGarr (and 2 other named directors) independently re-verified with role and personal email together on the firm''s own Our People page (https://www.bentley.co.nz/our-people). MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Bentley & Co Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('cmcgarr@bentley.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Superstart Childcare', 'Education - early childhood / childcare centre', 'http://www.superstart.co.nz', NULL, '88 Lady Ruby Drive, East Tamaki, Auckland (also a Panmure branch)', NULL, NULL, 'info@superstart.co.nz', '09 274 9226', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Education. Privately owned, 2-site ECE operator (East Tamaki + Panmure, under the chain threshold). No owner/director/manager named anywhere on the centre''s own site, so capped at B. Email independently re-verified on the site''s own homepage contact block. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Superstart Childcare'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@superstart.co.nz'));

-- Batch 16 (21:05 NZT firing, continuing - see summary above)

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Campbell Tyson Chartered Accountants', 'Chartered accountancy', 'https://ct.co.nz', 'approx 20-40', 'Level 2, 1 Wesley Street, Pukekohe 2120', 'Mathew Robertson', 'Managing Director', 'help@ct.co.nz', '09 238 9219', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Independent chartered accountancy firm (100+ years trading, self-described oldest/largest in the Franklin District), single Pukekohe office. Managing Director Mathew Robertson (plus 3 other named Directors and a Principal) independently re-verified with role on the firm''s own About page (https://ct.co.nz/about). Email and address independently re-verified on the homepage. MX ok (Microsoft 365). Surfaced via a niche-first Auckland-wide accountancy search, not a Pukekohe suburb re-sweep. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Campbell Tyson Chartered Accountants'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('help@ct.co.nz'));

-- Batch 17 (23:05 NZT firing, resuming this file - see summary above)

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Auckland Drum Studio', 'Education - drum tuition school (dedicated multi-room studio)', 'https://aucklanddrumstudio.co.nz', 'approx 4 tutors', 'Lower GF, 111 Newton Road, Eden Terrace, Auckland 1010', 'Callum Goldie', 'Principal Tutor and Director', 'hello@aucklanddrumstudio.co.nz', NULL, 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Education (new niche - dedicated music/drum studio). Independent single-site drum tuition school with "multiple dedicated and fully equipped drum rooms" per the studio''s own site - real premises needing regular cleaning. Principal Tutor and Director Callum Goldie independently re-verified on the studio''s own About page (https://aucklanddrumstudio.co.nz/about). Email and address confirmed on the same page. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Auckland Drum Studio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@aucklanddrumstudio.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ansari Consulting & Project Management Ltd', 'Structural engineering / building-code-compliance consultancy (PS1/PS2/PS4 certifying engineers)', 'https://ansariconsulting.co.nz', NULL, '301 Hillsborough Road, Hillsborough, Auckland 1042', 'Idris Ansari', 'Managing Director and Principal Structural Engineer (CPEng)', 'info@ansariconsulting.co.nz', NULL, 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices (new niche - structural engineering / building-code-compliance consultancy). Independent single-site structural engineering practice (project history includes Auckland Airport, North Shore Hospital, Sylvia Park). Managing Director Idris Ansari independently re-verified with full title on the firm''s own About Us page (https://ansariconsulting.co.nz/about-us/). Email and address confirmed on the same page - note the firm''s own site spells the street/suburb "Hillsbourough" (typo), corrected here to the standard spelling. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ansari Consulting & Project Management Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@ansariconsulting.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Cedar Tree Building Consultants Ltd', 'Chartered building surveying / building-code-compliance consultancy', 'https://www.cedartreeconsultants.com', NULL, 'Level 18, QBE Building, 125 Queen Street, Auckland CBD 1010', 'Scott Marshall / David Robinson / Neil Rhodes / James Douglas', 'Director', 'directors@cedartreeconsultants.com', '+64 22 010 7478', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices (new niche - chartered building surveying / BCA consultancy). Independent single-site CBD practice ("75 years combined experience" per own site). All 4 Directors named with the title "Director" together on the firm''s own Directors page (https://www.cedartreeconsultants.com/directors), independently re-verified by this session. Email and Scott Marshall''s personal mobile confirmed on the firm''s own Contact page. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Cedar Tree Building Consultants Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('directors@cedartreeconsultants.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'ASJ Property Consultancy Ltd', 'Chartered building surveying / building-code-compliance & passive fire consultancy', 'https://www.asj.co.nz', 'approx 38 (company-wide; Auckland + Hamilton + Wellington)', 'Level 15, 7 Byron Avenue, Takapuna, Auckland 0740', 'Jake Woolgar', 'Director, Chartered & Registered Building Surveyor', 'admin@asj.co.nz', '09 320 3825', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices (new niche - building surveying / passive fire consultancy). Independent (only 1 Auckland site; other offices Hamilton/Wellington, not a chain). 3 Directors (Jake Woolgar, Andrew Sweeney, Brent Bell) independently re-verified with title together on the firm''s own Team page (https://www.asj.co.nz/team). Email was Cloudflare-hex-obfuscated on the firm''s own Contact page - independently byte-decoded by this session (3 separate obfuscated strings on the page, all decoding to the same address) rather than trusted on a fork''s partial decode - confirmed admin@asj.co.nz. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('ASJ Property Consultancy Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@asj.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Galbraith''s Alehouse', 'Hospitality - independent English-style pub with on-site brewery', 'https://www.alehouse.co.nz', NULL, '2 Mount Eden Road, Grafton, Auckland', 'Keith Galbraith', 'Founder', 'bookings@alehouse.co.nz', '09 379 3557', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Hospitality (new niche - independent brewpub, standalone not restaurant-first). Independent, single-site pub/brewery (opened 1995 in the former Grafton library building), not part of any hospitality group. Founder Keith Galbraith independently re-verified with title on the pub''s own Contact page (https://www.alehouse.co.nz/contact) - third-party press (NZ Herald) corroborates 30 years as owner. Email confirmed on the same page. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Galbraith''s Alehouse'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('bookings@alehouse.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Stonyridge Vineyard', 'Hospitality - boutique winery with on-site restaurant and function/event venue', 'https://www.stonyridge.com', NULL, '80 Onetangi Road, Waiheke Island, Auckland', 'Stephen White', 'Owner', 'events@stonyridge.com', '+64 9 372 8822', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Hospitality (function/event venue). Independent, single-site boutique Bordeaux-style winery (founded 1982) with its own restaurant and a dedicated "Host a Function" offering - distinct business/address from the already-seeded Tantalus Estate nearby on the same road. Owner Stephen White independently re-verified on the winery''s own History page - "the ongoing dream of owner Stephen White" (https://www.stonyridge.com/pages/history-of-stonyridge). Email independently re-verified in the raw HTML source of the winery''s own Contact page. MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Stonyridge Vineyard'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('events@stonyridge.com'));

-- Batch 18 (23:05 NZT firing, continuing - see summary above)

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'RPC Land Surveyors', 'Land / cadastral surveying (boundary, subdivision, engineering surveys)', 'https://rpc.co.nz', NULL, 'Unit 4, 12 Laidlaw Way, East Tamaki, Auckland 2019', 'Hilton Watson / Blair Jackson / Paul Harvey / Paul Ellison', 'Director', 'auckland@rpc.co.nz', '09 273 7505', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices (new niche - general land/cadastral surveying, distinct from the QS/BCA surveyors already seeded). Independent surveying/planning/engineering firm (Auckland, Cambridge, Mt Maunganui offices - 1 Auckland site, not a chain), established 50+ years. 4 Directors independently re-verified with role title together on the firm''s own About Us page via curl fallback after WebFetch hit a Cloudflare verification wall (https://rpc.co.nz/about-us). Auckland email and address independently re-verified on the firm''s own Contact page (https://rpc.co.nz/contact-us). MX ok (Sophos Email Security). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('RPC Land Surveyors'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('auckland@rpc.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'MSC Consulting Group Ltd', 'Civil & structural engineering consultancy (site/land development civil engineering)', 'https://msc.co.nz', NULL, '12-14 Como Street, Takapuna, Auckland 0740', 'Geoff Chilcott', 'Director', 'geoff.c@msc.co.nz', '09 486 2210', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices (new niche - civil engineering, distinct from the structural/QS firms already seeded). Independent single-site Takapuna consultancy. Director Geoff Chilcott independently re-verified with role, email and the firm''s address on the firm''s own Team page (https://msc.co.nz/team/geoff-chilcott-brdirector/) and Contact page (https://msc.co.nz/contact/). MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('MSC Consulting Group Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('geoff.c@msc.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Geoconsult (NZ) Ltd', 'Geotechnical engineering & engineering geology consultancy', 'https://www.geoconsult.co.nz', 'approx 15+ (Auckland + Christchurch offices)', '5/11 Orbit Drive, Rosedale, Auckland 0632', 'Marco Holtrigter', 'Principal', 'info@geoconsult.co.nz', '09 836 5311', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices (new niche - geotechnical engineering, distinct from structural/QS already seeded). Independently owned (established 2009), only 2 NZ offices (Auckland + Christchurch), not a chain. Principal Marco Holtrigter independently re-verified with role on the firm''s own Team page (https://www.geoconsult.co.nz/team/marco-holtrigter/); the Auckland (Rosedale) email and address were independently confirmed on the firm''s own Contact page (https://www.geoconsult.co.nz/contact-us/), a different page than the bio page which doesn''t show the email itself. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Geoconsult (NZ) Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@geoconsult.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'MortgageHQ (MHQ)', 'Mortgage broking / financial advice', 'https://www.mhq.co.nz', 'approx 5+ named leadership/advisers', 'Geneva House, Level 2, 3 Te Kehu Way, Mount Wellington, Auckland 1060', 'Simon McDonald', 'Managing Director & Financial Adviser', 'servicing@mhq.co.nz', '0800 733 462', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices (mortgage/finance broker, widening the net beyond the single firm already seeded). Independent single-site Auckland firm. Managing Director Simon McDonald independently re-verified with role and address on the firm''s own About page (https://www.mhq.co.nz/about). Email was Cloudflare-hex-obfuscated on the firm''s own Contact page - independently byte-decoded by this session (XOR first-byte-as-key method) rather than trusted on the fork''s decode - confirmed servicing@mhq.co.nz. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('MortgageHQ (MHQ)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('servicing@mhq.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Mortgage Centre (Auckland)', 'Mortgage broking / financial advice', 'https://www.themortgagecentre.co.nz', 'approx 6 (Auckland branch)', '137 Oteha Valley Road, Fairview Heights, Albany, Auckland 0632', 'Kevin Liu', 'Director and Principal Adviser, Auckland Region', 'kevin@themortgagecentre.co.nz', '021 588 518', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices (mortgage/finance broker). Brand also has Rotorua/Hamilton/Waikato/Bay of Plenty teams, but independently re-verified as only ONE physical Auckland office (Albany) - clears the "3+ Auckland sites" chain rule even though it''s a multi-region brand. Director Kevin Liu (co-director Baffin Wong also named the same way) independently re-verified with role, email and address together on the firm''s own Meet the Team page (https://www.themortgagecentre.co.nz/meet-the-team). MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Mortgage Centre (Auckland)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kevin@themortgagecentre.co.nz'));

-- Batch 19 (23:05 NZT firing, continuing - see summary above)

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Mairangi Arts Centre', 'Education - community visual/performing arts centre (charitable trust, dedicated studios & galleries)', 'https://mairangiarts.co.nz', 'small team (GM + 3 named admin/office staff + board)', '20 Hastings Road, Mairangi Bay, Auckland 0630', 'Clint Taniguchi', 'General Manager', 'manager@mairangiarts.co.nz', NULL, 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Education (new niche - dedicated community arts-centre studios/galleries). Long-established arts centre with "three galleries... four art studios, including a Clay Studio" per its own site, 8-week class terms run on-site - a real, dedicated teaching/exhibition premises, not a shared or ambiguous address. General Manager Clint Taniguchi independently re-verified with role and personal email on the centre''s own Management/Board page (https://mairangiarts.co.nz/about-us/management-staff-board-members/). MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Mairangi Arts Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('manager@mairangiarts.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Apollo Clay and Art', 'Education - pottery/ceramics studio (dedicated fitted-out premises)', 'https://www.apolloclayandart.co.nz', 'small (founder + at least 1 tutor)', 'Unit 7/35 Apollo Drive, Rosedale, Auckland 0632', 'Joanne Fairley', 'Founder and Tutor', 'info@apolloclayandart.co.nz', '021 128 9022', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Education (new niche - pottery/ceramics studio). Independent single-site studio - own site confirms the business moved into this Apollo Drive unit in 2024 and "fitted out the studio" for pottery classes/workshops, a genuine dedicated teaching premises (specifically checked given this campaign''s earlier same-night drop of an ambiguous-address music-school candidate). Founder Joanne Fairley independently re-verified with role on the studio''s own About page (https://www.apolloclayandart.co.nz/about). Email confirmed on the same site. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Apollo Clay and Art'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@apolloclayandart.co.nz'));

-- Batch 20 (23:05 NZT firing, continuing - see summary above)

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hana', 'Clinic/Other - specialty wellness studio (infrared sauna, red light therapy, ice bath, massage)', 'https://hana.nz', NULL, '18 Westmoreland St West, Grey Lynn, Auckland 1021 (also a Parnell site)', 'Sara Higgins', 'Founder', 'hello@hana.nz', '09 954 0920', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Clinic/Other (standout - specialty wellness studio). Independent specialty wellness brand (2 Auckland sites, under the chain threshold) - founded by a former pharmacist, self-described as NZ''s first dedicated infrared sauna + red light therapy studio. Founder Sara Higgins independently re-verified on the business''s own About page (https://hana.nz/pages/about). Email and both addresses confirmed on the Contact page (https://hana.nz/pages/contact). MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hana'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@hana.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'K.S. Thompson Picture Framers', 'Clinic/Other - custom & conservation picture framing', 'https://ksthompson.co.nz', 'small (owner-operated, long-tenured staff)', '156 Great South Road, Epsom, Auckland', 'Bill Hart / Christine Hart', 'Owners', 'info@ksthompson.co.nz', '09 520 0578', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Clinic/Other (standout - established 1928, single-site boutique showroom/workshop). Independent, long-established (97 years) framing business. Own site independently re-verified via curl fallback after WebFetch hit a Cloudflare challenge: "Established in 1928, K.S. Thompson Picture Framers is owned and operated by Bill & Christine Hart who have been involved with the company since 1972" (https://ksthompson.co.nz/about/). Email independently re-confirmed via curl on the Contact page; address independently re-confirmed via WebFetch (the curl text-strip missed it inside a map widget). MX ok (self-hosted mail.ksthompson.co.nz). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('K.S. Thompson Picture Framers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@ksthompson.co.nz'));

-- Batch 21 (00:05 NZT firing - parallel fork, Offices via untried-angle suburbs: boutique IT/MSP and
--   architecture firms in East Tamaki/Mt Eden/Kingsland, deliberately steering clear of recruitment/
--   insurance-broker/property-management niches already well-mined tonight): 1 clean A add, Authentic
--   Digital (Kingsland digital marketing agency, GM Craig Martin) plus 2 B adds (named contact missing
--   a title, or staff size unconfirmed). Rejected on dedupe/no-named-contact/address-unconfirmed:
--   Sumich Chaplin Architects (exact duplicate, already in this file), Method Studios/method.digital
--   (no confirmed address or named contact), The Engineering Collective (wrong suburb, only
--   departmental emails), several IT/architecture directory-only hits not pursued within budget.

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Authentic Digital', 'Marketing / digital agency', 'https://authenticdigital.nz', 'approx 12-15', 'Level 2/409 New North Road, Kingsland, Auckland 1021', 'Craig Martin', 'General Manager', 'info@authenticdigital.nz', '0800 400 736', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Offices. Untried-angle suburb (Kingsland) digital marketing agency, own leased office (not co-working), ~12-person named team on /about/team page. Named decision-maker Craig Martin, General Manager, independently found on https://authenticdigital.nz/about/team. Email info@authenticdigital.nz independently re-verified on the firm''s own /contact page (https://authenticdigital.nz/contact). MX ok (Microsoft 365). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Authentic Digital'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@authenticdigital.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Premium IT', 'IT support / MSP', 'https://premiumit.co.nz', '20', 'Building 1, Unit B, 15 Accent Drive, East Tamaki, Auckland 2013', NULL, NULL, 'hello@premiumIT.co.nz', '0800 22 55 48', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Offices. Untried-angle suburb (East Tamaki) boutique MSP with its own office, described on own /about page as "this 20-strong team." No named decision-maker found on homepage, /about or /contact (https://premiumit.co.nz/about, https://premiumit.co.nz/contact) - capped at B per rule 5 despite email being on the firm''s own site. Email independently re-verified on https://premiumit.co.nz/contact. MX ok. No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Premium IT'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@premiumIT.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'WDA Studio', 'Architecture', 'https://www.wdastudio.co.nz', NULL, '4 Kawaka Street, Mt Eden, Auckland 1024', 'Xinwei Gu / Dian Zhang', 'Co-founder', 'design@wdastudio.co.nz', '09-360-9392', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Offices. Untried-angle suburb (Mt Eden) boutique architecture studio with own office (not land surveyor/geotech). Co-founders Xinwei Gu and Dian Zhang named on own /about page (https://www.wdastudio.co.nz/about) but no formal "owner/director" title and staff headcount could not be confirmed within time budget (ArchiPro shows 10 projects since 2019, likely a small team) - capped at B pending staff-size confirmation. Address and email independently re-verified on https://www.wdastudio.co.nz/contact. MX ok (Zoho Mail). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('WDA Studio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('design@wdastudio.co.nz'));

-- Batch 21b (00:05 NZT firing - 2nd parallel fork, Education via trade-training centres + independent
--   South/West Auckland ECE): 1 A add (North Shore Aero Club - flight training, CEO John Punshon) plus
--   1 B add (First Training Ltd - first-aid/workplace PTE, named contact with no stated role). Most
--   other candidates were dry: several Henderson/South Auckland ECE centres are independently owned
--   per ERO but have no discoverable own-site email at all (directory/ERO-only), a few trade-training
--   providers (Celtine Beauty Academy, Auckland Aero Club, National Forklift Training) had
--   Cloudflare-blocked or JS-rendered sites with no recoverable email, and one (The Vines ELC
--   Henderson) was skipped on chain-risk grounds (ERO cross-lists the same address under "Active
--   Explorers Henderson").

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'North Shore Aero Club', 'Flight training school / aero club (Part 141 pilot training)', 'https://nsac.co.nz', '10-30', '300 Postman Road, Albany, Auckland 0794', 'John Punshon', 'CEO', 'info@nsac.co.nz', '09 426 4273', 'sunday-burst-2026-12-20', 'A', 'new', '[Sunday burst 2026-12-20] Category: Education (trade/flight training). Independent, single-site aero club and Part 141 flight school (also operates Auckland International Pilot Academy under the same CEO) at its own Albany/Dairy Flat premises - not a chain. John Punshon named as CEO of NSAC, North Shore Airport and Auckland International Pilot Academy on nsac.co.nz/staff. Email info@nsac.co.nz decoded from Cloudflare email-protection markup on nsac.co.nz/contact - published on the club''s own domain. MX ok (nsac-co-nz.mail.protection.outlook.com). No specific cleaning-renewal hint found; premises includes clubrooms, hangars and a training academy.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('North Shore Aero Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@nsac.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'First Training Ltd', 'NZQA-registered first aid / workplace training provider (PTE)', 'https://www.first-training.co.nz', '5-20', 'Unit 5/22 Moselle Avenue, Henderson, Auckland 0610', NULL, NULL, 'team@first-training.co.nz', '0800 178 243', 'sunday-burst-2026-12-20', 'B', 'new', '[Sunday burst 2026-12-20] Category: Education (trade training - first aid / workplace training PTE, NZQA-registered since 2006, single head office at Henderson, not a chain). Email team@first-training.co.nz published on the company''s own site at first-training.co.nz/contact. Page also names an Auckland contact "Kirsten Benton" but without a stated title/role, so capped at B rather than A. MX ok (Google Workspace). No renewal hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('First Training Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('team@first-training.co.nz'));
