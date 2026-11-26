"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/* ========================================
  Types
======================================== */

interface GameBackgroundVideoProps {
  videoId?: string;
  posterSrc?: string;
  title?: string;
  className?: string;
}

interface YouTubePlayerEvent {
  target: YouTubePlayer;
  data: number;
}

interface YouTubePlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  destroy: () => void;
  getIframe: () => HTMLIFrameElement;
}

interface YouTubePlayerOptions {
  width?: string;
  height?: string;
  videoId?: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: (event: YouTubePlayerEvent) => void;
    onStateChange?: (event: YouTubePlayerEvent) => void;
    onError?: (event: YouTubePlayerEvent) => void;
    onAutoplayBlocked?: () => void;
  };
}

interface YouTubeAPI {
  Player: new (
    element: HTMLElement,
    options: YouTubePlayerOptions,
  ) => YouTubePlayer;

  PlayerState: {
    ENDED: number;
    PLAYING: number;
  };
}

declare global {
  interface Window {
    YT?: YouTubeAPI;
    onYouTubeIframeAPIReady?: () => void;
  }
}

type VideoStatus = "idle" | "loading" | "playing" | "error";

/* ========================================
  Constants
======================================== */

const DEFAULT_VIDEO_ID = process.env.NEXT_PUBLIC_DEFAULT_VIDEO_ID ?? "";

const DEFAULT_POSTER_SRC = "/images/game/game-poster.webp";

const DEFAULT_TITLE = "Tag Pach Gameplay";

const YOUTUBE_API_URL = "https://www.youtube.com/iframe_api";

const YOUTUBE_SCRIPT_ID = "youtube-iframe-api";

const VIDEO_LOAD_TIMEOUT = 30_000;

/* ========================================
  YouTube API Loader
======================================== */

let youtubeApiPromise: Promise<YouTubeAPI> | null = null;

function loadYouTubeAPI(): Promise<YouTubeAPI> {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("YouTube API is unavailable on the server."),
    );
  }

  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  if (youtubeApiPromise) {
    return youtubeApiPromise;
  }

  youtubeApiPromise = new Promise<YouTubeAPI>((resolve, reject) => {
    let settled = false;

    const existingScript =
      document.getElementById(YOUTUBE_SCRIPT_ID) ??
      document.querySelector<HTMLScriptElement>(
        `script[src="${YOUTUBE_API_URL}"]`,
      );

    const script =
      existingScript instanceof HTMLScriptElement
        ? existingScript
        : document.createElement("script");

    const previousCallback = window.onYouTubeIframeAPIReady;

    function cleanup() {
      window.clearTimeout(timeoutId);

      script.removeEventListener("error", handleScriptError);

      if (window.onYouTubeIframeAPIReady === handleReady) {
        window.onYouTubeIframeAPIReady = previousCallback;
      }
    }

    function handleReady() {
      if (settled) return;

      if (!window.YT?.Player) {
        handleFailure(new Error("YouTube IFrame API initialization failed."));
        return;
      }

      settled = true;
      cleanup();

      try {
        previousCallback?.();
      } catch (error) {
        console.error(
          "[GameBackgroundVideo] Previous YouTube callback failed:",
          error,
        );
      }

      resolve(window.YT);
    }

    function handleFailure(error: Error) {
      if (settled) return;

      settled = true;
      cleanup();

      if (!existingScript) {
        script.remove();
      }

      youtubeApiPromise = null;

      reject(error);
    }

    function handleScriptError() {
      handleFailure(new Error("Failed to load YouTube IFrame API."));
    }

    // API読み込みタイムアウト
    const timeoutId = window.setTimeout(() => {
      handleFailure(new Error("YouTube IFrame API loading timed out."));
    }, VIDEO_LOAD_TIMEOUT);

    window.onYouTubeIframeAPIReady = handleReady;

    script.addEventListener("error", handleScriptError);

    if (!existingScript) {
      script.id = YOUTUBE_SCRIPT_ID;
      script.src = YOUTUBE_API_URL;
      script.async = true;

      document.head.appendChild(script);
    }
  });

  return youtubeApiPromise;
}

/* ========================================
  Component
======================================== */

