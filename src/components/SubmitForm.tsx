"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mascot } from "./Mascot";

export function SubmitForm({
  cities,
  dishes,
  initial,
}: {
  cities: { id: string; name: string }[];
  dishes: { id: string; name: string; glyph: string }[];
  initial: { cityId: string; dishId: string; placeName: string };
}) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [hasPhoto, setHasPhoto] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setError(null);
    const body = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Something went wrong");
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sticker grid place-items-center gap-3 p-8 text-center">
        <Mascot className="w-48" />
        <h2 className="display text-4xl">Thank you, scout! 🐘</h2>
        <p className="text-ink-soft">We&apos;ll review it, check the place, and add it to the evidence if it holds up.</p>
        <button type="button" className="btn btn-mustard" onClick={() => setState("idle")}>Recommend another</button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="sticker space-y-4 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm font-bold">City</span>
          <select name="cityId" defaultValue={initial.cityId} className="input" required>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-sm font-bold">Dish</span>
          <select name="dishId" defaultValue={initial.dishId} className="input" required>
            <option value="" disabled>Pick the dish…</option>
            {dishes.map((d) => <option key={d.id} value={d.id}>{d.glyph} {d.name}</option>)}
          </select>
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm font-bold">Place name</span>
          <input name="placeName" defaultValue={initial.placeName} className="input" required minLength={2} maxLength={120} placeholder="e.g. the stall outside…" />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-bold">Area <span className="font-normal text-ink-soft">(optional)</span></span>
          <input name="area" className="input" maxLength={80} placeholder="e.g. Sadashiv Peth" />
        </label>
      </div>
      <label className="block space-y-1">
        <span className="text-sm font-bold">Google Maps link <span className="font-normal text-ink-soft">(optional, helps us verify)</span></span>
        <input name="mapsUrl" type="url" className="input" placeholder="https://maps.app.goo.gl/…" />
      </label>
      <label className="block space-y-1">
        <span className="text-sm font-bold">Why is it the best?</span>
        <textarea name="experience" className="input" rows={4} required minLength={20} maxLength={2000} placeholder="What should people order? When did you last go? What makes this version special?" />
      </label>
      <label className="flex items-center gap-2 text-sm font-bold">
        <input type="checkbox" checked={hasPhoto} onChange={(e) => setHasPhoto(e.target.checked)} className="size-4 accent-[var(--tomato)]" />
        I have a photo of the dish
      </label>
      {hasPhoto && (
        <div className="space-y-3 rounded-2xl border-2 border-dashed border-line p-4">
          <label className="block space-y-1">
            <span className="text-sm font-bold">Photo link</span>
            <input name="photoUrl" type="url" className="input" placeholder="https://… (your own post or upload)" />
          </label>
          <fieldset className="space-y-1 text-sm">
            <legend className="font-bold">Whose photo is it?</legend>
            <label className="flex gap-2"><input type="radio" name="photoOwnership" value="mine" required /> I took it and FoOdLY may show it with credit</label>
            <label className="flex gap-2"><input type="radio" name="photoOwnership" value="permission" /> I have the owner&apos;s permission to share it</label>
          </fieldset>
          <p className="text-xs text-ink-soft">Real photos of the actual dish only. No AI images, no stock, no screenshots of other people&apos;s posts.</p>
        </div>
      )}
      <label className="block space-y-1">
        <span className="text-sm font-bold">Your name or handle <span className="font-normal text-ink-soft">(optional, for credit)</span></span>
        <input name="submittedBy" className="input" maxLength={60} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {error && <p role="alert" className="rounded-xl bg-tomato/15 p-3 text-sm font-semibold text-tomato">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="btn btn-primary w-full justify-center !py-3 text-lg disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send recommendation 🚀"}
      </button>
    </form>
  );
}
