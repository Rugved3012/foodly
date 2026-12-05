"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { subscribeThemeClass, useClientValue } from "@/lib/useClient";
import { MascotIcon, Wordmark } from "./Mascot";
import { foodly, useFoodly } from "@/lib/store";

const CITIES = [
  { id: "pune", name: "Pune" },
  { id: "mumbai", name: "Mumbai" },
  { id: "diveagar", name: "Diveagar" },
];

function ThemeToggle() {
  const dark = useClientValue(() => document.documentElement.classList.contains("dark"), false, subscribeThemeClass);
  return (
    <button
      type="button"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="btn !px-3 !py-1.5"
      onClick={() => {
        const next = !dark;
        document.documentElement.classList.toggle("dark", next);
        localStorage.setItem("foodly:theme", next ? "dark" : "light");
      }}
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}

function CitySwitch() {
  const me = useFoodly();
  const path = usePathname();
  const router = useRouter();
  const fromPath = CITIES.find((c) => path === `/${c.id}` || path.startsWith(`/${c.id}/`))?.id;
  const current = fromPath ?? me.city ?? "pune";
  useEffect(() => {
    if (fromPath && fromPath !== me.city) foodly.setCity(fromPath);
  }, [fromPath, me.city]);
  return (
    <label className="chip cursor-pointer !py-1 !text-sm">
      <span aria-hidden>📍</span>
      <span className="sr-only">City</span>
      <select
        value={current}
        onChange={(e) => {
          foodly.setCity(e.target.value);
          const rest = fromPath ? path.slice(fromPath.length + 1) : "";
          router.push(`/${e.target.value}${rest}`);
        }}
        className="cursor-pointer bg-transparent font-bold outline-none"
      >
        {CITIES.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}

const LINKS = [
  { href: "/explore", label: "Explore", icon: "🗺️" },
  { href: "/roulette", label: "Roulette", icon: "🎡" },
  { href: "/gems", label: "Hidden Gems", icon: "💎" },
  { href: "/me", label: "My FoOdLY", icon: "🐘" },
];

export function Nav() {
  const path = usePathname();
  const me = useFoodly();
  const city = me.city ?? "pune";
  if (path.startsWith("/admin")) return null;
  return (
    <>
      <header className="sticky top-0 z-30 border-b-[3px] border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Link href="/" className="flex items-center gap-2" aria-label="FoOdLY home">
            <MascotIcon className="size-10" />
            <Wordmark className="text-2xl" />
          </Link>
          <CitySwitch />
          <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Main">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href === "/gems" || l.href === "/explore" || l.href === "/roulette" ? `${l.href}?city=${city}` : l.href}
                className={`rounded-full px-3 py-1.5 text-sm font-bold transition hover:bg-mustard/40 ${path.startsWith(l.href) ? "bg-mustard/50" : ""}`}
              >
                {l.icon} {l.label}
              </Link>
            ))}
            <Link href="/submit" className="btn btn-primary !py-1.5 !text-sm">
              + Recommend
            </Link>
          </nav>
          <div className="ml-auto md:ml-0">
            <ThemeToggle />
          </div>
        </div>
      </header>
      {/* Mobile bottom bar */}
      <nav
        aria-label="Main mobile"
        className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-2xl border-[3px] border-line bg-surface p-1 shadow-[4px_4px_0_var(--shadow)] md:hidden"
      >
        {[{ href: `/${city}`, label: "Home", icon: "🍽️" }, ...LINKS].map((l) => (
          <Link
            key={l.href}
            href={["/gems", "/explore", "/roulette"].includes(l.href) ? `${l.href}?city=${city}` : l.href}
            className={`flex flex-col items-center rounded-xl py-1.5 text-[10px] font-bold ${path === l.href || (l.href !== `/${city}` && path.startsWith(l.href)) ? "bg-mustard/50" : ""}`}
          >
            <span className="text-lg leading-none">{l.icon}</span>
            {l.label.replace("My FoOdLY", "Me").replace("Hidden Gems", "Gems")}
          </Link>
        ))}
      </nav>
    </>
  );
}
