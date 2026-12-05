"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { foodly, useFoodly } from "@/lib/store";
import { Mascot } from "./Mascot";

type P = { id: string; name: string; cityId: string; area?: string };
type D = { id: string; name: string; glyph: string };
type C = { id: string; name: string };

const TABS = [
  { id: "bucket", label: "🪣 Bucket list" },
  { id: "fav", label: "❤️ Favourites" },
  { id: "been", label: "✅ Been there" },
  { id: "recent", label: "🕒 Recent" },
] as const;

export function MyFoodly({ places, dishes, cities }: { places: P[]; dishes: D[]; cities: C[] }) {
  const me = useFoodly();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("bucket");
  const place = (id: string) => places.find((p) => p.id === id);
  const dish = (id: string) => dishes.find((d) => d.id === id);
  const city = (id: string) => cities.find((c) => c.id === id)?.name ?? id;
  const beenCount = Object.keys(me.been).length;
  const ticked = me.bucket.filter((b) => b.kind === "place" && me.been[b.id]).length;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <section className="grid items-center gap-6 md:grid-cols-[1fr_260px]">
        <div>
          <p className="eyebrow">Your food passport</p>
          <h1 className="display text-6xl">My <span className="text-tomato">FoOdLY</span></h1>
          <div className="mt-4 flex flex-wrap gap-3">
            {[
              ["🪣", me.bucket.length, "on bucket list"],
              ["✅", beenCount, "places visited"],
              ["❤️", me.favourites.length, "favourites"],
              ["🎯", ticked, "bucket items ticked"],
            ].map(([e, n, t]) => (
              <div key={t as string} className="sticker-sm px-4 py-2">
                <span className="display text-3xl">{e} {n}</span>
                <p className="text-xs font-semibold text-ink-soft">{t}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-soft">Saved on this device only. No account needed.</p>
        </div>
        <Mascot className="hidden w-full md:block" />
      </section>

      <div className="no-scrollbar flex gap-2 overflow-x-auto" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" className={`btn shrink-0 !text-sm ${tab === t.id ? "btn-mustard" : ""}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          {tab === "bucket" && (
            <List empty="Nothing on your bucket list yet. Tap 🪣 on any dish or place.">
              {me.bucket.map((b) => {
                const item = b.kind === "place" ? place(b.id) : dish(b.id);
                if (!item) return null;
                const done = b.kind === "place" && !!me.been[b.id];
                return (
                  <Row
                    key={`${b.kind}-${b.id}-${b.cityId}`}
                    href={b.kind === "place" ? `/place/${b.id}` : `/${b.cityId}/${b.id}`}
                    title={`${b.kind === "dish" ? (item as D).glyph + " " : ""}${item.name}`}
                    sub={`${b.kind === "dish" ? "Dish" : "Place"} · ${city(b.cityId)}`}
                    done={done}
                    onRemove={() => foodly.toggleBucket(b.kind, b.id, b.cityId)}
                    extra={b.kind === "place" && !done ? <button type="button" className="chip cursor-pointer" onClick={() => foodly.markBeen(b.id, { date: new Date().toISOString().slice(0, 10) })}>✅ Tick off</button> : null}
                  />
                );
              })}
            </List>
          )}
          {tab === "fav" && (
            <List empty="No favourites yet. Tap 🤍 on a place you love.">
              {me.favourites.map((id) => place(id) && (
                <Row key={id} href={`/place/${id}`} title={place(id)!.name} sub={`${place(id)!.area ?? ""} ${city(place(id)!.cityId)}`} onRemove={() => foodly.toggleFavourite(id)} />
              ))}
            </List>
          )}
          {tab === "been" && (
            <List empty="Mark places as 📍 Been there to build your food diary.">
              {Object.entries(me.been).map(([id, v]) => place(id) && (
                <Row key={id} href={`/place/${id}`} title={place(id)!.name} sub={`${v.date}${v.rating ? ` · ${"🍔".repeat(v.rating)}` : ""}${v.note ? ` · ${v.note}` : ""}`} done onRemove={() => foodly.markBeen(id, null)} />
              ))}
            </List>
          )}
          {tab === "recent" && (
            <List empty="Dishes you explore show up here.">
              {me.recent.map((r) => dish(r.dishId) && (
                <Row key={`${r.cityId}-${r.dishId}`} href={`/${r.cityId}/${r.dishId}`} title={`${dish(r.dishId)!.glyph} ${dish(r.dishId)!.name}`} sub={`${city(r.cityId)} · ${new Date(r.at).toLocaleDateString()}`} />
              ))}
            </List>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function List({ children, empty }: { children: React.ReactNode; empty: string }) {
  const items = (Array.isArray(children) ? children : [children]).filter(Boolean);
  if (!items.length) return <div className="sticker p-8 text-center text-ink-soft">🐘 {empty}</div>;
  return <ul className="grid gap-3 sm:grid-cols-2">{items}</ul>;
}

function Row({ href, title, sub, onRemove, done, extra }: { href: string; title: string; sub: string; onRemove?: () => void; done?: boolean; extra?: React.ReactNode }) {
  return (
    <motion.li layout className={`sticker-sm flex items-center gap-3 p-3 ${done ? "bg-lettuce/15" : ""}`}>
      <div className="min-w-0 flex-1">
        <Link href={href} className={`display block truncate text-xl hover:text-tomato ${done ? "line-through decoration-tomato decoration-[3px]" : ""}`}>{title}</Link>
        <p className="truncate text-xs text-ink-soft">{sub}</p>
      </div>
      {extra}
      {onRemove && <button type="button" aria-label={`Remove ${title}`} className="chip cursor-pointer" onClick={onRemove}>✕</button>}
    </motion.li>
  );
}
