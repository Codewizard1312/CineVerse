import { NextResponse } from "next/server";
import { GENRES } from "@/lib/data/genres";
import { getStore } from "@/lib/data/store";

export async function GET() {
  const titles = getStore().titles.filter((t) => t.isPublished);
  const genres = GENRES.map((g) => ({
    ...g,
    count: titles.filter((t) => t.genres.includes(g.name)).length,
  }));
  return NextResponse.json({ genres });
}
