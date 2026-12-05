"use client";

import { useState } from "react";
import { mascotSvg, iconSvg, type BrandMode } from "@/brand/art";

/** The burger-hugging elephant. Poke it for an extra-tight squeeze and a burst of hearts. */
export function Mascot({ className = "", mode = "light" }: { className?: string; mode?: BrandMode }) {
  const [awake, setAwake] = useState(false);
  return (
    <button
      type="button"
      aria-label="Give the FoOdLY elephant a poke"
      onClick={() => {
        setAwake(true);
        setTimeout(() => setAwake(false), 1400);
      }}
      className={`block cursor-pointer select-none transition-transform hover:-rotate-2 ${awake ? "mascot-awake" : ""} ${className}`}
      dangerouslySetInnerHTML={{ __html: mascotSvg(mode) }}
    />
  );
}

export function MascotIcon({ className = "", mode = "light" }: { className?: string; mode?: BrandMode }) {
  return <span aria-hidden className={`block ${className}`} dangerouslySetInnerHTML={{ __html: iconSvg(mode) }} />;
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`display inline-flex ${className}`} aria-label="FoOdLY">
      <span className="text-ink">F</span>
      <span className="text-tomato">o</span>
      <span className="text-mustard">O</span>
      <span className="text-ink">d</span>
      <span className="text-ink">L</span>
      <span className="text-burnt">Y</span>
    </span>
  );
}
