"use client";

import React, { useEffect, useRef, useState } from "react";
import { VolumeX } from "lucide-react";

const CHIME_NOTES = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66]; // D major pentatonic
const CHIME_DELAYS_MS = [5200, 6800, 5900, 7600, 6100, 8200];

function playSoftChime(ctx: AudioContext, master: GainNode, freq: number, panVal: number) {
  const now = ctx.currentTime;

  const osc1 = ctx.createOscillator();
  osc1.type = "sine";
  osc1.frequency.setValueAtTime(freq, now);

  const osc2 = ctx.createOscillator();
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(freq * 2, now);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.exponentialRampToValueAtTime(0.065, now + 0.04);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);

  const g2 = ctx.createGain();
  g2.gain.value = 0.16;

  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (pan) {
    pan.pan.value = panVal;
    env.connect(pan);
    pan.connect(master);
  } else {
    env.connect(master);
  }

  osc1.connect(env);
  osc2.connect(g2);
  g2.connect(env);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 4.4);
  osc2.stop(now + 4.4);
}

/**
 * Delightful, crystal-clear coastal hotel soundscape (Web Audio API, stereo, 0 KB).
 * - Audible rolling ocean waves (dual decorrelated stereo surf beds with natural swell).
 * - Soft, warm boutique-lobby harmonic pad (Dmaj9, gently low-pass filtered).
 * - Sparse, delicate glassy pentatonic chimes every few seconds for calm serenity.
 * - Starts muted until first click/tap (respects browser autoplay policies).
 * - To swap in a custom .mp3 later, place it in /public/audio/ and replace with <audio loop>.
 */
export function AmbientMusic() {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const chimeTimerRef = useRef<number | null>(null);
  const chimeStepRef = useRef(0);
  const isPlayingRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  const scheduleChime = () => {
    if (chimeTimerRef.current) {
      window.clearTimeout(chimeTimerRef.current);
      chimeTimerRef.current = null;
    }
    if (!isPlayingRef.current) return;

    const step = chimeStepRef.current;
    chimeStepRef.current = step + 1;
    const delayMs = CHIME_DELAYS_MS[step % CHIME_DELAYS_MS.length];
    const freq = CHIME_NOTES[(step * 2) % CHIME_NOTES.length];
    const panVal = ((step % 5) - 2) * 0.2;

    chimeTimerRef.current = window.setTimeout(() => {
      const ctx = ctxRef.current;
      const master = masterRef.current;
      if (!ctx || !master || !isPlayingRef.current || ctx.state !== "running") return;
      playSoftChime(ctx, master, freq, panVal);
      scheduleChime();
    }, delayMs);
  };

  const makePinkNoiseBuffer = (ctx: AudioContext, seconds = 6) => {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.153852;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.12;
        b6 = white * 0.115926;
      }
      // Smooth 0.4s loop crossfade so waves never click at the buffer seam
      const fadeLen = Math.floor(ctx.sampleRate * 0.4);
      for (let i = 0; i < fadeLen; i++) {
        const t = i / fadeLen;
        data[i] = data[i] * t + data[bufferSize - fadeLen + i] * (1 - t);
      }
    }
    return buffer;
  };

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

    // 1. CLEAR, GENTLE ROLLING OCEAN WAVES (stereo pink noise + breathing surf filter)
    const surfSource = ctx.createBufferSource();
    surfSource.buffer = makePinkNoiseBuffer(ctx, 8);
    surfSource.loop = true;

    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = "lowpass";
    surfFilter.frequency.value = 540;
    surfFilter.Q.value = 0.35;

    const surfGain = ctx.createGain();
    surfGain.gain.value = 0.34;

    // Rolling wave volume swell (~9.5s cycle)
    const waveAmpLfo = ctx.createOscillator();
    waveAmpLfo.type = "sine";
    waveAmpLfo.frequency.value = 0.105;
    const waveAmpDepth = ctx.createGain();
    waveAmpDepth.gain.value = 0.19;
    waveAmpLfo.connect(waveAmpDepth);
    waveAmpDepth.connect(surfGain.gain);
    waveAmpLfo.start();

    // Surf foam brightness opens as each wave rolls onto the sand
    const waveToneLfo = ctx.createOscillator();
    waveToneLfo.type = "sine";
    waveToneLfo.frequency.value = 0.105;
    const waveToneDepth = ctx.createGain();
    waveToneDepth.gain.value = 360;
    waveToneLfo.connect(waveToneDepth);
    waveToneDepth.connect(surfFilter.frequency);
    waveToneLfo.start();

    // High-pass slightly at 90Hz so waves sound clean & airy on phone/laptop speakers
    const surfHighpass = ctx.createBiquadFilter();
    surfHighpass.type = "highpass";
    surfHighpass.frequency.value = 90;

    surfSource.connect(surfHighpass);
    surfHighpass.connect(surfFilter);
    surfFilter.connect(surfGain);
    surfGain.connect(master);
    surfSource.start();

    // 2. WARM, SOFT BOUTIQUE HOTEL PAD (Dmaj9, velvety low-pass)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 680;
    padFilter.Q.value = 0.5;
    padFilter.connect(master);

    const padVoices: { freq: number; gain: number; type: OscillatorType; detune: number }[] = [
      { freq: 146.83, gain: 0.13, type: "sine", detune: -2 }, // D3
      { freq: 220.0, gain: 0.09, type: "sine", detune: 1.5 }, // A3
      { freq: 293.66, gain: 0.06, type: "triangle", detune: -1 }, // D4
      { freq: 329.63, gain: 0.045, type: "sine", detune: 2 }, // E4
      { freq: 369.99, gain: 0.04, type: "sine", detune: -1.5 }, // F#4
    ];

    padVoices.forEach(({ freq, gain, type, detune }) => {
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

    const padLfo = ctx.createOscillator();
    padLfo.type = "sine";
    padLfo.frequency.value = 0.065;
    const padLfoGain = ctx.createGain();
    padLfoGain.gain.value = 180;
    padLfo.connect(padLfoGain);
    padLfoGain.connect(padFilter.frequency);
    padLfo.start();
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
      if (!isPlayingRef.current) {
        isPlayingRef.current = true;
        setPlaying(true);
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(0.45, now, 0.45);
        scheduleChime();
      } else {
        isPlayingRef.current = false;
        setPlaying(false);
        if (chimeTimerRef.current) {
          window.clearTimeout(chimeTimerRef.current);
          chimeTimerRef.current = null;
        }
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(0, now, 0.22);
      }
    } catch {
      // Ignore audio context restrictions gracefully
    }
  };

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      if (chimeTimerRef.current) {
        window.clearTimeout(chimeTimerRef.current);
        chimeTimerRef.current = null;
      }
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
      aria-label={playing ? "Mute ambient ocean sound" : "Play ambient ocean sound"}
      title={playing ? "Mute ocean waves & ambient sound" : "Play ocean waves & ambient sound"}
      className="fixed bottom-[max(86px,calc(env(safe-area-inset-bottom)+70px))] left-4 z-[60] flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[#14110F]/14 bg-[#FAF6F1]/88 px-3 font-sans text-[10px] font-medium tracking-[0.18em] text-[#14110F] uppercase shadow-[0_8px_24px_rgba(14,14,14,0.14)] backdrop-blur-md transition-colors duration-300 hover:border-[#E3593C]/50 hover:text-[#E3593C] focus-visible:outline-[#E3593C] lg:bottom-6 lg:left-6"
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
