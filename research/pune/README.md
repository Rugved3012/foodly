# Pune research: first pass on every board (2026-12-05)

One JSON file per dish board (`<dish>.json`), merged by `node scripts/seed.mjs`.
Butter chicken has its own detailed log in `butter-chicken.md`.

## How this pass was done
- **Source:** web-search summaries only. Reddit, LBB, Curly Tales, Wanderlog and Google Maps cannot be reached from the research container, so no page was opened.
- **Status:** every evidence item is `verified: false` and its summary starts with "Per search summary:".
- **Attribution:** when a summary drew on several pages at once, the item says *page-level attribution unconfirmed*. A human must open the link and confirm that this page makes the claim before ticking "verified" in /admin.
- **Dates:** `publishedOn` is set only where the year was visible (for example a "2020" list title), and stored as `YYYY-01-01`.
- **Ranking:** a place is ranked only when a source ties it to the dish. A bare listing page, a single rating, a restaurant's self-promotion or a "possibly closed" flag goes to `leads` instead.
- **Negative reviews:** mixed or negative reviews are kept and marked `sentiment: "mixed"`, for example Guru Sawant, Bangalore Canteen, Pind Punjab's dal makhani, Shreyas and Tawa Street's dal makhani.

## Numbers
- 24 boards and 136 researched listings, about 70 open leads. Every board now has 5 places (a second pass on 2026-12-05 filled the seven boards that had only 4).
- 0 verified items and 0 Reddit threads. Every board is still **provisional**.

## Known issues for the verifier
- **Recency vs. undated sources.** An undated review page gets half the recency weight of an item dated this year. A thin, dated listicle line can therefore outrank a dedicated diner review. Saguti Retreat (fish thali) was moved to leads for exactly this reason. Watch for it on other boards.
- **Ties.** Many places have a single source each, so ties are common (for example on the burgers board). The order within a tie means nothing until more evidence arrives.
- **Identity checks:**
  - Is "Nisarg Seafood, Kothrud" the seed's "Nisarga"?
  - Are "Jain Bhojanshala" and "Himmat Jain Bhojanshala" the same place?
  - The Great Punjab's area is given as Baner in one source and Koregaon Park in another.
  - Is Hotel Mavala Samrat the same as Maratha Samrat?
- **Possibly closed:** Raju Uncle's Chole Bhature, Ghevar Thali (Katraj), and Guru Sawant Malwan Katta (its listing showed "closed" at snapshot time).
