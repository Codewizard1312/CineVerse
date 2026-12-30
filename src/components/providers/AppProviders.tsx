"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useCineVerseStore } from "@/store/useCineVerseStore";
import { ToastViewport } from "@/components/ui/ToastViewport";
import { TitleDetailModal } from "@/components/movies/TitleDetailModal";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, refetchOnWindowFocus: false },
        },
      })
  );

  const setSessionData = useCineVerseStore((s) => s.setSessionData);
  const setWatchlistIds = useCineVerseStore((s) => s.setWatchlistIds);
  const setRatings = useCineVerseStore((s) => s.setRatings);
  const setProgress = useCineVerseStore((s) => s.setProgress);
  const markHydrated = useCineVerseStore((s) => s.markHydrated);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const [sessRes, wlRes, rtRes, prRes] = await Promise.all([
          fetch("/api/auth/session"),
          fetch("/api/watchlist"),
          fetch("/api/ratings"),
          fetch("/api/progress"),
        ]);
        if (!active) return;
        if (sessRes.ok) {
          const data = await sessRes.json();
          setSessionData({
            session: data.session,
            activeProfile: data.activeProfile,
            profiles: data.profiles ?? [],
          });
        }
        if (wlRes.ok) {
          const data = await wlRes.json();
          setWatchlistIds(data.titleIds ?? []);
        }
        if (rtRes.ok) {
          const data = await rtRes.json();
          setRatings(data.ratings ?? []);
        }
        if (prRes.ok) {
          const data = await prRes.json();
          setProgress(data.items ?? []);
        }
      } catch {
        // Non-fatal; app remains browsable in guest mode
      } finally {
        if (active) markHydrated();
      }
    }
    bootstrap();
    return () => { active = false; };
  }, [setSessionData, setWatchlistIds, setRatings, setProgress, markHydrated]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <TitleDetailModal />
      <ToastViewport />
    </QueryClientProvider>
  );
}
