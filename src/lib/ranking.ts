import { DEFAULT_RANKING, type RankingConfig, type RankingWeights } from "@/config/ranking";
import type { DishListing, Evidence, Restaurant } from "./types";

export type Signals = Record<keyof RankingWeights, number>;
export type ConfidenceLevel = "high" | "medium" | "low";

export type RankLabelId =
  | "legend"
  | "crowd-favourite"
  | "hidden-gem"
  | "worth-the-hype"
  | "underrated"
  | "on-the-radar"
  | "editors-pick";

export interface RankLabel {
  id: RankLabelId;
  title: string;
  emoji: string;
  /** Why this label, in plain words, derived from the signals. */
  reason: string;
  /** True when the evidence is too thin for the label to be more than a hint. */
  provisional: boolean;
}

export interface RankedListing {
  listing: DishListing;
  restaurant: Restaurant;
  rank: number;
  score: number; // 0..100
  signals: Signals;
  confidence: { value: number; level: ConfidenceLevel };
  label: RankLabel;
  evidenceCounts: { total: number; verified: number; external: number; editorial: number; community: number };
  pinned: boolean;
}

const DAY = 86_400_000;
const SOCIAL: Evidence["type"][] = ["instagram", "youtube"];
const EXTERNAL: Evidence["type"][] = ["reddit", "instagram", "youtube", "blog", "news"];

function sat(x: number, saturation: number) {
  return 1 - Math.exp((-2 * x) / Math.max(saturation, 0.0001));
}

function recency(e: Evidence, cfg: RankingConfig, now: number) {
  // External sources with no known publication date get an "unknown age" weight,
  // so missing metadata can't make old pages look fresh.
  if (!e.publishedOn && EXTERNAL.includes(e.type)) return 0.5;
  const age = Math.max(0, (now - new Date(e.publishedOn ?? e.capturedOn).getTime()) / DAY);
  return Math.pow(0.5, age / cfg.halfLifeDays);
}

/** How much one evidence item counts, before recency. */
export function baseWeight(e: Evidence, cfg: RankingConfig) {
  if (e.type === "editorial") return cfg.editorialFactor * ((e.editorialStrength ?? 3) / 5);
  if (e.type === "community") return e.verified ? 0.8 : 0.4;
  // External sources without a URL cannot be checked, so they count as editorial.
  if (!e.url) return cfg.editorialFactor * 0.5;
  return e.verified ? 1 : cfg.unverifiedFactor;
}

function sourceKey(e: Evidence) {
  if (!e.url) return `${e.type}:none`;
  try {
    const u = new URL(e.url);
    // Same subreddit / same Instagram account / same blog = one voice.
    const seg = u.pathname.split("/").filter(Boolean).slice(0, 2).join("/");
    return `${u.hostname.replace(/^www\./, "")}/${e.type === "blog" || e.type === "news" ? "" : seg}`;
  } catch {
    return `${e.type}:bad-url`;
  }
}

export function computeSignals(evidence: Evidence[], cfg: RankingConfig = DEFAULT_RANKING, now = Date.now()) {
  const w = evidence.map((e) => ({ e, w: baseWeight(e, cfg) * recency(e, cfg, now) }));
  const sum = (pred: (e: Evidence) => boolean) => w.filter((x) => pred(x.e)).reduce((a, x) => a + x.w, 0);
  const total = sum(() => true);
  const positive = (e: Evidence) => e.sentiment === "positive";

  const externalKeys = new Set(evidence.filter((e) => EXTERNAL.includes(e.type) && e.url).map(sourceKey));
  const communityVoices = evidence.filter((e) => e.type === "community").length;

  const externalVerified = sum((e) => EXTERNAL.includes(e.type) && !!e.url && e.verified);
  const avgRecency = w.length ? w.reduce((a, x) => a + recency(x.e, cfg, now), 0) / w.length : 0;

  const signals: Signals = {
    dishSpecific: sat(sum((e) => e.dishSpecific && positive(e)), cfg.saturation),
    consistency: total > 0 ? (sum(positive) + 0.5 * sum((e) => e.sentiment === "mixed")) / total : 0,
    localAuthenticity: sat(sum((e) => e.local && positive(e)), cfg.saturation),
    independence: sat(externalKeys.size + Math.min(communityVoices, 3) * 0.5, cfg.saturation / 2),
    socialCoverage: sat(sum((e) => SOCIAL.includes(e.type)), cfg.saturation / 2),
    enthusiastPopularity: sat(sum((e) => (e.type === "reddit" || e.type === "community") && positive(e)), cfg.saturation),
    evidenceQuality: total > 0 ? 0.7 * (externalVerified / total) + 0.3 * avgRecency : 0,
  };

  const confidenceValue = 0.7 * sat(externalVerified, cfg.saturation) + 0.3 * signals.independence;
  const level: ConfidenceLevel =
    confidenceValue >= cfg.confidence.high ? "high" : confidenceValue >= cfg.confidence.medium ? "medium" : "low";

  return { signals, confidence: { value: confidenceValue, level } };
}

