"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";

interface Option {
  id: string;
  dishId: string;
  dish: string;
  glyph: string;
  accent: string;
  place: string;
  placeId: string;
  order: string;
  rank: number;
  label: string;
}

export function Roulette({ options, cityId }: { options: Option[]; cityId: string }) {
  const dishes = useMemo(() => [...new Map(options.map((o) => [o.dishId, o])).values()], [options]);
  const [mode, setMode] = useState<"dish" | "place">("dish");
  const [dish, setDish] = useState<Option | null>(null);
  const [result, setResult] = useState<Option | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [angle, setAngle] = useState(0);
  const controls = useAnimationControls();

  const segments = mode === "dish" ? dishes : options.filter((o) => o.dishId === dish?.dishId);
  const n = Math.max(segments.length, 1);
  const seg = 360 / n;

  if (!options.length) {
    return <div className="sticker p-10 text-center text-ink-soft">No ranked spots here yet, so nothing to spin. Help us scout!</div>;
  }

  async function spin() {
    if (spinning || !segments.length) return;
    setSpinning(true);
    setResult(null);
    const pick = Math.floor(Math.random() * segments.length);
    // Pointer is at the top; rotate so the picked segment's centre lands under it.
    const centre = pick * seg + seg / 2;
    const target = angle + 360 * 5 + ((((-(angle + centre)) % 360) + 360) % 360);
    await controls.start({ rotate: target, transition: { duration: 3.2, ease: [0.15, 0.9, 0.2, 1] } });
    setAngle(target);
    setSpinning(false);
    const chosen = segments[pick];
    if (mode === "dish") setDish(chosen);
    else setResult(chosen);
  }

  const r = 160;
  const paths = segments.map((s, i) => {
    const a0 = ((i * seg - 90) * Math.PI) / 180;
    const a1 = (((i + 1) * seg - 90) * Math.PI) / 180;
    const large = seg > 180 ? 1 : 0;
    const d =
      n === 1
        ? `M ${r} 0 A ${r} ${r} 0 1 1 ${r - 0.01} 0 Z`
        : `M ${r} ${r} L ${r + r * Math.cos(a0)} ${r + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${r + r * Math.cos(a1)} ${r + r * Math.sin(a1)} Z`;
    const mid = ((i + 0.5) * seg - 90) * (Math.PI / 180);
    return { s, d, tx: r + r * 0.68 * Math.cos(mid), ty: r + r * 0.68 * Math.sin(mid), rot: (i + 0.5) * seg, i };
  });

  return (
    <div className="grid items-center gap-8 md:grid-cols-[1fr_1fr]">
      <div className="relative mx-auto aspect-square w-full max-w-[400px]">
        <div className="absolute left-1/2 top-[-10px] z-10 -translate-x-1/2 text-4xl drop-shadow-[2px_2px_0_var(--shadow)]">🔻</div>
        <motion.svg animate={controls} initial={{ rotate: 0 }} viewBox={`-4 -4 ${2 * r + 8} ${2 * r + 8}`} className="h-full w-full">
          <circle cx={r} cy={r} r={r + 2} fill="var(--line)" />
          {paths.map((p) => (
            <g key={p.s.id}>
              <path d={p.d} fill={mode === "dish" ? p.s.accent : ["#E8432E", "#F2B705", "#D9621F", "#A99FBC", "#6DBE45", "#1E8C93"][p.i % 6]} stroke="var(--line)" strokeWidth={2.5} />
              <text x={p.tx} y={p.ty} textAnchor="middle" dominantBaseline="middle" fontSize={n > 14 ? 16 : 24} transform={`rotate(${p.rot} ${p.tx} ${p.ty})`}>
                {mode === "dish" ? p.s.glyph : `#${p.s.rank}`}
              </text>
            </g>
          ))}
          <circle cx={r} cy={r} r={34} fill="var(--surface)" stroke="var(--line)" strokeWidth={3} />
        </motion.svg>
        <button type="button" onClick={spin} disabled={spinning} className="display absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-line bg-tomato text-lg text-cream shadow-[3px_3px_0_var(--shadow)] transition active:scale-95 disabled:opacity-80">
          {spinning ? "…" : "SPIN"}
        </button>
      </div>

      <div className="space-y-4">
        <div className="flex gap-2">
          <button type="button" className={`btn !text-sm ${mode === "dish" ? "btn-mustard" : ""}`} onClick={() => { setMode("dish"); setResult(null); }}>1 · Pick a dish</button>
          <button type="button" disabled={!dish} className={`btn !text-sm disabled:opacity-40 ${mode === "place" ? "btn-mustard" : ""}`} onClick={() => setMode("place")}>2 · Pick a spot</button>
        </div>
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div key="res" initial={{ scale: 0.7, rotate: -6, opacity: 0 }} animate={{ scale: 1, rotate: -1, opacity: 1 }} className="sticker space-y-3 bg-mustard/20 p-6">
              <p className="eyebrow">The wheel has spoken</p>
              <p className="display text-4xl">{result.place}</p>
              <p className="font-semibold">Order: {result.order} · #{result.rank} on the {result.dish} board · {result.label}</p>
              <div className="flex flex-wrap gap-2">
                <Link href={`/place/${result.placeId}`} className="btn btn-primary">Let&apos;s go →</Link>
                <button type="button" className="btn" onClick={spin}>Spin again</button>
              </div>
            </motion.div>
          ) : dish ? (
            <motion.div key="dish" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="sticker space-y-3 p-6">
              <p className="eyebrow">Tonight you&apos;re eating</p>
              <p className="display text-5xl">{dish.glyph} {dish.dish}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary" onClick={() => setMode("place")}>Now pick a spot 🎯</button>
                <Link className="btn" href={`/${cityId}/${dish.dishId}`}>See the full board</Link>
              </div>
            </motion.div>
          ) : (
            <motion.p key="hint" className="text-lg text-ink-soft">
              {segments.length} dishes on the wheel. Hit <b className="text-ink">SPIN</b> and commit to whatever it says. No re-spins. (Fine, one re-spin.)
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
