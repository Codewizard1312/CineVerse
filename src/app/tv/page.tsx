import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CatalogueBrowser } from "@/components/movies/CatalogueBrowser";
import { getStore } from "@/lib/data/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "TV Shows" };

export default function TvPage() {
  const shows = getStore().titles.filter((t) => t.isPublished && t.contentType === "tv");
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <CatalogueBrowser heading="TV Shows" subtitle="Multi-season originals, Korean dramas, anime series, and investigative thrillers with episode tracking." titles={shows} />
      </main>
      <Footer />
    </>
  );
}
