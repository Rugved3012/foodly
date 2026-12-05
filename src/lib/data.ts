import "server-only";
import { getRepo } from "./repo";
import { rankListings, type RankedListing } from "./ranking";
import type { City, Database, Dish, Restaurant } from "./types";
import { BOARD_SIZE } from "@/config/ranking";

export async function db(): Promise<Database> {
  return getRepo().snapshot();
}

export async function getCity(id: string) {
  return (await db()).cities.find((c) => c.id === id);
}

export interface DishSummary extends Dish {
  count: number;
  topPick?: string;
}

/** Dishes for a city with the number of ranked places for each. */
export async function getCityDishes(cityId: string): Promise<DishSummary[]> {
  const d = await db();
  const cfg = await getRepo().getRankingConfig();
  return d.dishes.map((dish) => {
    const listings = d.listings.filter((l) => l.cityId === cityId && l.dishId === dish.id);
    const ranked = rankListings(listings, d.restaurants, cfg);
    return { ...dish, count: Math.min(listings.length, BOARD_SIZE), topPick: ranked[0]?.restaurant.name };
  });
}

export async function getRanking(cityId: string, dishId: string): Promise<{
  city?: City;
  dish?: Dish;
  ranked: RankedListing[];
  /** Ranked below the top BOARD_SIZE: kept in the data, not shown on the board. */
  contenders: number;
}> {
  const d = await db();
  const cfg = await getRepo().getRankingConfig();
  const city = d.cities.find((c) => c.id === cityId);
  const dish = d.dishes.find((x) => x.id === dishId);
  const listings = d.listings.filter((l) => l.cityId === cityId && l.dishId === dishId);
  const all = rankListings(listings, d.restaurants, cfg);
  return { city, dish, ranked: all.slice(0, BOARD_SIZE), contenders: Math.max(0, all.length - BOARD_SIZE) };
}

/** All ranked listings in a city, across dishes (for Hidden Gem mode, roulette, explorer). */
export async function getCityBoard(cityId: string) {
  const d = await db();
  const cfg = await getRepo().getRankingConfig();
  const out: (RankedListing & { dish: Dish })[] = [];
  for (const dish of d.dishes) {
    const listings = d.listings.filter((l) => l.cityId === cityId && l.dishId === dish.id);
    for (const r of rankListings(listings, d.restaurants, cfg).slice(0, BOARD_SIZE)) out.push({ ...r, dish });
  }
  return out;
}

export async function getRestaurant(id: string) {
  const d = await db();
  const cfg = await getRepo().getRankingConfig();
  const restaurant = d.restaurants.find((r) => r.id === id);
  if (!restaurant) return undefined;
  const city = d.cities.find((c) => c.id === restaurant.cityId)!;
  // Rank this place within each dish board it appears on.
  const boards = d.listings
    .filter((l) => l.restaurantId === id)
    .map((l) => {
      const dish = d.dishes.find((x) => x.id === l.dishId)!;
      const board = rankListings(
        d.listings.filter((x) => x.cityId === l.cityId && x.dishId === l.dishId),
        d.restaurants,
        cfg,
      );
      const entry = board.find((b) => b.listing.id === l.id)!;
      return { dish, entry, of: Math.min(board.length, BOARD_SIZE), onBoard: entry.rank <= BOARD_SIZE };
    });
  return { restaurant, city, boards };
}

export interface SearchHit {
  kind: "dish" | "place" | "city";
  id: string;
  title: string;
  subtitle: string;
  href: string;
  glyph?: string;
}

function norm(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, "");
}

export async function search(q: string, cityId?: string): Promise<SearchHit[]> {
  const d = await db();
  const n = norm(q.trim());
  if (!n) return [];
  const city = cityId && d.cities.some((c) => c.id === cityId) ? cityId : "pune";
  const hits: (SearchHit & { score: number })[] = [];
  const match = (text: string) => {
    const t = norm(text);
    if (t.startsWith(n)) return 3;
    if (t.split(" ").some((w) => w.startsWith(n))) return 2;
    if (t.includes(n)) return 1;
    return 0;
  };
  for (const dish of d.dishes) {
    const s = Math.max(match(dish.name), ...(dish.aliases ?? []).map(match));
    if (s) {
      const count = Math.min(BOARD_SIZE, d.listings.filter((l) => l.cityId === city && l.dishId === dish.id).length);
      hits.push({
        kind: "dish",
        id: dish.id,
        title: dish.name,
        subtitle: `${count} ranked in ${d.cities.find((c) => c.id === city)?.name}`,
        href: `/${city}/${dish.id}`,
        glyph: dish.glyph,
        score: s + 0.5,
      });
    }
  }
  for (const r of d.restaurants) {
    const s = Math.max(match(r.name), r.area ? match(r.area) * 0.5 : 0);
    if (s) {
      const c = d.cities.find((x) => x.id === r.cityId);
      hits.push({
        kind: "place",
        id: r.id,
        title: r.name,
        subtitle: [r.area, c?.name].filter(Boolean).join(", "),
        href: `/place/${r.id}`,
        score: s + (r.cityId === city ? 0.25 : 0),
      });
    }
  }
  for (const c of d.cities) {
    const s = match(c.name);
    if (s) hits.push({ kind: "city", id: c.id, title: c.name, subtitle: c.tagline, href: `/${c.id}`, score: s });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 8).map((h) => ({ kind: h.kind, id: h.id, title: h.title, subtitle: h.subtitle, href: h.href, glyph: h.glyph }));
}

export type { Restaurant };
