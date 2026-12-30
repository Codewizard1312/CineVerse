"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ExternalLink, Play, Plus, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { useCineVerseStore } from "@/store/useCineVerseStore";
import { cn, formatRuntime } from "@/lib/utils";
import type { RecommendedTitle } from "@/types/cineverse";

export function TitleDetailModal() {
  const title = useCineVerseStore((s) => s.selectedModalTitle);
  const close = () => useCineVerseStore.getState().openDetailModal(null);
  const watchlistIds = useCineVerseStore((s) => s.watchlistIds);
  const toggleWatchlistLocal = useCineVerseStore((s) => s.toggleWatchlistLocal);
  const ratings = useCineVerseStore((s) => s.ratings);
  const upsertRatingLocal = useCineVerseStore((s) => s.upsertRatingLocal);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  const [similar, setSimilar] = useState<RecommendedTitle[]>([]);

  useEffect(() => {
    if (!title) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    fetch(`/api/titles/${encodeURIComponent(title.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.similar) setSimilar(d.similar.slice(0, 4)); })
      .catch(() => {});
    return () => window.removeEventListener("keydown", onKey);
  }, [title]);

  if (!title) return null;
  const inList = watchlistIds.includes(title.id);
  const myReaction = ratings[title.id]?.reaction ?? null;

  const handleToggleList = async () => {
    const added = toggleWatchlistLocal(title.id);
    const res = await fetch(added ? "/api/watchlist" : `/api/watchlist?titleId=${encodeURIComponent(title.id)}`, {
      method: added ? "POST" : "DELETE",
      headers: added ? { "Content-Type": "application/json" } : undefined,
      body: added ? JSON.stringify({ titleId: title.id }) : undefined,
    });
    if (res.ok) pushToast(added ? `Added "${title.title}" to My List` : `Removed "${title.title}"`, "success");
    else toggleWatchlistLocal(title.id);
  };

  const handleReaction = async (reaction: "like" | "dislike") => {
    const nextReaction = myReaction === reaction ? null : reaction;
    upsertRatingLocal({ profileId: "local", titleId: title.id, reaction: nextReaction, starRating: ratings[title.id]?.starRating ?? null, updatedAt: new Date().toISOString() });
    await fetch("/api/ratings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ titleId: title.id, reaction: nextReaction }) });
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto" role="dialog" aria-modal="true" aria-label={title.title} onClick={close}>
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-lg border border-white/15 bg-[#141414] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={close} className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black transition" aria-label="Close modal">
          <X className="h-5 w-5" />
        </button>

        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <Image src={title.backdropUrl} alt={title.title} fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/30 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 sm:left-8 sm:right-8">
            <h2 className="font-[family-name:var(--font-manrope)] text-2xl sm:text-4xl font-black text-white">{title.title}</h2>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <Link href={`/watch/${title.id}`} onClick={close} className="inline-flex items-center gap-2 rounded-sm bg-[#E50914] hover:bg-[#B20710] px-6 py-2.5 text-sm font-bold text-white">
                <Play className="h-4 w-4 fill-current" /> {title.availabilityType === "trailer_only" ? "Watch Preview" : "Play"}
              </Link>
              <button type="button" onClick={handleToggleList} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/50 text-white hover:border-white" aria-label={inList ? "Remove from My List" : "Add to My List"}>
                {inList ? <Check className="h-4 w-4 text-emerald-400" /> : <Plus className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => handleReaction("like")} className={cn("flex h-10 w-10 items-center justify-center rounded-full border bg-black/50", myReaction === "like" ? "border-emerald-400 text-emerald-400" : "border-white/40 text-white")} aria-label="Like"><ThumbsUp className="h-4 w-4" /></button>
              <button type="button" onClick={() => handleReaction("dislike")} className={cn("flex h-10 w-10 items-center justify-center rounded-full border bg-black/50", myReaction === "dislike" ? "border-red-400 text-red-400" : "border-white/40 text-white")} aria-label="Dislike"><ThumbsDown className="h-4 w-4" /></button>
              <Link href={title.contentType === "tv" ? `/tv/${title.id}` : `/title/${title.id}`} onClick={close} className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-[#B3B3B3] hover:text-white">
                Full page <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="sm:col-span-2 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#CFCFCF]">
                <span className="text-emerald-400 font-bold">★ {title.ratingScore.toFixed(1)}</span>
                <span>{title.releaseYear}</span>
                <span className="rounded border border-white/30 px-1.5 py-0.5 text-[10px]">{title.ageRating}</span>
                <span>{title.contentType === "tv" ? `${title.seasons?.length ?? 1} Seasons` : formatRuntime(title.runtimeMinutes)}</span>
                <span className="rounded bg-white/10 px-2 py-0.5 text-[10px]">{title.languageLabel}</span>
              </div>
              <p className="text-sm text-[#D4D4D4] leading-relaxed">{title.synopsis}</p>
              <p className="text-[11px] text-[#808080]">{title.licenseAttribution}</p>
            </div>
            <div className="space-y-2 text-xs text-[#B3B3B3]">
              <p><span className="text-[#808080]">Director:</span> <span className="text-white">{title.director}</span></p>
              <p><span className="text-[#808080]">Cast:</span> {title.cast.join(", ")}</p>
              <p><span className="text-[#808080]">Genres:</span> {title.genres.join(", ")}</p>
              <p><span className="text-[#808080]">Country:</span> {title.productionCountry}</p>
            </div>
          </div>

          {similar.length > 0 ? (
            <div>
              <h3 className="text-sm font-bold text-white mb-3">More Like This</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {similar.map((s) => (
                  <Link key={s.id} href={s.contentType === "tv" ? `/tv/${s.id}` : `/title/${s.id}`} onClick={close} className="group block rounded overflow-hidden border border-white/10 bg-[#1C1C1C] hover:border-white/30 transition">
                    <div className="relative aspect-video">
                      <Image src={s.backdropUrl} alt={s.title} fill sizes="200px" className="object-cover group-hover:scale-105 transition" />
                      <span className="absolute top-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-emerald-400">{s.matchScore}%</span>
                    </div>
                    <div className="p-2">
                      <p className="text-xs font-semibold text-white truncate">{s.title}</p>
                      <p className="text-[10px] text-[#808080] truncate">{s.releaseYear} • {s.ageRating}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
