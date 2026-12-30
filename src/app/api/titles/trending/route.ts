import { NextResponse } from "next/server";
import { getStore } from "@/lib/data/store";
import { isKidsSafeRating } from "@/lib/utils";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const kidsOnly = searchParams.get("kidsOnly") === "true";
  const all = getStore().titles.filter((t) => t.isPublished && (!kidsOnly || isKidsSafeRating(t.ageRating)));
  const trending = all.filter((t) => t.isTrending).sort((a, b) => b.popularityScore - a.popularityScore);
  const top10 = all
    .filter((t) => t.top10Rank !== null && t.top10Rank !== undefined)
    .sort((a, b) => (a.top10Rank ?? 99) - (b.top10Rank ?? 99));
  return NextResponse.json({ trending, top10 });
}
