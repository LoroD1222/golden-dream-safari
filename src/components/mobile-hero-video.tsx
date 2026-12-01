"use client";

import {useRef, useState, useSyncExternalStore} from "react";

const playbackQuery = "(max-width: 700px) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(playbackQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function shouldPlay() {
  const {connection} = navigator as Navigator & {connection?: {saveData?: boolean}};
  return !connection?.saveData && window.matchMedia(playbackQuery).matches;
}

export function MobileHeroVideo({poster}: {poster: string}) {
  const canPlay = useSyncExternalStore(subscribe, shouldPlay, () => false);

  return canPlay ? <SafariClip poster={poster}/> : null;
}

function SafariClip({poster}: {poster: string}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  function togglePlayback() {
    const clip = video.current;
    if (!clip) return;
    if (clip.paused) {
      void clip.play().catch(() => setPlaying(false));
    } else {
      clip.pause();
    }
  }

  if (failed) return null;

  return <>
    <video
      ref={video}
      className="home-hero__video"
      aria-hidden="true"
      src="/videos/serengeti-giraffes-mobile.mp4"
      poster={poster}
      autoPlay
      loop
      muted
      playsInline
      preload="none"
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onError={() => setFailed(true)}
    />
    <button className="home-hero__playback" type="button" onClick={togglePlayback}
      aria-label={playing ? "Pause safari video" : "Play safari video"}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
        <path d={playing ? "M6 4h4v16H6zm8 0h4v16h-4z" : "M7 4v16l13-8z"}/>
      </svg>
    </button>
  </>;
}
