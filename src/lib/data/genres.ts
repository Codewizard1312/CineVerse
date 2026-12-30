import type { Genre } from "@/types/cineverse";

export const GENRES: Genre[] = [
  { slug: "action-adventure", name: "Action & Adventure", description: "High-stakes journeys, bold heroes, and kinetic storytelling.", isKidsSafe: false },
  { slug: "sci-fi", name: "Science Fiction", description: "Speculative futures, deep space, AI frontiers, and neon worlds.", isKidsSafe: false },
  { slug: "thriller-mystery", name: "Thriller & Mystery", description: "Edge-of-your-seat suspense, neo-noir investigations, and twists.", isKidsSafe: false },
  { slug: "drama", name: "Drama", description: "Intimate human stories, acclaimed performances, and quiet tension.", isKidsSafe: false },
  { slug: "documentary", name: "Documentaries", description: "Real-world science, wildlife, nature, and cultural explorations.", isKidsSafe: true },
  { slug: "comedy", name: "Comedies", description: "Lighthearted humor, sharp wit, and feel-good ensemble stories.", isKidsSafe: true },
  { slug: "anime", name: "Anime", description: "Stylized animated cinema spanning fantasy, slice-of-life, and sci-fi.", isKidsSafe: false },
  { slug: "kids-family", name: "Kids & Family", description: "Age-appropriate adventures, animation, and wholesome wonders.", isKidsSafe: true },
  { slug: "bollywood", name: "Bollywood", description: "Vibrant Indian cinema, regional epics, and contemporary drama.", isKidsSafe: false },
  { slug: "k-drama", name: "Korean Drama", description: "Emotional Seoul dramas, slow-burn mysteries, and modern romance.", isKidsSafe: false },
  { slug: "fantasy", name: "Fantasy", description: "Mythic realms, ancient magic, and breathtaking creature design.", isKidsSafe: true },
  { slug: "history", name: "History", description: "Stories inspired by bygone eras, architecture, and human resilience.", isKidsSafe: true },
];
