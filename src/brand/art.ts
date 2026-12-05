// FoOdLY brand art as plain SVG strings, so the same source feeds the React app
// (inline, CSS-animated) and the exported files in /public/brand.

export const PALETTE = {
  cream: "#FFF4E0",
  creamDeep: "#F7E3C0",
  tomato: "#E8432E",
  burnt: "#D9621F",
  mustard: "#F2B705",
  chocolate: "#3B2416",
  cocoa: "#5A3A26",
  lettuce: "#6DBE45",
  elephant: "#A99FBC",
  elephantShade: "#8C82A3",
  elephantBelly: "#CFC6DD",
  blush: "#F49A8C",
  night: "#1C120C",
} as const;

export type BrandMode = "light" | "dark";

function inkFor(mode: BrandMode) {
  return mode === "light" ? PALETTE.chocolate : PALETTE.night;
}

/** The burger, drawn first so the elephant can lean on it. */
function burger(ink: string) {
  const s = `stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  return `
  <g class="fl-burger">
    <path d="M104 162 Q104 186 128 188 L206 188 Q230 186 230 162 Z" fill="${PALETTE.burnt}" ${s}/>
    <rect x="98" y="138" width="138" height="24" rx="12" fill="${PALETTE.cocoa}" ${s}/>
    <path d="M100 136 L236 136 L232 146 Q224 146 222 156 Q218 146 206 146 L176 146 Q172 160 166 146 L130 146 Q124 154 118 146 L104 146 Z" fill="${PALETTE.mustard}" ${s}/>
    <path d="M96 132 q8 -10 16 0 q8 -10 16 0 q8 -10 16 0 q8 -10 16 0 q8 -10 16 0 q8 -10 16 0 q8 -10 16 0 q8 -10 16 0 q8 -10 16 0 l0 6 L96 138 Z" fill="${PALETTE.lettuce}" ${s}/>
    <ellipse cx="130" cy="124" rx="16" ry="6" fill="${PALETTE.tomato}" ${s}/>
    <ellipse cx="200" cy="124" rx="16" ry="6" fill="${PALETTE.tomato}" ${s}/>
    <path d="M98 124 Q98 52 167 50 Q236 52 236 124 Z" fill="${PALETTE.burnt}" ${s}/>
    <path d="M114 100 Q122 66 160 60" fill="none" stroke="${PALETTE.mustard}" stroke-width="6" stroke-linecap="round" opacity=".7"/>
    <g fill="${PALETTE.cream}" stroke="${ink}" stroke-width="1.5">
      <ellipse cx="150" cy="76" rx="4" ry="2.4" transform="rotate(-20 150 76)"/>
      <ellipse cx="176" cy="70" rx="4" ry="2.4" transform="rotate(15 176 70)"/>
      <ellipse cx="200" cy="82" rx="4" ry="2.4" transform="rotate(30 200 82)"/>
      <ellipse cx="164" cy="94" rx="4" ry="2.4" transform="rotate(-10 164 94)"/>
      <ellipse cx="214" cy="104" rx="4" ry="2.4" transform="rotate(40 214 104)"/>
      <ellipse cx="188" cy="100" rx="4" ry="2.4"/>
    </g>
  </g>`;
}

/** The sleepy, satisfied elephant, leaning its back against the burger. */
function elephant(ink: string) {
  const s = `stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  return `
  <g class="fl-elephant">
    <path d="M132 150 q14 -2 16 10" fill="none" ${s}/>
    <g class="fl-belly">
      <ellipse cx="92" cy="146" rx="50" ry="40" fill="${PALETTE.elephant}" ${s}/>
      <ellipse cx="86" cy="154" rx="30" ry="24" fill="${PALETTE.elephantBelly}"/>
      <path d="M72 150 q6 4 12 0 M90 160 q6 4 12 0" fill="none" stroke="${PALETTE.elephantShade}" stroke-width="3" stroke-linecap="round"/>
    </g>
    <ellipse cx="66" cy="182" rx="16" ry="10" fill="${PALETTE.elephant}" ${s}/>
    <ellipse cx="116" cy="184" rx="16" ry="10" fill="${PALETTE.elephant}" ${s}/>
    <g fill="${PALETTE.cream}" stroke="${ink}" stroke-width="2">
      <circle cx="58" cy="186" r="3"/><circle cx="66" cy="188" r="3"/><circle cx="74" cy="186" r="3"/>
      <circle cx="108" cy="188" r="3"/><circle cx="116" cy="190" r="3"/><circle cx="124" cy="188" r="3"/>
    </g>
    <g class="fl-head">
      <path class="fl-ear" d="M58 66 Q16 58 18 100 Q20 134 56 122 Z" fill="${PALETTE.elephant}" ${s}/>
      <path d="M50 76 Q28 74 30 100 Q32 118 52 112 Z" fill="${PALETTE.blush}" opacity=".55"/>
      <circle cx="80" cy="92" r="34" fill="${PALETTE.elephant}" ${s}/>
      <path d="M100 110 q16 2 18 -12" fill="none" stroke="${PALETTE.cream}" stroke-width="5" stroke-linecap="round"/>
      <path class="fl-trunk" d="M86 112 C 84 130, 66 132, 62 144 C 58 156, 72 162, 76 152" fill="none" stroke="${ink}" stroke-width="17" stroke-linecap="round"/>
      <path class="fl-trunk" d="M86 112 C 84 130, 66 132, 62 144 C 58 156, 72 162, 76 152" fill="none" stroke="${PALETTE.elephant}" stroke-width="10" stroke-linecap="round"/>
      <path d="M68 90 q6 6 12 0" fill="none" ${s}/>
      <path d="M90 86 q6 6 12 0" fill="none" ${s}/>
      <circle cx="66" cy="102" r="6" fill="${PALETTE.blush}" opacity=".8"/>
      <circle cx="104" cy="98" r="6" fill="${PALETTE.blush}" opacity=".8"/>
      <path d="M58 60 q10 -8 20 -2" fill="none" stroke="${PALETTE.elephantShade}" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g fill="${PALETTE.mustard}" stroke="${ink}" stroke-width="1.5">
      <circle cx="108" cy="134" r="2.5"/><circle cx="96" cy="128" r="2"/><circle cx="118" cy="142" r="2"/>
    </g>
  </g>`;
}

