"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import { Check, Copy, Pause, Play } from "lucide-react";
import { MagneticButton } from "./MagneticButton";
import { SujayFlower } from "./SujayFlower";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, CustomEase, useGSAP);

if (!gsap.parseEase("sujay")) {
  CustomEase.create("sujay", "0.22, 1, 0.36, 1");
}

interface AboutSectionProps {
  onOpenDetailsPrompt?: () => void;
}

const ARCH_VIDEO_SRC = "/hero-temple.mp4";
const ARCH_VIDEO_POSTER = "/hero-temple.jpg";
/** Trim source clip's baked-in 6.0s double-Gopuram crossfade for a clean loop */
const CLEAN_LOOP_END = 5.35;

/**
 * Scroll timeline (0..1 of the native sticky track):
 *   0.00 - 0.56  Full crisp hold at 100% visibility (pure horizontal left/right glide
 *                plays automatically on entry from Hero "S" — zero vertical slide-up!)
 *   0.56 - 0.96  Luminous layered #E3593C coastal wave sweeps upward into AmenitiesSection
 *   0.96 - 1.00  Solid #E3593C hold -> seamless handoff via sujay:about-zoom-state
 */
const P = {
  waveStart: 0.56,
  waveEnd: 0.96,
};

/** Vertical landmark bands aligned to hero-temple.mp4 — linked bidirectionally to inline prose words */
type BandId = 0 | 1 | 2;

const ELEVATION_MARKERS: ReadonlyArray<{
  id: BandId;
  pct: number;
  bandTop: number;
  bandHeight: number;
  label: string;
  accent: boolean;
}> = [
  { id: 0, pct: 12, bandTop: 3, bandHeight: 19, label: "Arabian Sea · 123 ft Shiva", accent: false },
  { id: 1, pct: 29, bandTop: 19, bandHeight: 23, label: "Raja Gopuram", accent: false },
  { id: 2, pct: 76, bandTop: 68, bandHeight: 18, label: "Nayak's Sujay", accent: true },
];

/**
 * Sweeping luminous coastal wave silhouettes inside viewBox 0..1440 x 0..1500
 * paired with `h-[150%]` containers driven strictly by `%` translate3d (zero `vh` drift on iOS Safari):
 *   wt = 0 -> y = +68% (top edge at +102%, cleanly below viewport)
 *   wt = 1 -> y = -28% (solid crest at -32%..-15.5% above top, bottom edge at +108% below bottom)
 */
const WAVE_HALO_D =
  "M-80,65 C240,210 620,248 960,180 C1210,130 1380,65 1520,18 L1520,1500 L-80,1500 Z";
const WAVE_MID_D =
  "M-80,108 C270,242 645,274 985,208 C1225,160 1380,98 1520,52 L1520,1500 L-80,1500 Z";
const WAVE_SOLID_D =
  "M-80,148 C295,275 675,298 1010,235 C1240,188 1390,128 1520,82 L1520,1500 L-80,1500 Z";
const WAVE_CREST_STROKE_D =
  "M-80,108 C270,242 645,274 985,208 C1225,160 1380,98 1520,52";

/**
 * ABOUT — Native CSS sticky stage (`h-[300svh]` desktop / `h-[260svh]` mobile, `-mt-[100svh]`).
 * No GSAP `pin: true` — matches MockHeroSection, RoomsSection & ReviewsInstagramSection so
 * iOS Safari and Android Chrome never drop frames, offset waves, or desync pin spacers.
 */
