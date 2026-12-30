import { TITLES_PART_A } from "./catalogue-a";
import { TITLES_PART_B } from "./catalogue-b";
import type { TitleItem } from "@/types/cineverse";

export const SEED_TITLES: TitleItem[] = [...TITLES_PART_A, ...TITLES_PART_B];

export const ALL_LANGUAGES = Array.from(
  new Map(SEED_TITLES.map((t) => [t.originalLanguage, t.languageLabel])).entries()
).map(([code, label]) => ({ code, label }));

export const POPULAR_SEARCHES = [
  "Tears of Steel",
  "Sintel",
  "Sci-Fi",
  "Mumbai",
  "Anime",
  "Documentary",
  "Korean Drama",
  "Kids",
];
