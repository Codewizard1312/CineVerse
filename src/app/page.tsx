import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StreamingHome } from "@/components/home/StreamingHome";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";
import { generateRecommendations } from "@/lib/recommendations/engine";
import { isKidsSafeRating } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getServerSession();
  const store = getStore();
  const profile = getActiveProfileOrDefault(
    session.isAuthenticated ? session.userId : null,
    session.activeProfileId
  );

  const visibleTitles = store.titles.filter(
    (t) => t.isPublished && (!profile.isKids || isKidsSafeRating(t.ageRating))
  );

  const recommended = generateRecommendations({
    catalogue: visibleTitles,
    profile,
    history: store.history.filter((h) => h.profileId === profile.id),
    ratings: Array.from(store.ratings.values()).filter((r) => r.profileId === profile.id),
    watchlistIds: Array.from(store.watchlists.get(profile.id) ?? []),
    limit: 12,
  });

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <StreamingHome titles={visibleTitles} recommended={recommended} kidsOnly={profile.isKids} />
      </main>
      <Footer />
    </>
  );
}
