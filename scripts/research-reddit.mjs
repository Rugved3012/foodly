// FoOdLY research helper: finds candidate Reddit threads for a city + dish using
// Reddit's official Data API (OAuth, app-only). It NEVER edits rankings.
// Output goes to data/research-queue.json for a human to read, verify and paraphrase
// into evidence in the admin dashboard (Dish boards → Add evidence).
//
// Setup (https://www.reddit.com/prefs/apps → "script" app), then:
//   REDDIT_CLIENT_ID=... REDDIT_CLIENT_SECRET=... REDDIT_USER_AGENT="foodly-research/0.1" \
//   node scripts/research-reddit.mjs pune butter-chicken
//
// Respect Reddit's API terms: authenticated requests only, a descriptive User-Agent,
// rate limits, no bulk storage of user content. We keep a short excerpt and the link.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";

const [cityId, dishId] = process.argv.slice(2);
if (!cityId || !dishId) {
  console.error("Usage: node scripts/research-reddit.mjs <cityId> <dishId>");
  process.exit(1);
}
const { REDDIT_CLIENT_ID: id, REDDIT_CLIENT_SECRET: secret, REDDIT_USER_AGENT: ua } = process.env;
if (!id || !secret || !ua) {
  console.error("Set REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET and REDDIT_USER_AGENT.");
  process.exit(1);
}

const DATA = path.join(process.cwd(), "data");
const cities = JSON.parse(readFileSync(path.join(DATA, "cities.json"), "utf8"));
const dishes = JSON.parse(readFileSync(path.join(DATA, "dishes.json"), "utf8"));
const restaurants = JSON.parse(readFileSync(path.join(DATA, "restaurants.json"), "utf8"));
const city = cities.find((c) => c.id === cityId);
const dish = dishes.find((d) => d.id === dishId);
if (!city || !dish) throw new Error("Unknown city or dish");

const SUBS = { pune: ["pune", "punefood"], mumbai: ["mumbai", "mumbaifood"], diveagar: ["Maharashtra", "konkan"] }[cityId] ?? [cityId];
const terms = [dish.name, ...(dish.aliases ?? [])];

async function token() {
  const res = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": ua,
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error(`Reddit auth failed: ${res.status}`);
  return (await res.json()).access_token;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const t = await token();
  const found = [];
  for (const sub of SUBS) {
    for (const term of terms) {
      const q = encodeURIComponent(`"${term}" (best OR recommend OR where)`);
      const res = await fetch(`https://oauth.reddit.com/r/${sub}/search?q=${q}&restrict_sr=1&sort=relevance&t=all&limit=25`, {
        headers: { Authorization: `Bearer ${t}`, "User-Agent": ua },
      });
      if (res.status === 429) {
        console.warn("Rate limited; waiting 60s");
        await sleep(60_000);
        continue;
      }
      if (!res.ok) {
        console.warn(`r/${sub} search failed: ${res.status}`);
        continue;
      }
      const json = await res.json();
      for (const { data: p } of json.data.children) {
        const text = `${p.title}\n${p.selftext ?? ""}`;
        // Which known places are mentioned? (Helps the reviewer; not a ranking input.)
        const mentions = restaurants
          .filter((r) => r.cityId === cityId && text.toLowerCase().includes(r.name.toLowerCase().split(" ")[0]))
          .map((r) => r.id);
        found.push({
          cityId,
          dishId,
          sourceType: "reddit",
          url: `https://www.reddit.com${p.permalink}`,
          title: p.title,
          excerpt: (p.selftext ?? "").slice(0, 280),
          createdOn: new Date(p.created_utc * 1000).toISOString().slice(0, 10),
          numComments: p.num_comments,
          possiblePlaces: mentions,
          capturedOn: new Date().toISOString().slice(0, 10),
          reviewed: false,
        });
      }
      await sleep(1100); // stay well under the per-minute limit
    }
  }
  const file = path.join(DATA, "research-queue.json");
  const queue = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
  const seen = new Set(queue.map((q) => q.url));
  const fresh = found.filter((f) => !seen.has(f.url) && seen.add(f.url));
  writeFileSync(file, JSON.stringify([...queue, ...fresh], null, 2) + "\n");
  console.log(`${fresh.length} new candidate threads for ${dish.name} in ${city.name} → data/research-queue.json`);
  console.log("Next: open each thread, read the comments, and add paraphrased, dish-specific evidence in /admin.");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
