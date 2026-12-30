"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Registration failed."); return; }
      router.push("/profiles"); router.refresh();
    } catch {
      setError("Network error while creating account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#080808] flex flex-col">
      <Image src="/images/catalogue/sintel.jpg" alt="" fill className="object-cover opacity-25" priority />
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-[#080808]" />
      <header className="relative z-10 px-6 sm:px-12 py-5"><Logo /></header>
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-md border border-white/10 bg-black/80 backdrop-blur-xl p-8 sm:p-10 space-y-6">
          <div>
            <h1 className="text-3xl font-black text-white">Create Account</h1>
            <p className="mt-1 text-xs text-[#808080]">Start your personalized CineVerse experience for free.</p>
          </div>
          {error ? <p className="rounded border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300" role="alert">{error}</p> : null}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs text-[#B3B3B3] mb-1">Full Name</label>
              <input id="reg-name" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-sm border border-white/15 bg-[#1C1C1C] px-3.5 py-3 text-sm text-white focus:border-[#E50914] focus:outline-none" />
            </div>
            <div>
              <label htmlFor="reg-email" className="block text-xs text-[#B3B3B3] mb-1">Email address</label>
              <input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-sm border border-white/15 bg-[#1C1C1C] px-3.5 py-3 text-sm text-white focus:border-[#E50914] focus:outline-none" />
            </div>
            <div>
              <label htmlFor="reg-password" className="block text-xs text-[#B3B3B3] mb-1">Password (min 8 characters)</label>
              <input id="reg-password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-sm border border-white/15 bg-[#1C1C1C] px-3.5 py-3 text-sm text-white focus:border-[#E50914] focus:outline-none" />
            </div>
            <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-[#E50914] hover:bg-[#B20710] py-3 text-sm font-bold text-white transition disabled:opacity-60">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Sign Up
            </button>
          </form>
          <p className="text-center text-xs text-[#B3B3B3]">Already have an account? <Link href="/login" className="text-white font-semibold hover:underline">Sign In</Link></p>
        </div>
      </main>
    </div>
  );
}
