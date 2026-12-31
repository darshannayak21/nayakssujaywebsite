"use client";

import React, { useEffect, useRef, useState } from "react";
import { VolumeX } from "lucide-react";

const MUSIC_TARGET_VOL = 0.18;
const WAVES_TARGET_VOL = 0.09;

/**
 * Real recorded coastal hotel soundscape using native HTML5 <audio>.
 * - Works reliably on iPhone Safari, Android Chrome, and Desktop browsers.
 * - Combines Mixkit "Serene View" (warm chillout music) with real recorded sea waves.
 * - Uses preload="none" so initial page load stays fast (0 KB fetched until user taps).
 */
export function AmbientMusic() {
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const wavesRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const stopFade = () => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const fadeTo = (
    musicTarget: number,
    wavesTarget: number,
    durationMs: number,
    onDone?: () => void
  ) => {
    stopFade();
    const music = musicRef.current;
    const waves = wavesRef.current;
    if (!music || !waves) {
      onDone?.();
      return;
    }

    const startMusic = music.volume;
    const startWaves = waves.volume;
    const startTime = performance.now();

    fadeTimerRef.current = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - startTime) / durationMs);
      const ease = 1 - Math.pow(1 - t, 3);
      try {
        music.volume = startMusic + (musicTarget - startMusic) * ease;
        waves.volume = startWaves + (wavesTarget - startWaves) * ease;
      } catch {
        // On iOS Safari, audio.volume is read-only and controlled by hardware volume buttons
      }
      if (t >= 1) {
        stopFade();
        onDone?.();
      }
    }, 40);
  };

  const toggle = () => {
    const music = musicRef.current;
    const waves = wavesRef.current;
    if (!music || !waves) return;

    if (!playing) {
      stopFade();
      try {
        music.volume = MUSIC_TARGET_VOL * 0.25;
        waves.volume = WAVES_TARGET_VOL * 0.25;
      } catch {
        // iOS read-only volume
      }

      // Call play() synchronously inside the tap gesture so mobile browsers always allow playback
      const p1 = music.play();
      const p2 = waves.play();

      Promise.allSettled([p1, p2]).then((results) => {
        const anyStarted = results.some((r) => r.status === "fulfilled");
        if (anyStarted) {
          setPlaying(true);
          fadeTo(MUSIC_TARGET_VOL, WAVES_TARGET_VOL, 650);
        }
      });
    } else {
      setPlaying(false);
      fadeTo(0, 0, 320, () => {
        music.pause();
        waves.pause();
      });
    }
  };

  useEffect(() => {
    const music = musicRef.current;
    const waves = wavesRef.current;
    return () => {
      stopFade();
      music?.pause();
      waves?.pause();
    };
  }, []);

  return (
    <>
      <audio
        ref={musicRef}
        src="/audio/serene-view.mp3"
        loop
        preload="none"
        playsInline
        aria-hidden="true"
      />
      <audio
        ref={wavesRef}
        src="/audio/sea-waves.mp3"
        loop
        preload="none"
        playsInline
        aria-hidden="true"
      />

      <button
        type="button"
        data-sound-pill
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Mute ambient music" : "Play ambient music"}
        title={playing ? "Mute music & waves" : "Play music & waves"}
        className="fixed bottom-[max(86px,calc(env(safe-area-inset-bottom)+70px))] left-4 z-[60] flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[#14110F]/14 bg-[#FAF6F1]/88 px-3 font-sans text-[10px] font-medium tracking-[0.18em] text-[#14110F] uppercase shadow-[0_8px_24px_rgba(14,14,14,0.14)] backdrop-blur-md transition-colors duration-300 hover:border-[#E3593C]/50 hover:text-[#E3593C] focus-visible:outline-[#E3593C] lg:bottom-6 lg:left-6"
      >
        {playing ? (
          <span className="flex h-3 items-end gap-[2.5px]" aria-hidden="true">
            <span data-sound-bar className="h-[5px] w-[2px] animate-pulse rounded-full bg-[#E3593C]" />
            <span data-sound-bar className="h-[11px] w-[2px] animate-pulse rounded-full bg-[#E3593C] [animation-delay:160ms]" />
            <span data-sound-bar className="h-[7px] w-[2px] animate-pulse rounded-full bg-[#E3593C] [animation-delay:320ms]" />
          </span>
        ) : (
          <VolumeX className="h-3.5 w-3.5 opacity-70" strokeWidth={1.7} aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{playing ? "Sound on" : "Sound"}</span>
      </button>
    </>
  );
}
