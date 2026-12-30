import { NextResponse } from "next/server";
import { getStore } from "@/lib/data/store";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function GET() {
  const store = getStore();
  return NextResponse.json({
    status: "ok",
    service: "CineVerse",
    mode: isSupabaseServerConfigured() ? "supabase" : "demo",
    tmdbConfigured: Boolean(process.env.TMDB_API_KEY),
    catalogueCount: store.titles.filter((t) => t.isPublished).length,
    openLicenseStreams: store.titles.filter((t) => t.availabilityType === "open_license").length,
    timestamp: new Date().toISOString(),
  });
}
