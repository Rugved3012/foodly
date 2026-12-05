"use client";

import { useSyncExternalStore } from "react";

// Personal FoOdLY state, kept on the device (localStorage).
// Accounts can sync this later; the shape is stable for that.

export interface BeenThere {
  date: string;
  note?: string;
  rating?: 1 | 2 | 3 | 4 | 5;
}

export interface PersonalState {
  city: string | null;
  favourites: string[]; // restaurant ids
  bucket: { kind: "place" | "dish"; id: string; cityId: string; addedOn: string }[];
  been: Record<string, BeenThere>; // restaurant id -> visit
  recent: { cityId: string; dishId: string; at: string }[];
}

const KEY = "foodly:v1";
const EMPTY: PersonalState = { city: null, favourites: [], bucket: [], been: {}, recent: [] };

let state: PersonalState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    state = EMPTY;
  }
  window.addEventListener("storage", (e) => {
    if (e.key === KEY && e.newValue) {
      state = { ...EMPTY, ...JSON.parse(e.newValue) };
      listeners.forEach((l) => l());
    }
  });
}

function set(next: PersonalState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep in memory */
  }
  listeners.forEach((l) => l());
}

export const foodly = {
  get: () => {
    load();
    return state;
  },
  setCity(city: string) {
    set({ ...foodly.get(), city });
  },
  toggleFavourite(id: string) {
    const s = foodly.get();
    set({ ...s, favourites: s.favourites.includes(id) ? s.favourites.filter((x) => x !== id) : [id, ...s.favourites] });
  },
  toggleBucket(kind: "place" | "dish", id: string, cityId: string) {
    const s = foodly.get();
    const has = s.bucket.some((b) => b.kind === kind && b.id === id && b.cityId === cityId);
    set({
      ...s,
      bucket: has
        ? s.bucket.filter((b) => !(b.kind === kind && b.id === id && b.cityId === cityId))
        : [{ kind, id, cityId, addedOn: new Date().toISOString() }, ...s.bucket],
    });
  },
  markBeen(id: string, visit: BeenThere | null) {
    const s = foodly.get();
    const been = { ...s.been };
    if (visit) been[id] = visit;
    else delete been[id];
    set({ ...s, been });
  },
  pushRecent(cityId: string, dishId: string) {
    const s = foodly.get();
    const recent = [
      { cityId, dishId, at: new Date().toISOString() },
      ...s.recent.filter((r) => !(r.cityId === cityId && r.dishId === dishId)),
    ].slice(0, 12);
    set({ ...s, recent });
  },
};

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useFoodly(): PersonalState {
  return useSyncExternalStore(subscribe, foodly.get, () => EMPTY);
}
