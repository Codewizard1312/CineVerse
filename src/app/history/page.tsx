"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Trash2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import type { TitleItem, WatchHistoryEntry } from "@/types/cineverse";
import { useCineVerseStore } from "@/store/useCineVerseStore";

interface HistoryRow extends WatchHistoryEntry { title: TitleItem }

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryRow[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  useEffect(() => {
    fetch("/api/history").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d?.items) setItems(d.items); });
  }, []);

  const removeItem = async (id: string) => {
    const res = await fetch(`/api/history?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      pushToast("History entry removed", "info");
    }
  };

  const clearAll = async () => {
    const res = await fetch("/api/history?all=true", { method: "DELETE" });
    if (res.ok) {
      setItems([]);
      setConfirmClear(false);
      pushToast("Watch history cleared", "success");
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-[1200px] w-full px-5 sm:px-10 pt-28 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 border-b border-white/10 pb-5">
          <div>
            <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black text-white">Watch History</h1>
            <p className="mt-2 text-sm text-[#B3B3B3]">Independent viewing history for your active profile.</p>
          </div>
          {items.length > 0 ? (
            confirmClear ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-red-400">Clear all entries?</span>
                <button type="button" onClick={clearAll} className="rounded-sm bg-[#E50914] px-3 py-1.5 font-bold text-white">Confirm</button>
                <button type="button" onClick={() => setConfirmClear(false)} className="rounded-sm border border-white/20 px-3 py-1.5 text-[#B3B3B3]">Cancel</button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmClear(true)} className="rounded-sm border border-white/20 hover:border-red-400 hover:text-red-400 px-4 py-2 text-xs font-semibold text-[#B3B3B3] transition">Clear All History</button>
            )
          ) : null}
        </div>

        <div className="space-y-3">
          {items.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-[#141414] p-12 text-center text-sm text-[#B3B3B3]">No viewing history recorded yet.</div>
          ) : items.map((h) => (
            <div key={h.id} className="flex items-center gap-4 rounded-md border border-white/10 bg-[#141414] p-3">
              <Link href={`/watch/${h.titleId}`} className="relative w-28 sm:w-36 aspect-video shrink-0 overflow-hidden rounded">
                <Image src={h.title.backdropUrl} alt={h.title.title} fill sizes="160px" className="object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/title/${h.titleId}`} className="text-sm font-bold text-white hover:text-[#E50914] truncate block">{h.title.title}</Link>
                <p className="text-xs text-[#808080] mt-0.5">{new Date(h.lastWatchedAt).toLocaleDateString()} • {h.completionPct}% watched</p>
                {h.completed ? <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-400"><CheckCircle2 className="h-3 w-3" /> Completed</span> : null}
              </div>
              <button type="button" onClick={() => removeItem(h.id)} className="p-2 text-[#808080] hover:text-[#E50914]" aria-label={`Remove ${h.title.title} from history`}><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
