import type { Embed } from "./types";

/** Official embed URL for a public post, or null if the URL isn't one we can embed. */
export function embedSrc(e: Pick<Embed, "kind" | "url">): string | null {
  if (e.kind === "instagram") {
    const m = e.url.match(/instagram\.com\/(p|reel)\/([\w-]+)/);
    return m ? `https://www.instagram.com/${m[1]}/${m[2]}/embed/captioned/` : null;
  }
  const m = e.url.match(/(?:v=|shorts\/|youtu\.be\/)([\w-]{6,})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}
