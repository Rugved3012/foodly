import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getRepo } from "@/lib/repo";

const Submission = z
  .object({
    cityId: z.string().min(1).max(40),
    dishId: z.string().min(1).max(60),
    placeName: z.string().trim().min(2).max(120),
    area: z.string().trim().max(80).optional(),
    mapsUrl: z.string().url().max(500).optional().or(z.literal("")),
    experience: z.string().trim().min(20, "Tell us a bit more (20+ characters)").max(2000),
    photoUrl: z.string().url().max(500).optional().or(z.literal("")),
    photoOwnership: z.enum(["mine", "permission"]).optional(),
    submittedBy: z.string().trim().max(60).optional(),
    website: z.string().max(0).optional(), // honeypot
  })
  .refine((s) => !s.photoUrl || s.photoOwnership, { message: "Confirm you own the photo or have permission", path: ["photoOwnership"] });

// Simple per-instance throttle; put a real rate limiter (e.g. firewall rule) in front in production.
const recent = new Map<string, number[]>();

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (hits.length >= 5) return NextResponse.json({ error: "Easy there! Try again in a few minutes." }, { status: 429 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = Submission.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid submission" }, { status: 400 });
  }
  const repo = getRepo();
  const d = await repo.snapshot();
  const s = parsed.data;
  if (!d.cities.some((c) => c.id === s.cityId) || !d.dishes.some((x) => x.id === s.dishId)) {
    return NextResponse.json({ error: "Unknown city or dish" }, { status: 400 });
  }
  try {
    await repo.addSubmission({
      id: crypto.randomUUID(),
      cityId: s.cityId,
      dishId: s.dishId,
      placeName: s.placeName,
      area: s.area || undefined,
      mapsUrl: s.mapsUrl || undefined,
      experience: s.experience,
      photoUrl: s.photoUrl || undefined,
      photoOwnership: s.photoUrl ? s.photoOwnership : undefined,
      submittedBy: s.submittedBy || undefined,
      status: "pending",
      submittedOn: new Date().toISOString(),
    });
  } catch (err) {
    console.error("submission save failed", err);
    return NextResponse.json({ error: "Couldn't save right now. Please try again." }, { status: 500 });
  }
  recent.set(ip, [...hits, now]);
  return NextResponse.json({ ok: true }, { status: 201 });
}
