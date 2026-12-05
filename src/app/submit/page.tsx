import type { Metadata } from "next";
import { db } from "@/lib/data";
import { SubmitForm } from "@/components/SubmitForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Recommend a place" };

export default async function SubmitPage({ searchParams }: PageProps<"/submit">) {
  const sp = await searchParams;
  const d = await db();
  const str = (v: unknown) => (typeof v === "string" ? v : undefined);
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <p className="eyebrow">Community recommendations</p>
        <h1 className="display text-6xl">Put a spot on the <span className="text-tomato">map</span>.</h1>
        <p className="mt-2 text-ink-soft">
          Tell us the one place that does one dish better than anyone. Every submission is reviewed by a human before it
          counts towards a ranking, and only as one community voice among many.
        </p>
      </div>
      <SubmitForm
        cities={d.cities.map((c) => ({ id: c.id, name: c.name }))}
        dishes={d.dishes.map((x) => ({ id: x.id, name: x.name, glyph: x.glyph }))}
        initial={{ cityId: str(sp.city) ?? "pune", dishId: str(sp.dish) ?? "", placeName: str(sp.place) ?? "" }}
      />
    </div>
  );
}
