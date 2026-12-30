"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Hls from "hls.js";
import {
  ArrowLeft, Maximize, Minimize, Pause, PictureInPicture2, Play,
  RotateCcw, RotateCw, Settings, SkipForward, Subtitles, Volume2, VolumeX, Loader2, AlertTriangle,
} from "lucide-react";
import type { Episode, PlaybackSource, TitleItem } from "@/types/cineverse";
import { cn, formatTime } from "@/lib/utils";
import { useCineVerseStore } from "@/store/useCineVerseStore";

interface VideoPlayerProps {
  title: TitleItem;
  source: PlaybackSource;
  fallbackSource?: PlaybackSource;
  episode?: Episode | null;
  nextEpisodeHref?: string | null;
  initialPosition?: number;
}

export function VideoPlayer({
  title,
  source,
  fallbackSource,
  episode,
  nextEpisodeHref,
  initialPosition = 0,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [activeSource, setActiveSource] = useState<PlaybackSource>(source);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [subtitlesOn, setSubtitlesOn] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [qualities, setQualities] = useState<{ index: number; label: string }[]>([]);
  const [selectedQuality, setSelectedQuality] = useState(-1); // -1 = auto
  const [resumedBanner, setResumedBanner] = useState(false);

  const pushToast = useCineVerseStore((s) => s.pushToast);
  const episodeId = episode?.id ?? null;

  const saveProgress = useCallback(
    async (pos: number, dur: number) => {
      if (!Number.isFinite(pos) || !Number.isFinite(dur) || dur <= 0 || pos < 2) return;
      try {
        await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            titleId: title.id,
            episodeId,
            positionSeconds: Math.round(pos),
            durationSeconds: Math.round(dur),
          }),
        });
      } catch {
        // Silent best-effort sync
      }
    },
    [title.id, episodeId]
  );

  // Initialize HLS.js or native HTML5 MP4
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setErrorMsg(null);
    setBuffering(true);
    setQualities([]);
    setSelectedQuality(-1);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const seekToInitial = () => {
      if (initialPosition > 5 && video.duration && initialPosition < video.duration - 10) {
        video.currentTime = initialPosition;
        setResumedBanner(true);
        setTimeout(() => setResumedBanner(false), 3500);
      }
    };

    if (activeSource.sourceType === "hls" && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });
      hlsRef.current = hls;
      hls.loadSource(activeSource.url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
        setBuffering(false);
        const lvls = data.levels.map((l, idx) => ({
          index: idx,
          label: l.height ? `${l.height}p` : `Level ${idx + 1}`,
        }));
        setQualities(lvls);
        seekToInitial();
      });
      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          hls.startLoad();
        } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError();
        } else {
          setErrorMsg("Adaptive stream failed to load.");
          setBuffering(false);
          fetch("/api/analytics/event", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ eventType: "playback_error", titleId: title.id }),
          }).catch(() => {});
        }
      });
    } else {
      video.src = activeSource.url;
      video.addEventListener("loadedmetadata", seekToInitial, { once: true });
    }

    // Record playback start event
    fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "playback_start", titleId: title.id, metadata: { sourceType: activeSource.sourceType } }),
    }).catch(() => {});

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [activeSource, initialPosition, title.id]);

  // Periodic progress save every 10s while playing
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const v = videoRef.current;
      if (v) saveProgress(v.currentTime, v.duration);
    }, 10_000);
    return () => clearInterval(id);
  }, [playing, saveProgress]);

  // Controls auto-hide
  const showControlsTemporarily = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (playing) {
      hideTimerRef.current = setTimeout(() => setControlsVisible(false), 3200);
    }
  }, [playing]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => setErrorMsg("Press Play again or verify browser autoplay policy."));
    } else {
      v.pause();
      saveProgress(v.currentTime, v.duration);
    }
  }, [saveProgress]);

  const seekBy = useCallback((delta: number) => {
    const v = videoRef.current;
    if (!v || !Number.isFinite(v.duration)) return;
    v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + delta));
    showControlsTemporarily();
  }, [showControlsTemporarily]);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.().catch(() => {});
      setFullscreen(true);
    } else {
      await document.exitFullscreen?.().catch(() => {});
      setFullscreen(false);
    }
  }, []);

  const togglePiP = async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await v.requestPictureInPicture?.();
    } catch {
      pushToast("Picture-in-Picture is not supported on this browser", "info");
    }
  };

  // Toggle WebVTT text tracks
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    for (let i = 0; i < v.textTracks.length; i++) {
      v.textTracks[i].mode = subtitlesOn ? "showing" : "hidden";
    }
  }, [subtitlesOn, activeSource]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === " " || e.key.toLowerCase() === "k") { e.preventDefault(); togglePlay(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); seekBy(-10); }
      else if (e.key === "ArrowRight") { e.preventDefault(); seekBy(10); }
      else if (e.key.toLowerCase() === "m") { setMuted((m) => !m); }
      else if (e.key.toLowerCase() === "f") { toggleFullscreen(); }
      else if (e.key.toLowerCase() === "c") { setSubtitlesOn((s) => !s); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, seekBy, toggleFullscreen]);

  const handleQualityChange = (idx: number) => {
    setSelectedQuality(idx);
    if (hlsRef.current) hlsRef.current.currentLevel = idx;
    setSettingsOpen(false);
  };

  const handleSpeedChange = (s: number) => {
    setSpeed(s);
    if (videoRef.current) videoRef.current.playbackRate = s;
  };

  const handleRetryFallback = () => {
    if (fallbackSource && activeSource.url !== fallbackSource.url) {
      setActiveSource(fallbackSource);
      pushToast("Switched to fallback preview stream", "info");
    } else {
      setActiveSource({ ...activeSource });
    }
  };

  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[100dvh] bg-black overflow-hidden select-none group"
      onMouseMove={showControlsTemporarily}
      onClick={showControlsTemporarily}
    >
      <video
        ref={videoRef}
        className="w-full h-full object-contain bg-black"
        poster={episode?.thumbnailUrl || title.backdropUrl}
        playsInline
        crossOrigin="anonymous"
        muted={muted}
        onClick={(e) => { e.stopPropagation(); togglePlay(); }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onWaiting={() => setBuffering(true)}
        onCanPlay={() => setBuffering(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          e.currentTarget.volume = volume;
          e.currentTarget.playbackRate = speed;
        }}
        onEnded={(e) => {
          saveProgress(e.currentTarget.duration, e.currentTarget.duration);
          fetch("/api/analytics/event", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ eventType: "playback_complete", titleId: title.id }),
          }).catch(() => {});
        }}
        onError={() => {
          setBuffering(false);
          setErrorMsg("This stream could not be played. Try the fallback source or check your connection.");
        }}
      >
        {activeSource.subtitleUrl ? (
          <track kind="subtitles" src={activeSource.subtitleUrl} srcLang="en" label={activeSource.subtitleLabel || "English"} default={subtitlesOn} />
        ) : null}
      </video>

      {/* Buffering spinner */}
      {buffering && !errorMsg ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-[#E50914]" />
        </div>
      ) : null}

      {/* Error recovery overlay */}
      {errorMsg ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/85 p-6">
          <div className="max-w-md rounded-lg border border-white/15 bg-[#141414] p-6 text-center space-y-4">
            <AlertTriangle className="h-10 w-10 text-[#E50914] mx-auto" />
            <h2 className="text-lg font-bold text-white">Playback Interrupted</h2>
            <p className="text-sm text-[#B3B3B3]">{errorMsg}</p>
            <div className="flex justify-center gap-3">
              <button type="button" onClick={handleRetryFallback} className="rounded-sm bg-[#E50914] hover:bg-[#B20710] px-5 py-2 text-sm font-bold text-white">
                {fallbackSource && activeSource.url !== fallbackSource.url ? "Switch to Fallback" : "Retry"}
              </button>
              <Link href={`/title/${title.id}`} className="rounded-sm border border-white/25 px-5 py-2 text-sm font-semibold text-white">
                Back to Details
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* Resumed toast banner */}
      {resumedBanner ? (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 rounded-full bg-black/80 border border-white/20 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
          Resumed from {formatTime(initialPosition)}
        </div>
      ) : null}

      {/* Top overlay bar */}
      <div
        className={cn(
          "absolute top-0 inset-x-0 z-20 flex items-center justify-between px-4 sm:px-8 py-4 bg-gradient-to-b from-black/95 via-black/65 to-transparent transition-opacity duration-300",
          controlsVisible ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Link href={title.contentType === "tv" ? `/tv/${title.id}` : `/title/${title.id}`} className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 hover:bg-white/15 text-white transition" aria-label="Back to title details">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-lg font-bold text-white truncate">
              {title.title}{episode ? ` — S${episode.seasonNumber}E${episode.episodeNumber}: ${episode.name}` : ""}
            </h1>
            <p className="text-[11px] text-[#B3B3B3] truncate">
              {activeSource.qualityLabel} • {activeSource.licenseNote}
            </p>
          </div>
        </div>
        <span className={cn("hidden sm:inline-block rounded-sm px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider", activeSource.isFullFeature ? "bg-emerald-600/80 text-white" : "bg-amber-500/20 text-amber-300 border border-amber-400/40")}>
          {activeSource.isFullFeature ? "Full Open Stream" : "Preview / Trailer Only"}
        </span>
      </div>

      {/* Center play trigger when paused */}
      {!playing && !buffering && !errorMsg ? (
        <button
          type="button"
          onClick={togglePlay}
          className="absolute inset-0 m-auto h-20 w-20 flex items-center justify-center rounded-full bg-[#E50914]/90 hover:bg-[#E50914] text-white shadow-[0_0_50px_rgba(229,9,20,0.6)] transition z-10"
          aria-label="Play video"
        >
          <Play className="h-9 w-9 fill-current ml-1" />
        </button>
      ) : null}

      {/* Bottom controls */}
      <div
        className={cn(
          "absolute bottom-0 inset-x-0 z-20 px-4 sm:px-8 pb-5 pt-20 bg-gradient-to-t from-black via-black/75 to-transparent transition-opacity duration-300",
          controlsVisible ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrub bar */}
        <div className="flex items-center gap-3 mb-3">
          <span className="text-[11px] font-mono text-white/85 w-12">{formatTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.5}
            value={currentTime}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (videoRef.current) videoRef.current.currentTime = val;
              setCurrentTime(val);
            }}
            className="flex-1 h-1.5 accent-[#E50914] cursor-pointer rounded-full bg-white/25"
            style={{ background: `linear-gradient(to right, #E50914 ${pct}%, rgba(255,255,255,0.25) ${pct}%)` }}
            aria-label="Seek timeline"
          />
          <span className="text-[11px] font-mono text-white/65 w-12 text-right">{formatTime(duration)}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button type="button" onClick={togglePlay} className="p-2 text-white hover:text-[#E50914] transition" aria-label={playing ? "Pause" : "Play"}>
              {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
            </button>
            <button type="button" onClick={() => seekBy(-10)} className="p-2 text-white/85 hover:text-white transition" aria-label="Rewind 10 seconds">
              <RotateCcw className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => seekBy(10)} className="p-2 text-white/85 hover:text-white transition" aria-label="Forward 10 seconds">
              <RotateCw className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setMuted((m) => !m)} className="p-2 text-white/85 hover:text-white" aria-label={muted ? "Unmute" : "Mute"}>
                {muted || volume === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setVolume(val);
                  setMuted(val === 0);
                  if (videoRef.current) videoRef.current.volume = val;
                }}
                className="hidden sm:block w-20 h-1 accent-white cursor-pointer"
                aria-label="Volume"
              />
            </div>

            {nextEpisodeHref ? (
              <Link href={nextEpisodeHref} className="hidden md:inline-flex items-center gap-1.5 rounded-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition ml-2">
                <SkipForward className="h-3.5 w-3.5" /> Next Episode
              </Link>
            ) : null}
          </div>

          <div className="relative flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSubtitlesOn((s) => !s)}
              className={cn("p-2 rounded transition", subtitlesOn ? "text-[#E50914] bg-white/10" : "text-white/85 hover:text-white")}
              aria-label="Toggle subtitles"
              title="Subtitles (C)"
            >
              <Subtitles className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen((o) => !o)}
              className="p-2 text-white/85 hover:text-white transition"
              aria-label="Playback settings"
            >
              <Settings className="h-5 w-5" />
            </button>

            {settingsOpen ? (
              <div className="absolute bottom-12 right-8 w-52 rounded-md border border-white/15 bg-[#141414]/95 p-3 shadow-2xl backdrop-blur-lg space-y-3 text-xs">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#808080] mb-1.5">Speed</p>
                  <div className="flex flex-wrap gap-1">
                    {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                      <button key={s} type="button" onClick={() => handleSpeedChange(s)} className={cn("rounded px-2 py-1", speed === s ? "bg-[#E50914] text-white" : "bg-white/10 text-[#B3B3B3] hover:text-white")}>
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>
                {qualities.length > 0 ? (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#808080] mb-1.5">Quality (HLS)</p>
                    <div className="flex flex-col gap-1">
                      <button type="button" onClick={() => handleQualityChange(-1)} className={cn("text-left rounded px-2 py-1", selectedQuality === -1 ? "bg-[#E50914] text-white" : "hover:bg-white/10 text-[#B3B3B3]")}>Auto (ABR)</button>
                      {qualities.map((q) => (
                        <button key={q.index} type="button" onClick={() => handleQualityChange(q.index)} className={cn("text-left rounded px-2 py-1", selectedQuality === q.index ? "bg-[#E50914] text-white" : "hover:bg-white/10 text-[#B3B3B3]")}>
                          {q.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            <button type="button" onClick={togglePiP} className="hidden sm:block p-2 text-white/85 hover:text-white" aria-label="Picture in Picture">
              <PictureInPicture2 className="h-5 w-5" />
            </button>

            <button type="button" onClick={toggleFullscreen} className="p-2 text-white/85 hover:text-white" aria-label="Toggle fullscreen">
              {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
