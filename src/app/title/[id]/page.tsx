import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { TitleActions } from "@/components/movies/TitleActions";
import { SeasonEpisodeBrowser } from "@/components/movies/SeasonEpisodeBrowser";
import { ContentRow } from "@/components/movies/ContentRow";
import { getStore } from "@/lib/data/store";
import { getSimilarTitles } from "@/lib/recommendations/engine";
import { formatRuntime, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TitleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = getStore();
  const title = store.titles.find((t) => t.id === id || t.slug === id);
  if (!title) notFound();
  const similar = getSimilarTitles(store.titles, title.id, 8);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#080808]">
        {/* Cinematic Hero Header */}
        <section className="relative min-h-[62vh] flex items-end overflow-hidden pt-24 pb-12">
          <Image src={title.backdropUrl} alt={title.title} fill priority sizes="100vw" className="object-cover object-[65%_25%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/35 to-[#080808]/45" />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-14 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
              <span className="rounded-sm bg-[#E50914] px-2.5 py-0.5 text-white">{title.contentType === "tv" ? "TV Series" : "Film"}</span>
              <span className={cn("rounded-sm border px-2.5 py-0.5", title.availabilityType === "open_license" ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : title.availabilityType === "full_stream" ? "border-sky-400/50 bg-sky-500/15 text-sky-300" : "border-amber-400/50 bg-amber-500/15 text-amber-300")}>
                {title.availabilityType === "open_license" ? "Open License • Full Stream" : title.availabilityType === "full_stream" ? "Demo Stream Available" : "Trailer / Preview Only"}
              </span>
            </div>
            <h1 className="font-[family-name:var(--font-manrope)] text-4xl sm:text-6xl font-black text-white tracking-tight">{title.title}</h1>
            {title.tagline ? <p className="text-base italic text-[#D4D4D4]">“{title.tagline}”</p> : null}
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#E5E5E5]">
              <span className="text-emerald-400 font-bold">★ {title.ratingScore.toFixed(1)} / 10</span>
              <span>{title.releaseDate}</span>
              <span className="border border-white/30 px-1.5 py-0.5 rounded text-[11px]">{title.ageRating}</span>
              <span>{title.contentType === "tv" ? `${title.seasons?.length ?? 1} Season(s)` : formatRuntime(title.runtimeMinutes)}</span>
              <span>{title.languageLabel}</span>
              <span>{title.productionCountry}</span>
            </div>
            <p className="max-w-2xl text-sm sm:text-base text-[#D4D4D4] leading-relaxed">{title.synopsis}</p>
            <TitleActions title={title} />
          </div>
        </section>

        {/* Details & Cast */}
        <section className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14 py-10 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 rounded-lg border border-white/10 bg-[#141414] p-6 text-sm">
            <div><h2 className="text-xs font-bold uppercase tracking-wider text-[#808080] mb-2">Director</h2><p className="text-white font-medium">{title.director}</p></div>
            <div><h2 className="text-xs font-bold uppercase tracking-wider text-[#808080] mb-2">Cast</h2><p className="text-[#D4D4D4]">{title.cast.join(", ")}</p></div>
            <div><h2 className="text-xs font-bold uppercase tracking-wider text-[#808080] mb-2">Genres</h2><div className="flex flex-wrap gap-1.5">{title.genres.map((g) => <Link key={g} href="/genres" className="rounded bg-white/10 hover:bg-white/20 px-2.5 py-1 text-xs text-white">{g}</Link>)}</div></div>
            <div className="md:col-span-3 border-t border-white/10 pt-4 text-xs text-[#808080]">
              <strong className="text-[#B3B3B3]">Licensing & Sources:</strong> {title.licenseAttribution} — {title.playbackSources.map((s) => `${s.qualityLabel} (${s.sourceType.toUpperCase()})`).join(" • ")}
            </div>
          </div>

          {title.seasons && title.seasons.length > 0 ? (
            <SeasonEpisodeBrowser titleId={title.id} seasons={title.seasons} />
          ) : null}
        </section>

        {similar.length > 0 ? <ContentRow title="Similar Titles (TF-IDF Cosine Match)" items={similar} /> : null}
      </main>
      <Footer />
    </>
  );
}