export function scoreFromSignals(signals: Signals, cfg: RankingConfig = DEFAULT_RANKING) {
  const entries = Object.entries(cfg.weights) as [keyof RankingWeights, number][];
  const wsum = entries.reduce((a, [, v]) => a + v, 0) || 1;
  return (100 * entries.reduce((a, [k, v]) => a + v * signals[k], 0)) / wsum;
}

function pct(n: number) {
  return `${Math.round(n * 100)}%`;
}

function chooseLabel(r: Omit<RankedListing, "label">, median: number): RankLabel {
  const s = r.signals;
  const provisional = r.confidence.level === "low";
  const onlyEditorial = r.evidenceCounts.external === 0 && r.evidenceCounts.community === 0;

  if (onlyEditorial) {
    return {
      id: "editors-pick",
      title: "Editor's Pick",
      emoji: "📝",
      reason: "Picked by the FoOdLY team. No external sources attached yet, so treat the position as a starting point.",
      provisional: true,
    };
  }
  if (r.rank === 1 && r.score >= 70 && !provisional) {
    return {
      id: "legend",
      title: "The Legend",
      emoji: "👑",
      reason: `Tops the board with ${r.evidenceCounts.verified} verified sources and ${pct(s.consistency)} positive consistency.`,
      provisional,
    };
  }
  // Checked before Crowd Favourite: strong local love with no reel coverage is exactly a hidden gem.
  if (s.localAuthenticity >= 0.4 && s.socialCoverage < 0.25) {
    return {
      id: "hidden-gem",
      title: "Hidden Gem",
      emoji: "💎",
      reason: "Locals vouch for it, but it barely shows up on social media.",
      provisional,
    };
  }
  if (s.enthusiastPopularity >= 0.6 && s.consistency >= 0.7) {
    return {
      id: "crowd-favourite",
      title: "Crowd Favourite",
      emoji: "🙌",
      reason: `Keeps coming up in community threads and FoOdLY submissions (${pct(s.enthusiastPopularity)} enthusiast signal).`,
      provisional,
    };
  }
  if (s.socialCoverage >= 0.5 && s.consistency >= 0.75) {
    return {
      id: "worth-the-hype",
      title: "Worth the Hype",
      emoji: "📸",
      reason: `Heavy reel coverage, and the opinions behind it stay positive (${pct(s.consistency)}).`,
      provisional,
    };
  }
  // "Fewer mentions, all glowing" only means something with at least two independent voices.
  if (s.consistency >= 0.8 && r.score < median && r.evidenceCounts.external + r.evidenceCounts.community >= 2) {
    return {
      id: "underrated",
      title: "Underrated Pick",
      emoji: "🌱",
      reason: `Almost every mention is positive (${pct(s.consistency)}), it just has fewer mentions than the leaders.`,
      provisional,
    };
  }
  return {
    id: "on-the-radar",
    title: "On the Radar",
    emoji: "📡",
    reason: "Some good signals, not enough yet for a stronger badge.",
    provisional,
  };
}

export function rankListings(
  listings: DishListing[],
  restaurants: Restaurant[],
  cfg: RankingConfig = DEFAULT_RANKING,
  now = Date.now(),
): RankedListing[] {
  const byId = new Map(restaurants.map((r) => [r.id, r]));
  const scored = listings
    .filter((l) => byId.has(l.restaurantId))
    .map((listing) => {
      const { signals, confidence } = computeSignals(listing.evidence, cfg, now);
      const ev = listing.evidence;
      return {
        listing,
        restaurant: byId.get(listing.restaurantId)!,
        rank: 0,
        score: scoreFromSignals(signals, cfg),
        signals,
        confidence,
        pinned: typeof listing.pinnedRank === "number",
        evidenceCounts: {
          total: ev.length,
          verified: ev.filter((e) => e.verified).length,
          external: ev.filter((e) => EXTERNAL.includes(e.type) && e.url).length,
          editorial: ev.filter((e) => e.type === "editorial").length,
          community: ev.filter((e) => e.type === "community").length,
        },
      };
    })
    .sort((a, b) => b.score - a.score || a.restaurant.name.localeCompare(b.restaurant.name));

  // Apply editor pins after scoring, so a pin is visible as an override.
  const pinned = scored.filter((x) => x.pinned).sort((a, b) => a.listing.pinnedRank! - b.listing.pinnedRank!);
  const free = scored.filter((x) => !x.pinned);
  const ordered: typeof scored = [];
  for (let pos = 1; ordered.length < scored.length; pos++) {
    const p = pinned.find((x) => x.listing.pinnedRank === pos);
    if (p) ordered.push(p);
    else if (free.length) ordered.push(free.shift()!);
    else ordered.push(...pinned.filter((x) => !ordered.includes(x)));
  }

  const scores = ordered.map((x) => x.score).sort((a, b) => a - b);
  const median = scores.length ? scores[Math.floor(scores.length / 2)] : 0;
  return ordered.map((x, i) => {
    const r = { ...x, rank: i + 1 };
    return { ...r, label: chooseLabel(r, median) };
  });
}
