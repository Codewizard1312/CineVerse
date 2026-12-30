import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CatalogueBrowser } from "@/components/movies/CatalogueBrowser";
import { GENRES } from "@/lib/data/genres";
import { getStore } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export default async function GenreDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const genre = GENRES.find((g) => g.slug === slug);
  if (!genre) notFound();
  const titles = getStore().titles.filter((t) => t.isPublished && t.genres.includes(genre.name));
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <CatalogueBrowser heading={genre.name} subtitle={genre.description} titles={titles} />
      </main>
      <Footer />
    </>
  );
}
