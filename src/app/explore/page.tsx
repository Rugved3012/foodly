import type { Metadata } from "next";
import { getCityBoard } from "@/lib/data";
import { resolveCity } from "@/lib/cityParam";
import { CityTabs } from "@/components/CityTabs";
import { Explorer, type ExplorerPlace } from "@/components/Explorer";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Food Explorer map" };

export default async function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const city = await resolveCity(searchParams);
  const board = await getCityBoard(city.id);
  const byPlace = new Map<string, ExplorerPlace>();
  for (const b of board) {
    const p = byPlace.get(b.restaurant.id) ?? { restaurant: b.restaurant, dishes: [] };
    p.dishes.push({ id: b.dish.id, name: b.dish.name, glyph: b.dish.glyph, rank: b.rank, label: `${b.label.emoji} ${b.label.title}` });
    byPlace.set(b.restaurant.id, p);
  }
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Food Explorer</p>
          <h1 className="display text-6xl">Eat the map: <span className="text-tomato">{city.name}</span></h1>
        </div>
        <CityTabs base="/explore" active={city.id} />
      </div>
      <Explorer places={[...byPlace.values()]} cityName={city.name} />
    </div>
  );
}
