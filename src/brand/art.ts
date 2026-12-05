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

/** A heart, centred on (x, y). */
function heart(x: number, y: number, size: number, fill: string, ink: string, cls = "") {
  const k = size / 12;
  return `<path class="${cls}" transform="translate(${x} ${y}) scale(${k})" d="M0 -3 C0 -8 -7 -8 -7 -3 C-7 2 0 6 0 9 C0 6 7 2 7 -3 C7 -8 0 -8 0 -3Z" fill="${fill}" stroke="${ink}" stroke-width="${2 / k}" stroke-linejoin="round"/>`;
}

/** The elephant's body and far ear: drawn BEHIND the burger so it presses up against it. */
function elephantBack(ink: string) {
  const s = `stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  return `
  <g class="fl-elephant-back">
    <path d="M38 150 q-14 4 -12 18" fill="none" ${s}/>
    <g class="fl-belly">
      <ellipse cx="78" cy="142" rx="46" ry="40" fill="${PALETTE.elephant}" ${s}/>
      <ellipse cx="72" cy="152" rx="26" ry="22" fill="${PALETTE.elephantBelly}"/>
    </g>
    <path class="fl-ear" d="M84 58 Q38 46 40 92 Q42 128 82 116 Z" fill="${PALETTE.elephant}" ${s}/>
    <path d="M76 68 Q52 64 54 92 Q56 110 76 106 Z" fill="${PALETTE.blush}" opacity=".55"/>
  </g>`;
}

/** Head, trunk and arm: drawn IN FRONT of the burger, wrapped around it like a hug. */
function elephantFront(ink: string) {
  const s = `stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const limb = (d: string, w: number) =>
    `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w + 7}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${PALETTE.elephant}" stroke-width="${w}" stroke-linecap="round"/>`;
  return `
  <g class="fl-elephant-front">
    <ellipse cx="54" cy="180" rx="17" ry="10" fill="${PALETTE.elephant}" ${s}/>
    <ellipse cx="94" cy="184" rx="17" ry="10" fill="${PALETTE.elephant}" ${s}/>
    <g fill="${PALETTE.cream}" stroke="${ink}" stroke-width="2">
      <circle cx="46" cy="184" r="3"/><circle cx="54" cy="186" r="3"/><circle cx="62" cy="184" r="3"/>
      <circle cx="86" cy="188" r="3"/><circle cx="94" cy="190" r="3"/><circle cx="102" cy="188" r="3"/>
    </g>
    <g class="fl-arm">
      ${limb("M92 132 C 114 142, 142 148, 166 140", 18)}
      <circle cx="170" cy="139" r="12" fill="${PALETTE.elephant}" ${s}/>
      <g fill="${PALETTE.cream}" stroke="${ink}" stroke-width="1.8">
        <circle cx="178" cy="132" r="2.6"/><circle cx="181" cy="140" r="2.6"/><circle cx="177" cy="147" r="2.6"/>
      </g>
    </g>
    <g class="fl-head">
      <circle cx="100" cy="84" r="31" fill="${PALETTE.elephant}" ${s}/>
      <path d="M78 62 q10 -9 22 -4" fill="none" stroke="${PALETTE.elephantShade}" stroke-width="3" stroke-linecap="round"/>
      <g class="fl-trunk">${limb("M124 92 C 142 70, 172 54, 204 62 C 224 68, 230 86, 216 94", 11)}</g>
      <path d="M116 104 q12 4 18 -6" fill="none" stroke="${PALETTE.cream}" stroke-width="5" stroke-linecap="round"/>
      <path d="M84 82 q6 -7 12 0" fill="none" ${s}/>
      <path d="M104 78 q6 -7 12 0" fill="none" ${s}/>
      <path d="M96 96 q6 6 12 0" fill="none" ${s}/>
      <circle cx="84" cy="94" r="6" fill="${PALETTE.blush}" opacity=".85"/>
      <circle cx="120" cy="88" r="5" fill="${PALETTE.blush}" opacity=".85"/>
    </g>
  </g>`;
}

function hearts(ink: string) {
  return `
  <g class="fl-hearts">
    ${heart(58, 34, 14, PALETTE.tomato, ink, "fl-z fl-z1")}
    ${heart(38, 14, 18, PALETTE.tomato, ink, "fl-z fl-z2")}
    ${heart(70, 2, 11, PALETTE.blush, ink, "fl-z fl-z3")}
  </g>`;
}

/** Full mascot illustration: the elephant hugging its one true love. */
export function mascotSvg(mode: BrandMode = "light", opts: { title?: boolean } = {}) {
  const ink = inkFor(mode);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 -16 236 214" role="img" aria-label="FoOdLY mascot: an elephant lovingly hugging a giant burger">${
    opts.title ? "<title>FoOdLY mascot</title>" : ""
  }${elephantBack(ink)}${burger(ink)}${elephantFront(ink)}${hearts(ink)}</svg>`;
}

/** Minimal icon: elephant head hugging a burger bun with its trunk. viewBox 0 0 120 120. */
export function iconSvg(mode: BrandMode = "light") {
  const ink = inkFor(mode);
  const s = `stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const trunk = "M58 72 C 68 50, 90 40, 104 50 C 113 57, 111 68, 103 70";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="FoOdLY icon">
  <path d="M28 42 Q2 38 4 66 Q8 88 30 80 Z" fill="${PALETTE.elephant}" ${s}/>
  <path d="M22 96 Q22 54 66 52 Q112 54 112 96 Z" fill="${PALETTE.burnt}" ${s}/>
  <path d="M22 96 q8 -8 15 0 q8 -8 15 0 q8 -8 15 0 q8 -8 15 0 q8 -8 15 0 q8 -8 15 0 l0 6 L22 102 Z" fill="${PALETTE.lettuce}" ${s}/>
  <rect x="20" y="100" width="94" height="12" rx="6" fill="${PALETTE.cocoa}" ${s}/>
  <g fill="${PALETTE.cream}" stroke="${ink}" stroke-width="1.2"><ellipse cx="84" cy="80" rx="3" ry="1.8"/><ellipse cx="96" cy="88" rx="3" ry="1.8"/><ellipse cx="74" cy="90" rx="3" ry="1.8"/></g>
  <circle cx="40" cy="64" r="25" fill="${PALETTE.elephant}" ${s}/>
  <path d="${trunk}" fill="none" stroke="${ink}" stroke-width="15" stroke-linecap="round"/>
  <path d="${trunk}" fill="none" stroke="${PALETTE.elephant}" stroke-width="8" stroke-linecap="round"/>
  <path d="M28 62 q5 -6 10 0 M44 59 q5 -6 10 0" fill="none" ${s}/>
  <path d="M36 74 q5 5 10 0" fill="none" ${s}/>
  <circle cx="28" cy="72" r="4.5" fill="${PALETTE.blush}"/><circle cx="54" cy="68" r="4" fill="${PALETTE.blush}"/>
  ${heart(98, 22, 20, PALETTE.tomato, ink)}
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
