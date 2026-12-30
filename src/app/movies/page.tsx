import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CatalogueBrowser } from "@/components/movies/CatalogueBrowser";
import { getStore } from "@/lib/data/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Movies" };

export default function MoviesPage() {
  const movies = getStore().titles.filter((t) => t.isPublished && t.contentType === "movie");
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <CatalogueBrowser heading="Movies" subtitle="Explore full-length open-license films and curated cinema previews across Sci-Fi, Bollywood, Thriller, Documentaries, and more." titles={movies} />
      </main>
      <Footer />
    </>
  );
}