function zzz(ink: string) {
  return `
  <g class="fl-zzz" fill="${ink}" font-family="'Bricolage Grotesque', 'Arial Black', sans-serif" font-weight="800">
    <text class="fl-z fl-z1" x="34" y="52" font-size="16">z</text>
    <text class="fl-z fl-z2" x="22" y="34" font-size="22">z</text>
    <text class="fl-z fl-z3" x="6" y="12" font-size="28">Z</text>
  </g>`;
}

/** Full mascot illustration. viewBox 0 0 240 200. */
export function mascotSvg(mode: BrandMode = "light", opts: { title?: boolean } = {}) {
  const ink = inkFor(mode);
  const zColor = mode === "light" ? PALETTE.chocolate : PALETTE.cream;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -16 244 214" role="img" aria-label="FoOdLY mascot: a sleepy elephant leaning on a giant burger">${
    opts.title ? "<title>FoOdLY mascot</title>" : ""
  }${burger(ink)}${elephant(ink)}${zzz(zColor)}</svg>`;
}

/** Minimal icon: elephant head napping on a burger bun. viewBox 0 0 120 120. */
export function iconSvg(mode: BrandMode = "light") {
  const ink = inkFor(mode);
  const s = `stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="FoOdLY icon">
  <path d="M14 96 Q14 52 60 50 Q106 52 106 96 Z" fill="${PALETTE.burnt}" ${s}/>
  <path d="M14 96 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q6 -6 12 0 l0 6 L14 102 Z" fill="${PALETTE.lettuce}" ${s}/>
  <rect x="12" y="100" width="96" height="12" rx="6" fill="${PALETTE.cocoa}" ${s}/>
  <path d="M40 28 Q8 22 10 52 Q12 74 38 66 Z" fill="${PALETTE.elephant}" ${s}/>
  <circle cx="58" cy="50" r="26" fill="${PALETTE.elephant}" ${s}/>
  <path d="M62 70 C 62 82, 76 88, 86 80" fill="none" stroke="${ink}" stroke-width="15" stroke-linecap="round"/>
  <path d="M62 70 C 62 82, 76 88, 86 80" fill="none" stroke="${PALETTE.elephant}" stroke-width="8" stroke-linecap="round"/>
  <path d="M46 48 q5 5 10 0 M64 46 q5 5 10 0" fill="none" ${s}/>
  <circle cx="44" cy="58" r="4.5" fill="${PALETTE.blush}"/><circle cx="76" cy="56" r="4.5" fill="${PALETTE.blush}"/>
  <g fill="${mode === "light" ? PALETTE.chocolate : PALETTE.cream}" font-family="'Bricolage Grotesque','Arial Black',sans-serif" font-weight="800">
    <text x="86" y="30" font-size="16">z</text><text x="98" y="16" font-size="12">z</text>
  </g>
</svg>`;
}

/** App icon: rounded tomato tile with the minimal icon. 1024x1024 artboard. */
export function appIconSvg(mode: BrandMode = "light") {
  const bg = mode === "light" ? PALETTE.tomato : PALETTE.night;
  const inner = iconSvg(mode === "light" ? "light" : "dark").replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" role="img" aria-label="FoOdLY app icon">
  <rect width="1024" height="1024" rx="230" fill="${bg}"/>
  <circle cx="512" cy="540" r="380" fill="${mode === "light" ? PALETTE.cream : PALETTE.cocoa}"/>
  <g transform="translate(152 172) scale(6)">${inner}</g>
</svg>`;
}

/** Wordmark. Typeset in Bricolage Grotesque ExtraBold (falls back to a heavy sans). */
export function wordmarkSvg(mode: BrandMode = "light") {
  const ink = mode === "light" ? PALETTE.chocolate : PALETTE.cream;
  const letters: [string, string][] = [
    ["F", ink],
    ["o", PALETTE.tomato],
    ["O", PALETTE.mustard],
    ["d", ink],
    ["L", ink],
    ["Y", PALETTE.burnt],
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 96" role="img" aria-label="FoOdLY">
  <text x="0" y="78" font-family="'Bricolage Grotesque','Arial Black',sans-serif" font-weight="800" font-size="88" letter-spacing="-3">${letters
    .map(([l, c]) => `<tspan fill="${c}">${l}</tspan>`)
    .join("")}</text>
</svg>`;
}

/** Primary lockup: mascot + wordmark + tagline. */
export function lockupSvg(mode: BrandMode = "light") {
  const mascot = mascotSvg(mode).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const word = wordmarkSvg(mode).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const bg = mode === "light" ? PALETTE.cream : PALETTE.night;
  const sub = mode === "light" ? PALETTE.cocoa : PALETTE.creamDeep;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 240" role="img" aria-label="FoOdLY: Discover the real taste of every city">
  <rect width="640" height="240" rx="28" fill="${bg}"/>
  <g transform="translate(24 24)">${mascot}</g>
  <g transform="translate(282 70)">${word}</g>
  <text x="286" y="186" fill="${sub}" font-family="'DM Sans',Arial,sans-serif" font-weight="600" font-size="14.5" letter-spacing="0.6">DISCOVER THE REAL TASTE OF EVERY CITY</text>
</svg>`;
}
