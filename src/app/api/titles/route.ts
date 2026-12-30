import { NextResponse } from "next/server";
import { queryTitles } from "@/lib/data/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const typeParam = searchParams.get("type");
  const sortParam = searchParams.get("sort");
  const yearNum = Number(searchParams.get("year") || "");
  const ratingNum = Number(searchParams.get("minRating") || "");

  const result = queryTitles({
    q: searchParams.get("q") || undefined,
    type: typeParam === "movie" || typeParam === "tv" ? typeParam : "all",
    genre: searchParams.get("genre") || undefined,
    language: searchParams.get("language") || undefined,
    region: searchParams.get("region") || undefined,
    year: Number.isFinite(yearNum) && yearNum > 1888 ? yearNum : undefined,
    minRating: Number.isFinite(ratingNum) && ratingNum > 0 ? ratingNum : undefined,
    kidsOnly: searchParams.get("kidsOnly") === "true",
    sort:
      sortParam === "rating" || sortParam === "newest" || sortParam === "title"
        ? sortParam
        : "popularity",
    limit: Number(searchParams.get("limit") || 50),
    offset: Number(searchParams.get("offset") || 0),
  });

  return NextResponse.json(result, {
    headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
  });
}
