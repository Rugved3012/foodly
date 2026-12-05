import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCity, getCityBoard, getCityDishes } from "@/lib/data";
import { DishCarousels, DishThumb } from "@/components/DishCards";
import { SearchBox } from "@/components/SearchBox";
import { RecentStrip } from "@/components/RecentStrip";
import { Bill, CrowdMeter, MapButtons, PhotoGallery } from "@/components/bits";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[city]">): Promise<Metadata> {
  const city = await getCity((await params).city);
  return { title: city ? `${city.name}: best dishes, ranked` : "City not found" };
}

export default async function CityPage({ params }: PageProps<"/[city]">) {
  const { city: cityId } = await params;
  const city = await getCity(cityId);
  if (!city) notFound();
  const dishes = await getCityDishes(city.id);
  if (city.kind === "destination") return <Destination cityId={city.id} />;

  const ranked = dishes.filter((d) => d.count > 0).sort((a, b) => b.count - a.count);
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-8">
      <section className="grid items-end gap-6 md:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="eyebrow">📍 {city.state} · {city.status === "live" ? "Launch city" : "Beta"}</p>
          <h1 className="display mt-2 text-6xl md:text-8xl">
            {city.name}
            <span className="text-tomato">.</span>
          </h1>
          <p className="mt-3 max-w-xl text-lg text-ink-soft">{city.blurb}</p>
        </div>
        <div className="space-y-3">
          <SearchBox cityId={city.id} />
          <div className="flex flex-wrap gap-2">
            <Link href={`/roulette?city=${city.id}`} className="btn btn-mustard !text-sm">🎡 Spin the roulette</Link>
            <Link href={`/gems?city=${city.id}`} className="btn !text-sm">💎 Hidden Gem Mode</Link>
            <Link href={`/explore?city=${city.id}`} className="btn !text-sm">🗺️ Map</Link>
          </div>
        </div>
      </section>

      <RecentStrip cityId={city.id} dishes={dishes.map(({ id, name, glyph }) => ({ id, name, glyph }))} />

      {ranked.length > 0 && (
        <section>
          <p className="eyebrow">Most scouted in {city.name}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ranked.slice(0, 8).map((d) => (
              <Link key={d.id} href={`/${city.id}/${d.id}`} className="chip !px-3 !py-1.5 !text-sm hover:!bg-mustard">
                {d.glyph} {d.name} <span className="text-ink-soft">· #1 {d.topPick}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <DishCarousels dishes={dishes} cityId={city.id} />
    </div>
  );
}

async function Destination({ cityId }: { cityId: string }) {
  const city = (await getCity(cityId))!;
  const board = await getCityBoard(cityId);
  const places = [...new Map(board.map((b) => [b.restaurant.id, b])).values()];
  const featured = places.find((p) => p.restaurant.tags.includes("featured")) ?? places[0];
  return (
    <div>
      <section className="relative overflow-hidden border-b-[3px] border-line bg-sea text-cream">
        <svg aria-hidden viewBox="0 0 1200 120" className="absolute bottom-0 h-16 w-full" preserveAspectRatio="none">
          <path d="M0 60 Q150 0 300 60 T600 60 T900 60 T1200 60 V120 H0Z" fill="var(--bg)" />
        </svg>
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-12">
          <span className="chip !bg-cream !text-chocolate">🧳 FoOdLY Destination</span>
          <h1 className="display mt-4 text-7xl md:text-9xl">{city.name}</h1>
          <p className="mt-2 text-xl font-semibold">{city.tagline}</p>
          <p className="mt-3 max-w-2xl text-cream/85">{city.blurb}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {city.highlights?.map((h) => (
              <span key={h} className="chip !border-cream !bg-transparent !text-cream">🌊 {h}</span>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
        {featured && (
          <section className="sticker grid overflow-hidden md:grid-cols-[1fr_1.2fr]">
            <div className="border-b-[3px] border-line p-4 md:border-b-0 md:border-r-[3px]">
              <PhotoGallery photos={featured.restaurant.photos} name={featured.restaurant.name} />
            </div>
            <div className="space-y-4 p-6">
              <span className="chip !bg-mustard !text-chocolate">⭐ Featured coastal kitchen</span>
              <h2 className="display text-4xl md:text-5xl">{featured.restaurant.name}</h2>
              <p className="text-lg">
                Best for <b>seafood</b> and authentic, home-style Konkani food. Order the <b>{featured.listing.signatureItem.toLowerCase()}</b>.
              </p>
              <p className="text-sm text-ink-soft">{featured.listing.why}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <CrowdMeter crowd={featured.restaurant.crowd} compact />
                <Bill cost={featured.restaurant.costForTwo} />
              </div>
              <MapButtons r={featured.restaurant} />
              <Link href={`/place/${featured.restaurant.id}`} className="inline-block font-bold underline decoration-2 underline-offset-4">
                Full details →
              </Link>
            </div>
          </section>
        )}

        <section>
          <p className="eyebrow">What to eat on the coast</p>
          <h2 className="display mb-4 text-4xl">The Konkan plate</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { g: "🐠", n: "Fish thali", d: "Fried fish, curry, rice, bhakri and sol kadhi on one plate.", href: "fish-thali", a: "#1E8C93" },
              { g: "🦐", n: "Seafood", d: "Whatever the boats brought in: surmai, pomfret, prawns, crab.", href: "seafood", a: "#1F6F8B" },
              { g: "🥥", n: "Konkani curries", d: "Coconut-rich, kokum-sour, gently spiced.", href: "fish-thali", a: "#D9621F" },
              { g: "🍹", n: "Sol kadhi", d: "Pink kokum-coconut cooler to finish.", href: "fish-thali", a: "#C94F7C" },
            ].map((x) => (
              <Link key={x.n} href={`/${city.id}/${x.href}`} className="sticker group space-y-3 p-3 hover:-translate-y-1 transition">
                <DishThumb glyph={x.g} accent={x.a} />
                <p className="display text-xl group-hover:text-tomato">{x.n}</p>
                <p className="text-sm text-ink-soft">{x.d}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="sticker-sm bg-mustard/15 p-4 text-sm">
          <b>Destination notes.</b> Diveagar is a small coastal village, and many khanawals are family homes: hours, menus and prices
          change with the season and the catch. Everything here is marked as an estimate until verified. Been recently?{" "}
          <Link href={`/submit?city=${city.id}`} className="font-bold underline">Send us your report and photos</Link>.
        </section>
      </div>
    </div>
  );
}
