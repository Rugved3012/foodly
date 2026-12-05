"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import type { RankedListing } from "@/lib/ranking";
import type { Dish } from "@/lib/types";
import { SIGNAL_LABELS } from "@/config/ranking";
import { Bill, Confidence, CrowdMeter, CROWD, MapButtons, PhotoGallery, SaveButtons, ScoreRing } from "./bits";
import { foodly } from "@/lib/store";

type Sort = "rank" | "bill" | "crowd" | "gems";
const SORTS: { id: Sort; label: string }[] = [
  { id: "rank", label: "🏆 FoOdLY rank" },
  { id: "bill", label: "💸 Cheapest" },
  { id: "crowd", label: "😌 Least crowded" },
  { id: "gems", label: "💎 Gems first" },
];

const RANK_COLORS = ["var(--mustard)", "var(--lilac)", "var(--burnt)", "var(--cream-deep)", "var(--cream-deep)"];

const EVIDENCE_ICON: Record<string, string> = {
  reddit: "👽",
  instagram: "📸",
  youtube: "▶️",
  blog: "✍️",
  news: "📰",
  community: "🐘",
  editorial: "📝",
};

export function RankBoard({ ranked, dish, cityId }: { ranked: RankedListing[]; dish: Dish; cityId: string }) {
  const [sort, setSort] = useState<Sort>("rank");
  useEffect(() => foodly.pushRecent(cityId, dish.id), [cityId, dish.id]);

  const ordered = useMemo(() => {
    const list = [...ranked];
    if (sort === "bill") list.sort((a, b) => (a.restaurant.costForTwo?.min ?? 1e9) - (b.restaurant.costForTwo?.min ?? 1e9));
    if (sort === "crowd")
      list.sort((a, b) => (a.restaurant.crowd ? CROWD[a.restaurant.crowd.level].n : 9) - (b.restaurant.crowd ? CROWD[b.restaurant.crowd.level].n : 9));
    if (sort === "gems") {
      const g = (x: RankedListing) => (["hidden-gem", "underrated"].includes(x.label.id) || x.restaurant.tags.includes("hidden-gem") ? 0 : 1);
      list.sort((a, b) => g(a) - g(b) || a.rank - b.rank);
    }
    return list;
  }, [ranked, sort]);

  const provisional = ranked.length > 0 && ranked.every((r) => r.confidence.level === "low");

  return (
    <div className="space-y-5">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {SORTS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSort(s.id)}
            className={`btn shrink-0 !py-1.5 !text-sm ${sort === s.id ? "btn-mustard" : ""}`}
            aria-pressed={sort === s.id}
          >
            {s.label}
          </button>
        ))}
      </div>

      {provisional && (
        <div className="sticker-sm flex gap-3 bg-mustard/20 p-3 text-sm">
          <span className="text-xl">🧪</span>
          <p>
            <b>Provisional board.</b>{" "}
            {ranked.some((r) => r.evidenceCounts.external > 0)
              ? `Linked sources are attached (${ranked.reduce((a, r) => a + r.evidenceCounts.external, 0)} so far) but a human hasn't verified them yet, and no Reddit threads are in. Expect positions to move.`
              : "These spots are editorial starting points: no Reddit threads, reels or blogs have been attached yet, so positions can change a lot as evidence comes in."}{" "}
            <Link href="/how-we-rank" className="font-bold underline">
              How ranking works
            </Link>
          </p>
        </div>
      )}

      <LayoutGroup>
        <ol className="space-y-5">
          <AnimatePresence initial={false}>
            {ordered.map((r, i) => (
              <motion.li
                key={r.listing.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 26, delay: i * 0.04 }}
              >
                <RankCard r={r} dish={dish} cityId={cityId} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </LayoutGroup>
    </div>
  );
}

