"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { RecommendedTitle, TitleItem } from "@/types/cineverse";
import { MovieCard } from "./MovieCard";

interface ContentRowProps {
  title: string;
  items: (TitleItem | RecommendedTitle)[];
  viewAllHref?: string;
  showTop10?: boolean;
  progressMap?: Record<string, number>;
  priority?: boolean;
}

export function ContentRow({ title, items, viewAllHref, showTop10 = false, progressMap, priority = false }: ContentRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  if (!items || items.length === 0) return null;

  const scroll = (dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
  };

  return (
    <section className="relative py-3 sm:py-4 group/row" aria-label={title}>
      <div className="mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-14 flex items-baseline justify-between mb-2.5">
        <h2 className="font-[family-name:var(--font-manrope)] text-base sm:text-xl font-bold text-white tracking-tight">{title}</h2>
        {viewAllHref ? (
          <Link href={viewAllHref} className="text-xs font-medium text-[#B3B3B3] hover:text-[#E50914] transition whitespace-nowrap">
            Explore all →
          </Link>
        ) : null}
      </div>

      <div className="relative mx-auto max-w-[1600px]">
        <button
          type="button"
          onClick={() => scroll("left")}
          className="hidden sm:flex absolute left-0 top-0 bottom-0 z-40 w-11 items-center justify-center bg-gradient-to-r from-[#080808] via-[#080808]/75 to-transparent text-white/80 hover:text-white opacity-0 group-hover/row:opacity-100 focus:opacity-100 transition"
          aria-label={`Scroll ${title} left`}
        >
          <ChevronLeft className="h-7 w-7" />
        </button>

        <div
          ref={scrollerRef}
          className="flex gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar px-5 sm:px-10 lg:px-14 py-3 scroll-smooth"
        >
          {items.map((item, idx) => {
            const rec = item as Partial<RecommendedTitle>;
            return (
              <MovieCard
                key={`${title}-${item.id}`}
                title={item}
                top10Rank={showTop10 ? idx + 1 : undefined}
                progressPct={progressMap?.[item.id]}
                matchScore={rec.matchScore}
                reason={rec.reason}
                priority={priority && idx < 4}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scroll("right")}
          className="hidden sm:flex absolute right-0 top-0 bottom-0 z-40 w-11 items-center justify-center bg-gradient-to-l from-[#080808] via-[#080808]/75 to-transparent text-white/80 hover:text-white opacity-0 group-hover/row:opacity-100 focus:opacity-100 transition"
          aria-label={`Scroll ${title} right`}
        >
          <ChevronRight className="h-7 w-7" />
        </button>
      </div>
    </section>
  );
}
