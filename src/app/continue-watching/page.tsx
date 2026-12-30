"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, Trash2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { formatTime } from "@/lib/utils";
import type { ProgressEntry, TitleItem } from "@/types/cineverse";
import { useCineVerseStore } from "@/store/useCineVerseStore";

interface ProgressRow extends ProgressEntry { title: TitleItem }

export default function ContinueWatchingPage() {
  const [items, setItems] = useState<ProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  useEffect(() => {
    fetch("/api/progress").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d?.items) setItems(d.items); }).finally(() => setLoading(false));
  }, []);

  const remove = async (row: ProgressRow) => {
    const q = new URLSearchParams({ titleId: row.titleId });
    if (row.episodeId) q.set("episodeId", row.episodeId);
    const res = await fetch(`/api/progress?${q.toString()}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => !(x.titleId === row.titleId && x.episodeId === row.episodeId)));
      pushToast(`Removed "${row.title.title}" from Continue Watching`, "info");
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-[1440px] w-full px-5 sm:px-10 lg:px-14 pt-28 pb-16">
        <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black text-white">Continue Watching</h1>
        <p className="mt-2 text-sm text-[#B3B3B3] mb-8">Pick up exactly where you paused across movies and episodes.</p>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="aspect-video rounded cv-skeleton" />)}</div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-[#141414] p-12 text-center space-y-4">
            <p className="text-base text-[#B3B3B3]">No in-progress titles yet.</p>
            <Link href="/watch/tears-of-steel" className="inline-block rounded-sm bg-[#E50914] px-6 py-2.5 text-sm font-bold text-white">Start Watching Tears of Steel</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((row) => (
              <div key={`${row.titleId}-${row.episodeId ?? ""}`} className="rounded-md overflow-hidden border border-white/10 bg-[#141414]">
                <Link href={`/watch/${row.titleId}${row.episodeId ? `?ep=${encodeURIComponent(row.episodeId)}` : ""}`} className="group relative block aspect-video">
                  <Image src={row.title.backdropUrl} alt={row.title.title} fill sizes="420px" className="object-cover group-hover:scale-105 transition" />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <Play className="h-12 w-12 text-white fill-current" />
                  </div>
                  <div className="absolute bottom-0 inset-x-0 h-1 bg-white/25"><div className="h-full bg-[#E50914]" style={{ width: `${row.progressPct}%` }} /></div>
                </Link>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{row.title.title}</p>
                    <p className="text-xs text-[#808080]">{formatTime(row.positionSeconds)} / {formatTime(row.durationSeconds)} ({row.progressPct}%)</p>
                  </div>
                  <button type="button" onClick={() => remove(row)} className="p-2 text-[#808080] hover:text-[#E50914]" aria-label={`Remove ${row.title.title}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
