import Link from "next/link";
import Image from "next/image";
import { Play, Sparkles, ShieldCheck, MonitorPlay } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Footer } from "@/components/layout/Footer";

export const metadata = { title: "Welcome" };

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080808] flex flex-col">
      <header className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-6 sm:px-12 py-5">
        <Logo />
        <div className="flex items-center gap-3">
          <Link href="/login" className="rounded-sm bg-[#E50914] hover:bg-[#B20710] px-4 py-1.5 text-xs sm:text-sm font-bold text-white transition">Sign In</Link>
        </div>
      </header>

      <section className="relative min-h-[82vh] flex items-center justify-center text-center px-6 overflow-hidden">
        <Image src="/images/catalogue/hero-noir.jpg" alt="CineVerse cinematic hero" fill priority className="object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/60 to-[#080808]/75" />
        <div className="relative z-10 max-w-3xl space-y-6">
          <h1 className="font-[family-name:var(--font-manrope)] text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.05]">
            Unlimited cinema, <span className="text-[#E50914]">intelligent</span> recommendations.
          </h1>
          <p className="text-base sm:text-lg text-[#D4D4D4]">Your World. Your Stories. Your Screen. Stream open-license films in adaptive HLS with personalized TF-IDF discovery.</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/" className="inline-flex items-center gap-2 rounded-sm bg-[#E50914] hover:bg-[#B20710] px-8 py-3.5 text-sm sm:text-base font-bold text-white shadow-xl transition">
              <Play className="h-5 w-5 fill-current" /> Explore in Guest Mode
            </Link>
            <Link href="/register" className="rounded-sm border border-white/30 bg-white/10 hover:bg-white/20 px-8 py-3.5 text-sm sm:text-base font-semibold text-white transition">
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: MonitorPlay, title: "Adaptive HLS Playback", desc: "Powered by HLS.js with quality selection, WebVTT captions, PiP, resume tracking, and keyboard controls." },
          { icon: Sparkles, title: "TF-IDF Recommendation Engine", desc: "Explainable content-based recommendations with cosine similarity, recency decay, and MMR diversity reranking." },
          { icon: ShieldCheck, title: "Multi-Profile & Kids Safety", desc: "Up to five profiles per account with independent watchlists, history, maturity rules, and RBAC admin console." },
        ].map((f) => (
          <div key={f.title} className="rounded-lg border border-white/10 bg-[#141414] p-6 space-y-3">
            <f.icon className="h-7 w-7 text-[#E50914]" />
            <h2 className="text-lg font-bold text-white">{f.title}</h2>
            <p className="text-sm text-[#B3B3B3] leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>
      <Footer />
    </div>
  );
}
