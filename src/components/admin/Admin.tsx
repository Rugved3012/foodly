"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { RankingConfig } from "@/config/ranking";
import { SIGNAL_LABELS } from "@/config/ranking";
import { rankListings } from "@/lib/ranking";
import type { City, Database, Dish, DishListing, Evidence, Photo, Restaurant } from "@/lib/types";
import { Wordmark } from "../Mascot";

type Tab = "overview" | "places" | "boards" | "ranking" | "submissions" | "catalog";
const today = () => new Date().toISOString().slice(0, 10);
const uid = () => crypto.randomUUID().slice(0, 8);

export function Admin() {
  const [token, setToken] = useState("");
  const [data, setData] = useState<Database | null>(null);
  const [ranking, setRanking] = useState<RankingConfig | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");

  const load = useCallback(async (t: string) => {
    const res = await fetch("/api/admin", { headers: t ? { Authorization: `Bearer ${t}` } : {} });
    const json = await res.json();
    setToken(t);
    if (!res.ok) {
      setError(json.error ?? "Failed to load");
      setData(null);
      return;
    }
    setError(null);
    setData(json.data);
    setRanking(json.ranking);
    setOpen(json.open);
  }, []);

  useEffect(() => {
    // Initial fetch with the stored token; state updates happen after the network call.
    const id = setTimeout(() => load(sessionStorage.getItem("foodly:admin") ?? ""), 0);
    return () => clearTimeout(id);
  }, [load]);

  const act = useCallback(
    async (action: string, payload: unknown, msg = "Saved") => {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ action, payload }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast(`⚠️ ${json.error ?? "Failed"}`);
        return false;
      }
      setToast(`✅ ${msg}`);
      await load(token);
      return true;
    },
    [token, load],
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  if (!data || !ranking) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <form
          className="sticker space-y-4 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            sessionStorage.setItem("foodly:admin", token);
            load(token);
          }}
        >
          <h1 className="display text-4xl">
            <Wordmark /> Admin
          </h1>
          <label className="block space-y-1">
            <span className="text-sm font-bold">Admin token</span>
            <input type="password" className="input" value={token} onChange={(e) => setToken(e.target.value)} />
          </label>
          {error && <p className="text-sm font-semibold text-tomato">{error}</p>}
          <button className="btn btn-primary">Enter</button>
        </form>
      </div>
    );
  }

  const TABS: [Tab, string][] = [
    ["overview", "📊 Overview"],
    ["places", "🏪 Places & photos"],
    ["boards", "🏆 Dish boards & evidence"],
    ["ranking", "⚖️ Ranking weights"],
    ["submissions", `📨 Submissions (${data.submissions.filter((s) => s.status === "pending").length})`],
    ["catalog", "🗂️ Cities & dishes"],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <header className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="display text-4xl">
          <Wordmark /> Admin
        </h1>
        <Link href="/" className="chip">
          ← Back to site
        </Link>
        {open && <span className="chip !bg-mustard/40">⚠️ ADMIN_TOKEN not set: dashboard is open (dev only)</span>}
      </header>
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {TABS.map(([id, l]) => (
          <button key={id} type="button" className={`btn shrink-0 !text-sm ${tab === id ? "btn-mustard" : ""}`} onClick={() => setTab(id)}>
            {l}
          </button>
        ))}
      </div>
      {tab === "overview" && <Overview data={data} ranking={ranking} />}
      {tab === "places" && <Places data={data} act={act} />}
      {tab === "boards" && <Boards data={data} ranking={ranking} act={act} />}
      {tab === "ranking" && <Weights data={data} ranking={ranking} act={act} />}
      {tab === "submissions" && <Submissions data={data} act={act} />}
      {tab === "catalog" && <Catalog data={data} act={act} />}
      {toast && <div className="sticker fixed bottom-6 right-6 z-50 px-4 py-3 font-bold">{toast}</div>}
    </div>
  );
}

type Act = (action: string, payload: unknown, msg?: string) => Promise<boolean>;

/* ---------------- Overview ---------------- */

