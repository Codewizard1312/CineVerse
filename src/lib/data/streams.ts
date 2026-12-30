import type { PlaybackSource } from "@/types/cineverse";

// Verified HTTP 200 open-license streaming sources (tested live via HEAD requests)
export const STREAMS = {
  tearsOfSteelHls: "https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8",
  bigBuckBunnyHls: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
  sintelFullMp4: "https://archive.org/download/Sintel/sintel-2048-surround_512kb.mp4",
  sintelTrailerMp4: "https://media.w3.org/2010/05/sintel/trailer.mp4",
  bunnyTrailerMp4: "https://media.w3.org/2010/05/bunny/trailer.mp4",
  w3cSampleMp4: "https://media.w3.org/2010/05/video/movie_300.mp4",
  appleBipBopHls: "https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8",
  natureFlowerMp4: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
} as const;

export const openHls = (id: string, url: string, licenseNote: string): PlaybackSource => ({
  id,
  sourceType: "hls",
  url,
  qualityLabel: "Adaptive HLS",
  subtitleUrl: "/demo/subtitles-en.vtt",
  subtitleLabel: "English",
  isFullFeature: true,
  licenseNote,
});

export const openMp4 = (id: string, url: string, licenseNote: string, isFullFeature = true): PlaybackSource => ({
  id,
  sourceType: "mp4",
  url,
  qualityLabel: isFullFeature ? "HD MP4" : "Preview MP4",
  subtitleUrl: "/demo/subtitles-en.vtt",
  subtitleLabel: "English",
  isFullFeature,
  licenseNote,
});
