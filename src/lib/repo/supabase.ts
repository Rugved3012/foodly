import "server-only";
import { DEFAULT_RANKING, type RankingConfig } from "@/config/ranking";
import type { City, CommunitySubmission, Database, Dish, DishListing, Restaurant } from "../types";
import type { Repository } from "./index";

/**
 * Production store on Supabase (Postgres) via its REST API (PostgREST).
 * Tables are defined in supabase/schema.sql. Each row keeps its full record in a
 * `doc` jsonb column next to the indexed columns used for filtering.
 * Server-side only: uses the service-role key.
 */
export class SupabaseRepository implements Repository {
  constructor(
    private url: string,
    private key: string,
  ) {}

  private async req(pathAndQuery: string, init: RequestInit = {}) {
    const res = await fetch(`${this.url}/rest/v1/${pathAndQuery}`, {
      ...init,
      headers: {
        apikey: this.key,
        Authorization: `Bearer ${this.key}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
        ...init.headers,
      },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase ${init.method ?? "GET"} ${pathAndQuery} failed: ${res.status} ${await res.text()}`);
    return res;
  }

  private async docs<T>(table: string): Promise<T[]> {
    const rows = (await (await this.req(`${table}${table.includes("?") ? "&" : "?"}select=doc`)).json()) as { doc: T }[];
    return rows.map((r) => r.doc);
  }

  private upsertDoc(table: string, row: Record<string, unknown>) {
    return this.req(table, { method: "POST", body: JSON.stringify(row) }).then(() => undefined);
  }

  async snapshot(): Promise<Database> {
    const [cities, dishes, restaurants, listings, submissions] = await Promise.all([
      this.docs<City>("cities"),
      this.docs<Dish>("dishes"),
      this.docs<Restaurant>("restaurants"),
      this.docs<DishListing>("dish_listings"),
      this.docs<CommunitySubmission>("submissions"),
    ]);
    return { cities, dishes, restaurants, listings, submissions };
  }

  async getRankingConfig(): Promise<RankingConfig> {
    const rows = await this.docs<RankingConfig>("ranking_config");
    const saved = rows[0] ?? {};
    return { ...DEFAULT_RANKING, ...saved, weights: { ...DEFAULT_RANKING.weights, ...saved.weights } };
  }
  saveRankingConfig(cfg: RankingConfig) {
    return this.upsertDoc("ranking_config", { id: "default", doc: cfg });
  }
  upsertCity(c: City) {
    return this.upsertDoc("cities", { id: c.id, doc: c });
  }
  upsertDish(d: Dish) {
    return this.upsertDoc("dishes", { id: d.id, doc: d });
  }
  upsertRestaurant(r: Restaurant) {
    return this.upsertDoc("restaurants", { id: r.id, city_id: r.cityId, doc: r });
  }
  async deleteRestaurant(id: string) {
    await this.req(`restaurants?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
  }
  upsertListing(l: DishListing) {
    return this.upsertDoc("dish_listings", {
      id: l.id,
      restaurant_id: l.restaurantId,
      dish_id: l.dishId,
      city_id: l.cityId,
      doc: l,
    });
  }
  async deleteListing(id: string) {
    await this.req(`dish_listings?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
  }
  addSubmission(s: CommunitySubmission) {
    return this.upsertDoc("submissions", { id: s.id, status: s.status, doc: s });
  }
  async setSubmissionStatus(id: string, status: CommunitySubmission["status"]) {
    const rows = await this.docs<CommunitySubmission>(`submissions?id=eq.${encodeURIComponent(id)}`);
    if (!rows[0]) return;
    await this.upsertDoc("submissions", { id, status, doc: { ...rows[0], status } });
  }
}
