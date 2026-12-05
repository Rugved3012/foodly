import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { DEFAULT_RANKING, type RankingConfig } from "@/config/ranking";
import type { City, CommunitySubmission, Database, Dish, DishListing, Restaurant } from "../types";
import type { Repository } from "./index";

/**
 * Development store: one JSON file per collection under /data.
 * Fine for local work and demos; production should use the Supabase adapter
 * (serverless filesystems are read-only or ephemeral).
 */
const DIR = path.join(process.cwd(), "data");
const FILES = {
  cities: "cities.json",
  dishes: "dishes.json",
  restaurants: "restaurants.json",
  listings: "listings.json",
  submissions: "submissions.json",
} as const;

async function read<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(path.join(DIR, file), "utf8")) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw err;
  }
}

async function write(file: string, value: unknown) {
  const target = path.join(DIR, file);
  const tmp = `${target}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2) + "\n");
  await fs.rename(tmp, target);
}

function upsert<T extends { id: string }>(list: T[], item: T) {
  const i = list.findIndex((x) => x.id === item.id);
  if (i === -1) list.push(item);
  else list[i] = item;
  return list;
}

export class JsonRepository implements Repository {
  async snapshot(): Promise<Database> {
    const [cities, dishes, restaurants, listings, submissions] = await Promise.all([
      read<City[]>(FILES.cities, []),
      read<Dish[]>(FILES.dishes, []),
      read<Restaurant[]>(FILES.restaurants, []),
      read<DishListing[]>(FILES.listings, []),
      read<CommunitySubmission[]>(FILES.submissions, []),
    ]);
    return { cities, dishes, restaurants, listings, submissions };
  }

  async getRankingConfig() {
    const saved = await read<Partial<RankingConfig>>("ranking.json", {});
    return { ...DEFAULT_RANKING, ...saved, weights: { ...DEFAULT_RANKING.weights, ...saved.weights } };
  }
  async saveRankingConfig(cfg: RankingConfig) {
    await write("ranking.json", cfg);
  }

  private async mutate<K extends keyof typeof FILES>(key: K, fn: (list: Database[K]) => Database[K]) {
    const list = await read<Database[K]>(FILES[key], [] as unknown as Database[K]);
    await write(FILES[key], fn(list));
  }

  upsertCity(c: City) {
    return this.mutate("cities", (l) => upsert(l, c));
  }
  upsertDish(d: Dish) {
    return this.mutate("dishes", (l) => upsert(l, d));
  }
  upsertRestaurant(r: Restaurant) {
    return this.mutate("restaurants", (l) => upsert(l, r));
  }
  async deleteRestaurant(id: string) {
    await this.mutate("restaurants", (l) => l.filter((x) => x.id !== id));
    await this.mutate("listings", (l) => l.filter((x) => x.restaurantId !== id));
  }
  upsertListing(l: DishListing) {
    return this.mutate("listings", (list) => upsert(list, l));
  }
  deleteListing(id: string) {
    return this.mutate("listings", (l) => l.filter((x) => x.id !== id));
  }
  addSubmission(s: CommunitySubmission) {
    return this.mutate("submissions", (l) => [...l, s]);
  }
  setSubmissionStatus(id: string, status: CommunitySubmission["status"]) {
    return this.mutate("submissions", (l) => l.map((s) => (s.id === id ? { ...s, status } : s)));
  }
}
