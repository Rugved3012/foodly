"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useFoodly } from "@/lib/store";

interface Hit {
  kind: "dish" | "place" | "city";
  id: string;
  title: string;
  subtitle: string;
  href: string;
  glyph?: string;
}

const PROMPTS = ["Butter chicken", "Vada pav", "Biryani", "Fish thali", "Dosa", "Mawa cake"];

export function SearchBox({ cityId, big = false }: { cityId?: string; big?: boolean }) {
  const me = useFoodly();
  const city = cityId ?? me.city ?? "pune";
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [ph, setPh] = useState(0);
  const listId = useId();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setPh((p) => (p + 1) % PROMPTS.length), 2200);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!q.trim()) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&city=${city}`, { signal: ctrl.signal });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        setHits(json.hits);
        setError(null);
        setActive(0);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError((e as Error).message || "Search failed");
      }
    }, 140);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, city]);

  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (h: Hit) => {
    setOpen(false);
    setQ("");
    router.push(h.href);
  };
  const shown = q.trim() ? hits : [];

  return (
    <div ref={box} className="relative w-full">
      <div className={`sticker flex items-center gap-3 ${big ? "px-5 py-4" : "px-4 py-2.5"}`}>
        <span aria-hidden className={big ? "text-2xl" : "text-lg"}>
          🔎
        </span>
        <input
          role="combobox"
          aria-expanded={open && shown.length > 0}
          aria-controls={listId}
          aria-label="Search dishes and places"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, shown.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && shown[active]) go(shown[active]);
            else if (e.key === "Escape") setOpen(false);
          }}
          placeholder={`Where's the best ${PROMPTS[ph].toLowerCase()}?`}
          className={`w-full bg-transparent font-semibold outline-none placeholder:text-ink-soft/80 ${big ? "text-lg md:text-xl" : ""}`}
        />
      </div>
      <AnimatePresence>
        {open && (shown.length > 0 || error || (q.trim() && hits.length === 0)) && (
          <motion.ul
            id={listId}
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            className="sticker absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden p-1.5"
          >
            {error && <li className="p-3 text-sm text-tomato">{error}</li>}
            {!error && q.trim() && shown.length === 0 && (
              <li className="p-3 text-sm text-ink-soft">No matches yet. Know a place? Tell us on the Recommend page.</li>
            )}
            {shown.map((h, i) => (
              <li key={`${h.kind}-${h.id}`} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(h)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left ${i === active ? "bg-mustard/30" : ""}`}
                >
                  <span className="grid size-9 place-items-center rounded-lg border-2 border-line bg-surface-2 text-lg">
                    {h.glyph ?? (h.kind === "place" ? "📍" : "🏙️")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{h.title}</span>
                    <span className="block truncate text-xs text-ink-soft">{h.subtitle}</span>
                  </span>
                  <span className="eyebrow">{h.kind}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
