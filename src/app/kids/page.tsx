import { ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CatalogueBrowser } from "@/components/movies/CatalogueBrowser";
import { getStore } from "@/lib/data/store";
import { isKidsSafeRating } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kids Mode" };

export default function KidsPage() {
  // Strict Kids Mode safety: only G, PG, TV-G, TV-Y. Unclassified/NR excluded by default.
  const kidsTitles = getStore().titles.filter((t) => t.isPublished && isKidsSafeRating(t.ageRating));
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-14 pt-24 -mb-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4" /> Safe Filtering Active • G / PG / TV-G / TV-Y Only
          </div>
        </div>
        <CatalogueBrowser heading="Kids & Family" subtitle="Age-appropriate animated adventures, nature documentaries, and wholesome cinema. Mature and unclassified titles are strictly excluded." titles={kidsTitles} />
      </main>
      <Footer />
    </>
  );
}
