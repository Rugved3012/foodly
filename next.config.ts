import type { NextConfig } from "next";

// FoOdLY reads its data through a repository (JSON in dev, Postgres/Supabase in prod)
// and the admin dashboard edits it live, so pages render per request rather than
// through Cache Components.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Restaurant photos come from many origins (restaurant sites, official socials,
    // licensed uploads). They are rendered with <img> + attribution, not next/image.
    unoptimized: true,
  },
};

export default nextConfig;
