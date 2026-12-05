import Link from "next/link";
import type { Metadata } from "next";
import { getCityBoard } from "@/lib/data";
import { resolveCity } from "@/lib/cityParam";
import { CityTabs } from "@/components/CityTabs";
import { Bill, CrowdMeter, MapButtons } from "@/components/bits";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hidden Gem Mode" };

export default async function GemsPage({ searchParams }: PageProps<"/gems">) {
  const city = await resolveCity(searchParams);
  const board = await getCityBoard(city.id);
  const gems = board.filter((b) => ["hidden-gem", "underrated"].includes(b.label.id) || b.restaurant.tags.includes("hidden-gem"));
  // Until evidence earns real Hidden Gem badges, show small local spots as clearly-labelled candidates.
  const candidates = board.filter(
    (b) => !gems.includes(b) && ["stall", "khanawal", "dining-hall"].includes(b.restaurant.kind) && !b.restaurant.tags.includes("legend"),
  );

  return (
    <div className="dark:bg-transparent">
      <section className="border-b-[3px] border-line bg-chocolate text-cream">
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-12">
          <span className="chip !border-cream !bg-transparent !text-cream">💎 Hidden Gem Mode</span>
          <h1 className="display text-6xl md:text-8xl">Off the <span className="text-mustard">hype</span> radar.</h1>
          <p className="max-w-2xl text-cream/80">
            Places locals vouch for that barely show up on social media, and spots where nearly every mention is glowing but
            there just aren&apos;t many of them yet.
          </p>
          <CityTabs base="/gems" active={city.id} />
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
        {gems.length ? (
          <GemGrid items={gems} cityId={city.id} />
        ) : (
          <div className="sticker-sm bg-mustard/15 p-4 text-sm">
            <b>No verified Hidden Gems in {city.name} yet.</b> The badge needs evidence: local recommendations with little
            social-media coverage. As sourced evidence is added, gems appear here automatically.
          </div>
        )}
        {candidates.length > 0 && (
          <section>
            <p className="eyebrow">Gem candidates · unverified</p>
            <h2 className="display mb-4 text-4xl">Small, local, worth a look</h2>
            <GemGrid items={candidates} cityId={city.id} />
          </section>
        )}
      </div>
    </div>
  );
}

function GemGrid({ items, cityId }: { items: Awaited<ReturnType<typeof getCityBoard>>; cityId: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {items.map((b, i) => (
        <article key={b.listing.id} className={`sticker space-y-3 p-5 ${i % 2 ? "md:rotate-[0.6deg]" : "md:-rotate-[0.6deg]"}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="chip">{b.dish.glyph} {b.dish.name} · #{b.rank}</span>
            <span className="chip border-dashed">{b.label.emoji} {b.label.title}{b.label.provisional ? " · provisional" : ""}</span>
          </div>
          <Link href={`/place/${b.restaurant.id}`} className="display block text-3xl hover:text-tomato">{b.restaurant.name}</Link>
          <p className="text-sm"><b>Order: {b.listing.signatureItem}.</b> {b.listing.why}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <CrowdMeter crowd={b.restaurant.crowd} compact />
            <Bill cost={b.restaurant.costForTwo} />
          </div>
          <MapButtons r={b.restaurant} small />
          <Link href={`/${cityId}/${b.dish.id}`} className="text-sm font-bold underline">Full {b.dish.name} board →</Link>
        </article>
      ))}
    </div>
  );
}
