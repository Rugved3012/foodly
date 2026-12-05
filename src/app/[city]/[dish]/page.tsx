import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRanking } from "@/lib/data";
import { BOARD_SIZE } from "@/config/ranking";
import { RankBoard } from "@/components/RankBoard";
import { DishThumb } from "@/components/DishCards";
import { BucketDishButton } from "@/components/BucketDishButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[city]/[dish]">): Promise<Metadata> {
  const { city, dish } = await getRanking((await params).city, (await params).dish);
  return { title: city && dish ? `Best ${dish.name} in ${city.name}` : "Not found" };
}

export default async function DishPage({ params }: PageProps<"/[city]/[dish]">) {
  const p = await params;
  const { city, dish, ranked, contenders } = await getRanking(p.city, p.dish);
  if (!city || !dish) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <nav className="text-sm font-semibold text-ink-soft" aria-label="Breadcrumb">
        <Link href={`/${city.id}`} className="underline">{city.name}</Link> / {dish.name}
      </nav>
      <header className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <DishThumb glyph={dish.glyph} accent={dish.accent} size="lg" />
        <div className="flex-1">
          <p className="eyebrow">The {city.name} board</p>
          <h1 className="display text-5xl md:text-7xl">
            Best <span className="text-tomato">{dish.name}</span> in {city.name}
          </h1>
          <p className="mt-2 max-w-2xl text-ink-soft">{dish.description}</p>
        </div>
        <BucketDishButton dishId={dish.id} cityId={city.id} />
      </header>

      {ranked.length ? (
        <>
          <RankBoard ranked={ranked} dish={dish} cityId={city.id} />
          <p className="text-center text-sm text-ink-soft">
            {ranked.length < BOARD_SIZE
              ? `Only ${ranked.length} place${ranked.length === 1 ? "" : "s"} with evidence so far. The board holds up to ${BOARD_SIZE}.`
              : contenders
                ? `Top ${BOARD_SIZE} only. ${contenders} more contender${contenders === 1 ? " is" : "s are"} still collecting evidence.`
                : `Top ${BOARD_SIZE}.`}{" "}
            <Link href={`/submit?city=${city.id}&dish=${dish.id}`} className="font-bold underline">
              Know a better one?
            </Link>
          </p>
        </>
      ) : (
        <div className="sticker grid place-items-center gap-3 p-10 text-center">
          <span className="text-6xl">🐘💤</span>
          <h2 className="display text-3xl">No {dish.name.toLowerCase()} spots ranked in {city.name} yet</h2>
          <p className="max-w-lg text-ink-soft">
            We only list places we can back with evidence, and our scouts haven&apos;t finished this board. Know the spot
            everyone should try? Tell us and help build it.
          </p>
          <Link href={`/submit?city=${city.id}&dish=${dish.id}`} className="btn btn-primary">
            + Recommend a {dish.name} spot
          </Link>
        </div>
      )}
    </div>
  );
}
