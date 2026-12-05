import type { Metadata } from "next";
import { getCityBoard } from "@/lib/data";
import { resolveCity } from "@/lib/cityParam";
import { Roulette } from "@/components/Roulette";
import { CityTabs } from "@/components/CityTabs";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Food Roulette" };

export default async function RoulettePage({ searchParams }: PageProps<"/roulette">) {
  const city = await resolveCity(searchParams);
  const board = await getCityBoard(city.id);
  const options = board.map((b) => ({
    id: b.listing.id,
    dishId: b.dish.id,
    dish: b.dish.name,
    glyph: b.dish.glyph,
    accent: b.dish.accent,
    place: b.restaurant.name,
    placeId: b.restaurant.id,
    order: b.listing.signatureItem,
    rank: b.rank,
    label: `${b.label.emoji} ${b.label.title}`,
  }));
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Can&apos;t decide?</p>
          <h1 className="display text-6xl md:text-7xl">Food <span className="text-tomato">Roulette</span></h1>
          <p className="text-ink-soft">Spin for a random dish in {city.name}, then for a spot that serves it.</p>
        </div>
        <CityTabs base="/roulette" active={city.id} />
      </div>
      <Roulette options={options} cityId={city.id} />
    </div>
  );
}
