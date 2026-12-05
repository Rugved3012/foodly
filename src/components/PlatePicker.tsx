"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PlateVerdict } from "@/content/destinations";

const MOOD = {
  loved: { chip: "!bg-lettuce !text-chocolate", ring: "var(--lettuce)", label: "Reviewers loved it" },
  split: { chip: "!bg-mustard !text-chocolate", ring: "var(--mustard)", label: "Reviewers are split" },
  careful: { chip: "!bg-tomato !text-cream", ring: "var(--tomato)", label: "Order with care" },
} as const;

/** "What do I order?" Tap a plate, get the verdict and what reviewers actually said. */
export function PlatePicker({ plates }: { plates: PlateVerdict[] }) {
  const [pick, setPick] = useState(plates[0]?.id);
  const [spinning, setSpinning] = useState(false);
  const current = plates.find((p) => p.id === pick) ?? plates[0];

  function surprise() {
    setSpinning(true);
    let i = 0;
    const loved = plates.filter((p) => p.mood === "loved");
    const t = setInterval(() => {
      setPick(plates[i++ % plates.length].id);
      if (i > 8) {
        clearInterval(t);
        setPick(loved[Math.floor(Math.random() * loved.length)]?.id ?? plates[0].id);
        setSpinning(false);
      }
    }, 110);
  }

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_1.1fr]">
      <div className="grid grid-cols-2 gap-3">
        {plates.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPick(p.id)}
            aria-pressed={p.id === current.id}
            className={`sticker-sm group flex flex-col items-center gap-1 p-4 text-center transition hover:-translate-y-1 ${
              p.id === current.id ? "bg-mustard/30 -rotate-1" : i % 2 ? "rotate-1" : "-rotate-1"
            }`}
          >
            <motion.span
              className="text-5xl"
              animate={p.id === current.id ? { rotate: [0, -12, 12, -6, 0], scale: [1, 1.15, 1] } : { rotate: 0, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              {p.glyph}
            </motion.span>
            <span className="display text-lg">{p.name}</span>
            <span className={`chip !text-[11px] ${MOOD[p.mood].chip}`}>{p.verdict}</span>
          </button>
        ))}
        <button type="button" onClick={surprise} disabled={spinning} className="btn btn-primary col-span-2 justify-center">
          {spinning ? "🐘 Thinking…" : "🎲 Just tell me what to order"}
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 16, rotate: -1 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
          className="sticker relative overflow-hidden p-6"
        >
          <div className="pointer-events-none absolute -right-6 -top-6 text-[9rem] opacity-10" aria-hidden>
            {current.glyph}
          </div>
          <p className="eyebrow">{MOOD[current.mood].label}</p>
          <h3 className="display mt-1 text-4xl">
            {current.glyph} {current.name}
          </h3>
          <p className="display mt-1 text-2xl" style={{ color: MOOD[current.mood].ring }}>
            {current.verdict}
          </p>
          <ul className="mt-4 space-y-2">
            {current.said.map((s) => (
              <li key={s} className="flex gap-2 text-[15px]">
                <span aria-hidden>💬</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-soft">
            Paraphrased from{" "}
            <a href={current.source.url} target="_blank" rel="noopener noreferrer" className="font-bold underline">
              {current.source.label}
            </a>{" "}
            via a search summary · not yet checked by a human.
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
