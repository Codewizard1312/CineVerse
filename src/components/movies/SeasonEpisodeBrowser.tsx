"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, CheckCircle2 } from "lucide-react";
import type { Season } from "@/types/cineverse";
import { useCineVerseStore } from "@/store/useCineVerseStore";
import { cn } from "@/lib/utils";

export function SeasonEpisodeBrowser({ titleId, seasons }: { titleId: string; seasons: Season[] }) {
  const [seasonNum, setSeasonNum] = useState(seasons[0]?.seasonNumber ?? 1);
  const progress = useCineVerseStore((s) => s.progress);
  const activeSeason = seasons.find((s) => s.seasonNumber === seasonNum) ?? seasons[0];
  if (!activeSeason) return null;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white">Episodes</h2>
        <div className="flex gap-2">
          {seasons.map((s) => (
            <button key={s.seasonNumber} type="button" onClick={() => setSeasonNum(s.seasonNumber)} className={cn("rounded-sm px-4 py-2 text-xs font-semibold border transition", s.seasonNumber === seasonNum ? "bg-[#E50914] border-[#E50914] text-white" : "bg-[#141414] border-white/15 text-[#B3B3B3] hover:text-white")}>
              Season {s.seasonNumber}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-[#B3B3B3]">{activeSeason.name} — {activeSeason.overview}</p>

      <div className="space-y-3">
        {activeSeason.episodes.map((ep) => {
          const epProg = progress.find((p) => p.titleId === titleId && p.episodeId === ep.id);
          const watched = (epProg?.progressPct ?? 0) >= 90;
          return (
            <Link key={ep.id} href={`/watch/${titleId}?ep=${encodeURIComponent(ep.id)}`} className="group flex flex-col sm:flex-row gap-4 rounded-md border border-white/10 bg-[#141414] hover:border-white/30 hover:bg-[#1C1C1C] p-3 transition">
              <div className="relative w-full sm:w-52 aspect-video shrink-0 overflow-hidden rounded bg-black">
                <Image src={ep.thumbnailUrl} alt={ep.name} fill sizes="220px" className="object-cover group-hover:scale-105 transition" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 group-hover:opacity-100 transition">
                  <Play className="h-9 w-9 text-white fill-current" />
                </div>
                {epProg && epProg.progressPct > 0 ? (
                  <div className="absolute bottom-0 inset-x-0 h-1 bg-white/25">
                    <div className="h-full bg-[#E50914]" style={{ width: `${Math.min(100, epProg.progressPct)}%` }} />
                  </div>
                ) : null}
              </div>
              <div className="flex-1 min-w-0 py-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-[#E50914] transition truncate">
                    {ep.episodeNumber}. {ep.name}
                  </h3>
                  <span className="text-xs text-[#808080] shrink-0">{ep.durationMinutes}m</span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-[#B3B3B3] line-clamp-2">{ep.overview}</p>
                <div className="mt-2 flex items-center gap-3 text-[11px]">
                  <span className="text-[#808080]">Aired {ep.airDate}</span>
                  {watched ? <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold"><CheckCircle2 className="h-3.5 w-3.5" /> Watched</span> : epProg ? <span className="text-[#E50914] font-semibold">Resume ({epProg.progressPct}%)</span> : null}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