function RankCard({ r, dish, cityId }: { r: RankedListing; dish: Dish; cityId: string }) {
  const [open, setOpen] = useState(false);
  const top = r.rank === 1;
  return (
    <article className={`sticker overflow-hidden ${top ? "md:-rotate-[0.4deg]" : ""}`}>
      <div className="grid gap-0 md:grid-cols-[minmax(0,260px)_1fr]">
        <div className="relative border-b-[3px] border-line p-3 md:border-r-[3px] md:border-b-0">
          <PhotoGallery photos={r.restaurant.photos} dishId={dish.id} name={r.restaurant.name} />
          <motion.div
            initial={{ rotate: -30, scale: 0 }}
            animate={{ rotate: -8, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            className="display absolute left-1 top-1 grid size-16 place-items-center rounded-full border-[3px] border-line text-3xl text-chocolate shadow-[3px_3px_0_var(--shadow)]"
            style={{ background: RANK_COLORS[Math.min(r.rank - 1, 4)] }}
          >
            #{r.rank}
          </motion.div>
        </div>

        <div className="space-y-4 p-4 md:p-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <span className={`chip ${r.label.provisional ? "border-dashed" : "!bg-mustard !text-chocolate"}`}>
                  {r.label.emoji} {r.label.title}
                  {r.label.provisional && <span className="font-mono text-[9px] uppercase opacity-70">provisional</span>}
                </span>
                {r.pinned && <span className="chip !bg-lilac/40">📌 Editor override</span>}
              </div>
              <Link href={`/place/${r.restaurant.id}`} className="display text-2xl hover:text-tomato md:text-3xl">
                {r.restaurant.name}
              </Link>
              <p className="text-sm font-semibold text-ink-soft">
                {[r.restaurant.area, r.restaurant.kind.replace("-", " ")].filter(Boolean).join(" · ")}
              </p>
            </div>
            <ScoreRing score={r.score} />
          </div>

          <p className="text-[15px]">
            <span className="font-bold">Order: {r.listing.signatureItem}.</span> {r.listing.why}
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <CrowdMeter crowd={r.restaurant.crowd} compact />
            <Bill cost={r.restaurant.costForTwo} />
          </div>

          <Confidence level={r.confidence.level} value={r.confidence.value} />

          <div className="flex flex-wrap items-center gap-2">
            <MapButtons r={r.restaurant} small />
            <SaveButtons restaurantId={r.restaurant.id} cityId={cityId} small />
          </div>

          <button type="button" onClick={() => setOpen((o) => !o)} className="text-sm font-bold underline decoration-2 underline-offset-4" aria-expanded={open}>
            {open ? "Hide the receipts" : `Why #${r.rank}? See the receipts`}
          </button>
          <AnimatePresence>{open && <Receipts r={r} />}</AnimatePresence>
        </div>
      </div>
    </article>
  );
}

function Receipts({ r }: { r: RankedListing }) {
  return (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
      <div className="space-y-4 rounded-2xl border-2 border-line bg-surface-2 p-4">
        <p className="text-sm">
          <b>
            {r.label.emoji} {r.label.title}:
          </b>{" "}
          {r.label.reason}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(SIGNAL_LABELS) as (keyof typeof SIGNAL_LABELS)[]).map((k) => (
            <div key={k}>
              <div className="flex justify-between text-xs font-semibold">
                <span>{SIGNAL_LABELS[k]}</span>
                <span>{Math.round(r.signals[k] * 100)}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full border border-line">
                <motion.div className="h-full bg-tomato" initial={{ width: 0 }} animate={{ width: `${r.signals[k] * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div>
          <p className="eyebrow mb-2">
            Evidence · {r.evidenceCounts.total} item{r.evidenceCounts.total === 1 ? "" : "s"} · {r.evidenceCounts.verified} verified
          </p>
          <ul className="space-y-2">
            {r.listing.evidence.map((e) => (
              <li key={e.id} className="flex gap-2 text-sm">
                <span>{EVIDENCE_ICON[e.type]}</span>
                <div>
                  <div className="font-semibold">
                    {e.url ? (
                      <a href={e.url} target="_blank" rel="noopener noreferrer" className="underline">
                        {e.title}
                      </a>
                    ) : (
                      e.title
                    )}{" "}
                    <span className="font-mono text-[10px] uppercase text-ink-soft">
                      {e.type} · {e.verified ? "verified" : "unverified"} · {e.publishedOn ? `published ${e.publishedOn.slice(0, 4)}` : e.capturedOn}
                    </span>
                  </div>
                  <p className="text-xs text-ink-soft">{e.summary}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        {r.restaurant.googleRating && (
          <p className="text-xs text-ink-soft">
            For reference only (not used in ranking): Google rating {r.restaurant.googleRating.value} from{" "}
            {r.restaurant.googleRating.count.toLocaleString("en-IN")} reviews, checked {r.restaurant.googleRating.checkedOn}.
          </p>
        )}
        <p className="text-[11px] text-ink-soft">Last updated {r.listing.updatedOn}.</p>
      </div>
    </motion.div>
  );
}
