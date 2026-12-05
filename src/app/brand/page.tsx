import type { Metadata } from "next";
import { PALETTE, appIconSvg, iconSvg, lockupSvg, mascotSvg } from "@/brand/art";
import { Mascot, Wordmark } from "@/components/Mascot";

export const metadata: Metadata = { title: "Brand kit" };

const SWATCHES: { name: string; hex: string; use: string; dark?: boolean }[] = [
  { name: "Warm Cream", hex: PALETTE.cream, use: "Backgrounds, cards" },
  { name: "Tomato Red", hex: PALETTE.tomato, use: "Primary actions, highlights", dark: true },
  { name: "Burnt Orange", hex: PALETTE.burnt, use: "Burger bun, secondary accents", dark: true },
  { name: "Mustard", hex: PALETTE.mustard, use: "Badges, active states" },
  { name: "Dark Chocolate", hex: PALETTE.chocolate, use: "Ink, outlines, hard shadows", dark: true },
  { name: "Elephant Lilac", hex: PALETTE.elephant, use: "Mascot, tertiary accents" },
  { name: "Lettuce", hex: PALETTE.lettuce, use: "Positive states, 'chill' crowd" },
  { name: "Konkan Sea", hex: "#1E8C93", use: "Destinations, coastal pages", dark: true },
];

const ASSETS = [
  ["Primary logo", "foodly-logo"],
  ["Mascot", "foodly-mascot"],
  ["Icon", "foodly-icon"],
  ["App icon", "foodly-app-icon"],
  ["Wordmark", "foodly-wordmark"],
];

function Svg({ html, className = "" }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function BrandPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
      <header className="grid items-center gap-6 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="eyebrow">Brand kit v1</p>
          <h1 className="display text-6xl md:text-7xl">Meet <Wordmark /></h1>
          <p className="mt-3 text-lg text-ink-soft">
            An elephant hugging a giant burger like the love of its life, eyes shut, hearts floating. It is not sharing. Half food-startup, half street-food zine,
            all appetite. Sticker outlines, hard shadows, warm colours.
          </p>
        </div>
        <div className="sticker p-6"><Mascot className="w-full" /></div>
      </header>

      <section className="grid gap-5 md:grid-cols-2">
        <div className="sticker overflow-hidden"><Svg html={lockupSvg("light")} /></div>
        <div className="sticker overflow-hidden !bg-[#1C120C]"><Svg html={lockupSvg("dark")} /></div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sticker grid place-items-center p-6"><Svg html={appIconSvg("light")} className="w-32" /><p className="mt-2 text-sm font-bold">App icon · light</p></div>
        <div className="sticker grid place-items-center p-6"><Svg html={appIconSvg("dark")} className="w-32" /><p className="mt-2 text-sm font-bold">App icon · dark</p></div>
        <div className="sticker grid place-items-center p-6"><Svg html={iconSvg("light")} className="w-28" /><p className="mt-2 text-sm font-bold">Minimal icon</p></div>
        <div className="sticker grid place-items-center !bg-[#1C120C] p-6 text-cream"><Svg html={mascotSvg("dark")} className="w-40" /><p className="mt-2 text-sm font-bold">Mascot · dark</p></div>
      </section>

      <section>
        <h2 className="display mb-4 text-4xl">Palette</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {SWATCHES.map((s) => (
            <div key={s.name} className="sticker overflow-hidden">
              <div className="h-24 border-b-[3px] border-line" style={{ background: s.hex }} />
              <div className="p-3">
                <p className="font-bold">{s.name}</p>
                <p className="font-mono text-xs">{s.hex}</p>
                <p className="text-xs text-ink-soft">{s.use}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="sticker grid gap-6 p-6 md:grid-cols-3">
        <div>
          <p className="eyebrow">Display</p>
          <p className="display text-5xl">Bricolage Grotesque</p>
          <p className="text-sm text-ink-soft">ExtraBold 800, tight tracking. Headlines, ranks, the wordmark.</p>
        </div>
        <div>
          <p className="eyebrow">Text</p>
          <p className="text-3xl font-semibold">DM Sans</p>
          <p className="text-sm text-ink-soft">400 to 700. Body copy, UI, buttons.</p>
        </div>
        <div>
          <p className="eyebrow">Labels</p>
          <p className="font-mono text-2xl">Space Mono</p>
          <p className="text-sm text-ink-soft">Eyebrows, data tags, dates. Uppercase, wide tracking.</p>
        </div>
      </section>

      <section>
        <h2 className="display mb-4 text-4xl">Downloads</h2>
        <div className="flex flex-wrap gap-2">
          {ASSETS.flatMap(([label, file]) =>
            (["light", "dark"] as const).map((m) => (
              <a key={`${file}-${m}`} className="btn !text-sm" href={`/brand/${file}-${m}.svg`} download>
                ⬇️ {label} ({m})
              </a>
            )),
          )}
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          SVG source of truth: <code>src/brand/art.ts</code>. Regenerate with <code>npm run brand</code>. For print and merch, outline
          the wordmark text in a vector editor so the font travels with the file.
        </p>
      </section>
    </div>
  );
}
