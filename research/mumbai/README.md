# Mumbai research: first pass on every board (2026-12-05)

One JSON file per dish board (`<dish>.json`), merged by `node scripts/seed.mjs`.

## How this pass was done
- **Method:** the same as Pune. Sources are web-search summaries only. Reddit, LBB, Curly Tales, Wanderlog and Google Maps could not be opened from the research container.
- **Status:** every evidence item is `verified: false`, and its summary starts with "Per search summary:".
- **Attribution:** most Mumbai searches returned one blended summary across 10 to 20 pages. Items say *page-level attribution unconfirmed* unless the page is dedicated to the place, or the summary tied the claim to that page. Treat the link as "the page most likely to say this" and open it before ticking "verified" in /admin.
- **Dates:** `publishedOn` is set only where the year was visible.
- **Leads:** places outside Mumbai proper (Thane, Navi Mumbai, Mira Road), places with only a listing page, and places that may have closed go to `leads`, not to the board.
- **Negative and mixed reviews are kept:**
  - Café Madras: one reviewer calls the ghee podi idli awful.
  - Gomantak, Dadar: a poor fish fry.
  - Gustoso: one diner called the Margherita "a massive flop".
  - Goriawalla's: some reviewers say quality has declined.

## Numbers
- 25 boards and 137 researched listings, about 45 open leads.
- Every board has at least 5 places except mutton specialties (4). Chinese & Grill was left as a lead because its nihari is mostly beef.
- 0 verified items and 0 Reddit threads. Every board is **provisional**, and every place shows "On the radar".

## Known issues for the verifier
- **Ties.** Most places have one source each, so many scores tie at 28. The order within a tie means nothing yet.
- **Gajalee, fish thali.** The seed's editorial listing is untouched; no source tied Gajalee to a fish thali. It sits outside the top 5 as a contender.
- **Two Satkars.** Satkar Rice Plate House (Goregaon East) and Hotel Satkar (Matunga West) are treated as different places.
- **Shalimar.** One butter chicken list placed it in Byculla; the nihari blog places it at Bhendi Bazaar, which is the area used.
- **Mahesh Lunch Home.** The seed says Fort; sources mention Juhu, Saki Naka, Fort, Thane and Vashi outlets.
- **Cannon Pav Bhaji.** Sources disagree on its exact location near CSMT, so it is a lead.
- **Check that these are open:** Merwan & Co. (a lead), Queen Margherita's pop-up (a lead), Kyani & Co.
- **Mutton thali.** A 2015 EazyDiner piece warns that some "Kolhapuri" mutton in Mumbai isn't the real thing.
