import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#080808] text-[#808080] mt-16">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14 py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-8 border-b border-white/10">
          <div>
            <Logo />
            <p className="mt-2 text-xs text-[#B3B3B3]">
              Your World. Your Stories. Your Screen.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
            <Link href="/movies" className="hover:text-white transition">Movies</Link>
            <Link href="/tv" className="hover:text-white transition">TV Shows</Link>
            <Link href="/recommendations" className="hover:text-white transition">Recommendations</Link>
            <Link href="/analytics" className="hover:text-white transition">Analytics</Link>
            <Link href="/kids" className="hover:text-white transition">Kids Mode</Link>
            <Link href="/admin" className="hover:text-white transition">Admin</Link>
            <Link href="/help" className="hover:text-white transition">Help & Attribution</Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] leading-relaxed">
          <p>
            <strong className="text-[#B3B3B3]">Educational Portfolio Notice:</strong> CineVerse is an independent educational portfolio project created by{" "}
            <a href="https://github.com/Codewizard1312" target="_blank" rel="noreferrer" className="text-white/80 underline hover:text-white">
              Ayush Bhushan
            </a>{" "}
            and is <strong className="text-[#B3B3B3]">not affiliated with, endorsed by, or connected to Netflix, Inc.</strong>
          </p>
          <p className="md:text-right">
            Open-license playback powered by{" "}
            <a href="https://studio.blender.org/films/" target="_blank" rel="noreferrer" className="underline hover:text-white">
              Blender Foundation Open Movies (CC BY)
            </a>{" "}
            & verified public test streams. Commercial metadata schemas follow TMDB attribution guidelines; no pirated media is hosted.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span>© {new Date().getFullYear()} CineVerse Portfolio Project</span>
          <div className="flex gap-4">
            <a href="https://github.com/Codewizard1312/CineVerse" target="_blank" rel="noreferrer" className="hover:text-white transition">GitHub</a>
            <a href="https://www.linkedin.com/in/ayush-bhushan-408174320/" target="_blank" rel="noreferrer" className="hover:text-white transition">LinkedIn</a>
            <Link href="/api/openapi" className="hover:text-white transition">OpenAPI Spec</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
