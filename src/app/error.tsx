"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen bg-[#080808] flex items-center justify-center px-6 text-center">
      <div className="max-w-md space-y-4 rounded-lg border border-white/10 bg-[#141414] p-8">
        <AlertTriangle className="h-10 w-10 text-[#E50914] mx-auto" />
        <h1 className="text-xl font-bold text-white">Something went wrong</h1>
        <p className="text-sm text-[#B3B3B3]">{error.message || "An unexpected playback or rendering error occurred."}</p>
        <div className="flex justify-center gap-3 pt-2">
          <button type="button" onClick={reset} className="rounded-sm bg-[#E50914] hover:bg-[#B20710] px-5 py-2 text-sm font-bold text-white">
            Try Again
          </button>
          <Link href="/" className="rounded-sm border border-white/20 px-5 py-2 text-sm font-semibold text-white">
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
