"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2, Plus, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GENRES } from "@/lib/data/genres";
import type { ViewingProfile } from "@/types/cineverse";
import { useCineVerseStore } from "@/store/useCineVerseStore";

const AVATAR_COLORS = ["#E50914", "#2563EB", "#16A34A", "#D97706", "#7C3AED", "#EC4899"];

export default function ManageProfilesPage() {
  const [profiles, setProfiles] = useState<ViewingProfile[]>([]);
  const [displayName, setDisplayName] = useState("");
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [isKids, setIsKids] = useState(false);
  const [favGenres, setFavGenres] = useState<string[]>(["Science Fiction"]);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  const load = () => fetch("/api/profiles").then((r) => r.json()).then((d) => setProfiles(d.profiles ?? []));
  useEffect(() => { load(); }, []);

  const createProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName,
        avatarColor,
        avatarIcon: isKids ? "smile" : "flame",
        preferredLanguage,
        favoriteGenres: favGenres,
        isKids,
        maturityLimit: isKids ? "G" : "TV-MA",
      }),
    });
    const data = await res.json();
    if (!res.ok) { pushToast(data.error || "Could not create profile", "error"); return; }
    setDisplayName("");
    pushToast(`Created profile "${data.profile.displayName}"`, "success");
    load();
  };

  const deleteProfile = async (id: string, name: string) => {
    const res = await fetch(`/api/profiles/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { pushToast(data.error || "Could not delete profile", "error"); return; }
    pushToast(`Deleted profile "${name}"`, "info");
    load();
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl w-full px-5 sm:px-10 pt-28 pb-16 space-y-10">
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <div>
            <Link href="/profiles" className="inline-flex items-center gap-1.5 text-xs text-[#808080] hover:text-white mb-2"><ArrowLeft className="h-3.5 w-3.5" /> Back to profiles</Link>
            <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-4xl font-black text-white">Manage Profiles</h1>
            <p className="mt-1 text-sm text-[#B3B3B3]">Up to 5 viewing profiles per account ({profiles.length}/5 used).</p>
          </div>
        </div>

        <div className="space-y-3">
          {profiles.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-4 rounded-md border border-white/10 bg-[#141414] p-4">
              <div className="flex items-center gap-4 min-w-0">
                <span className="flex h-12 w-12 items-center justify-center rounded-md text-lg font-black text-white shrink-0" style={{ backgroundColor: p.avatarColor }}>{p.avatarInitial}</span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white flex items-center gap-2">
                    {p.displayName}
                    {p.isKids ? <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">KIDS ({p.maturityLimit})</span> : <span className="text-[10px] text-[#808080]">{p.maturityLimit}</span>}
                  </p>
                  <p className="text-xs text-[#808080] truncate">Language: {p.preferredLanguage.toUpperCase()} • {p.favoriteGenres.join(", ") || "All genres"}</p>
                </div>
              </div>
              {profiles.length > 1 ? (
                <button type="button" onClick={() => deleteProfile(p.id, p.displayName)} className="p-2 text-[#808080] hover:text-red-400" aria-label={`Delete ${p.displayName}`}><Trash2 className="h-4 w-4" /></button>
              ) : null}
            </div>
          ))}
        </div>

        {profiles.length < 5 ? (
          <form onSubmit={createProfile} className="rounded-lg border border-white/10 bg-[#141414] p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2"><Plus className="h-4 w-4 text-[#E50914]" /> Create New Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#B3B3B3] mb-1">Display Name</label>
                <input type="text" required maxLength={32} value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="e.g. Rohan" className="w-full rounded-sm border border-white/15 bg-[#080808] px-3 py-2 text-sm text-white" />
              </div>
              <div>
                <label className="block text-xs text-[#B3B3B3] mb-1">Preferred Language</label>
                <select value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)} className="w-full rounded-sm border border-white/15 bg-[#080808] px-3 py-2 text-sm text-white">
                  <option value="en">English</option><option value="hi">Hindi</option><option value="ko">Korean</option><option value="ja">Japanese</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#B3B3B3] mb-1.5">Avatar Color</label>
              <div className="flex gap-2">
                {AVATAR_COLORS.map((c) => (
                  <button key={c} type="button" onClick={() => setAvatarColor(c)} className={`h-8 w-8 rounded-full border-2 ${avatarColor === c ? "border-white scale-110" : "border-transparent"}`} style={{ backgroundColor: c }} aria-label={`Select color ${c}`} />
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#B3B3B3] mb-1.5">Favorite Genres (for cold-start recommendations)</label>
              <div className="flex flex-wrap gap-2">
                {GENRES.slice(0, 8).map((g) => {
                  const active = favGenres.includes(g.name);
                  return (
                    <button key={g.slug} type="button" onClick={() => setFavGenres((prev) => active ? prev.filter((x) => x !== g.name) : [...prev, g.name].slice(0, 5))} className={`rounded-full border px-3 py-1 text-xs ${active ? "border-[#E50914] bg-[#E50914]/20 text-white" : "border-white/15 text-[#B3B3B3]"}`}>
                      {g.name}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-[#D4D4D4] cursor-pointer">
              <input type="checkbox" checked={isKids} onChange={(e) => setIsKids(e.target.checked)} className="accent-[#E50914] h-4 w-4" />
              Kids Profile (restricts catalogue strictly to G / PG / TV-G / TV-Y)
            </label>
            <button type="submit" className="rounded-sm bg-[#E50914] hover:bg-[#B20710] px-6 py-2.5 text-sm font-bold text-white">Create Profile</button>
          </form>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
