"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search as SearchIcon, X, Clock, TrendingUp } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MovieCard } from "@/components/movies/MovieCard";
import { GENRES } from "@/lib/data/genres";
import type { TitleItem } from "@/types/cineverse";

function SearchClient() {
  const sp = useSearchParams();
  const [query, setQuery] = useState(sp.get("q") || "");
  const [type, setType] = useState("all");
  const [genre, setGenre] = useState("");
  const [language, setLanguage] = useState("");
  const [year, setYear] = useState("");
  const [minRating, setMinRating] = useState("");
  const [sort, setSort] = useState("popularity");
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<TitleItem[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [popular, setPopular] = useState<string[]>([]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (type !== "all") params.set("type", type);
      if (genre) params.set("genre", genre);
      if (language) params.set("language", language);
      if (year) params.set("year", year);
      if (minRating) params.set("minRating", minRating);
      params.set("sort", sort);
      try {
        const res = await fetch(`/api/search?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setItems(data.items ?? []);
          setRecent(data.recentSearches ?? []);
          setPopular(data.popularSearches ?? []);
        }
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, type, genre, language, year, minRating, sort]);

  return (
    <div className="mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-14 pt-28 pb-16">
      <div className="max-w-3xl">
        <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black text-white">Search CineVerse</h1>
        <p className="mt-2 text-sm text-[#B3B3B3]">Typo-tolerant fuzzy search across titles, cast, directors, genres, and languages.</p>

        <div className="mt-6 flex items-center gap-3 rounded-md border border-white/20 bg-[#141414] px-4 py-3 focus-within:border-[#E50914] transition">
          <SearchIcon className="h-5 w-5 text-[#B3B3B3] shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, series, actors, genres (e.g. 'tears', 'mubai', 'anime')..."
            className="w-full bg-transparent text-base text-white placeholder:text-[#808080] focus:outline-none"
            aria-label="Search query"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} className="text-[#808080] hover:text-white" aria-label="Clear search">
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Filters */}
      <div className="mt-5 flex flex-wrap gap-2.5 text-xs">
        <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-sm border border-white/15 bg-[#141414] px-3 py-2 text-white" aria-label="Content type">
          <option value="all">All Types</option>
          <option value="movie">Movies</option>
          <option value="tv">TV Shows</option>
        </select>
        <select value={genre} onChange={(e) => setGenre(e.target.value)} className="rounded-sm border border-white/15 bg-[#141414] px-3 py-2 text-white" aria-label="Genre filter">
          <option value="">All Genres</option>
          {GENRES.map((g) => <option key={g.slug} value={g.name}>{g.name}</option>)}
        </select>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className="rounded-sm border border-white/15 bg-[#141414] px-3 py-2 text-white" aria-label="Language filter">
          <option value="">All Languages</option>
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="ko">Korean</option>
          <option value="ja">Japanese</option>
        </select>
        <select value={year} onChange={(e) => setYear(e.target.value)} className="rounded-sm border border-white/15 bg-[#141414] px-3 py-2 text-white" aria-label="Year filter">
          <option value="">Any Year</option>
          {[2025, 2024, 2023, 2019, 2015, 2012, 2010, 2008, 2006].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select value={minRating} onChange={(e) => setMinRating(e.target.value)} className="rounded-sm border border-white/15 bg-[#141414] px-3 py-2 text-white" aria-label="Minimum rating">
          <option value="">Any Rating</option>
          <option value="8.5">8.5+ Rated</option>
          <option value="8.0">8.0+ Rated</option>
          <option value="7.5">7.5+ Rated</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-sm border border-white/15 bg-[#141414] px-3 py-2 text-white" aria-label="Sort by">
          <option value="popularity">Sort: Relevance / Popularity</option>
          <option value="rating">Sort: Rating</option>
          <option value="newest">Sort: Newest</option>
        </select>
      </div>

      {/* Recent & Popular quick chips */}
      {!query && (recent.length > 0 || popular.length > 0) ? (
        <div className="mt-6 flex flex-wrap gap-6 text-xs">
          {recent.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[#808080]"><Clock className="h-3.5 w-3.5" /> Recent:</span>
              {recent.map((r) => (
                <button key={r} type="button" onClick={() => setQuery(r)} className="rounded-full border border-white/15 bg-[#141414] hover:border-white/40 px-3 py-1 text-[#D4D4D4]">{r}</button>
              ))}
            </div>
          ) : null}
          {popular.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[#808080]"><TrendingUp className="h-3.5 w-3.5 text-[#E50914]" /> Popular:</span>
              {popular.map((p) => (
                <button key={p} type="button" onClick={() => setQuery(p)} className="rounded-full border border-white/15 bg-[#141414] hover:border-[#E50914] px-3 py-1 text-[#D4D4D4]">{p}</button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-video rounded cv-skeleton" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-[#141414] p-12 text-center space-y-3">
            <p className="text-lg font-bold text-white">No results for “{query}”</p>
            <p className="text-sm text-[#B3B3B3]">Try a broader keyword like Sci-Fi, Mumbai, Sintel, Anime, or Documentary.</p>
            <button type="button" onClick={() => { setQuery(""); setType("all"); setGenre(""); setLanguage(""); setYear(""); setMinRating(""); }} className="rounded-sm bg-[#E50914] px-5 py-2 text-xs font-bold text-white">
              Clear Search & Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {items.map((t) => <MovieCard key={t.id} title={t} className="w-full" />)}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="pt-32 px-10 text-sm text-[#B3B3B3]">Loading search…</div>}>
          <SearchClient />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
