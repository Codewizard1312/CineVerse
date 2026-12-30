import { NextResponse } from "next/server";
import { getStore } from "@/lib/data/store";
import { getSimilarTitles } from "@/lib/recommendations/engine";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const store = getStore();
  const title = store.titles.find((t) => t.id === id || t.slug === id);
  if (!title) {
    return NextResponse.json({ error: "Title not found." }, { status: 404 });
  }
  const similar = getSimilarTitles(store.titles, title.id, 8);
  return NextResponse.json({ title, similar });
}
