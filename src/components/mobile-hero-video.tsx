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
    <button className="home-hero__playback" type="button" onClick={togglePlayback}>
      <span>{playing ? "Pause safari video" : "Play safari video"}</span>
    </button>
  </>;
}
