"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { Restaurant } from "@/lib/types";
import { embedUrl } from "@/lib/maps";
import { CrowdMeter, MapButtons } from "./bits";

export interface ExplorerPlace {
  restaurant: Restaurant;
  dishes: { id: string; name: string; glyph: string; rank: number; label: string }[];
}

export function Explorer({ places, cityName }: { places: ExplorerPlace[]; cityName: string }) {
  const [dish, setDish] = useState<string>("all");
  const [area, setArea] = useState<string>("all");
  const [sel, setSel] = useState(places[0]?.restaurant.id);
  const allDishes = useMemo(() => [...new Map(places.flatMap((p) => p.dishes).map((d) => [d.id, d])).values()], [places]);
  const areas = useMemo(() => [...new Set(places.map((p) => p.restaurant.area).filter(Boolean))] as string[], [places]);
  const shown = places.filter(
    (p) => (dish === "all" || p.dishes.some((d) => d.id === dish)) && (area === "all" || p.restaurant.area === area),
  );
  const current = places.find((p) => p.restaurant.id === sel) ?? shown[0];

  if (!places.length) return <div className="sticker p-10 text-center text-ink-soft">No spots on the {cityName} map yet.</div>;

  return (
    <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <select aria-label="Filter by dish" className="input !py-2 text-sm font-bold" value={dish} onChange={(e) => setDish(e.target.value)}>
            <option value="all">🍽️ All dishes</option>
            {allDishes.map((d) => <option key={d.id} value={d.id}>{d.glyph} {d.name}</option>)}
          </select>
          <select aria-label="Filter by area" className="input !py-2 text-sm font-bold" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="all">📍 All areas</option>
            {areas.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <ul className="no-scrollbar max-h-[560px] space-y-2 overflow-y-auto p-1">
          {shown.map((p) => (
            <motion.li key={p.restaurant.id} layout>
              <button
                type="button"
                onClick={() => setSel(p.restaurant.id)}
                className={`sticker-sm w-full p-3 text-left transition ${current?.restaurant.id === p.restaurant.id ? "!bg-mustard/40 translate-x-1" : "hover:translate-x-1"}`}
              >
                <p className="display text-xl">{p.restaurant.name}</p>
                <p className="text-xs text-ink-soft">{p.restaurant.area ?? cityName}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {p.dishes.map((d) => <span key={d.id} className="chip !text-[11px]">{d.glyph} #{d.rank} {d.name}</span>)}
                </div>
              </button>
            </motion.li>
          ))}
          {!shown.length && <li className="p-4 text-sm text-ink-soft">Nothing matches those filters.</li>}
        </ul>
      </div>
      {current && (
        <div className="sticker overflow-hidden">
          <iframe
            key={current.restaurant.id}
            title={`Map: ${current.restaurant.name}`}
            src={embedUrl(current.restaurant)}
            className="h-[380px] w-full border-b-[3px] border-line md:h-[440px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-0 flex-1">
              <Link href={`/place/${current.restaurant.id}`} className="display text-2xl hover:text-tomato">{current.restaurant.name} →</Link>
              <CrowdMeter crowd={current.restaurant.crowd} compact />
            </div>
            <MapButtons r={current.restaurant} small />
          </div>
          {!current.restaurant.coordinates?.verified && (
            <p className="px-4 pb-4 text-[11px] text-ink-soft">Map pin is a name search on Google Maps; exact coordinates not verified yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
