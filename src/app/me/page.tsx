import type { Metadata } from "next";
import { db } from "@/lib/data";
import { MyFoodly } from "@/components/MyFoodly";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My FoOdLY" };

export default async function MePage() {
  const d = await db();
  return (
    <MyFoodly
      places={d.restaurants.map((r) => ({ id: r.id, name: r.name, cityId: r.cityId, area: r.area }))}
      dishes={d.dishes.map((x) => ({ id: x.id, name: x.name, glyph: x.glyph }))}
      cities={d.cities.map((c) => ({ id: c.id, name: c.name }))}
    />
  );
}
