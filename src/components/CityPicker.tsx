"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { City } from "@/lib/types";
import { foodly, useFoodly } from "@/lib/store";

const ART: Record<string, string> = { pune: "🏯", mumbai: "🌉", diveagar: "🏖️" };

export function CityPicker({ cities, counts }: { cities: City[]; counts: Record<string, number> }) {
  const me = useFoodly();
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {cities.map((c, i) => (
        <motion.div
          key={c.id}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1, type: "spring" }}
          whileHover={{ y: -8, rotate: i === 1 ? 1 : -1 }}
        >
          <Link
            href={`/${c.id}`}
            onClick={() => foodly.setCity(c.id)}
            className="sticker relative flex h-full flex-col overflow-hidden"
          >
            <div className="relative grid h-40 place-items-center border-b-[3px] border-line text-7xl" style={{ background: c.accent }}>
              <span className="drop-shadow-[3px_3px_0_rgba(59,36,22,.7)]">{ART[c.id] ?? "🍽️"}</span>
              <span className="chip absolute right-3 top-3 !bg-cream !text-chocolate">
                {c.kind === "destination" ? "🧳 Destination" : c.status === "live" ? "🟢 Live" : "🧪 Beta"}
              </span>
              {me.city === c.id && <span className="chip absolute left-3 top-3 !bg-mustard !text-chocolate">📍 Your city</span>}
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <h3 className="display text-4xl">{c.name}</h3>
              <p className="font-semibold">{c.tagline}</p>
              <p className="flex-1 text-sm text-ink-soft">{c.blurb}</p>
              <span className="mt-2 font-mono text-xs font-bold uppercase">{counts[c.id] ?? 0} dish spots · enter →</span>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
