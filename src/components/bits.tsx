"use client";

import { useState } from "react";
import { useClientValue } from "@/lib/useClient";
import { motion } from "framer-motion";
import type { CostForTwo, CrowdInfo, CrowdLevel, DataBasis, Photo, Restaurant } from "@/lib/types";
import type { ConfidenceLevel } from "@/lib/ranking";
import { deviceMapsUrl, directionsUrl, formatINR, googleMapsUrl } from "@/lib/maps";
import { foodly, useFoodly } from "@/lib/store";

export const BASIS_LABEL: Record<DataBasis, string> = {
  verified: "Verified",
  "editorial-estimate": "Estimate",
  community: "Community",
  live: "Live",
};

export function BasisTag({ basis, date }: { basis: DataBasis; date?: string }) {
  const tone =
    basis === "verified" || basis === "live"
      ? "bg-lettuce/30"
      : basis === "community"
        ? "bg-lilac/40"
        : "bg-mustard/30";
  return (
    <span
      className={`rounded-md border border-line/40 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${tone}`}
      title={date ? `Last checked ${date}` : basis === "editorial-estimate" ? "FoOdLY team estimate, not yet verified" : undefined}
    >
      {BASIS_LABEL[basis]}
      {date ? ` · ${date}` : ""}
    </span>
  );
}

/* ---------------- Crowd meter ---------------- */

