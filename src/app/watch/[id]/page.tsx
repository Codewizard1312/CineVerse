import { notFound } from "next/navigation";
import { VideoPlayer } from "@/components/player/VideoPlayer";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export default async function WatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ep?: string }>;
}) {
  const { id } = await params;
  const { ep } = await searchParams;
  const store = getStore();
  const title = store.titles.find((t) => t.id === id || t.slug === id);
  if (!title) notFound();

  const session = await getServerSession();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);

  // Resolve TV episode if provided
  const allEpisodes = (title.seasons ?? []).flatMap((s) => s.episodes);
  const episode = ep ? allEpisodes.find((e) => e.id === ep) ?? null : allEpisodes[0] ?? null;
  const epIndex = episode ? allEpisodes.findIndex((e) => e.id === episode.id) : -1;
  const nextEp = epIndex >= 0 && epIndex < allEpisodes.length - 1 ? allEpisodes[epIndex + 1] : null;

  const primarySource = episode?.playbackSource ?? title.playbackSources[0];
  const fallbackSource = title.playbackSources[1];
  if (!primarySource) notFound();

  const progKey = `${profile.id}:${title.id}:${episode?.id ?? ""}`;
  const saved = store.progress.get(progKey);

  return (
    <main className="bg-black min-h-screen">
      <VideoPlayer
        title={title}
        source={primarySource}
        fallbackSource={fallbackSource}
        episode={episode}
        nextEpisodeHref={nextEp ? `/watch/${title.id}?ep=${encodeURIComponent(nextEp.id)}` : null}
        initialPosition={saved?.positionSeconds ?? 0}
      />
    </main>
  );
}
