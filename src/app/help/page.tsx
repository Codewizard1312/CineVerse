import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const FAQS = [
  { q: "Are commercial movies streamed on CineVerse?", a: "No. CineVerse strictly avoids pirated media and DRM circumvention. Full-feature playback uses openly licensed Blender Foundation CC BY films and verified public HLS/MP4 test streams. Trailer-only catalogue entries are clearly labelled." },
  { q: "What video player keyboard shortcuts are supported?", a: "Space or K (Play/Pause), Left/Right arrows (Seek -10s / +10s), M (Mute/Unmute), C (Toggle WebVTT Subtitles), and F (Fullscreen)." },
  { q: "How does the recommendation engine work?", a: "CineVerse runs a server-side TF-IDF + Cosine Similarity content-based engine weighted by genre affinity, watch completion %, recency decay, language preferences, and Maximal Marginal Relevance (MMR) diversity reranking. Disliked titles are excluded." },
  { q: "Is CineVerse affiliated with Netflix?", a: "No. CineVerse is an independent educational software engineering and AI/ML portfolio project built by Ayush Bhushan." },
  { q: "How do I test Demo User and Admin modes?", a: "Visit /login for one-click Demo User or Admin preview credentials. In production with Supabase configured, admin privileges are enforced exclusively via PostgreSQL user_roles and RLS." },
];

export const metadata = { title: "Help & Attribution" };

export default function HelpPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl w-full px-5 sm:px-10 pt-28 pb-16 space-y-10">
        <div className="border-b border-white/10 pb-5">
          <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black text-white">Help & Attribution</h1>
          <p className="mt-2 text-sm text-[#B3B3B3]">FAQs, keyboard shortcuts, licensing credits, and API documentation.</p>
        </div>

        <div className="space-y-4">
          {FAQS.map((f) => (
            <div key={f.q} className="rounded-lg border border-white/10 bg-[#141414] p-5 space-y-2">
              <h2 className="text-sm sm:text-base font-bold text-white">{f.q}</h2>
              <p className="text-xs sm:text-sm text-[#B3B3B3] leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>

        <section className="rounded-lg border border-white/10 bg-[#141414] p-6 space-y-3 text-xs text-[#B3B3B3]">
          <h2 className="text-base font-bold text-white">Data & Media Attribution</h2>
          <p>• <strong className="text-white">Blender Open Movies:</strong> Tears of Steel (CC BY 3.0), Sintel (CC BY 3.0), Big Buck Bunny (CC BY 3.0), Elephants Dream (CC BY 2.5), Cosmos Laundromat (CC BY 4.0), Spring (CC BY 4.0) — Blender Foundation.</p>
          <p>• <strong className="text-white">Adaptive HLS & Test Streams:</strong> Mux Test Streams, Unified Streaming VOD Demo, Apple HTTP Live Streaming Examples, W3C Media Samples, MDN CC0 Samples.</p>
          <p>• <strong className="text-white">TMDB Notice:</strong> When TMDB_API_KEY is supplied, this product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          <p>• <strong className="text-white">Backdrop Photography:</strong> Curated Creative Commons / public domain stills via Wikimedia Commons.</p>
          <div className="pt-2 flex gap-4">
            <Link href="/api/openapi" className="text-[#E50914] hover:underline font-semibold">View OpenAPI 3.1 Spec →</Link>
            <Link href="/recommendations" className="text-sky-400 hover:underline font-semibold">ML Evaluation Report →</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
