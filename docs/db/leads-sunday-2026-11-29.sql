-- Sano Sunday lead burst 2026-11-29 - review, then run in the Supabase SQL editor
-- Each insert skips existing companies/emails.
--
-- SUMMARY (running totals, updated after each batch)
-- Total: 151 | A: 124 | B: 27
-- Category mix vs target (Offices ~40%, Education ~25%, Hospitality ~20%, Clinic/Other cap ~15%):
--   Offices: 59 (39%) | Education: 35 (23%) | Hospitality: 35 (23%) | Clinic/Other: 22 (15%)
-- Batch 83 (00:19 NZT Monday, coordinator, 00:05 NZT firing, FINAL batch this firing - stopping all
--   further research now ahead of the 00:55 NZT wrap-up deadline to finish integrity checks and the
--   PR): added 1 B-grade Offices - Ease Insurance Brokers (Ease New Zealand Ltd), St Johns, small
--   independent insurance brokerage, own-site email, MX ok, but no named contact confirmed on the
--   own site (a 2019 third-party magazine profile names a principal, too stale/unconfirmed to use
--   for A-grade). Two other candidates from this round's parallel forks were researched and
--   DELIBERATELY NOT added as duplicates already in this file: Return (165 Ponsonby Road restaurant,
--   chef/co-owner Matt Lambert) is already present at line ~975 under the same company name and
--   email; James Donovan Law/Lawyers (Howick) is already present as an A-grade entry under the same
--   company. B-grade now 27 of 151 (18%), still under the ~20% cap. Research this firing is largely
--   exhausted - the last 3 rounds of parallel forks returned mostly duplicates of entries already in
--   this file or dead ends (unreachable sites, chain/franchise exclusions, stale third-party-only
--   contacts), a strong signal this file has been thoroughly mined across its ~15 sub-firings since
--   2026-11-22's prior Sunday run. Mix remains close to ideal across every category: Offices 39%
--   (vs 40% target), Education/Hospitality both 23% (vs 25%/20% targets respectively, i.e. Education
--   still slightly under and Hospitality slightly over - net fine), Clinic/Other exactly at its 15%
--   cap. Recommend any future Sunday-burst session start with genuinely new niches/suburbs not yet
--   logged in this file's batch history, rather than repeating the extensively-covered ground.
-- Batch 82 (00:14 NZT Monday, coordinator, 00:05 NZT firing, from two more parallel report-only
--   forks targeting Education specifically, the furthest-under-target category): added 2 A-grade
--   Education (Auckland Drum School, Grey Lynn - named Director Ryan Carroll on own Contact page,
--   own-site email, MX ok; Modern Music Learning, Takapuna - named Founder/Owner-Director Peter
--   Hickman on own About page, own-site email, MX ok) and 2 B-grade Education (Glendowie Montessori
--   Preschool and Luna Montessori Preschool - both independent single-site Montessori preschools,
--   own-site emails, MX ok, but no named owner confirmed on either own site, so capped at B). A
--   third A-grade candidate, Auckland Academy of Dance (New Lynn dance studio), was DELIBERATELY NOT
--   added - it duplicates an existing B-grade entry at docs/db/leads-sunday-2026-10-11.sql line 339
--   (same company name, same email office@aucklandacademyofdance.co.nz). Dropped as low-yield this
--   batch: driving schools (mostly solo instructors with no real premises), NZQA business/IT PTEs
--   (no named contact found in time), other dance studios, Bear Park ECE (an 11-site chain, excluded),
--   and standard tutoring-franchise suburbs. Mix is now close to ideal across every category -
--   Offices/Education/Hospitality all sit at 39/23/23%, Clinic/Other at its 15% cap. B-grade is 26 of
--   150 (17%), still under the ~20% cap. This firing is now wrapping up ahead of the 00:55 NZT
--   deadline; next firing should keep prioritising Education and watch Hospitality/Offices for any
--   further drift from target.
-- Batch 81 (00:11 NZT Monday, coordinator, 00:05 NZT firing, from three parallel report-only forks
--   targeting Offices [under target at 38%] and Education [under target at 22%]): added 2 A-grade
--   Offices and 1 B-grade Offices. Elan Insurance (R. & B. Pykett Ltd, Newmarket insurance broker,
--   family-run since 1992, named Founder & Adviser Richard Pykett on own site's team page, own-site
--   email, MX ok) and First Hand Property Management Ltd (Mt Eden, independent residential property
--   manager, not a Ray White/Harcourts/Bayleys/Barfoot & Thompson franchise arm, named Co-founder
--   Valeria Burrows on own About page cross-referenced against a OneRoof listing, own-site email, MX
--   ok) were added as A-grade. Veron Building Consultants Ltd (Rosedale quantity surveyor/building
--   consultancy, own-site email but no named contact confirmed on own site - a RICS directory names
--   directors but that's third-party, so capped at B) was added. A third candidate, Viranda (Takapuna
--   commercial property investor/manager), was DELIBERATELY NOT added - it duplicates "Viranda
--   Holdings Ltd" already seeded at docs/db/2026-08-02-sales-leads-seed-7.sql line 454 (same
--   website/address/phone, previously captured as C-grade with no contact); adding it under a
--   different company-name string would have created a duplicate row the not-exists guard couldn't
--   catch. A fourth candidate, Servilles Academy of Hairdressing (NZQA hairdressing PTE, named
--   contact Lauren Clark, own-site email, MX ok), was also DELIBERATELY NOT added - this file's own
--   batch history (see "Hairdressing/beauty PTEs remain chain-dominated" and "Servilles - 5 Auckland
--   salons" notes earlier in this file) already flags the Servilles brand as a 5-site Auckland chain,
--   so emailing the Academy risks the same head-office-spam problem the chain rule exists to prevent,
--   even though the Academy itself is a single teaching site. Other Education candidates surfaced
--   this batch (English Teaching College, Aspiring Language Institute, Happy Hearts Riverhead ELC,
--   Coast Kindy) were all unverified/no named contact and skipped per quality-over-volume rather than
--   padding the B section. Offices is now essentially at its 40% target; Education remains the most
--   under-target category (21%) and is the priority for any further research this firing, time
--   permitting ahead of the 00:55 NZT wrap-up deadline.
-- Batch 80 (00:00 NZT Monday, coordinator, from a report-only fork mining the productive CrossFit
--   niche further): added 2 more A-grade Clinic/Other CrossFit affiliate boxes - CrossFit
--   Birkenhead (named Owner + Head Coach Paul Davies, opened 2009) and CrossFit Daedalus (named
--   Coach Marc Gordon, ownership role per CrossFit.com's official directory rather than the own
--   site itself - worth a quick recheck). Both single-site, named contact + own-site email, MX ok.
--   A third candidate, CrossFit Kia Maia (B-grade, own-site email but no named contact found), was
--   DELIBERATELY NOT added - Clinic/Other has now reached its ~15% cap exactly (22/143) with these
--   two, and a weak B-grade add would push it over for no real quality gain this close to the
--   deadline. STOP adding any more Clinic/Other leads for the rest of this firing. Mix is now very
--   close to ideal across every category.
-- Batch 79 (23:59 NZT, coordinator, from a report-only fork): added 2 A-grade Hospitality - Agnes
--   (Birkenhead wine bar/bistro in a former butchery, named Owners/Operators Fran and Aaron
--   Mazza-Carson via Denizen press; note this name appeared only in an earlier batch's notes as a
--   bare "cafe" held back at B with no named contact - no actual insert existed, so this is new,
--   stronger information superseding that note, not a duplicate) and Water Boy (St Heliers coastal
--   pub, named Owners Paddy Kean and Victoria Blake, who also run a second venue - The Corner,
--   Remuera - under the 3-site chain threshold and not already in docs/db). Both email-confirmed on
--   own site, MX ok. Hospitality has now run a little over its 20% target (25%) on several strong
--   quality finds this firing - accepted per this file's established precedent of letting
--   Hospitality run over when leads are genuinely good. Mix otherwise close to ideal.
-- Batch 78 (23:57 NZT, coordinator, from a report-only fork): added 1 A-grade Hospitality (Ouzo,
--   Takapuna - brand-new independent Greek-inspired restaurant that opened 26 Nov 2026, named Owner
--   Leisha Jones via press, email on own site, MX ok. Executive chef also cooks at a separate
--   sister-brand restaurant under the same team - different brand, not a second site of Ouzo
--   itself, so not treated as a chain issue). A parallel North Shore sweep (Milford/Browns Bay/
--   Devonport) came back dry beyond this one find. Mix remains close to ideal across every category.
-- Batch 77 (23:56 NZT, coordinator, from a report-only fork - a genuinely fresh niche that worked
--   well): added 2 A-grade Clinic/Other, both independent CrossFit affiliate boxes (a niche not
--   tried earlier this run - CrossFit affiliates are almost always independently owned with named
--   owners/coaches published prominently on their own site, unlike most other fitness niches already
--   mined this run): Carbon Method CrossFit (Mt Eden, named co-Owners Mark Holyoake and Mellissa
--   Teh) and CrossFit Affinity (Beachlands/Pine Harbour Marina, named co-Owners Troy Newton and
--   Claire Newton). Both single-site, not chains, named roles + emails confirmed directly on own
--   sites, MX ok. Clinic/Other now at 14%, nearing but still under its 15% cap - this is likely the
--   last Clinic/Other addition for this firing. Mix remains close to ideal across every category.
-- Batch 76 (23:55 NZT, coordinator, FINAL batch this firing - stopping all further research now to
--   finish final integrity checks and update the PR before the 00:55 NZT wrap-up deadline): added 1
--   B-grade Offices (RAPT! / Rapt Limited, Albany - independent commercial signage/large-format
--   print business since 2004, single site, not a chain; own site publishes the email but names no
--   individual - a LinkedIn listing names owners Blair and Julie Wadman, but per campaign rules that
--   can't be used to confirm a name/email combo, so capped at B). A parallel Education sweep (beauty-
--   therapy academies, real-estate CPD training, maritime/diving training) came back fully dry - all
--   candidates were either relocated outside Auckland, multi-site charitable trusts, or had an
--   unreachable/ambiguous own site. B-grade now at 23 of 136 (17%), still under the ~20% cap. Mix
--   remains close to ideal across every category. File is being finalised for this 23:05 NZT firing.
-- Batch 75 (23:50 NZT, coordinator, final research batch this firing ahead of the 00:55 NZT wrap-up
--   deadline - from a report-only fork, no file/git access given): added 1 A-grade Hospitality
--   (Passage Rock Wines, Waiheke Island - independent boutique winery/restaurant run by named owners
--   David and Veronika Evans-Gander since 1993, no explicit "Owner" title string on own site but a
--   clear ownership description, worth a quick recheck; email confirmed on own site, MX ok). Stopping
--   all further research fan-out now to leave time for final integrity checks and the draft PR before
--   00:55 NZT. File stands at 135 leads (113 A, 22 B) for this run (started this 23:05 NZT firing at
--   100 inherited leads, added 35). Mix remains close to ideal across every category: Offices right
--   on its 40% target, Education right on its 23-25% band, Hospitality a little over its 20% target
--   on strong recent quality (24%, acceptable per prior batches' precedent), Clinic/Other comfortably
--   under its 15% cap (13%). B-grade at 22 of 135 (16%), under the ~20% cap.
-- Batch 74 (23:50 NZT, coordinator, from a report-only fork - no file/git access given to the fork
--   this round to avoid repeating the earlier race condition): added 1 A-grade Hospitality
--   (Est.1901, Ponsonby Road - independent cocktail/wine bar, new part-owner Evelin Stjepanek named
--   via Denizen press as of a March 2026 ownership change, email confirmed on own site, MX ok). A
--   parallel Education round-3 sweep (named-founder Montessori centres, chess/STEM academies) came
--   back fully dry - confirms those niches are exhausted for this run (no candidate had both a
--   named decision-maker AND an own-site email; Chess Power spans 6 NZ regions with no fixed single
--   Auckland premises, excluded on that basis too). Mix remains close to ideal across every category.
-- Batch 73 (23:50 NZT, coordinator, verified from a parallel fork's earlier research): added 1
--   A-grade Hospitality (Truth or Dare, Auckland CBD/Snickel Lane - independent cocktail bar opened
--   2025 by named Founder Theo Tjandra, 2025 Lewisham Awards Best Bartender winner; email confirmed
--   on own site though it's a free Gmail address the business itself publishes, per campaign rules).
--   MX ok, dedup-checked clean against this file and docs/db/*sales-leads*.sql.
-- CORRECTION (23:50 NZT, coordinator): the prior "Batch 72" note below claimed an added A-grade
--   Hospitality lead called "Bria" (Grey Lynn) - but no matching insert statement for "Bria" was
--   actually present in this file when checked (likely a dangling comment written without its
--   insert, from a race condition between two writers against this branch). The real insert count
--   in this file was re-verified against the header count and corrected back to 132 (matching
--   Batch 71's true total) to keep the file's documentation honest. No "Bria" lead exists in this
--   file - if that lead is genuinely good, it needs to be re-researched and properly inserted in a
--   future batch, not assumed present.
-- Batch 71: North Shore accountant and South Auckland design-studio sweep. Added 1 A-grade Offices
--   (GVW Accountancy, Grafton - independent boutique chartered accounting practice, 2 Auckland
--   offices under the chain threshold, named Director Nigel Wilde confirmed on own site). Singleton
--   Mercer (Devonport) was found but is ALREADY in the DB from the 2026-08-02 seed file - correctly
--   skipped. South Auckland graphic-design-studio sweep came back dry (candidates were either
--   home-based or had no confirmed South Auckland address). This is a good stopping point for broad
--   research tonight - mix is close to ideal across every category and 132 leads have been added to
--   this file (up from 100 at the start of this 23:05 NZT firing). Moving toward final checks/PR for
--   this firing.
-- Batch 70: tennis-academy and gymnastics-academy sweep (own-facility angle for Education, distinct
--   from club-based coaching). Added 1 B-grade Education (Xpressions Gymnastics/Hobsonville -
--   independent purpose-built academy, 2 Auckland sites under the chain threshold, recently
--   rebranded from Gym Kids/Gym Zone; founders Tania and Pablo Donnianni not reconfirmed as current
--   owners on the new site, and the old gymkids.co.nz domain has lapsed to an unrelated gambling
--   site, so capped at B). Tennis academies were all club-based (Blockhouse Bay, St Heliers, Albany
--   Sports Park), not independently-owned facilities - dry. A locksmith sweep (Ace Locksmith,
--   Remuera) had a named director but no verified own-site email and a residential-looking address -
--   dropped. B-grade now at 17% of total, still under the ~20% cap.
-- Batch 69: event-AV/production company sweep (dry - no named director with a confirmed address) and
--   a standout-only boutique-physio recheck. Added 1 A-grade Clinic/Other (The Urban Physio Limited,
--   Ponsonby - independent boutique physiotherapy clinic est. 2017, named Director/co-Owner Catherine
--   Royce confirmed via the NZ Companies Office register rather than the own site itself - worth a
--   quick recheck). The Rock Factory (Ellerslie, event/AV hire) had a personal-sounding email but no
--   named owner or confirmed street address - dropped. Clinic/Other now at 14%, right under its 15%
--   cap - this should be close to the last addition to this category for the run.
-- Batch 68: corporate-catering and North Shore tutoring-centre sweep. Added 1 B-grade Hospitality
--   (Urban Gourmet, Epsom - independent corporate/event catering company since 1999, confirmed
--   physical premises, email on own site, but named founders not reconfirmed as current - capped at
--   B). North Shore tutoring centres (Albany/Browns Bay/Takapuna/Glenfield) remain dry for named
--   owners (Kip McGrath/NumberWorks dominate; independents like Stepping Ahead/Extraordinary Kids
--   name no owner). B-grade now at 16% of total, still under the ~20% cap.
-- Batch 67: interior-design studio sweep in fresh suburbs (Remuera/Parnell/Epsom - distinct from the
--   dry Albany/Browns Bay/Milford/Northcote/Henderson/Mt Wellington/Penrose pass logged earlier).
--   Added 1 A-grade Offices (Nicola Manning Design Limited, Remuera - independent boutique interior-
--   design studio since 2002, confirmed physical appointment-only studio address, named Principal
--   Designer Nicola Manning confirmed on own site). Hello Saturday (Mt Eden) had a named Director
--   with personal email but no confirmed street address anywhere on its own site - likely a home
--   studio, dropped per the physical-premises requirement. One Plus One Communications and Cocohills
--   candidates from a PR-agency sweep turned out to be ALREADY in the DB - correctly skipped. Offices
--   has edged a little over its 40% target (41%) - fine for now given total volume, but ease off
--   further Offices pushes unless standout.
-- Batch 66: Flat Bush law/accounting, travel agency, and employment-law sweeps. Added 1 A-grade
--   Offices (Garry Pollak & Co, Auckland CBD - independent boutique employment-law specialist firm
--   since 1989, named Founder Garry Pollak confirmed on own site with personal email). Shortall
--   Lawyers (Flat Bush) turned out to have 3+ Auckland offices (Ormiston, Botany Junction, New Lynn)
--   - correctly excluded as a chain, and no email was findable anyway. Beyond Holidays (independent
--   travel agency) had a named owner only via a third-party agent-network page, no street address on
--   its own site - likely home/mobile-based, dropped. MadisonQualitex Commercial Laundry had a named
--   Owner (Alistair Robertson) but no reachable email. Mix remains close to ideal across every
--   category.
-- Batch 65: West Auckland wine-country and dessert-restaurant sweep. Added 1 A-grade Hospitality
--   (Miann, Auckland CBD/Britomart - independent dessert restaurant/patisserie + chocolate factory, 2
--   Auckland sites under the chain threshold, named Founder Brian Campbell with personal email
--   confirmed on own site) and 1 B-grade Hospitality (The Riverhead, Riverhead - independent historic
--   pub/restaurant complex, email confirmed on own site, no named owner found). Dropped a duplicate
--   (The Hunting Lodge Winery, Waimauku - already in DB from the 2026-07-06 seed file). Security-
--   guard-training and large-salon niches both came back dry (no named directors/owners findable).
--   B-grade now at 16% of total, still comfortably under the ~20% cap. Mix remains close to ideal
--   across every category.
-- Batch 64: boutique recruitment and civil/structural engineering sweep. Added 1 A-grade Offices
--   (Micius Consultants, Takapuna - independent civil/structural engineering consultancy, three named
--   Directors each with a personal own-site email). 3rdeye Recruitment (CBD) had a named Director
--   (Andy Sive) and personal email but no discoverable physical address anywhere on its own site -
--   likely home/mobile-based, dropped per the physical-premises requirement. Mix remains close to
--   ideal across every category - 124 leads now in this run's file (up from the 100 this firing
--   inherited at the start of this 23:05 NZT session).
-- Batch 63: independent funeral-home recheck (prior batches - 8, 43 - found this niche dry, but tried
--   fresh names this time). Added 1 A-grade Clinic/Other (Marshall Funeral Directors, Manukau City -
--   independent family-owned funeral home, not a Propel Funeral Partners-style consolidator, named
--   Managing Director Colin G. Marshall confirmed on own site; free-mail xtra.co.nz address but
--   genuinely published in the site's own footer). Waters Funerals (Papatoetoe/Pukekohe) had a named
--   MD (Richie Waters) but a Cloudflare-obfuscated email that couldn't be decoded via curl fallback -
--   dropped per the no-guessing rule. Bread & Butter Bakery (Grey Lynn) was dropped - a LinkedIn
--   snippet described founder Isabel Pasch as a "former Bakery Owner," signalling a likely ownership
--   change too uncertain to use. Hairdressing/beauty PTEs remain chain-dominated (Servilles - 5
--   Auckland salons, already excluded). Clinic/Other now at 14%, right under its 15% cap.
-- Batch 62: boutique-architecture sweep in West Auckland (fresh suburb for this niche - prior
--   architect finds were Devonport/Mt Albert/Grey Lynn/Manukau). Added 1 A-grade Offices (Alliance
--   Architecture Ltd, Henderson - independent boutique residential practice formed 2013, named
--   Director Julie Evans + co-Director Susi Thomson confirmed on own site). Franklin/Pukekohe business
--   chamber member sweep and a South Auckland architecture sweep both came back dry (no named
--   director findable, or results mismatched to a US "Franklin" chamber). Mix remains close to ideal
--   across every category.
-- Batch 61: sailing-school and dive-school sweep (extending the aviation/marine-training vein). Added
--   1 A-grade Education (Yacht Training, Westhaven Marina - independent IYT-certified learn-to-sail
--   school since 1998, not a yacht club, named Owner/Principal Laura Lowther confirmed on own site).
--   Dive schools (Auckland Scuba, Dive HQ Auckland) had no named owner findable on their own sites -
--   dropped. Mix is now essentially right on every target (Offices 40%, Education 25%, Hospitality
--   21%, Clinic/Other 13%) - a good point to keep sweeping broadly rather than favour any one
--   category.
-- Batch 60: indoor climbing gym (fresh fitness niche) and South Auckland function-venue sweep. Added
--   1 A-grade Clinic/Other (Vertical Adventures, Glen Eden - independent indoor rock-climbing/
--   bouldering gym, named Owner/Founder Darrin Worsfold confirmed on own site) and 1 B-grade
--   Hospitality (Red Shed Palazzo, Karaka - garden cafe/wedding venue, operators named only via a
--   third-party listing with no ownership title confirmed on own site, capped at B; email confirmed
--   current on own site). Other South Auckland function venues (Karaka Pavilion - managed by a third
--   party, 99 Reasons, not the venue's own staff; St Margaret's, Alcova - no owner/manager named)
--   came back dry. Mix remains close to ideal across every category - this run is well past the 100-
--   lead mark reached earlier tonight (now 120) with time still available before the 00:55 NZT
--   wrap-up; continuing standout-only sweeps.
-- Batch 59: mortgage-broker and branding-agency sweep in fresh South/West suburbs. Added 1 A-grade
--   Offices (Finch Mortgages, Te Atatu South - independent mortgage brokerage with a fixed physical
--   office, not Loan Market/NZHL/Mortgage Lab, named Founder/Director Mukhtar Kiyani with personal
--   email confirmed on own site). Branding/design-studio sweep in Manukau/Papakura/Drury came back dry
--   (candidates found were all central/north Auckland, not south). Several East Auckland mortgage
--   brokers (OneStop Financial, Loans & Mortgages, Nick Coyle) had no named director or were Loan
--   Market-affiliated - correctly excluded. Offices has edged a touch over its 40% target (42%) - ease
--   off Offices for remaining batches, favour Hospitality/Education/Clinic-if-standout. 100 A-grade
--   leads reached this run.
-- Batch 58: fresh-suburb IT-managed-services and insurance-broker sweep (Manukau/Henderson/Papakura/
--   East Tamaki/Botany/Flat Bush). Added 1 A-grade Offices (Computer Services Ltd, Albany -
--   independent three-generation family IT support business, 100% locally owned, named Founder/
--   Director/CTO Alex Locatelli confirmed on own site). PIC Insurance Brokers (East Tamaki) was found
--   but is ALREADY in the DB from the 2026-08-02 seed file (also turns out to be a 3+-Auckland-site
--   national brokerage - East Tamaki/Rosedale/Pukekohe at least - so doubly correctly excluded).
--   Several other insurance-broker candidates (Creme Insurance, Scott Commercial, Andrew Scragg &
--   Associates) had only undated directory-sourced director names and no reachable own-site email -
--   dropped. Mix remains close to ideal across every category.
-- Batch 57: standout-only optometry recheck (prior runs/batches dropped most independent optometrists
--   on Ocula Group acquisition or no own-site email). Added 1 A-grade Clinic/Other (Milford
--   Optometrists, Milford/North Shore - independent single-site practice, not Ocula-owned, named
--   Owner-Optometrist Melissa Hay confirmed on own site). Confirmed Albany Optometrists (checked as a
--   candidate) is ALREADY in the DB from the 2026-10-11 run - correctly skipped. Chocolate/dessert-bar
--   niche came back dry for the staff-size bar (most are solo/small-team artisan makers). Clinic/Other
--   now at 13%, still comfortably under its 15% cap.
-- Batch 56: pushed into genuinely fresh South Auckland growth-suburb accounting (Karaka) and a
--   Hobsonville Point cafe recheck. Added 1 A-grade Offices (Martin Davidson & Associates, Karaka -
--   independent accounting/tax/trust firm, named Managing Director Martin Thomas confirmed on own
--   site) and 1 B-grade Hospitality (Fabric Cafe Bistro, Hobsonville Point - independent cafe-bistro,
--   owners Melissa Shore/Luke named only via a stale 2018 article so capped at B; email confirmed
--   current on own site). Drury/Pukekohe accounting and law-firm sweeps otherwise came back thin
--   (mostly directory-listed firms with no named decision-maker findable). Mix remains close to ideal
--   across every category - this firing is approaching a natural stopping point given the time left
--   before the 00:55 NZT wrap-up; next batch(es) will continue standout-only sweeps and then move to
--   final wrap-up (push + draft PR).
-- Batch 55: two fresh niches never tried this run - specialty coffee roasteries-with-cafe (Hospitality)
--   and marine/boatbuilding yards (Offices). Added 1 A-grade Hospitality (Altura Coffee Company,
--   Rosedale/North Shore - independent specialty roastery+cafe since 1991, named Founder/Master
--   Roaster Chris White confirmed on own site) and 1 A-grade Offices (Lloyd Stevenson Boatbuilders
--   Ltd, East Tamaki - independent custom yacht/motor-yacht builder since the 1980s, named contact
--   "Lloyd" matching founder Lloyd Stevenson, role not explicit on own site - worth a quick recheck).
--   Other coffee roasters checked (Kokako/Grey Lynn, Eighthirty/K Road, Be Specialty/Birkenhead) had
--   named founders via several-years-old press only, held back pending fresher confirmation given
--   time constraints. A second boatbuilder (Fusion Marine, Silverdale) named only surnames
--   (Denis/Stu Bettany) with no reachable own-site email. Mix remains close to ideal across every
--   category.
-- Batch 54: standout-only Clinic/Other sweep (pottery/ceramics studios, reformer-pilates studios East/
--   South Auckland, distinct from the yoga-teacher-training Education niche just added). Added 1
--   A-grade (MoveArt Pilates Studio, Mt Wellington - independent owner-operated reformer Pilates
--   studio, named Founder Liz Brookes confirmed on own site). Pottery studios proved thin for emails
--   (The Clay Centre, Ellerslie - named co-Owners Nadine & David Spalter confirmed on own site, but no
--   email published, only a contact form - dropped per no-guessing rule; Half Pint Pottery, South
--   Auckland - no named owner found). A bakery/patisserie-with-staff sweep and a wedding/event-planner
--   sweep both came back dry (bakeries too small at the A-grade size bar; wedding planners are
--   overwhelmingly solo/home-based with no staffed physical office, consistent with the dry-vein
--   pattern already logged for this niche). Clinic/Other now at 13%, still under its 15% cap.
-- Batch 53: golf-club function-centre sweep (East Auckland) came back dry for a named contact at
--   every club tried (Pakuranga, Akarana, Remuera, Pupuke - all generic admin@/bar@/golf@ emails, no
--   named Functions/Clubhouse Manager on any own site) - added 1 B-grade (Pakuranga Golf Club,
--   Golflands - own-site email, MX ok, no named contact). Waiheke/Matakana winery-restaurant venues
--   also thin (Plume Restaurant - named Owner/Director Farida Cooper confirmed via own site, but no
--   email found anywhere on-site; Poderi Crisci site returning intermittent 503s) - both dropped per
--   the no-email/no-guessing rule. Logging golf-club-functions and Waiheke/Matakana wineries as thin
--   veins going forward.
-- Batch 52: fresh Education niche (yoga/pilates teacher-training studios and a floristry school,
--   distinct from the pilates/yoga STUDIO niche already logged, plus a performing-arts school). Added
--   4 A-grade Education: Auckland Yoga Academy (CBD, est. 1991, named Founder/Director Peter Nilsson),
--   Sala Studio (Ponsonby, named Founder Sarah Lindsay who personally runs its teacher-training
--   programme), Vida Flores (Newmarket, floral-design studio + Flower School, named Founder Davina
--   Prankerd), and EXCEL School of Performing Arts (Avondale, single campus since 1994 - verified
--   CURRENT Principal is Deborah Knight, not the 1994 founding Principal who is now Academic Manager,
--   avoiding a stale-leadership trap). A forklift/scaffolding-training sweep in East Tamaki found a
--   named director via the Companies Register (National Forklift Training Ltd) but no reachable
--   own-site email (JS-rendered site, curl fallback returned nothing usable) - correctly skipped per
--   the no-guessing rule. Music-school and drama/art-studio general sweeps mostly hit large
--   institutions or schools with no current named contact. Education now comfortably past its 25%
--   target (27%) - ease off Education, favour Hospitality/Clinic-if-standout for remaining time before
--   the 00:55 NZT wrap-up.
-- Batch 51 (23:05 NZT firing, parallel research fan-out across 3 forks): added 2 A-grade Hospitality
--   (Fantail & Turtle, Takapuna/Smales Farm - independent whanau-owned bar/eatery/functions venue,
--   named Owner Travis Field via Big Buddy Foundation/Concrete Playground press, email on own site;
--   Sumi, Auckland CBD/City Works Depot - new 2025 Japanese restaurant, named Chef/Owner Jason Lee
--   via NZ Herald/Denizen press, email on own site) and 3 A-grade Education, all a brand-new niche for
--   this run (aviation flight-training schools at Ardmore/Dairy Flat): Ardmore Helicopters Ltd (named
--   Owner/Director Frank Parker), North Shore Aero Club Inc (named CEO John Punshon + CFI Daryl Gillett
--   + President Brent Hempel), Auckland Aero Club (named Chief Flying Instructor Gavin Weir) - all
--   single-site, named contact + email confirmed on own site, MX ok. A parallel ECE/independent-schools
--   fresh-suburb sweep (Ellerslie/Remuera/Epsom/Mt Albert/Mt Roskill/Sandringham/Balmoral/Blockhouse
--   Bay/Hillsborough plus single-campus independent schools beyond Rudolf Steiner/Mt Hobson) came back
--   fully dry - confirms the ECE/PTE vein is genuinely exhausted for this run; Mt Hobson Academy
--   disqualified as fully online since 2022, several named-owner ECE centres had no own website at all.
--   Offices now a touch under its 40% target relatively speaking (43%, was 45%) after Education/
--   Hospitality growth - fine either way, no more big Offices push needed tonight. Massage-therapy/
--   PT-certification niches also logged dry (institution-dominated or stale ownership). This firing
--   is working toward the 00:55 NZT wrap-up deadline.
-- Batch 50 (parallel research fan-out): added 1 A-grade Offices (Torque Digital, Henderson -
--   independent large-format/retail-execution commercial print company founded 2008, named co-
--   Directors Kris Hassett and Liam Talbot confirmed on own site's full team page, 10 staff named).
--   Independent-removalist niche came back dry for the A-grade bar - every candidate found is
--   explicitly home-based with no fixed depot, a poor fit for this campaign's physical-premises
--   requirement. A forest-school/homeschool-co-op sweep also came back fully dry (multi-site chains,
--   mobile-only programmes, or informal Facebook-group-organised co-ops with no dedicated premises).
--   File has now reached 100 leads for this run (84 A, 16 B) - 61 more than the 39 this firing
--   inherited. Offices has run well over its 40% target (45%) since most remaining untried niches
--   skewed that way tonight; future batches should favour Education/Hospitality/Clinic-if-standout to
--   bring the mix back toward target.
-- Batch 49 (parallel research fan-out): added 1 A-grade Offices (JDW Chartered Accountants Limited,
--   Ellerslie - boutique CA practice with 4+ named directors, named Director Serena Irving with
--   personal email confirmed on own site's directors page). A Hospitality sweep of Three Kings/Mt
--   Wellington/Ellerslie/Kingsland came back fully dry - every candidate had only stale or
--   unconfirmed press-sourced owner names and no discoverable own-site email. A law-firm candidate
--   (Duncan King Law, Kingsland) was dropped despite a named Director (Kristine King) because no
--   own-domain website or fetchable email could be found - the NZ Law Society register page alone
--   isn't sufficient per this campaign's rules. Mix remains close to ideal across every category.
--   Research this session has now run through dozens of office/education/hospitality/clinic niches
--   and suburbs with heavy diminishing returns in the last several rounds - a strong signal the
--   easily-discoverable A-grade territory for tonight is substantially mined out. Pausing active
--   broad fan-out research here for this firing; the next scheduled firing (23:05 or 00:05 NZT) should
--   resume with fresh angles rather than repeating the niches/suburbs logged as dry across this file's
--   batch notes.
-- Batch 48 (direct/sequential research): added 1 B-grade Hospitality (Normanby Fine Wine & Spirits,
--   Mt Eden - wine retailer/bar/tasting room, "led by" wine expert Liz Wheadon, who per press is also
--   Webb's Director of Wine - described as an independent venture with a "synergy" to Webb's rather
--   than Webb's-owned, but no explicit title for her at Normanby itself is stated on the own site, so
--   capped at B pending clearer confirmation; also has a newer Wellington site, still under the
--   3-Auckland-site chain threshold). Email confirmed on own site''s Contact page, MX ok. A kitchen-
--   design-studio candidate (Kitchen Inspirations, Pukekohe - named owners Justin and Becs Berry via
--   ArchiPro, not confirmed on own site) was dropped: its own site shows a displayed contact email
--   that differs from the actual mailto link behind it, too risky to use given this campaign's bounce-
--   rate concerns. A furniture-showroom candidate (Cocohills) in a prior search this batch turned out
--   to already be in the DB. Mix remains close to ideal across every category.
-- Batch 47 (NOTE: this session's subagent-fork tool is now fully depth-limited for the rest of this
--   run, so all research from here is direct/sequential, not parallel fan-out): added 1 A-grade
--   Offices (Designers' Collection, Newmarket - independent custom-furniture design/manufacturing
--   business since 1986, named Owner Rod Hanna - role sourced from an ArchiPro press profile rather
--   than the own site itself, which lists him only as "Rod" under Contact Information - personal email
--   confirmed on own site). A second furniture-showroom candidate, Cocohills (Parnell, owner Heather
--   Walker), was found but is ALREADY in the DB from the 2026-10-11 run - correctly skipped. Industrial/
--   product design studios (Goldsworthy Studio - no stated role, no confirmed street address) and
--   independent dyslexia/learning-support centres (Summit Point School - recently folded into Crimson
--   Global Academy, too ambiguous a fit now) both came back empty for the A-grade bar. Mix remains
--   close to ideal across every category.
-- Batch 46: added 1 A-grade Clinic/Other (The Face Place, Takapuna + Auckland CBD - independent
--   medispa/cosmetic-medicine clinic founded 2001, 2 Auckland sites under the chain threshold, named
--   current Owner & Medical Director Dr Jenni Irvine confirmed on own site - original founder Dr
--   Catherine Stone is no longer named on the current site, business has since changed ownership).
--   Specialist veterinary referral hospitals (ARC Vets, VSA) and most other medispas in Takapuna/
--   Albany/Remuera/Epsom came back dry - either no individual director named, or an unreachable domain
--   (MC Cosmetic Clinic). Mix remains close to ideal across every category.
-- Batch 45 (parallel research fan-out): pushed back into proven niches (law/accounting) in genuinely
--   fresh far-North-Shore suburbs after several dry speculative sweeps. Added 2 A-grade Offices: Lewis
--   Mortimer Law Limited (Browns Bay, boutique law firm, named co-Directors Rowena Lewis and Katie
--   Mortimer) and Allan Chartered Accounting Ltd (Torbay, boutique CA practice, named Director David
--   Allan - a different entity from the previously-dropped "Chapmans and Allan Chartered Accounting"
--   candidate). A parallel sweep of Clevedon/Beachlands/Maraetai (any category) came back fully dry -
--   the same pattern as other rural-fringe suburbs this run (no own-site email, no named current
--   owner, or permanently closed). Offices is now running intentionally over its 40% target (44%) -
--   this is accepted for now given Hospitality/Education/Clinic are each near their own targets/caps
--   and total A-grade volume still matters; future batches should still favour non-Offices categories
--   when a genuinely good lead turns up there.
-- Batch 44 (parallel research fan-out): added 1 A-grade Offices (Gail Cowan Management, Grey Lynn -
--   independent actors' talent agency since 1983, named Actor's Manager & Co-Owner Gail Cowan with
--   personal email, confirmed on own site's full team page). Six consecutive dry sweeps this round
--   (recording studios, fashion-design ateliers, bartending/barista schools, instrument-specific music
--   tuition, specialty grocers/delis, boutique immigration law/medical-billing) all came back empty -
--   a strong signal that the easily-discoverable A-grade territory across most sub-sectors is now
--   substantially mined out for tonight. Offices has edged a little over its 40% target (43%) - ease
--   off Offices for subsequent batches unless something clearly standout turns up; favour Hospitality/
--   Clinic-if-standout instead. Logged dry niches for future runs to avoid repeating: recording
--   studios, fashion ateliers, bartending/barista/wine schools, instrument-specific music schools
--   (all structurally poor fits - solo/home-based, no own-site email, or brand-owned), specialty
--   grocers/delis (named owners found via press but no reachable own-site email), boutique immigration
--   law (sole practitioners or large multi-practice firms), medical/dental billing companies (none
--   found NZ-based and independently owned).
-- Batch 43 (NOTE: this session's subagent-fork tool is now fully depth-limited, so research from here
--   is direct/sequential rather than parallel fan-out - lower throughput, same verification standard):
--   added 1 A-grade Offices (Proctor & Associates Chartered Accountants, St Heliers - boutique CA
--   practice, named Partner John Proctor CA, 20+ years in chartered accountancy, confirmed on own
--   site). An independent-funeral-home sweep came back dry for the A-grade bar - Dil's Funeral
--   Services turned out to be part of the ASX-listed Propel Funeral Partners consolidator network
--   (not independent despite family-shareholder framing), Epsom Funeral Home and Lagoon View Funerals
--   had no discoverable own website for email verification. A Murray Sharma & Associates (New Lynn
--   accounting) candidate was found but is ALREADY in the DB from the 2026-08-02 seed file - correctly
--   skipped. Croft Accountants (Point Chevalier) had no named contact findable. Mix remains close to
--   ideal across every category.
-- Batch 42: added 1 A-grade Offices (JKF International Ltd, Beachlands - independent international
--   freight forwarder founded 2014, named Owner and Managing Director Jason Keane - role sourced from
--   a CBAFF trade directory rather than the firm's own site, which names him without a title, worth a
--   quick recheck). Marine surveying, translation-agency, and private-investigation niches all failed
--   verification this round (no own website/email, PO-Box-only addresses, or no physical premises -
--   private investigation firms in particular tend to be mobile/home-based, a poor fit for this
--   campaign). Mix remains close to ideal across every category.
-- Batch 41 (parallel research fan-out): added 1 A-grade Offices (Crang Civil, Penrose - independent
--   civil/structural/geotechnical engineering consultancy founded 2010, 2 Auckland offices (Penrose +
--   Albany/North Shore per ACENZ) under the chain threshold, named Managing Director Vaughan Crang
--   confirmed on own site). East Auckland engineering sweep and an independent-software/game-studio
--   sweep were both thin beyond this one find (unreachable/parked domains, or named people without a
--   surname/role). An independent-swim-school sweep across Albany/Takapuna/Browns Bay/Henderson/New
--   Lynn/Pakuranga/Botany/Manukau/Papakura came back fully dry for the A-grade bar - every candidate
--   either had an unreachable own site, named no owner, or appeared to span 3+ branches. Mix remains
--   close to ideal across every category.
-- Batch 40 (parallel research fan-out): added 1 A-grade Hospitality (Ambler, Point Chevalier -
--   independent all-day cafe/bistro, named co-Owners Matthieu Gosset and Julian Albe via a Concrete
--   Playground review - one source spells the second name "Able," worth a quick recheck). Independent
--   courier/delivery and boutique event-management niches both came back fully dry for the A-grade bar
--   - couriers mostly have unreachable own sites or no named individual; event planners either lack a
--   stated role for the named person or have no physical premises (PO Box only). Mix remains close to
--   ideal across every category - every category within ~1 point of its target/cap.
-- Batch 39 (parallel research fan-out, A-grade-only): added 1 A-grade Offices (AM Architects, Mt
--   Albert - independent heritage/residential architecture practice, named co-Directors Mark Jolly and
--   April Jolly, both confirmed NZIA members via the Institute's November 2025 practice directory and
--   named on own site's contact page). Fire-engineering and acoustic-consultancy niches were both thin
--   (dominated by multi-office/national firms, or no own-site email for the one promising independent
--   candidate). An independent-tutoring-centre sweep across Pakuranga/Botany/Howick/Flat Bush/Highland
--   Park came back fully dry - this niche is structurally dominated by NumberWorks'nWords/Kip McGrath
--   franchises in these suburbs, not worth re-chasing. Mix remains very close to ideal across every
--   category - every category is now within 1 percentage point of its target or cap.
-- Batch 38 (parallel research fan-out, A-grade-preferred): added 2 A-grade Hospitality - Pie & Pinot
--   (Remuera, independent pie/wine eatery, named Owner Andrew Bell via Cuisine press - his daytime
--   business Cornwall Park Cafe/Bistro is a separate brand, not a branch) and Paris Butter (Herne Bay,
--   independent fine-dining restaurant, named co-Owners/Chefs Nick Honeyman and Zennon Wijlens via own
--   site). Added 1 A-grade Offices (Peter Diprose Architects/Whitford Architects Limited, Manukau -
--   independent South Auckland architecture practice, named Director Dr Peter Diprose - own site
--   brands as "Peter Diprose Architects" but the copyright footer credits a different legal entity,
--   "Whitford Architects Limited," worth a quick recheck of the correct trading name before contact).
--   An independent-ECE sweep across Otara/Mangere East/Favona/Papatoetoe/Clendon/Weymouth/Wiri came
--   back fully dry - the same pattern as the earlier rural-fringe sweep (privately-owned per ERO but no
--   name+email combo discoverable online); one candidate (Nga Tamariki Puawai) also failed the MX
--   check entirely. Corporate-training/leadership-development niche was thin (mostly solo consultants
--   without a staffed office). Mix remains close to ideal across every category.
-- Batch 37 (NOTE: this session's subagent-fork tool hit its nesting-depth limit mid-run, so from this
--   point research was done directly/sequentially rather than via parallel fan-out - lower throughput,
--   same verification standard): added 1 A-grade Hospitality (Kauri Bay, Clevedon - wedding/function
--   venue, "Experience Kauri Bay" rebrand of the former Kauri Bay Boomrock, which 301-redirects to the
--   current site - named Managing Director Ollie Ormond, who per his own-site bio expanded a family
--   business by launching this venue, confirmed on own site's Our Team page; events@ email also
--   confirmed on own site). Two Kumeu-cluster winery candidates (Soljans Estate Winery, Kumeu River
--   Wines) were found via a "Kumeu wine country" search but are ALREADY in the DB from the 2026-07-06
--   seed file - correctly skipped. A Mr Barber Limited (CBD barbering PTE) and several architecture/
--   hairdressing-academy/loss-adjusting candidates were checked and dropped (no official website, no
--   named contact, or large multinational firm). Mix remains close to ideal across every category.
-- Batch 36 (parallel research fan-out): added 1 A-grade Offices (Hot Butter Productions, Avondale -
--   independent digital marketing/content production studio, named Founder Dave Munn confirmed on own
--   site). A Hospitality sweep across Avondale/Mt Albert/New Lynn/Papatoetoe/Manukau/Otahuhu/Mangere
--   Bridge came back fully dry - every promising independent operator either lacked a verifiable
--   own-site email (Tokos Tacos, Ruby Red - named owners via press but social-media-only presence) or
--   had grown past the 3-site chain threshold (Broke Boy Taco, Brothers Beer) - logging this suburb
--   set as thin for Hospitality going forward. Video/photography/event-production niche was also thin
--   beyond the one find (most are solo freelancers without a confirmed physical office). Mix remains
--   close to ideal across every category.
-- Batch 35 (parallel research fan-out, A-grade-only): added 1 A-grade Education (South Pacific
--   College of Natural Medicine, Ellerslie - independent NZQA-registered naturopathy/natural-medicine
--   college, single campus, named Chief Executive Robyn Carruthers) and 1 A-grade Clinic/Other
--   (Spacebar Design, Wairau Valley - independent furniture/cabinetry design studio with a take-back
--   sustainability programme, 2025 David Awards Supreme Winner + Most Innovative Business, named
--   Founder Anson Kong confirmed via NZBusiness press coverage and corroborated by a customer review
--   on own site). Business-award sweep (Westpac Auckland Business Awards, Reader's Digest Quality
--   Service Awards, David Awards) mostly surfaced large multi-branch winners or inaccessible finalist
--   lists - Spacebar Design was the one standout. Clinic/Other is now right at its 15% cap - stop
--   pushing this category further unless something truly exceptional turns up. Offices right on its
--   40% target. B-grade at 15 of 82 (18%).
-- Batch 34 (parallel research fan-out, A-grade-preferred): added 1 A-grade Offices (Skeates Law
--   Limited, trading as Skeates Simpson Law, Mt Eden - boutique property/trusts/wills/estate-planning
--   firm, named Director Graeme Skeates, alongside co-Director Cheryl Simpson), 1 A-grade Clinic/Other
--   (Happipuncture Clinic, Windsor Park/Northcote - independent acupuncture/TCM/allied-health clinic
--   with 2 Auckland sites under the chain threshold, named Founder/Director Caren Chen), and 1 B-grade
--   Education (Pitter Patter, Te Atatu South - independent 2-site ECE operator, own-site email
--   decoded from a Cloudflare-protected mailto link, no named contact found). Digital marketing/SEO
--   agency and audiology niches both came back thin for the A-grade bar. Mix remains close to ideal;
--   B-grade at 15 of 80 (19%), right at the ~20% cap - prefer A-grade exclusively from here on.
-- Batch 33 (parallel research fan-out, A-grade-only directive since B-grade quota is nearly full):
--   added 1 A-grade Offices (CivilPlan Consultants Limited, Manukau - civil engineering/planning/
--   surveying consultancy, 2 Auckland offices under the chain threshold, named Managing Director Mike
--   Smith), 1 A-grade Clinic/Other (Eden Orthodontics, Mt Eden - independent specialist orthodontic
--   practice, named Specialist Orthodontist Dr Rachel Smith, who the own site implies leads the
--   practice though no explicit "owner" title is stated - worth a quick recheck), and 1 A-grade
--   Education (Browne School of Art Ltd, Grey Lynn - independent fine-arts school since 2013, named
--   Founder Matthew Browne). Landscape architecture and pottery/ceramics niches were both thin for the
--   A-grade bar (mostly solo/home-based practitioners with no confirmed physical office or no own-site
--   email). Mix remains close to ideal across every category.
-- Batch 32 (parallel research fan-out): added 1 A-grade Hospitality (The Alderman, Henderson -
--   independent cafe/eatery in a heritage building, named co-owners/business partners Donna Hutchins
--   and Shaun Margan via The Denizen press, ~25 years' industry experience each) and 1 B-grade
--   Hospitality (Aroha Motel & Apartments, Manukau - family-owned independent motel, own-site free-mail
--   email, no named owner). A standalone-independent-private-school sweep via the Education Counts
--   register came back fully dry - most Auckland independent schools (Pinehurst, Diocesan, Ficino) name
--   no Principal and publish no direct email, routing everything through generic contact forms;
--   logged as a poor vein going forward. Hospitality now sits exactly on its 20% target. B-grade at 14
--   of 74 (19%), right at the ~20% cap - prefer A-grade exclusively from here.
-- Batch 31 (parallel research fan-out): added 2 A-grade Offices - Platinum Mortgages (Red Beach, North
--   Shore - independent, not bank-tied/not Loan Market/NZHL/Mortgage Lab franchise, named Director Angela
--   Downie) and Vivid Icon (East Tamaki - independent branding/design studio, named Founder and
--   Creative Director Shabbir Mohammed). Added 1 B-grade Education: Cavalli College (Milford - NZQA
--   Category 1 provider, foundation studies/ECE/health & wellbeing, single confirmed campus, own-site
--   email but no named decision-maker). Commercial-property-valuation niche came back dry (all
--   candidates were large national/international firms - Bayleys, CBRE, Colliers, JLL - not boutiques).
--   International-student pathway college niche also mostly dry - several multi-campus chains (NZIE,
--   NZSE) and institutional/Study-Group-affiliated providers (UoA International College, Taylors
--   College) excluded. Offices is now a little over its 40% target (43%) - ease off Offices next batch
--   in favour of Hospitality/Education/Clinic-if-standout. B-grade at 13 of 72 (18%), still under cap.
-- Batch 30 (parallel research fan-out): 3 sweeps (Offices advertising/importers, Clinic/Other
--   psychology/optometry, Education beauty/business/IT PTEs). Added 1 A-grade Offices (Orangebox,
--   Rosedale - independent marketing/communications/mailhouse-creative agency, named co-Founders
--   Stephen Bennett and Thomas Subritzky, confirmed on own site - also has a Lower Hutt office outside
--   Auckland, still under the 3-Auckland-site chain threshold). Added 1 A-grade Education (Techtorium
--   NZIIT, Newmarket - independent NZQA-registered IT/computing PTE, confirmed single-campus (checked
--   NZQA register/StudySpy/Study With New Zealand, no other NZ locations found), named Managing
--   Director Patrick Dowling via own site). Psychology/counselling and optometry niches both came back
--   dry for A-grade (most psychologists are solo telehealth-capable practitioners on third-party
--   directories only; most independent-looking optometrists turned out to be recently acquired by the
--   Ocula Group consolidator). A fallback B-grade optometry candidate, John O'Connor Optometrists, was
--   found but DELIBERATELY SKIPPED - its Henderson-branch email is already in the DB from the 2026-10-11
--   run under a slightly different company-name spelling, and adding a second branch of the same
--   already-represented business runs against the spirit of the no-duplicates rule even though the
--   literal company-name+email guard wouldn't have blocked a different branch email. Mix remains close
--   to ideal; B-grade at 12 of 69 (17%).
-- Batch 29 (parallel research fan-out): 3 sweeps (Offices real-estate/accounting, Offices law in fresh
--   suburbs, Education music/driving schools). Added 1 A-grade Offices: Duggan Murphy (Ellerslie) -
--   boutique family/property law firm, named Owner Virginia Mills (38 years leading the firm) via own
--   site. A candidate from the real-estate/accounting sweep, Kennerley & Co, was found but is ALREADY
--   in the DB from the 2026-08-02 seed file (same email, slightly different company-name spelling) -
--   correctly skipped, not re-added. Independent boutique real-estate agencies proved a poor vein
--   (every candidate resolved to a forbidden chain branch, or lacked a confirmed single-office address/
--   email). Music-school and driving-school niches came back fully dry this round - driving schools in
--   particular are structurally a poor fit for this campaign (nearly all are solo instructors working
--   from a car/home office, not a staffed physical depot) - recommend not re-chasing driving schools
--   again. Mix remains close to ideal across all categories.
-- Batch 28 (parallel research fan-out): 3 sweeps (Offices IT/software/cybersecurity, rural-fringe ECE,
--   Hospitality catering/venues). Added 1 A-grade Offices (Digital Arena Limited, Rosedale -
--   independent Apple-focused IT managed-services firm, named Director Neil McGowan confirmed on own
--   site, also named Founder/CEO via Campaign Brief trade press). Added 1 A-grade Hospitality (The
--   Sustainable Food Co, Mt Albert - NZ's first carbon-tracked zero-waste corporate/event catering
--   company, named Founder Amy Klitscher confirmed via multiple consistent press sources - RNZ, NZ
--   Herald, Sustainable Business Network awards - though not stated on the own-site contact page
--   itself, worth a quick recheck before contact). Added 1 B-grade Education (Oma Rapeti Early
--   Learning Centre, Kumeu - independent playbased ECE operator with 2 Auckland-area centres under the
--   chain threshold, own-site email but no named contact). Rural-fringe ECE sweep (Beachlands/Maraetai/
--   Kumeu/Riverhead/Coatesville/Helensville/Waiuku/Clevedon/Whitford) was very thin beyond the one B-
--   grade find - most owners there are named only by first name or via unverifiable aggregators.
--   Boutique software/cybersecurity niche was also thin - several promising firms (Brainworx, Elive,
--   Native Software) dropped on no own-site email or unconfirmed role. Mix is now right on target
--   across every category - Offices 41%, Education 26%, Hospitality exactly 20%, Clinic/Other 14%
--   (just under its 15% cap). B-grade at 12 of 66 (18%), still under the ~20% cap.
-- Batch 27 (parallel research fan-out): 3 sweeps (Hospitality standout-only, Offices fresh niches,
--   Education trade-PTE register). Added 1 standout A-grade Hospitality: Return (Ponsonby) - brand-new
--   (2026) restaurant from Michelin-recognised chef Matt Lambert and wife/co-owner Barbara Lambert
--   (ex-The Musket Room, New York), named Cuisine's New Restaurant of the Year 2026, personal own-site
--   emails for both owners. Added 1 A-grade Offices: One Plus One Communications (Auckland CBD) -
--   independent PR/communications firm, named Founder and Managing Director Kelly Bennett, personal
--   email on own site (also has Wellington/Sydney/Brisbane offices, all outside Auckland, still under
--   the 3-Auckland-site threshold). Added 1 A-grade Education: CC Training Academy Limited (Henderson/
--   Grafton) - independent NZQA-registered workplace trades/health-and-safety PTE, named Chief
--   Executive Teena Hireme via own site's team page. Dropped several promising-looking candidates on
--   verification failures (Hotel DeBrett - ownership now ambiguous after a 2022 sale; NZ Welding School
--   - multi-region spread, unclear chain status; Hoffmann Law - 3 conflicting addresses across
--   sources). Mix remains very close to ideal across all categories; B-grade at 11 of 63 (17%).
-- Batch 26 (parallel research fan-out): 3 sweeps via official registers/fresh niches. Added 1 A-grade
--   Clinic/Other (Bay Skin Studio, Mairangi Bay - independent owner-operated skin/appearance-medicine
--   clinic, named Owner Shantel Taylor, RN; also a small 2nd clinic in Waipu, Northland - outside
--   Auckland, still under the 3-site chain threshold). Clinic/Other is now right at its 15% cap - stop
--   pushing further unless something truly exceptional turns up. Added 2 Offices via an NZIA-register
--   sweep of boutique Grey Lynn architecture practices: Rogan Nash Architects (A-grade, named co-
--   Directors Kate Rogan and Eva Nash) and Architecture Smith + Scully (B-grade - eponymous practice
--   names both principals, Carolyn Smith and Hilary Scully, on its own site but states no explicit
--   title for either). Added 1 A-grade Education (Titirangi Rudolf Steiner School - NZ's only
--   independent Steiner/Waldorf school with playgroup-through-high-school, named Operations Manager
--   Melanie Ryder; distinct from the state-integrated Michael Park School in Ellerslie, which was
--   checked and excluded as not independent). QS-firm and chiropractor/osteopath niches both came back
--   thin/dry this round - QS consolidated into larger multi-office firms, chiro/osteo mostly no named
--   owner. Mix remains close to ideal: Offices a touch over (42%), Education right on target (25%),
--   Hospitality now a little under (18% vs ~20%) - favour Hospitality (standout-only, it's near its
--   target already so don't force weak finds) next if a strong one turns up. B-grade at 11 of 60 (18%),
--   approaching the ~20% cap - keep preferring A-grade from here.
-- Batch 25 (parallel research fan-out): pushed Clinic/Other (had headroom to its cap), ECE, and South
--   Auckland Offices. Added 2 A-grade Clinic/Other (The Strand Veterinarian, Parnell - independent vet
--   clinic, named Founder Dr Megan Alderson via own site's "Founder's Journey" page; Ranfurly Dental
--   Care, Epsom - independent dental practice since 1991, not Lumino/Abano/Bupa-owned, named dentist/
--   owner Sophia Ling, whose bio describes her as having "acquired" the practice rather than stating an
--   explicit owner title - worth a quick recheck before contact). A third Clinic/Other candidate, The
--   Exercise Room (Parnell), was found but is ALREADY in the DB from the 2026-10-11 run (same email,
--   slightly different company-name spelling) - correctly skipped, not re-added. Added 1 A-grade
--   Offices (Draft NZ, Manukau City - independent recruitment/staffing agency, named Founder/Managing
--   Director Peter Penisio, role confirmed via an HCAMag trade-press company profile rather than the
--   firm's own site, which only shows his first name in a testimonial - worth a quick recheck). Added 1
--   B-grade Education (Mt Wellies Childcare, Mt Wellington - ERO-confirmed family-owned single-brand
--   centre, own-site email but no named contact found). Broader ECE sweep across Pakuranga/Botany/Flat
--   Bush/New Lynn/Papakura/Drury/Manurewa/Otahuhu/Papatoetoe was very thin - most independent centres
--   are confirmed privately-owned via ERO but never name an owner on their own site, and several
--   near-misses (Our Kids ELC, The Learning Corner Ellerslie, Scribbles Mt Wellington, Treetops Botany)
--   turned out to be 3+-site chains. South Auckland Offices sweep (ad agencies, engineering, QS/
--   valuers) also came back very thin beyond Draft NZ. Mix is now very close to ideal across every
--   category - Clinic/Other sits right at 14% (just under its 15% cap), Hospitality exactly on its 20%
--   target, Offices a touch over (41%), Education right on target (25%). B-grade at 10 of 56 (18%),
--   approaching but still under the ~20% cap - prefer A-grade from here unless a lead is clearly strong.
-- Batch 24 (parallel research fan-out): added 1 A-grade Offices (Woulfe Customs and Freight, Huia/West
--   Auckland - independent customs clearance/freight-forwarding consultancy, owner-operator John Woulfe
--   named via client testimonials on own site rather than an explicit title - worth a quick human
--   recheck of exact title before contact) and 1 B-grade Offices (Global Lead Logistics International,
--   Rosedale - freight forwarder, own-site email but no named contact). Added 1 A-grade Education (New
--   Zealand School of Food and Wine, Viaduct/Auckland CBD - independent hospitality/culinary PTE since
--   1995, named Founder Celia Hay). Wealth-management and interior-design sweeps across Albany/Browns
--   Bay/Milford/Northcote/Henderson/Mt Wellington/Penrose came back dry. NZQA trade-PTE register sweep
--   (hairdressing/beauty/trades) mostly hit chains (Servilles - 5 Auckland salons, Premier Hairdressing
--   College - bought by Skills Organisation), a liquidated college (Business College NZ), or no named
--   contact (Professional Business & Restaurant School). Mix is now right at every target: Offices
--   slightly over (42%), Education right on target (25%), Hospitality a little under (21% vs its 20%
--   ceiling - fine), Clinic/Other well under its 15% cap with room if a standout turns up. B-grade at 9
--   of 52 (17%), still under the ~20% cap.
-- Batch 23 (parallel research fan-out): 3 parallel standout/fresh-niche sweeps (Education language
--   schools/PTEs, Hospitality standout-only, Clinic/Other standout-only). Clinic/Other sweep came back
--   fully dry (NVISION Eyecare/Eyes of Howick optometry, kitchen/furniture showrooms, Studio Pilates,
--   independent vet clinics - all failed on no own-site email or no confirmed current named contact;
--   logged as thin/exhausted). Hospitality standout sweep found one candidate (Hallertau, Riverhead
--   brewery) but it was ALREADY in the DB from the 2026-07-05 seed file (docs/db/2026-07-05-sales-leads-
--   seed-5.sql) - correctly caught by the dedup check and not re-added; also dropped Markovina Vineyard
--   Estate and The Boatshed Hotel/Waiheke (named owners via press, but no email findable on either
--   business's own site). Education sweep found 0 A-grade (Auckland CBD language-school niche is
--   mostly large chains - EF/Languages International/Kaplan - or no-named-contact small operators) but
--   added 1 B-grade: Seafield School of English (Auckland CBD, independent NZQA-registered language
--   school, own-site email + address confirmed, recently-updated site confirming current trading, but
--   no named director/principal found on own site). A second candidate, North Shore Language School,
--   was found but HELD BACK - its address was inconsistent across sources (conflicting street addresses
--   plus a 2014 NZQA report placing it in a different suburb entirely), too stale/unreliable to trust as
--   a current physical-premises lead. Mix remains close to ideal across all categories; B-grade is now
--   at 8 of 49 (16%), still comfortably under the ~20% cap.
-- Batch 22 (parallel research fan-out): 3 parallel sweeps (Offices-east, Offices-west, Education
--   non-chain niches). Added 4 A-grade Offices: Macfie Architecture (Devonport, boutique heritage-
--   renovation practice, named Architectural Director Michael Macfie), TD Structures (Eden Terrace,
--   boutique structural engineering, named Director Damian Linehan), Knowhow Limited NZ (Parnell,
--   boutique employment-law/HR consultancy, named Director Sylvia Wood), FixHR (Mairangi Bay, boutique
--   HR/employment-relations consultancy, named Founder/Director Ainsley Palairet - also has Wellington/
--   Lower Hutt offices outside Auckland, so still under the 3-Auckland-site chain threshold). Added 1
--   A-grade Education: Stow Austin Studio (Glendowie + Epsom, independent dance school, 2 sites under
--   the chain threshold - named co-director Kristy Austin confirmed directly on own site's contact
--   page next to her email, though her "Co-Director" title and the Glendowie street address are
--   sourced from third-party listings rather than the studio's own site - flagged for a quick human
--   recheck before contact). Eastern-suburb sweep (St Heliers/Mission Bay/Kohimarama/Glendowie/
--   Meadowbank/Orakei/Glen Innes/Panmure) was mostly dry - most candidates lacked an own-site named
--   contact or a reachable own site (one promising St Heliers law firm, Johnston Prichard Fee, dropped
--   after its own site returned repeated 503s). Recruitment-agency and signage-company niches both came
--   back dry (solo operators, no physical office, or directory-only). Mix is now very close to ideal
--   across all four categories - Offices has edged slightly over its 40% target, so ease off Offices
--   next batch in favour of Education/Hospitality/Clinic-if-standout.
-- Batch 21 (parallel research fan-out, 9:05pm resume): pushed Offices (under target) and Education via
--   two parallel fresh-suburb sweeps. Added 3 A-grade Offices (VGA Chartered Accountants/Mt Eden, named
--   Founder/Director Virginia Gomes; KRISP Design/Kingsland, named Director/Founder Paul Jeffcoat;
--   Hustle & Bustle/Auckland CBD, independent creative/PR consultancy, named GM Freya Munro-Goodey -
--   has a 2nd office in Queenstown, still under the 3-site chain threshold) and 1 A-grade Education
--   (Three Kings Early Learning Centre, named Centre Manager Tracy Jensen, verified distinct from the
--   nearby Kindercare/Brilliant Minds in the same suburb). Education sweep mostly hit chains
--   (Eliette's Music Academy, Aspiring Language Institute, NumberWorks'nWords, Kip McGrath) or no-email
--   dead ends (The Point ECE, Brilliant Minds, NZ Training Assessments PTE) - logged as thinning.
--   Offices sweep in Mt Eden/Kingsland/CBD worked well; some candidates (Spacelink Surveyors, Charlton
--   Property Management, Think IT) dropped on no named contact or unreachable site.
-- Batch 20: the "new 2025/2026 openings" angle tried for Offices/Education came back dry (new firm
--   launches get press coverage before they have a working website with a published email) - this
--   angle only really works for Hospitality. Added 1 A-grade Clinic/Other (Simon James Design, Eden
--   Terrace - furniture design showroom, named Founder Simon James via NZ Herald feature). A B-grade
--   furniture-showroom candidate (Kayu Studio, Takapuna) was found but HELD BACK - Clinic/Other is
--   now right at its ~15% cap and the B-grade share is close to its ~20% cap, so no more B-grade
--   Clinic/Other for now unless a standout A turns up. Good point to slow research cadence given
--   broad diminishing returns - most sub-sectors across all four categories have now had 1-3 search
--   passes each.
-- Batch 19: new sourcing angle - searched specifically for businesses that opened in 2025/2026
--   (fresher press coverage, less likely to already be in this campaign's list). Added 2 A-grade
--   Hospitality: Florets (Grey Lynn - independent bakery/cafe, first bricks-and-mortar store, named
--   Founder Maya Handley; a prior pass had logged "Florets" as a dead end on a weaker surname-only
--   signal, this pass confirms the full name via press + email directly on own site) and Aarth
--   (Parnell - new fine-dining Indian restaurant, chef Vicky Shah's solo debut after Cassia/Sidart/
--   The French Café). Hospitality is now a little over its ~20% target (29%) on strong standout
--   finds - fine to let it run slightly over given lead quality, but ease off unless something
--   exceptional turns up. This "recent openings" angle looks more promising than most other recently
--   tried veins and is worth repeating.
-- Batch 18: added 1 B-grade Education (Early Explorers Childcare Centre, Avondale - ERO-confirmed
--   family-owned single-site ECE centre, no named owner found on own site so capped at B). A broad
--   "wildcard" sweep across all four categories (optometrists, golf academies, immigration law,
--   funeral homes, chess/hairdressing academies, manufacturer HQs) came back fully dry - every
--   candidate failed on the named-contact+own-site-email combo, scale (too large/institutional), or
--   chain status. This is a strong signal the easily-discoverable vein for tonight is substantially
--   mined out across the board; B-grade is at 7 of 36 (19%), just under the ~20% cap. Mix overall is
--   very close to ideal across every category.
-- Batch 17: added 1 A-grade Offices (Net Branding Limited, Remuera - independent digital marketing
--   agency founded 2008, named Founder/Director Cathy Mellett via her own bio page). Executive-
--   search and commercial-property-valuation sweeps came back dry (both niches have consolidated
--   into large national/international players, leaving little room for independent boutiques).
--   Translation/interpreting agency sweep also dry - all candidates directory-listed only, no
--   named director findable. Mix remains close to ideal; most easily-discoverable "named contact +
--   own-site email" leads in well-trodden sub-sectors now look substantially mined out for this
--   campaign. Remaining effort should keep rotating into genuinely fresh niches/suburbs rather than
--   repeating sub-sectors already swept more than once.
-- Batch 16: added 1 A-grade Offices (The Back Office Company, Newmarket - independent outsourced
--   bookkeeping firm, Xero Gold Champion Partner with 23 advisors, named Managing Director Arran
--   Finlayson) and 1 A-grade Hospitality (Little 'Lato, Ponsonby - award-winning independent gelato
--   bar, named Founder Hannah Wood via press). Architecture-via-awards sourcing came back dry this
--   round (most award-winning small practices lack a named current director on their own site or
--   only publish a generic firm inbox). Mix is now close to ideal across every category - Clinic/
--   Other sits right at its ~15% cap, Offices still has a little room to its 40% target, Education
--   and Hospitality are both close to their targets.
-- Batch 15: added 1 A-grade Offices (Pukekohe Travel - independent brick-and-mortar travel agency
--   since 1978, named Director Damian O'Connor, not a Flight Centre/House of Travel/Helloworld
--   franchise). Boutique management-consulting/executive-coaching search came back dry - most
--   Auckland coaches/consultants are solo marketplace-listed practitioners with no confirmed
--   staffed office.
-- Batch 14: added 1 A-grade Offices (Prestige Insurance, Mangere - boutique construction-industry
--   insurance brokerage, named Office Manager Cloris He, found via an Insurance Business NZ Fast
--   Brokerages profile) and 1 A-grade Clinic/Other (Jay's Medispa, Birkenhead - nurse-led aesthetic
--   medispa, named Founder Jay Ann Eberhart). Clinic/Other is now just over its ~15% cap (16%) -
--   stop pushing this category further. Accounting-excellence-award, law/PR/HR-award, and art/
--   cooking-school sourcing all came back dry this round - most of these niches now look exhausted
--   for this campaign's A-grade bar (independent professional firms overwhelmingly rely on third-
--   party directories rather than a named-contact own-site combo).
-- Batch 13: pushed Offices again now that dilution from other categories put it back under its 40%
--   target. Added 1 A-grade (Twine Financial Advisers, Rosedale - independent mortgage/financial
--   advisory, named Director Eugene Bartsaikin). Digital-agency, freight-broker, and property-
--   management sweeps all came back dry - independent Auckland property managers mostly operate
--   without a fixed office (visiting properties rather than running a leased office), and freight
--   brokers either lack a named own-site contact or scale into multi-country operations outside this
--   campaign's target profile. Most remaining Offices niches are now thin; worth trying a genuinely
--   new angle or easing off Offices for a while.
-- Batch 12: pushed Clinic/Other specifically (dental/medical, vets, fitness/showrooms) given it was
--   furthest under target. Added 1 A-grade (Van Roon Martial Arts, Mount Eden - named founder, an
--   11x World Champion/sport scientist) and 1 B-grade (SO Fitness, CBD Pilates studio - co-founders
--   named only by first name). Vets and dental/medical sweeps both came back fully dry - most
--   independent-looking vet/dental practices are consolidator-owned (VetPartners etc) or have no
--   own-site email. Clinic/Other is now right at its ~15% cap (14%) - good place to stop pushing
--   this category hard. B-grade is at 6 of 28 (21%), right at the ~20% cap.
-- Batch 11: added 2 A-grade Hospitality (Schapiro's Sports Bar/Eden Terrace, Bar Magda/K Road area -
--   both found via press features naming a current owner, then confirming an own-site mailto email).
--   Business-award-list sourcing for Offices (Deloitte Fast 50, Beacon Awards, Auckland Business
--   Awards) and a second independent-schools sweep (Seventh-day Adventist, community/ethnic schools,
--   special-needs independents) both came back fully dry - logged as exhausted veins. Hospitality has
--   overshot its ~20% target a little (31%) on strong recent yield - next batches should prioritise
--   Clinic/Other (still well under its 15% cap at 8%) and hold off on more Hospitality/Offices/
--   Education unless something standout turns up.
-- Batch 10: added 1 A-grade Hospitality (Orakei Bay Village, Remuera - waterside wedding/function
--   venue, named Venue Manager Hannah Ness via own site, found via wedding-directory sourcing) and
--   1 A-grade Clinic/Other (Redroom, CBD/City Works Depot - boutique fitness studio, named Founder
--   Dominique Francis via press). Both found via NEW sourcing methods (wedding blogs, press/awards)
--   rather than suburb-by-suburb search, which had been showing diminishing returns. Clinic/Other
--   still has headroom (8% vs ~15% cap). Education and Offices niches (NZQA trade PTEs, language
--   schools, architects/engineers, dance/performing-arts studios, alternative schools, boutique
--   accommodation) are showing strong diminishing returns - most promising remaining veins are
--   Christian schools (thinning but not dry) and business-park office sweeps (thinning but not dry).
-- Batch 9: added 1 A-grade Offices (Baileys Insurance, Rosedale - independent marine/business
--   insurance broker since 1986, named Managing Director via own-site team page - found by applying
--   the East Tamaki business-park methodology to Rosedale/North Shore business parks) and 1 B-grade
--   Education (Atea College, Panmure - formerly Carey College, named Principal sourced only via
--   Wikipedia rather than the school's own site, so capped at B pending reconfirmation). B-grade is
--   at 5 of 22 (23%), still a little over the ~20% cap - keep preferring A-grade. The dance/
--   performing-arts-studio and alternative-independent-school niches both came back fully dry this
--   round and should be deprioritised; the Christian-school niche is also thinning out but not
--   fully dry. Business-park office sweep (Highbrook/Albany/Wairau Valley/Westgate/Rosedale/Smales
--   Farm) mostly hit multi-branch firms or no named-contact dead ends beyond the 1 Baileys lead.
-- Batch 8: added 1 A-grade Hospitality (1919 Distilling, East Tamaki - craft gin distillery, named
--   Founder/Director Soren Crabb via NZ Herald feature). Specialty-food vein (distilleries/wineries/
--   cheese/butchers/tea) proved mostly thin for the A-grade bar - most lack a standalone website or
--   have ownership info too outdated to treat as current (Tea Total, Gladstone Butchery, Cranky Goat
--   in liquidation). NZQA trade-PTE education sweep and a further architects/engineers sweep (South/
--   West Auckland, North Shore, East Auckland beyond Howick/Botany) both came back with 0 qualifying
--   leads this round - logged as thin veins going forward.
-- Batch 7: added 1 A-grade Education (SwimTastic, St Johns - purpose-built swim school, named
--   Founder/CEO Mark Bone via own press release). Education niche sweep (music/martial-arts/beauty
--   academies, gymnastics) mostly hit chains or no-email dead ends. Office niche sweep (QS/valuers,
--   immigration, bookkeeping, wealth managers, customs brokers, patent attorneys, signage, surveyors)
--   in fresh suburbs (Mt Wellington/Ellerslie/Panmure/Otahuhu/Penrose/Papatoetoe) found 0 qualifying
--   A-grade leads - directory-only or unresolvable-site dead ends throughout. B-grade is now at 4 of
--   19 (21%), right at the ~20% cap. Mix overall is close to ideal: Offices/Education both near
--   target, Hospitality close to target, Clinic/Other with headroom to its 15% cap if a standout
--   turns up.
-- Batch 6: broadened Hospitality beyond restaurants/bars - added 2 A-grade: Epic Beer (Onehunga
--   craft brewery/taproom, named founder Luke Nicholas) and Mor Bakery (Remuera patisserie, named
--   co-owner Kelsie Culpan via press). B-grade is now at 4 of 18 (22%), close to the ~20% cap again.
--   A promising catering-company lead (The Great Catering Company) was held back - founder name only
--   confirmed via a ~1995-era source, too stale to trust as current.
-- Batch 5: added 3 more A-grade Education (Westminster Christian School/Unsworth Heights, City
--   Impact Church School/Oteha-Albany, Patricia Rowley Dance Studio/Glenfield - 1970s-era theatrical
--   dance studio with named founder). B-grade is at 4 of 16 (25%), still over the ~20% cap - 2 more
--   B-grade hospitality leads (Karaka Pavilion/99 Reasons events, Agnes cafe/Birkenhead) were found
--   this round but HELD BACK (not inserted) to avoid pushing the B ratio further over cap; a
--   dedicated A-grade-only hospitality search is in progress to bring the ratio back down before
--   reconsidering them. Education is now comfortably past its 25% target (38%) - next batches should
--   favour Hospitality (under target at 13%) and hold off on more Education/Offices unless standout.
-- Batch 4 (parallel research fan-out, Clinic/Other standout-only search): added 1 standout A-grade -
--   Growing Younger / BodyFit Physiotherapy (Howick, NZ Fitness Awards Innovation Award winner Nov
--   2020, named co-founder/physio with own-site email). Search also covered Albany/Glenfield/East
--   Coast Bays vets and several East Auckland physio/Pilates studios - all hit directory-only or
--   no-named-contact dead ends, logged in research notes, not repeated here.
-- Batch 3 (parallel research fan-out): Offices - East Auckland yielded 3 A-grade (Waipuna Law/East
--   Tamaki, Monteck Carter chartered accountants/Botany, James Donovan Lawyers/Howick - 1970-era
--   multi-generational firm) and 2 B-grade (Premium IT/East Tamaki, Business Buddy Chartered
--   Accountants/East Tamaki - both own-site email but no named contact). Offices is now well over
--   its 40% target (58%) - next batches should favour Education and Hospitality, and only add an
--   Office lead if truly standout. B-grade is at 4 of 12 (33%), over the ~20% cap - prefer A-grade
--   only from here until the ratio comes back down.
-- Batch 2 (parallel research fan-out): Education - 3 independent Christian schools (Manukau
--   Christian School/Manurewa, Pukekohe Christian School, Tyndale Park Christian School/Flat Bush),
--   each its own standalone charitable trust/proprietor (not part of a chain), named Principal,
--   admin@ email published on the school's own site, MX ok. South/East Auckland ECE and PTE search
--   was mostly chains (BestStart, Kindercare, Kauri Kids, Kiwi Supertots, Elim Christian College -
--   3 campuses) or no-email dead ends (MSL Training, On Demand Training, Actions for Survival).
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

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Manukau Christian School', 'Education', 'https://manukauchristian.school.nz', NULL, '77 Rogers Road, Manurewa, Auckland', 'Scott Kennedy', 'Principal', 'admin@manukauchristian.school.nz', '09-269-1050', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent Year 1-13 Christian school (Christian Schools of Auckland Charitable Trust, single Manurewa site, not a multi-site chain), own fixed campus. Principal Scott Kennedy named via Education Counts school profile; email published on school''s own homepage (manukauchristian.school.nz). MX ok (Outlook).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Manukau Christian School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@manukauchristian.school.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Pukekohe Christian School', 'Education', 'https://pcschool.co.nz', NULL, 'Pukekohe, Auckland', 'Carolyn Cornu', 'Principal', 'admin@pcschool.co.nz', '09-238-6449', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent single-site Christian school (Pukekohe Christian School Trust, separate proprietor from Manukau Christian School). Principal Carolyn Cornu named on school''s own About Us page. Email published on school''s own homepage, MX ok (Outlook). Exact street number not confirmed on-site - verify before a physical mailing.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Pukekohe Christian School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@pcschool.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Tyndale Park Christian School', 'Education', 'https://tyndalepark.school.nz', NULL, '180 Murphys Road, Flat Bush, Auckland 2019', 'Prasad Patchigalla', 'Principal', 'admin@tyndalepark.school.nz', '09-274-9771', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent single-site Christian school, Years 1-13, own Flat Bush campus (Tyndale Park Christian School Trust, standalone proprietor). Principal Prasad Patchigalla named and signed on school''s own About Us page. Email published on same page/footer, MX ok (Google Workspace). Footer and a vacancies sub-page show two different street numbers (180 vs 206) - confirm on arrival.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Tyndale Park Christian School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@tyndalepark.school.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Waipuna Law', 'Offices', 'https://waipunalaw.co.nz', 'approx 5-10', '103C Harris Road, East Tamaki, Auckland 2013', 'Paul Wilson', 'Principal Lawyer', 'lawhelp@waipunalaw.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique East Tamaki law firm, own real office premises. Named Principal Lawyer Paul Wilson confirmed on own site (waipunalaw.co.nz/contact), email published on same page, MX ok (Outlook). Single-site practice, not a chain.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Waipuna Law'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('lawhelp@waipunalaw.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Monteck Carter', 'Offices', 'https://mc2ca.co.nz', 'approx 10-15', 'Level 1, Building 5, Eastside Business Park, 15 Accent Drive, Botany, Auckland', 'Michael Tobeck', 'Partner', 'administrator@mc2ca.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Botany/East Tamaki chartered accounting practice, own leased office. Named Partner Michael Tobeck confirmed on own About page ("Principal Details" list), matches a client testimonial naming him by first name as the firm''s adviser. Email published on own contact page, MX ok (Outlook). Single Auckland office, not a chain.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Monteck Carter'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('administrator@mc2ca.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'James Donovan Lawyers', 'Offices', 'https://jamesdonovan.co.nz', 'approx 6-10', '22 Picton St, Howick, Auckland 2014', 'Lizelle Smit', 'Office Manager', 'lizelle@jamesdonovan.co.nz', '09 534 7169', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Multi-generational Howick law firm trading since 1970, own premises (renovated 2023 per own site). Named Office Manager Lizelle Smit with personal email confirmed on own About/team page, MX ok (Outlook). Single-site practice, not a chain.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('James Donovan Lawyers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('lizelle@jamesdonovan.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'VGA Chartered Accountants', 'Offices', 'https://vgaca.co.nz', 'approx 5-10', 'The Zone, Unit G12, 23 Edwin Street, Mount Eden, Auckland', 'Virginia Gomes', 'Founder and Director', 'reception@vgaca.co.nz', '09 638 8736', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique chartered accounting practice, single Mt Eden office, founded over 25 years ago. Named Founder/Director Virginia Gomes confirmed on own site (vgaca.co.nz/who-we-are). Email published on own site''s Contact Us page (mailto: link), MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('VGA Chartered Accountants'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reception@vgaca.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'KRISP Design', 'Offices', 'https://krispdesign.co.nz', 'approx 3-6', 'Unit 8, 2 Kingsland Terrace, Kingsland, Auckland 1021', 'Paul Jeffcoat', 'Director and Founder', 'hello@krispdesign.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique branding/graphic design studio, single Kingsland office, not a chain. Named Director and Founder Paul Jeffcoat confirmed on own site''s About page. Email published on same page footer, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('KRISP Design'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@krispdesign.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hustle & Bustle', 'Offices', 'https://hustleandbustle.co.nz', 'approx 10-15', '1 Albert Street, Auckland CBD, Auckland 1010', 'Freya Munro-Goodey', 'General Manager', 'hello@hustleandbustle.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent creative/PR consultancy, Auckland CBD office (plus a second office in Queenstown - under the 3-site chain threshold, not a franchise/holding-company chain). Named General Manager Freya Munro-Goodey confirmed on own site''s team grid (hustleandbustle.co.nz/about). Email published on same page footer, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hustle & Bustle'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@hustleandbustle.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Three Kings Early Learning Centre', 'Education', 'https://threekingselc.co.nz', NULL, '926 Mount Eden Road, Three Kings, Auckland 1024', 'Tracy Jensen', 'Centre Manager', 'admin@threekingselc.co.nz', '09 948 2162', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent, privately-owned single-site ECE centre in Three Kings - confirmed distinct from the nearby Kindercare and Brilliant Minds centres in the same suburb, not a chain. Named Centre Manager Tracy Jensen confirmed on own site''s Team page (threekingselc.co.nz/team). Email and address confirmed on own site''s Contact Us page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Three Kings Early Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@threekingselc.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Macfie Architecture', 'Offices', 'https://macfiearchitecture.co.nz', 'approx 2-5', '3 Devon Lane, Devonport, Auckland', 'Michael Macfie', 'Architectural Director', 'michael@macfiearchitecture.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique heritage-renovation architecture practice, single Devonport office, not a chain. Named Architectural Director Michael Macfie (alongside Practice Director Rebecca Macfie) confirmed on own site with personal email. MX ok (mail.macfiearchitecture.co.nz).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Macfie Architecture'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('michael@macfiearchitecture.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'TD Structures', 'Offices', 'https://tdstructures.co.nz', 'approx 5-10', '8b Charlotte Street, Eden Terrace, Auckland 1021', 'Damian Linehan', 'Director', 'engineer@tdstructures.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique structural engineering firm, single Eden Terrace office, not a chain. Named Director Damian Linehan (CPEng, took over the firm 2017/18 from retired founders, alongside co-director Guy Wood) confirmed on own site''s About page. Email published on own site''s Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('TD Structures'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('engineer@tdstructures.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Knowhow Limited NZ', 'Offices', 'https://www.knowhow.co.nz', 'approx 5-10', 'Suite 4, Level 1, Heards Building, 168 Parnell Road, Parnell, Auckland', 'Sylvia Wood', 'Director', 'knowhow@knowhow.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique employment-law/HR consultancy, single Parnell office, not a chain. Named Director Sylvia Wood (Employment Law Institute of NZ member) confirmed on own site''s About page. Email and address published on own site''s Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Knowhow Limited NZ'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('knowhow@knowhow.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'FixHR', 'Offices', 'https://www.fixhr.co.nz', 'approx 5-10', '28 Constellation Drive, Mairangi Bay, Auckland 0632', 'Ainsley Palairet', 'Founder and Director', 'ainsley@fixhr.co.nz', '0800 434 947', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique HR/employment-relations consultancy, Mairangi Bay office (also has Wellington/Lower Hutt offices outside Auckland - still under the 3-Auckland-site chain threshold). Founder and Director Ainsley Palairet confirmed via own-site structured data and bio page. Personal email confirmed on own site''s Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('FixHR'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('ainsley@fixhr.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Stow Austin Studio', 'Education', 'https://www.stowaustinstudio.co.nz', NULL, '323 Riddell Road, Glendowie, Auckland 1071', 'Kristy Austin', 'Co-Director', 'kristy@stowaustinstudio.co.nz', '021 440 088', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent dance school with 2 Auckland sites (Glendowie/St Heliers and Epsom - under the 3-site chain threshold). Co-Director Kristy Austin named directly on the studio''s own Contact page right next to her personal email (which is confirmed on the same own-site page, MX ok - mail.stowaustinstudio.co.nz). Caveat: the "Co-Director" title and the Glendowie street address were sourced from third-party listings (a PlaySport profile and a Yellow directory listing), not stated on the studio''s own site - worth a quick recheck before contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Stow Austin Studio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kristy@stowaustinstudio.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Woulfe Customs and Freight Ltd', 'Offices', 'https://wcfl.co.nz', NULL, 'Huia, Auckland', 'John Woulfe', 'Owner', 'john@wcfl.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent customs clearance/freight forwarding consultancy, single West Auckland office, not a chain. Named owner-operator John Woulfe confirmed via client testimonials on own site (wcfl.co.nz, "his present business"/"his Team") rather than an explicit stated title - worth a quick recheck of exact title before contact. Email confirmed via mailto link on own site, MX ok (Outlook/Microsoft 365). Copyright year 2026 on own site confirms current trading.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Woulfe Customs and Freight Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('john@wcfl.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'New Zealand School of Food and Wine Limited', 'Education', 'https://foodandwine.co.nz', NULL, 'Level 3, 104 Customs Street West, Viaduct, Auckland 1010', 'Celia Hay', 'Founder', 'admin@foodandwine.co.nz', '09 377 7961', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent NZQA-registered hospitality/culinary private training establishment, single Auckland CBD campus, trading since 1995, not a chain. Named Founder Celia Hay confirmed on own site''s About Us page and on her NZQA provider record. Email confirmed on own site''s Contact Us page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('New Zealand School of Food and Wine Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@foodandwine.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Strand Veterinarian', 'Clinic/Other', 'https://www.thestrandvet.co.nz', NULL, '1 Kenwyn Street, Parnell, Auckland (Textile Centre)', 'Dr Megan Alderson', 'Founder', 'timetocare@thestrandvet.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent single-site veterinary clinic, Parnell, not a corporate/consolidator chain. Named Founder Dr Megan Alderson confirmed on own site''s "Founder''s Journey" page (became a business owner in 2009). Email confirmed on own site''s homepage, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Strand Veterinarian'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('timetocare@thestrandvet.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ranfurly Dental Care', 'Clinic/Other', 'https://www.ranfurlydental.co.nz', NULL, '235 Manukau Road, Epsom, Auckland 1023', 'Sophia Ling', 'Dentist/Owner', 'info@ranfurlydental.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent single-site dental practice, Epsom, trading since 1991, not part of Lumino/Abano/Bupa Dental. Named dentist Sophia Ling confirmed on own site''s About Us page, which describes her as having "acquired" the practice (implying current owner, though not an explicit "owner" title - worth a quick recheck before contact). Email confirmed on own site''s homepage, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ranfurly Dental Care'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@ranfurlydental.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Draft NZ', 'Offices', 'https://www.draftnz.co.nz', NULL, '11/9 Freeman Way, Manukau City, Auckland', 'Peter Penisio', 'Founder and Managing Director', 'info@draftnz.co.nz', '+64 09 261 2694', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent recruitment/staffing agency, single Manukau City office, not a chain. Named Founder and Managing Director Peter Penisio confirmed via an HCAMag trade-press company profile; the firm''s own site shows only his first name in a client testimonial - role sourced from trade press, worth a quick recheck. Email and address confirmed on own site, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Draft NZ'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@draftnz.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Bay Skin Studio', 'Clinic/Other', 'https://bayskinstudio.co.nz', NULL, '27 Matipo Road, Mairangi Bay, Auckland 0630', 'Shantel Taylor', 'Owner (Registered Nurse)', 'appointments@bayskinstudio.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent owner-operated appearance-medicine/skin clinic, Mairangi Bay (also a small clinic in Waipu, Northland - outside Auckland, still under the 3-site chain threshold). Named Owner Shantel Taylor, RN, confirmed on own site. Email confirmed on own site''s contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Bay Skin Studio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('appointments@bayskinstudio.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Rogan Nash Architects', 'Offices', 'https://rogannash.com', NULL, '1/29 Surrey Crescent, Grey Lynn, Auckland 1021', 'Kate Rogan and Eva Nash', 'Directors', 'mail@rogannash.com', '09 361 2548', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique residential architecture/interiors practice, single Grey Lynn studio, not a chain. Named co-Directors Kate Rogan and Eva Nash (co-founded 2012) confirmed on own site. Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Rogan Nash Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('mail@rogannash.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Titirangi Rudolf Steiner School', 'Education', 'https://titirangi.steiner.school.nz', NULL, '5 Helios Place, Titirangi, Auckland', 'Melanie Ryder', 'Operations Manager', 'admin@titirangi.steiner.school.nz', '+64 9 817 4386', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. New Zealand''s only independent Steiner/Waldorf school, playgroup through high school, single Titirangi campus - distinct from the state-integrated Michael Park School (Ellerslie), not a chain. Named Operations Manager Melanie Ryder confirmed on own site''s Our Team page. Email confirmed on own site''s Contact Us page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Titirangi Rudolf Steiner School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@titirangi.steiner.school.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Return', 'Hospitality', 'https://returnrestaurant.com', NULL, '165 Ponsonby Road, Ponsonby, Auckland', 'Matt Lambert', 'Chef and Co-Owner', 'matt@return.nz', '09 883 7165', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Standout: brand-new (2026) restaurant from chef Matt Lambert and wife/co-owner Barbara Lambert (ex-The Musket Room, New York), named Cuisine''s New Restaurant of the Year 2026, single Ponsonby site. Named Chef/Co-Owner Matt Lambert confirmed on own site and via NZ Herald/Spinoff/Cuisine press coverage. Personal email confirmed on own site''s contact list, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Return'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('matt@return.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'One Plus One Communications', 'Offices', 'https://www.oneplusone.co.nz', 'approx 20+', 'Suite 4, Level 5/10 Madden Street, Auckland Central 1010', 'Kelly Bennett', 'Founder and Managing Director', 'kelly.bennett@oneplusone.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent PR/communications firm, single Auckland office (also Wellington/Sydney/Brisbane offices, all outside Auckland - still under the 3-Auckland-site chain threshold). Named Founder and Managing Director Kelly Bennett confirmed on own site with personal email. MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('One Plus One Communications'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kelly.bennett@oneplusone.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'CC Training Academy Limited', 'Education', 'https://ccta.co.nz', NULL, '83 Henderson Valley Road, Henderson, Auckland 0612', 'Teena Hireme', 'Chief Executive', 'info@ccta.co.nz', '0800 800 273', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent NZQA-registered private training establishment for workplace trades/health-and-safety training (working-at-heights, confined space, asbestos), Henderson training centre plus a Grafton head office (both Auckland, under the 3-site chain threshold), not a chain brand. Named Chief Executive Teena Hireme confirmed on own site''s Team page. Email confirmed on own site''s Contact Us page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('CC Training Academy Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@ccta.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Digital Arena Limited', 'Offices', 'https://digitalarena.co.nz', NULL, 'Building A, 14-22 Triton Drive, Rosedale, Auckland 0632', 'Neil McGowan', 'Director', 'contactus@digitalarena.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent Apple-focused IT managed-services firm, single Rosedale office, not a chain. Named Director Neil McGowan confirmed on own site''s About page (also named Founder/CEO via Campaign Brief trade press). Email confirmed on own site''s Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Digital Arena Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('contactus@digitalarena.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Sustainable Food Co', 'Hospitality', 'https://thesustainablefoodco.co.nz', NULL, 'Unit C2, 43A Linwood Avenue, Mount Albert, Auckland 1025', 'Amy Klitscher', 'Founder', 'hello@thesustainablefoodco.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent zero-waste corporate/event catering company, single Mt Albert site, NZ''s first carbon-tracked caterer per press (Sustainable Business Network award recognition 2021-2023), not a chain. Named Founder Amy Klitscher confirmed via multiple consistent press sources (RNZ, NZ Herald, Sustainable Business Network) - not stated on the own-site contact page itself, worth a quick recheck before contact. Email confirmed on own site''s Contact page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Sustainable Food Co'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@thesustainablefoodco.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Duggan Murphy', 'Offices', 'https://duggan-murphy.co.nz', NULL, '8A Robert Street, Ellerslie, Auckland 1051', 'Virginia Mills', 'Owner', 'virginia@duggan-murphy.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique family/property law firm, single Ellerslie office, not a chain. Named Owner Virginia Mills (has led the firm for 38 years) confirmed on own site''s About page with personal email. MX ok (sparkbusinessmail.co.nz).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Duggan Murphy'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('virginia@duggan-murphy.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Orangebox', 'Offices', 'https://orangebox.co.nz', NULL, '50 Tarndale Grove, Rosedale, Auckland 0632', 'Stephen Bennett and Thomas Subritzky', 'Co-Founders', 'info@orangebox.co.nz', '(09) 415-3699', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent marketing/communications/mailhouse-creative agency, single Rosedale office (also a Lower Hutt office, outside Auckland - still under the 3-Auckland-site chain threshold), not a chain. Named co-Founders Stephen Bennett and Thomas Subritzky confirmed on own site''s About page. Email confirmed on own site''s Contact Us page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Orangebox'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@orangebox.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Techtorium NZIIT', 'Education', 'https://www.techtorium.ac.nz', NULL, 'Level 3, 182 Broadway, Newmarket, Auckland 1023', 'Patrick Dowling', 'Managing Director', 'learn@techtorium.ac.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent NZQA-registered IT/computing private training establishment, confirmed single Newmarket campus (checked NZQA register, StudySpy, Study With New Zealand - no other NZ locations found), not a chain. Named Managing Director Patrick Dowling confirmed via a signed message on own site''s About page. Email confirmed on same page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Techtorium NZIIT'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('learn@techtorium.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Platinum Mortgages', 'Offices', 'https://www.platinummortgages.co.nz', 'approx 1-5', '190 Hibiscus Coast Highway, Red Beach, Auckland 0932', 'Angela Downie', 'Director, Financial Adviser', 'info@platinummortgages.co.nz', '0800 536 346', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent boutique mortgage advisory, not bank-tied and not a Loan Market/NZHL/Mortgage Lab franchise, single North Shore (Red Beach) office. Named Director Angela Downie confirmed on own site''s About Us page. Email confirmed on same page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Platinum Mortgages'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@platinummortgages.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Vivid Icon', 'Offices', 'https://vividicon.co.nz', NULL, '9 Laidlaw Way, East Tamaki, Auckland 2013', 'Shabbir Mohammed', 'Founder and Creative Director', 'sales@vividicon.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent branding/design studio, single East Tamaki office, not a chain. Named Founder and Creative Director Shabbir Mohammed confirmed on own site''s About page. Email confirmed on same page, MX ok (1stdomains.net.nz).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Vivid Icon'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sales@vividicon.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Alderman', 'Hospitality', 'https://aldermanhenderson.co.nz', NULL, '22 Alderman Drive, Henderson, Auckland', 'Donna Hutchins and Shaun Margan', 'Owners/Business Partners', 'info@aldermanhenderson.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent cafe/eatery in a heritage Henderson building, single site, self-described as "independently owned," not a chain. Named co-owners/business partners Donna Hutchins and Shaun Margan (~25 years'' industry experience each) confirmed via a The Denizen press feature. Email confirmed on own site, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Alderman'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@aldermanhenderson.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'CivilPlan Consultants Limited', 'Offices', 'https://civilplan.co.nz', NULL, 'Van Den Brink House, Level 1, 652 Great South Road, Manukau 2104', 'Mike Smith', 'Managing Director', 'info@civilplan.co.nz', '09 222 2445', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Civil engineering/planning/surveying consultancy, 2 Auckland offices (Manukau and Auckland CBD) - under the 3-site chain threshold, not a franchise/chain brand. Named Managing Director Mike Smith confirmed on own site''s Team page. Email confirmed on own site''s Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('CivilPlan Consultants Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@civilplan.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Eden Orthodontics', 'Clinic/Other', 'https://www.edenorthodontics.co.nz', NULL, '114 Dominion Road, Mt Eden, Auckland 1024', 'Dr Rachel Smith', 'Specialist Orthodontist', 'theteam@edenorthodontics.co.nz', '(09) 623-4104', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent single-site specialist orthodontic practice, Mt Eden, not consolidator-owned. Named Specialist Orthodontist Dr Rachel Smith confirmed on own site''s Meet the Team page, which implies she leads the practice ("I''m proud to lead an incredible team") though no explicit "owner" title is stated - worth a quick recheck before contact. Email confirmed on own site, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Eden Orthodontics'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('theteam@edenorthodontics.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Browne School of Art Ltd', 'Education', 'https://www.browne.school.nz', NULL, '194 Great North Road, Grey Lynn, Auckland 1021', 'Matthew Browne', 'Founder', 'info@browne.school.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent fine-arts school (painting/drawing year-long and short courses) since 2013, single Grey Lynn studio, not a chain. Named Founder Matthew Browne (painter and tutor) confirmed on own site''s About page. Email confirmed in own site''s footer, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Browne School of Art Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@browne.school.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Skeates Law Limited', 'Offices', 'https://www.skeateslaw.co.nz', NULL, '1/19 Edwin Street, Mount Eden, Auckland', 'Graeme Skeates', 'Director', 'graeme@skeateslaw.co.nz', '09 369 5230', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique property/trusts/wills/estate-planning law firm (trading as Skeates Simpson Law), single Mt Eden office, not a chain. Named Director Graeme Skeates, alongside co-Director Cheryl Simpson, confirmed on own site''s About page. Email confirmed on same page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Skeates Law Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('graeme@skeateslaw.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Happipuncture Clinic', 'Clinic/Other', 'https://happipuncture.co.nz', NULL, '512a East Coast Road, Windsor Park, Auckland 0630', 'Caren Chen', 'Founder and Director', 'contact@happipuncture.co.nz', '09 218 2992', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent acupuncture/TCM/allied-health clinic, 2 Auckland sites (Windsor Park and Northcote) - under the 3-site chain threshold, not a chain brand. Named Founder and Director Caren Chen confirmed on own site''s About/Team page. Email confirmed on same page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Happipuncture Clinic'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('contact@happipuncture.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'South Pacific College of Natural Medicine', 'Education', 'https://www.spcnm.ac.nz', NULL, '8 Arthur Street, Ellerslie, Auckland 1051', 'Robyn Carruthers', 'Chief Executive', 'enquiries@spcnm.ac.nz', '+64 9 579 4997', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent NZQA-registered naturopathy/natural-medicine college, single Ellerslie campus, not a chain. Named Chief Executive Robyn Carruthers confirmed on own site''s staff profiles page. Email confirmed on own site''s homepage and Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('South Pacific College of Natural Medicine'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('enquiries@spcnm.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Spacebar Design', 'Clinic/Other', 'https://spacebardesign.co.nz', NULL, '2/28 Porana Road, Wairau Valley, Auckland 0627', 'Anson Kong', 'Founder', 'info@spacebardesign.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent furniture/cabinetry design studio with a take-back sustainability programme, single Wairau Valley workshop, not a chain - 2025 David Awards Supreme Winner and Most Innovative Business. Named co-Founder Anson Kong (with co-founder Tim Lee) confirmed via NZBusiness.co.nz press coverage, corroborated by a customer review naming him on own site. Email confirmed on own site, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Spacebar Design'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@spacebardesign.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hot Butter Productions', 'Offices', 'https://hotbutterproductions.co.nz', NULL, '17a Himikera Avenue, Avondale, Auckland 1026', 'Dave Munn', 'Founder', 'dave@hotbutterproductions.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent digital marketing/content production studio, single Avondale office, not a chain. Named Founder Dave Munn confirmed on own site''s About page. Email confirmed on own site''s Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hot Butter Productions'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('dave@hotbutterproductions.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Kauri Bay', 'Hospitality', 'https://kauribay.co.nz', NULL, '777 Clevedon-Kawakawa Road, Clevedon, Auckland 2585', 'Ollie Ormond', 'Managing Director', 'events@kauribay.co.nz', '+64 9 298 7779', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Wedding/function venue, Clevedon (rebranded from "Kauri Bay Boomrock," which 301-redirects to the current site), single site, not a chain. Named Managing Director Ollie Ormond, who per his own-site bio expanded a family business by launching this venue, confirmed on own site''s Our Team page. Email confirmed on own site''s homepage, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Kauri Bay'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('events@kauribay.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Peter Diprose Architects', 'Offices', 'https://diprose.co.nz', NULL, '2 Mepal Place, Manukau, Auckland 2104', 'Dr Peter Diprose', 'Director', 'info@diprose.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent architecture practice, Manukau (South Auckland), not a chain. Named Director Dr Peter Diprose confirmed on own site''s Profile page. Email confirmed on own site''s Contact page, MX ok (Google Workspace). Site brands as "Peter Diprose Architects" but the copyright footer credits a different legal entity, "Whitford Architects Limited" - worth a quick recheck of the correct trading name before contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Peter Diprose Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@diprose.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Pie & Pinot', 'Hospitality', 'https://pieandpinot.co.nz', NULL, '405B Remuera Road, Remuera, Auckland 1050', 'Andrew Bell', 'Owner', 'info@pieandpinot.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent pie/wine eatery, single Remuera site, not a chain (owner''s daytime business, Cornwall Park Cafe/Bistro, is a separate brand, not a branch of this one). Named Owner Andrew Bell confirmed via a Cuisine.co.nz press feature. Email confirmed on own site, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Pie & Pinot'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@pieandpinot.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Paris Butter', 'Hospitality', 'https://parisbutter.co.nz', NULL, '166 Jervois Road, Herne Bay, Auckland 1011', 'Nick Honeyman and Zennon Wijlens', 'Co-Owners and Chefs', 'reservations@parisbutter.co.nz', '09 376 5597', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent fine-dining restaurant, single Herne Bay site, not a chain. Named co-Owners and Chefs Nick Honeyman and Zennon Wijlens confirmed on own site''s "Our People" page. Email confirmed via own site''s structured data, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Paris Butter'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('reservations@parisbutter.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'AM Architects', 'Offices', 'https://amarchitects.co.nz', NULL, '845 New North Road, Mt Albert 1025, Auckland', 'Mark Jolly and April Jolly', 'Directors', 'mark@amarchitects.co.nz', '022 413 9593', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent heritage/residential architecture practice, single Mt Albert office, not a chain. Named co-Directors Mark Jolly and April Jolly confirmed via the NZIA November 2025 practice directory and on own site''s Contact page. Email confirmed on same page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('AM Architects'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('mark@amarchitects.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ambler', 'Hospitality', 'https://www.amblerptchev.co.nz', NULL, '181 Point Chevalier Road, Point Chevalier, Auckland 1022', 'Matthieu Gosset and Julian Albe', 'Co-Owners', 'hello@amblerptchev.co.nz', '09 849 3615', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent all-day cafe/bistro, single Point Chevalier site, not a chain. Named co-Owners Matthieu Gosset and Julian Albe confirmed via a Concrete Playground review (one source spells the second name "Able" - worth a quick recheck before contact). Email confirmed on own site, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ambler'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@amblerptchev.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Crang Civil', 'Offices', 'https://crangcivil.co.nz', NULL, '1016A Great South Road, Penrose, Auckland', 'Vaughan Crang', 'Managing Director', 'info@crangcivil.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent civil/structural/geotechnical engineering consultancy, founded 2010, 2 Auckland offices (Penrose and Albany/North Shore per ACENZ) - under the 3-site chain threshold, not a chain brand. Named Managing Director Vaughan Crang confirmed on own site''s Meet the Team page. Email confirmed on own site''s homepage, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Crang Civil'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@crangcivil.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'JKF International Ltd', 'Offices', 'https://www.jkf.kiwi', NULL, 'Ranger House, 190 Jack Lachlan Drive, Beachlands, Auckland 2018', 'Jason Keane', 'Owner and Managing Director', 'jason@jkf.kiwi', '09 536 5361', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent international freight forwarder, single Beachlands office, founded 2014 (10th anniversary in 2024 per trade press), not a chain. Named contact Jason Keane confirmed on own site''s Contact page with personal email; "Owner and Managing Director" title sourced from a CBAFF trade directory listing rather than the own site itself, worth a quick recheck before contact. MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('JKF International Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('jason@jkf.kiwi'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Proctor & Associates Chartered Accountants', 'Offices', 'https://www.paca.co.nz', NULL, 'Unit 204, Level 1, 387 Tamaki Drive, St Heliers, Auckland 1071', 'John Proctor', 'Partner, CA', 'john@paca.co.nz', '09 575 7222', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique chartered accounting practice, single St Heliers office, not a chain (not an SBA franchise branch, which also operates in this suburb). Named Partner John Proctor, CA (20+ years in chartered accountancy) confirmed on own site''s Meet the Team page. Personal email confirmed via mailto link on same page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Proctor & Associates Chartered Accountants'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('john@paca.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Gail Cowan Management', 'Offices', 'https://gcm.co.nz', 'approx 7', '7a Scanlan Street, Grey Lynn, Auckland 1021', 'Gail Cowan', 'Actor''s Manager & Co-Owner', 'gail@gcm.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent actors'' talent agency since 1983, single Grey Lynn office, not a chain. Named Actor''s Manager and Co-Owner Gail Cowan confirmed with personal email on own site''s full team/contact page. MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Gail Cowan Management'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('gail@gcm.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Lewis Mortimer Law Limited', 'Offices', 'https://www.lewismortimer.co.nz', NULL, '39 Anzac Road, Browns Bay, Auckland 0630', 'Rowena Lewis and Katie Mortimer', 'Directors', 'office@lewismortimer.co.nz', '09 479 5344', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique law firm, single Browns Bay office, not a chain. Named co-Directors Rowena Lewis and Katie Mortimer confirmed on own site''s About Us page. Email confirmed on own site''s homepage, MX ok (Spark Business Mail).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Lewis Mortimer Law Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@lewismortimer.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Allan Chartered Accounting Ltd', 'Offices', 'https://www.allanca.co.nz', 'approx 5', '51 Fitzwilliam Drive, Torbay, Auckland 0630', 'David Allan', 'Director, CA', 'david@allanca.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique chartered accounting practice, single Torbay office, not a chain (a different entity from a previously-dropped "Chapmans and Allan Chartered Accounting" candidate). Named Director David Allan, CA, confirmed on own site''s About/Team page. Email confirmed via raw HTML of own site, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Allan Chartered Accounting Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('david@allanca.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Face Place', 'Clinic/Other', 'https://thefaceplace.co.nz', NULL, 'Level 1, 10 Northcroft Street, Takapuna 0622', 'Dr Jenni Irvine', 'Owner & Medical Director', 'info@thefaceplace.co.nz', '0800 267 633', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent medispa/cosmetic-medicine clinic founded 2001, 2 Auckland sites (Takapuna and Auckland CBD/Quay Street) - under the 3-site chain threshold, not a chain brand. Named current Owner & Medical Director Dr Jenni Irvine confirmed on own site''s About Us/team page (original founder Dr Catherine Stone is no longer named - business has since changed ownership). Email confirmed on own site''s Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Face Place'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@thefaceplace.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Designers'' Collection', 'Offices', 'https://designerscollection.co.nz', NULL, 'The Foundation, 8 George Street, Newmarket, Auckland 1023', 'Rod Hanna', 'Owner', 'rod@designerscollection.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent custom-furniture design/manufacturing business since 1986, single Newmarket showroom/design studio, not a chain. Named Owner Rod Hanna confirmed via an ArchiPro press profile; the firm''s own site lists him only as "Rod" under Contact Information without a stated title, so the role is press-sourced - personal email confirmed on own site''s Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Designers'' Collection'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('rod@designerscollection.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'JDW Chartered Accountants Limited', 'Offices', 'https://www.jdw.co.nz', NULL, '127 Main Highway, Ellerslie, Auckland 1051', 'Serena Irving', 'Director', 'serenai@jdw.co.nz', '09 526 9681', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique chartered accounting practice, single Ellerslie office, not a chain. Named Director Serena Irving confirmed with personal email on own site''s Our Directors page. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('JDW Chartered Accountants Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('serenai@jdw.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Torque Digital', 'Offices', 'https://torquedigital.com', 'approx 10', '8 Collard Place, Henderson, Auckland 0610', 'Kris Hassett and Liam Talbot', 'Directors', 'sales@torquedigital.com', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent large-format/retail-execution commercial print company founded 2008, single Henderson site, not a chain. Named co-Directors Kris Hassett and Liam Talbot confirmed on own site''s full team page (10 named staff). Email confirmed on own site''s Contact Us page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Torque Digital'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sales@torquedigital.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Fantail & Turtle Limited', 'Hospitality', 'https://www.fantailandturtle.co.nz', 'approx 20-30', 'Smales Farm, 72 Taharoto Road, Takapuna, Auckland', 'Travis Field', 'Owner', 'hello@fantailandturtle.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent whanau-owned bar/eatery/functions venue at Smales Farm, not a chain. Named Owner Travis Field (and GM James Wakefield) sourced via Big Buddy Foundation charity-partner page and Concrete Playground press - not stated on own site itself, worth a quick recheck. Email confirmed on own site''s Contact page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Fantail & Turtle Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@fantailandturtle.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Sumi', 'Hospitality', 'https://www.sumi.nz', NULL, 'Shed 2, City Works Depot, 90 Wellesley Street West, Auckland Central, Auckland', 'Jason Lee', 'Chef/Owner', 'hello@sumi.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. New (2025) independent Japanese restaurant at City Works Depot, named one of NZ Herald''s best new Auckland openings of 2025. Chef-owner Jason Lee named via NZ Herald/Denizen press - not explicit on own site, worth a quick recheck. Email confirmed on own site''s Contact page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Sumi'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@sumi.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ardmore Helicopters Ltd', 'Education', 'https://ardmore-helicopters.pages.dev', 'approx 5', 'Ardmore Aerodrome, Ardmore, Auckland 2582', 'Frank Parker', 'Owner / Director', 'info@chopper.co.nz', '09 298 1899', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent CAA Part 141 helicopter flight-training school est. 1996, single site at Ardmore, not a chain. Owner/Director Frank Parker named on own site''s About page, which also publishes the email directly. MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ardmore Helicopters Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@chopper.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'North Shore Aero Club (Inc)', 'Education', 'https://nsac.co.nz', 'approx 10-15', '300 Postman Road, Dairy Flat, Auckland 0794', 'John Punshon', 'CEO', 'info@nsac.co.nz', '09 426 4273', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent flight-training club/school, single site at Dairy Flat, not a chain. Named CEO John Punshon (plus CFI Daryl Gillett, President Brent Hempel) on own site''s Staff page. Email decoded from own site''s Cloudflare-obfuscated mailto data (not guessed - same address repeats across Management/Instructors/Admin sections). MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('North Shore Aero Club (Inc)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@nsac.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Auckland Aero Club', 'Education', 'https://www.aac.org.nz', 'approx 10-15', '500 Harvard Lane, Ardmore, Papakura 2582, Auckland', 'Gavin Weir', 'Chief Flying Instructor', 'flightdesk@aac.org.nz', '+64 9 299 8590', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent flight-training club/school, single site at Ardmore, not a chain. CFI Gavin Weir named with role on own site''s Instructors page; email confirmed published on own homepage. MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Auckland Aero Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('flightdesk@aac.org.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Auckland Yoga Academy', 'Education', 'https://yoga.co.nz', NULL, '190 Federal Street, Auckland CBD, Auckland 1010', 'Peter Nilsson', 'Founder / Director', 'yoga@yoga.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent yoga studio and 200/800-hour teacher-training provider, est. 1991, single CBD site, not a chain. Founder/Director Peter Nilsson named on own site''s teachers page. Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Auckland Yoga Academy'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('yoga@yoga.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Sala Studio', 'Education', 'https://sala.studio', NULL, '48 Brown Street, Ponsonby, Auckland 1021', 'Sarah Lindsay', 'Founder', 'hello@sala.studio', '09 888 0667', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent yoga/pilates/barre studio running its own 200-hour yoga teacher-training programme, single Ponsonby site, not a chain. Founder Sarah Lindsay named on own site as the trainer who facilitates the teacher training; email confirmed on own site''s Contact page, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Sala Studio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@sala.studio'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Vida Flores', 'Education', 'https://vidaflores.co.nz', NULL, '12 McColl Street, Newmarket, Auckland 1023', 'Davina Prankerd', 'Founder', 'flowers@vidaflores.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent floral design studio running its own Flower School training classes from its own Newmarket premises, est. 2000, single site, not a chain. Founder Davina Prankerd named on own site. Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Vida Flores'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('flowers@vidaflores.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'EXCEL School of Performing Arts', 'Education', 'https://www.excel.ac.nz', NULL, '20 Portage Road, Avondale, Auckland 0600', 'Deborah Knight', 'Principal', 'deborah@excel.ac.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent performing-arts school (music/dance/drama), est. 1994, single Avondale campus, not a chain. Current Principal Deborah Knight named on own site''s Our Team page with personal email (succeeded founding Principal John Knight, now Academic Manager - checked to confirm current, not stale, leadership). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('EXCEL School of Performing Arts'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('deborah@excel.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'MoveArt Pilates Studio', 'Clinic/Other', 'https://www.moveart.me', NULL, '149 Marua Road, Mount Wellington, Auckland', 'Liz Brookes', 'Founder', 'studio@moveart.me', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent owner-operated reformer Pilates studio, single Mt Wellington site, not a chain. Founder Liz Brookes (certified BASI Pilates instructor/somatic educator) named on own site. Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('MoveArt Pilates Studio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('studio@moveart.me'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Altura Coffee Company', 'Hospitality', 'https://www.alturacoffee.co.nz', NULL, '23 Douglas Alexander Parade, Rosedale, Auckland', 'Chris White', 'Founder / Master Roaster', 'info@alturacoffee.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent specialty coffee roastery with its own cafe, est. 1991, single North Shore site, not a chain. Founder/Master Roaster Chris White named on own site''s Altura Difference page. Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Altura Coffee Company'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@alturacoffee.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Lloyd Stevenson Boatbuilders Ltd', 'Offices', 'http://lloydstevensonyachts.co.nz', NULL, '10 Ra Ora Drive, East Tamaki, Auckland', 'Lloyd Stevenson', 'Founder', 'info@lsb.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent custom composite/timber boatbuilder (racing/cruising yachts, motor yachts, superyacht tenders), founded 1980s, single East Tamaki yard, not a chain. Named contact "Lloyd" on own site''s Contact page matches founder Lloyd Stevenson per a trade job-listing profile - exact current title not stated on own site, worth a quick recheck. Email confirmed on own site (lsb.co.nz address), MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Lloyd Stevenson Boatbuilders Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@lsb.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Martin Davidson & Associates', 'Offices', 'https://www.martindavidson.co.nz', NULL, '38 Leamy Way, Karaka, Auckland 2578', 'Martin Thomas', 'Managing Director', 'office@martindavidson.co.nz', '09 294 6262', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent accounting/tax/trust advisory firm, single Karaka office, not a chain - fresh South Auckland growth-area suburb for this campaign. Named Managing Director Martin Thomas confirmed on own site''s About Us page. Office email confirmed on own site''s Contact Us page, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Martin Davidson & Associates'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@martindavidson.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Milford Optometrists', 'Clinic/Other', 'https://www.milfordoptometrists.co.nz', NULL, '155 Kitchener Road, Milford, Auckland 0620', 'Melissa Hay', 'Optometrist / Owner', 'info@milfordoptometrists.co.nz', '09 489 4797', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent single-site optometry practice, not Ocula Group/consolidator-owned. Owner-optometrist Melissa Hay named on own site''s About page (practice owner since joining in 2003). Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Milford Optometrists'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@milfordoptometrists.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Computer Services Ltd', 'Offices', 'https://computerservices.co.nz', NULL, '118 Bush Road, Albany, Auckland 0630', 'Alex Locatelli', 'Founder / Director / CTO', 'helpdesk@computerservices.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent IT managed-services/support firm, three-generation family business, 100% locally owned, single Albany office, not a chain. Named Founder/Director/CTO Alex Locatelli confirmed on own site. Email confirmed on own site (protected mailto link, not guessed), MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Computer Services Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('helpdesk@computerservices.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Finch Mortgages', 'Offices', 'https://www.finchmortgages.co.nz', NULL, '17a Marlene Avenue, Te Atatu South, Auckland 0610', 'Mukhtar Kiyani', 'Founder / Director / Principal Adviser', 'Mukhtar@finchmortgages.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent mortgage brokerage with a fixed physical office (not a Loan Market/NZHL/Mortgage Lab franchise), single Te Atatu South site. Named Founder/Director Mukhtar Kiyani confirmed on own site with personal email. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Finch Mortgages'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('Mukhtar@finchmortgages.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Vertical Adventures', 'Clinic/Other', 'https://verticaladventures.co.nz', NULL, '5A Waikaukau Road, Glen Eden, Auckland', 'Darrin Worsfold', 'Owner / Founder', 'info@verticaladventures.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent indoor rock-climbing/bouldering gym, single Glen Eden site, not a chain - fresh fitness-niche angle for this run. Owner/Founder Darrin Worsfold (NZOIA-registered instructor, sole owner after buying out a former partner) confirmed on own site. Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Vertical Adventures'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@verticaladventures.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Yacht Training', 'Education', 'https://yachttraining.co.nz', NULL, 'Westhaven Marina, Auckland 1011', 'Laura Lowther', 'Owner, Principal & Lead Instructor', 'contact@yachttraining.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent IYT-certified sailing/learn-to-sail school since 1998, single Westhaven Marina site, not a yacht club or chain - part of the same aviation/marine training vein as the Ardmore flight schools added earlier this run. Named Owner/Principal Laura Lowther confirmed on own site. Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Yacht Training'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('contact@yachttraining.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Alliance Architecture Ltd', 'Offices', 'https://www.alliancearchitecture.co.nz', NULL, 'Suite 4, Level 2, WINPAC House, 2 Waipareira Avenue, Henderson, Auckland', 'Julie Evans', 'Director / Architectural Designer', 'office@allarch.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent boutique residential architecture practice formed 2013, single Henderson office, not a chain. Named Director Julie Evans (plus co-Director/Operations Manager Susi Thomson) confirmed on own site''s About Us page. Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Alliance Architecture Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@allarch.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Marshall Funeral Directors', 'Clinic/Other', 'https://marshallfunerals.co.nz', NULL, 'Unit C3, The Park, 710 Great South Road, Manukau City, Auckland', 'Colin G. Marshall', 'Managing Director / Funeral Director', 'marshall.funerals@xtra.co.nz', '09 266 9912', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent family-owned funeral home, single Manukau site, not a Propel Funeral Partners-style consolidator (prior batches dropped several funeral homes on that ownership issue). Named Managing Director Colin G. Marshall confirmed on own site. Free-mail email (xtra.co.nz) but genuinely the address published in the site''s own footer, not guessed - MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Marshall Funeral Directors'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('marshall.funerals@xtra.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Micius Consultants', 'Offices', 'https://www.micius.co.nz', NULL, '1/33A Anzac Street, Takapuna, Auckland 0622', 'Benson Zhang', 'Director / Structural Engineer', 'Benson.Zhang@micius.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent civil/structural engineering consultancy, single Takapuna office, not a chain. Three named Directors (Benson Zhang, Matthew Yu, Han Tong) each with a personal email confirmed on own site. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Micius Consultants'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('Benson.Zhang@micius.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Miann', 'Hospitality', 'https://miannchocolatefactory.com', NULL, '57 Fort Street, Auckland CBD, Auckland', 'Brian Campbell', 'Founder / Pastry Chef', 'brian@miann.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent dessert restaurant/patisserie and chocolate factory, 2 Auckland sites (Britomart + Ponsonby, after the former Morningside site closed) under the chain threshold. Named Founder Brian Campbell (with wife/co-founder Roselle Campbell) confirmed on own site, personal email. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Miann'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('brian@miann.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Garry Pollak & Co', 'Offices', 'https://www.garrypollak.com', NULL, 'Level 14, 57 Fort Street, Auckland CBD, Auckland', 'Garry Pollak', 'Founder / Barrister & Solicitor', 'gpollak@garrypollak.co.nz', '09 302 2117', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent boutique employment-law specialist firm since 1989, single Fort Street office, not a chain. Named Founder Garry Pollak confirmed on own site''s Contact page with personal email. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Garry Pollak & Co'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('gpollak@garrypollak.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Nicola Manning Design Limited', 'Offices', 'https://nmdesign.co.nz', NULL, '41 Upland Road, Remuera, Auckland 1050', 'Nicola Manning', 'Principal Designer / Director', 'hello@nmdesign.co.nz', '09 523 0108', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent boutique interior-design studio since 2002, single Remuera studio (appointment-only, confirmed physical address), not a chain. Named Principal Designer Nicola Manning confirmed on own site. Email confirmed on own site''s Contact page, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Nicola Manning Design Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@nmdesign.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Urban Physio Limited', 'Clinic/Other', 'https://www.theurbanphysio.co.nz', NULL, '76 Jervois Road, Ponsonby, Auckland 1011', 'Catherine Royce', 'Director / Owner', 'info@theurbanphysio.co.nz', '09 216 7799', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent boutique physiotherapy clinic est. 2017, single Ponsonby site, not a consolidator chain. Named Director/co-Owner Catherine Royce confirmed via the NZ Companies Office register (not stated on own site itself - worth a quick recheck). Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Urban Physio Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@theurbanphysio.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'GVW Accountancy', 'Offices', 'https://www.gvwaccountancy.nz', NULL, 'Level 3, 110 Symonds Street, Grafton, Auckland 1010', 'Nigel Wilde', 'Director', 'office@gvwaccountancy.nz', '09 520 1055', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent boutique chartered accounting practice, 2 Auckland offices (Grafton + Newmarket) under the chain threshold, not a chain. Named Director Nigel Wilde (plus co-Director Luke van den Hurk) confirmed on own site with a direct-dial number. Office email confirmed on own site''s Contact Us page, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('GVW Accountancy'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@gvwaccountancy.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Truth or Dare', 'Hospitality', 'https://truthordarebar.com', NULL, 'Snickel Lane, 9/23 Customs Street East, Auckland CBD, Auckland 1010', 'Theo Tjandra', 'Founder', 'truthordarebar@gmail.com', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent cocktail bar opened 2025 by award-winning bartender Theo Tjandra (2025 Lewisham Awards Best Bartender), named Founder confirmed on own site. Free-mail (Gmail) address but it is the one the business itself publishes on its own site for press/general enquiries. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Truth or Dare'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('truthordarebar@gmail.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Est.1901', 'Hospitality', 'https://www.est1901.com', NULL, '224 Ponsonby Road, Auckland', 'Evelin Stjepanek', 'Owner', 'bar@est1901.com', '09 360 1901', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent cocktail and wine bar on Ponsonby Road, single site, not a chain. New part-owner Evelin Stjepanek named via a Denizen press profile (became business partner with existing owners March 2026; exact title/ownership split not explicit on own site, worth a quick recheck). Email confirmed directly on own site''s Contact section, MX ok (Spark Business Mail).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Est.1901'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('bar@est1901.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Passage Rock Wines', 'Hospitality', 'https://passagerock.co.nz', NULL, '438 Gordons Road, Waiheke Island, Auckland', 'David and Veronika Evans-Gander', 'Owners', 'info@passagerock.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent boutique winery + restaurant on Waiheke Island (within Auckland region), single site, multi-generational family-run since 1993, not a chain. Named on own site''s Our Story page, which describes the couple as having bought the property and run the estate - no explicit "Owner" title string used, worth a quick recheck of exact role before contact. Own site also shows a separate bistro-bookings Gmail address; the footer''s general-contact address was used instead. MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Passage Rock Wines'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@passagerock.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Carbon Method CrossFit', 'Clinic/Other', 'https://carbonmethodcrossfit.co.nz', NULL, '3 George Street, Mount Eden, Auckland', 'Mark Holyoake and Mellissa Teh', 'Owner/Head Coach & Owner/General Manager', 'hello@carbonmethodcrossfit.co.nz', '021 157 1136', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent CrossFit affiliate box, single Mt Eden site, not a chain. Both owners named with explicit roles on own site''s Coaches page. Email confirmed on own site''s Contact page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Carbon Method CrossFit'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@carbonmethodcrossfit.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'CrossFit Affinity', 'Clinic/Other', 'https://www.crossfitaffinity.co.nz', NULL, '190 Jack Lachlan Drive, Beachlands, Auckland 2018', 'Troy Newton and Claire Newton', 'Owner & Head Coach / Owner', 'info@crossfitaffinity.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent CrossFit affiliate box in Pine Harbour Marina business park, Beachlands, single site, not a chain. Both owners named with role on own site homepage, email confirmed same page. MX ok (Outlook/Microsoft 365). Shares a street address with JKF International (already in this file) - same business park, different unit, not a duplicate.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('CrossFit Affinity'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@crossfitaffinity.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ouzo', 'Hospitality', 'https://www.ouzoresto.co', NULL, '40 Hurstmere Road, Takapuna, Auckland 0622', 'Leisha Jones', 'Owner', 'hello@ouzoresto.co', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Brand-new (opened 26 Nov 2026) independent Greek-inspired restaurant in Takapuna, single site, not a chain. Owner Leisha Jones named via I Love Takapuna press feature (not stated on own site itself, worth a quick recheck). Executive chef also helms a separate sister-brand restaurant (Mama, Newmarket) under the same team - a different brand name, not treated as a second Ouzo site. Email confirmed on own site''s Contact page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ouzo'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@ouzoresto.co'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Agnes', 'Hospitality', 'https://agnes.co.nz', NULL, '98 Hinemoa Street, Birkenhead, Auckland', 'Fran and Aaron Mazza-Carson', 'Owners/Operators', 'info@agnes.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent wine bar/bistro in a former Hellaby''s butchery, single Birkenhead site, not a chain, reviewed Feb 2026. Owners Fran and Aaron Mazza-Carson named via The Denizen press (not stated on own site itself, worth a quick recheck). Email confirmed on own site, MX ok (Google Workspace). Note: this name was considered earlier in this run''s batch notes as a bare "cafe" with no named contact and held back as B-grade - this is new, stronger information (named owners + own-site email) superseding that earlier note; no actual insert for it existed before now.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Agnes'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@agnes.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Water Boy', 'Hospitality', 'https://www.waterboystheliers.co.nz', NULL, '413 Tamaki Drive, St Heliers, Auckland', 'Paddy (Patrick) Kean and Victoria Blake', 'Owners', 'thirsty@waterboystheliers.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. New (2026) independent coastal pub/restaurant on the St Heliers waterfront, not a chain. Named owners confirmed via Stuff/The Denizen/Urban List press (the couple also owns a second venue, The Corner in Remuera, since 2016 - 2 Auckland sites total, under the chain threshold; The Corner is not already in docs/db under any name checked). Email confirmed on own site''s mailto link, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Water Boy'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('thirsty@waterboystheliers.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'CrossFit Birkenhead', 'Clinic/Other', 'https://crossfitbirkenhead.co.nz', NULL, '22 Mokoia Road, Birkenhead, Auckland', 'Paul Davies', 'Owner + Head Coach', 'info@crossfitbirkenhead.co.nz', '021 784 988', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent CrossFit affiliate box, opened 2009 (North Shore''s first), single site, not a chain. Named Owner + Head Coach Paul Davies confirmed on own site''s Coaches page, matching an NZ Herald feature. Email confirmed on own site homepage. MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('CrossFit Birkenhead'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@crossfitbirkenhead.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'CrossFit Daedalus', 'Clinic/Other', 'https://crossfitdaedalus.co.nz', NULL, '8/18 Hannigan Drive, St Johns, Auckland 1072', 'Marc Gordon', 'Coach (listed as Owner on CrossFit.com''s official affiliate directory)', 'info@crossfitdaedalus.co.nz', '021 235 6533', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent CrossFit affiliate box, single St Johns site, not a chain. Named on own site''s Coaches page as "CrossFit Coach | Strength & Powerlifting"; ownership role sourced from CrossFit.com''s official affiliate directory rather than own site - worth a quick recheck of exact title. Email decoded from own site''s Cloudflare-obfuscated mailto (not guessed). MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('CrossFit Daedalus'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@crossfitdaedalus.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Elan Insurance (R. & B. Pykett Ltd)', 'Offices', 'https://elan-insurance.squarespace.com', 'approx 5-15', '1 George Street, Newmarket, Auckland 1023', 'Richard Pykett', 'Founder & Adviser', 'richard.pykett@elan.co.nz', '09 268 4140', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices (insurance broker). Independent family-owned insurance brokerage, trading as Elan Brokers since 1992, single Newmarket site, not a chain. Named Founder & Adviser Richard Pykett confirmed on own site''s Our Team page (elan-insurance.squarespace.com/our-team). Email on own site, MX ok (outlook). No cleaning-contract hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Elan Insurance (R. & B. Pykett Ltd)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('richard.pykett@elan.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'First Hand Property Management Ltd', 'Offices', 'https://www.firsthand.co.nz', 'approx 5-15', 'St Leonards Road, Mt Eden, Auckland', 'Valeria Burrows', 'Co-founder', 'office@firsthand.co.nz', '09 631 7196', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices (property management). Independent, founder-run residential property management firm, single Mt Eden site, not a chain/franchise (distinct from Ray White/Harcourts/Bayleys/Barfoot & Thompson property management arms). Named Co-founder Valeria Burrows confirmed on own site''s About page (firsthand.co.nz/about); role cross-referenced against a OneRoof.co.nz listing describing her as Owner/Property Manager. Email on own site''s Contact page, MX ok (Google Workspace). No cleaning-contract hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('First Hand Property Management Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@firsthand.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Auckland Drum School', 'Education', 'https://aucklanddrumschool.co.nz', NULL, '1 Pollen Street, Grey Lynn, Auckland 1021', 'Ryan Carroll', 'Director', 'ryan@akds.co.nz', '021 425 226', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent music school with its own Grey Lynn teaching premises, single site, not a chain. Named Director Ryan Carroll confirmed on own site''s Contact page. Email on own site, MX ok (Google Workspace). No cleaning-contract hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Auckland Drum School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('ryan@akds.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Modern Music Learning', 'Education', 'https://modernmusiclearning.co.nz', NULL, '2 Sanders Avenue, Takapuna, Auckland 0630', 'Peter Hickman', 'Founder / Owner-Director', 'contact@modernmusiclearning.co.nz', '09 281 2493', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent music school, Takapuna teaching premises, not a chain (site mentions serving Auckland City as well as Takapuna - worth a quick recheck it is one premises, not 2 separate sites, though that would still be under the chain threshold either way). Named Founder/Owner-Director Peter Hickman confirmed on own site''s About page. Email on own site, MX ok (Google Workspace). No cleaning-contract hint found.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Modern Music Learning'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('contact@modernmusiclearning.co.nz'));

-- ===== B-GRADE (no named contact / directory-only email) =====

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Pakuranga Golf Club', 'Hospitality', 'https://www.pakurangagolf.co.nz', NULL, '199 Botany Road, Golflands, Auckland 2013', NULL, NULL, 'admin@pakurangagolf.co.nz', '09 534 3818', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent golf club with its own Greenside Function Centre (10-200 guest weddings/events), single club, not a chain. Email confirmed on own site''s Bar & Function Centre / Contact Us pages, MX ok. No named Functions/Clubhouse Manager findable on own site - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Pakuranga Golf Club'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@pakurangagolf.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Seafield School of English', 'Education', 'https://seafield.ac.nz', NULL, 'Level 4, 99 Albert Street, Auckland CBD, Auckland 1010', NULL, NULL, 'study@seafield.ac.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent NZQA-registered English-language school, single Auckland CBD site. Email and address confirmed on own site (seafield.ac.nz, mailto: link repeated on homepage and About page), site shows a recent dateModified confirming current trading. MX ok (Outlook/Microsoft 365). No named principal/director found on own site - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Seafield School of English'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('study@seafield.ac.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Bracu', 'Hospitality', 'https://bracu.co.nz', NULL, '49 Main Road, Bombay, Auckland', NULL, NULL, 'events@bracu.co.nz', '09 236 1030', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Fine-dining restaurant + wedding/corporate events venue at Simunovich Olive Estate, Bombay (south Auckland fringe) - Pavilion/Velarium function spaces, cap 100-190. Family-owned (Simunovich family), single site. events@bracu.co.nz confirmed via own site https://bracu.co.nz, MX ok (Google Workspace). No current named manager/director found - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Bracu'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('events@bracu.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Hello Sailor', 'Hospitality', 'https://www.hellosailor.co.nz', NULL, 'Half Moon Bay Marina, East Auckland', NULL, NULL, 'manager@hellosailor.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Waterfront restaurant/bar at Half Moon Bay Marina, East Auckland - single site. manager@hellosailor.nz confirmed via own site https://www.hellosailor.co.nz, MX ok (Outlook/Microsoft 365). Role-based address, no named venue manager found - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Hello Sailor'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('manager@hellosailor.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Premium IT', 'Offices', 'https://www.premiumit.co.nz', 'approx 2-9', 'Building 1, Unit B, 15 Accent Drive, East Tamaki, Auckland 2013', NULL, NULL, 'hello@premiumIT.co.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Offices. East Tamaki managed-IT/cloud VoIP firm, real office premises (GoodFirms lists 2-9 staff). Email published on own site (premiumit.co.nz/contact), MX ok. No named decision-maker found - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Premium IT'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@premiumIT.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Business Buddy Chartered Accountants (JP Associates Ltd)', 'Offices', 'https://businessbuddy.co.nz', 'approx 5-10', '2 Birmingham Road, East Tamaki, Auckland 2013', NULL, NULL, 'info@jpassociates.co.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Offices. East Tamaki chartered accounting practice (trades as Business Buddy), own office premises. Email published on own site (businessbuddy.co.nz/contact and /team), MX ok (Outlook). No named director/partner confirmed as this entity''s current principal - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Business Buddy Chartered Accountants (JP Associates Ltd)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@jpassociates.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Atea College', 'Education', 'https://ateacollege.com', NULL, '21 Domain Road, Panmure, Auckland', 'Eunice Hall', 'Principal', 'admin@ateacollege.com', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent single-site Christian school in Panmure (formerly Carey College, renamed Atea College), not part of a multi-site trust. Email admin@ateacollege.com confirmed on own site (mailto: link), MX ok (Google Workspace). Principal Eunice Hall named only via a Wikipedia infobox (not the school''s own About/staff page, which lists no titles) - capped at B pending reconfirmation of the name directly with the school before contact.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Atea College'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@ateacollege.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Early Explorers Childcare Centre', 'Education', 'https://earlyexplorers.co.nz', NULL, '1836-1848 Great North Road, Avondale, Auckland', NULL, NULL, 'office@earlyexplorers.co.nz', '09 820 8980', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Education. ERO-confirmed privately owned and operated ECE centre, single Avondale site ("family owned and operated centre"). Email confirmed on own site, MX ok (Outlook/Microsoft 365). No named owner/director found on own site - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Early Explorers Childcare Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('office@earlyexplorers.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'SO Fitness', 'Clinic/Other', 'https://sofitness.co.nz', NULL, 'Lower Lobby, 2 Princes Street, Auckland CBD', NULL, NULL, 'admin@sofitness.co.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent Pilates studio, single CBD site. Co-founders named only as first names on own site (no confirmed full surname+role combo) - capped at B. Email confirmed via mailto: link in raw HTML of own site, MX ok (Google/Zoho).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('SO Fitness'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@sofitness.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Growing Younger / BodyFit Physiotherapy', 'Clinic/Other', 'https://growingyounger.co.nz', 'approx 5-10', '6/194 Moore Street, Howick, Auckland', 'Alex Blazhevskyiy', 'Co-Founder & Physiotherapist', 'alex@bodyfitphysio.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Standout: boutique over-40s fitness/physio studio, winner of the Innovation Award at the NZ Fitness Awards (Nov 2020, per East Auckland Times coverage). Own single-site premises, Howick. Co-founder Alex Blazhevskyiy (physiotherapist) named on own site''s About page; personal email published on own site''s Contact page, MX ok (Google Workspace). Not a chain.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Growing Younger / BodyFit Physiotherapy'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('alex@bodyfitphysio.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Westminster Christian School', 'Education', 'https://www.westminster.school.nz', NULL, '31 Westminster Gardens, Unsworth Heights, Auckland 0632', 'Sandra Jacobs', 'Principal', 'admin@westminster.school.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent single-site Christian school, Unsworth Heights (North Shore). Principal Mrs Sandra Jacobs named on own site (westminster.school.nz/from-the-principal), email published on same page, MX ok (Proofpoint).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Westminster Christian School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@westminster.school.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'City Impact Church School', 'Education', 'https://www.cityimpactchurch.school.nz', NULL, '794 East Coast Road, Oteha, Auckland 0630', 'Darrell Parratt', 'Principal', 'school@cityimpactchurch.school.nz', '09 477 0302', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent Christian school (Years 1-13), single site, North Shore (Oteha/Albany). Principal Darrell Parratt (since 2007) named on own site leadership page and Education Counts. Email published on own site''s contact page, MX ok (Outlook).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('City Impact Church School'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('school@cityimpactchurch.school.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Patricia Rowley Dance Studio', 'Education', 'https://www.patriciarowleydancestudio.co.nz', NULL, '453b Glenfield Road, Glenfield, Auckland 0629', 'Patricia Rowley', 'Founder, Director and Principal Teacher', 'theatrical@xtra.co.nz', '09 444 9913', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent theatrical/performing-arts dance studio operating since the early 1970s, own Glenfield studio. Founder/Director/Principal Teacher Patricia Rowley explicitly named with that role on own site''s About page; email confirmed on own site, MX ok. Free-mail address (xtra.co.nz) but it is the address the business itself publishes.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Patricia Rowley Dance Studio'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('theatrical@xtra.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Epic Beer', 'Hospitality', 'https://epicbeer.com', NULL, '230B Neilson Street, Onehunga, Auckland', 'Luke Nicholas', 'Founder', 'contact@epicbeer.com', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent craft brewery + taproom, single site (Onehunga - production and taproom on the same premises). Founder Luke Nicholas named on own site About Us page, email confirmed on same site''s Contact Us section, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Epic Beer'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('contact@epicbeer.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Mor Bakery', 'Hospitality', 'https://morbakery.co.nz', NULL, '158 Remuera Road, Remuera, Auckland 1050', 'Kelsie Culpan', 'Co-Owner', 'hello@morbakery.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent patisserie/bakery with its own retail + production premises, single site (pivoted from delivery-only to one bricks-and-mortar store per press coverage). Co-owner Kelsie Culpan named via press (nzbusiness.co.nz); email confirmed on own site''s Contact page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Mor Bakery'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@morbakery.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'SwimTastic', 'Education', 'https://www.swimtastic.co.nz', NULL, '69a Merton Road, St Johns, Auckland', 'Mark Bone', 'Founder and CEO', 'info@swimtastic.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Education. Purpose-built swim school facility (opened April 2019), single St Johns site, not a chain. Founder and CEO Mark Bone named and quoted in SwimTastic''s own 2021 press release. Email confirmed via mailto: link on own site (swimtastic.co.nz/contact and /about), MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('SwimTastic'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@swimtastic.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select '1919 Distilling', 'Hospitality', 'https://www.1919distilling.com', NULL, '17 East Tamaki Road, East Tamaki, Auckland 2025', 'Soren Crabb', 'Founder and Director', 'info@1919distilling.com', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent craft gin distillery with tasting-room plans, single East Tamaki site, not a chain. Founder/Director Soren Crabb named via an NZ Herald "Meet the distiller" feature. Email confirmed on own site (1919distilling.com), MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('1919 Distilling'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@1919distilling.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Baileys Insurance', 'Offices', 'https://www.baileysinsurance.co.nz', 'approx 11-50', '9/35 Apollo Drive, Rosedale, Auckland 0632', 'Pete McEvoy', 'Managing Director', 'enquiries@baileysinsurance.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent marine/boat/business insurance broker, single Rosedale office, trading since 1986 (confirmed independent, not part of a larger group, per Insurance Business NZ profile). Named Managing Director Pete McEvoy confirmed on own site''s Our Team page. Email published on same page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Baileys Insurance'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('enquiries@baileysinsurance.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Twine Financial Advisers', 'Offices', 'https://twineadvisers.co.nz', 'approx 5', '33 Apollo Drive, Rosedale, Auckland', 'Eugene Bartsaikin', 'Director & Mortgage Adviser', 'eugene@twineadvisers.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent mortgage/financial advisory firm, single Rosedale office, founded 2017 - not a bank-tied agent or franchise network. Director Eugene Bartsaikin named with personal email confirmed on own site''s About page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Twine Financial Advisers'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('eugene@twineadvisers.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Prestige Insurance', 'Offices', 'https://www.prestigeinsurance.co.nz', 'approx 9', '31 Aintree Avenue, Mangere, Auckland 2022', 'Cloris He', 'Office Manager', 'cloris@prestigeinsurance.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique construction-industry insurance brokerage, founded 2018, 2 Auckland offices (Mangere and Rosedale - under the 3-site chain threshold), not part of a consolidator group (AJG/Howden/Marsh/Aon). Named Office Manager Cloris He confirmed via staff bio on own site, personal email found via raw HTML, MX ok (Outlook/Microsoft 365). Profiled by Insurance Business NZ in its Fast Brokerages coverage. Not the same entity as a different, previously-excluded "Prestige Insurance Brokers" with no verifiable address.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Prestige Insurance'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('cloris@prestigeinsurance.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Jay''s Medispa', 'Clinic/Other', 'https://jaysmedispa.co.nz', NULL, 'Level 1/9a Birkenhead Avenue, Birkenhead, Auckland 0626', 'Jay Ann Eberhart', 'Founder', 'info@jaysmedispa.co.nz', '09 418 0743', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Nurse-led aesthetic medispa, single Birkenhead site, not a chain. Founder Jay Ann Eberhart named as Founder on own site''s About page. Email confirmed via raw HTML of own site, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Jay''s Medispa'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@jaysmedispa.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Pukekohe Travel', 'Offices', 'https://www.pukekohetravel.co.nz', 'approx 6-10', '89 King Street, Pukekohe 2120, Auckland', 'Damian O''Connor', 'Director', 'damian@pukekohetravel.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent, owner-operated brick-and-mortar travel agency since 1978 (not a franchise like Flight Centre/House of Travel/Helloworld), single Pukekohe retail/office premises. Named Director Damian O''Connor confirmed on own site''s staff page, personal email published on same page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Pukekohe Travel'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('damian@pukekohetravel.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Back Office Company', 'Offices', 'https://www.tbo.nz', 'approx 23', 'Level 1, 2A Railway Street, Newmarket, Auckland', 'Arran Finlayson', 'Managing Director', 'info@tbo.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent bookkeeping/outsourced back-office firm, single Newmarket office, Xero Gold Champion Partner since 2015 with 23 advisors (a genuinely staffed office, not a sole operator). Named Managing Director Arran Finlayson confirmed on own site''s About Us page. Email published on own site, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Back Office Company'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@tbo.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Little ''Lato', 'Hospitality', 'https://littlelato.nz', NULL, '119 Ponsonby Road, Ponsonby, Auckland', 'Hannah Wood', 'Founder', 'hannah@littlelato.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent gelato bar, single Ponsonby storefront, award-winning (press-named NZ''s favourite scoop shop). Founder Hannah Wood named via The Denizen press feature. Personal-style email confirmed via mailto: link in raw HTML of own site, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Little ''Lato'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hannah@littlelato.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Net Branding Limited', 'Offices', 'https://netbranding.co.nz', 'approx 5-10', '165 Orakei Road, Remuera, Auckland 1050', 'Cathy Mellett', 'Founder and Director', 'sales@netbranding.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent digital marketing agency, single Remuera office, founded 2008. Founder and Director Cathy Mellett named via her own bio page on the firm''s own site. Email confirmed on own site''s About/Contact pages, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Net Branding Limited'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sales@netbranding.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Florets', 'Hospitality', 'https://florets.nz', NULL, '596 Great North Road, Grey Lynn, Auckland', 'Maya Handley', 'Founder', 'maya@florets.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent bakery/cafe, first brick-and-mortar store (evolved from a by-delivery micro-bakery), single Grey Lynn site, opened 2025. Founder Maya Handley named via Concrete Playground/The Denizen press coverage of the opening. Email confirmed directly on own site, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Florets'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('maya@florets.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Aarth', 'Hospitality', 'https://aarth.co.nz', NULL, '1/333 Parnell Road, Parnell, Auckland 1052', 'Vicky Shah', 'Owner and Head Chef', 'hello@aarth.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. New fine-dining Indian restaurant, chef Vicky Shah''s debut solo venture (ex-Cassia, Sidart, The French Café), single Parnell site opened 2026. Named and role confirmed via a Denizen "Yes Chef" feature and Verve Magazine. Email confirmed on own site, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Aarth'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@aarth.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Simon James Design', 'Clinic/Other', 'https://simonjames.co.nz', NULL, '61 Upper Queen Street, Eden Terrace, Auckland 1010', 'Simon James', 'Founder', 'hello@simonjames.co.nz', '+64 9 377 5556', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Furniture design showroom, single Eden Terrace site, not a chain. Founder Simon James named via an NZ Herald small-business feature. Email confirmed via mailto: link in raw HTML of own site, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Simon James Design'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@simonjames.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Orakei Bay Village', 'Hospitality', 'https://www.orakeibay.co.nz', NULL, '231 Orakei Road, Remuera, Auckland', 'Hannah Ness', 'Venue Manager', 'events@orakeibay.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Waterside wedding/function venue complex with 5 function spaces, Remuera - single site, not a chain. Named Venue Manager Hannah Ness confirmed on own site''s About page, email published on own site''s Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Orakei Bay Village'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('events@orakeibay.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Redroom', 'Clinic/Other', 'https://redroom.nz', NULL, '90 Wellesley Street, City Works Depot, Auckland CBD', 'Dominique Francis', 'Founder', 'dominique@redroom.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Boutique fitness/training studio (2 sites - City Works Depot CBD and Takapuna - under the 3-site chain threshold). Founder Dominique Francis named via a Denizen press feature; personal email confirmed on own site''s contact page, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Redroom'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('dominique@redroom.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Schapiro''s Sports Bar', 'Hospitality', 'https://schapirossportsbar.co.nz', NULL, '224 Symonds Street, Eden Terrace, Auckland 1010', 'Otis Schapiro', 'Owner', 'hello@schapiros.co.nz', NULL, 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. American-style sports bar, single Eden Terrace site, opened April 2022, not a chain. Owner Otis Schapiro named via NZ Herald and The Denizen features. Email confirmed via mailto: link in raw HTML of own site, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Schapiro''s Sports Bar'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@schapiros.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Bar Magda', 'Hospitality', 'https://barmagda.co.nz', NULL, '25b Cross Street, Auckland Central', 'Carlo Buenaventura', 'Co-Owner', 'hi@barmagda.co.nz', '+64 21 127 9377', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Filipino-flavours bar/restaurant, single K Road-area site. Co-owner chef Carlo Buenaventura named (alongside co-owners Matt Venables and Craig Thompson) via a Spinoff feature. Email confirmed via mailto: link in raw HTML of own site, MX ok (Google Workspace).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Bar Magda'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hi@barmagda.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Van Roon Martial Arts', 'Clinic/Other', 'https://vanroonmartialarts.com', NULL, '44 Mount Eden Road, Mount Eden, Auckland', 'Carl van Roon', 'Founder & Head Coach', 'members@vanroonmartialarts.com', '+64 20 4078 4773', 'sunday-burst-2026-11-29', 'A', 'new', '[Sunday burst 2026-11-29] Category: Clinic/Other. Independent martial arts academy, single Mount Eden site, not a chain. Founder Carl van Roon (11x World Champion, sport scientist) named on own site''s About page. Email confirmed via mailto: link in raw HTML of own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Van Roon Martial Arts'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('members@vanroonmartialarts.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Global Lead Logistics International', 'Offices', 'https://gliltd.com', NULL, '2F, 41 William Pickering Drive, Rosedale, Auckland 0623', NULL, NULL, 'operator@gliltd.com', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent freight forwarding/logistics firm, single Rosedale office, not a chain. Address and email confirmed on own site (gliltd.com), MX ok (Google Workspace). No named decision-maker confirmed on own site (a search snippet suggested a director name, not used per the no-LinkedIn/unconfirmed-name rule) - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Global Lead Logistics International'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('operator@gliltd.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Mt Wellies Childcare', 'Education', 'https://mtwellies.co.nz', NULL, '31-35 Carbine Road, Mt Wellington, Auckland', NULL, NULL, 'info@mtwellies.co.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Education. ERO-confirmed family-owned and operated ECE centre, single-brand (one sister service, under the 3-site chain threshold), Mt Wellington. Email confirmed on own site (mtwellies.co.nz), MX ok (Outlook/Microsoft 365). No named owner/director found on own site - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Mt Wellies Childcare'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@mtwellies.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Architecture Smith + Scully', 'Offices', 'https://www.smith-scully.com', NULL, 'Studio 1A, Level 3/58 Surrey Crescent, Grey Lynn, Auckland 1021', 'Carolyn Smith and Hilary Scully', NULL, 'info@smith-scully.com', '09 845 6249', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Offices. Boutique award-winning architecture practice, single Grey Lynn studio, not a chain. Named principals Carolyn Smith and Hilary Scully confirmed on own site (via client testimonials), but no explicit title/role is stated for either - capped at B. Email confirmed on own site, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Architecture Smith + Scully'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@smith-scully.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Oma Rapeti Early Learning Centre', 'Education', 'https://omarapeti.net.nz', NULL, '371 Main Road, Kumeu, Auckland', NULL, NULL, 'kumeu@omarapeti.net.nz', '09 213 4292', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent play-based ECE operator with 2 Auckland-area centres (Kumeu and Freemans Bay) - under the 3-site chain threshold, not a chain brand. Address, phone and email confirmed on own site (omarapeti.net.nz), MX ok (Google Workspace). No named owner/director found on own site - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Oma Rapeti Early Learning Centre'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('kumeu@omarapeti.net.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Cavalli College', 'Education', 'https://cavallicollege.nz', NULL, '91 Shakespeare Road, Milford, Auckland 0620', NULL, NULL, 'info@cavallicollege.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Education. NZQA Category 1 provider (early childhood education/care, health & wellbeing, foundation studies), single confirmed Milford campus, not a chain. Email confirmed on own site''s Contact section, MX ok (Outlook/Microsoft 365). No named director/principal found on own site (only an "Enrolments Team" referenced) - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Cavalli College'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@cavallicollege.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Aroha Motel & Apartments', 'Hospitality', 'https://www.arohamotelandapartments.co.nz', NULL, '558 Great South Road, Manukau, Auckland', NULL, NULL, 'arohamotels@gmail.com', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent, locally-run family-owned motel, single Manukau site, self-described as "a locally run, family-owned motel," not a chain brand. Free-mail email is the address the business itself publishes on its own site, MX ok (Gmail). No named owner found - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Aroha Motel & Apartments'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('arohamotels@gmail.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Pitter Patter (Te Atatu South)', 'Education', 'https://pitterpatter.nz/te-atatu-south', NULL, '163 McLeod Road, Te Atatu South, Auckland 0610', NULL, NULL, 'mcleod@pitterpatter.nz', '09-838 1433', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent ECE operator with 2 Auckland sites (Te Atatu South and Mt Roskill) - under the 3-site chain threshold, not a chain brand. Email decoded from a Cloudflare-protected mailto link on own site, MX ok (Google Workspace). No named owner/director found - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Pitter Patter (Te Atatu South)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('mcleod@pitterpatter.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Normanby Fine Wine & Spirits', 'Hospitality', 'https://normanbyfinewines.co.nz', NULL, '31a Normanby Road, Mount Eden, Auckland 1024', 'Liz Wheadon', NULL, 'hello@normanbyfinewines.co.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent wine retail store, bar and tasting room ("La Cave"), Mt Eden - press describes it as "led by" wine expert Liz Wheadon (also Webb''s Director of Wine; described as an independent venture with a "synergy" to Webb''s, not Webb''s-owned) but no explicit title at Normanby itself is stated on the own site, so capped at B. Has a newer Wellington site - still under the 3-Auckland-site chain threshold. Email confirmed on own site''s Contact page, MX ok (Outlook/Microsoft 365).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Normanby Fine Wine & Spirits'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@normanbyfinewines.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Fabric Cafe Bistro', 'Hospitality', 'https://www.fabriccafebistro.co.nz', NULL, 'Hobsonville Point, Auckland 0618', NULL, NULL, 'hello@fabriccafebistro.co.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent cafe-bistro at Hobsonville Point, single site, not a chain. Owners named as Melissa Shore and husband Luke via a 2018 Hobsonville Point community news article - too stale to treat as a current named contact, so capped at B. Email confirmed on own site''s Contact page, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Fabric Cafe Bistro'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@fabriccafebistro.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Red Shed Palazzo', 'Hospitality', 'https://www.redshedpalazzo.co.nz', NULL, '16 Jesmond Road, Karaka, Auckland 2578', NULL, NULL, 'eat@redshedpalazzo.co.nz', '09 294 6687', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent garden cafe/restaurant and wedding/function venue, single Karaka site, not a chain. Operators named only via a third-party listing (Paul and Kristina Smith) with no explicit ownership title confirmed on own site, so capped at B. Email confirmed on own site''s Contact page, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Red Shed Palazzo'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('eat@redshedpalazzo.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'The Riverhead', 'Hospitality', 'https://www.theriverhead.co.nz', 'approx 20-50', '33 York Terrace, Riverhead, Auckland 0820', NULL, NULL, 'book@theriverhead.co.nz', '09 412 8902', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent historic pub/restaurant complex (Landing Restaurant, Portage Bar, Boat House), single Riverhead site, not a chain. Email confirmed on own site, MX ok. No named owner/manager findable on own site - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('The Riverhead'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('book@theriverhead.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Urban Gourmet', 'Hospitality', 'https://www.urbangourmet.co.nz', NULL, '8 Mountain Road, Epsom, Auckland 1023', NULL, NULL, 'info@urbangourmet.co.nz', '09 366 3086', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Hospitality. Independent corporate/event catering company since 1999, single Epsom kitchen/office premises, not a chain. Founders Anne and David Doughty named only via older press, not confirmed as current on own site - capped at B pending reconfirmation. Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Urban Gourmet'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('info@urbangourmet.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Xpressions Gymnastics (Hobsonville)', 'Education', 'https://xpressions.co.nz', NULL, 'Unit 1, 4 Workspace Drive, Hobsonville, Auckland 0618', NULL, NULL, 'hello@xpressions.co.nz', '09 416 0003', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent purpose-built gymnastics academy, 2 Auckland sites (Hobsonville + Kumeu) under the chain threshold - recently rebranded from "Gym Kids/Gym Zone" (founders Tania and Pablo Donnianni) to Xpressions Gymnastics; the old gymkids.co.nz domain has since lapsed to an unrelated gambling-affiliate site, and the new site names no current owner, so capped at B pending reconfirmation of current ownership. Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Xpressions Gymnastics (Hobsonville)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('hello@xpressions.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'RAPT! (Rapt Limited)', 'Offices', 'https://www.rapt.co.nz', NULL, '5C Piermark Drive, Albany, Auckland 0632', NULL, NULL, 'sales@rapt.co.nz', '09 443 3051', 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Offices. Independent commercial signage/design/large-format print business operating since 2004, single Albany premises, not a chain. Own site names no individual owner/director (a LinkedIn listing names Blair and Julie Wadman, but per campaign rules an email/name combo can never be sourced from LinkedIn and this wasn''t corroborated on the own site, so capped at B). Email confirmed on own site, MX ok.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('RAPT! (Rapt Limited)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('sales@rapt.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Veron Building Consultants Ltd', 'Offices', 'https://www.veron.co.nz', NULL, 'Unit 2G, 5 Ceres Court, Rosedale, Auckland 0632', NULL, NULL, 'enquiries@veron.co.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Offices (quantity surveying/building consultancy). Independent building consultancy trading 20+ years, single Rosedale premises, not a chain. Own site names no individual (a RICS directory lists directors A Nikpai and N J Whittaker but this isn''t confirmed on the own site, so capped at B). Email confirmed on own site''s Contact page, MX ok (outlook).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Veron Building Consultants Ltd'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('enquiries@veron.co.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Glendowie Montessori Preschool', 'Education', 'https://www.glendowiemontessori.net.nz', NULL, '227 West Tamaki Road, Glendowie, Auckland', NULL, NULL, 'admin@glendowiemontessori.net.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent Montessori preschool, jointly owned by two qualified teachers per a third-party directory, single Glendowie site, not a chain. Email confirmed on own site, MX ok (Outlook). No named owner confirmed on own site (Our Team page unreachable) - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Glendowie Montessori Preschool'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@glendowiemontessori.net.nz'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Luna Montessori Preschool', 'Education', 'https://www.lunamontessori.com', NULL, '10 Blenheim Street, Glenfield, Auckland', NULL, NULL, 'admin@lunamontessori.com', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Education. Independent, family-owned-and-operated Montessori preschool (own site''s own description), single Glenfield site, not a chain. Email confirmed on own site, MX ok. No individual owner named on own site - capped at B.'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Luna Montessori Preschool'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('admin@lunamontessori.com'));

insert into public.sales_leads (company, industry, website, staff_size, address, contact_name, contact_role, email, phone, source, quality_rank, status, notes)
select 'Ease Insurance Brokers (Ease New Zealand Ltd)', 'Offices', 'https://www.easeinsurance.co.nz', 'approx 3-5', 'Building 730, Level 3, 261 Morrin Road, St Johns, Auckland 1072', NULL, NULL, 'andrew@easenz.co.nz', NULL, 'sunday-burst-2026-11-29', 'B', 'new', '[Sunday burst 2026-11-29] Category: Offices (insurance broker). Small independent insurance brokerage, single St Johns premises, not a chain/network (distinct from AJG/Howden/BrokerWeb/Apex). A 2019 insurancebusinessmag.com profile names Andrew Ball as Company Principal, but this isn''t confirmed on the business''s own site (no individual named there) and is stale - capped at B. Email confirmed on own site''s Contact/About pages, MX ok (Outlook).'
where not exists (select 1 from public.sales_leads where lower(company) = lower('Ease Insurance Brokers (Ease New Zealand Ltd)'))
  and not exists (select 1 from public.sales_leads where lower(email) = lower('andrew@easenz.co.nz'));
