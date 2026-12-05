"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { DishGroup } from "@/lib/types";

export interface DishCardData {
  id: string;
  name: string;
  group: DishGroup;
  description: string;
  glyph: string;
  accent: string;
  count: number;
  topPick?: string;
}

const GROUP_TITLE: Record<DishGroup, { title: string; kicker: string }> = {
  street: { title: "Street food", kicker: "Eat it standing up" },
  main: { title: "Proper meals", kicker: "Sit down, loosen the belt" },
  world: { title: "World & sweets", kicker: "Beyond the border, into dessert" },
};

/** Illustrated thumbnail: a category glyph on a patterned tile (never a fake food photo). */
export function DishThumb({ glyph, accent, size = "md" }: { glyph: string; accent: string; size?: "md" | "lg" }) {
  return (
    <div
      className={`relative grid place-items-center overflow-hidden rounded-2xl border-[3px] border-line ${size === "lg" ? "size-28 text-6xl" : "h-28 w-full text-5xl"}`}
      style={{
        background: `radial-gradient(circle at 30% 30%, color-mix(in oklab, ${accent} 55%, white) 0 18%, transparent 19%), repeating-linear-gradient(-45deg, ${accent} 0 10px, color-mix(in oklab, ${accent} 80%, black) 10px 20px)`,
      }}
    >
      <span className="drop-shadow-[2px_2px_0_rgba(59,36,22,.6)]">{glyph}</span>
    </div>
  );
}

export function DishCard({ d, cityId, i = 0 }: { d: DishCardData; cityId: string; i?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: i % 2 ? 2 : -2 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 220, damping: 20, delay: (i % 6) * 0.04 }}
      whileHover={{ y: -6, rotate: i % 2 ? 1.5 : -1.5 }}
      className="h-full"
    >
      <Link href={`/${cityId}/${d.id}`} className="sticker group flex h-full flex-col gap-3 p-3 transition-shadow hover:shadow-[8px_8px_0_var(--shadow)]">
        <DishThumb glyph={d.glyph} accent={d.accent} />
        <div className="flex-1 px-1">
          <h3 className="display text-xl group-hover:text-tomato">{d.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{d.description}</p>
        </div>
        <div className="flex items-center justify-between px-1 pb-1">
          <span className={`chip ${d.count ? "!bg-mustard !text-chocolate" : "border-dashed"}`}>
            {d.count ? `${d.count} spot${d.count > 1 ? "s" : ""} ranked` : "Needs scouts"}
          </span>
          <span className="text-xl transition-transform group-hover:translate-x-1">→</span>
        </div>
      </Link>
    </motion.div>
  );
}

export function DishCarousels({ dishes, cityId }: { dishes: DishCardData[]; cityId: string }) {
  return (
    <div className="space-y-12">
      {(Object.keys(GROUP_TITLE) as DishGroup[]).map((g) => {
        const list = dishes.filter((d) => d.group === g).sort((a, b) => b.count - a.count);
        if (!list.length) return null;
        return (
          <section key={g} aria-labelledby={`grp-${g}`}>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{GROUP_TITLE[g].kicker}</p>
                <h2 id={`grp-${g}`} className="display text-3xl md:text-4xl">
                  {GROUP_TITLE[g].title}
                </h2>
              </div>
              <span className="text-sm font-semibold text-ink-soft">{list.length} dishes · swipe →</span>
            </div>
            <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-1">
              {list.map((d, i) => (
                <div key={d.id} className="w-[230px] shrink-0 snap-start">
                  <DishCard d={d} cityId={cityId} i={i} />
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
