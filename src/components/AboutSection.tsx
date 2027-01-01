"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import { MagneticButton } from "./MagneticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);

if (!gsap.parseEase("sujay")) {
  CustomEase.create("sujay", "0.22, 1, 0.36, 1");
}

interface AboutSectionProps {
  onOpenDetailsPrompt?: () => void;
}

const ARCH_PHOTO_SRC = "/hero-hotel-mobile.jpg";
const ARCH_VIDEO_SRC = "/hero-temple.mp4";
const ARCH_VIDEO_POSTER = "/hero-temple.jpg";
const ARCH_BORDER_RADIUS = "0px 26% 0px 26%";

const PROGRESS_TICKS = ["01", "02", "03"] as const;

interface ChapterStatProps {
  value: number;
  suffix?: string;
  label: string;
  portal?: boolean;
  compact?: boolean;
  statKey: string;
}

function ChapterStat({
  value,
  suffix,
  label,
  portal = false,
  compact = false,
  statKey,
}: ChapterStatProps) {
  return (
    <div data-stat-item className="flex flex-col gap-1.5 md:gap-2">
      <div
        data-portal-numeral={portal ? "true" : undefined}
        className={`flex w-fit items-baseline gap-1 font-serif font-light leading-none tracking-[-0.03em] text-[#E3593C] tabular-nums ${
          compact
            ? "text-[clamp(1.75rem,6.4vw,2.15rem)] md:text-[clamp(2.85rem,4.3vw,4.1rem)]"
            : "text-[clamp(2.4rem,8vw,3.1rem)] md:text-[clamp(3.35rem,5.2vw,4.85rem)]"
        }`}
      >
        <span data-roll-key={statKey} data-roll-target={value}>
          {value}
        </span>
        {suffix ? (
          <span className="font-serif text-[0.44em] font-light italic text-[#E3593C]">
            {suffix}
          </span>
        ) : null}
      </div>
      <span
        aria-hidden="true"
        data-stat-line
        className="block h-px w-8 bg-[#14110F]/20 origin-left md:w-12"
      />
      <span
        data-portal-label={portal ? "true" : undefined}
        className="w-fit font-sans text-[9.5px] font-medium tracking-[0.18em] text-[#14110F]/64 uppercase md:text-[11px] md:tracking-[0.2em]"
      >
        {label}
      </span>
    </div>
  );
}

/**
 * Exact pure-vector SVG paths extracted from Cormorant Garamond 300 (`tabular-nums`:
 * `glyph00007` + `glyph00008`, `letter-spacing: -0.03em`, `upm: 1000`, `USE_TYPO_METRICS`).
 * Using real Bézier paths instead of `<text>` eliminates Chrome's font-hinting /
 * kerning drift during extreme `viewBox` zooms AND renders 100% razor-sharp at any scale.
 */
const GLYPH_2_PATH =
  "M93 -12Q158 -62 202.5 -101.5Q247 -141 274.0 -172.5Q301 -204 313.5 -232.0Q326 -260 326 -288Q326 -331 299.5 -355.0Q273 -379 234 -379Q194 -379 164.5 -349.0Q135 -319 118 -258Q117 -256 111.0 -257.0Q105 -258 106 -261L144 -408Q145 -411 151.0 -409.5Q157 -408 155 -406Q151 -390 156.5 -385.0Q162 -380 169 -380Q184 -380 209.5 -389.5Q235 -399 270 -399Q321 -399 350.0 -371.0Q379 -343 379 -299Q379 -274 367.5 -248.5Q356 -223 331.0 -194.0Q306 -165 265.0 -129.5Q224 -94 164 -48Q160 -45 162.0 -43.0Q164 -41 168 -41Q246 -41 293.0 -42.5Q340 -44 364.5 -50.0Q389 -56 399.5 -70.5Q410 -85 416 -110Q417 -112 422.5 -111.5Q428 -111 428 -109L414 -11Q414 -7 411.5 -3.5Q409 0 405 0Q334 0 254.5 0.0Q175 0 100 0Q96 0 93.0 -4.0Q90 -8 93 -12Z";
const GLYPH_6_PATH =
  "M775.0 -282Q824.0 -282 852.5 -264.0Q881.0 -246 894.0 -218.0Q907.0 -190 907.0 -159Q907.0 -112 880.0 -72.5Q853.0 -33 808.5 -10.0Q764.0 13 709.0 13Q626.0 13 577.0 -44.5Q528.0 -102 528.0 -208Q528.0 -301 569.5 -390.5Q611.0 -480 690.0 -551.5Q769.0 -623 879.0 -661Q883.0 -662 885.0 -657.0Q887.0 -652 884.0 -650Q784.0 -606 717.0 -535.5Q650.0 -465 616.5 -384.0Q583.0 -303 583.0 -226Q583.0 -165 601.0 -115.0Q619.0 -65 653.5 -35.0Q688.0 -5 737.0 -5Q788.0 -5 820.0 -39.0Q852.0 -73 852.0 -133Q852.0 -185 826.5 -221.0Q801.0 -257 746.0 -257Q718.0 -257 693.5 -245.0Q669.0 -233 639.0 -206Q637.0 -203 632.0 -206.5Q627.0 -210 629.0 -213Q656.0 -247 693.0 -264.5Q730.0 -282 775.0 -282Z";
const GLYPH_UPM = 1000;
const GLYPH_26_CENTER_X = 461;
const GLYPH_26_CENTER_Y = -318.5;
// Exact 2D EDT pole of inaccessibility inside the thickest solid orange stroke of "6"
// (verified radius = 29.83 font units, 0 non-fill pixels inside circle)
const POLE_6_X = 562;
const POLE_6_Y = -145;
const POLE_6_SAFE_R = 25;

/**
 * ABOUT — Single pinned stage (100svh, ScrollTrigger pin + scrub: 0.8):
 * - Desktop: +=500% scroll length, two columns (arch window + text column).
 * - Mobile:  +=400% scroll length, arch on top (~62svh) + text underneath (~30svh).
 * - Master timeline p = 0 -> 1:
 *   0.00-0.10 Intro manifesto (real line-mask rise) + hotel photo inside arch
 *   0.10-0.25 Window opens: arch moves center-left, photo crossfades to video, label fades in
 *   0.25-0.45 Chapter 01: The temple (123 ft count-up ~1.2s)
 *   0.45-0.65 Chapter 02: The sea (slow video scale 1.00 -> 1.06 inside arch)
 *   0.65-0.85 Chapter 03: Your stay (26 / 2026 / 5 stats + Book a stay button)
 *   0.85-1.00 Finale: everything fades out except single "26", zoomed in place into solid "6" -> Amenities
 */
