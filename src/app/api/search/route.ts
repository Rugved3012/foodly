import { NextResponse, type NextRequest } from "next/server";
import { search } from "@/lib/data";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const city = req.nextUrl.searchParams.get("city") ?? undefined;
  if (q.length > 80) return NextResponse.json({ error: "Query too long" }, { status: 400 });
  try {
    return NextResponse.json({ hits: await search(q, city) });
  } catch (err) {
    console.error("search failed", err);
    return NextResponse.json({ error: "Search is having a nap. Try again." }, { status: 500 });
  }
}
