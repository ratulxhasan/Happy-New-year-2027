import React, { useEffect, useRef } from 'react';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (volume: number) => void;
  loadVideoById: (videoId: string) => void;
  destroy: () => void;
  getVideoData?: () => { title?: string };
}

interface YTGlobal {
  Player: new (
    elementId: string | HTMLElement,
    options: {
      height?: string | number;
      width?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace(/^\//, '').split('/')[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (url.hostname.includes('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts');
      if (embedIdx !== -1 && parts[embedIdx + 1]) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    // Not a full URL
  }
  return null;
}

interface BackgroundYouTubeAudioProps {
  videoId: string;
  isPlaying: boolean;
  volume: number; // 0..1
  disabled: boolean; // true when custom MP3 audio is active
  onFallbackNeeded: () => void;
  onTitleDetected?: (title: string) => void;
}

let apiLoadPromise: Promise<void> | null = null;

function loadYouTubeIframeAPI(): Promise<void> {
  if (window.YT && window.YT.Player) {
    return Promise.resolve();
  }
  if (apiLoadPromise) return apiLoadPromise;

  apiLoadPromise = new Promise((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      resolve();
    };

    const existing = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return apiLoadPromise;
}

export const BackgroundYouTubeAudio: React.FC<BackgroundYouTubeAudioProps> = ({
  videoId,
  isPlaying,
  volume,
  disabled,
  onFallbackNeeded,
  onTitleDetected,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const readyRef = useRef<boolean>(false);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const volumeRef = useRef<number>(volume);
  const disabledRef = useRef<boolean>(disabled);
  const activeVideoIdRef = useRef<string>(videoId);

  isPlayingRef.current = isPlaying;
  volumeRef.current = volume;
  disabledRef.current = disabled;

  useEffect(() => {
    if (!videoId || disabled) return;
    let cancelled = false;

    void loadYouTubeIframeAPI().then(() => {
      if (cancelled || !containerRef.current || !window.YT?.Player) return;
      if (playerRef.current) return;

      const mountEl = document.createElement('div');
      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(mountEl);

      playerRef.current = new window.YT.Player(mountEl, {
        width: 1,
        height: 1,
        videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          loop: 1,
          modestbranding: 1,
          playsinline: 1,
          playlist: videoId,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            readyRef.current = true;
            event.target.setVolume(Math.round(volumeRef.current * 100));
            const title = event.target.getVideoData?.()?.title;
            if (title && onTitleDetected) {
              onTitleDetected(title);
            }
            if (isPlayingRef.current && !disabledRef.current) {
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            // 0 = ENDED -> seamlessly replay
            if (event.data === 0 && isPlayingRef.current && !disabledRef.current) {
              event.target.playVideo();
            }
            if (event.data === 1 && onTitleDetected) {
              const title = event.target.getVideoData?.()?.title;
              if (title) onTitleDetected(title);
            }
          },
          onError: () => {
            readyRef.current = false;
            onFallbackNeeded();
          },
        },
      });
    });

    return () => {
      cancelled = true;
    };
  }, [disabled, onFallbackNeeded, onTitleDetected, videoId]);

  // Switch video ID if user edits YouTube link
  useEffect(() => {
    if (
      readyRef.current &&
      playerRef.current &&
      videoId &&
      videoId !== activeVideoIdRef.current
    ) {
      activeVideoIdRef.current = videoId;
      playerRef.current.loadVideoById(videoId);
      if (!isPlaying || disabled) {
        playerRef.current.pauseVideo();
      }
    }
  }, [videoId, isPlaying, disabled]);

  // Sync play/pause
  useEffect(() => {
    if (!readyRef.current || !playerRef.current) return;
    if (disabled || !isPlaying) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.setVolume(Math.round(volume * 100));
      playerRef.current.playVideo();
    }
  }, [isPlaying, disabled, volume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore destroy errors
        }
        playerRef.current = null;
        readyRef.current = false;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed -left-[9999px] -top-[9999px] w-px h-px opacity-0 pointer-events-none overflow-hidden"
    />
  );
};
