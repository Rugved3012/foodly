import { describe, expect, it } from "vitest";
import { computeSignals, rankListings } from "./ranking";
import type { DishListing, Evidence, Restaurant } from "./types";

const NOW = new Date("2026-12-05").getTime();
const place = (id: string): Restaurant => ({
  id, name: id, cityId: "pune", mapsQuery: id, kind: "restaurant", socials: [], photos: [], tags: [], researchStatus: "verified", updatedOn: "2026-12-05",
});
let n = 0;
const ev = (p: Partial<Evidence>): Evidence => ({
  id: `e${n++}`, type: "reddit", url: `https://www.reddit.com/r/pune/comments/${n}`, title: "t", summary: "s",
  sentiment: "positive", dishSpecific: true, local: true, capturedOn: "2026-11-01", publishedOn: "2026-11-01", verified: true, ...p,
});
const listing = (rid: string, evidence: Evidence[], pinnedRank: number | null = null): DishListing => ({
  id: `${rid}__x`, restaurantId: rid, dishId: "x", cityId: "pune", signatureItem: "x", why: "x", evidence, pinnedRank, updatedOn: "2026-12-05",
});

describe("FoOdLY ranking", () => {
  it("ranks well-evidenced places above editorial-only picks", () => {
    const strong = listing("a", [ev({}), ev({ url: "https://blog.example.com/a" }), ev({ type: "instagram", url: "https://www.instagram.com/p/1" })]);
    const editorial = listing("b", [ev({ type: "editorial", url: undefined, verified: false, editorialStrength: 5 })]);
    const r = rankListings([editorial, strong], [place("a"), place("b")], undefined, NOW);
    expect(r[0].restaurant.id).toBe("a");
    expect(r[1].label.id).toBe("editors-pick");
    expect(r[1].label.provisional).toBe(true);
    expect(r[1].confidence.level).toBe("low");
  });

  it("never counts a Google rating", () => {
    const a = { ...place("a"), googleRating: { value: 4.9, count: 50000, checkedOn: "2026-12-01" } };
    const b = { ...place("b"), googleRating: { value: 3.1, count: 10, checkedOn: "2026-12-01" } };
    const same = [ev({})];
    const r = rankListings([listing("a", same), listing("b", same)], [a, b], undefined, NOW);
    expect(r[0].score).toBeCloseTo(r[1].score, 6);
  });

  it("is dish-specific: generic praise of the place counts less", () => {
    const dish = computeSignals([ev({ dishSpecific: true })], undefined, NOW);
    const generic = computeSignals([ev({ dishSpecific: false })], undefined, NOW);
    expect(dish.signals.dishSpecific).toBeGreaterThan(generic.signals.dishSpecific);
  });

  it("counts the same source only once for independence", () => {
    const same = computeSignals([ev({ url: "https://www.reddit.com/r/pune/a" }), ev({ url: "https://www.reddit.com/r/pune/b" })], undefined, NOW);
    const diff = computeSignals([ev({ url: "https://www.reddit.com/r/pune/a" }), ev({ type: "blog", url: "https://food.example.com/x" })], undefined, NOW);
    expect(diff.signals.independence).toBeGreaterThan(same.signals.independence);
  });

  it("treats external evidence without a URL as weak", () => {
    const withUrl = computeSignals([ev({})], undefined, NOW);
    const noUrl = computeSignals([ev({ url: undefined })], undefined, NOW);
    expect(noUrl.confidence.value).toBeLessThan(withUrl.confidence.value);
  });

  it("awards Hidden Gem to local-backed places with little social coverage", () => {
    const gem = listing("g", Array.from({ length: 4 }, (_, i) => ev({ url: `https://www.reddit.com/r/r${i}/c` })));
    const hyped = listing("h", [
      ...Array.from({ length: 6 }, (_, i) => ev({ type: "instagram", url: `https://www.instagram.com/u${i}/p` })),
      ...Array.from({ length: 6 }, (_, i) => ev({ url: `https://www.reddit.com/r/s${i}/c` })),
    ]);
    const r = rankListings([gem, hyped], [place("g"), place("h")], undefined, NOW);
    expect(r.find((x) => x.restaurant.id === "g")!.label.id).toBe("hidden-gem");
  });

  it("needs two sources before calling anything Underrated", () => {
    const one = listing("u", [ev({ type: "blog", url: "https://blog.example.com/x", publishedOn: "2019-01-01" })]);
    const big = listing("b", Array.from({ length: 5 }, (_, i) => ev({ url: `https://www.reddit.com/r/x${i}/c`, local: false })));
    const r = rankListings([one, big], [place("u"), place("b")], undefined, NOW);
    expect(r.find((x) => x.restaurant.id === "u")!.label.id).not.toBe("underrated");
  });

  it("applies editor pins and marks them", () => {
    const r = rankListings([listing("a", [ev({}), ev({})]), listing("b", [], 1)], [place("a"), place("b")], undefined, NOW);
    expect(r[0].restaurant.id).toBe("b");
    expect(r[0].pinned).toBe(true);
  });

  it("does not treat undated external sources as fresh", () => {
    const undated = computeSignals([ev({ publishedOn: undefined })], undefined, NOW);
    const recent = computeSignals([ev({ publishedOn: "2026-10-01" })], undefined, NOW);
    expect(undated.signals.dishSpecific).toBeLessThan(recent.signals.dishSpecific);
  });

  it("lets old evidence fade", () => {
    const fresh = computeSignals([ev({ publishedOn: "2026-11-01" })], undefined, NOW);
    const old = computeSignals([ev({ publishedOn: "2020-01-01" })], undefined, NOW);
    expect(old.signals.dishSpecific).toBeLessThan(fresh.signals.dishSpecific);
  });
});
