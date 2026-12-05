// Writes the brand kit to public/brand. Run: node scripts/export-brand.ts
import { writeFileSync, mkdirSync } from "node:fs";
import { mascotSvg, iconSvg, appIconSvg, wordmarkSvg, lockupSvg } from "../src/brand/art.ts";

const out = "public/brand";
mkdirSync(out, { recursive: true });
for (const mode of ["light", "dark"] as const) {
  writeFileSync(`${out}/foodly-logo-${mode}.svg`, lockupSvg(mode));
  writeFileSync(`${out}/foodly-mascot-${mode}.svg`, mascotSvg(mode, { title: true }));
  writeFileSync(`${out}/foodly-icon-${mode}.svg`, iconSvg(mode));
  writeFileSync(`${out}/foodly-app-icon-${mode}.svg`, appIconSvg(mode));
  writeFileSync(`${out}/foodly-wordmark-${mode}.svg`, wordmarkSvg(mode));
}
writeFileSync("src/app/icon.svg", appIconSvg("light"));
console.log("Brand kit written to", out);
