import type { Restaurant } from "./types";

/** Google Maps link: the verified place URL if we have one, else verified coords, else a name search. */
export function googleMapsUrl(r: Pick<Restaurant, "googleMapsUrl" | "coordinates" | "mapsQuery">) {
  if (r.googleMapsUrl) return r.googleMapsUrl;
  if (r.coordinates?.verified) {
    return `https://www.google.com/maps/search/?api=1&query=${r.coordinates.lat},${r.coordinates.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.mapsQuery)}`;
}

export function directionsUrl(r: Pick<Restaurant, "coordinates" | "mapsQuery">) {
  const dest = r.coordinates?.verified ? `${r.coordinates.lat},${r.coordinates.lng}` : r.mapsQuery;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}

/** Link for the device's default maps app. Call on the client. */
export function deviceMapsUrl(r: Pick<Restaurant, "coordinates" | "mapsQuery">, ua: string) {
  const q = encodeURIComponent(r.mapsQuery);
  const ll = r.coordinates?.verified ? `${r.coordinates.lat},${r.coordinates.lng}` : null;
  if (/iPhone|iPad|iPod|Macintosh/.test(ua)) {
    return ll ? `https://maps.apple.com/?ll=${ll}&q=${q}` : `https://maps.apple.com/?q=${q}`;
  }
  if (/Android/.test(ua)) return `geo:${ll ?? "0,0"}?q=${ll ? `${ll}(${q})` : q}`;
  return googleMapsUrl({ mapsQuery: r.mapsQuery, coordinates: r.coordinates });
}

/** Keyless embed used by the explorer (search-based, no API key needed). */
export function embedUrl(r: Pick<Restaurant, "coordinates" | "mapsQuery">) {
  const q = r.coordinates?.verified ? `${r.coordinates.lat},${r.coordinates.lng}` : r.mapsQuery;
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
}

export function formatINR(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}
