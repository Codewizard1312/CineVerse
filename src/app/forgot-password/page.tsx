"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/Logo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const data = await res.json();
    setMsg(data.message || data.error || "Request submitted.");
  };

  return (
    <div className="min-h-screen bg-[#080808] flex flex-col">
      <header className="px-6 sm:px-12 py-5"><Logo /></header>
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-md border border-white/10 bg-[#141414] p-8 space-y-5">
          <h1 className="text-2xl font-black text-white">Password Recovery</h1>
          <p className="text-xs text-[#B3B3B3]">Enter your email to request a password reset link.</p>
          {msg ? <p className="rounded border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">{msg}</p> : null}
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-sm border border-white/15 bg-[#1C1C1C] px-3.5 py-3 text-sm text-white focus:border-[#E50914] focus:outline-none" />
            <button type="submit" className="w-full rounded-sm bg-[#E50914] hover:bg-[#B20710] py-3 text-sm font-bold text-white">Send Recovery Link</button>
          </form>
          <Link href="/login" className="block text-center text-xs text-[#B3B3B3] hover:text-white">← Back to Sign In</Link>
        </div>
      </main>
    </div>
  );
}
