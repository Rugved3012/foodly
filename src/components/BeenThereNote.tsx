"use client";

import { useState } from "react";
import { foodly, useFoodly } from "@/lib/store";

/** Private "Been there" diary entry, saved on this device. */
export function BeenThereNote({ restaurantId }: { restaurantId: string }) {
  const me = useFoodly();
  const visit = me.been[restaurantId];
  const [draft, setDraft] = useState<string | null>(null);
  if (!visit) return null;
  const editing = draft !== null;
  return (
    <div className="sticker-sm space-y-2 bg-lettuce/15 p-3">
      <p className="text-sm font-bold">✅ You were here on {visit.date}</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={visit.rating === n}
            onClick={() => foodly.markBeen(restaurantId, { ...visit, rating: n as 1 })}
            className={`text-xl transition hover:scale-125 ${visit.rating && n <= visit.rating ? "" : "opacity-30 grayscale"}`}
          >
            🍔
          </button>
        ))}
      </div>
      {editing ? (
        <div className="space-y-2">
          <textarea className="input text-sm" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="What did you order? Worth it?" />
          <button type="button" className="btn btn-mustard !py-1 !text-sm" onClick={() => { foodly.markBeen(restaurantId, { ...visit, note: draft || undefined }); setDraft(null); }}>
            Save note
          </button>
        </div>
      ) : (
        <button type="button" className="text-left text-sm" onClick={() => setDraft(visit.note ?? "")}>
          {visit.note ? <>📝 {visit.note} <span className="underline">edit</span></> : <span className="underline">+ Add a note about your visit</span>}
        </button>
      )}
      <p className="text-[11px] text-ink-soft">Your notes stay on this device. To share with everyone, use Recommend.</p>
    </div>
  );
}