function Overview({ data, ranking }: { data: Database; ranking: RankingConfig }) {
  return (
    <div className="space-y-6">
      {data.cities.map((c) => {
        const listings = data.listings.filter((l) => l.cityId === c.id);
        const withVerified = listings.filter((l) => l.evidence.some((e) => e.verified && e.url)).length;
        const places = data.restaurants.filter((r) => r.cityId === c.id);
        const photos = places.filter((r) => r.photos.length).length;
        const empty = data.dishes.filter((d) => !listings.some((l) => l.dishId === d.id));
        const ranked = rankListings(listings, data.restaurants, ranking);
        const low = ranked.filter((r) => r.confidence.level === "low").length;
        return (
          <section key={c.id} className="sticker space-y-3 p-5">
            <h2 className="display text-3xl">{c.name}</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              <Stat n={places.length} t="places" />
              <Stat n={listings.length} t="dish listings" />
              <Stat n={`${withVerified}/${listings.length}`} t="with verified sources" />
              <Stat n={`${photos}/${places.length}`} t="places with photos" />
              <Stat n={low} t="low-confidence listings" />
            </div>
            {empty.length > 0 && (
              <p className="text-sm">
                <b>Boards with no places yet ({empty.length}):</b> <span className="text-ink-soft">{empty.map((d) => d.name).join(", ")}</span>
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Stat({ n, t }: { n: number | string; t: string }) {
  return (
    <div className="sticker-sm p-3">
      <p className="display text-3xl">{n}</p>
      <p className="text-xs text-ink-soft">{t}</p>
    </div>
  );
}

/* ---------------- Places ---------------- */

function blankPlace(cityId: string): Restaurant {
  return { id: "", name: "", cityId, mapsQuery: "", kind: "restaurant", socials: [], photos: [], tags: [], researchStatus: "needs-research", updatedOn: today() };
}

function Places({ data, act }: { data: Database; act: Act }) {
  const [city, setCity] = useState(data.cities[0]?.id ?? "pune");
  const [editing, setEditing] = useState<Restaurant | null>(null);
  const list = data.restaurants.filter((r) => r.cityId === city);
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="space-y-3">
        <select className="input" value={city} onChange={(e) => setCity(e.target.value)}>
          {data.cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-primary w-full justify-center" onClick={() => setEditing(blankPlace(city))}>
          + New place
        </button>
        <ul className="max-h-[70vh] space-y-1 overflow-y-auto">
          {list.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => setEditing(structuredClone(r))} className={`w-full rounded-xl px-3 py-2 text-left text-sm font-semibold ${editing?.id === r.id ? "bg-mustard/40" : "hover:bg-surface-2"}`}>
                {r.name} <span className="text-xs text-ink-soft">· {r.photos.length} 📷 · {r.researchStatus}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {editing ? <PlaceEditor key={editing.id || "new"} initial={editing} data={data} act={act} onDone={() => setEditing(null)} /> : <p className="text-ink-soft">Pick a place to edit.</p>}
    </div>
  );
}

function PlaceEditor({ initial, data, act, onDone }: { initial: Restaurant; data: Database; act: Act; onDone: () => void }) {
  const [r, setR] = useState<Restaurant>(initial);
  const isNew = !data.restaurants.some((x) => x.id === initial.id) || !initial.id;
  const set = <K extends keyof Restaurant>(k: K, v: Restaurant[K]) => setR((p) => ({ ...p, [k]: v }));
  const [photo, setPhoto] = useState<Partial<Photo>>({});
  const [social, setSocial] = useState({ platform: "instagram", url: "", official: true, label: "" });
  const [embed, setEmbed] = useState({ url: "", credit: "", dishId: "" });

  const save = async () => {
    const id = r.id || `${r.cityId}-${r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    const ok = await act("upsertRestaurant", { ...r, id, mapsQuery: r.mapsQuery || `${r.name}, ${data.cities.find((c) => c.id === r.cityId)?.name}`, updatedOn: today() });
    if (ok && isNew) onDone();
  };

  return (
    <div className="sticker space-y-5 p-5">
      <h2 className="display text-3xl">{isNew ? "New place" : r.name}</h2>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Name" value={r.name} onChange={(v) => set("name", v)} />
        <Field label="ID (slug, auto if empty)" value={r.id} onChange={(v) => set("id", v)} disabled={!isNew} />
        <Field label="Area" value={r.area ?? ""} onChange={(v) => set("area", v || undefined)} />
        <Field label="Address (verified only)" value={r.address ?? ""} onChange={(v) => set("address", v || undefined)} />
        <Field label="Maps search text" value={r.mapsQuery} onChange={(v) => set("mapsQuery", v)} />
        <Field label="Google Maps place URL" value={r.googleMapsUrl ?? ""} onChange={(v) => set("googleMapsUrl", v || undefined)} />
        <Field label="Latitude" value={r.coordinates?.lat?.toString() ?? ""} onChange={(v) => set("coordinates", v ? { lat: Number(v), lng: r.coordinates?.lng ?? 0, verified: r.coordinates?.verified ?? false } : undefined)} />
        <Field label="Longitude" value={r.coordinates?.lng?.toString() ?? ""} onChange={(v) => r.coordinates && set("coordinates", { ...r.coordinates, lng: Number(v) })} />
        <Select label="Kind" value={r.kind} options={["restaurant", "stall", "bakery", "khanawal", "cafe", "dining-hall"]} onChange={(v) => set("kind", v as Restaurant["kind"])} />
        <Select label="Research status" value={r.researchStatus} options={["needs-research", "partially-verified", "verified"]} onChange={(v) => set("researchStatus", v as Restaurant["researchStatus"])} />
        <Field label="Tags (comma separated)" value={r.tags.join(", ")} onChange={(v) => set("tags", v.split(",").map((t) => t.trim()).filter(Boolean))} />
        {r.coordinates && <Check label="Coordinates verified" checked={r.coordinates.verified} onChange={(v) => set("coordinates", { ...r.coordinates!, verified: v })} />}
      </div>

      <fieldset className="grid gap-3 rounded-2xl border-2 border-line p-3 md:grid-cols-4">
        <legend className="px-1 text-sm font-bold">🧾 Bill for two</legend>
        <Field label="Min ₹" value={r.costForTwo?.min?.toString() ?? ""} onChange={(v) => set("costForTwo", v ? { min: Number(v), max: r.costForTwo?.max ?? Number(v), currency: "INR", basis: r.costForTwo?.basis ?? "editorial-estimate" } : undefined)} />
        <Field label="Max ₹" value={r.costForTwo?.max?.toString() ?? ""} onChange={(v) => r.costForTwo && set("costForTwo", { ...r.costForTwo, max: Number(v) })} />
        <Select label="Basis" value={r.costForTwo?.basis ?? "editorial-estimate"} options={["editorial-estimate", "verified", "community"]} onChange={(v) => r.costForTwo && set("costForTwo", { ...r.costForTwo, basis: v as "verified" })} />
        <Field label="Checked on" value={r.costForTwo?.checkedOn ?? ""} onChange={(v) => r.costForTwo && set("costForTwo", { ...r.costForTwo, checkedOn: v || undefined })} />
      </fieldset>

      <fieldset className="grid gap-3 rounded-2xl border-2 border-line p-3 md:grid-cols-4">
        <legend className="px-1 text-sm font-bold">👥 Crowd</legend>
        <Select label="Level" value={r.crowd?.level ?? ""} options={["", "chill", "moderate", "packed", "crazy"]} onChange={(v) => set("crowd", v ? { level: v as "chill", basis: r.crowd?.basis ?? "editorial-estimate", note: r.crowd?.note } : undefined)} />
        <Select label="Basis" value={r.crowd?.basis ?? "editorial-estimate"} options={["editorial-estimate", "verified", "community", "live"]} onChange={(v) => r.crowd && set("crowd", { ...r.crowd, basis: v as "verified" })} />
        <Field label="Note" value={r.crowd?.note ?? ""} onChange={(v) => r.crowd && set("crowd", { ...r.crowd, note: v || undefined })} />
        <Field label="Checked on" value={r.crowd?.checkedOn ?? ""} onChange={(v) => r.crowd && set("crowd", { ...r.crowd, checkedOn: v || undefined })} />
      </fieldset>

      <fieldset className="grid gap-3 rounded-2xl border-2 border-line p-3 md:grid-cols-3">
        <legend className="px-1 text-sm font-bold">🕒 Hours & Google rating (reference only)</legend>
        <Field label="Hours text" value={r.hours?.text ?? ""} onChange={(v) => set("hours", v ? { text: v, verified: r.hours?.verified ?? false, checkedOn: r.hours?.checkedOn } : undefined)} />
        {r.hours && <Check label="Hours verified" checked={r.hours.verified} onChange={(v) => set("hours", { ...r.hours!, verified: v, checkedOn: v ? today() : r.hours!.checkedOn })} />}
        <Field label="Google rating (e.g. 4.4)" value={r.googleRating?.value?.toString() ?? ""} onChange={(v) => set("googleRating", v ? { value: Number(v), count: r.googleRating?.count ?? 0, checkedOn: today() } : undefined)} />
        {r.googleRating && <Field label="Review count" value={r.googleRating.count.toString()} onChange={(v) => set("googleRating", { ...r.googleRating!, count: Number(v) })} />}
      </fieldset>

      <fieldset className="space-y-3 rounded-2xl border-2 border-line p-3">
        <legend className="px-1 text-sm font-bold">📷 Photos (real dish photos, with credit, source and licence)</legend>
        <ul className="grid gap-3 md:grid-cols-3">
          {r.photos.map((p) => (
            <li key={p.id} className="sticker-sm overflow-hidden text-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.caption ?? ""} className="aspect-video w-full object-cover" />
              <div className="space-y-0.5 p-2">
                <p className="font-bold">{p.caption ?? "(no caption)"} {p.dishId && `· ${p.dishId}`}</p>
                <p>© {p.credit} · {p.license}</p>
                <button type="button" className="text-tomato underline" onClick={() => set("photos", r.photos.filter((x) => x.id !== p.id))}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
        <div className="grid gap-2 md:grid-cols-3">
          <Field label="Image URL" value={photo.url ?? ""} onChange={(v) => setPhoto({ ...photo, url: v })} />
          <Field label="Credit (who took / owns it)" value={photo.credit ?? ""} onChange={(v) => setPhoto({ ...photo, credit: v })} />
          <Field label="Source page URL" value={photo.sourceUrl ?? ""} onChange={(v) => setPhoto({ ...photo, sourceUrl: v })} />
          <Field label="Licence / permission" value={photo.license ?? ""} onChange={(v) => setPhoto({ ...photo, license: v })} />
          <Field label="Caption" value={photo.caption ?? ""} onChange={(v) => setPhoto({ ...photo, caption: v })} />
          <Select label="Shows dish" value={photo.dishId ?? ""} options={["", ...data.dishes.map((d) => d.id)]} onChange={(v) => setPhoto({ ...photo, dishId: v || undefined })} />
        </div>
        <button
          type="button"
          className="btn !text-sm disabled:opacity-40"
          disabled={!photo.url || !photo.credit || !photo.sourceUrl || !photo.license}
          onClick={() => {
            set("photos", [...r.photos, { ...(photo as Photo), id: uid(), addedOn: today() }]);
            setPhoto({});
          }}
        >
          + Add photo
        </button>
        <p className="text-xs text-ink-soft">
          Only add photos you have the right to show: restaurant-provided, from official accounts with permission, openly licensed,
          or community photos whose owner agreed. Google Maps photos belong to their uploaders; link to them instead of copying.
        </p>
      </fieldset>

      <fieldset className="space-y-2 rounded-2xl border-2 border-line p-3">
        <legend className="px-1 text-sm font-bold">🔗 Social links</legend>
        {r.socials.map((s, i) => (
          <p key={s.url} className="text-sm">
            {s.platform}: {s.url} {s.official && "(official)"}{" "}
            <button type="button" className="text-tomato underline" onClick={() => set("socials", r.socials.filter((_, j) => j !== i))}>remove</button>
          </p>
        ))}
        <div className="grid gap-2 md:grid-cols-[160px_1fr_auto_auto]">
          <Select label="Platform" value={social.platform} options={["instagram", "facebook", "website", "youtube", "x", "zomato", "swiggy", "eazydiner", "magicpin", "lbb", "other"]} onChange={(v) => setSocial({ ...social, platform: v })} />
          <Field label="URL" value={social.url} onChange={(v) => setSocial({ ...social, url: v })} />
          <Check label="Official" checked={social.official} onChange={(v) => setSocial({ ...social, official: v })} />
          <button type="button" className="btn self-end !text-sm" disabled={!social.url} onClick={() => { set("socials", [...r.socials, { ...social, label: social.label || undefined } as Restaurant["socials"][number]]); setSocial({ ...social, url: "", label: "" }); }}>Add</button>
        </div>
        <Field label="Label (optional, e.g. 'Swiggy (order online)')" value={social.label} onChange={(v) => setSocial({ ...social, label: v })} />
      </fieldset>

      <fieldset className="space-y-2 rounded-2xl border-2 border-line p-3">
        <legend className="px-1 text-sm font-bold">🎞️ Embedded posts (public Instagram posts/reels, YouTube videos)</legend>
        {(r.embeds ?? []).map((e) => (
          <p key={e.id} className="text-sm">
            {e.kind}: {e.url} · by {e.credit}{e.dishId ? ` · ${e.dishId}` : ""}{" "}
            <button type="button" className="text-tomato underline" onClick={() => set("embeds", (r.embeds ?? []).filter((x) => x.id !== e.id))}>remove</button>
          </p>
        ))}
        <div className="grid gap-2 md:grid-cols-[1fr_200px_180px_auto]">
          <Field label="Post / reel / video URL" value={embed.url} onChange={(v) => setEmbed({ ...embed, url: v })} />
          <Field label="Credit (account or channel)" value={embed.credit} onChange={(v) => setEmbed({ ...embed, credit: v })} />
          <Select label="Shows dish" value={embed.dishId} options={["", ...data.dishes.map((d) => d.id)]} onChange={(v) => setEmbed({ ...embed, dishId: v })} />
          <button
            type="button"
            className="btn self-end !text-sm disabled:opacity-40"
            disabled={!embed.url || !embed.credit}
            onClick={() => {
              const kind = /instagram\.com/.test(embed.url) ? "instagram" : "youtube";
              set("embeds", [...(r.embeds ?? []), { id: uid(), kind, url: embed.url, credit: embed.credit, dishId: embed.dishId || undefined, addedOn: today() }]);
              setEmbed({ url: "", credit: "", dishId: "" });
            }}
          >
            Add
          </button>
        </div>
        <p className="text-xs text-ink-soft">Shown through the platform&apos;s own embed player, credited to the poster. Only public posts; remove on request.</p>
      </fieldset>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={save}>💾 Save place</button>
        {!isNew && (
          <button type="button" className="btn" onClick={async () => { if (confirm(`Delete ${r.name} and all its dish listings?`) && (await act("deleteRestaurant", { id: r.id }, "Deleted"))) onDone(); }}>
            🗑️ Delete
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------- Boards & evidence ---------------- */

function Boards({ data, ranking, act }: { data: Database; ranking: RankingConfig; act: Act }) {
  const [city, setCity] = useState("pune");
  const [dish, setDish] = useState(data.dishes[0]?.id ?? "");
  const listings = data.listings.filter((l) => l.cityId === city && l.dishId === dish);
  const ranked = rankListings(listings, data.restaurants, ranking);
  const [addPlace, setAddPlace] = useState("");
  const available = data.restaurants.filter((r) => r.cityId === city && !listings.some((l) => l.restaurantId === r.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <select className="input !w-auto" value={city} onChange={(e) => setCity(e.target.value)}>
          {data.cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input !w-auto" value={dish} onChange={(e) => setDish(e.target.value)}>
          {data.dishes.map((d) => (
            <option key={d.id} value={d.id}>
              {d.glyph} {d.name} ({data.listings.filter((l) => l.cityId === city && l.dishId === d.id).length})
            </option>
          ))}
        </select>
        <select className="input !w-auto" value={addPlace} onChange={(e) => setAddPlace(e.target.value)}>
          <option value="">+ Add place to this board…</option>
          {available.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <button
          type="button"
          className="btn btn-primary !text-sm disabled:opacity-40"
          disabled={!addPlace}
          onClick={async () => {
            const ok = await act("upsertListing", { id: `${addPlace}__${dish}`, restaurantId: addPlace, dishId: dish, cityId: city, signatureItem: data.dishes.find((d) => d.id === dish)!.name, why: "Needs a write-up.", evidence: [], pinnedRank: null, updatedOn: today() } satisfies DishListing, "Added to board");
            if (ok) setAddPlace("");
          }}
        >
          Add
        </button>
      </div>
      {ranked.length === 0 && <p className="text-ink-soft">No places on this board yet.</p>}
      {ranked.map((r) => (
        <ListingEditor key={r.listing.id + r.listing.updatedOn + r.listing.evidence.length} entry={r} act={act} />
      ))}
    </div>
  );
}

function ListingEditor({ entry, act }: { entry: ReturnType<typeof rankListings>[number]; act: Act }) {
  const [l, setL] = useState<DishListing>(structuredClone(entry.listing));
  const [ev, setEv] = useState<Partial<Evidence>>({ type: "reddit", sentiment: "positive", dishSpecific: true, local: true, verified: false, capturedOn: today() });
  const save = (next: DishListing, msg?: string) => act("upsertListing", { ...next, updatedOn: today() }, msg);

  return (
    <details className="sticker p-4">
      <summary className="flex cursor-pointer flex-wrap items-center gap-3">
        <span className="display text-2xl">#{entry.rank}</span>
        <span className="display text-xl">{entry.restaurant.name}</span>
        <span className="chip">{entry.label.emoji} {entry.label.title}</span>
        <span className="chip">score {entry.score.toFixed(1)}</span>
        <span className="chip">confidence {entry.confidence.level}</span>
        <span className="chip">{entry.evidenceCounts.verified}/{entry.evidenceCounts.total} verified</span>
      </summary>
      <div className="mt-4 space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_2fr_120px]">
          <Field label="Order this" value={l.signatureItem} onChange={(v) => setL({ ...l, signatureItem: v })} />
          <Field label="Why (short)" value={l.why} onChange={(v) => setL({ ...l, why: v })} />
          <Field label="Pin rank" value={l.pinnedRank?.toString() ?? ""} onChange={(v) => setL({ ...l, pinnedRank: v ? Number(v) : null })} />
        </div>
        <table className="w-full text-left text-sm">
          <thead className="eyebrow">
            <tr><th>Type</th><th>Source</th><th>Sentiment</th><th>Dish</th><th>Local</th><th>Verified</th><th>Date</th><th /></tr>
          </thead>
          <tbody>
            {l.evidence.map((e, i) => (
              <tr key={e.id} className="border-t border-line/30 align-top">
                <td className="py-1">{e.type}{e.editorialStrength ? ` (${e.editorialStrength}/5)` : ""}</td>
                <td className="max-w-[340px] py-1">
                  {e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{e.title}</a> : <b>{e.title}</b>}
                  <p className="text-xs text-ink-soft">{e.summary}</p>
                </td>
                <td>{e.sentiment}</td>
                <td>{e.dishSpecific ? "✓" : "–"}</td>
                <td>{e.local ? "✓" : "–"}</td>
                <td>
                  {e.type !== "editorial" && (
                    <input type="checkbox" checked={e.verified} onChange={(x) => setL({ ...l, evidence: l.evidence.map((y, j) => (j === i ? { ...y, verified: x.target.checked } : y)) })} />
                  )}
                </td>
                <td>{e.capturedOn}</td>
                <td><button type="button" className="text-tomato underline" onClick={() => setL({ ...l, evidence: l.evidence.filter((_, j) => j !== i) })}>remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>

        <fieldset className="space-y-2 rounded-2xl border-2 border-dashed border-line p-3">
          <legend className="px-1 text-sm font-bold">+ Add evidence (paraphrase it; never invent or fake-quote)</legend>
          <div className="grid gap-2 md:grid-cols-4">
            <Select label="Type" value={ev.type!} options={["reddit", "instagram", "youtube", "blog", "news", "community", "editorial"]} onChange={(v) => setEv({ ...ev, type: v as Evidence["type"] })} />
            <Field label="URL" value={ev.url ?? ""} onChange={(v) => setEv({ ...ev, url: v || undefined })} />
            <Field label="Title" value={ev.title ?? ""} onChange={(v) => setEv({ ...ev, title: v })} />
            <Select label="Sentiment" value={ev.sentiment!} options={["positive", "mixed", "negative"]} onChange={(v) => setEv({ ...ev, sentiment: v as Evidence["sentiment"] })} />
          </div>
          <Field label="Summary (your own words)" value={ev.summary ?? ""} onChange={(v) => setEv({ ...ev, summary: v })} />
          <div className="flex flex-wrap items-end gap-4">
            <Check label="About this dish" checked={!!ev.dishSpecific} onChange={(v) => setEv({ ...ev, dishSpecific: v })} />
            <Check label="Local author" checked={!!ev.local} onChange={(v) => setEv({ ...ev, local: v })} />
            {ev.type !== "editorial" && <Check label="I checked it (verified)" checked={!!ev.verified} onChange={(v) => setEv({ ...ev, verified: v })} />}
            {ev.type === "editorial" && <Field label="Strength 1-5" value={ev.editorialStrength?.toString() ?? "3"} onChange={(v) => setEv({ ...ev, editorialStrength: Number(v) })} />}
            <Field label="Captured on" value={ev.capturedOn ?? today()} onChange={(v) => setEv({ ...ev, capturedOn: v })} />
            <button
              type="button"
              className="btn !text-sm"
              onClick={() => {
                const item = { ...ev, id: uid(), verified: ev.type === "editorial" ? false : !!ev.verified } as Evidence;
                setL({ ...l, evidence: [...l.evidence, item] });
                setEv({ type: ev.type, sentiment: "positive", dishSpecific: true, local: true, verified: false, capturedOn: today() });
              }}
            >
              Add to list
            </button>
          </div>
        </fieldset>
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary" onClick={() => save(l)}>💾 Save listing</button>
          <button type="button" className="btn" onClick={() => confirm("Remove this place from the board?") && act("deleteListing", { id: l.id }, "Removed")}>Remove from board</button>
        </div>
      </div>
    </details>
  );
}

/* ---------------- Weights ---------------- */

function Weights({ data, ranking, act }: { data: Database; ranking: RankingConfig; act: Act }) {
  const [cfg, setCfg] = useState<RankingConfig>(structuredClone(ranking));
  const [board, setBoard] = useState("pune|biryani");
  const [city, dish] = board.split("|");
  const preview = useMemo(
    () => rankListings(data.listings.filter((l) => l.cityId === city && l.dishId === dish), data.restaurants, cfg),
    [data, cfg, city, dish],
  );
  const boards = data.cities.flatMap((c) => data.dishes.filter((d) => data.listings.some((l) => l.cityId === c.id && l.dishId === d.id)).map((d) => ({ v: `${c.id}|${d.id}`, l: `${c.name} · ${d.name}` })));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="sticker space-y-4 p-5">
        <h2 className="display text-2xl">Signal weights</h2>
        {(Object.keys(SIGNAL_LABELS) as (keyof RankingConfig["weights"])[]).map((k) => (
          <Slider key={k} label={SIGNAL_LABELS[k]} value={cfg.weights[k]} onChange={(v) => setCfg({ ...cfg, weights: { ...cfg.weights, [k]: v } })} />
        ))}
        <h2 className="display pt-2 text-2xl">Evidence handling</h2>
        <Slider label="Editorial factor" value={cfg.editorialFactor} onChange={(v) => setCfg({ ...cfg, editorialFactor: v })} />
        <Slider label="Unverified source factor" value={cfg.unverifiedFactor} onChange={(v) => setCfg({ ...cfg, unverifiedFactor: v })} />
        <Field label="Half-life (days)" value={cfg.halfLifeDays.toString()} onChange={(v) => setCfg({ ...cfg, halfLifeDays: Number(v) || 30 })} />
        <Field label="Saturation (items)" value={cfg.saturation.toString()} onChange={(v) => setCfg({ ...cfg, saturation: Number(v) || 1 })} />
        <p className="text-xs text-ink-soft">Google rating has no weight by design and cannot be added here.</p>
        <button type="button" className="btn btn-primary" onClick={() => act("saveRanking", cfg, "Ranking config saved")}>💾 Save & apply everywhere</button>
      </div>
      <div className="sticker space-y-3 p-5">
        <h2 className="display text-2xl">Live preview</h2>
        <select className="input" value={board} onChange={(e) => setBoard(e.target.value)}>
          {boards.map((b) => <option key={b.v} value={b.v}>{b.l}</option>)}
        </select>
        <ol className="space-y-2">
          {preview.map((r) => (
            <li key={r.listing.id} className="sticker-sm flex items-center gap-3 p-3">
              <span className="display w-10 text-2xl">#{r.rank}</span>
              <span className="flex-1 font-bold">{r.restaurant.name}</span>
              <span className="chip">{r.label.emoji} {r.label.title}</span>
              <span className="font-mono text-sm">{r.score.toFixed(1)}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ---------------- Submissions ---------------- */

function Submissions({ data, act }: { data: Database; act: Act }) {
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected">("pending");
  const list = data.submissions.filter((s) => s.status === filter).sort((a, b) => b.submittedOn.localeCompare(a.submittedOn));
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(["pending", "approved", "rejected"] as const).map((f) => (
          <button key={f} type="button" className={`btn !text-sm ${filter === f ? "btn-mustard" : ""}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      {list.length === 0 && <p className="text-ink-soft">Nothing here.</p>}
      {list.map((s) => {
        const city = data.cities.find((c) => c.id === s.cityId)?.name;
        const dish = data.dishes.find((d) => d.id === s.dishId);
        const target = data.listings.find((l) => l.cityId === s.cityId && l.dishId === s.dishId && data.restaurants.find((r) => r.id === l.restaurantId)?.name.toLowerCase() === s.placeName.toLowerCase());
        return (
          <article key={s.id} className="sticker space-y-2 p-4">
            <p className="font-mono text-xs text-ink-soft">{new Date(s.submittedOn).toLocaleString()} · {city} · {dish?.glyph} {dish?.name} · by {s.submittedBy ?? "anonymous"}</p>
            <p className="display text-2xl">{s.placeName} {s.area && <span className="text-base text-ink-soft">· {s.area}</span>}</p>
            <p className="text-sm">{s.experience}</p>
            <div className="flex flex-wrap gap-3 text-sm">
              {s.mapsUrl && <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline">Maps link</a>}
              {s.photoUrl && <a href={s.photoUrl} target="_blank" rel="noopener noreferrer" className="underline">Photo ({s.photoOwnership === "mine" ? "submitter's own" : "with permission"})</a>}
            </div>
            <div className="flex flex-wrap gap-2">
              {s.status !== "approved" && <button type="button" className="btn btn-mustard !text-sm" onClick={() => act("setSubmission", { id: s.id, status: "approved" }, "Approved")}>Approve</button>}
              {s.status !== "rejected" && <button type="button" className="btn !text-sm" onClick={() => act("setSubmission", { id: s.id, status: "rejected" }, "Rejected")}>Reject</button>}
              {target && s.status === "approved" && !target.evidence.some((e) => e.id === `sub-${s.id}`) && (
                <button
                  type="button"
                  className="btn btn-primary !text-sm"
                  onClick={() =>
                    act(
                      "upsertListing",
                      {
                        ...target,
                        updatedOn: today(),
                        evidence: [
                          ...target.evidence,
                          { id: `sub-${s.id}`, type: "community", title: `FoOdLY community report${s.submittedBy ? ` by ${s.submittedBy}` : ""}`, summary: s.experience.slice(0, 600), sentiment: "positive", dishSpecific: true, local: true, capturedOn: s.submittedOn.slice(0, 10), verified: true },
                        ],
                      },
                      "Added as community evidence",
                    )
                  }
                >
                  ➕ Count as evidence on {s.placeName}
                </button>
              )}
              {!target && s.status === "approved" && <span className="text-xs text-ink-soft">Not on this board yet: create the place in “Places”, add it to the board, then come back.</span>}
            </div>
          </article>
        );
      })}
    </div>
  );
}

/* ---------------- Catalog ---------------- */

function Catalog({ data, act }: { data: Database; act: Act }) {
  const [dish, setDish] = useState<Dish>({ id: "", name: "", group: "main", description: "", glyph: "🍽️", accent: "#E8432E" });
  const [city, setCity] = useState<City>({ id: "", name: "", kind: "city", state: "", tagline: "", blurb: "", status: "coming-soon", accent: "#F2B705" });
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="sticker space-y-3 p-5">
        <h2 className="display text-2xl">Add or edit a dish category</h2>
        <Select label="Load existing" value="" options={["", ...data.dishes.map((d) => d.id)]} onChange={(v) => v && setDish(structuredClone(data.dishes.find((d) => d.id === v)!))} />
        <Field label="ID (slug)" value={dish.id} onChange={(v) => setDish({ ...dish, id: v })} />
        <Field label="Name" value={dish.name} onChange={(v) => setDish({ ...dish, name: v })} />
        <Select label="Group" value={dish.group} options={["street", "main", "world"]} onChange={(v) => setDish({ ...dish, group: v as Dish["group"] })} />
        <Field label="Description" value={dish.description} onChange={(v) => setDish({ ...dish, description: v })} />
        <div className="grid grid-cols-2 gap-2">
          <Field label="Glyph (emoji)" value={dish.glyph} onChange={(v) => setDish({ ...dish, glyph: v })} />
          <Field label="Accent hex" value={dish.accent} onChange={(v) => setDish({ ...dish, accent: v })} />
        </div>
        <Field label="Aliases (comma separated)" value={(dish.aliases ?? []).join(", ")} onChange={(v) => setDish({ ...dish, aliases: v.split(",").map((x) => x.trim()).filter(Boolean) })} />
        <button type="button" className="btn btn-primary" onClick={() => act("upsertDish", dish, "Dish saved")}>💾 Save dish</button>
      </div>
      <div className="sticker space-y-3 p-5">
        <h2 className="display text-2xl">Add or edit a city / destination</h2>
        <Select label="Load existing" value="" options={["", ...data.cities.map((c) => c.id)]} onChange={(v) => v && setCity(structuredClone(data.cities.find((c) => c.id === v)!))} />
        <Field label="ID (slug)" value={city.id} onChange={(v) => setCity({ ...city, id: v })} />
        <Field label="Name" value={city.name} onChange={(v) => setCity({ ...city, name: v })} />
        <div className="grid grid-cols-2 gap-2">
          <Select label="Kind" value={city.kind} options={["city", "destination"]} onChange={(v) => setCity({ ...city, kind: v as City["kind"] })} />
          <Select label="Status" value={city.status} options={["live", "beta", "coming-soon"]} onChange={(v) => setCity({ ...city, status: v as City["status"] })} />
        </div>
        <Field label="State / region" value={city.state} onChange={(v) => setCity({ ...city, state: v })} />
        <Field label="Tagline" value={city.tagline} onChange={(v) => setCity({ ...city, tagline: v })} />
        <Field label="Blurb" value={city.blurb} onChange={(v) => setCity({ ...city, blurb: v })} />
        <Field label="Highlights (comma separated)" value={(city.highlights ?? []).join(", ")} onChange={(v) => setCity({ ...city, highlights: v.split(",").map((x) => x.trim()).filter(Boolean) })} />
        <Field label="Accent hex" value={city.accent} onChange={(v) => setCity({ ...city, accent: v })} />
        <button type="button" className="btn btn-primary" onClick={() => act("upsertCity", city, "City saved")}>💾 Save city</button>
        <p className="text-xs text-ink-soft">New cities also need an entry in the city switcher list (components/Nav.tsx and CityTabs.tsx).</p>
      </div>
    </div>
  );
}

/* ---------------- Form bits ---------------- */

function Field({ label, value, onChange, disabled }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-bold">{label}</span>
      <input className="input !py-1.5 text-sm disabled:opacity-50" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-bold">{label}</span>
      <select className="input !py-1.5 text-sm" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o} value={o}>{o || "—"}</option>)}
      </select>
    </label>
  );
}
function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 self-end pb-2 text-sm font-bold">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-[var(--tomato)]" />
      {label}
    </label>
  );
}
function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm font-bold">
        {label} <span className="font-mono">{value.toFixed(2)}</span>
      </span>
      <input type="range" min={0} max={1} step={0.01} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--tomato)]" />
    </label>
  );
}
