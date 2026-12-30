import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ContentRow } from "@/components/movies/ContentRow";
import { getStore } from "@/lib/data/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "New & Popular" };

export default function NewPopularPage() {
  const all = getStore().titles.filter((t) => t.isPublished);
  const top10 = all.filter((t) => t.top10Rank).sort((a, b) => (a.top10Rank ?? 99) - (b.top10Rank ?? 99));
  const recent = all.filter((t) => t.isRecentlyAdded).sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
  const acclaimed = all.filter((t) => t.ratingScore >= 8.2).sort((a, b) => b.ratingScore - a.ratingScore);
  return (
    <>
      <Navbar />
      <main className="flex-1 pt-28 pb-12 space-y-6">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-14">
          <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black text-white">New & Popular</h1>
          <p className="mt-2 text-sm text-[#B3B3B3]">Fresh arrivals, weekly charts, and the highest-rated stories on CineVerse.</p>
        </div>
        <ContentRow title="Top 10 in India" items={top10} showTop10 priority />
        <ContentRow title="Recently Added" items={recent} />
        <ContentRow title="Critically Acclaimed" items={acclaimed} />
      </main>
      <Footer />
    </>
  );
}
