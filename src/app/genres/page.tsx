import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GENRES } from "@/lib/data/genres";
import { getStore } from "@/lib/data/store";

export const metadata = { title: "Explore Genres" };

export default function GenresPage() {
  const titles = getStore().titles.filter((t) => t.isPublished);
  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-[1440px] w-full px-5 sm:px-10 lg:px-14 pt-28 pb-16">
        <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black text-white">Explore Genres</h1>
        <p className="mt-2 text-sm text-[#B3B3B3] mb-10">Jump straight into the mood, region, or cinematic style you are craving.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GENRES.map((g) => {
            const count = titles.filter((t) => t.genres.includes(g.name)).length;
            return (
              <Link key={g.slug} href={`/genres/${g.slug}`} className="group rounded-lg border border-white/10 bg-[#141414] hover:border-[#E50914]/60 hover:bg-[#1C1C1C] p-6 transition">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white group-hover:text-[#E50914] transition">{g.name}</h2>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-[#B3B3B3]">{count}</span>
                </div>
                <p className="mt-2 text-xs text-[#B3B3B3] leading-relaxed">{g.description}</p>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}
