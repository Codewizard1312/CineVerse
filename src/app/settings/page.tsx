"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield, Trash2, Download, Bell } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useCineVerseStore } from "@/store/useCineVerseStore";

export default function SettingsPage() {
  const session = useCineVerseStore((s) => s.session);
  const activeProfile = useCineVerseStore((s) => s.activeProfile);
  const pushToast = useCineVerseStore((s) => s.pushToast);
  const [newReleases, setNewReleases] = useState(true);
  const [recs, setRecs] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const exportHistory = async () => {
    const res = await fetch("/api/history");
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "cineverse-my-data.json"; a.click();
    URL.revokeObjectURL(url);
    pushToast("Exported your viewing history JSON", "success");
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl w-full px-5 sm:px-10 pt-28 pb-16 space-y-8">
        <div className="border-b border-white/10 pb-5">
          <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black text-white">Account Settings</h1>
          <p className="mt-2 text-sm text-[#B3B3B3]">Manage preferences, privacy, and viewing controls.</p>
        </div>

        <section className="rounded-lg border border-white/10 bg-[#141414] p-6 space-y-3 text-sm">
          <h2 className="text-base font-bold text-white flex items-center gap-2"><Shield className="h-4 w-4 text-[#E50914]" /> Account Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
            <div><span className="text-[#808080]">Email:</span> <p className="text-white font-medium mt-0.5">{session?.email ?? "guest@cineverse.demo"}</p></div>
            <div><span className="text-[#808080]">Role:</span> <p className="text-white font-medium mt-0.5 uppercase">{session?.role ?? "guest"}</p></div>
            <div><span className="text-[#808080]">Active Profile:</span> <p className="text-white font-medium mt-0.5">{activeProfile?.displayName ?? "Ayush"}</p></div>
            <div><span className="text-[#808080]">Backend Mode:</span> <p className="text-amber-300 font-medium mt-0.5">{session?.mode === "supabase" ? "Supabase PostgreSQL + Auth" : "Demo Mode (Free-Tier Safe)"}</p></div>
          </div>
          <div className="pt-2"><Link href="/profiles/manage" className="text-xs font-semibold text-[#E50914] hover:underline">Edit viewing profiles →</Link></div>
        </section>

        <section className="rounded-lg border border-white/10 bg-[#141414] p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2"><Bell className="h-4 w-4 text-[#E50914]" /> In-App Notifications</h2>
          <label className="flex items-center justify-between text-sm text-[#D4D4D4] cursor-pointer">
            <span>New movie & episode alerts</span>
            <input type="checkbox" checked={newReleases} onChange={(e) => { setNewReleases(e.target.checked); pushToast("Preference updated", "info"); }} className="accent-[#E50914] h-4 w-4" />
          </label>
          <label className="flex items-center justify-between text-sm text-[#D4D4D4] cursor-pointer">
            <span>Personalized recommendation highlights</span>
            <input type="checkbox" checked={recs} onChange={(e) => { setRecs(e.target.checked); pushToast("Preference updated", "info"); }} className="accent-[#E50914] h-4 w-4" />
          </label>
        </section>

        <section className="rounded-lg border border-white/10 bg-[#141414] p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Privacy & Data Portability</h2>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={exportHistory} className="inline-flex items-center gap-2 rounded-sm border border-white/25 hover:border-white px-4 py-2 text-xs font-semibold text-white">
              <Download className="h-4 w-4" /> Export My Viewing Data (JSON)
            </button>
            {confirmDelete ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-red-400">Clear history & watchlist?</span>
                <button type="button" onClick={async () => { await fetch("/api/history?all=true", { method: "DELETE" }); setConfirmDelete(false); pushToast("Profile viewing history deleted", "success"); }} className="rounded-sm bg-[#E50914] px-3 py-2 font-bold text-white">Confirm</button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-sm border border-white/20 px-3 py-2 text-[#B3B3B3]">Cancel</button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-2 rounded-sm border border-red-500/40 text-red-400 hover:bg-red-500/10 px-4 py-2 text-xs font-semibold">
                <Trash2 className="h-4 w-4" /> Request Data Deletion
              </button>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
