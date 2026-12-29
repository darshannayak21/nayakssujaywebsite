"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { SujayFlower } from "./SujayFlower";
import { MagneticButton } from "./MagneticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

interface AboutSectionProps {
  onOpenDetailsPrompt?: () => void;
}

const ABOUT_VIDEOS = [
  {
    id: "temple",
    src: "/hero-temple.mp4",
    poster: "/hero-temple.jpg",
    label: "Murdeshwar Temple & Coast",
  },
  {
    id: "arrival",
    src: "/hero-arrival.mp4",
    poster: "/hero-arrival.jpg",
    label: "Arrival at Nayak's Sujay",
  },
] as const;

interface RollingStatProps {
  value: number;
  suffix?: string;
  label: string;
}

function RollingStat({ value, suffix, label }: RollingStatProps) {
  return (
    <div data-stat-item className="flex flex-col gap-2">
      <div className="flex items-baseline gap-1.5 font-serif text-[clamp(3.1rem,4.8vw,4.5rem)] font-light leading-none tracking-[-0.03em] text-[#E3593C] tabular-nums">
        <span data-roll-value={value}>{value}</span>
        {suffix ? (
          <span className="font-serif text-[0.44em] font-light italic text-[#E3593C]">
            {suffix}
          </span>
        ) : null}
      </div>
      <span
        aria-hidden="true"
        data-stat-line
        className="block h-px w-12 bg-[#14110F]/18 will-change-transform"
      />
      <span className="font-sans text-[11px] font-medium tracking-[0.2em] text-[#14110F]/62 uppercase">
        {label}
      </span>
    </div>
  );
}

/**
 * ABOUT:
 * 1. Pinned split-parting intro stage (scrubbed, fully reversible):
 *    - Entrance: smaller elegant manifesto slides in from LEFT; transparent hotel PNG slides in from RIGHT.
 *    - Hold & Read: SplitText word-by-word opacity fill (0.16 -> 1) across the left manifesto.
 *    - Exit: text glides outward LEFT, hotel PNG glides outward RIGHT, opening a clean center gap.
 *    - Transition: "A Window to Murdeshwar" emerges gracefully from the center gap.
 * 2. Two-column "A Window to Murdeshwar" dual-video sticky petal window + 3 quiet chapters.
 */
