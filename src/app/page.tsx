import Link from "next/link";
import { db } from "@/lib/data";
import { Mascot, Wordmark } from "@/components/Mascot";
import { SearchBox } from "@/components/SearchBox";
import { CityPicker } from "@/components/CityPicker";

export const dynamic = "force-dynamic";

const BADGES = [
  { e: "👑", t: "The Legend", d: "Top of the board with strong, verified evidence." },
  { e: "🙌", t: "Crowd Favourite", d: "Keeps coming up in community threads." },
  { e: "💎", t: "Hidden Gem", d: "Locals swear by it. Instagram hasn't found it." },
  { e: "📸", t: "Worth the Hype", d: "All over the reels, and the food backs it up." },
  { e: "🌱", t: "Underrated Pick", d: "Fewer mentions, almost all of them glowing." },
];

export default async function Home() {
  const d = await db();
  const counts = Object.fromEntries(d.cities.map((c) => [c.id, d.listings.filter((l) => l.cityId === c.id).length]));
  const marquee = [...d.dishes, ...d.dishes];

  return (
    <div>
      {/* HERO */}
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-8 md:grid-cols-[1.15fr_1fr] md:pt-14">
        <div className="space-y-6">
          <span className="chip !bg-mustard !text-chocolate">🐘 City food guide · Pune first</span>
          <h1 className="display text-[3.2rem] leading-[0.9] sm:text-7xl md:text-[5.6rem]">
            Where&apos;s the <span className="text-tomato">best</span> <span className="relative inline-block -rotate-2 rounded-2xl bg-mustard px-3 text-chocolate">butter chicken</span> in town?
          </h1>
          <p className="max-w-xl text-lg text-ink-soft">
            <Wordmark className="text-xl" /> ranks places <b className="text-ink">dish by dish</b>, from what locals actually say, not star
            ratings. Street stalls, local legends and hidden gems, with the receipts to back it up.
          </p>
          <SearchBox big />
        </div>
        <div className="relative">
          <div className="absolute inset-6 -z-10 rotate-3 rounded-[40px] border-[3px] border-line bg-tomato" />
          <div className="sticker -rotate-2 p-6">
            <Mascot className="w-full" />
            <p className="mt-2 text-center font-mono text-xs text-ink-soft">psst, poke the elephant (it really loves that burger)</p>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="mt-14 overflow-hidden border-y-[3px] border-line bg-chocolate py-3 text-cream" aria-hidden>
        <div className="marquee flex w-max gap-8 whitespace-nowrap">
          {marquee.map((x, i) => (
            <span key={i} className="display text-2xl">
              {x.glyph} {x.name} <span className="text-mustard">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* CITY PICKER */}
      <section className="mx-auto max-w-6xl px-4 py-14" aria-labelledby="pick-city">
        <p className="eyebrow">Step 1</p>
        <h2 id="pick-city" className="display mb-6 text-4xl md:text-5xl">
          Pick your city
        </h2>
        <CityPicker cities={d.cities} counts={counts} />
      </section>

      {/* BADGES */}
      <section className="mx-auto max-w-6xl px-4 pb-6">
        <div className="sticker grid gap-6 p-6 md:grid-cols-[1fr_1.4fr] md:p-10">
          <div>
            <p className="eyebrow">The FoOdLY board</p>
            <h2 className="display mt-2 text-4xl">Badges you earn, not buy.</h2>
            <p className="mt-3 text-ink-soft">
              Every badge comes from the evidence behind it: Reddit threads, reels, blogs and FoOdLY community reports, each one
              linked. Google ratings are shown for reference and never used in the score. When the evidence is thin, we say so.
            </p>
            <Link href="/how-we-rank" className="btn btn-primary mt-5">
              How we rank →
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {BADGES.map((b, i) => (
              <li key={b.t} className={`sticker-sm flex gap-3 p-3 ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
                <span className="text-3xl">{b.e}</span>
                <div>
                  <p className="display text-lg">
                    #{i + 1} {b.t}
                  </p>
                  <p className="text-sm text-ink-soft">{b.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/roulette", e: "🎡", t: "Food Roulette", d: "Can't decide? Spin it." },
          { href: "/gems", e: "💎", t: "Hidden Gem Mode", d: "Only the underrated ones." },
          { href: "/explore", e: "🗺️", t: "Food Explorer", d: "Browse spots on the map." },
          { href: "/me", e: "🪣", t: "Bucket List", d: "Save it, eat it, tick it." },
        ].map((f, i) => (
          <Link key={f.href} href={f.href} className={`sticker group p-5 transition hover:-translate-y-1 ${["bg-mustard/20", "bg-lilac/20", "bg-lettuce/20", "bg-tomato/10"][i]}`}>
            <span className="text-4xl transition group-hover:scale-110 inline-block">{f.e}</span>
            <p className="display mt-3 text-2xl">{f.t}</p>
            <p className="text-sm text-ink-soft">{f.d}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
