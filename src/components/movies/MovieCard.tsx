"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Info, Play, Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import type { TitleItem } from "@/types/cineverse";
import { cn, formatRuntime } from "@/lib/utils";
import { useCineVerseStore } from "@/store/useCineVerseStore";

interface MovieCardProps {
  title: TitleItem;
  progressPct?: number;
  matchScore?: number;
  reason?: string;
  top10Rank?: number;
  priority?: boolean;
  className?: string;
}

export function MovieCard({ title, progressPct, matchScore, reason, top10Rank, priority = false, className }: MovieCardProps) {
  const watchlistIds = useCineVerseStore((s) => s.watchlistIds);
  const toggleWatchlistLocal = useCineVerseStore((s) => s.toggleWatchlistLocal);
  const ratings = useCineVerseStore((s) => s.ratings);
  const upsertRatingLocal = useCineVerseStore((s) => s.upsertRatingLocal);
  const openDetailModal = useCineVerseStore((s) => s.openDetailModal);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  const inList = watchlistIds.includes(title.id);
  const myReaction = ratings[title.id]?.reaction ?? null;

  const handleWatchlist = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const added = toggleWatchlistLocal(title.id);
    const res = await fetch(added ? "/api/watchlist" : `/api/watchlist?titleId=${encodeURIComponent(title.id)}`, {
      method: added ? "POST" : "DELETE",
      headers: added ? { "Content-Type": "application/json" } : undefined,
      body: added ? JSON.stringify({ titleId: title.id }) : undefined,
    });
    if (res.ok) pushToast(added ? `Added "${title.title}" to My List` : `Removed "${title.title}"`, "success");
    else { toggleWatchlistLocal(title.id); pushToast("Failed to update My List", "error"); }
  };

  const handleReaction = async (e: React.MouseEvent, reaction: "like" | "dislike") => {
    e.preventDefault(); e.stopPropagation();
    const nextReaction = myReaction === reaction ? null : reaction;
    upsertRatingLocal({ profileId: "local", titleId: title.id, reaction: nextReaction, starRating: ratings[title.id]?.starRating ?? null, updatedAt: new Date().toISOString() });
    await fetch("/api/ratings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ titleId: title.id, reaction: nextReaction }) });
    pushToast(nextReaction === "like" ? `Liked "${title.title}"` : nextReaction === "dislike" ? "Hidden from future recommendations" : "Rating cleared", "info");
  };

  return (
    <div className={cn("group relative shrink-0 select-none transition-transform duration-300 hover:z-30", top10Rank ? "flex items-end w-[260px] sm:w-[300px]" : "w-[220px] sm:w-[258px] lg:w-[280px]", className)}>
      {top10Rank ? (
        <span className="top10-numeral text-[108px] sm:text-[124px] -mr-5 z-0 pointer-events-none shrink-0" aria-hidden="true">{top10Rank}</span>
      ) : null}
      <div
        role="button"
        tabIndex={0}
        onClick={() => openDetailModal(title)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDetailModal(title); } }}
        className="relative z-10 w-full aspect-video overflow-hidden rounded-[3px] bg-[#141414] border border-white/10 cursor-pointer transition-all duration-300 md:group-hover:scale-[1.08] md:group-hover:border-white/30 md:group-hover:shadow-[0_14px_40px_rgba(0,0,0,0.85)]"
        aria-label={`${title.title} (${title.releaseYear}) — ${title.ageRating}. Click for details.`}
      >
        <Image src={title.backdropUrl} alt={title.title} fill priority={priority} sizes="(max-width: 640px) 220px, (max-width: 1024px) 260px, 280px" className="object-cover transition-transform duration-500 md:group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <span className={cn("absolute top-2 right-2 rounded-sm px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider backdrop-blur-sm", title.availabilityType === "open_license" ? "bg-emerald-600/85 text-white" : title.availabilityType === "full_stream" ? "bg-sky-600/85 text-white" : "bg-black/70 text-amber-300 border border-amber-400/30")}>
          {title.availabilityType === "open_license" ? "Full Film" : title.availabilityType === "full_stream" ? "Stream" : "Trailer"}
        </span>
        {matchScore !== undefined ? (
          <span className="absolute top-2 left-2 rounded-sm bg-black/75 border border-emerald-400/40 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">{matchScore}% Match</span>
        ) : null}
        <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 flex flex-col justify-end">
          <p className="text-xs sm:text-[13px] font-bold text-white leading-tight truncate drop-shadow">{title.title}</p>
          <div className="mt-1 flex items-center gap-1.5 text-[10px] text-[#CFCFCF]">
            <span className="text-emerald-400 font-semibold">★ {title.ratingScore.toFixed(1)}</span>
            <span>{title.releaseYear}</span>
            <span className="border border-white/25 px-1 rounded-[2px] text-[9px]">{title.ageRating}</span>
            <span className="truncate">{title.contentType === "tv" ? "Series" : formatRuntime(title.runtimeMinutes)}</span>
          </div>
          {reason ? <p className="mt-1 text-[10px] text-white/75 truncate hidden md:block">{reason}</p> : null}
          <div className="mt-2 hidden md:flex items-center gap-1.5 opacity-0 max-h-0 overflow-hidden group-hover:opacity-100 group-hover:max-h-10 transition-all duration-200">
            <Link href={`/watch/${title.id}`} onClick={(e) => e.stopPropagation()} className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E50914] text-white hover:bg-[#B20710]" aria-label={`Play ${title.title}`}><Play className="h-3.5 w-3.5 fill-current ml-0.5" /></Link>
            <button type="button" onClick={handleWatchlist} className="flex h-7 w-7 items-center justify-center rounded-full border border-white/40 bg-black/50 text-white hover:border-white" aria-label={inList ? "Remove from My List" : "Add to My List"}>{inList ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Plus className="h-3.5 w-3.5" />}</button>
            <button type="button" onClick={(e) => handleReaction(e, "like")} className={cn("flex h-7 w-7 items-center justify-center rounded-full border bg-black/50", myReaction === "like" ? "border-emerald-400 text-emerald-400" : "border-white/40 text-white hover:border-white")} aria-label="Like"><ThumbsUp className="h-3 w-3" /></button>
            <button type="button" onClick={(e) => handleReaction(e, "dislike")} className={cn("flex h-7 w-7 items-center justify-center rounded-full border bg-black/50", myReaction === "dislike" ? "border-red-400 text-red-400" : "border-white/40 text-white hover:border-white")} aria-label="Dislike"><ThumbsDown className="h-3 w-3" /></button>
            <button type="button" onClick={(e) => { e.stopPropagation(); openDetailModal(title); }} className="ml-auto flex h-7 w-7 items-center justify-center rounded-full border border-white/40 bg-black/50 text-white hover:border-white" aria-label="More info"><Info className="h-3.5 w-3.5" /></button>
          </div>
        </div>
        {progressPct !== undefined && progressPct > 0 ? (
          <div className="absolute bottom-0 inset-x-0 h-[3px] bg-white/25"><div className="h-full bg-[#E50914]" style={{ width: `${Math.min(100, progressPct)}%` }} /></div>
        ) : null}
      </div>
    </div>
  );
}