export function AboutSection({ onOpenDetailsPrompt }: AboutSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const contentStageRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const mobBottomRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const videoTiltRef = useRef<HTMLDivElement>(null);
  const videoSheenRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Luminous vermilion wave transition refs
  const waveStageRef = useRef<HTMLDivElement>(null);
  const waveBlurRef = useRef<HTMLDivElement>(null);
  const waveHaloRef = useRef<HTMLDivElement>(null);
  const waveMidRef = useRef<HTMLDivElement>(null);
  const waveSolidRef = useRef<HTMLDivElement>(null);

  const inViewRef = useRef(false);
  const scrollPausedRef = useRef(false);
  const userPausedRef = useRef(false);
  const entrancePlayedRef = useRef(false);
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null);

  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBand, setActiveBand] = useState<BandId | null>(null);
  const [copied, setCopied] = useState(false);

  const { prefersReducedMotion } = useSmoothScroll();

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => {
      setIsDesktop(mq.matches);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const img = new window.Image();
    img.src = ARCH_VIDEO_POSTER;
    if (typeof img.decode === "function") img.decode().catch(() => {});
  }, []);

  // Seamless loop trim before the source video's baked-in 6.0s double-Gopuram crossfade
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    vid.addEventListener("play", onPlay);
    vid.addEventListener("pause", onPause);

    let rafId = 0;
    const guardLoop = () => {
      if (vid.currentTime >= CLEAN_LOOP_END) {
        vid.currentTime = 0;
      }
      rafId = requestAnimationFrame(guardLoop);
    };
    rafId = requestAnimationFrame(guardLoop);

    if (inViewRef.current && !scrollPausedRef.current && !userPausedRef.current && !prefersReducedMotion) {
      vid.play().catch(() => {});
    }

    return () => {
      cancelAnimationFrame(rafId);
      vid.removeEventListener("play", onPlay);
      vid.removeEventListener("pause", onPause);
    };
  }, [isDesktop, prefersReducedMotion]);

  // Subtle pointer-reactive 3D tilt + specular sheen on the vertical 9:16 video (desktop fine pointer)
  useEffect(() => {
    if (prefersReducedMotion || !isDesktop) return;
    const tiltEl = videoTiltRef.current;
    const sheenEl = videoSheenRef.current;
    if (!tiltEl || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const rxTo = gsap.quickTo(tiltEl, "rotationX", { duration: 0.45, ease: "power3.out" });
    const ryTo = gsap.quickTo(tiltEl, "rotationY", { duration: 0.45, ease: "power3.out" });
    const sxTo = sheenEl ? gsap.quickTo(sheenEl, "opacity", { duration: 0.3, ease: "power2.out" }) : null;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = tiltEl.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      ryTo((px - 0.5) * 6);
      rxTo((0.5 - py) * 5);
      if (sheenEl) {
        sheenEl.style.background = `radial-gradient(280px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.22), transparent 72%)`;
      }
      sxTo?.(1);
    };
    const onLeave = () => {
      rxTo(0);
      ryTo(0);
      sxTo?.(0);
    };

    tiltEl.addEventListener("pointermove", onMove);
    tiltEl.addEventListener("pointerleave", onLeave);
    return () => {
      tiltEl.removeEventListener("pointermove", onMove);
      tiltEl.removeEventListener("pointerleave", onLeave);
    };
  }, [isDesktop, prefersReducedMotion]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      userPausedRef.current = false;
      vid.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      vid.pause();
    }
  };

  const handleCopyAddress = async () => {
    const text = SITE_CONFIG.contact.fullAddress;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        // Ignore fallback failure
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  useGSAP(
    () => {
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage || prefersReducedMotion || isDesktop === null) return;

      const contentStage = contentStageRef.current;
      const leftCol = leftColRef.current;
      const mobBottom = mobBottomRef.current;
      const rightCol = rightColRef.current;
      const waveStage = waveStageRef.current;
      const waveBlur = waveBlurRef.current;
      const waveHalo = waveHaloRef.current;
      const waveMid = waveMidRef.current;
      const waveSolid = waveSolidRef.current;

      if (!contentStage || !leftCol || !rightCol || !waveStage || !waveBlur || !waveHalo || !waveMid || !waveSolid) {
        return;
      }

      const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
      const sujayEase = gsap.parseEase("sujay");
      const waveEase = gsap.parseEase("power2.inOut");

      const leftTargets = [leftCol, mobBottom].filter(Boolean) as HTMLElement[];

      const syncOrangeTheme = (isOrange: boolean) => {
        if (isOrange) document.body.dataset.aboutOrange = "true";
        else delete document.body.dataset.aboutOrange;

        if (
          document.body.dataset.aboutOrange === "true" ||
          document.body.dataset.amenitiesOrange === "true"
        ) {
          document.body.dataset.theme = "on-orange";
        } else {
          delete document.body.dataset.theme;
        }
      };

      const dispatchAmenitiesState = (complete: boolean) => {
        window.dispatchEvent(new CustomEvent("sujay:about-zoom-state", { detail: { complete } }));
      };

      const syncPlayback = (p: number) => {
        const videoEl = videoRef.current;
        const allowPlay = inViewRef.current && p < 0.92;
        scrollPausedRef.current = !allowPlay;
        if (!videoEl) return;
        if (allowPlay && !userPausedRef.current) {
          if (videoEl.paused) videoEl.play().catch(() => {});
        } else if (!allowPlay && !videoEl.paused) {
          videoEl.pause();
        }
      };

      // Pure HORIZONTAL dual-side staging (0px vertical slide-up!)
      const slideDist = isDesktop ? 104 : 46;
      const seedWingsOut = () => {
        entranceTlRef.current?.kill();
        entrancePlayedRef.current = false;
        gsap.set(leftTargets, { x: -slideDist, opacity: 0 });
        gsap.set(rightCol, { x: slideDist, opacity: 0, scale: 0.96 });
        const staggerEls = stage.querySelectorAll<HTMLElement>("[data-side-item]");
        gsap.set(staggerEls, { x: isDesktop ? -34 : -18, opacity: 0 });
      };

      const playDualSideEntrance = (immediate = false) => {
        if (entrancePlayedRef.current) return;
        entrancePlayedRef.current = true;
        entranceTlRef.current?.kill();

        const staggerEls = stage.querySelectorAll<HTMLElement>("[data-side-item]");
        if (immediate) {
          gsap.set([...leftTargets, rightCol], { x: 0, opacity: 1, scale: 1 });
          gsap.set(staggerEls, { x: 0, opacity: 1 });
          return;
        }

        const tl = gsap.timeline({ defaults: { ease: "sujay", overwrite: "auto" } });
        tl.to(leftTargets, { x: 0, opacity: 1, duration: 0.92 }, 0);
        tl.to(rightCol, { x: 0, opacity: 1, scale: 1, duration: 1.0 }, 0.04);
        tl.to(staggerEls, { x: 0, opacity: 1, duration: 0.78, stagger: 0.075 }, 0.06);
        entranceTlRef.current = tl;
      };

      // If page loaded already scrolled at/past About, reveal immediately; otherwise arm left/right slide
      const initRect = track.getBoundingClientRect();
      if (initRect.top <= 4) {
        playDualSideEntrance(true);
      } else {
        seedWingsOut();
      }

      const onHeroComplete = (e: Event) => {
        const done = Boolean((e as CustomEvent<{ complete?: boolean }>).detail?.complete);
        if (done) {
          inViewRef.current = true;
          playDualSideEntrance(false);
          syncPlayback(0);
        } else {
          seedWingsOut();
        }
      };
      window.addEventListener("sujay:hero-s-complete", onHeroComplete);

      const io = new IntersectionObserver(
        (entries) => {
          const vis = Boolean(entries[0]?.isIntersecting);
          inViewRef.current = vis;
          if (!vis && videoRef.current && !videoRef.current.paused) {
            videoRef.current.pause();
          } else if (vis && !scrollPausedRef.current && !userPausedRef.current && videoRef.current?.paused) {
            videoRef.current.play().catch(() => {});
          }
        },
        { threshold: 0.08 }
      );
      io.observe(stage);

      let lastComplete: boolean | null = null;

      // Pure GPU-composited frame renderer using container `%` (100% immune to mobile `vh` shifts!)
      const applyMaster = (p: number) => {
        syncPlayback(p);

        // Safety fallback for fast scroll / scrollbar jump / mobile momentum scroll
        if (p > 0.015 && !entrancePlayedRef.current) {
          playDualSideEntrance(p > 0.22);
        }

        const wRaw = clamp01((p - P.waveStart) / (P.waveEnd - P.waveStart));
        const wt = waveEase(wRaw);

        // ZERO vertical drift during reading hold — gentle recession only once the wave arrives!
        const underWaveT = sujayEase(clamp01((wRaw - 0.16) / 0.72));
        contentStage.style.transform =
          underWaveT > 0.001
            ? `translate3d(0, ${(-underWaveT * 30).toFixed(1)}px, 0) scale(${(1 - underWaveT * 0.028).toFixed(4)})`
            : "translate3d(0, 0, 0)";
        contentStage.style.pointerEvents = wRaw < 0.25 ? "auto" : "none";

        const showWave = wRaw > 0.001;
        waveStage.style.visibility = showWave ? "visible" : "hidden";

        if (showWave) {
          // Pure % relative to h-[150%] container: +68% = below screen (+102%), -28% = full solid cover!
          const blurY = 68 - wt * 96;
          waveBlur.style.transform = `translate3d(0, ${blurY.toFixed(2)}%, 0)`;
          waveBlur.style.opacity = clamp01(wRaw * 3.2).toFixed(3);

          const haloY = 68 - Math.pow(wt, 0.92) * 98;
          const haloX = -4 + wt * 4;
          waveHalo.style.transform = `translate3d(${haloX.toFixed(2)}%, ${haloY.toFixed(2)}%, 0)`;

          const midY = 70 - wt * 99;
          const midX = 3.5 - wt * 3.5;
          waveMid.style.transform = `translate3d(${midX.toFixed(2)}%, ${midY.toFixed(2)}%, 0)`;

          const solidY = 72 - Math.pow(wt, 1.03) * 100;
          const solidX = -2 + wt * 2;
          waveSolid.style.transform = `translate3d(${solidX.toFixed(2)}%, ${solidY.toFixed(2)}%, 0)`;
        } else {
          waveBlur.style.transform = "translate3d(0, 72%, 0)";
          waveHalo.style.transform = "translate3d(-4%, 72%, 0)";
          waveMid.style.transform = "translate3d(3.5%, 74%, 0)";
          waveSolid.style.transform = "translate3d(-2%, 76%, 0)";
        }

        syncOrangeTheme(wRaw > 0.62);

        const isComplete = p >= 0.994;
        if (lastComplete !== isComplete) {
          lastComplete = isComplete;
          dispatchAmenitiesState(isComplete);
        }
      };

      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.55,
        invalidateOnRefresh: true,
        onToggle: (self) => {
          if (self.isActive) {
            inViewRef.current = true;
            playDualSideEntrance(false);
          }
          syncPlayback(self.progress);
        },
        onRefresh: (self) => applyMaster(self.progress),
        onEnterBack: () => {
          lastComplete = false;
          dispatchAmenitiesState(false);
        },
        onUpdate: (self) => applyMaster(self.progress),
        onLeave: () => {
          applyMaster(1);
          lastComplete = true;
          dispatchAmenitiesState(true);
          videoRef.current?.pause();
        },
        onLeaveBack: () => {
          applyMaster(0);
          syncOrangeTheme(false);
        },
      });

      applyMaster(st.progress);

      return () => {
        window.removeEventListener("sujay:hero-s-complete", onHeroComplete);
        io.disconnect();
        entranceTlRef.current?.kill();
        st.kill();
        delete document.body.dataset.aboutOrange;
        if (document.body.dataset.amenitiesOrange !== "true") {
          delete document.body.dataset.theme;
        }
      };
    },
    { scope: trackRef, dependencies: [prefersReducedMotion, isDesktop] }
  );

  const bandLinkClass = (band: BandId, accent = false) =>
    `inline cursor-pointer border-b pb-[1px] font-serif text-[1.22em] leading-none font-normal italic transition-[color,border-color,background-color] duration-200 ${
      activeBand === band
        ? "border-[#E3593C] bg-[#E3593C]/10 text-[#E3593C]"
        : accent
          ? "border-[#E3593C]/45 text-[#E3593C] hover:border-[#E3593C] hover:bg-[#E3593C]/8"
          : "border-[#14110F]/24 text-[#14110F] hover:border-[#E3593C] hover:text-[#E3593C]"
    }`;

  const renderVerticalVideo = (compact: boolean) => (
    <div
      className={
        compact
          ? "relative flex h-full min-h-0 items-center justify-center"
          : "relative flex items-center"
      }
      style={{ perspective: "1100px" }}
    >
      <div
        ref={videoTiltRef}
        style={
          compact
            ? undefined
            : { width: "min(30vw, 43svh, calc((100svh - 160px) * 0.5625), 396px)" }
        }
        className={`relative aspect-[9/16] overflow-hidden bg-[#14110F] shadow-[0_32px_80px_-28px_rgba(20,17,15,0.3)] ring-1 ring-[#14110F]/10 will-change-transform ${
          compact
            ? "h-full max-h-[304px] rounded-[0_36px_0_36px]"
            : "rounded-[0_60px_0_60px]"
        }`}
      >
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="metadata"
          poster={ARCH_VIDEO_POSTER}
          aria-label="Vertical aerial video showing Nayak's Sujay on Murudeshwar Temple Highway, the Raja Gopuram, the 123 ft Shiva statue, and the Arabian Sea"
          className="h-full w-full object-cover object-center"
        >
          <source src={ARCH_VIDEO_SRC} type="video/mp4" />
        </video>

        {!compact ? (
          <div
            ref={videoSheenRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-10 transition-opacity"
          />
        ) : null}

        {activeBand !== null ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 z-10 border-y border-[#FAF6F1]/70 bg-[#FAF6F1]/14 transition-all duration-200"
            style={{
              top: `${ELEVATION_MARKERS[activeBand].bandTop}%`,
              height: `${ELEVATION_MARKERS[activeBand].bandHeight}%`,
            }}
          />
        ) : null}

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause aerial video" : "Play aerial video"}
          className={`absolute right-3 bottom-3 z-20 flex cursor-pointer items-center justify-center rounded-full border border-[#FFFFFF]/30 bg-[#14110F]/45 text-[#FAF6F1] backdrop-blur-md transition-all hover:scale-105 hover:border-[#E3593C] hover:bg-[#E3593C] ${
            compact ? "right-2.5 bottom-2.5 h-6 w-6" : "h-8 w-8"
          }`}
        >
          {isPlaying ? (
            <Pause className={compact ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} strokeWidth={2} />
          ) : (
            <Play
              className={compact ? "h-2.5 w-2.5 translate-x-[0.5px]" : "h-3.5 w-3.5 translate-x-[0.5px]"}
              strokeWidth={2}
            />
          )}
        </button>
      </div>

      {!compact ? (
        <div
          role="group"
          aria-label="Aerial video vertical landmarks"
          className="absolute top-0 bottom-0 left-[calc(100%+18px)] hidden w-[134px] flex-col xl:block"
        >
          <span className="absolute inset-y-[6%] left-0 w-px bg-[#14110F]/14" />
          {ELEVATION_MARKERS.map((m) => {
            const active = activeBand === m.id;
            return (
              <button
                key={m.label}
                type="button"
                onMouseEnter={() => setActiveBand(m.id)}
                onMouseLeave={() => setActiveBand(null)}
                onFocus={() => setActiveBand(m.id)}
                onBlur={() => setActiveBand(null)}
                style={{ top: `${m.pct}%` }}
                className="group/tick absolute left-0 flex -translate-y-1/2 cursor-default items-center gap-2 text-left"
              >
                <span
                  className={`block h-1.5 w-1.5 -translate-x-[2.5px] rounded-full transition-transform duration-200 ${
                    active ? "scale-150 bg-[#E3593C]" : m.accent ? "bg-[#E3593C]" : "bg-[#14110F]/45"
                  }`}
                />
                <span
                  className={`font-sans text-[9.5px] leading-tight font-medium tracking-[0.12em] uppercase transition-colors ${
                    active || m.accent
                      ? "text-[#E3593C]"
                      : "text-[#14110F]/52 group-hover/tick:text-[#14110F]"
                  }`}
                >
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );

  const renderEditorialStatement = (compact: boolean) => (
    <div data-side-item className={compact ? "flex flex-col gap-2" : "flex flex-col gap-4 lg:gap-5"}>
      <p
        className={`font-sans font-light text-[#14110F]/72 ${
          compact
            ? "text-[12.5px] leading-[1.68]"
            : "max-w-[54ch] text-[clamp(15px,1.25vw,18.5px)] leading-[1.78]"
        }`}
      >
        Inside{" "}
        <button
          type="button"
          onClick={handleCopyAddress}
          onMouseEnter={() => setActiveBand(2)}
          onMouseLeave={() => setActiveBand(null)}
          onFocus={() => setActiveBand(2)}
          onBlur={() => setActiveBand(null)}
          title="Click to copy hotel address"
          className={`inline cursor-pointer border-b pb-[1px] font-sans font-semibold tracking-[0.04em] text-[#14110F] transition-colors ${
            activeBand === 2
              ? "border-[#E3593C] bg-[#E3593C]/10 text-[#E3593C]"
              : "border-[#14110F]/26 hover:border-[#E3593C] hover:text-[#E3593C]"
          }`}
        >
          Nayak Plaza
        </button>{" "}
        right along{" "}
        <span className="font-sans text-[0.94em] font-medium tracking-[0.015em] text-[#14110F]">
          Murudeshwar Temple Highway
        </span>
        , our{" "}
        <span
          className={`mx-[0.08em] inline-block align-[-0.07em] font-serif leading-none font-light tracking-[-0.03em] text-[#E3593C] tabular-nums ${
            compact ? "text-[1.85rem]" : "text-[clamp(2.2rem,2.7vw,2.75rem)]"
          }`}
        >
          26
        </span>{" "}
        boutique rooms are made for{" "}
        <span className="font-serif text-[1.22em] leading-none font-normal text-[#14110F] italic">
          pilgrims
        </span>
        ,{" "}
        <span className="font-serif text-[1.22em] leading-none font-normal text-[#14110F] italic">
          families
        </span>
        , and coastal travellers — a{" "}
        <span className="font-serif text-[1.24em] leading-none font-normal text-[#E3593C] tabular-nums">
          3–5 min walk
        </span>{" "}
        from both{" "}
        <button
          type="button"
          onMouseEnter={() => setActiveBand(1)}
          onMouseLeave={() => setActiveBand(null)}
          onFocus={() => setActiveBand(1)}
          onBlur={() => setActiveBand(null)}
          className={bandLinkClass(1)}
        >
          Murdeshwar Temple
        </button>{" "}
        and the{" "}
        <button
          type="button"
          onMouseEnter={() => setActiveBand(0)}
          onMouseLeave={() => setActiveBand(null)}
          onFocus={() => setActiveBand(0)}
          onBlur={() => setActiveBand(null)}
          className={bandLinkClass(0, true)}
        >
          Arabian Sea
        </button>
        .
      </p>

      {!compact ? (
        <p className="max-w-[50ch] font-sans text-[13.5px] leading-[1.68] font-light text-[#14110F]/62 lg:text-[14.5px]">
          Whether arriving for a spiritual darshan, a quiet weekend along the{" "}
          <span className="font-medium text-[#14110F]/82">Uttara Kannada</span>{" "}
          coast, or a group trip — spotless air-conditioned comfort meets warm
          local hospitality.{" "}
          <span className="font-serif text-[1.2em] font-normal text-[#E3593C] italic">
            Experience the Divine Comfort.
          </span>
        </p>
      ) : null}
    </div>
  );

  // ===== REDUCED MOTION (unpinned normal flow) =====
  if (prefersReducedMotion) {
    return (
      <section
        id="about-window"
        ref={stageRef}
        aria-label="About Nayak's Sujay"
        className="relative z-20 w-full bg-[#FAF6F1] px-6 py-20 text-[#14110F] md:px-10 lg:px-14 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <SujayFlower size={15} color="#E3593C" />
              <span className="font-sans text-[10px] font-semibold tracking-[0.22em] text-[#14110F]/72 uppercase">
                Nayak&apos;s Sujay · Nayak Plaza
              </span>
            </div>
            <h2 className="font-serif text-[clamp(2.35rem,4.5vw,4.25rem)] leading-[1.02] font-light tracking-[-0.03em]">
              Built for the coast.
              <br />
              Close to <span className="text-[#E3593C] italic">everything.</span>
            </h2>
            {renderEditorialStatement(false)}
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <MagneticButton variant="dark" size="sm" onClick={onOpenDetailsPrompt}>
                Book a stay
              </MagneticButton>
              <a
                href={SITE_CONFIG.contact.phoneHref}
                className="font-sans text-[11px] font-medium tracking-[0.14em] text-[#14110F]/68 uppercase transition-colors hover:text-[#E3593C]"
              >
                {SITE_CONFIG.contact.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="relative aspect-[9/16] w-full max-w-[360px] overflow-hidden rounded-[0_56px_0_56px] bg-[#14110F] shadow-[0_28px_72px_-26px_rgba(20,17,15,0.28)]">
              <video
                poster={ARCH_VIDEO_POSTER}
                muted
                loop
                playsInline
                controls
                preload="metadata"
                aria-label="Vertical aerial video showing Nayak's Sujay, the Raja Gopuram, the 123 ft Shiva statue, and the Arabian Sea"
                className="h-full w-full object-cover object-center"
              >
                <source src={ARCH_VIDEO_SRC} type="video/mp4" />
              </video>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    /* Native sticky track (`-mt-[100svh]`): ZERO GSAP pin:true — buttery on iOS Safari & Android! */
    <div
      ref={trackRef}
      className="relative z-20 -mt-[100svh] h-[270svh] w-full bg-[#FAF6F1] md:h-[300svh]"
    >
      <section
        id="about-window"
        ref={stageRef}
        aria-label="About Nayak's Sujay"
        className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#FAF6F1] text-[#14110F]"
      >
        {/* Content stage stays dead still during hold, gently recedes under rising orange wave */}
        <div ref={contentStageRef} className="relative z-10 h-full w-full will-change-transform">
          {/* ===================== DESKTOP LAYOUT ===================== */}
          {isDesktop === true ? (
            <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-10 px-10 pt-[88px] pb-[78px] lg:gap-14 lg:px-14">
              {/* LEFT WING — pure horizontal slide from LEFT */}
              <div
                ref={leftColRef}
                className="flex w-full max-w-[610px] flex-col gap-5 lg:gap-6 will-change-[transform,opacity]"
              >
                <div data-side-item className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <SujayFlower size={15} color="#E3593C" className="shrink-0" />
                    <span className="font-sans text-[10px] font-semibold tracking-[0.22em] text-[#14110F]/72 uppercase">
                      Nayak&apos;s Sujay · Nayak Plaza
                    </span>
                  </div>
                  <span className="font-sans text-[10px] font-medium tracking-[0.2em] text-[#14110F]/46 uppercase tabular-nums">
                    Est. 2026
                  </span>
                </div>

                <h2
                  data-side-item
                  className="font-serif text-[clamp(2.55rem,4.45vw,4.35rem)] leading-[1.01] font-light tracking-[-0.03em] text-[#14110F]"
                >
                  Built for the coast.
                  <br />
                  Close to <span className="text-[#E3593C] italic">everything.</span>
                </h2>

                {renderEditorialStatement(false)}

                <div
                  data-side-item
                  className="grid grid-cols-3 gap-4 border-t border-[#14110F]/12 pt-5"
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-serif text-[20px] leading-none font-normal text-[#14110F] tabular-nums lg:text-[22px]">
                      3–5 <span className="text-[0.82em] text-[#E3593C] italic">min</span>
                    </span>
                    <span className="font-sans text-[9px] font-medium tracking-[0.16em] text-[#14110F]/52 uppercase">
                      Temple &amp; beach walk
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="group/addr flex cursor-pointer flex-col gap-1 border-l border-[#14110F]/12 pl-4 text-left focus-visible:outline-[#E3593C]"
                  >
                    <span className="inline-flex items-center gap-1.5 font-serif text-[20px] leading-none font-normal text-[#14110F] transition-colors group-hover/addr:text-[#E3593C] lg:text-[22px]">
                      {copied ? "Copied" : "Temple Hwy"}
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-[#E3593C]" />
                      ) : (
                        <Copy className="h-3 w-3 text-[#14110F]/34 transition-colors group-hover/addr:text-[#E3593C]" />
                      )}
                    </span>
                    <span className="font-sans text-[9px] font-medium tracking-[0.16em] text-[#14110F]/52 uppercase">
                      Nayak Plaza · 581350
                    </span>
                  </button>

                  <div className="flex flex-col gap-1 border-l border-[#14110F]/12 pl-4">
                    <span className="font-serif text-[20px] leading-none font-normal text-[#14110F] lg:text-[22px]">
                      Uttara Kannada
                    </span>
                    <span className="font-sans text-[9px] font-medium tracking-[0.16em] text-[#14110F]/52 uppercase">
                      Karnataka coast
                    </span>
                  </div>
                </div>

                <div data-side-item className="flex items-center gap-6 pt-1">
                  <MagneticButton
                    variant="dark"
                    size="sm"
                    onClick={onOpenDetailsPrompt}
                    className="h-11 px-6 text-[11px]"
                  >
                    Book a stay
                  </MagneticButton>
                  <a
                    href={SITE_CONFIG.contact.phoneHref}
                    className="font-sans text-[11px] font-medium tracking-[0.14em] text-[#14110F]/68 uppercase transition-colors hover:text-[#E3593C]"
                  >
                    {SITE_CONFIG.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              {/* RIGHT WING — pure horizontal slide from RIGHT */}
              <div
                ref={rightColRef}
                className="flex shrink-0 items-center justify-end xl:mr-[152px] will-change-[transform,opacity]"
              >
                {renderVerticalVideo(false)}
              </div>
            </div>
          ) : null}

          {/* ===================== MOBILE LAYOUT (ALL ELEMENTS SLIDE LEFT/RIGHT CLEANLY!) ===================== */}
          {isDesktop === false ? (
            <div className="flex h-full w-full flex-col justify-between gap-2.5 px-5 pt-[76px] pb-[max(22px,env(safe-area-inset-bottom))]">
              <div ref={leftColRef} className="flex flex-col gap-1 will-change-[transform,opacity]">
                <div data-side-item className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <SujayFlower size={13} color="#E3593C" />
                    <span className="font-sans text-[9px] font-semibold tracking-[0.2em] text-[#14110F]/68 uppercase">
                      Nayak Plaza · Temple Hwy
                    </span>
                  </div>
                  <span className="font-sans text-[8.5px] font-medium tracking-[0.18em] text-[#14110F]/46 uppercase tabular-nums">
                    Est. 2026
                  </span>
                </div>
                <h2
                  data-side-item
                  className="font-serif text-[clamp(1.65rem,6.9vw,2.1rem)] leading-[1.03] font-light tracking-[-0.03em]"
                >
                  Built for the coast.{" "}
                  <span className="text-[#E3593C] italic">Close to everything.</span>
                </h2>
              </div>

              <div
                ref={rightColRef}
                className="flex min-h-0 flex-1 items-center justify-center will-change-[transform,opacity]"
              >
                {renderVerticalVideo(true)}
              </div>

              <div
                ref={mobBottomRef}
                className="flex shrink-0 flex-col gap-2.5 will-change-[transform,opacity]"
              >
                {renderEditorialStatement(true)}
                <div data-side-item className="flex shrink-0 items-center justify-center gap-2 pr-14 pt-0.5">
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#14110F]/15 bg-[#FFFFFF]/70 px-3 font-sans text-[9px] font-medium tracking-[0.11em] text-[#14110F]/80 uppercase whitespace-nowrap"
                  >
                    {copied ? <Check className="h-3 w-3 text-[#E3593C]" /> : <Copy className="h-3 w-3 text-[#E3593C]" />}
                    <span>{copied ? "Copied" : "Copy address"}</span>
                  </button>
                  <MagneticButton
                    variant="dark"
                    size="sm"
                    onClick={onOpenDetailsPrompt}
                    className="h-9 px-4 text-[9.5px]"
                  >
                    Book a stay
                  </MagneticButton>
                </div>
              </div>
            </div>
          ) : null}

          {isDesktop === null ? <div className="h-full w-full bg-[#FAF6F1]" /> : null}
        </div>

        {/* ===================== LUMINOUS VERMILION COASTAL WAVE (DESKTOP + MOBILE 60FPS!) ===================== */}
        <div
          ref={waveStageRef}
          aria-hidden="true"
          style={{ visibility: "hidden" }}
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          {/* Layer 1: Optical frosted haze (backdrop-blur enabled cleanly on md+ desktop) */}
          <div
            ref={waveBlurRef}
            style={{
              transform: "translate3d(0, 72%, 0)",
              opacity: 0,
              maskImage:
                "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 56%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 56%, rgba(0,0,0,0) 100%)",
              background:
                "linear-gradient(to top, rgba(227,89,60,0.44) 0%, rgba(255,152,110,0.22) 48%, rgba(250,246,241,0) 100%)",
            }}
            className="absolute inset-x-0 top-0 h-[150%] md:backdrop-blur-[10px] will-change-[transform,opacity]"
          />

          {/* Layer 2: Soft apricot/coral atmospheric halo crest (pure SVG gradient on mobile, blurred on md+) */}
          <div
            ref={waveHaloRef}
            style={{ transform: "translate3d(-4%, 72%, 0)" }}
            className="absolute -inset-x-[12%] top-0 h-[150%] md:blur-[22px] will-change-transform"
          >
            <svg viewBox="0 0 1440 1500" preserveAspectRatio="none" className="block h-full w-full">
              <defs>
                <linearGradient id="sujay-wave-halo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFA884" stopOpacity="0.32" />
                  <stop offset="12%" stopColor="#FF8E63" stopOpacity="0.58" />
                  <stop offset="32%" stopColor="#E3593C" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#E3593C" stopOpacity="1" />
                </linearGradient>
              </defs>
              <path d={WAVE_HALO_D} fill="url(#sujay-wave-halo)" />
            </svg>
          </div>

          {/* Layer 3: Mid luminous silk ribbon with warm peach crest highlight */}
          <div
            ref={waveMidRef}
            style={{ transform: "translate3d(3.5%, 74%, 0)" }}
            className="absolute -inset-x-[12%] top-0 h-[150%] md:blur-[9px] will-change-transform"
          >
            <svg viewBox="0 0 1440 1500" preserveAspectRatio="none" className="block h-full w-full">
              <defs>
                <linearGradient id="sujay-wave-mid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFD2BC" stopOpacity="0.52" />
                  <stop offset="12%" stopColor="#FF7E57" stopOpacity="0.82" />
                  <stop offset="28%" stopColor="#E3593C" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#E3593C" stopOpacity="1" />
                </linearGradient>
              </defs>
              <path d={WAVE_MID_D} fill="url(#sujay-wave-mid)" />
              <path
                d={WAVE_CREST_STROKE_D}
                fill="none"
                stroke="#FFE8DA"
                strokeOpacity="0.58"
                strokeWidth="18"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Layer 4: Front solid #E3593C body filling 100% seamlessly into AmenitiesSection */}
          <div
            ref={waveSolidRef}
            style={{ transform: "translate3d(-2%, 76%, 0)" }}
            className="absolute -inset-x-[12%] top-0 h-[150%] will-change-transform"
          >
            <svg viewBox="0 0 1440 1500" preserveAspectRatio="none" className="block h-full w-full">
              <defs>
                <linearGradient id="sujay-wave-solid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F26946" stopOpacity="0.92" />
                  <stop offset="10%" stopColor="#E3593C" stopOpacity="1" />
                  <stop offset="100%" stopColor="#E3593C" stopOpacity="1" />
                </linearGradient>
              </defs>
              <path d={WAVE_SOLID_D} fill="url(#sujay-wave-solid)" />
            </svg>
          </div>
        </div>
      </section>
    </div>
  );
}