export function GameBackgroundVideo({
  videoId = DEFAULT_VIDEO_ID,
  posterSrc = DEFAULT_POSTER_SRC,
  title = DEFAULT_TITLE,
  className = "",
}: GameBackgroundVideoProps) {
  /* --------------------------------------
    Refs
  -------------------------------------- */

  const containerRef = useRef<HTMLDivElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  const playerRef = useRef<YouTubePlayer | null>(null);
  const isVisibleRef = useRef(false);

  /* --------------------------------------
    State
  -------------------------------------- */

  const [shouldLoad, setShouldLoad] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [status, setStatus] = useState<VideoStatus>("idle");

  /* --------------------------------------
    Derived State
  -------------------------------------- */

  const hasValidVideoId = /^[a-zA-Z0-9_-]{11}$/.test(videoId);

  const hasError = status === "error";
  const isPlaying = status === "playing";

  /* ========================================
    Visibility Detection
  ======================================== */

  useEffect(() => {
    const container = containerRef.current;

    if (!container || !hasValidVideoId) {
      setShouldLoad(false);
      setIsVisible(false);
      isVisibleRef.current = false;
      setStatus("idle");
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let observer: IntersectionObserver | null = null;

    const updateVisibility = (visible: boolean) => {
      isVisibleRef.current = visible;
      setIsVisible(visible);
    };

    const observeVisibility = () => {
      observer?.disconnect();

      if (mediaQuery.matches) {
        updateVisibility(false);
        setShouldLoad(false);
        setStatus("idle");
        return;
      }

      if (!("IntersectionObserver" in window)) {
        updateVisibility(true);
        setShouldLoad(true);
        return;
      }

      observer = new IntersectionObserver(
        ([entry]) => {
          const visible = entry?.isIntersecting ?? false;

          updateVisibility(visible);

          if (visible) {
            setShouldLoad(true);
          }
        },
        {
          rootMargin: "200px 0px",
        },
      );

      observer.observe(container);
    };

    observeVisibility();

    const handleMotionChange = () => {
      if (mediaQuery.matches) {
        observer?.disconnect();

        updateVisibility(false);
        setShouldLoad(false);
        setStatus("idle");
      } else {
        observeVisibility();
      }
    };

    mediaQuery.addEventListener("change", handleMotionChange);

    return () => {
      observer?.disconnect();

      mediaQuery.removeEventListener("change", handleMotionChange);
    };
  }, [hasValidVideoId]);

  /* ========================================
    YouTube Player
  ======================================== */

  useEffect(() => {
    if (!shouldLoad || !hasValidVideoId) return;

    const container = playerContainerRef.current;

    if (!container) return;

    let isActive = true;
    let hasFailed = false;

    let player: YouTubePlayer | null = null;
    let timeoutId: number | undefined;

    setStatus("loading");

    /* --------------------------------------
      Player Cleanup
    -------------------------------------- */

    const destroyPlayer = () => {
      const currentPlayer = player;

      player = null;

      if (playerRef.current === currentPlayer) {
        playerRef.current = null;
      }

      try {
        currentPlayer?.destroy();
      } catch (error) {
        console.error("[GameBackgroundVideo] Player destroy failed:", error);
      }
    };

    /* --------------------------------------
      Timeout
    -------------------------------------- */

    const clearTimeoutId = () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
        timeoutId = undefined;
      }
    };

    /* --------------------------------------
      Error Handling
    -------------------------------------- */

    const handleError = (error: unknown) => {
      if (!isActive || hasFailed) return;

      hasFailed = true;

      clearTimeoutId();
      destroyPlayer();

      console.error("[GameBackgroundVideo] YouTube error:", error);

      setStatus("error");
    };

    const startTimeout = () => {
      timeoutId = window.setTimeout(() => {
        handleError(new Error("YouTube video loading timed out."));
      }, VIDEO_LOAD_TIMEOUT);
    };

    /* --------------------------------------
      Initialize Player
    -------------------------------------- */

    const initializePlayer = async () => {
      try {
        startTimeout();

        const YT = await loadYouTubeAPI();

        if (!isActive || hasFailed) return;

        const createdPlayer = new YT.Player(container, {
          width: "1280",
          height: "720",

          videoId,

          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            loop: 1,
            playlist: videoId,
            playsinline: 1,
            rel: 0,
            enablejsapi: 1,
            origin: window.location.origin,
          },

          events: {
            /* --------------------------------
              Player Ready
            -------------------------------- */

            onReady: (event) => {
              if (!isActive || hasFailed) return;

              const iframe = event.target.getIframe();

              iframe.setAttribute("title", title);
              iframe.setAttribute("tabindex", "-1");
              iframe.setAttribute("aria-hidden", "true");

              iframe.setAttribute(
                "allow",
                "autoplay; encrypted-media; picture-in-picture",
              );

              iframe.setAttribute(
                "referrerpolicy",
                "strict-origin-when-cross-origin",
              );

              iframe.className = `
                absolute
                left-1/2 top-1/2
                aspect-video
                h-full w-auto
                min-w-full
                max-w-none
                -translate-x-1/2
                -translate-y-1/2
                border-0
                pointer-events-none
              `;

              event.target.mute();

              if (isVisibleRef.current) {
                event.target.playVideo();
              } else {
                event.target.pauseVideo();
              }
            },

            /* --------------------------------
              Player State Change
            -------------------------------- */

            onStateChange: (event) => {
              if (!isActive || hasFailed) return;

              if (event.data === YT.PlayerState.PLAYING) {
                clearTimeoutId();
                setStatus("playing");
              }
            },

            /* --------------------------------
              Player Error
            -------------------------------- */

            onError: (event) => {
              handleError(new Error(`YouTube Player Error: ${event.data}`));
            },

            /* --------------------------------
              Autoplay Blocked
            -------------------------------- */

            onAutoplayBlocked: () => {
              handleError(new Error("YouTube autoplay was blocked."));
            },
          },
        });

        player = createdPlayer;

        if (isActive && !hasFailed) {
          playerRef.current = createdPlayer;
        } else {
          destroyPlayer();
        }
      } catch (error) {
        handleError(error);
      }
    };

    initializePlayer();

    /* --------------------------------------
      Effect Cleanup
    -------------------------------------- */

    return () => {
      isActive = false;

      clearTimeoutId();
      destroyPlayer();
    };
  }, [shouldLoad, videoId, title, hasValidVideoId]);

  /* ========================================
    Playback Control
  ======================================== */

  useEffect(() => {
    const player = playerRef.current;

    if (!player || status === "error") return;

    if (isVisible) {
      player.playVideo();
    } else {
      player.pauseVideo();
    }
  }, [isVisible, status]);

  /* ========================================
    Render
  ======================================== */

  return (
    <div
      ref={containerRef}
      className={`
        pointer-events-none
        absolute inset-0
        overflow-hidden
        bg-brand-dark
        ${className}
      `}
      aria-hidden="true"
    >
      {/* YouTube Player */}

      {shouldLoad && !hasError && (
        <div className="absolute inset-0 overflow-hidden">
          <div ref={playerContainerRef} className="absolute inset-0" />
        </div>
      )}

      {/* Poster */}

      {posterSrc && !isPlaying && (
        <Image
          src={posterSrc}
          alt=""
          fill
          sizes="100vw"
          className="z-10 object-cover"
        />
      )}
    </div>
  );
}
