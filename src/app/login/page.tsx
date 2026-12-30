"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, Shield, User } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { useCineVerseStore } from "@/store/useCineVerseStore";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  const doLogin = async (eMail: string, pw: string) => {
    setError(null); setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: eMail, password: pw }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Sign in failed."); return; }
      pushToast(`Welcome back, ${data.user.fullName}!`, "success");
      const sRes = await fetch("/api/auth/session"); if (sRes.ok) { const sData = await sRes.json(); useCineVerseStore.getState().setSessionData({ session: sData.session, activeProfile: sData.activeProfile, profiles: sData.profiles ?? [] }); } router.push(data.user.role === "admin" ? "/admin" : "/profiles"); router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#080808] flex flex-col">
      <Image src="/images/catalogue/tears-of-steel.jpg" alt="" fill className="object-cover opacity-25" priority />
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-[#080808]" />
      <header className="relative z-10 px-6 sm:px-12 py-5"><Logo /></header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-md border border-white/10 bg-black/80 backdrop-blur-xl p-8 sm:p-10 space-y-6">
          <div>
            <h1 className="text-3xl font-black text-white">Sign In</h1>
            <p className="mt-1 text-xs text-[#808080]">Demo Mode active • Connect Supabase env vars for live Auth</p>
          </div>

          {error ? <p className="rounded border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300" role="alert">{error}</p> : null}

          <form onSubmit={(e) => { e.preventDefault(); doLogin(email, password); }} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs text-[#B3B3B3] mb-1">Email address</label>
              <input id="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-sm border border-white/15 bg-[#1C1C1C] px-3.5 py-3 text-sm text-white focus:border-[#E50914] focus:outline-none" placeholder="you@example.com" />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-xs text-[#B3B3B3] mb-1">Password</label>
              <input id="login-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-sm border border-white/15 bg-[#1C1C1C] px-3.5 py-3 text-sm text-white focus:border-[#E50914] focus:outline-none" placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-[#E50914] hover:bg-[#B20710] py-3 text-sm font-bold text-white transition disabled:opacity-60">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Sign In
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-[#B3B3B3]">
            <Link href="/forgot-password" className="hover:underline">Forgot password?</Link>
            <Link href="/register" className="text-white hover:underline font-medium">Create account</Link>
          </div>

          <div className="border-t border-white/10 pt-5 space-y-2.5">
            <p className="text-[11px] uppercase tracking-wider text-[#808080] font-semibold">Portfolio Quick Access (Demo Mode)</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => doLogin("demo@cineverse.app", "CineVerse2026!")} className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-white/20 bg-white/5 hover:bg-white/15 py-2.5 text-xs font-semibold text-white transition">
                <User className="h-3.5 w-3.5" /> Demo User
              </button>
              <button type="button" onClick={() => doLogin("admin@cineverse.app", "AdminVerse2026!")} className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#E50914]/40 bg-[#E50914]/15 hover:bg-[#E50914]/25 py-2.5 text-xs font-semibold text-white transition">
                <Shield className="h-3.5 w-3.5 text-[#E50914]" /> Demo Admin
              </button>
            </div>
            <Link href="/" className="block text-center text-xs text-[#808080] hover:text-white pt-1">Continue browsing in Guest Mode →</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
