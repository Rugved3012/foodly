import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { getRepo } from "@/lib/repo";
import { CitySchema, DishSchema, ListingSchema, RankingSchema, RestaurantSchema } from "@/lib/schemas";

function authorized(req: NextRequest) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return process.env.NODE_ENV !== "production"; // open only in local dev
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const a = Buffer.from(given);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

const Action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("upsertRestaurant"), payload: RestaurantSchema }),
  z.object({ action: z.literal("deleteRestaurant"), payload: z.object({ id: z.string() }) }),
  z.object({ action: z.literal("upsertListing"), payload: ListingSchema }),
  z.object({ action: z.literal("deleteListing"), payload: z.object({ id: z.string() }) }),
  z.object({ action: z.literal("upsertCity"), payload: CitySchema }),
  z.object({ action: z.literal("upsertDish"), payload: DishSchema }),
  z.object({ action: z.literal("saveRanking"), payload: RankingSchema }),
  z.object({ action: z.literal("setSubmission"), payload: z.object({ id: z.string(), status: z.enum(["pending", "approved", "rejected"]) }) }),
]);

export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const repo = getRepo();
  const [data, ranking] = await Promise.all([repo.snapshot(), repo.getRankingConfig()]);
  return NextResponse.json({ data, ranking, open: !process.env.ADMIN_TOKEN });
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = Action.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    return NextResponse.json({ error: `${i?.path.join(".") || "request"}: ${i?.message}` }, { status: 400 });
  }
  const repo = getRepo();
  const { action, payload } = parsed.data;
  try {
    switch (action) {
      case "upsertRestaurant": {
        const d = await repo.snapshot();
        if (!d.cities.some((c) => c.id === payload.cityId)) return NextResponse.json({ error: "Unknown city" }, { status: 400 });
        await repo.upsertRestaurant(payload);
        break;
      }
      case "deleteRestaurant":
        await repo.deleteRestaurant(payload.id);
        break;
      case "upsertListing": {
        const d = await repo.snapshot();
        const r = d.restaurants.find((x) => x.id === payload.restaurantId);
        if (!r || !d.dishes.some((x) => x.id === payload.dishId)) return NextResponse.json({ error: "Unknown place or dish" }, { status: 400 });
        await repo.upsertListing({ ...payload, cityId: r.cityId, pinnedRank: payload.pinnedRank ?? null });
        break;
      }
      case "deleteListing":
        await repo.deleteListing(payload.id);
        break;
      case "upsertCity":
        await repo.upsertCity(payload);
        break;
      case "upsertDish":
        await repo.upsertDish(payload);
        break;
      case "saveRanking":
        await repo.saveRankingConfig(payload);
        break;
      case "setSubmission":
        await repo.setSubmissionStatus(payload.id, payload.status);
        break;
    }
  } catch (err) {
    console.error(`admin ${action} failed`, err);
    return NextResponse.json({ error: "Save failed. Check server logs." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
