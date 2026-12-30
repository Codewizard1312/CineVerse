import { NextResponse } from "next/server";
import { getStore } from "@/lib/data/store";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const title = getStore().titles.find((t) => t.id === id || t.slug === id);
  if (!title) return NextResponse.json({ error: "Series not found." }, { status: 404 });
  return NextResponse.json({ titleId: title.id, title: title.title, seasons: title.seasons ?? [] });
}
