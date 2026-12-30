"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Eye, EyeOff, Star } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import type { TitleItem } from "@/types/cineverse";
import { useCineVerseStore } from "@/store/useCineVerseStore";

export default function AdminContentPage() {
  const [titles, setTitles] = useState<TitleItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSynopsis, setNewSynopsis] = useState("");
  const [newGenre, setNewGenre] = useState("Science Fiction");
  const [newType, setNewType] = useState<"movie" | "tv">("movie");
  const [newRating, setNewRating] = useState<"G" | "PG" | "PG-13" | "TV-14" | "R">("PG-13");
  const pushToast = useCineVerseStore((s) => s.pushToast);

  const load = () => fetch("/api/admin/content").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d?.titles) setTitles(d.titles); });
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        synopsis: newSynopsis,
        contentType: newType,
        releaseYear: 2026,
        runtimeMinutes: 95,
        ageRating: newRating,
        regionCategory: "Open Cinema",
        director: "Admin Curator",
        genres: [newGenre],
        backdropUrl: "/images/catalogue/scifi-orbital.jpg",
        availabilityType: "trailer_only",
        isPublished: true,
      }),
    });
    if (res.ok) {
      pushToast(`Created "${newTitle}"`, "success");
      setNewTitle(""); setNewSynopsis(""); setShowAdd(false); load();
    } else {
      const j = await res.json().catch(() => ({}));
      pushToast(j.error || "Failed to create title", "error");
    }
  };

  const toggleField = async (t: TitleItem, field: "isPublished" | "isFeatured") => {
    const res = await fetch(`/api/admin/content/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !t[field] }),
    });
    if (res.ok) { pushToast(`Updated "${t.title}"`, "info"); load(); }
  };

  const remove = async (t: TitleItem) => {
    if (!window.confirm(`Permanently delete "${t.title}" from the catalogue?`)) return;
    const res = await fetch(`/api/admin/content/${t.id}`, { method: "DELETE" });
    if (res.ok) { pushToast(`Deleted "${t.title}"`, "info"); load(); }
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h1 className="text-2xl sm:text-4xl font-black text-white">Content Management</h1>
            <p className="text-sm text-[#B3B3B3]">{titles.length} catalogue entries managed</p>
          </div>
          <button type="button" onClick={() => setShowAdd((v) => !v)} className="inline-flex items-center gap-2 rounded-sm bg-[#E50914] hover:bg-[#B20710] px-4 py-2.5 text-xs font-bold text-white">
            <Plus className="h-4 w-4" /> Add Title
          </button>
        </div>

        {showAdd ? (
          <form onSubmit={create} className="rounded-lg border border-white/15 bg-[#141414] p-5 space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Title name" className="rounded border border-white/15 bg-[#080808] px-3 py-2 text-white" />
              <select value={newType} onChange={(e) => setNewType(e.target.value as "movie" | "tv")} className="rounded border border-white/15 bg-[#080808] px-3 py-2 text-white"><option value="movie">Movie</option><option value="tv">TV Series</option></select>
              <select value={newRating} onChange={(e) => setNewRating(e.target.value as typeof newRating)} className="rounded border border-white/15 bg-[#080808] px-3 py-2 text-white"><option value="G">G</option><option value="PG">PG</option><option value="PG-13">PG-13</option><option value="TV-14">TV-14</option><option value="R">R</option></select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required minLength={10} value={newSynopsis} onChange={(e) => setNewSynopsis(e.target.value)} placeholder="Synopsis (min 10 chars)" className="rounded border border-white/15 bg-[#080808] px-3 py-2 text-white" />
              <input value={newGenre} onChange={(e) => setNewGenre(e.target.value)} placeholder="Primary Genre" className="rounded border border-white/15 bg-[#080808] px-3 py-2 text-white" />
            </div>
            <button type="submit" className="rounded-sm bg-[#E50914] px-5 py-2 font-bold text-white">Save Catalogue Entry</button>
          </form>
        ) : null}

        <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#141414]">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-white/10 bg-[#1C1C1C] text-[#808080]">
              <tr>
                <th className="p-3">Title</th><th className="p-3">Type</th><th className="p-3">Rating</th><th className="p-3">Availability</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-[#D4D4D4]">
              {titles.map((t) => (
                <tr key={t.id} className="hover:bg-white/5">
                  <td className="p-3 font-semibold text-white">{t.title}</td>
                  <td className="p-3 uppercase">{t.contentType}</td>
                  <td className="p-3">{t.ageRating}</td>
                  <td className="p-3">{t.availabilityType.replace("_", " ")}</td>
                  <td className="p-3">{t.isPublished ? <span className="text-emerald-400 font-semibold">Published</span> : <span className="text-[#808080]">Draft</span>}</td>
                  <td className="p-3 flex justify-end gap-2">
                    <button type="button" onClick={() => toggleField(t, "isFeatured")} className={`p-1.5 rounded border ${t.isFeatured ? "border-amber-400 text-amber-400" : "border-white/15 text-[#808080]"}`} title="Toggle featured hero"><Star className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => toggleField(t, "isPublished")} className="p-1.5 rounded border border-white/15 text-[#B3B3B3] hover:text-white" title="Toggle publish">{t.isPublished ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}</button>
                    <button type="button" onClick={() => remove(t)} className="p-1.5 rounded border border-white/15 text-red-400 hover:bg-red-500/10" title="Delete title"><Trash2 className="h-3.5 w-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
