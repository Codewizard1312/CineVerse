"use client";

import { useMemo, useState } from "react";
import type { TitleItem } from "@/types/cineverse";
import { MovieCard } from "./MovieCard";
import { GENRES } from "@/lib/data/genres";

interface CatalogueBrowserProps {
  heading: string;
  subtitle: string;
  titles: TitleItem[];
  defaultAvailability?: "all" | "open_license" | "trailer_only";
}

export function CatalogueBrowser({ heading, subtitle, titles, defaultAvailability = "all" }: CatalogueBrowserProps) {
  const [genre, setGenre] = useState("all");
  const [language, setLanguage] = useState("all");
  const [availability, setAvailability] = useState(defaultAvailability);
  const [sort, setSort] = useState<"popularity" | "rating" | "newest" | "title">("popularity");

  const languages = useMemo(() => Array.from(new Set(titles.map((t) => t.languageLabel))).sort(), [titles]);

  const filtered = useMemo(() => {
    let list = [...titles];
    if (genre !== "all") list = list.filter((t) => t.genres.includes(genre));
    if (language !== "all") list = list.filter((t) => t.languageLabel === language);
    if (availability !== "all") {
      list = list.filter((t) =>
        availability === "open_license" ? t.availabilityType !== "trailer_only" : t.availabilityType === "trailer_only"
      );
    }
    if (sort === "rating") list.sort((a, b) => b.ratingScore - a.ratingScore);
    else if (sort === "newest") list.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
    else if (sort === "title") list.sort((a, b) => a.title.localeCompare(b.title));
    else list.sort((a, b) => b.popularityScore - a.popularityScore);
    return list;
  }, [titles, genre, language, availability, sort]);

  return (
    <div className="mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-14 pt-28 pb-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 border-b border-white/10 pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black tracking-tight text-white">{heading}</h1>
          <p className="mt-2 text-sm text-[#B3B3B3] max-w-2xl">{subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2.5 text-xs">
          <select value={genre} onChange={(e) => setGenre(e.target.value)} aria-label="Filter by genre" className="rounded-sm border border-white/15 bg-[#141414] px-3 py-2 text-white">
            <option value="all">All Genres</option>
            {GENRES.map((g) => <option key={g.slug} value={g.name}>{g.name}</option>)}
          </select>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Filter by language" className="rounded-sm border border-white/15 bg-[#141414] px-3 py-2 text-white">
            <option value="all">All Languages</option>
            {languages.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <select value={availability} onChange={(e) => setAvailability(e.target.value as typeof availability)} aria-label="Filter by playback availability" className="rounded-sm border border-white/15 bg-[#141414] px-3 py-2 text-white">
            <option value="all">All Availability</option>
            <option value="open_license">Full Stream Available</option>
            <option value="trailer_only">Trailer / Preview Only</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort results" className="rounded-sm border border-white/15 bg-[#141414] px-3 py-2 text-white">
            <option value="popularity">Sort: Popularity</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="newest">Sort: Newest</option>
            <option value="title">Sort: A–Z</option>
          </select>
        </div>
      </div>

      <p className="mb-5 text-xs text-[#808080]">{filtered.length} title{filtered.length === 1 ? "" : "s"} found</p>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-white/10 bg-[#141414] p-12 text-center">
          <p className="text-base font-semibold text-white">No titles match these filters.</p>
          <button type="button" onClick={() => { setGenre("all"); setLanguage("all"); setAvailability("all"); }} className="mt-4 rounded-sm bg-[#E50914] px-5 py-2 text-xs font-bold text-white">
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((t) => (
            <MovieCard key={t.id} title={t} className="w-full" />
          ))}
        </div>
      )}
    </div>
  );
}
