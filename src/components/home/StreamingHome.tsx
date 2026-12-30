"use client";

import { useMemo } from "react";
import type { RecommendedTitle, TitleItem } from "@/types/cineverse";
import { HeroBanner } from "./HeroBanner";
import { ContentRow } from "@/components/movies/ContentRow";
import { useCineVerseStore } from "@/store/useCineVerseStore";

interface StreamingHomeProps {
  titles: TitleItem[];
  recommended: RecommendedTitle[];
  kidsOnly?: boolean;
}

export function StreamingHome({ titles, recommended, kidsOnly = false }: StreamingHomeProps) {
  const progress = useCineVerseStore((s) => s.progress);
  const progressMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of progress) {
      map[p.titleId] = Math.max(map[p.titleId] ?? 0, p.progressPct);
    }
    return map;
  }, [progress]);

  const featured = useMemo(() => {
    const picks = titles.filter((t) => t.isFeatured);
    return picks.length > 0 ? picks : titles.slice(0, 4);
  }, [titles]);

  const continueItems = useMemo(() => {
    return titles.filter((t) => (progressMap[t.id] ?? 0) > 0 && (progressMap[t.id] ?? 0) < 95);
  }, [titles, progressMap]);

  const rows = useMemo(() => {
    const byGenre = (g: string) => titles.filter((t) => t.genres.includes(g));
    const byRegion = (r: string) => titles.filter((t) => t.regionCategory === r);
    const trending = titles.filter((t) => t.isTrending).sort((a, b) => b.popularityScore - a.popularityScore);
    const top10 = titles
      .filter((t) => t.top10Rank !== null && t.top10Rank !== undefined)
      .sort((a, b) => (a.top10Rank ?? 99) - (b.top10Rank ?? 99));
    const openCinema = titles.filter((t) => t.availabilityType === "open_license");
    const popular = [...titles].sort((a, b) => b.popularityScore - a.popularityScore).slice(0, 12);
    const recent = titles.filter((t) => t.isRecentlyAdded).concat(titles.filter((t) => !t.isRecentlyAdded)).slice(0, 10);
    const acclaimed = titles.filter((t) => t.isCriticallyAcclaimed || t.ratingScore >= 8.2).sort((a, b) => b.ratingScore - a.ratingScore);

    return [
      { key: "open", title: "Open Cinema — Full Stream Now", items: openCinema, href: "/movies?availability=open_license" },
      { key: "trending", title: "Trending Now", items: trending, href: "/trending" },
      { key: "popular", title: "Popular on CineVerse", items: popular, href: "/new-popular" },
      { key: "top10", title: "Top 10 in India", items: top10, showTop10: true, href: "/trending" },
      { key: "recommended", title: "Recommended for You", items: recommended, href: "/recommendations" },
      { key: "because", title: "Because You Watched Tears of Steel", items: recommended.slice(0, 8), href: "/recommendations" },
      { key: "action", title: "Action and Adventure", items: byGenre("Action & Adventure"), href: "/genres/action-adventure" },
      { key: "docs", title: "Documentaries", items: byGenre("Documentaries"), href: "/genres/documentary" },
      { key: "comedies", title: "Comedies", items: byGenre("Comedies"), href: "/genres/comedy" },
      { key: "thriller", title: "Thriller and Mystery", items: byGenre("Thriller & Mystery"), href: "/genres/thriller-mystery" },
      { key: "scifi", title: "Science Fiction", items: byGenre("Science Fiction"), href: "/genres/sci-fi" },
      { key: "bollywood", title: "Bollywood", items: byRegion("Bollywood"), href: "/genres/bollywood" },
      { key: "hollywood", title: "Hollywood", items: byRegion("Hollywood"), href: "/movies" },
      { key: "kdrama", title: "Korean Drama", items: byRegion("Korean Drama"), href: "/genres/k-drama" },
      { key: "anime", title: "Anime", items: byGenre("Anime"), href: "/genres/anime" },
      { key: "kids", title: "Children's Entertainment", items: byGenre("Kids & Family"), href: "/kids" },
      { key: "recent", title: "Recently Added", items: recent, href: "/new-popular" },
      { key: "acclaimed", title: "Critically Acclaimed", items: acclaimed, href: "/movies?sort=rating" },
    ];
  }, [titles, recommended]);

  return (
    <div className="bg-[#080808]">
      <HeroBanner featured={featured} />
      <div className="relative z-20 -mt-2 sm:-mt-8 pb-8 space-y-1 sm:space-y-2">
        {kidsOnly ? (
          <div className="mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-14 pb-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-1.5 text-xs font-semibold text-emerald-300">
              Kids Safe Mode Active — Only G, PG, TV-G & TV-Y rated titles shown
            </div>
          </div>
        ) : null}

        {continueItems.length > 0 ? (
          <ContentRow
            title="Continue Watching"
            items={continueItems}
            progressMap={progressMap}
            viewAllHref="/continue-watching"
            priority
          />
        ) : null}

        {rows.map((row, idx) =>
          row.items.length > 0 ? (
            <ContentRow
              key={row.key}
              title={row.title}
              items={row.items}
              viewAllHref={row.href}
              showTop10={row.showTop10}
              priority={idx === 0}
            />
          ) : null
        )}
      </div>
    </div>
  );
}
