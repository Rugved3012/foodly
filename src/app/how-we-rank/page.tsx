import type { Metadata } from "next";
import { getRepo } from "@/lib/repo";
import { SIGNAL_LABELS } from "@/config/ranking";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "How we rank" };

const EXPLAIN: Record<keyof typeof SIGNAL_LABELS, string> = {
  dishSpecific: "Mentions of this exact dish at this exact place. Praise for a restaurant's biryani does nothing for its butter chicken.",
  consistency: "Share of positive versus mixed or negative opinions across all evidence.",
  localAuthenticity: "Recommendations written by people who live in the city.",
  independence: "How many independent voices agree: different subreddits, blogs, creators and community members count separately; the same account twice counts once.",
  socialCoverage: "Food reels and posts. Capped low, so hype alone can't win.",
  enthusiastPopularity: "Love from food communities: Reddit threads and moderated FoOdLY submissions.",
  evidenceQuality: "Share of evidence a human has verified, and how recent it is. Old evidence fades (half-life).",
};

export default async function HowWeRank() {
  const cfg = await getRepo().getRankingConfig();
  const total = Object.values(cfg.weights).reduce((a, b) => a + b, 0);
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10">
      <header>
        <p className="eyebrow">The FoOdLY algorithm</p>
        <h1 className="display text-6xl md:text-7xl">We rank <span className="text-tomato">dishes</span>, not stars.</h1>
        <p className="mt-3 text-lg text-ink-soft">
          Each place gets a separate score for each dish, built from linked evidence. Google ratings are shown for reference and
          are never an input.
        </p>
      </header>

      <section className="sticker space-y-4 p-6">
        <h2 className="display text-3xl">The seven signals</h2>
        <ul className="space-y-4">
          {(Object.keys(SIGNAL_LABELS) as (keyof typeof SIGNAL_LABELS)[]).map((k, i) => (
            <li key={k} className="grid gap-2 sm:grid-cols-[200px_1fr]">
              <div>
                <p className="display text-lg">{i + 1}. {SIGNAL_LABELS[k]}</p>
                <div className="mt-1 h-3 overflow-hidden rounded-full border-2 border-line">
                  <div className="h-full bg-tomato" style={{ width: `${(cfg.weights[k] / total) * 100}%` }} />
                </div>
                <p className="font-mono text-xs">{Math.round((cfg.weights[k] / total) * 100)}% of score</p>
              </div>
              <p className="text-sm text-ink-soft">{EXPLAIN[k]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="sticker space-y-2 p-6">
          <h2 className="display text-2xl">Evidence weights</h2>
          <ul className="space-y-1 text-sm">
            <li>✅ Verified external source (Reddit, reel, blog, news): <b>1.0</b></li>
            <li>🔎 Unverified external source: <b>{cfg.unverifiedFactor}</b></li>
            <li>🐘 Moderated community report: <b>0.8</b> (0.4 before review)</li>
            <li>📝 Editorial pick without a source: <b>up to {cfg.editorialFactor}</b></li>
            <li>⏳ Evidence half-life: <b>{cfg.halfLifeDays} days</b></li>
          </ul>
        </div>
        <div className="sticker space-y-2 p-6">
          <h2 className="display text-2xl">Badges and confidence</h2>
          <p className="text-sm text-ink-soft">
            Badges come from the signals: <b>The Legend</b> needs the top spot, a score of 70+ and at least decent evidence.{" "}
            <b>Hidden Gem</b> needs strong local backing with little social coverage. When the confidence meter reads
            &ldquo;thin&rdquo;, the badge is marked <i>provisional</i>.
          </p>
          <p className="text-sm text-ink-soft">
            We never write fake comments or invent engagement numbers. Summaries are our paraphrases, each linked to its source.
          </p>
        </div>
      </section>
    </div>
  );
}
