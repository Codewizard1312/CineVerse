"use client";

import { create } from "zustand";
import type { AuthSession, ProgressEntry, TitleItem, UserRatingEntry, ViewingProfile } from "@/types/cineverse";

export interface ToastItem {
  id: string;
  message: string;
  variant: "info" | "success" | "error";
}

interface CineVerseState {
  session: AuthSession | null;
  activeProfile: ViewingProfile | null;
  profiles: ViewingProfile[];
  watchlistIds: string[];
  ratings: Record<string, UserRatingEntry>;
  progress: ProgressEntry[];
  selectedModalTitle: TitleItem | null;
  toasts: ToastItem[];
  hydrated: boolean;

  setSessionData: (data: {
    session: AuthSession;
    activeProfile: ViewingProfile;
    profiles: ViewingProfile[];
  }) => void;
  setWatchlistIds: (ids: string[]) => void;
  toggleWatchlistLocal: (titleId: string) => boolean;
  setRatings: (list: UserRatingEntry[]) => void;
  upsertRatingLocal: (entry: UserRatingEntry) => void;
  setProgress: (items: ProgressEntry[]) => void;
  openDetailModal: (title: TitleItem | null) => void;
  pushToast: (message: string, variant?: ToastItem["variant"]) => void;
  dismissToast: (id: string) => void;
  markHydrated: () => void;
}

export const useCineVerseStore = create<CineVerseState>((set, get) => ({
  session: null,
  activeProfile: null,
  profiles: [],
  watchlistIds: [],
  ratings: {},
  progress: [],
  selectedModalTitle: null,
  toasts: [],
  hydrated: false,

  setSessionData: ({ session, activeProfile, profiles }) =>
    set({ session, activeProfile, profiles }),

  setWatchlistIds: (ids) => set({ watchlistIds: ids }),

  toggleWatchlistLocal: (titleId) => {
    const current = get().watchlistIds;
    const exists = current.includes(titleId);
    const next = exists ? current.filter((id) => id !== titleId) : [...current, titleId];
    set({ watchlistIds: next });
    return !exists;
  },

  setRatings: (list) => {
    const map: Record<string, UserRatingEntry> = {};
    for (const r of list) map[r.titleId] = r;
    set({ ratings: map });
  },

  upsertRatingLocal: (entry) =>
    set((s) => ({ ratings: { ...s.ratings, [entry.titleId]: entry } })),

  setProgress: (items) => set({ progress: items }),

  openDetailModal: (title) => set({ selectedModalTitle: title }),

  pushToast: (message, variant = "info") => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, message, variant }] }));
    setTimeout(() => get().dismissToast(id), 3200);
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  markHydrated: () => set({ hydrated: true }),
}));