export function AboutSection({ onOpenDetailsPrompt }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const introPinRef = useRef<HTMLDivElement>(null);
  const leftStageRef = useRef<HTMLDivElement>(null);
  const rightStageRef = useRef<HTMLDivElement>(null);
  const centerRevealRef = useRef<HTMLDivElement>(null);
  const manifestoRef = useRef<HTMLHeadingElement>(null);

  const windowAreaRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoScaleRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const inViewRef = useRef(false);
  const switchingRef = useRef(false);
  const pauseTimerRef = useRef<number | null>(null);

  const [activeClip, setActiveClip] = useState(0);
  const { prefersReducedMotion } = useSmoothScroll();

  useEffect(() => {
    return () => {
      if (pauseTimerRef.current !== null) {
        window.clearTimeout(pauseTimerRef.current);
      }
    };
  }, []);

  // Synchronize playback across the two stacked videos (pauses both when off-screen)
  useEffect(() => {
    const area = windowAreaRef.current;
    if (!area) return;

    const syncPlayback = (visible: boolean) => {
      inViewRef.current = visible;
      videoRefs.current.forEach((vid, idx) => {
        if (!vid) return;
        if (prefersReducedMotion || !visible) {
          vid.pause();
        } else if (idx === activeClip) {
          vid.play().catch(() => {});
        }
      });
    };

    const io = new IntersectionObserver(
      (entries) => syncPlayback(entries[0]?.isIntersecting ?? false),
      { threshold: 0.08 }
    );
    io.observe(area);
    return () => io.disconnect();
  }, [activeClip, prefersReducedMotion]);

  const performCrossfade = useCallback(
    (fromIdx: number, toIdx: number) => {
      if (toIdx === fromIdx || prefersReducedMotion) return;
      const nextVid = videoRefs.current[toIdx];
      if (!nextVid) return;

      switchingRef.current = true;
      nextVid.currentTime = 0;
      if (inViewRef.current) {
        nextVid.play().catch(() => {});
      }
      setActiveClip(toIdx);

      if (pauseTimerRef.current !== null) {
        window.clearTimeout(pauseTimerRef.current);
      }
      pauseTimerRef.current = window.setTimeout(() => {
        const prevVid = videoRefs.current[fromIdx];
        if (prevVid) {
          prevVid.pause();
          prevVid.currentTime = 0;
        }
        switchingRef.current = false;
      }, 420);
    },
    [prefersReducedMotion]
  );

  const handleTimeUpdate = useCallback(
    (idx: number) => {
      if (idx !== activeClip || switchingRef.current || prefersReducedMotion) return;
      const vid = videoRefs.current[idx];
      if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
      if (vid.duration - vid.currentTime <= 0.42) {
        performCrossfade(idx, (idx + 1) % ABOUT_VIDEOS.length);
      }
    },
    [activeClip, performCrossfade, prefersReducedMotion]
  );

  const handleClipEnded = useCallback(
    (idx: number) => {
      if (idx !== activeClip || switchingRef.current) return;
      performCrossfade(idx, (idx + 1) % ABOUT_VIDEOS.length);
    },
    [activeClip, performCrossfade]
  );

  const switchToClip = useCallback(
    (idx: number) => {
      if (idx === activeClip) return;
      performCrossfade(activeClip, idx);
    },
    [activeClip, performCrossfade]
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      const introPin = introPinRef.current;
      const leftStage = leftStageRef.current;
      const rightStage = rightStageRef.current;
      const centerReveal = centerRevealRef.current;
      const windowArea = windowAreaRef.current;
      const frame = frameRef.current;
      const videoScale = videoScaleRef.current;
      if (!section || prefersReducedMotion) return;

      // 1. Pinned split-parting About intro sequence — DESKTOP ONLY (>= 1024px)
      // On mobile/tablet (< 1024px), text sits cleanly on top & hotel below with no scroll-reveal text effect.
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        if (introPin && leftStage && rightStage && centerReveal && manifestoRef.current) {
          const segmentSpans =
            manifestoRef.current.querySelectorAll<HTMLElement>("[data-segment]");
          const allWords: HTMLElement[] = [];

          segmentSpans.forEach((span) => {
            const split = new SplitText(span, { type: "words" });
            (split.words as HTMLElement[]).forEach((word) => {
              allWords.push(word);
            });
          });

          // Deterministic starting state for reveal words & center heading
          gsap.set(allWords, { opacity: 0.16 });
          gsap.set(centerReveal, { opacity: 0, scale: 0.94, y: 20, force3D: true });

          // PRE-PIN ENTRANCE: Text glides from LEFT and hotel cutout glides from RIGHT
          // as soon as About enters view, so the screen is NEVER empty when arriving!
          const preEnterTl = gsap.timeline({
            scrollTrigger: {
              trigger: introPin,
              start: "top 45%",
              end: "top top",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          });
          preEnterTl.fromTo(
            leftStage,
            { xPercent: -26, opacity: 0, force3D: true },
            { xPercent: 0, opacity: 1, duration: 1, ease: "power2.out" },
            0
          );
          preEnterTl.fromTo(
            rightStage,
            { xPercent: 28, opacity: 0, scale: 0.96, force3D: true },
            { xPercent: 0, opacity: 1, scale: 1, duration: 1, ease: "power2.out" },
            0
          );

          const introTl = gsap.timeline({
            scrollTrigger: {
              trigger: introPin,
              start: "top top",
              end: "+=210%",
              pin: true,
              scrub: 0.55,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // BEAT 1 (0.00 -> 0.42): Word-by-word elegant scroll text reveal across the left manifesto
          const wordSpan = 0.42;
          const wordStep = wordSpan / Math.max(1, allWords.length);
          allWords.forEach((word, idx) => {
            introTl.to(
              word,
              { opacity: 1, duration: wordStep * 2.2, ease: "none" },
              idx * wordStep * 0.85
            );
          });

          // BEAT 2 (0.48 -> 0.74): Ultra-smooth symmetric parting exit — finishes cleanly before windowArea rises
          introTl.to(
            leftStage,
            { xPercent: -78, opacity: 0, duration: 0.26, ease: "sine.inOut" },
            0.48
          );
          introTl.to(
            rightStage,
            { xPercent: 78, opacity: 0, scale: 0.97, duration: 0.26, ease: "sine.inOut" },
            0.48
          );

          // BEAT 3 (0.58 -> 0.82): "A Window to Murdeshwar" emerges smoothly from the center gap
          introTl.to(
            centerReveal,
            { opacity: 1, scale: 1, y: 0, duration: 0.24, ease: "power3.out" },
            0.58
          );
        }
      });

      mm.add("(max-width: 1023px)", () => {
        // Mobile: text on TOP, hotel BELOW — crisp full opacity (NO SplitText word-by-word reveal),
        // WITH the same smooth LEFT/RIGHT parting transition and center "A Window to Murdeshwar" reveal.
        if (introPin && leftStage && rightStage && centerReveal) {
          gsap.set(centerReveal, { opacity: 0, scale: 0.94, y: 18, force3D: true });

          // PRE-PIN ENTRANCE on mobile too: top text & bottom hotel glide in as About enters view
          const mobPreEnterTl = gsap.timeline({
            scrollTrigger: {
              trigger: introPin,
              start: "top 45%",
              end: "top top",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          });
          mobPreEnterTl.fromTo(
            leftStage,
            { xPercent: -28, opacity: 0, force3D: true },
            { xPercent: 0, opacity: 1, duration: 1, ease: "power2.out" },
            0
          );
          mobPreEnterTl.fromTo(
            rightStage,
            { xPercent: 28, opacity: 0, scale: 0.96, force3D: true },
            { xPercent: 0, opacity: 1, scale: 1, duration: 1, ease: "power2.out" },
            0
          );

          const mobIntroTl = gsap.timeline({
            scrollTrigger: {
              trigger: introPin,
              start: "top top",
              end: "+=155%",
              pin: true,
              scrub: 0.5,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // Hold briefly (0.00 -> 0.34) at full crisp readability, then part OUT LEFT / RIGHT
          mobIntroTl.to(
            leftStage,
            { xPercent: -86, opacity: 0, duration: 0.32, ease: "sine.inOut" },
            0.34
          );
          mobIntroTl.to(
            rightStage,
            { xPercent: 86, opacity: 0, scale: 0.97, duration: 0.32, ease: "sine.inOut" },
            0.34
          );

          // Reveal "A Window to Murdeshwar" cleanly in the center gap
          mobIntroTl.to(
            centerReveal,
            { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "power3.out" },
            0.48
          );
        }
      });

      // 2. Entry petal-open reveal on the sticky video window (anchored high so no empty top gap appears)
      if (frame && windowArea) {
        gsap.fromTo(
          frame,
          { scale: 0.68, borderRadius: "0px 42% 0px 42%", transformOrigin: "center 16%" },
          {
            scale: 1,
            borderRadius: "0px 26% 0px 26%",
            transformOrigin: "center 16%",
            ease: "power2.out",
            scrollTrigger: {
              trigger: windowArea,
              start: "top 95%",
              end: "top 22%",
              scrub: 0.6,
            },
          }
        );
      }

      if (videoScale && windowArea) {
        gsap.fromTo(
          videoScale,
          { scale: 1.1 },
          {
            scale: 1.0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: windowArea,
              start: "top 95%",
              end: "top 18%",
              scrub: 0.6,
            },
          }
        );
      }

      // 3. Each chapter reveals smoothly once as it scrolls into view
      const chapters = section.querySelectorAll<HTMLElement>("[data-chapter]");
      chapters.forEach((chapter) => {
        const rule = chapter.querySelector<HTMLElement>("[data-chapter-rule]");
        const texts = chapter.querySelectorAll<HTMLElement>("[data-chapter-text]");
        const statLines = chapter.querySelectorAll<HTMLElement>("[data-stat-line]");
        const rollEls = chapter.querySelectorAll<HTMLElement>("[data-roll-value]");

        if (rule) {
          gsap.set(rule, { scaleX: 0, transformOrigin: "left center" });
        }
        if (texts.length) {
          gsap.set(texts, { y: 24, opacity: 0 });
        }
        if (statLines.length) {
          gsap.set(statLines, { scaleX: 0, transformOrigin: "left center" });
        }
        rollEls.forEach((el) => {
          el.textContent = "0";
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: chapter,
            start: "top 74%",
            once: true,
          },
        });

        if (rule) {
          tl.to(rule, { scaleX: 1, duration: 0.75, ease: "power2.out" }, 0);
        }
        if (texts.length) {
          tl.to(
            texts,
            { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "power3.out" },
            0.08
          );
        }
        if (statLines.length) {
          tl.to(
            statLines,
            { scaleX: 1, duration: 0.65, stagger: 0.08, ease: "power2.out" },
            0.22
          );
        }

        rollEls.forEach((el, idx) => {
          const target = Number(el.getAttribute("data-roll-value") || "0");
          const proxy = { val: 0 };
          tl.to(
            proxy,
            {
              val: target,
              duration: target > 1000 ? 1.15 : 0.9,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = String(Math.round(proxy.val));
              },
              onComplete: () => {
                el.textContent = String(target);
              },
            },
            0.2 + idx * 0.08
          );
        });
      });
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative w-full overflow-x-clip bg-[#FAF6F1] text-[#14110F]"
    >
      {/* ===================== PART 1: PINNED SPLIT-PARTING (STACKED ON MOBILE / SIDE-BY-SIDE ON DESKTOP) ===================== */}
      <div
        ref={introPinRef}
        className={`relative z-0 w-full overflow-hidden bg-[#FAF6F1] ${
          prefersReducedMotion
            ? "py-24"
            : "flex min-h-[100svh] items-center justify-center"
        }`}
      >
        <div className="relative mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center gap-6 px-6 pt-20 pb-8 md:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:px-14 lg:pt-[96px] lg:pb-12 xl:gap-24">
          {/* TOP (mobile) / LEFT (desktop): Manifesto text */}
          <div
            ref={leftStageRef}
            className="w-full max-w-[540px] text-left will-change-[transform,opacity] lg:w-[44%] lg:max-w-[500px]"
          >
            <div className="mb-4 flex items-center gap-3 md:mb-6">
              <SujayFlower size={20} color="#E3593C" className="shrink-0" />
              <p className="font-sans text-[10.5px] font-semibold tracking-[0.24em] text-[#14110F]/80 uppercase">
                {SITE_CONFIG.about.kicker}
              </p>
            </div>

            <h2
              id="about-heading"
              ref={manifestoRef}
              className="font-serif text-[clamp(1.42rem,5.2vw,1.95rem)] font-light leading-[1.28] tracking-[-0.015em] text-[#14110F] lg:text-[clamp(1.55rem,2.65vw,2.6rem)] lg:leading-[1.24]"
            >
              {SITE_CONFIG.about.manifestoSegments.map((seg, i) => (
                <React.Fragment key={i}>
                  <span
                    data-segment
                    className={seg.accent ? "italic text-[#E3593C]" : "text-[#14110F]"}
                  >
                    {seg.text}
                  </span>
                  {i < SITE_CONFIG.about.manifestoSegments.length - 1 ? " " : ""}
                </React.Fragment>
              ))}
            </h2>

            <p className="mt-5 font-sans text-[11px] tracking-[0.14em] text-[#14110F]/52 uppercase lg:mt-6">
              {SITE_CONFIG.contact.addressLine1}
            </p>
          </div>

          {/* BOTTOM (mobile) / RIGHT (desktop): Transparent hotel cutout */}
          <div
            ref={rightStageRef}
            className="flex w-full items-center justify-center will-change-[transform,opacity] lg:w-[46%] lg:justify-end"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/sujay-hotel-v2.webp"
              alt="Nayak's Sujay building on Murudeshwar Temple Highway"
              width={1105}
              height={1200}
              loading="eager"
              decoding="async"
              className="h-auto max-h-[44svh] w-auto max-w-full object-contain select-none sm:max-h-[52svh] lg:max-h-[74svh]"
            />
          </div>
        </div>

        {/* Heading: emerges smoothly from the center gap on both mobile & desktop */}
        <div
          ref={centerRevealRef}
          className={
            prefersReducedMotion
              ? "mx-auto mt-16 flex max-w-3xl flex-col items-center px-6 text-center"
              : "pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center will-change-[transform,opacity]"
          }
        >
          <SujayFlower size={26} color="#E3593C" className="mb-4 lg:mb-5" />
          <h3 className="font-serif text-[clamp(2.25rem,8.4vw,3.4rem)] font-light leading-[1.04] tracking-[-0.025em] text-[#14110F] lg:text-[clamp(2.6rem,5.4vw,4.9rem)] lg:leading-[1.03]">
            A Window to{" "}
            <span className="italic text-[#E3593C]">Murdeshwar</span>
          </h3>
        </div>
      </div>

      {/* ===================== PART 2: TWO-COLUMN DUAL-VIDEO WINDOW + 3 CHAPTERS ===================== */}
      <div
        ref={windowAreaRef}
        className={`relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-10 px-6 pb-12 md:px-10 lg:grid-cols-12 lg:items-start lg:gap-16 lg:px-14 lg:pb-16 ${
          prefersReducedMotion
            ? "pt-4 lg:pt-8"
            : "-mt-[24svh] pt-0 lg:-mt-[30svh] lg:min-h-[215svh]"
        }`}
      >
        {/* LEFT COLUMN: Sticky 9:16 petal-shaped video window playing both films */}
        <div className="flex flex-col items-center lg:sticky lg:top-[84px] lg:col-span-5 lg:h-[calc(100svh-104px)] lg:justify-center">
          <div
            ref={frameRef}
            style={{
              aspectRatio: "9 / 16",
              borderRadius: "0px 26% 0px 26%",
            }}
            className="relative w-full max-w-[360px] overflow-hidden bg-[#14110F] shadow-[0_28px_72px_-24px_rgba(20,17,15,0.28)] sm:max-w-[400px] lg:h-[min(84svh,calc(100svh-128px))] lg:w-auto lg:max-w-full will-change-[transform,border-radius]"
          >
            <div
              ref={videoScaleRef}
              className="relative h-full w-full will-change-transform"
            >
              {ABOUT_VIDEOS.map((clip, idx) => {
                const isActive = idx === activeClip;
                return (
                  <video
                    key={clip.id}
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    src={clip.src}
                    poster={clip.poster}
                    muted
                    playsInline
                    preload="auto"
                    onTimeUpdate={() => handleTimeUpdate(idx)}
                    onEnded={() => handleClipEnded(idx)}
                    aria-label={clip.label}
                    className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? "z-10 opacity-100" : "z-0 opacity-0 pointer-events-none"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Subtle clip indicator bars */}
          <div className="mt-4 flex items-center gap-3">
            {ABOUT_VIDEOS.map((clip, idx) => {
              const isActive = idx === activeClip;
              return (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => switchToClip(idx)}
                  aria-label={`Play ${clip.label}`}
                  className="group flex cursor-pointer items-center gap-2 py-1 focus-visible:outline-[#E3593C]"
                >
                  <span
                    className={`block h-[2px] rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? "w-8 bg-[#E3593C]"
                        : "w-4 bg-[#14110F]/22 group-hover:bg-[#14110F]/45"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Three quiet chapters, one at a time */}
        <div className="flex flex-col lg:col-span-7 lg:pl-8 xl:pl-14">
          {/* CHAPTER 01 — The temple */}
          <article
            data-chapter
            className="flex flex-col justify-start pt-2 pb-12 lg:min-h-[60svh] lg:pt-5 lg:pb-16"
          >
            <span
              data-chapter-rule
              aria-hidden="true"
              className="mb-8 block h-px w-full bg-[#14110F]/14 will-change-transform"
            />
            <span
              data-chapter-text
              className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#E3593C] uppercase"
            >
              01 · Murdeshwar
            </span>
            <h3
              data-chapter-text
              className="mt-4 font-serif text-[clamp(2.5rem,4.6vw,4.5rem)] font-light leading-[1.03] tracking-[-0.025em] text-[#14110F]"
            >
              The temple
            </h3>
            <p
              data-chapter-text
              className="mt-6 max-w-[38ch] font-sans text-[17px] leading-[1.7] text-[#14110F]/74 md:text-[19px]"
            >
              Set along Murudeshwar Temple Highway, Nayak&apos;s Sujay places the
              sacred town and its towering coastal landmark right at your
              doorstep.
            </p>
            <div data-chapter-text className="mt-10">
              <RollingStat
                value={123}
                suffix="ft"
                label="Shiva statue, a landmark at your doorstep"
              />
            </div>
          </article>

          {/* CHAPTER 02 — The sea */}
          <article
            data-chapter
            className="flex flex-col justify-center py-12 lg:min-h-[66svh] lg:py-14"
          >
            <span
              data-chapter-rule
              aria-hidden="true"
              className="mb-8 block h-px w-full bg-[#14110F]/14 will-change-transform"
            />
            <span
              data-chapter-text
              className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#E3593C] uppercase"
            >
              02 · Arabian Sea
            </span>
            <h3
              data-chapter-text
              className="mt-4 font-serif text-[clamp(2.5rem,4.6vw,4.5rem)] font-light leading-[1.03] tracking-[-0.025em] text-[#14110F]"
            >
              The sea
            </h3>
            <p
              data-chapter-text
              className="mt-6 max-w-[38ch] font-sans text-[17px] leading-[1.7] text-[#14110F]/74 md:text-[19px]"
            >
              Coastal calm and sunset light define the rhythm of every day here
              — quiet mornings by the shore and warm evening air returning from
              the horizon.
            </p>
            <div data-chapter-text className="mt-10 flex flex-col gap-2">
              <span className="font-serif text-[clamp(2.2rem,3.4vw,3.1rem)] font-light italic leading-none text-[#E3593C]">
                Sea &amp; sunset
              </span>
              <span
                aria-hidden="true"
                data-stat-line
                className="mt-1 block h-px w-12 bg-[#14110F]/18 will-change-transform"
              />
              <span className="font-sans text-[11px] font-medium tracking-[0.2em] text-[#14110F]/62 uppercase">
                Karnataka coast calm
              </span>
            </div>
          </article>

          {/* CHAPTER 03 — Your stay */}
          <article
            data-chapter
            className="flex flex-col justify-center py-12 lg:min-h-[66svh] lg:py-14"
          >
            <span
              data-chapter-rule
              aria-hidden="true"
              className="mb-8 block h-px w-full bg-[#14110F]/14 will-change-transform"
            />
            <span
              data-chapter-text
              className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#E3593C] uppercase"
            >
              03 · Nayak Plaza
            </span>
            <h3
              data-chapter-text
              className="mt-4 font-serif text-[clamp(2.5rem,4.6vw,4.5rem)] font-light leading-[1.03] tracking-[-0.025em] text-[#14110F]"
            >
              Your stay
            </h3>
            <p
              data-chapter-text
              className="mt-6 max-w-[38ch] font-sans text-[17px] leading-[1.7] text-[#14110F]/74 md:text-[19px]"
            >
              Built for unhurried rest — clean, calm, and thoughtfully arranged
              for couples, families, and coastal travellers arriving in
              Murdeshwar.
            </p>

            <div
              data-chapter-text
              className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3"
            >
              <RollingStat value={26} label="Rooms" />
              <RollingStat value={2026} label="Opened" />
              <RollingStat value={5} label="Room types" />
            </div>

            <div data-chapter-text className="mt-12">
              <MagneticButton
                variant="dark"
                size="md"
                onClick={onOpenDetailsPrompt}
              >
                Book a Stay
              </MagneticButton>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
