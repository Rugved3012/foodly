import "server-only";
import { db } from "./data";

/** Resolve ?city= to a known city (default Pune). */
export async function resolveCity(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const sp = await searchParams;
  const raw = typeof sp.city === "string" ? sp.city : "pune";
  const d = await db();
  return d.cities.find((c) => c.id === raw) ?? d.cities.find((c) => c.id === "pune")!;
}
