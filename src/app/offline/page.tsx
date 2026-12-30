import Link from "next/link";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-[#080808] flex items-center justify-center px-6 text-center">
      <div className="max-w-md space-y-4">
        <WifiOff className="h-12 w-12 text-[#E50914] mx-auto" />
        <h1 className="text-2xl font-bold text-white">You are offline</h1>
        <p className="text-sm text-[#B3B3B3]">
          Reconnect to stream CineVerse open-license cinema and sync your watchlist. Offline downloading of copyrighted media is intentionally disabled.
        </p>
        <Link href="/" className="inline-block rounded-sm bg-[#E50914] px-6 py-2.5 text-sm font-bold text-white">
          Retry
        </Link>
      </div>
    </main>
  );
}
