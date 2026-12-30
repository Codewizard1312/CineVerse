import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CatalogueBrowser } from "@/components/movies/CatalogueBrowser";
import { getStore } from "@/lib/data/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Trending" };

export default function TrendingPage() {
  const trending = getStore().titles.filter((t) => t.isPublished && t.isTrending).sort((a, b) => b.popularityScore - a.popularityScore);
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <CatalogueBrowser heading="Trending Now" subtitle="Most-watched demo films, open-license releases, and audience favorites ranked by popularity score." titles={trending} />
      </main>
      <Footer />
    </>
  );
}