export const CROWD: Record<CrowdLevel, { emoji: string; label: string; blurb: string; color: string; n: number }> = {
  chill: { emoji: "🟢", label: "Chill", blurb: "Usually less crowded", color: "var(--lettuce)", n: 1 },
  moderate: { emoji: "🟡", label: "Moderate", blurb: "Some waiting expected", color: "var(--mustard)", n: 2 },
  packed: { emoji: "🔴", label: "Packed", blurb: "Expect a crowd", color: "var(--tomato)", n: 3 },
  crazy: { emoji: "🔥", label: "Crazy Rush", blurb: "Very busy at peak hours", color: "var(--burnt)", n: 4 },
};
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CrowdMeter({ crowd, compact = false }: { crowd?: CrowdInfo; compact?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const [day, setDay] = useState(() => (new Date().getDay() + 6) % 7);
  if (!crowd) {
    return <div className="text-xs font-semibold text-ink-soft">👥 Crowd: no data yet</div>;
  }
  const c = CROWD[crowd.level];
  const levels = Object.values(CROWD);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold">👥 Crowd</span>
        <BasisTag basis={crowd.basis} date={crowd.checkedOn} />
      </div>
      <div className="flex items-center gap-2" onMouseLeave={() => setHover(null)}>
        <div className="flex items-end gap-1" role="meter" aria-valuemin={1} aria-valuemax={4} aria-valuenow={c.n} aria-label={`Crowd level: ${c.label}`}>
          {levels.map((l, i) => (
            <motion.span
              key={l.label}
              onMouseEnter={() => setHover(i)}
              initial={{ scaleY: 0.2 }}
              whileInView={{ scaleY: 1 }}
              transition={{ delay: i * 0.08, type: "spring", stiffness: 300 }}
              className="block w-4 origin-bottom rounded-[4px] border-2 border-line"
              style={{ height: 8 + i * 5, background: i < c.n ? l.color : "transparent" }}
            />
          ))}
        </div>
        <span className="text-sm font-bold">
          {(hover !== null ? levels[hover] : c).emoji} {(hover !== null ? levels[hover] : c).label}
        </span>
        {!compact && <span className="text-xs text-ink-soft">{(hover !== null ? levels[hover] : c).blurb}</span>}
      </div>
      {!compact && crowd.note && <p className="text-xs text-ink-soft">{crowd.note}</p>}
      {!compact && crowd.weekly && (
        <div>
          <div className="mb-1 flex gap-1">
            {DAYS.map((d, i) => (
              <button
                key={d}
                type="button"
                onClick={() => setDay(i)}
                className={`rounded-md px-1.5 text-[11px] font-bold ${i === day ? "bg-mustard text-chocolate" : "text-ink-soft"}`}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="flex h-14 items-end gap-[2px]">
            {crowd.weekly[day].map((v, h) => (
              <motion.div
                key={`${day}-${h}`}
                title={`${h}:00, ${Math.round(v * 100)}% busy`}
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(4, v * 100)}%` }}
                className="flex-1 rounded-t-sm"
                style={{ background: v > 0.75 ? "var(--tomato)" : v > 0.45 ? "var(--mustard)" : "var(--lettuce)" }}
              />
            ))}
          </div>
          <div className="flex justify-between font-mono text-[10px] text-ink-soft">
            <span>12am</span>
            <span>12pm</span>
            <span>11pm</span>
          </div>
        </div>
      )}
      {!compact && crowd.basis !== "live" && (
        <p className="text-[11px] text-ink-soft">Not live. Crowd levels are estimates until a sourced feed is connected.</p>
      )}
    </div>
  );
}

/* ---------------- Bill ---------------- */

export function Bill({ cost }: { cost?: CostForTwo }) {
  if (!cost) return <div className="text-xs font-semibold text-ink-soft">🧾 Bill for two: not researched yet</div>;
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold">🧾 Bill for two</span>
        <BasisTag basis={cost.basis} date={cost.checkedOn} />
      </div>
      <div className="display text-xl">
        {formatINR(cost.min)}–{formatINR(cost.max)}
      </div>
      <p className="text-[11px] text-ink-soft">Approximate. Prices change; tell us if this is off.</p>
    </div>
  );
}

/* ---------------- Confidence + score ---------------- */

export function Confidence({ level, value }: { level: ConfidenceLevel; value: number }) {
  const text = { high: "Strong evidence", medium: "Decent evidence", low: "Thin evidence" }[level];
  const color = { high: "var(--lettuce)", medium: "var(--mustard)", low: "var(--burnt)" }[level];
  return (
    <div className="flex items-center gap-2" title="How much sourced, verified evidence supports this position">
      <span className="text-xs font-bold">Confidence</span>
      <span className="relative h-2.5 w-20 overflow-hidden rounded-full border-2 border-line">
        <motion.span
          className="absolute inset-y-0 left-0"
          style={{ background: color }}
          initial={{ width: 0 }}
          whileInView={{ width: `${Math.max(6, value * 100)}%` }}
        />
      </span>
      <span className="text-xs font-semibold text-ink-soft">{text}</span>
    </div>
  );
}

export function ScoreRing({ score, size = 64 }: { score: number; size?: number }) {
  const r = size / 2 - 6;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} aria-label={`FoOdLY score ${Math.round(score)} out of 100`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="var(--surface)" stroke="var(--surface-2)" strokeWidth={6} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--tomato)"
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - score / 100) }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </svg>
      <span className="display absolute text-lg">{Math.round(score)}</span>
    </div>
  );
}

/* ---------------- Maps ---------------- */

export function MapButtons({ r, small = false }: { r: Pick<Restaurant, "googleMapsUrl" | "coordinates" | "mapsQuery">; small?: boolean }) {
  const ua = useClientValue(() => navigator.userAgent, "");
  const device = ua ? deviceMapsUrl(r, ua) : null;
  const cls = small ? "btn !px-3 !py-1 !text-xs" : "btn !text-sm";
  return (
    <div className="flex flex-wrap gap-2">
      <a className={`${cls} btn-mustard`} href={directionsUrl(r)} target="_blank" rel="noopener noreferrer">
        🧭 Take me there
      </a>
      <a className={cls} href={googleMapsUrl(r)} target="_blank" rel="noopener noreferrer">
        🗺️ Google Maps
      </a>
      {device && !device.startsWith("https://www.google.com") && (
        <a className={cls} href={device} target="_blank" rel="noopener noreferrer">
          📱 Device maps
        </a>
      )}
    </div>
  );
}

/* ---------------- Personal actions ---------------- */

export function SaveButtons({ restaurantId, cityId, small = false }: { restaurantId: string; cityId: string; small?: boolean }) {
  const me = useFoodly();
  const fav = me.favourites.includes(restaurantId);
  const bucket = me.bucket.some((b) => b.kind === "place" && b.id === restaurantId);
  const been = !!me.been[restaurantId];
  const cls = small ? "chip cursor-pointer !text-xs" : "btn !text-sm";
  return (
    <div className="flex flex-wrap gap-2">
      <motion.button whileTap={{ scale: 1.25 }} type="button" className={`${cls} ${fav ? "!bg-tomato !text-cream" : ""}`} aria-pressed={fav} onClick={() => foodly.toggleFavourite(restaurantId)}>
        {fav ? "❤️ Favourite" : "🤍 Favourite"}
      </motion.button>
      <motion.button whileTap={{ scale: 1.2 }} type="button" className={`${cls} ${bucket ? "!bg-mustard !text-chocolate" : ""}`} aria-pressed={bucket} onClick={() => foodly.toggleBucket("place", restaurantId, cityId)}>
        {bucket ? "🪣 On bucket list" : "🪣 Bucket list"}
      </motion.button>
      <motion.button
        whileTap={{ scale: 1.2 }}
        type="button"
        className={`${cls} ${been ? "!bg-lettuce !text-chocolate" : ""}`}
        aria-pressed={been}
        onClick={() => foodly.markBeen(restaurantId, been ? null : { date: new Date().toISOString().slice(0, 10) })}
      >
        {been ? "✅ Been there" : "📍 Been there"}
      </motion.button>
    </div>
  );
}

/* ---------------- Photos ---------------- */

export function PhotoGallery({ photos, dishId, name }: { photos: Photo[]; dishId?: string; name: string }) {
  const ordered = [...photos].sort((a, b) => Number(b.dishId === dishId) - Number(a.dishId === dishId));
  const [i, setI] = useState(0);
  if (ordered.length === 0) return <PhotoPlaceholder name={name} />;
  const p = ordered[i];
  return (
    <figure className="space-y-2">
      <div className="relative overflow-hidden rounded-2xl border-[3px] border-line bg-surface-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.url} alt={p.caption ?? `Food at ${name}`} className="aspect-[4/3] w-full object-cover" loading="lazy" />
        {ordered.length > 1 && (
          <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
            {ordered.map((x, j) => (
              <button key={x.id} type="button" aria-label={`Photo ${j + 1}`} onClick={() => setI(j)} className={`size-2.5 rounded-full border-2 border-chocolate ${j === i ? "bg-mustard" : "bg-cream"}`} />
            ))}
          </div>
        )}
      </div>
      <figcaption className="text-[11px] text-ink-soft">
        {p.caption && <span className="font-semibold text-ink">{p.caption}. </span>}
        Photo: {p.credit} ·{" "}
        <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
          source
        </a>{" "}
        · {p.license}
      </figcaption>
    </figure>
  );
}

export function PhotoPlaceholder({ name }: { name: string }) {
  return (
    <div className="grid aspect-[4/3] place-items-center rounded-2xl border-[3px] border-dashed border-line/60 bg-surface-2 p-4 text-center">
      <div>
        <div className="text-4xl">📷</div>
        <p className="mt-2 text-sm font-bold">No verified photo of {name} yet</p>
        <p className="mx-auto mt-1 max-w-[26ch] text-xs text-ink-soft">
          We only show real photos of the actual dish, with credit and permission. Never AI images or stock.
        </p>
      </div>
    </div>
  );
}
