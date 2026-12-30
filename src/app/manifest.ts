import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CineVerse — Intelligent OTT Streaming",
    short_name: "CineVerse",
    description: "Your World. Your Stories. Your Screen. Independent educational OTT streaming platform.",
    start_url: "/",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#E50914",
    orientation: "any",
    categories: ["entertainment", "video"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