export function AboutSection({ onOpenDetailsPrompt }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  // Arch & media refs
  const archMoverRef = useRef<HTMLDivElement>(null);
  const archLabelRef = useRef<HTMLParagraphElement>(null);
  const archPhotoRef = useRef<HTMLImageElement>(null);
  const archVideoWrapRef = useRef<HTMLDivElement>(null);
  const archVideoScaleRef = useRef<HTMLDivElement>(null);
  const archVideoRef = useRef<HTMLVideoElement>(null);

  // Intro text refs
  const introWrapRef = useRef<HTMLDivElement>(null);
  const introTopLabelRef = useRef<HTMLParagraphElement>(null);
  const introHeadlineRef = useRef<HTMLHeadingElement>(null);
  const introBottomLabelRef = useRef<HTMLParagraphElement>(null);

  // Chapter refs
  const ch1WrapRef = useRef<HTMLElement>(null);
  const ch1EyebrowRef = useRef<HTMLSpanElement>(null);
  const ch1TitleRef = useRef<HTMLHeadingElement>(null);
  const ch1BodyRef = useRef<HTMLParagraphElement>(null);
  const ch1StatRef = useRef<HTMLDivElement>(null);

  const ch2WrapRef = useRef<HTMLElement>(null);
  const ch2EyebrowRef = useRef<HTMLSpanElement>(null);
  const ch2TitleRef = useRef<HTMLHeadingElement>(null);
  const ch2BodyRef = useRef<HTMLParagraphElement>(null);
  const ch2StatRef = useRef<HTMLDivElement>(null);

  const ch3WrapRef = useRef<HTMLElement>(null);
  const ch3EyebrowRef = useRef<HTMLSpanElement>(null);
  const ch3TitleRef = useRef<HTMLHeadingElement>(null);
  const ch3BodyRef = useRef<HTMLParagraphElement>(null);
  const ch3StatsRef = useRef<HTMLDivElement>(null);
  const ch3BtnRef = useRef<HTMLDivElement>(null);

  // Progress rail refs
  const railRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);
  const railNumRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const railBarRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Finale single "26" zoom stage refs
  const zoomStageRef = useRef<HTMLDivElement>(null);
  const big26SvgRef = useRef<SVGSVGElement>(null);

  // Media readiness flags
  const inViewRef = useRef(false);
  const videoPlayingRef = useRef(false);
  const { prefersReducedMotion } = useSmoothScroll();

  // Pre-decode hotel photo & video poster before starting animations
  useEffect(() => {
    const decodeImg = (src: string) => {
      const img = new Image();
      img.src = src;
      if (typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
    };
    decodeImg(ARCH_PHOTO_SRC);
    decodeImg(ARCH_VIDEO_POSTER);
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion) return;

      const archMover = archMoverRef.current;
      const archLabel = archLabelRef.current;
      const archPhoto = archPhotoRef.current;
      const archVideoWrap = archVideoWrapRef.current;
      const archVideoScale = archVideoScaleRef.current;
      const archVideo = archVideoRef.current;

      const introWrap = introWrapRef.current;
      const introTopLabel = introTopLabelRef.current;
      const introHeadline = introHeadlineRef.current;
      const introBottomLabel = introBottomLabelRef.current;

      const ch1Wrap = ch1WrapRef.current;
      const ch1Eyebrow = ch1EyebrowRef.current;
      const ch1Title = ch1TitleRef.current;
      const ch1Body = ch1BodyRef.current;
      const ch1Stat = ch1StatRef.current;

      const ch2Wrap = ch2WrapRef.current;
      const ch2Eyebrow = ch2EyebrowRef.current;
      const ch2Title = ch2TitleRef.current;
      const ch2Body = ch2BodyRef.current;
      const ch2Stat = ch2StatRef.current;

      const ch3Wrap = ch3WrapRef.current;
      const ch3Eyebrow = ch3EyebrowRef.current;
      const ch3Title = ch3TitleRef.current;
      const ch3Body = ch3BodyRef.current;
      const ch3Stats = ch3StatsRef.current;
      const ch3Btn = ch3BtnRef.current;

      const rail = railRef.current;
      const railFill = railFillRef.current;

      const zoomStage = zoomStageRef.current;
      const big26Svg = big26SvgRef.current;
      const smallNumEl = section.querySelector<HTMLElement>("[data-portal-numeral]");

      if (
        !archMover ||
        !archLabel ||
        !archPhoto ||
        !archVideoWrap ||
        !archVideoScale ||
        !archVideo ||
        !introWrap ||
        !introTopLabel ||
        !introHeadline ||
        !introBottomLabel ||
        !ch1Wrap ||
        !ch1Eyebrow ||
        !ch1Title ||
        !ch1Body ||
        !ch1Stat ||
        !ch2Wrap ||
        !ch2Eyebrow ||
        !ch2Title ||
        !ch2Body ||
        !ch2Stat ||
        !ch3Wrap ||
        !ch3Eyebrow ||
        !ch3Title ||
        !ch3Body ||
        !ch3Stats ||
        !ch3Btn ||
        !rail ||
        !railFill ||
        !zoomStage ||
        !big26Svg ||
        !smallNumEl
      ) {
        return;
      }

      const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
      const sujayEase = gsap.parseEase("sujay");

      const syncOrangeTheme = (isOrange: boolean) => {
        if (isOrange) {
          document.body.dataset.aboutOrange = "true";
        } else {
          delete document.body.dataset.aboutOrange;
        }
        if (
          document.body.dataset.aboutOrange === "true" ||
          document.body.dataset.amenitiesOrange === "true"
        ) {
          document.body.dataset.theme = "on-orange";
        } else {
          delete document.body.dataset.theme;
        }
      };

      const dispatchZoomState = (complete: boolean) => {
        window.dispatchEvent(
          new CustomEvent("sujay:about-zoom-state", { detail: { complete } })
        );
      };

      const syncVideoPlayback = (p: number) => {
        const shouldPlay = inViewRef.current && p >= 0.105 && p < 0.90;
        if (shouldPlay && !videoPlayingRef.current) {
          videoPlayingRef.current = true;
          archVideo.play().catch(() => {
            videoPlayingRef.current = false;
          });
        } else if (!shouldPlay && videoPlayingRef.current) {
          videoPlayingRef.current = false;
          archVideo.pause();
        }
      };

      // Count-up controllers (123 ft ~1.2s, Ch03 stats ~1.0-1.2s) with clean reverse reset
      const rollState = {
        ch1: false,
        ch3: false,
      };
      const rollTweens: { ch1: gsap.core.Tween[]; ch3: gsap.core.Tween[] } = {
        ch1: [],
        ch3: [],
      };
      const clearGroupTweens = (group: "ch1" | "ch3") => {
        while (rollTweens[group].length) {
          rollTweens[group].pop()?.kill();
        }
      };
      const clearAllRollTweens = () => {
        clearGroupTweens("ch1");
        clearGroupTweens("ch3");
      };
      const setRollElsImmediate = (container: HTMLElement, toZero: boolean) => {
        container.querySelectorAll<HTMLElement>("[data-roll-target]").forEach((el) => {
          el.textContent = toZero ? "0" : el.getAttribute("data-roll-target") || "0";
        });
      };
      const triggerCountUp = (
        group: "ch1" | "ch3",
        container: HTMLElement,
        durationSec: number
      ) => {
        clearGroupTweens(group);
        const els = container.querySelectorAll<HTMLElement>("[data-roll-target]");
        els.forEach((el, idx) => {
          const target = Number(el.getAttribute("data-roll-target") || "0");
          const proxy = { val: 0 };
          el.textContent = "0";
          const tw = gsap.to(proxy, {
            val: target,
            duration: target > 1000 ? Math.max(durationSec, 1.2) : durationSec,
            delay: idx * 0.06,
            ease: "sujay",
            onUpdate: () => {
              el.textContent = String(Math.round(proxy.val));
            },
            onComplete: () => {
              el.textContent = String(target);
            },
          });
          rollTweens[group].push(tw);
        });
      };

      // Will-change management — enable only while section is active
      const willChangeEls: HTMLElement[] = [
        archMover,
        archLabel,
        archPhoto,
        archVideoWrap,
        archVideoScale,
        introTopLabel,
        introBottomLabel,
        ch1Eyebrow,
        ch1Stat,
        ch2Eyebrow,
        ch2Stat,
        ch3Eyebrow,
        ch3Stats,
        ch3Btn,
        rail,
        railFill,
      ];
      const setWillChange = (active: boolean) => {
        const val = active ? "transform, opacity" : "auto";
        willChangeEls.forEach((el) => {
          el.style.willChange = val;
        });
      };

      // Track active rail styling imperatively (zero React churn)
      let lastRailActive = -1;
      const updateRailActive = (idx: number) => {
        if (idx === lastRailActive) return;
        lastRailActive = idx;
        for (let i = 0; i < 3; i++) {
          const numEl = railNumRefs.current[i];
          const barEl = railBarRefs.current[i];
          const isActive = i === idx;
          if (numEl) {
            numEl.style.color = isActive ? "#E3593C" : "rgba(20, 17, 15, 0.36)";
            numEl.style.fontWeight = isActive ? "600" : "500";
          }
          if (barEl) {
            barEl.style.backgroundColor = isActive
              ? "#E3593C"
              : "rgba(20, 17, 15, 0.2)";
            barEl.style.transform = isActive ? "scaleX(1.65)" : "scaleX(1)";
          }
        }
      };

      // MatchMedia for desktop (>= 768px) and mobile (<= 767px)
      const mm = gsap.matchMedia();

      const setupStage = (isDesktop: boolean) => {
        let splits: SplitText[] = [];
        let introLines: HTMLElement[] = [];
        let ch1TitleLines: HTMLElement[] = [];
        let ch1BodyLines: HTMLElement[] = [];
        let ch2TitleLines: HTMLElement[] = [];
        let ch2BodyLines: HTMLElement[] = [];
        let ch3TitleLines: HTMLElement[] = [];
        let ch3BodyLines: HTMLElement[] = [];

        const revertSplits = () => {
          splits.forEach((s) => s.revert());
          splits = [];
          introLines = [];
          ch1TitleLines = [];
          ch1BodyLines = [];
          ch2TitleLines = [];
          ch2BodyLines = [];
          ch3TitleLines = [];
          ch3BodyLines = [];
        };

        const splitEl = (el: HTMLElement): HTMLElement[] => {
          const sp = new SplitText(el, {
            type: "lines",
            mask: "lines",
            linesClass: "about-split-line",
          });
          splits.push(sp);
          return sp.lines as HTMLElement[];
        };

        const buildSplits = () => {
          revertSplits();
          introLines = splitEl(introHeadline);
          ch1TitleLines = splitEl(ch1Title);
          ch1BodyLines = splitEl(ch1Body);
          ch2TitleLines = splitEl(ch2Title);
          ch2BodyLines = splitEl(ch2Body);
          ch3TitleLines = splitEl(ch3Title);
          ch3BodyLines = splitEl(ch3Body);
        };

        // Arch geometry (pure transform from Intro position to Open position)
        let archGeom = {
          introX: 0,
          introY: 0,
          introScale: 0.78,
          openX: 0,
          openY: 0,
          openScale: 1,
        };

        const measureArch = () => {
          const vw = window.innerWidth;
          const vh = section.clientHeight || window.innerHeight;
          const archW = archMover.offsetWidth || (isDesktop ? 500 : 280);
          const archH = archMover.offsetHeight || (isDesktop ? 640 : 440);

          if (isDesktop) {
            // Open: center-left column with clearance below navbar + label
            const openLeft = Math.max(36, Math.min(88, vw * 0.055));
            const labelReserve = 108;
            const bottomMargin = 32;
            const openCenterY =
              labelReserve + (vh - labelReserve - bottomMargin) / 2;
            const openCenterX = openLeft + archW / 2;

            // Intro: sits calmly on the right half
            const introScale = Math.min(0.84, Math.max(0.68, (vw * 0.34) / archW));
            const introCenterX = vw * 0.73;
            const introCenterY = Math.max(
              88 + (archH * introScale) / 2,
              vh * 0.525
            );

            archGeom = {
              introX: introCenterX - archW / 2,
              introY: introCenterY - archH / 2,
              introScale,
              openX: openCenterX - archW / 2,
              openY: openCenterY - archH / 2,
              openScale: 1,
            };
          } else {
            // Mobile: arch sits on top (~58-62svh open), text underneath (~30svh)
            const navClear = 70;
            const labelClear = 22;
            const topOpen = navClear + labelClear;
            const openScale = 1;
            const openX = (vw - archW) / 2;
            const openY = topOpen;

            // Intro on mobile: slightly smaller arch higher up so Intro manifesto fits cleanly below
            const introScale = 0.78;
            const introTop = navClear + 6;
            const introCenterY = introTop + (archH * introScale) / 2;
            const introX = (vw - archW) / 2;
            const introY = introCenterY - archH / 2;

            archGeom = {
              introX,
              introY,
              introScale,
              openX,
              openY,
              openScale,
            };
          }

          // Position "A WINDOW TO MURDESHWAR" centered directly above open arch
          const archLabelTop = Math.max(isDesktop ? 82 : 70, archGeom.openY - (isDesktop ? 28 : 20));
          archLabel.style.left = `${archGeom.openX.toFixed(1)}px`;
          archLabel.style.top = `${archLabelTop.toFixed(1)}px`;
          archLabel.style.width = `${archW}px`;
        };

        // Finale "26" zoom — pure vector Bézier paths (zero font-hinting drift, zero bitmap blur!)
        let vb = {
          fx: 0.5,
          fy: 0.5,
          aspect: 16 / 9,
          w0: 1440,
          w1: 20,
        };
        let lastComplete: boolean | null = null;
        let lastZoomActive = false;

        const measureStartOffset = () => {
          const stageR = zoomStage.getBoundingClientRect();
          const numR = smallNumEl.getBoundingClientRect();
          const stageW = Math.max(1, stageR.width);
          const stageH = Math.max(1, stageR.height);
          const smallFontSize = Math.max(12, parseFloat(getComputedStyle(smallNumEl).fontSize) || 64);

          const uPerPx0 = GLYPH_UPM / smallFontSize;
          const smallCX = numR.left - stageR.left + numR.width / 2;
          const smallCY = numR.top - stageR.top + numR.height / 2;

          // Lock the verified solid-orange pole of "6" dead at its exact live pixel coordinate
          const originScreenX = smallCX + (POLE_6_X - GLYPH_26_CENTER_X) / uPerPx0;
          const originScreenY = smallCY + (POLE_6_Y - GLYPH_26_CENTER_Y) / uPerPx0;

          const fx = originScreenX / stageW;
          const fy = originScreenY / stageH;
          const aspect = stageW / stageH;
          const w0 = stageW * uPerPx0;

          // End viewBox places all 4 viewport corners strictly inside the solid orange circle (r = 29.83)
          const farCornerFactor = Math.hypot(
            Math.max(fx, 1 - fx) * aspect,
            Math.max(fy, 1 - fy)
          );
          const h1 = POLE_6_SAFE_R / Math.max(0.01, farCornerFactor);
          const w1 = h1 * aspect;

          vb = { fx, fy, aspect, w0, w1 };
        };

        const setSvgViewBoxAt = (t: number) => {
          const curW = vb.w0 * Math.pow(vb.w1 / vb.w0, t);
          const curH = curW / vb.aspect;
          const curX = POLE_6_X - vb.fx * curW;
          const curY = POLE_6_Y - vb.fy * curH;
          big26Svg.setAttribute(
            "viewBox",
            `${curX.toFixed(3)} ${curY.toFixed(3)} ${curW.toFixed(3)} ${curH.toFixed(3)}`
          );
        };

        const recomputePortal = () => {
          measureStartOffset();
        };

        // Helper: apply line-mask enter/hold/exit strictly from local progress values
        const applyMaskedLines = (
          lines: HTMLElement[],
          enterP: number,
          exitP: number,
          staggerStep: number
        ) => {
          const n = lines.length;
          for (let i = 0; i < n; i++) {
            const inOffset = i * staggerStep;
            const outOffset = i * staggerStep * 0.7;
            const tIn = sujayEase(clamp01((enterP - inOffset) / Math.max(0.01, 1 - (n - 1) * staggerStep)));
            const tOut = sujayEase(clamp01((exitP - outOffset) / Math.max(0.01, 1 - (n - 1) * staggerStep * 0.7)));
            const yPct = (1 - tIn) * 106 - tOut * 108;
            lines[i].style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
          }
        };

        const applyHairlines = (container: HTMLElement, t: number) => {
          const et = sujayEase(clamp01(t));
          container.querySelectorAll<HTMLElement>("[data-stat-line]").forEach((line) => {
            line.style.transform = `scaleX(${et.toFixed(3)})`;
          });
        };

        // Pure deterministic frame renderer driven by ONE master progress p (0..1)
        const applyMaster = (p: number) => {
          syncVideoPlayback(p);

          // === 1. INTRO (0.00 -> 0.10, exit 0.10 -> 0.17) ===
          const introVisible = p < 0.18;
          introWrap.style.visibility = introVisible ? "visible" : "hidden";
          if (introVisible) {
            const topIn = sujayEase(clamp01(p / 0.032));
            const topOut = sujayEase(clamp01((p - 0.10) / 0.048));
            introTopLabel.style.opacity = (topIn * (1 - topOut)).toFixed(3);
            introTopLabel.style.transform = `translate3d(0, ${((1 - topIn) * 14 - topOut * 16).toFixed(1)}px, 0)`;

            const headInP = clamp01((p - 0.004) / 0.042);
            const headOutP = clamp01((p - 0.102) / 0.062);
            applyMaskedLines(introLines, headInP, headOutP, 0.08);

            const botIn = sujayEase(clamp01((p - 0.016) / 0.034));
            const botOut = sujayEase(clamp01((p - 0.10) / 0.048));
            introBottomLabel.style.opacity = (botIn * (1 - botOut)).toFixed(3);
            introBottomLabel.style.transform = `translate3d(0, ${((1 - botIn) * 12 - botOut * 14).toFixed(1)}px, 0)`;
          }

          // === 2. ARCH MOTION & MEDIA CROSSFADE (0.10 -> 0.25) ===
          const archMoveT = sujayEase(clamp01((p - 0.11) / 0.13));
          const ax = archGeom.introX + (archGeom.openX - archGeom.introX) * archMoveT;
          const ay = archGeom.introY + (archGeom.openY - archGeom.introY) * archMoveT;
          const as = archGeom.introScale + (archGeom.openScale - archGeom.introScale) * archMoveT;

          // Fade arch, label & rail cleanly during Finale (0.85 -> 0.905)
          const finaleFadeOut = sujayEase(clamp01((p - 0.85) / 0.055));
          const stageRestAlpha = 1 - finaleFadeOut;

          archMover.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0) scale(${as.toFixed(4)})`;
          archMover.style.opacity = stageRestAlpha.toFixed(3);
          archMover.style.visibility = finaleFadeOut >= 0.999 ? "hidden" : "visible";

          const crossT = sujayEase(clamp01((p - 0.135) / 0.085));
          archPhoto.style.opacity = (1 - crossT).toFixed(3);
          archVideoWrap.style.opacity = crossT.toFixed(3);

          // Slow video scale 1.00 -> 1.06 while Chapter 02 is active (0.45 -> 0.65)
          const seaZoomT = sujayEase(clamp01((p - 0.45) / 0.20));
          const vidScale = 1 + 0.06 * seaZoomT;
          archVideoScale.style.transform = `scale(${vidScale.toFixed(4)})`;

          // Label "A WINDOW TO MURDESHWAR" fades in above arch (0.18 -> 0.245)
          const labelIn = sujayEase(clamp01((p - 0.18) / 0.065));
          archLabel.style.opacity = (labelIn * stageRestAlpha).toFixed(3);
          archLabel.style.transform = `translate3d(0, ${((1 - labelIn) * 12).toFixed(1)}px, 0)`;
          archLabel.style.visibility = finaleFadeOut >= 0.999 || labelIn <= 0.001 ? "hidden" : "visible";

          // === 3. PROGRESS RAIL (0.21 -> 0.85) ===
          const railIn = sujayEase(clamp01((p - 0.21) / 0.045));
          rail.style.opacity = (railIn * stageRestAlpha).toFixed(3);
          rail.style.visibility = railIn <= 0.001 || finaleFadeOut >= 0.999 ? "hidden" : "visible";
          const chapterSpanP = clamp01((p - 0.25) / 0.60);
          railFill.style.transform = `scaleY(${chapterSpanP.toFixed(4)})`;
          if (p < 0.45) {
            updateRailActive(0);
          } else if (p < 0.65) {
            updateRailActive(1);
          } else {
            updateRailActive(2);
          }

          // === 4. CHAPTER 01 — The temple (0.25 -> 0.45) ===
          const ch1Vis = p >= 0.24 && p < 0.465;
          ch1Wrap.style.visibility = ch1Vis ? "visible" : "hidden";
          if (ch1Vis) {
            const c1In = clamp01((p - 0.25) / 0.055);
            const c1Out = clamp01((p - 0.41) / 0.045);
            const c1InE = sujayEase(c1In);
            const c1OutE = sujayEase(c1Out);

            ch1Eyebrow.style.opacity = (c1InE * (1 - c1OutE)).toFixed(3);
            ch1Eyebrow.style.transform = `translate3d(0, ${((1 - c1InE) * 12 - c1OutE * 14).toFixed(1)}px, 0)`;
            applyMaskedLines(ch1TitleLines, clamp01((p - 0.255) / 0.048), c1Out, 0.12);
            applyMaskedLines(ch1BodyLines, clamp01((p - 0.265) / 0.058), c1Out, 0.09);

            const stIn = sujayEase(clamp01((p - 0.28) / 0.048));
            ch1Stat.style.opacity = (stIn * (1 - c1OutE)).toFixed(3);
            ch1Stat.style.transform = `translate3d(0, ${((1 - stIn) * 14 - c1OutE * 14).toFixed(1)}px, 0)`;
            applyHairlines(ch1Stat, (p - 0.285) / 0.04);
          }

          // Trigger ~1.2s count-up on entering Ch 01, reset cleanly if scrolled back up
          if (p >= 0.25 && !rollState.ch1) {
            rollState.ch1 = true;
            triggerCountUp("ch1", ch1Stat, 1.2);
          } else if (p < 0.22 && rollState.ch1) {
            rollState.ch1 = false;
            clearGroupTweens("ch1");
            setRollElsImmediate(ch1Stat, true);
          }

          // === 5. CHAPTER 02 — The sea (0.45 -> 0.65) ===
          const ch2Vis = p >= 0.445 && p < 0.665;
          ch2Wrap.style.visibility = ch2Vis ? "visible" : "hidden";
          if (ch2Vis) {
            const c2In = clamp01((p - 0.455) / 0.055);
            const c2Out = clamp01((p - 0.61) / 0.045);
            const c2InE = sujayEase(c2In);
            const c2OutE = sujayEase(c2Out);

            ch2Eyebrow.style.opacity = (c2InE * (1 - c2OutE)).toFixed(3);
            ch2Eyebrow.style.transform = `translate3d(0, ${((1 - c2InE) * 12 - c2OutE * 14).toFixed(1)}px, 0)`;
            applyMaskedLines(ch2TitleLines, clamp01((p - 0.46) / 0.048), c2Out, 0.12);
            applyMaskedLines(ch2BodyLines, clamp01((p - 0.47) / 0.058), c2Out, 0.09);

            const stIn = sujayEase(clamp01((p - 0.485) / 0.048));
            ch2Stat.style.opacity = (stIn * (1 - c2OutE)).toFixed(3);
            ch2Stat.style.transform = `translate3d(0, ${((1 - stIn) * 14 - c2OutE * 14).toFixed(1)}px, 0)`;
            applyHairlines(ch2Stat, (p - 0.49) / 0.04);
          }

          // === 6. CHAPTER 03 — Your stay (0.65 -> 0.85) ===
          const ch3Vis = p >= 0.645 && finaleFadeOut < 0.999;
          ch3Wrap.style.visibility = ch3Vis ? "visible" : "hidden";
          const btnActive = p >= 0.715 && p < 0.86;
          ch3Wrap.style.pointerEvents = btnActive ? "auto" : "none";

          if (ch3Vis) {
            const c3In = clamp01((p - 0.655) / 0.055);
            const c3InE = sujayEase(c3In);
            const c3OutE = finaleFadeOut;

            ch3Eyebrow.style.opacity = (c3InE * (1 - c3OutE)).toFixed(3);
            ch3Eyebrow.style.transform = `translate3d(0, ${((1 - c3InE) * 12 - c3OutE * 14).toFixed(1)}px, 0)`;
            applyMaskedLines(ch3TitleLines, clamp01((p - 0.66) / 0.048), c3OutE, 0.12);
            applyMaskedLines(ch3BodyLines, clamp01((p - 0.67) / 0.058), c3OutE, 0.09);

            const stIn = sujayEase(clamp01((p - 0.685) / 0.048));
            // Keep ch3Stats wrapper opacity intact for the non-26 items fading independently during finale
            ch3Stats.style.opacity = stIn.toFixed(3);
            ch3Stats.style.transform = `translate3d(0, ${((1 - stIn) * 12).toFixed(1)}px, 0)`;
            applyHairlines(ch3Stats, (p - 0.69) / 0.04);

            // Fade out the other two stats (2026 & 5) + all labels/hairlines during Finale while keeping single "26"
            ch3Stats.querySelectorAll<HTMLElement>("[data-stat-item]").forEach((item) => {
              const isPortalItem = Boolean(item.querySelector("[data-portal-numeral]"));
              if (isPortalItem) {
                const lbl = item.querySelector<HTMLElement>("[data-portal-label]");
                const line = item.querySelector<HTMLElement>("[data-stat-line]");
                if (lbl) lbl.style.opacity = (1 - c3OutE).toFixed(3);
                if (line) line.style.opacity = (1 - c3OutE).toFixed(3);
              } else {
                item.style.opacity = (1 - c3OutE).toFixed(3);
              }
            });

            // "Book a stay" button fades in at end of Ch 03 entry (0.71 -> 0.745), fades out on Finale
            const btnIn = sujayEase(clamp01((p - 0.71) / 0.035));
            ch3Btn.style.opacity = (btnIn * (1 - c3OutE)).toFixed(3);
            ch3Btn.style.transform = `translate3d(0, ${((1 - btnIn) * 12 - c3OutE * 10).toFixed(1)}px, 0)`;
          }

          if (p >= 0.65 && !rollState.ch3) {
            rollState.ch3 = true;
            triggerCountUp("ch3", ch3Stats, 1.0);
          } else if (p < 0.62 && rollState.ch3) {
            rollState.ch3 = false;
            clearGroupTweens("ch3");
            setRollElsImmediate(ch3Stats, true);
          }

          // === 7. FINALE — Single "26" zoom in place into thick solid "6" stroke (0.85 -> 1.00) ===
          if (p <= 0.8505) {
            lastZoomActive = false;
            zoomStage.style.visibility = "hidden";
            setSvgViewBoxAt(0);
            smallNumEl.style.visibility = "";
            smallNumEl.style.opacity = "";
            syncOrangeTheme(false);
            if (lastComplete !== false) {
              lastComplete = false;
              dispatchZoomState(false);
            }
            return;
          }

          // Ensure "26" displays final digits and anchor SVG directly over it on entry
          if (!lastZoomActive) {
            lastZoomActive = true;
            const numSpan = smallNumEl.querySelector<HTMLElement>("[data-roll-key='rooms']");
            if (numSpan && numSpan.textContent !== "26") {
              clearGroupTweens("ch3");
              setRollElsImmediate(ch3Stats, false);
            }
            measureStartOffset();
          }

          // Immediately hide original small "26" — strictly ONE "26" on screen at all times
          smallNumEl.style.visibility = "hidden";
          smallNumEl.style.opacity = "0";
          zoomStage.style.visibility = "visible";

          const zoomStart = 0.852;
          const zoomEnd = 0.99;
          const t = clamp01((p - zoomStart) / (zoomEnd - zoomStart));
          setSvgViewBoxAt(t);
          syncOrangeTheme(t > 0.80);

          const isComplete = p >= 0.999;
          if (lastComplete !== isComplete) {
            lastComplete = isComplete;
            dispatchZoomState(isComplete);
          }
        };

        // Initialize count-up digits to 0 so they roll up cleanly when entering each chapter
        let lastSplitW = window.innerWidth;
        setRollElsImmediate(ch1Stat, true);
        setRollElsImmediate(ch3Stats, true);
        buildSplits();
        measureArch();
        recomputePortal();
        applyMaster(0);

        const st = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: isDesktop ? "+=500%" : "+=400%",
          pin: true,
          scrub: 0.8,
          refreshPriority: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            inViewRef.current = self.isActive;
            setWillChange(self.isActive);
            syncVideoPlayback(self.progress);
          },
          onRefresh: (self) => {
            const nextW = window.innerWidth;
            if (Math.abs(nextW - lastSplitW) > 1) {
              lastSplitW = nextW;
              buildSplits();
            }
            measureArch();
            recomputePortal();
            applyMaster(self.progress);
          },
          onEnterBack: () => {
            lastComplete = false;
            dispatchZoomState(false);
          },
          onUpdate: (self) => {
            applyMaster(self.progress);
          },
          onLeave: () => {
            applyMaster(1);
            lastComplete = true;
            dispatchZoomState(true);
            videoPlayingRef.current = false;
            archVideo.pause();
            setWillChange(false);
          },
          onLeaveBack: () => {
            applyMaster(0);
            videoPlayingRef.current = false;
            archVideo.pause();
            setWillChange(false);
          },
        });

        let alive = true;
        document.fonts?.ready.then(() => {
          if (!alive) return;
          buildSplits();
          measureArch();
          recomputePortal();
          applyMaster(st.progress);
          ScrollTrigger.refresh();
        });

        return () => {
          alive = false;
          clearAllRollTweens();
          st.kill();
          revertSplits();
          setWillChange(false);
          videoPlayingRef.current = false;
          archVideo.pause();
          smallNumEl.style.visibility = "";
          smallNumEl.style.opacity = "";
          zoomStage.style.visibility = "hidden";
          setRollElsImmediate(ch1Stat, false);
          setRollElsImmediate(ch3Stats, false);
          delete document.body.dataset.aboutOrange;
          if (document.body.dataset.amenitiesOrange !== "true") {
            delete document.body.dataset.theme;
          }
        };
      };

      mm.add("(min-width: 768px)", () => setupStage(true));
      mm.add("(max-width: 767px)", () => setupStage(false));

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  // ===== REDUCED MOTION: calm static reading-order layout, zero pin, paused poster video =====
  if (prefersReducedMotion) {
    return (
      <section
        id="about-window"
        ref={sectionRef}
        aria-label="About Nayak's Sujay"
        className="relative z-20 w-full bg-[#FAF7F2] px-6 py-20 text-[#14110F] md:px-10 lg:px-14 lg:py-28"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <p className="font-sans text-[10.5px] font-semibold tracking-[0.24em] text-[#14110F]/72 uppercase">
                MURDESHWAR · KARNATAKA COAST
              </p>
              <h2 className="mt-5 font-serif text-[clamp(1.65rem,2.9vw,2.75rem)] font-light leading-[1.22] tracking-[-0.015em] text-[#14110F]">
                A quiet coastal stay shaped by{" "}
                <span className="italic text-[#E3593C]">
                  temple-town calm &amp; sunset light,
                </span>{" "}
                where the Arabian Sea breeze meets warm plaster along Murudeshwar
                Temple Highway.{" "}
                <span className="italic text-[#E3593C]">
                  Experience the Divine Comfort.
                </span>
              </h2>
              <p className="mt-6 font-sans text-[11px] tracking-[0.16em] text-[#14110F]/56 uppercase">
                NAYAK PLAZA, MURUDESHWAR TEMPLE HIGHWAY
              </p>
            </div>
            <div className="flex justify-center lg:col-span-6 lg:justify-end">
              <div
                style={{ borderRadius: ARCH_BORDER_RADIUS }}
                className="relative aspect-[9/14] w-full max-w-[380px] overflow-hidden bg-[#14110F] shadow-[0_28px_72px_-24px_rgba(20,17,15,0.22)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ARCH_PHOTO_SRC}
                  alt="Nayak's Sujay hotel along Murudeshwar Temple Highway"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          <div className="mt-20 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="flex flex-col items-center lg:col-span-5">
              <p className="mb-4 font-sans text-[10.5px] font-medium tracking-[0.26em] text-[#14110F]/58 uppercase">
                A WINDOW TO MURDESHWAR
              </p>
              <div
                style={{ borderRadius: ARCH_BORDER_RADIUS }}
                className="relative aspect-[9/14] w-full max-w-[400px] overflow-hidden bg-[#14110F] shadow-[0_28px_72px_-24px_rgba(20,17,15,0.22)]"
              >
                <video
                  poster={ARCH_VIDEO_POSTER}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Murdeshwar Temple & Coast"
                  className="h-full w-full object-cover object-[center_18%]"
                >
                  <source src={ARCH_VIDEO_SRC} type="video/mp4" />
                </video>
              </div>
            </div>

            <div className="flex flex-col gap-16 lg:col-span-7">
              <article>
                <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#E3593C] uppercase">
                  01 · MURDESHWAR
                </span>
                <h3 className="mt-3 font-serif text-[clamp(2.3rem,4.4vw,4rem)] font-light leading-[1.04] tracking-[-0.025em] text-[#14110F]">
                  The temple
                </h3>
                <p className="mt-4 max-w-[42ch] font-sans text-[17px] leading-[1.7] text-[#14110F]/76">
                  Set along Murudeshwar Temple Highway, Nayak&apos;s Sujay places the
                  sacred town and its towering coastal landmark right at your doorstep.
                </p>
                <div className="mt-8">
                  <ChapterStat
                    statKey="shiva-rm"
                    value={123}
                    suffix="ft"
                    label="SHIVA STATUE, A LANDMARK AT YOUR DOORSTEP"
                  />
                </div>
              </article>

              <article>
                <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#E3593C] uppercase">
                  02 · ARABIAN SEA
                </span>
                <h3 className="mt-3 font-serif text-[clamp(2.3rem,4.4vw,4rem)] font-light leading-[1.04] tracking-[-0.025em] text-[#14110F]">
                  The sea
                </h3>
                <p className="mt-4 max-w-[42ch] font-sans text-[17px] leading-[1.7] text-[#14110F]/76">
                  Coastal calm and sunset light define the rhythm of every day here —
                  quiet mornings by the shore and warm evening air returning from the
                  horizon.
                </p>
                <div className="mt-8 flex flex-col gap-2">
                  <span className="font-serif text-[clamp(2.2rem,3.6vw,3.1rem)] font-light italic leading-none text-[#E3593C]">
                    Sea &amp; sunset
                  </span>
                  <span aria-hidden="true" className="block h-px w-12 bg-[#14110F]/20" />
                  <span className="font-sans text-[11px] font-medium tracking-[0.2em] text-[#14110F]/64 uppercase">
                    KARNATAKA COAST CALM
                  </span>
                </div>
              </article>

              <article>
                <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#E3593C] uppercase">
                  03 · NAYAK PLAZA
                </span>
                <h3 className="mt-3 font-serif text-[clamp(2.3rem,4.4vw,4rem)] font-light leading-[1.04] tracking-[-0.025em] text-[#14110F]">
                  Your stay
                </h3>
                <p className="mt-4 max-w-[42ch] font-sans text-[17px] leading-[1.7] text-[#14110F]/76">
                  Built for unhurried rest — clean, calm, and thoughtfully arranged for
                  couples, families, and coastal travellers arriving in Murdeshwar.
                </p>
                <div className="mt-8 grid grid-cols-3 gap-6">
                  <ChapterStat statKey="rooms-rm" value={26} label="ROOMS" compact />
                  <ChapterStat statKey="opened-rm" value={2026} label="OPENED" compact />
                  <ChapterStat statKey="types-rm" value={5} label="ROOM TYPES" compact />
                </div>
                <div className="mt-10">
                  <MagneticButton
                    variant="dark"
                    size="md"
                    onClick={onOpenDetailsPrompt}
                  >
                    Book a stay
                  </MagneticButton>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="about-window"
      ref={sectionRef}
      aria-label="About Nayak's Sujay"
      className="relative z-20 h-[100svh] w-full overflow-hidden bg-[#FAF7F2] text-[#14110F]"
    >
      {/* ===================== ARCH WINDOW (Intro right -> Open center-left / Mobile top 62svh) ===================== */}
      <p
        ref={archLabelRef}
        style={{ opacity: 0, visibility: "hidden" }}
        className="pointer-events-none absolute z-20 text-center font-sans text-[9.5px] font-medium tracking-[0.26em] text-[#14110F]/62 uppercase md:text-[10.5px] md:tracking-[0.28em]"
      >
        A WINDOW TO MURDESHWAR
      </p>

      <div
        ref={archMoverRef}
        style={{ borderRadius: ARCH_BORDER_RADIUS }}
        className="pointer-events-none absolute top-0 left-0 z-10 h-[min(62svh,calc(70svh-104px),calc(100svh-338px))] w-[76vw] max-w-[340px] origin-center overflow-hidden bg-[#14110F] shadow-[0_28px_72px_-26px_rgba(20,17,15,0.28)] md:h-[min(82svh,calc(100svh-140px))] md:w-[min(42vw,580px)] md:max-w-none"
      >
        {/* Hotel photo shown during Intro, crossfades smoothly into the vertical video */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={archPhotoRef}
          src={ARCH_PHOTO_SRC}
          alt="Nayak's Sujay along Murudeshwar Temple Highway"
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Vertical temple & coast video inside the arch mask */}
        <div
          ref={archVideoWrapRef}
          style={{ opacity: 0 }}
          className="absolute inset-0 h-full w-full"
        >
          <div
            ref={archVideoScaleRef}
            className="h-full w-full origin-center"
          >
            <video
              ref={archVideoRef}
              muted
              loop
              playsInline
              preload="metadata"
              poster={ARCH_VIDEO_POSTER}
              aria-label="Murudeshwar temple and Arabian Sea coastline"
              className="h-full w-full object-cover object-[center_18%]"
            >
              <source src={ARCH_VIDEO_SRC} type="video/mp4" />
            </video>
          </div>
        </div>
      </div>

      {/* ===================== INTRO MANIFESTO (p 0.00-0.10, exits upward inside mask 0.10-0.17) ===================== */}
      <div
        ref={introWrapRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex h-[40svh] flex-col justify-center pr-12 pl-6 pb-5 md:inset-y-0 md:right-auto md:left-[max(36px,min(88px,5.5vw))] md:h-auto md:w-[min(47vw,620px)] md:px-0 md:pt-16 md:pb-8"
      >
        <div className="max-w-[560px]">
          <p
            ref={introTopLabelRef}
            className="font-sans text-[9.5px] font-semibold tracking-[0.24em] text-[#14110F]/72 uppercase md:text-[10.5px]"
          >
            MURDESHWAR · KARNATAKA COAST
          </p>
          <h2
            ref={introHeadlineRef}
            className="mt-2.5 font-serif text-[clamp(1.16rem,4.6vw,1.42rem)] font-light leading-[1.24] tracking-[-0.015em] text-[#14110F] md:mt-5 md:text-[clamp(1.75rem,2.95vw,2.85rem)] md:leading-[1.22]"
          >
            A quiet coastal stay shaped by{" "}
            <span className="italic text-[#E3593C]">
              temple-town calm &amp; sunset light,
            </span>{" "}
            where the Arabian Sea breeze meets warm plaster along Murudeshwar
            Temple Highway.{" "}
            <span className="italic text-[#E3593C]">
              Experience the Divine Comfort.
            </span>
          </h2>
          <p
            ref={introBottomLabelRef}
            className="mt-3 font-sans text-[9.5px] tracking-[0.16em] text-[#14110F]/56 uppercase md:mt-6 md:text-[11px]"
          >
            NAYAK PLAZA, MURUDESHWAR TEMPLE HIGHWAY
          </p>
        </div>
      </div>

      {/* ===================== CHAPTER COLUMN (Desktop right half / Mobile bottom ~30svh) ===================== */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex h-[max(30svh,234px)] flex-col justify-center pr-12 pl-6 pb-3 md:inset-y-0 md:right-[clamp(64px,7.5vw,120px)] md:left-[calc(max(36px,min(88px,5.5vw))+min(42vw,580px)+clamp(32px,4.5vw,76px))] md:h-auto md:px-0 md:pt-16 md:pb-8">
        <div className="relative h-full w-full md:h-[min(64svh,520px)]">
          {/* CHAPTER 01 — The temple */}
          <article
            ref={ch1WrapRef}
            style={{ visibility: "hidden" }}
            className="absolute inset-0 flex flex-col justify-center"
          >
            <span
              ref={ch1EyebrowRef}
              className="font-sans text-[9.5px] font-medium tracking-[0.24em] text-[#E3593C] uppercase md:text-[10.5px]"
            >
              01 · MURDESHWAR
            </span>
            <h3
              ref={ch1TitleRef}
              className="mt-1.5 font-serif text-[clamp(1.75rem,6.5vw,2.2rem)] font-light leading-[1.03] tracking-[-0.025em] text-[#14110F] md:mt-4 md:text-[clamp(2.85rem,4.9vw,4.7rem)]"
            >
              The temple
            </h3>
            <p
              ref={ch1BodyRef}
              className="mt-2 max-w-[38ch] font-sans text-[12.5px] leading-[1.48] text-[#14110F]/76 md:mt-5 md:text-[clamp(16px,1.25vw,19px)] md:leading-[1.68]"
            >
              Set along Murudeshwar Temple Highway, Nayak&apos;s Sujay places the
              sacred town and its towering coastal landmark right at your
              doorstep.
            </p>
            <div ref={ch1StatRef} className="mt-3 md:mt-9">
              <ChapterStat
                statKey="shiva"
                value={123}
                suffix="ft"
                label="SHIVA STATUE, A LANDMARK AT YOUR DOORSTEP"
              />
            </div>
          </article>

          {/* CHAPTER 02 — The sea */}
          <article
            ref={ch2WrapRef}
            style={{ visibility: "hidden" }}
            className="absolute inset-0 flex flex-col justify-center"
          >
            <span
              ref={ch2EyebrowRef}
              className="font-sans text-[9.5px] font-medium tracking-[0.24em] text-[#E3593C] uppercase md:text-[10.5px]"
            >
              02 · ARABIAN SEA
            </span>
            <h3
              ref={ch2TitleRef}
              className="mt-1.5 font-serif text-[clamp(1.75rem,6.5vw,2.2rem)] font-light leading-[1.03] tracking-[-0.025em] text-[#14110F] md:mt-4 md:text-[clamp(2.85rem,4.9vw,4.7rem)]"
            >
              The sea
            </h3>
            <p
              ref={ch2BodyRef}
              className="mt-2 max-w-[38ch] font-sans text-[12.5px] leading-[1.48] text-[#14110F]/76 md:mt-5 md:text-[clamp(16px,1.25vw,19px)] md:leading-[1.68]"
            >
              Coastal calm and sunset light define the rhythm of every day here
              — quiet mornings by the shore and warm evening air returning from
              the horizon.
            </p>
            <div
              ref={ch2StatRef}
              className="mt-3 flex flex-col gap-1.5 md:mt-9 md:gap-2"
            >
              <span className="font-serif text-[clamp(1.8rem,6.5vw,2.3rem)] font-light italic leading-none text-[#E3593C] md:text-[clamp(2.4rem,3.6vw,3.3rem)]">
                Sea &amp; sunset
              </span>
              <span
                aria-hidden="true"
                data-stat-line
                className="block h-px w-8 origin-left bg-[#14110F]/20 md:w-12"
              />
              <span className="font-sans text-[9.5px] font-medium tracking-[0.18em] text-[#14110F]/64 uppercase md:text-[11px] md:tracking-[0.2em]">
                KARNATAKA COAST CALM
              </span>
            </div>
          </article>

          {/* CHAPTER 03 — Your stay */}
          <article
            ref={ch3WrapRef}
            style={{ visibility: "hidden", pointerEvents: "none" }}
            className="absolute inset-0 flex flex-col justify-center"
          >
            <span
              ref={ch3EyebrowRef}
              className="font-sans text-[9.5px] font-medium tracking-[0.24em] text-[#E3593C] uppercase md:text-[10.5px]"
            >
              03 · NAYAK PLAZA
            </span>
            <h3
              ref={ch3TitleRef}
              className="mt-1.5 font-serif text-[clamp(1.75rem,6.5vw,2.2rem)] font-light leading-[1.03] tracking-[-0.025em] text-[#14110F] md:mt-4 md:text-[clamp(2.85rem,4.9vw,4.7rem)]"
            >
              Your stay
            </h3>
            <p
              ref={ch3BodyRef}
              className="mt-1.5 max-w-[38ch] font-sans text-[12px] leading-[1.44] text-[#14110F]/76 md:mt-5 md:text-[clamp(16px,1.25vw,19px)] md:leading-[1.68]"
            >
              Built for unhurried rest — clean, calm, and thoughtfully arranged
              for couples, families, and coastal travellers arriving in
              Murdeshwar.
            </p>

            <div
              ref={ch3StatsRef}
              className="mt-3 grid grid-cols-3 gap-3 md:mt-9 md:gap-8"
            >
              <ChapterStat
                statKey="rooms"
                value={26}
                label="ROOMS"
                portal
                compact
              />
              <ChapterStat
                statKey="opened"
                value={2026}
                label="OPENED"
                compact
              />
              <ChapterStat
                statKey="types"
                value={5}
                label="ROOM TYPES"
                compact
              />
            </div>

            <div ref={ch3BtnRef} className="mt-3.5 md:mt-10">
              <MagneticButton
                variant="dark"
                size="sm"
                onClick={onOpenDetailsPrompt}
                className="md:h-12 md:px-6 md:text-[11px]"
              >
                Book a stay
              </MagneticButton>
            </div>
          </article>
        </div>
      </div>

      {/* ===================== FAR-RIGHT PROGRESS RAIL (01 — 02 — 03) ===================== */}
      <div
        ref={railRef}
        aria-hidden="true"
        style={{ opacity: 0, visibility: "hidden" }}
        className="pointer-events-none absolute top-1/2 right-3 z-20 flex -translate-y-1/2 flex-col items-end gap-4 md:right-6 lg:right-8"
      >
        <div className="relative flex flex-col items-end gap-6 py-1 md:gap-7">
          <span className="absolute top-2 right-[3px] bottom-2 w-px bg-[#14110F]/14" />
          <span
            ref={railFillRef}
            className="absolute top-2 right-[3px] bottom-2 w-px origin-top bg-[#E3593C]"
            style={{ transform: "scaleY(0)" }}
          />
          {PROGRESS_TICKS.map((label, idx) => (
            <span
              key={label}
              className="relative flex items-center gap-2 pr-1"
            >
              <span
                ref={(el) => {
                  railNumRefs.current[idx] = el;
                }}
                className="font-sans text-[9px] font-medium tracking-[0.16em] text-[#14110F]/36 tabular-nums transition-colors duration-300 md:text-[10px]"
              >
                {label}
              </span>
              <span
                ref={(el) => {
                  railBarRefs.current[idx] = el;
                }}
                className="block h-px w-2 origin-right bg-[#14110F]/20 transition-colors duration-300"
              />
            </span>
          ))}
        </div>
      </div>

      {/* ===================== TRANSPARENT FINALE ZOOM STAGE (exact vector paths — sharp & locked!) ===================== */}
      <div
        ref={zoomStageRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
        style={{ visibility: "hidden" }}
      >
        <svg
          ref={big26SvgRef}
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
          className="block h-full w-full"
        >
          <path d={GLYPH_2_PATH} fill="#E3593C" />
          <path d={GLYPH_6_PATH} fill="#E3593C" />
        </svg>
      </div>
    </section>
  );
}
