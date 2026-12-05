"use client";

import Link from "next/link";
import { useFoodly } from "@/lib/store";

export function RecentStrip({ cityId, dishes }: { cityId: string; dishes: { id: string; name: string; glyph: string }[] }) {
  const me = useFoodly();
  const recent = me.recent.filter((r) => r.cityId === cityId).map((r) => dishes.find((d) => d.id === r.dishId)).filter(Boolean);
  if (!recent.length) return null;
  return (
    <section aria-label="Recently explored">
      <p className="eyebrow">Recently explored</p>
      <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
        {recent.map((d) => (
          <Link key={d!.id} href={`/${cityId}/${d!.id}`} className="chip shrink-0 !px-3 !py-1.5 !text-sm hover:!bg-mustard">
            {d!.glyph} {d!.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
