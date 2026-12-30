"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Flag, Play, Plus, Star, ThumbsDown, ThumbsUp } from "lucide-react";
import type { TitleItem } from "@/types/cineverse";
import { useCineVerseStore } from "@/store/useCineVerseStore";
import { cn } from "@/lib/utils";

export function TitleActions({ title }: { title: TitleItem }) {
  const watchlistIds = useCineVerseStore((s) => s.watchlistIds);
  const toggleWatchlistLocal = useCineVerseStore((s) => s.toggleWatchlistLocal);
  const ratings = useCineVerseStore((s) => s.ratings);
  const upsertRatingLocal = useCineVerseStore((s) => s.upsertRatingLocal);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("Playback issue");
  const [details, setDetails] = useState("");

  const inList = watchlistIds.includes(title.id);
  const myRating = ratings[title.id];

  const handleWatchlist = async () => {
    const added = toggleWatchlistLocal(title.id);
    const res = await fetch(added ? "/api/watchlist" : `/api/watchlist?titleId=${encodeURIComponent(title.id)}`, {
      method: added ? "POST" : "DELETE",
      headers: added ? { "Content-Type": "application/json" } : undefined,
      body: added ? JSON.stringify({ titleId: title.id }) : undefined,
    });
    if (res.ok) pushToast(added ? `Added "${title.title}" to My List` : `Removed "${title.title}"`, "success");
    else toggleWatchlistLocal(title.id);
  };

  const handleRate = async (patch: { reaction?: "like" | "dislike" | null; starRating?: number }) => {
    const next = {
      profileId: "local",
      titleId: title.id,
      reaction: patch.reaction !== undefined ? patch.reaction : myRating?.reaction ?? null,
      starRating: patch.starRating !== undefined ? patch.starRating : myRating?.starRating ?? null,
      updatedAt: new Date().toISOString(),
    };
    upsertRatingLocal(next);
    await fetch("/api/ratings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ titleId: title.id, ...patch }) });
    pushToast("Rating saved", "success");
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titleId: title.id, reason, details }),
    });
    if (res.ok) {
      pushToast("Report submitted to moderation queue", "success");
      setReportOpen(false);
      setDetails("");
    } else {
      pushToast("Failed to submit report", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link href={`/watch/${title.id}`} className="inline-flex items-center gap-2 rounded-sm bg-[#E50914] hover:bg-[#B20710] px-7 py-3 text-sm font-bold text-white shadow-lg transition">
          <Play className="h-5 w-5 fill-current" />
          {title.availabilityType === "trailer_only" ? "Watch Preview" : "Play Now"}
        </Link>
        <button type="button" onClick={handleWatchlist} className="inline-flex items-center gap-2 rounded-sm border border-white/25 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-semibold text-white transition">
          {inList ? <Check className="h-4 w-4 text-emerald-400" /> : <Plus className="h-4 w-4" />}
          {inList ? "In My List" : "My List"}
        </button>
        <button type="button" onClick={() => handleRate({ reaction: myRating?.reaction === "like" ? null : "like" })} className={cn("flex h-11 w-11 items-center justify-center rounded-full border transition", myRating?.reaction === "like" ? "border-emerald-400 bg-emerald-500/20 text-emerald-400" : "border-white/25 text-white hover:border-white")} aria-label="Like">
          <ThumbsUp className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => handleRate({ reaction: myRating?.reaction === "dislike" ? null : "dislike" })} className={cn("flex h-11 w-11 items-center justify-center rounded-full border transition", myRating?.reaction === "dislike" ? "border-red-400 bg-red-500/20 text-red-400" : "border-white/25 text-white hover:border-white")} aria-label="Dislike">
          <ThumbsDown className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => setReportOpen((v) => !v)} className="inline-flex items-center gap-1.5 text-xs text-[#808080] hover:text-white ml-1">
          <Flag className="h-3.5 w-3.5" /> Report issue
        </button>
      </div>

      {/* Star rating */}
      <div className="flex items-center gap-2 text-xs text-[#B3B3B3]">
        <span>Your rating:</span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} type="button" onClick={() => handleRate({ starRating: s })} aria-label={`Rate ${s} stars`} className="p-0.5 hover:scale-110 transition">
              <Star className={cn("h-4 w-4", (myRating?.starRating ?? 0) >= s ? "fill-amber-400 text-amber-400" : "text-white/30")} />
            </button>
          ))}
        </div>
      </div>

      {reportOpen ? (
        <form onSubmit={submitReport} className="max-w-md rounded-md border border-white/15 bg-[#141414] p-4 space-y-3 text-xs">
          <p className="font-semibold text-white">Report an issue with {title.title}</p>
          <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded border border-white/15 bg-[#080808] px-3 py-2 text-white">
            <option>Playback issue</option>
            <option>Subtitle timing</option>
            <option>Incorrect metadata</option>
            <option>Age rating concern</option>
          </select>
          <textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={2} placeholder="Brief details..." className="w-full rounded border border-white/15 bg-[#080808] px-3 py-2 text-white placeholder:text-[#808080]" />
          <div className="flex gap-2">
            <button type="submit" className="rounded-sm bg-[#E50914] px-4 py-1.5 font-bold text-white">Submit Report</button>
            <button type="button" onClick={() => setReportOpen(false)} className="rounded-sm border border-white/20 px-4 py-1.5 text-[#B3B3B3]">Cancel</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
