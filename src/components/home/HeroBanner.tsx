"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Info, Play, Volume2, VolumeX, Plus, Check } from "lucide-react";
import type { TitleItem } from "@/types/cineverse";
import { formatRuntime, cn } from "@/lib/utils";
import { useCineVerseStore } from "@/store/useCineVerseStore";

export function HeroBanner({ featured }: { featured: TitleItem[] }) {
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  const openDetailModal = useCineVerseStore((s) => s.openDetailModal);
  const watchlistIds = useCineVerseStore((s) => s.watchlistIds);
  const toggleWatchlistLocal = useCineVerseStore((s) => s.toggleWatchlistLocal);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  const active = featured[index] ?? featured[0];

  useEffect(() => {
    if (featured.length <= 1 || showPreview) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % featured.length), 9000);
    return () => clearInterval(timer);
  }, [featured.length, showPreview]);

  if (!active) return null;
  const inList = watchlistIds.includes(active.id);
  const mp4Preview = active.playbackSources.find((s) => s.sourceType === "mp4");

  const handleToggleList = async () => {
    const added = toggleWatchlistLocal(active.id);
    const res = await fetch(
      added ? "/api/watchlist" : `/api/watchlist?titleId=${encodeURIComponent(active.id)}`,
      {
        method: added ? "POST" : "DELETE",
        headers: added ? { "Content-Type": "application/json" } : undefined,
        body: added ? JSON.stringify({ titleId: active.id }) : undefined,
      }
    );
    if (res.ok) pushToast(added ? `Added "${active.title}" to My List` : `Removed "${active.title}"`, "success");
    else { toggleWatchlistLocal(active.id); pushToast("Could not update My List", "error"); }
  };

  return (
    <section className="relative w-full min-h-[76vh] sm:min-h-[84vh] lg:min-h-[88vh] flex items-end overflow-hidden bg-[#080808]" aria-label={`Featured title: ${active.title}`}>
      <div className="absolute inset-0">
        {showPreview && mp4Preview ? (
          <video key={mp4Preview.url} src={mp4Preview.url} autoPlay loop muted={muted} playsInline poster={active.backdropUrl} className="h-full w-full object-cover object-center" />
        ) : (
          <Image key={active.id} src={active.backdropUrl} alt={`${active.title} cinematic backdrop`} fill priority sizes="100vw" className="object-cover object-[70%_25%] transition-all duration-700" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/25 to-[#080808]/45" />
        <div className="absolute inset-0 opacity-25 mix-blend-screen pointer-events-none" style={{ background: "radial-gradient(circle at 78% 36%, rgba(229,9,20,0.45), transparent 55%)" }} />
      </div>

      <div className="relative z-10 w-full mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-14 pb-24 sm:pb-28 pt-28">
        <div className="max-w-2xl">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
            <span className="rounded-sm bg-[#E50914] px-2.5 py-0.5 text-white">{active.contentType === "tv" ? "Series" : "Featured Film"}</span>
            <span className={cn("rounded-sm border px-2 py-0.5", active.availabilityType === "open_license" ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : active.availabilityType === "full_stream" ? "border-sky-400/50 bg-sky-500/15 text-sky-300" : "border-amber-400/50 bg-amber-500/15 text-amber-300")}>
              {active.availabilityType === "open_license" ? "Open License • Full Stream" : active.availabilityType === "full_stream" ? "Demo Full Stream" : "Trailer / Preview Only"}
            </span>
          </div>
          <h1 className="font-[family-name:var(--font-manrope)] text-4xl sm:text-6xl lg:text-[68px] font-black tracking-tight text-white leading-[0.98] drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]">
            {active.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-[#E5E5E5]">
            <span className="text-emerald-400 font-bold">★ {active.ratingScore.toFixed(1)}</span>
            <span>{active.releaseYear}</span>
            <span className="rounded border border-white/30 px-1.5 py-0.5 text-[11px] leading-none">{active.ageRating}</span>
            <span>{active.contentType === "tv" ? `${active.seasons?.length ?? 1} Season${(active.seasons?.length ?? 1) > 1 ? "s" : ""}` : formatRuntime(active.runtimeMinutes)}</span>
            <span className="text-[#B3B3B3]">{active.genres.slice(0, 3).join(" • ")}</span>
          </div>
          <p className="mt-4 max-w-xl text-sm sm:text-base text-[#D4D4D4] leading-relaxed line-clamp-3">{active.synopsis}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href={`/watch/${active.id}`} className="inline-flex items-center gap-2.5 rounded-sm bg-[#E50914] hover:bg-[#B20710] px-7 py-3 text-sm sm:text-base font-bold text-white shadow-[0_8px_30px_rgba(229,9,20,0.38)] transition active:scale-[0.98]">
              <Play className="h-5 w-5 fill-current" />
              {active.availabilityType === "trailer_only" ? "Watch Preview" : "Play"}
            </Link>
            <button type="button" onClick={() => openDetailModal(active)} className="inline-flex items-center gap-2 rounded-sm bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/15 px-6 py-3 text-sm sm:text-base font-semibold text-white transition">
              <Info className="h-5 w-5" /> More Info
            </button>
            <button type="button" onClick={handleToggleList} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-[#141414]/60 text-white hover:border-white hover:bg-white/15 transition" aria-label={inList ? "Remove from My List" : "Add to My List"}>
              {inList ? <Check className="h-5 w-5 text-emerald-400" /> : <Plus className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="hidden sm:flex absolute right-0 bottom-28 z-20 items-center gap-3">
        {mp4Preview ? (
          <button type="button" onClick={() => { if (!showPreview) setShowPreview(true); else setMuted((m) => !m); }} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-[#080808]/60 text-white hover:bg-white/20 transition" aria-label={!showPreview ? "Start trailer preview" : muted ? "Unmute preview" : "Mute preview"}>
            {!showPreview ? <Play className="h-4 w-4 ml-0.5" /> : muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        ) : null}
        <span className="border-l-2 border-white/70 bg-[#141414]/80 px-4 py-1.5 text-xs font-semibold tracking-wider text-white">{active.ageRating}</span>
      </div>

      {featured.length > 1 ? (
        <div className="absolute bottom-12 sm:bottom-16 left-5 sm:left-10 lg:left-14 z-20 flex items-center gap-2" role="tablist" aria-label="Featured titles">
          {featured.map((item, i) => (
            <button key={item.id} type="button" role="tab" aria-selected={i === index} aria-label={`Feature ${item.title}`} onClick={() => { setShowPreview(false); setIndex(i); }} className={cn("h-1 rounded-full transition-all duration-300", i === index ? "w-8 bg-[#E50914]" : "w-3 bg-white/35 hover:bg-white/60")} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
