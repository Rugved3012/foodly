# FoOdLY: Discover the real taste of every city

A city-by-city, **dish-by-dish** food guide. Pick a city, pick a dish, get a ranked board of the places locals actually
recommend, with the evidence behind every position. Google ratings are shown for reference only; they are never an input.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # ranking engine tests
```

## What's in the box

| Area | Where |
| --- | --- |
| Landing page, animated mascot, city picker, search | `src/app/page.tsx` |
| City page with dish carousels (Street / Proper meals / World & sweets) | `src/app/[city]/page.tsx` |
| Diveagar destination page (featured: Rane Bandhu Khanawal) | same file, `Destination` |
| Dish ranking board: sort, animated reordering, crowd meter, bill, confidence, maps, "See the receipts" | `src/app/[city]/[dish]/page.tsx`, `src/components/RankBoard.tsx` |
| Restaurant detail page | `src/app/place/[id]/page.tsx` |
| Food Roulette, Hidden Gem Mode, Food Explorer (map), My FoOdLY (favourites, bucket list, been there, recent) | `src/app/{roulette,gems,explore,me}` |
| Community recommendations (moderated) | `src/app/submit`, `src/app/api/submissions` |
| Admin dashboard: places, photos, evidence, pins, ranking weights with live preview, moderation, cities & dishes | `src/app/admin`, `src/components/admin/Admin.tsx`, `src/app/api/admin` |
| Brand kit: logo, mascot, icon, app icon, wordmark, light/dark, palette, type | `src/brand/art.ts`, `/brand`, `public/brand/*.svg` |

Stack: Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Framer Motion, zod validation, Vitest.

## Architecture

```
UI (server pages + client islands)
   └── src/lib/data.ts            read models: boards, search, place pages
         ├── src/lib/ranking.ts   pure ranking engine (no I/O, unit-tested)
         └── src/lib/repo/        storage boundary (Repository interface)
               ├── json.ts        dev store: data/*.json
               └── supabase.ts    production: Supabase/Postgres (supabase/schema.sql)
```

- Set `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` to switch to Postgres. Apply `supabase/schema.sql` first.
- Set `ADMIN_TOKEN` to protect `/admin`. Without it the dashboard is open **in development only**, and locked in production.
- New cities and dishes are data, not code: add them in Admin → Cities & dishes (city switcher lists live in
  `components/Nav.tsx` and `components/CityTabs.tsx`).

## The ranking algorithm

Each `(place, dish)` pair is a **listing** with its own evidence list, so a place can be great for biryani and average
for butter chicken. Seven signals, weights in `src/config/ranking.ts` (editable live in Admin → Ranking weights):

1. Dish-specific recommendations · 2. Consistency of positive opinion · 3. Local authenticity · 4. Independent voices
(same subreddit/account counts once) · 5. Social coverage (deliberately low weight) · 6. Enthusiast popularity
(Reddit + moderated community reports) · 7. Evidence quality (verified share + recency, with a half-life).

Evidence weights: verified external source 1.0 · unverified 0.5 · moderated community report 0.8 · **editorial pick without
a source ≤ 0.35**. External evidence **must** have a URL (enforced by the API). Badges (The Legend, Crowd Favourite, Hidden
Gem, Worth the Hype, Underrated Pick) are derived from the signals with a written reason; low confidence marks a badge
*provisional*. Editors can pin a position; pins are shown publicly as "Editor override".

## Data honesty: current state of the seed

The seed (`npm run seed`, `scripts/seed.mjs`) contains **29 real, well-known places** across Pune, Mumbai and Diveagar and
**33 dish listings**. It deliberately contains:

- **No fabricated Reddit comments, reels, engagement numbers or reviews.** Each listing has one *editorial* evidence item
  with no URL, so every board shows as **Provisional** with an "Editor's Pick" badge until real sources are attached.
- **No photos.** Placeholders explain why. Photos can only be added in Admin with credit, source URL and licence.
- **No guessed addresses or coordinates.** Map buttons use a Google Maps search for name + area + city.
- **Bills and crowd levels are labelled "Estimate"** (FoOdLY team judgement), not verified data.
- **Rane Bandhu Khanawal** has no bill, crowd or hours yet, pending verification.
- Several requested boards (e.g. **Pune butter chicken**, pav bhaji, momos, shawarma, burgers, pizza, gelato, Bengali, Jain)
  have **no places yet** and show an empty state that invites recommendations, rather than invented entries.

## Research workflow (how boards get real)

1. `npm run research:reddit -- pune butter-chicken` (needs Reddit API credentials, see the script header) collects
   candidate threads into `data/research-queue.json`. It never changes rankings.
2. A researcher reads the threads, blogs and reels, and adds **paraphrased, linked** evidence per listing in
   Admin → Dish boards, ticking "verified" only after checking the link.
3. Photos: ask restaurants for permission or use openly licensed images; record credit, source and licence.
   Google Maps user photos belong to their uploaders and are not copied into FoOdLY.
4. Community submissions are moderated in Admin → Submissions and can be counted as community evidence.

Instagram: the official Graph API only covers business accounts you manage, so reels are curated manually as linked evidence.

## Roadmap

- [x] Phase 1: brand, design system, landing, categories, responsive light/dark UI
- [x] Phase 2 (structure): Pune launch data model, all categories, place pages (research still to do)
- [x] Phase 3 (engine): configurable evidence-based ranking, confidence, crowd meter, bill estimates
- [x] Phase 4: roulette, hidden gems, favourites, bucket list, been there, maps, recommendations
- [x] Phase 5 (structure): Mumbai beta, Diveagar destination with Rane Bandhu Khanawal
- [x] First research pass on every Pune and Mumbai board
- [ ] Human verification of sources; licensed photos; verified hours, prices, coordinates
- [ ] Image uploads to storage/CDN (Supabase Storage or Vercel Blob) with moderation
- [ ] Accounts to sync personal lists; live crowd data from a licensed source

## Team

FoOdLY is built by **Rugved Korhale** and **Nikita Kaner**.

| | GitHub | LinkedIn |
| --- | --- | --- |
| Rugved Korhale | [@Rugved3012](https://github.com/Rugved3012) | [rugved-korhale](https://www.linkedin.com/in/rugved-korhale-302168353/) |
| Nikita Kaner | [@nikitaa679](https://github.com/nikitaa679) | [nikita-kaner](https://www.linkedin.com/in/nikita-kaner-5535a22a2/) |

More of our work: [rugved-nikita.vercel.app](https://rugved-nikita.vercel.app)

## License

[MIT](LICENSE) © 2026 Rugved Korhale and Nikita Kaner. The licence covers the code only; linked reviews, articles, listings and photos belong to their owners.
