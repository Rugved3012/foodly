import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCity, getCityBoard, getCityDishes } from "@/lib/data";
import { DishCarousels } from "@/components/DishCards";
import { SearchBox } from "@/components/SearchBox";
import { RecentStrip } from "@/components/RecentStrip";
import { Bill, Confidence, CrowdMeter, MapButtons, PhotoGallery, SaveButtons, ScoreRing } from "@/components/bits";
import { PlatePicker } from "@/components/PlatePicker";
import { MascotIcon } from "@/components/Mascot";
import { DESTINATION_GUIDES } from "@/content/destinations";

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
  const guide = DESTINATION_GUIDES[cityId];
  const places = [...new Map(board.map((b) => [b.restaurant.id, b])).values()];
  const featured = places.find((p) => p.restaurant.id === guide?.featuredId) ?? places.find((p) => p.restaurant.tags.includes("featured")) ?? places[0];
  const entries = featured ? board.filter((b) => b.restaurant.id === featured.restaurant.id) : [];
  const r = featured?.restaurant;
  const sources = entries.flatMap((e) => e.listing.evidence.filter((x) => x.url).map((x) => ({ ...x, dish: e.dish })));

  return (
    <div>
      {/* HERO: the beach */}
      <section className="relative overflow-hidden border-b-[3px] border-line text-cream" style={{ background: "linear-gradient(180deg, #F7B267 0%, #F4845F 28%, var(--sea) 62%, #145F66 100%)" }}>
        <div aria-hidden className="absolute right-[8%] top-10 size-28 rounded-full bg-mustard shadow-[0_0_80px_30px_rgba(255,200,87,.55)] md:size-40" />
        <span aria-hidden className="dv-bob absolute bottom-10 right-[10%] text-5xl md:text-6xl">⛵</span>
        <span aria-hidden className="dv-bob absolute bottom-12 left-[45%] hidden text-3xl [animation-delay:-1.4s] md:block">🐟</span>
        <svg aria-hidden viewBox="0 0 2400 120" className="dv-wave absolute bottom-6 h-16 w-[200%] opacity-40" preserveAspectRatio="none">
          <path d="M0 60 Q150 10 300 60 T600 60 T900 60 T1200 60 T1500 60 T1800 60 T2100 60 T2400 60 V120 H0Z" fill="#E8F6F3" />
        </svg>
        <svg aria-hidden viewBox="0 0 2400 120" className="dv-wave dv-wave-slow absolute bottom-0 h-16 w-[200%]" preserveAspectRatio="none">
          <path d="M0 70 Q150 20 300 70 T600 70 T900 70 T1200 70 T1500 70 T1800 70 T2100 70 T2400 70 V120 H0Z" fill="var(--bg)" />
        </svg>
        <div className="relative mx-auto max-w-6xl px-4 pb-32 pt-12">
          <div className="flex flex-wrap gap-2">
            <span className="chip !bg-cream !text-chocolate">🧳 FoOdLY Destination</span>
            <span className="chip !border-cream !bg-transparent !text-cream">{city.state}</span>
          </div>
          <p className="mt-6 font-mono text-sm uppercase tracking-widest text-cream/90">{guide?.kicker ?? city.tagline}</p>
          <h1 className="display text-7xl drop-shadow-[4px_4px_0_rgba(59,36,22,.45)] md:text-9xl">{city.name}</h1>
          <p className="display mt-2 max-w-3xl text-3xl md:text-4xl">{guide?.headline ?? city.tagline}</p>
          <p className="mt-4 max-w-2xl text-lg text-cream/90">{guide?.subhead ?? city.blurb}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {city.highlights?.map((h) => (
              <span key={h} className="chip !border-cream !bg-chocolate/20 !text-cream">🌊 {h}</span>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-10">
        {/* THE ONLY TABLE IN TOWN */}
        {featured && r && (
          <section aria-labelledby="the-table">
            <p className="eyebrow">The board</p>
            <h2 id="the-table" className="display mb-5 text-4xl md:text-5xl">
              The only table in town <span className="text-sea">(we checked)</span>
            </h2>
            <div className="sticker grid overflow-hidden md:grid-cols-[1fr_1.25fr]">
              <div className="relative border-b-[3px] border-line p-4 md:border-b-0 md:border-r-[3px]">
                <PhotoGallery photos={r.photos} name={r.name} />
                <div className="display absolute left-2 top-2 grid size-20 -rotate-12 place-items-center rounded-full border-[3px] border-line bg-mustard text-center text-xl leading-none text-chocolate shadow-[3px_3px_0_var(--shadow)]">
                  #1<span className="text-[10px] font-mono">of 1</span>
                </div>
              </div>
              <div className="space-y-4 p-6">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <span className="chip !bg-sea !text-cream">🦐 Konkani seafood khanawal</span>
                    <h3 className="display mt-2 text-4xl md:text-5xl">{r.name}</h3>
                    <p className="text-sm font-semibold text-ink-soft">📍 {r.address ?? r.area}</p>
                  </div>
                  <ScoreRing score={featured.score} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {entries.map((e) => (
                    <Link key={e.dish.id} href={`/${city.id}/${e.dish.id}`} className={`chip ${e.label.provisional ? "border-dashed" : "!bg-mustard !text-chocolate"}`}>
                      {e.dish.glyph} {e.dish.name}: {e.label.emoji} {e.label.title}
                    </Link>
                  ))}
                </div>
                <p className="text-lg">
                  Order the <b>{featured.listing.signatureItem.toLowerCase()}</b>. {featured.listing.why}
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <CrowdMeter crowd={r.crowd} compact />
                  <Bill cost={r.costForTwo} />
                </div>
                {r.hours && <p className="text-sm">🕛 <b>{r.hours.text}</b></p>}
                <Confidence level={featured.confidence.level} value={featured.confidence.value} />
                <div className="flex flex-wrap items-center gap-2">
                  <MapButtons r={r} />
                  <SaveButtons restaurantId={r.id} cityId={city.id} />
                </div>
                <Link href={`/place/${r.id}`} className="btn btn-primary">See the full place page →</Link>
              </div>
            </div>
          </section>
        )}

        {/* WHAT TO ORDER */}
        {guide && (
          <section aria-labelledby="what-to-order">
            <p className="eyebrow">Fry or thali?</p>
            <h2 id="what-to-order" className="display mb-5 text-4xl md:text-5xl">What do I order?</h2>
            <PlatePicker plates={guide.plates} />
          </section>
        )}

        {/* FIELD NOTES */}
        {guide && (
          <section aria-labelledby="field-notes">
            <p className="eyebrow">Field notes</p>
            <h2 id="field-notes" className="display mb-5 text-4xl md:text-5xl">Before you go</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {guide.notes.map((n, i) => (
                <li key={n.title} className={`sticker-sm relative bg-surface p-5 ${["-rotate-1", "rotate-1", "rotate-[0.5deg]"][i % 3]}`}>
                  <span aria-hidden className="absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2 rounded-sm bg-mustard/70" />
                  <p className="text-4xl">{n.icon}</p>
                  <p className="display mt-2 text-2xl">{n.title}</p>
                  <p className="mt-1 text-[15px] text-ink-soft">{n.body}</p>
                  <p className="mt-3 font-mono text-[10px] uppercase text-ink-soft">
                    {n.editorial ? (
                      "FoOdLY note"
                    ) : n.source ? (
                      <a href={n.source.url} target="_blank" rel="noopener noreferrer" className="underline">
                        {n.source.label} · unverified
                      </a>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* A DAY */}
        {guide && (
          <section aria-labelledby="a-day" className="sticker overflow-hidden">
            <div className="grid md:grid-cols-[260px_1fr]">
              <div className="flex flex-col items-center justify-center gap-3 border-b-[3px] border-line bg-sea p-6 text-center text-cream md:border-b-0 md:border-r-[3px]">
                <MascotIcon className="dv-bob w-28" />
                <p className="display text-3xl" id="a-day">A Diveagar food day</p>
                <p className="font-mono text-[10px] uppercase">FoOdLY&apos;s suggestion, not a review</p>
              </div>
              <ol className="relative space-y-4 p-6">
                {guide.day.map((d, i) => (
                  <li key={d.time} className="flex gap-4">
                    <span className="display grid size-11 shrink-0 place-items-center rounded-full border-[3px] border-line text-lg" style={{ background: ["#FFC857", "#F4845F", "#C9B6E4", "#F7B267", "#1E8C93"][i % 5] }}>
                      {i + 1}
                    </span>
                    <div>
                      <p className="display text-xl">{d.time}</p>
                      <p className="text-ink-soft">{d.what}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* RECEIPTS */}
        {sources.length > 0 && (
          <section aria-labelledby="receipts">
            <p className="eyebrow">The receipts</p>
            <h2 id="receipts" className="display mb-4 text-4xl">Where all this comes from</h2>
            <ul className="space-y-2">
              {sources.map((e) => (
                <li key={`${e.dish.id}-${e.id}`} className="sticker-sm flex gap-3 p-3 text-sm">
                  <span aria-hidden>{e.sentiment === "positive" ? "👍" : e.sentiment === "negative" ? "👎" : "🤷"}</span>
                  <div>
                    <a href={e.url} target="_blank" rel="noopener noreferrer" className="font-bold underline">{e.title}</a>{" "}
                    <span className="font-mono text-[10px] uppercase text-ink-soft">{e.dish.glyph} {e.dish.name} · unverified</span>
                    <p className="text-ink-soft">{e.summary}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="sticker-sm bg-mustard/15 p-4 text-sm">
          <b>Why only one place?</b> Diveagar is a small village and this board is about the one khanawal people keep coming back to.
          Reviews of it are genuinely mixed, so we show the good and the grumbles. Everything here comes from review pages read through
          search summaries and is <b>unverified</b> until someone checks it. Hours, prices and the menu change with the season and the
          catch. Been recently?{" "}
          <Link href={`/submit?city=${city.id}`} className="font-bold underline">Send us your report and photos</Link>.
        </section>
      </div>
    </div>
  );
}
