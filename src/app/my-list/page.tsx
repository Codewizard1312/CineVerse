"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MovieCard } from "@/components/movies/MovieCard";
import type { TitleItem } from "@/types/cineverse";
import { useCineVerseStore } from "@/store/useCineVerseStore";

export default function MyListPage() {
  const watchlistIds = useCineVerseStore((s) => s.watchlistIds);
  const [items, setItems] = useState<TitleItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/watchlist")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.items) setItems(d.items); })
      .finally(() => setLoading(false));
  }, [watchlistIds.length]);

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-[1600px] w-full px-5 sm:px-10 lg:px-14 pt-28 pb-16">
        <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black text-white">My List</h1>
        <p className="mt-2 text-sm text-[#B3B3B3] mb-8">Profile-scoped watchlist synced across sessions.</p>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-video rounded cv-skeleton" />)}</div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-[#141414] p-12 text-center space-y-4">
            <p className="text-lg font-bold text-white">Your watchlist is empty.</p>
            <p className="text-sm text-[#B3B3B3]">Click the + button on any movie or series to save it for later.</p>
            <Link href="/movies" className="inline-block rounded-sm bg-[#E50914] px-6 py-2.5 text-sm font-bold text-white">Browse Movies</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {items.map((t) => <MovieCard key={t.id} title={t} className="w-full" />)}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
