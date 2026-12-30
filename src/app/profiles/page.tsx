"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Pencil } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import type { ViewingProfile } from "@/types/cineverse";
import { useCineVerseStore } from "@/store/useCineVerseStore";

export default function ProfilesPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<ViewingProfile[]>([]);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  useEffect(() => {
    fetch("/api/profiles").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d?.profiles) setProfiles(d.profiles); });
  }, []);

  const selectProfile = async (p: ViewingProfile) => {
    const res = await fetch("/api/profiles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ selectProfileId: p.id }) });
    if (res.ok) {
      pushToast(`Watching as ${p.displayName}`, "success");
      router.push(p.isKids ? "/kids" : "/"); router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] flex flex-col">
      <header className="px-6 sm:px-12 py-5"><Logo /></header>
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-bold text-white mb-10">Who&apos;s watching?</h1>
        <div className="flex flex-wrap items-start justify-center gap-6 sm:gap-8 max-w-4xl">
          {profiles.map((p) => (
            <button key={p.id} type="button" onClick={() => selectProfile(p)} className="group flex flex-col items-center gap-3 focus:outline-none">
              <div className="flex h-28 w-28 sm:h-36 sm:w-36 items-center justify-center rounded-md border-2 border-transparent group-hover:border-white group-focus:border-white transition-all text-4xl sm:text-5xl font-black text-white shadow-xl" style={{ backgroundColor: p.avatarColor }}>
                {p.avatarInitial}
              </div>
              <span className="text-sm sm:text-base text-[#B3B3B3] group-hover:text-white transition">{p.displayName}</span>
              {p.isKids ? <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 -mt-2">Kids Mode</span> : null}
            </button>
          ))}
          {profiles.length < 5 ? (
            <Link href="/profiles/manage" className="group flex flex-col items-center gap-3">
              <div className="flex h-28 w-28 sm:h-36 sm:w-36 items-center justify-center rounded-md border-2 border-white/15 bg-[#141414] group-hover:border-white group-hover:bg-[#1C1C1C] transition text-[#808080] group-hover:text-white">
                <Plus className="h-12 w-12" />
              </div>
              <span className="text-sm sm:text-base text-[#808080] group-hover:text-white transition">Add Profile</span>
            </Link>
          ) : null}
        </div>
        <Link href="/profiles/manage" className="mt-12 inline-flex items-center gap-2 rounded-sm border border-white/30 hover:border-white px-6 py-2.5 text-sm font-medium tracking-wide text-[#B3B3B3] hover:text-white transition">
          <Pencil className="h-4 w-4" /> Manage Profiles
        </Link>
      </main>
    </div>
  );
}
