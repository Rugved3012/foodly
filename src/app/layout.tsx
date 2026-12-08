import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans, Space_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { VisitCounter } from "@/components/VisitCounter";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], weight: ["500", "700", "800"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const spaceMono = Space_Mono({ variable: "--font-space-mono", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: { default: "FoOdLY: Discover the real taste of every city", template: "%s · FoOdLY" },
  authors: [{ name: "Rugved Korhale" }, { name: "Nikita Kaner" }],
  description:
    "City-by-city, dish-by-dish rankings of the places locals actually recommend: street stalls, hidden gems and local legends.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF4E0" },
    { media: "(prefers-color-scheme: dark)", color: "#1C120C" },
  ],
};

// Applied before paint so the theme never flashes.
const themeScript = `try{var t=localStorage.getItem("foodly:theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${dmSans.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <VisitCounter />
        <Nav />
        <main className="flex-1 pb-28 md:pb-12">{children}</main>
        <footer className="border-t-[3px] border-line bg-surface-2 px-4 py-8 pb-28 text-sm md:pb-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2">
            <span className="display text-lg">FoOdLY: because every city has a flavour worth discovering.</span>
            <Link href="/how-we-rank" className="font-bold underline decoration-2 underline-offset-4">
              How we rank
            </Link>
            <Link href="/brand" className="font-bold underline decoration-2 underline-offset-4">
              Brand kit
            </Link>
            <Link href="/submit" className="font-bold underline decoration-2 underline-offset-4">
              Recommend a place
            </Link>
            <span className="text-ink-soft">
              Rankings never use Google ratings as an input. Estimates are labelled as estimates.
            </span>
            <span className="w-full text-ink-soft">
              Built by{" "}
              <a href="https://www.linkedin.com/in/rugved-korhale-302168353/" target="_blank" rel="noopener noreferrer" className="font-bold underline">
                Rugved Korhale
              </a>{" "}
              &amp;{" "}
              <a href="https://www.linkedin.com/in/nikita-kaner-5535a22a2/" target="_blank" rel="noopener noreferrer" className="font-bold underline">
                Nikita Kaner
              </a>{" "}
              · © 2026 · MIT licence ·{" "}
              <a href="https://rugved-nikita.vercel.app" target="_blank" rel="noopener noreferrer" className="font-bold underline">
                More of our projects
              </a>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
