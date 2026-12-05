import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRestaurant } from "@/lib/data";
import { BasisTag, Bill, Confidence, CrowdMeter, MapButtons, PhotoGallery, SaveButtons, ScoreRing } from "@/components/bits";
import { BeenThereNote } from "@/components/BeenThereNote";
import { embedUrl } from "@/lib/maps";
import { embedSrc } from "@/lib/embeds";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/place/[id]">): Promise<Metadata> {
  const r = await getRestaurant((await params).id);
  return { title: r ? `${r.restaurant.name}, ${r.city.name}` : "Place not found" };
}

const SOCIAL_ICON: Record<string, string> = { instagram: "📸", facebook: "👍", website: "🌐", youtube: "▶️", x: "✖️", zomato: "🍴", swiggy: "🛵", eazydiner: "🍽️", magicpin: "📍", lbb: "📰", other: "🔗" };
const SOCIAL_NAME: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", website: "Website", youtube: "YouTube", x: "X", zomato: "Zomato", swiggy: "Swiggy", eazydiner: "EazyDiner", magicpin: "magicpin", lbb: "LBB", other: "Link" };
const EV_ICON: Record<string, string> = { reddit: "👽", instagram: "📸", youtube: "▶️", blog: "✍️", news: "📰", community: "🐘", editorial: "📝" };

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default async function PlacePage({ params }: PageProps<"/place/[id]">) {
  const data = await getRestaurant((await params).id);
  if (!data) notFound();
  const { restaurant: r, city, boards } = data;
  const top = [...boards].sort((a, b) => Number(b.onBoard) - Number(a.onBoard) || a.entry.rank - b.entry.rank);
  const best = top[0];
  const embeds = r.embeds ?? [];
  const official = r.socials.filter((x) => x.official);
  const listings = r.socials.filter((x) => !x.official);
  const press = [...new Map(boards.flatMap((b) => b.entry.listing.evidence.filter((e) => e.url).map((e) => [e.url!, { e, dish: b.dish }]))).values()];
  const q = encodeURIComponent(`${r.name} ${r.area ?? ""} ${city.name}`.replace(/\s+/g, " ").trim());
  const dishWord = best ? encodeURIComponent(best.dish.name) : "";
  const photoLinks = [
    { label: "Photos on Google Maps", icon: "🗺️", href: `https://www.google.com/maps/search/?api=1&query=${q}` },
    { label: `${best?.dish.name ?? "Food"} photos on Google`, icon: "🖼️", href: `https://www.google.com/search?tbm=isch&q=${q}+${dishWord}` },
    { label: "Reels on Instagram", icon: "📸", href: `https://www.instagram.com/explore/search/keyword/?q=${q}` },
    { label: "Videos on YouTube", icon: "▶️", href: `https://www.youtube.com/results?search_query=${q}+${dishWord}` },
  ];

  return (
    <div className="space-y-10 pb-8">
      {/* COVER */}
      <section className="border-b-[3px] border-line" style={{ background: "linear-gradient(135deg, var(--tomato), var(--burnt))" }}>
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-cream md:grid-cols-[1.2fr_1fr] md:py-12">
          <div className="flex flex-col justify-end gap-4">
            <nav className="text-sm font-semibold text-cream/80" aria-label="Breadcrumb">
              <Link href={`/${city.id}`} className="underline">{city.name}</Link> / {r.name}
            </nav>
            <div className="flex flex-wrap gap-2">
              {top.filter((b) => b.onBoard).slice(0, 3).map(({ dish, entry }) => (
                <Link key={dish.id} href={`/${city.id}/${dish.id}`} className="chip !border-chocolate !bg-mustard !text-chocolate">
                  🏆 #{entry.rank} for {dish.name} in {city.name}
                </Link>
              ))}
              <span className="chip !border-cream !bg-transparent !text-cream">{r.kind.replace("-", " ")}</span>
            </div>
            <h1 className="display text-6xl drop-shadow-[3px_3px_0_rgba(59,36,22,.6)] md:text-8xl">{r.name}</h1>
            <p className="text-lg font-semibold">📍 {[r.address ?? r.area, city.name].filter(Boolean).join(", ")}</p>
            <div className="flex flex-wrap gap-2 [&_.btn]:!text-chocolate">
              <MapButtons r={r} />
            </div>
          </div>
          <div className="sticker rotate-1 p-3 text-ink">
            {r.photos.length ? (
              <PhotoGallery photos={r.photos} dishId={best?.dish.id} name={r.name} />
            ) : (
              <div className="grid aspect-[4/3] place-items-center rounded-2xl border-[3px] border-dashed border-line/60 bg-surface-2 p-5 text-center">
                <div className="space-y-3">
                  <p className="display text-2xl">See the real food 📷</p>
                  <p className="mx-auto max-w-[32ch] text-xs text-ink-soft">
                    We don&apos;t copy other people&apos;s photos. These open the real, current photos where they live:
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {photoLinks.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn justify-center !px-2 !py-1.5 !text-xs">
                        {l.icon} {l.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-10 px-4">
        {/* QUICK FACTS */}
        <section className="grid gap-4 md:grid-cols-3">
          <div className="sticker p-5"><Bill cost={r.costForTwo} /></div>
          <div className="sticker p-5"><CrowdMeter crowd={r.crowd} /></div>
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

        <div className="grid gap-6 md:grid-cols-[1fr_340px]">
          <div className="space-y-10">
            {/* WHAT TO ORDER */}
            <section>
              <p className="eyebrow">What to order</p>
              <h2 className="display mb-4 text-4xl">The plates that put it on the map</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {top.map(({ dish, entry, of, onBoard }) => (
                  <Link key={dish.id} href={`/${city.id}/${dish.id}`} className="sticker group space-y-3 p-4 transition hover:-translate-y-1">
                    <div className="flex items-start gap-3">
                      <span className="grid size-12 shrink-0 place-items-center rounded-xl border-[3px] border-line text-2xl" style={{ background: dish.accent }}>{dish.glyph}</span>
                      <div className="min-w-0 flex-1">
                        <p className="display text-xl group-hover:text-tomato">{entry.listing.signatureItem}</p>
                        <p className="text-xs font-semibold text-ink-soft">{onBoard ? `#${entry.rank} of ${of}` : "Contender (outside the top 5)"} · {dish.name} · {entry.label.emoji} {entry.label.title}{entry.label.provisional ? " (provisional)" : ""}</p>
                      </div>
                      <ScoreRing score={entry.score} size={48} />
                    </div>
                    <p className="text-sm">{entry.listing.why}</p>
                    <Confidence level={entry.confidence.level} value={entry.confidence.value} />
                  </Link>
                ))}
              </div>
            </section>

            {/* REAL POSTS */}
            <section>
              <p className="eyebrow">Real photos & reels</p>
              <h2 className="display mb-4 text-4xl">Straight from the people who ate here</h2>
              {embeds.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {embeds.map((e) => {
                    const src = embedSrc(e);
                    return src ? (
                      <figure key={e.id} className="sticker overflow-hidden">
                        <iframe
                          src={src}
                          title={`${e.kind === "instagram" ? "Instagram post" : "YouTube video"} by ${e.credit}`}
                          className={`w-full ${e.kind === "instagram" ? "h-[560px]" : "aspect-video"}`}
                          loading="lazy"
                          allow="encrypted-media; picture-in-picture"
                          allowFullScreen
                        />
                        <figcaption className="border-t-[3px] border-line px-3 py-2 text-xs">
                          {e.kind === "instagram" ? "📸" : "▶️"} by <b>{e.credit}</b> ·{" "}
                          <a href={e.url} target="_blank" rel="noopener noreferrer" className="underline">view original</a>
                        </figcaption>
                      </figure>
                    ) : null;
                  })}
                </div>
              ) : (
                <div className="sticker-sm space-y-3 p-4">
                  <p className="text-sm">
                    No posts embedded yet. We show public Instagram posts and YouTube videos through their own players, credited to
                    whoever made them, so you see the actual dish without us copying anyone&apos;s photo.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {photoLinks.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn !py-1 !text-xs">
                        {l.icon} {l.label}
                      </a>
                    ))}
                  </div>
                  <Link href={`/submit?city=${city.id}&place=${encodeURIComponent(r.name)}`} className="inline-block text-sm font-bold underline">
                    Posted about {r.name}? Send us your post →
                  </Link>
                </div>
              )}
            </section>

            {/* PRESS */}
            <section>
              <p className="eyebrow">What people say</p>
              <h2 className="display mb-4 text-4xl">Around the web</h2>
              {press.length ? (
                <ul className="space-y-3">
                  {press.map(({ e, dish }) => (
                    <li key={e.url} className="sticker-sm flex gap-3 p-4">
                      <span className="text-2xl">{EV_ICON[e.type]}</span>
                      <div className="min-w-0">
                        <a href={e.url} target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-2 underline-offset-2 hover:text-tomato">
                          {e.title}
                        </a>
                        <p className="mt-0.5 font-mono text-[10px] uppercase text-ink-soft">
                          {host(e.url!)} · {dish.name}{e.publishedOn ? ` · ${e.publishedOn.slice(0, 4)}` : ""} · {e.verified ? "✅ verified" : "unverified"}
                        </p>
                        <p className="mt-1 text-sm text-ink-soft">{e.summary}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-soft">No linked write-ups yet. This place is an editor&apos;s pick waiting for sources.</p>
              )}
            </section>
          </div>

          {/* SIDEBAR */}
          <aside className="space-y-4 md:sticky md:top-24 md:self-start">
            <div className="sticker overflow-hidden">
              <iframe title={`Map of ${r.name}`} src={embedUrl(r)} className="h-64 w-full border-b-[3px] border-line" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <div className="space-y-1 p-3 text-xs text-ink-soft">
                <p className="font-bold text-ink">{r.address ?? [r.area, city.name].filter(Boolean).join(", ")}</p>
                {!r.coordinates?.verified && <p>Pin found by name search on Google Maps; exact location not verified yet.</p>}
              </div>
            </div>
            <div className="sticker space-y-3 p-4">
              <SaveButtons restaurantId={r.id} cityId={city.id} small />
              <BeenThereNote restaurantId={r.id} />
            </div>
            <div className="sticker space-y-3 p-4">
              <p className="eyebrow">Find it online</p>
              {official.length > 0 && (
                <ul className="space-y-1">
                  {official.map((x) => (
                    <li key={x.url}>
                      <a href={x.url} target="_blank" rel="noopener noreferrer" className="font-bold underline">{SOCIAL_ICON[x.platform]} {x.label ?? SOCIAL_NAME[x.platform]} <span className="text-xs">(official)</span></a>
                    </li>
                  ))}
                </ul>
              )}
              {listings.length > 0 && (
                <ul className="space-y-1">
                  {listings.map((x) => (
                    <li key={x.url}>
                      <a href={x.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{SOCIAL_ICON[x.platform]} {x.label ?? SOCIAL_NAME[x.platform]}</a>
                    </li>
                  ))}
                </ul>
              )}
              {!r.socials.length && <p className="text-sm text-ink-soft">No pages linked yet.</p>}
              <p className="text-[11px] text-ink-soft">Listing pages are third-party directories, not run by the restaurant.</p>
            </div>
            <div className="sticker space-y-2 p-4 text-sm">
              <p className="eyebrow">Research status</p>
              <p className="font-semibold">
                {{ verified: "✅ Verified", "partially-verified": "🟡 Partially verified", "needs-research": "🧪 Needs research" }[r.researchStatus]}
              </p>
              <p className="text-xs text-ink-soft">Last updated {r.updatedOn}.</p>
              <Link href={`/submit?city=${city.id}&place=${encodeURIComponent(r.name)}`} className="inline-block font-bold underline">
                Something wrong, or got photos? Tell us →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
