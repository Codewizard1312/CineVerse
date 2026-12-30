import { NextResponse } from "next/server";
import { getStore } from "@/lib/data/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      source: "demo_catalogue",
      tmdbConfigured: false,
      attribution: "This product uses TMDB-compatible metadata schemas. Configure TMDB_API_KEY server-side for live TMDB responses.",
      results: getStore().titles.slice(0, 12).map((t) => ({
        id: t.id, title: t.title, releaseYear: t.releaseYear, ratingScore: t.ratingScore, posterUrl: t.posterUrl,
      })),
    });
  }

  try {
    const endpoint = q
      ? `https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(q)}&language=en-US`
      : "https://api.themoviedb.org/3/trending/all/week?language=en-US";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${apiKey}`, accept: "application/json" },
      signal: controller.signal,
      next: { revalidate: 1800 },
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`TMDB HTTP ${res.status}`);
    const data = await res.json();
    return NextResponse.json({
      source: "tmdb_live",
      tmdbConfigured: true,
      attribution: "This product uses the TMDB API but is not endorsed or certified by TMDB.",
      results: data.results ?? [],
    });
  } catch {
    return NextResponse.json({
      source: "demo_fallback",
      tmdbConfigured: true,
      error: "Live TMDB request timed out or failed; falling back to local catalogue.",
      results: getStore().titles.slice(0, 12),
    });
  }
}
