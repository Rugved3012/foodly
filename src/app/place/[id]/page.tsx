import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRestaurant } from "@/lib/data";
import { BasisTag, Bill, Confidence, CrowdMeter, MapButtons, PhotoGallery, SaveButtons, ScoreRing } from "@/components/bits";
import { BeenThereNote } from "@/components/BeenThereNote";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/place/[id]">): Promise<Metadata> {
  const r = await getRestaurant((await params).id);
  return { title: r ? `${r.restaurant.name}, ${r.city.name}` : "Place not found" };
}

const SOCIAL_ICON: Record<string, string> = { instagram: "📸", facebook: "👍", website: "🌐", youtube: "▶️", x: "✖️", zomato: "🍴", swiggy: "🛵", other: "🔗" };

export default async function PlacePage({ params }: PageProps<"/place/[id]">) {
  const data = await getRestaurant((await params).id);
  if (!data) notFound();
  const { restaurant: r, city, boards } = data;
  const best = [...boards].sort((a, b) => a.entry.rank - b.entry.rank)[0];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <nav className="text-sm font-semibold text-ink-soft" aria-label="Breadcrumb">
        <Link href={`/${city.id}`} className="underline">{city.name}</Link> / {r.name}
      </nav>

      <section className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
        <div className="sticker p-3">
          <PhotoGallery photos={r.photos} dishId={best?.dish.id} name={r.name} />
        </div>
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="chip">{r.kind.replace("-", " ")}</span>
              {r.tags.map((t) => <span key={t} className="chip !bg-surface-2">#{t}</span>)}
            </div>
            <h1 className="display mt-3 text-5xl md:text-6xl">{r.name}</h1>
            <p className="mt-1 font-semibold text-ink-soft">{[r.area, city.name].filter(Boolean).join(", ")}</p>
            {r.address && <p className="text-sm">{r.address}</p>}
          </div>
          <MapButtons r={r} />
          <SaveButtons restaurantId={r.id} cityId={city.id} />
          <BeenThereNote restaurantId={r.id} />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="sticker p-5"><CrowdMeter crowd={r.crowd} /></div>
        <div className="sticker p-5"><Bill cost={r.costForTwo} /></div>
        <div className="sticker space-y-2 p-5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold">🕒 Opening hours</span>
            {r.hours && <BasisTag basis={r.hours.verified ? "verified" : "editorial-estimate"} date={r.hours.checkedOn} />}
          </div>
          <p className="font-semibold">{r.hours?.text ?? "Not verified yet. Check Google Maps before you go."}</p>
          {r.googleRating && (
            <p className="text-xs text-ink-soft">
              Google rating (reference only, not used in ranking): {r.googleRating.value} · {r.googleRating.count.toLocaleString("en-IN")} reviews · {r.googleRating.checkedOn}
            </p>
          )}
        </div>
      </section>

      <section>
        <p className="eyebrow">Dish by dish</p>
        <h2 className="display mb-4 text-4xl">Where {r.name} ranks</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {boards.map(({ dish, entry, of }) => (
            <Link key={dish.id} href={`/${city.id}/${dish.id}`} className="sticker group flex items-center gap-4 p-4 transition hover:-translate-y-1">
              <div className="display grid size-16 shrink-0 place-items-center rounded-full border-[3px] border-line bg-mustard text-2xl text-chocolate">#{entry.rank}</div>
              <div className="min-w-0 flex-1">
                <p className="display text-2xl group-hover:text-tomato">{dish.glyph} {dish.name}</p>
                <p className="text-sm">
                  {entry.label.emoji} {entry.label.title}{entry.label.provisional ? " (provisional)" : ""} · of {of} in {city.name}
                </p>
                <p className="text-sm text-ink-soft">Order: {entry.listing.signatureItem}</p>
                <div className="mt-1"><Confidence level={entry.confidence.level} value={entry.confidence.value} /></div>
              </div>
              <ScoreRing score={entry.score} size={56} />
            </Link>
          ))}
        </div>
      </section>

      <section className="sticker grid gap-6 p-6 md:grid-cols-2">
        <div>
          <p className="eyebrow">Links</p>
          {r.socials.length ? (
            <ul className="mt-2 space-y-1">
              {r.socials.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                    {SOCIAL_ICON[s.platform]} {s.platform}{s.official ? " (official)" : ""}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-ink-soft">No verified social accounts linked yet.</p>
          )}
        </div>
        <div>
          <p className="eyebrow">Research status</p>
          <p className="mt-2 font-semibold">
            {{ verified: "✅ Verified", "partially-verified": "🟡 Partially verified", "needs-research": "🧪 Needs research" }[r.researchStatus]}
          </p>
          <p className="text-sm text-ink-soft">
            Last updated {r.updatedOn}. Sources for each ranking are listed under &ldquo;See the receipts&rdquo; on the dish boards.
          </p>
          <Link href={`/submit?city=${city.id}&place=${encodeURIComponent(r.name)}`} className="mt-3 inline-block text-sm font-bold underline">
            Spotted something wrong or have photos? Tell us →
          </Link>
        </div>
      </section>
    </div>
  );
}
