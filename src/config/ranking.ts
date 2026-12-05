// FoOdLY ranking configuration.
// Tweak weights here (or via the admin dashboard, which writes data/ranking.json).
// Google rating is deliberately absent: it is displayed, never scored.

export interface RankingWeights {
  dishSpecific: number; // 1. dish-specific recommendations
  consistency: number; // 2. consistency of positive opinion
  localAuthenticity: number; // 3. authentic local recommendations
  independence: number; // 4. independent community discussions (source diversity)
  socialCoverage: number; // 5. social media food coverage
  enthusiastPopularity: number; // 6. popularity among local food enthusiasts
  evidenceQuality: number; // 7. quality & consistency of evidence
}

export interface RankingConfig {
  weights: RankingWeights;
  /** How much an unsourced editorial pick counts relative to one verified external source. */
  editorialFactor: number;
  /** How much an unverified (not yet human-checked) external item counts. */
  unverifiedFactor: number;
  /** Evidence older than this loses half its weight. */
  halfLifeDays: number;
  /** Saturation point: this many weighted items ≈ 86% of the signal. */
  saturation: number;
  confidence: { high: number; medium: number };
}

export const DEFAULT_RANKING: RankingConfig = {
  weights: {
    dishSpecific: 0.26,
    consistency: 0.18,
    localAuthenticity: 0.14,
    independence: 0.12,
    socialCoverage: 0.08,
    enthusiastPopularity: 0.1,
    evidenceQuality: 0.12,
  },
  editorialFactor: 0.35,
  unverifiedFactor: 0.5,
  halfLifeDays: 1095, // 3 years: kitchens change, but not every season
  saturation: 6,
  confidence: { high: 0.7, medium: 0.4 },
};

/** Each dish board shows at most this many places. Places ranked lower stay in the data as contenders. */
export const BOARD_SIZE = 5;

export const SIGNAL_LABELS: Record<keyof RankingWeights, string> = {
  dishSpecific: "Dish-specific shout-outs",
  consistency: "Consistently loved",
  localAuthenticity: "Locals vouch for it",
  independence: "Independent voices",
  socialCoverage: "Social media buzz",
  enthusiastPopularity: "Food-nerd favourite",
  evidenceQuality: "Evidence quality",
};
