"use client";

import React, { useEffect, useRef, useState } from "react";
import { VolumeX } from "lucide-react";

/**
 * Minimal, serene coastal ambient audio toggle (Web Audio API).
 * - Zero external MP3 fetches, zero copyright issues, zero 404 console errors.
 * - Plays a soft, warm tanpura-inspired drone (D3 / A3 / D4 / F#3) blended with
 *   a gentle slow-breathing ocean breeze swell (~11s LFO cycle).
 * - Starts paused to respect browser autoplay policies; fades smoothly on toggle.
 * - To swap in a custom track later, place an .mp3 in /public/audio/ and use an <audio loop> element.
 */
export function AmbientMusic() {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const [playing, setPlaying] = useState(false);

  const buildEngine = () => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    masterRef.current = master;

    // Gentle low-pass filter so the harmony stays velvety and never harsh
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 520;
    padFilter.Q.value = 0.6;
    padFilter.connect(master);

    // Warm harmonic tanpura-inspired chord (D major open fifth / soft third)
    const tones: { freq: number; gain: number; type: OscillatorType; detune: number }[] = [
      { freq: 146.83, gain: 0.22, type: "sine", detune: -2 }, // D3 (Sa)
      { freq: 146.83, gain: 0.08, type: "triangle", detune: 2 },
      { freq: 220.0, gain: 0.14, type: "sine", detune: 1.5 }, // A3 (Pa)
      { freq: 293.66, gain: 0.08, type: "sine", detune: -1.5 }, // D4 (Sa)
      { freq: 369.99, gain: 0.032, type: "sine", detune: 2.5 }, // F#4 warm shimmer
    ];

    tones.forEach(({ freq, gain, type, detune }) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      osc.detune.value = detune;

      const g = ctx.createGain();
      g.gain.value = gain;

      osc.connect(g);
      g.connect(padFilter);
      osc.start();
    });

    // Very slow breathing filter sweep (~12s cycle) for calm living motion
    const padLfo = ctx.createOscillator();
    padLfo.type = "sine";
    padLfo.frequency.value = 0.08;
    const padLfoGain = ctx.createGain();
    padLfoGain.gain.value = 140;
    padLfo.connect(padLfoGain);
    padLfoGain.connect(padFilter.frequency);
    padLfo.start();

    // Soft coastal ocean-breeze pink noise bed
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const waveFilter = ctx.createBiquadFilter();
    waveFilter.type = "lowpass";
    waveFilter.frequency.value = 340;
    waveFilter.Q.value = 0.4;

    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.09;

    // Gentle wave swell (~11s per tide breath)
    const waveLfo = ctx.createOscillator();
    waveLfo.type = "sine";
    waveLfo.frequency.value = 0.09;
    const waveLfoGain = ctx.createGain();
    waveLfoGain.gain.value = 0.055;
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(waveGain.gain);
    waveLfo.start();

    noise.connect(waveFilter);
    waveFilter.connect(waveGain);
    waveGain.connect(master);
    noise.start();
  };

  const toggle = async () => {
    try {
      if (!ctxRef.current) {
        buildEngine();
      }
      const ctx = ctxRef.current;
      const master = masterRef.current;
      if (!ctx || !master) return;

      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const now = ctx.currentTime;
      if (!playing) {
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(0.16, now, 0.55);
        setPlaying(true);
      } else {
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(0, now, 0.28);
        setPlaying(false);
      }
    } catch {
      // Ignore audio context restrictions gracefully
    }
  };

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "Mute ambient music" : "Play ambient music"}
      title={playing ? "Mute ambient sound" : "Play ambient sound"}
      className="fixed bottom-[max(86px,calc(env(safe-area-inset-bottom)+70px))] left-4 z-[60] flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[#14110F]/14 bg-[#FAF6F1]/82 px-3 font-sans text-[10px] font-medium tracking-[0.18em] text-[#14110F] uppercase shadow-[0_8px_24px_rgba(14,14,14,0.12)] backdrop-blur-md transition-colors duration-300 hover:border-[#E3593C]/50 hover:text-[#E3593C] focus-visible:outline-[#E3593C] lg:bottom-6 lg:left-6"
    >
      {playing ? (
        <span className="flex h-3 items-end gap-[2.5px]" aria-hidden="true">
          <span className="h-[5px] w-[2px] animate-pulse rounded-full bg-[#E3593C]" />
          <span className="h-[11px] w-[2px] animate-pulse rounded-full bg-[#E3593C] [animation-delay:160ms]" />
          <span className="h-[7px] w-[2px] animate-pulse rounded-full bg-[#E3593C] [animation-delay:320ms]" />
        </span>
      ) : (
        <VolumeX className="h-3.5 w-3.5 opacity-70" strokeWidth={1.7} aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{playing ? "Sound on" : "Sound"}</span>
    </button>
  );
}
