import "server-only";
import type { RankingConfig } from "@/config/ranking";
import type { CommunitySubmission, Database, DishListing, Restaurant, City, Dish } from "../types";
import { JsonRepository } from "./json";
import { SupabaseRepository } from "./supabase";

/**
 * Storage boundary. Pages, API routes and the admin dashboard only talk to this
 * interface, so swapping the dev JSON store for Postgres/Supabase is a config change.
 */
export interface Repository {
  snapshot(): Promise<Database>;
  getRankingConfig(): Promise<RankingConfig>;
  saveRankingConfig(cfg: RankingConfig): Promise<void>;
  upsertCity(c: City): Promise<void>;
  upsertDish(d: Dish): Promise<void>;
  upsertRestaurant(r: Restaurant): Promise<void>;
  deleteRestaurant(id: string): Promise<void>;
  upsertListing(l: DishListing): Promise<void>;
  deleteListing(id: string): Promise<void>;
  addSubmission(s: CommunitySubmission): Promise<void>;
  setSubmissionStatus(id: string, status: CommunitySubmission["status"]): Promise<void>;
}

let repo: Repository | undefined;

export function getRepo(): Repository {
  if (!repo) {
    repo =
      process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
        ? new SupabaseRepository(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
        : new JsonRepository();
  }
  return repo;
}
