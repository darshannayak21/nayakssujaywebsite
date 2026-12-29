"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SujayFlower } from "./SujayFlower";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Pure standalone minimalist SVG line icons (64x64 viewBox, uniform editorial stroke weight).
 * No boxes, no cards, no fills around icons — just serene coastal line art on warm cream (#F4EFE8).
 */
function AmenityIcon({ id }: { id: string }) {
  const common = {
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.85,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-full w-full",
    "aria-hidden": true,
  };

  switch (id) {
    case "parking":
      return (
        <svg {...common}>
          <path d="M8 24 32 11l24 13" />
          <path d="M12 24v26M52 24v26" strokeOpacity={0.55} />
          <path d="M18 41v-4.5c0-1.4.8-2.6 2-3.2l3.8-6.3c.6-1 1.7-1.5 2.8-1.5h10.8c1.1 0 2.2.6 2.8 1.5l3.8 6.3c1.2.6 2 1.8 2 3.2V41" />
          <path d="M18 41h28M22 41v3.5M42 41v3.5" />
          <circle cx="23.5" cy="36.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="40.5" cy="36.5" r="1.4" fill="currentColor" stroke="none" />
          <path d="M10 50h44" strokeOpacity={0.4} />
        </svg>
      );

    case "lift":
      return (
        <svg {...common}>
          <rect x="13" y="10" width="38" height="44" rx="3" />
          <path d="M32 18v36" strokeOpacity={0.6} />
          <path d="M22 14h20" strokeOpacity={0.4} />
          <path d="M23 30l3.5-3.5L30 30" strokeWidth={1.65} />
          <path d="M34 34l3.5 3.5L41 34" strokeWidth={1.65} />
          <circle cx="32" cy="14" r="1.2" fill="currentColor" stroke="none" />
          <path d="M9 54h46" strokeOpacity={0.45} />
        </svg>
      );

    case "ac":
      return (
        <svg {...common}>
          <rect x="10" y="13" width="44" height="19" rx="3.5" />
          <path d="M16 26.5h32" strokeOpacity={0.55} />
          <circle cx="47.5" cy="19.5" r="1.3" fill="currentColor" stroke="none" />
          <path d="M20 36c-1 4.5 2.5 6.5 1.5 11.5" strokeOpacity={0.78} />
          <path d="M32 36c-1 5.5 2.5 8 1.5 14" />
          <path d="M44 36c-1 4.5 2.5 6.5 1.5 11.5" strokeOpacity={0.78} />
        </svg>
      );

    case "wifi":
      return (
        <svg {...common}>
          <path d="M10 27c12.2-11.8 31.8-11.8 44 0" strokeWidth={2.2} />
          <path d="M17.5 35.5c8-7.6 21-7.6 29 0" strokeWidth={2.1} />
          <path d="M25 43.5c3.9-3.6 10.1-3.6 14 0" strokeWidth={2} />
          <circle cx="32" cy="49.5" r="2.6" fill="currentColor" stroke="none" />
        </svg>
      );

    case "hot-water":
      return (
        <svg {...common}>
          <path d="M32 14c-8.5 10.2-13.5 18-13.5 24.5a13.5 13.5 0 0 0 27 0C45.5 32 40.5 24.2 32 14Z" />
          <path d="M25 39a7 7 0 0 0 5.5 6.8" strokeOpacity={0.48} />
          <path d="M24 11c-1.8-2.3 1.8-3.8 0-6" strokeOpacity={0.65} strokeWidth={1.6} />
          <path d="M32 9c-1.8-2.3 1.8-3.8 0-6" strokeOpacity={0.85} strokeWidth={1.6} />
          <path d="M40 11c-1.8-2.3 1.8-3.8 0-6" strokeOpacity={0.65} strokeWidth={1.6} />
        </svg>
      );

    case "electricity":
      return (
        <svg {...common}>
          <path d="M51 32a19 19 0 1 1-5.6-13.4" strokeOpacity={0.55} />
          <path d="M46 13.5l-.4 5.4-5.4-.4" strokeOpacity={0.55} strokeWidth={1.6} />
          <path d="M34.5 18L22.5 34.5h9l-2 11.5L41.5 29.5h-9l2-11.5Z" />
        </svg>
      );

    case "clean":
      return (
        <svg {...common}>
          <path d="M10 38h44v10H10z" />
          <path d="M14 48v4M50 48v4" />
          <path d="M14 38V24a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v14" strokeOpacity={0.65} />
          <rect x="19" y="29" width="11" height="6" rx="2" />
          <rect x="34" y="29" width="11" height="6" rx="2" />
          <path d="M50 11l1.2 3.2L54.4 15.4l-3.2 1.2L50 19.8l-1.2-3.2-3.2-1.2 3.2-1.2L50 11Z" strokeWidth={1.4} />
        </svg>
      );

    case "safe":
      return (
        <svg {...common}>
          <path d="M32 10l18 6.5v13.8c0 11.3-7.6 20-18 23.7-10.4-3.7-18-12.4-18-23.7V16.5L32 10Z" />
          <path d="M32 16l12.5 4.5v9.8c0 7.9-5.1 14-12.5 16.9-7.4-2.9-12.5-9-12.5-16.9v-9.8L32 16Z" strokeOpacity={0.35} strokeWidth={1.35} />
          <path d="M25.5 32.5l4.6 4.6 8.8-9.2" strokeWidth={2} />
        </svg>
      );

    case "family":
      return (
        <svg {...common}>
          <path d="M10 27L32 11l22 16" strokeOpacity={0.55} />
          <circle cx="23" cy="30" r="3.4" />
          <path d="M16.5 48c0-5.4 2.9-8.8 6.5-8.8s6.5 3.4 6.5 8.8" />
          <circle cx="41" cy="30" r="3.4" />
          <path d="M34.5 48c0-5.4 2.9-8.8 6.5-8.8s6.5 3.4 6.5 8.8" />
          <circle cx="32" cy="35.5" r="2.7" />
          <path d="M27.5 48c0-3.7 2-6.1 4.5-6.1s4.5 2.4 4.5 6.1" />
          <path d="M12 48h40" strokeOpacity={0.45} />
        </svg>
      );

    case "balcony":
      return (
        <svg {...common}>
          <path d="M21 28a11 11 0 0 1 22 0" />
          <path d="M32 10v3.5M18 16l2.4 2.4M46 16l-2.4 2.4" strokeOpacity={0.65} strokeWidth={1.6} />
          <path d="M13 33c4.2-2.2 8.4-2.2 12.6 0s8.4-2.2 12.6 0 8.4-2.2 12.8 0" strokeOpacity={0.55} strokeWidth={1.6} />
          <path d="M10 39h44M10 53h44" />
          <path d="M14 39v14M23 39v14M32 39v14M41 39v14M50 39v14" strokeOpacity={0.72} />
        </svg>
      );

    default:
      return null;
  }
}

/**
 * Compute exact responsive circle radius for the 10-icon synchronized Dandiya formation.
 */
function getCircleRadius(vw: number, vh: number): number {
  if (vw < 768) return Math.min(vw * 0.37, 136);
  if (vw < 1024) return Math.min(Math.min(vw, vh) * 0.33, 224);
  return Math.min(Math.min(vw, vh) * 0.31, 268);
}

/**
 * SINGLE C1-CONTINUOUS TRACK FOR ALL 10 DANCERS (zero kinks, exact constant speed, 100% reversible!):
 *
 *   Segment A — Entry (s < entryDist):
 *     Straight horizontal lane along TOP tangent y = -R from off-screen LEFT to 12 o'clock (0, -R),
 *     tangent vector (+1, 0).
 *
 *   Segment B — Orbit (entryDist <= s <= orbitEnd):
 *     Clockwise circle of radius R centered at (0, 0).
 *     Joins at 12 o'clock (0, -R) with exact tangent (+1, 0).
 *     Peels off at 3 o'clock (+R, 0) with exact tangent (0, +1).
 *     Includes a full 360° scroll-linked revolution so scrolling drives fast, silky spin!
 *
 *   Segment C — Bottom-Right Exit Elbow (orbitEnd < s < orbitEnd + quarterArc):
 *     Analytic quarter-circle centered at (+2R, 0), radius R, sweeping 180° -> 270°.
 *     Joins at 3 o'clock (+R, 0) with exact tangent (0, +1), curves gracefully down-right
 *     to (+2R, +R) with exact tangent (+1, 0).
 *
 *   Segment D — Bottom-Right Straight Exit (s >= orbitEnd + quarterArc):
 *     Straight horizontal line along y = +R marching off-screen RIGHT in a razor-clean line!
 */
function sampleRibbon(
  s: number,
  entryDist: number,
  orbitEnd: number,
  R: number,
  vw: number
) {
  // Segment A: Top-left horizontal entry
  if (s <= entryDist) {
    return {
      x: -entryDist + s,
      y: -R,
      opacity: Math.max(0, Math.min(1, s / 150)),
    };
  }

  // Segment B: Clockwise circle
  if (s <= orbitEnd) {
    const theta = (s - entryDist) / R;
    return {
      x: R * Math.sin(theta),
      y: -R * Math.cos(theta),
      opacity: 1,
    };
  }

  // Segment C: Exact C1 quarter-circle exit elbow down to bottom-right y = +R
  const u = s - orbitEnd;
  const quarterArc = (Math.PI / 2) * R;
  if (u <= quarterArc) {
    const phi = u / R;
    const x = 2 * R - R * Math.cos(phi);
    const y = R * Math.sin(phi);
    const fadeStart = Math.max(80, vw / 2 - 40);
    return {
      x,
      y,
      opacity: Math.max(0, Math.min(1, 1 - Math.max(0, x - fadeStart) / 140)),
    };
  }

  // Segment D: Straight bottom-right horizontal single-file exit along y = +R
  const x = 2 * R + (u - quarterArc);
  const fadeStart = Math.max(80, vw / 2 - 40);
  return {
    x,
    y: R,
    opacity: Math.max(0, Math.min(1, 1 - Math.max(0, x - fadeStart) / 140)),
  };
}

/**
 * AMENITIES — 100% scroll-driven synchronized Dandiya ribbon (zero auto-play, 100% reversible!):
 * - NO boxes, NO cards, NO flip cards, NO individual icon backgrounds.
 * - Cross-dissolves seamlessly in place over About's "03 · Your stay" into warm cream #F4EFE8.
 * - As you scroll: icons enter in single-file from TOP-LEFT -> form an exact 36° circle ->
 *   revolve rapidly/smoothly with your scroll speed -> peel gracefully off 3 o'clock along a
 *   C1 quarter-circle elbow -> exit in an organized line off the BOTTOM-RIGHT edge of the screen!
 * - Hover (desktop) or tap (mobile) reveals the amenity name & short line in the center.
 */
export function AmenitiesSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const creamVeilRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const centerRevealRef = useRef<HTMLDivElement>(null);
  const iconNodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef(0);
  const applyRef = useRef<((tp: number) => void) | null>(null);

  const [radius, setRadius] = useState(258);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const { prefersReducedMotion } = useSmoothScroll();

  const items = SITE_CONFIG.amenities;
  const n = items.length;
  const activeItem = hoveredIdx !== null ? items[hoveredIdx] : null;

  // Keep circle radius & live scroll position locked cleanly on resize
  useEffect(() => {
    const syncRadius = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setRadius(getCircleRadius(vw, vh));
      if (applyRef.current) {
        applyRef.current(prefersReducedMotion ? 0.5 : progressRef.current);
      }
    };
    syncRadius();
    window.addEventListener("resize", syncRadius);
    return () => window.removeEventListener("resize", syncRadius);
  }, [prefersReducedMotion]);

  useGSAP(
    () => {
      const track = trackRef.current;
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!track || !section || !stage) return;

      const crossEase = gsap.parseEase("power2.inOut");
      const floatEase = gsap.parseEase("power3.out");
      const motionEase = gsap.parseEase("power1.inOut");

      // Exact single-ribbon scroll mapping (100% scroll-linked, calm & silky, zero jumps!):
      //   0.00 -> 0.12: Warm cream veil melts cleanly over About's "Your stay"
      //   0.06 -> 0.18: AMENITIES text & coastal glow float into view
      //   0.08 -> 0.98: One continuous fluid ribbon journey for all 10 dancers:
      //                   entry (top-left) -> form 36° circle -> calm spin -> exit bottom-right!
      //   0.82 -> 0.96: AMENITIES center text & glow gently fade out behind departing dancers
      const syncFromProgress = (tp: number) => {
        progressRef.current = tp;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const R = getCircleRadius(vw, vh);
        const circumference = 2 * Math.PI * R;
        const stepArc = circumference / n;
        const entryDist = vw / 2 + 120;
        const quarterArc = (Math.PI / 2) * R;

        // Exact 1.25 revolutions (5π/2 ≡ 3 o'clock!):
        //   0.00 -> 0.90 C : fills exact 36° circle from top-left
        //   0.90 -> 1.25 C : gentle, unhurried scroll-linked rotation
        //   at 1.25 C      : EVERY icon reaches (+R, 0) moving straight DOWN (0, +1) -> C1-exact bottom-right peel-off!
        const orbitSpan = circumference * 1.25;
        const orbitEnd = entryDist + orbitSpan;

        // Ensure even trailing dancer #9 clears completely past vw/2 + 120 off bottom-right
        const exitTailDist = Math.max(0, vw / 2 + 120 - 2 * R);
        const maxLeadDist = orbitEnd + (n - 1) * stepArc + quarterArc + exitTailDist;

        // Cream cross-dissolve veil over About's "Your stay"
        section.style.pointerEvents = tp >= 0.06 && tp <= 0.9 ? "auto" : "none";
        const veilAlpha = crossEase(Math.max(0, Math.min(1, tp / 0.11)));
        if (creamVeilRef.current) {
          creamVeilRef.current.style.opacity = veilAlpha.toFixed(3);
        }

        // Gentle enter & exit fade for stage, glow, and center AMENITIES copy
        const inReveal = floatEase(Math.max(0, Math.min(1, (tp - 0.04) / 0.11)));
        const outFade = 1 - crossEase(Math.max(0, Math.min(1, (tp - 0.8) / 0.15)));
        const textAlpha = Math.min(inReveal, outFade);

        if (stageRef.current) {
          stageRef.current.style.opacity = inReveal.toFixed(3);
          stageRef.current.style.transform = `translate3d(0, ${((1 - inReveal) * 18).toFixed(1)}px, 0)`;
        }
        if (glowRef.current) {
          glowRef.current.style.opacity = textAlpha.toFixed(3);
          glowRef.current.style.transform = `scale(${(0.8 + 0.2 * inReveal).toFixed(4)})`;
        }
        if (centerRevealRef.current) {
          centerRevealRef.current.style.opacity = textAlpha.toFixed(3);
          centerRevealRef.current.style.transform = `translate3d(0, ${((1 - inReveal) * 16 - (1 - outFade) * 18).toFixed(1)}px, 0)`;
        }

        // Single continuous ribbon position derived strictly from scroll progress
        const moveT = motionEase(Math.max(0, Math.min(1, (tp - 0.06) / 0.91)));
        const leadDist = moveT * maxLeadDist;

        iconNodeRefs.current.forEach((node, i) => {
          if (!node) return;
          const s = leadDist - i * stepArc;
          const p = sampleRibbon(s, entryDist, orbitEnd, R, vw);
          node.style.transform = `translate(-50%, -50%) translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
          node.style.opacity = p.opacity.toFixed(3);
        });
      };

      applyRef.current = syncFromProgress;

      if (prefersReducedMotion) {
        // Place calmly in balanced stationary 36° circle
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const R = getCircleRadius(vw, vh);
        const stepRad = (2 * Math.PI) / n;
        iconNodeRefs.current.forEach((node, i) => {
          if (!node) return;
          const theta = i * stepRad;
          node.style.transform = `translate(-50%, -50%) translate3d(${(R * Math.sin(theta)).toFixed(1)}px, ${(-R * Math.cos(theta)).toFixed(1)}px, 0)`;
          node.style.opacity = "1";
        });
        if (creamVeilRef.current) gsap.set(creamVeilRef.current, { opacity: 1 });
        if (stageRef.current) gsap.set(stageRef.current, { opacity: 1, y: 0 });
        if (glowRef.current) gsap.set(glowRef.current, { opacity: 1, scale: 1 });
        if (centerRevealRef.current) gsap.set(centerRevealRef.current, { opacity: 1, y: 0 });
        section.style.pointerEvents = "auto";
        return;
      }

      // Deterministic start state (zero flash, zero white bar, About stays interactive!)
      syncFromProgress(0);

      // Pure scrubbed ScrollTrigger — slow, silky, unhurried, perfectly reversible!
      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.05,
        invalidateOnRefresh: true,
        onUpdate: (self) => syncFromProgress(self.progress),
      });

      syncFromProgress(st.progress);

      return () => {
        applyRef.current = null;
        st.kill();
      };
    },
    { scope: trackRef, dependencies: [n, prefersReducedMotion] }
  );

  return (
    <div
      ref={trackRef}
      className={`relative z-30 w-full ${
        prefersReducedMotion ? "bg-[#F4EFE8]" : "-mt-[100dvh] h-[440svh] bg-transparent"
      }`}
    >
      {/* Seamless ivory backing strictly below About's bottom edge so white (#FFFFFF) never peeks through */}
      {!prefersReducedMotion ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[100dvh] bottom-0 bg-[#FAF6F1]"
        />
      ) : null}

      {/* Navbar anchor positioned cleanly where the circle is formed on pure cream */}
      <div
        id="amenities"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{ top: prefersReducedMotion ? 0 : "104svh" }}
      />

      <section
        ref={sectionRef}
        aria-labelledby="amenities-heading"
        className={`${
          prefersReducedMotion ? "relative" : "sticky top-0"
        } flex h-[100dvh] w-full items-center justify-center overflow-x-clip bg-transparent text-[#14110F]`}
      >
        {/* Solid warm cream cross-dissolve veil melting smoothly right over About */}
        <div
          ref={creamVeilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#F4EFE8] will-change-[opacity]"
        />

        {/* Ultra-soft warm coastal glow breathing open behind the circle */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[min(92vw,760px)] w-[min(92vw,760px)] -translate-x-1/2 -translate-y-1/2 will-change-[transform,opacity]"
          style={{
            background:
              "radial-gradient(50% 50% at 50% 50%, rgba(227, 89, 60, 0.08) 0%, transparent 72%)",
          }}
        />

        <div
          ref={stageRef}
          className="relative z-10 flex w-full flex-col items-center justify-center px-6 will-change-[transform,opacity]"
        >
          {/* Mobile understated heading above the circle */}
          <div className="mb-10 flex flex-col items-center text-center md:hidden">
            <SujayFlower size={17} color="#E3593C" className="mb-2.5" />
            <h2 className="font-sans text-[11px] font-semibold tracking-[0.38em] text-[#E3593C] uppercase">
              Amenities
            </h2>
          </div>

          {/* Circular Dandiya Formation Stage (exact square matching 2 * radius) */}
          <div
            onMouseLeave={() => setHoveredIdx(null)}
            style={{
              width: radius * 2,
              height: radius * 2,
            }}
            className="relative shrink-0 select-none"
          >
            {/* CENTER: Quiet AMENITIES label (idle) <-> elegant hovered amenity name & line */}
            <div
              ref={centerRevealRef}
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-[18%] text-center will-change-[transform,opacity]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {activeItem && radius >= 180 ? (
                  <motion.div
                    key={`active-${activeItem.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col items-center"
                  >
                    <SujayFlower size={16} color="#E3593C" className="mb-3" />
                    <p className="font-serif text-[30px] font-light italic leading-[1.08] text-[#E3593C] lg:text-[40px]">
                      {activeItem.name}
                    </p>
                    <p className="mt-2.5 max-w-[24ch] font-sans text-[12.5px] leading-relaxed text-[#14110F]/68 lg:text-[13.5px]">
                      {activeItem.line}
                    </p>
                    {activeItem.note ? (
                      <span className="mt-2.5 font-sans text-[9.5px] font-medium tracking-[0.22em] text-[#E3593C]/85 uppercase">
                        {activeItem.note}
                      </span>
                    ) : null}
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col items-center"
                  >
                    <SujayFlower size={18} color="#E3593C" className="mb-3.5 hidden md:block" />
                    <SujayFlower size={22} color="#E3593C" className="md:hidden" />
                    <h2
                      id="amenities-heading"
                      className="hidden font-sans text-[12px] font-semibold tracking-[0.4em] text-[#E3593C] uppercase md:block"
                    >
                      Amenities
                    </h2>
                    <p className="mt-4 hidden max-w-[20ch] font-serif text-[clamp(1.25rem,1.9vw,1.65rem)] font-light leading-[1.3] text-[#14110F]/82 md:block">
                      Coastal comforts,{" "}
                      <span className="italic text-[#E3593C]">quietly arranged.</span>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 10 PURE STANDALONE ICONS — zero boxes, zero borders, zero backgrounds */}
            {items.map((item, idx) => {
              const isHovered = hoveredIdx === idx;
              const isDimmed = hoveredIdx !== null && !isHovered;

              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    iconNodeRefs.current[idx] = el;
                  }}
                  style={{ opacity: prefersReducedMotion ? 1 : 0 }}
                  className="pointer-events-auto absolute top-1/2 left-1/2 will-change-[transform,opacity]"
                >
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    onClick={() =>
                      setHoveredIdx((prev) => (prev === idx ? null : idx))
                    }
                    aria-label={`${item.name} — ${item.line}`}
                    aria-pressed={isHovered}
                    className="flex cursor-pointer items-center justify-center bg-transparent p-2 focus-visible:outline-[#E3593C]"
                  >
                    <span
                      className={`block h-[36px] w-[36px] transition-[transform,color,opacity] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-[52px] md:w-[52px] lg:h-[60px] lg:w-[60px] ${
                        isHovered
                          ? "scale-[1.2] text-[#14110F] opacity-100"
                          : isDimmed
                            ? "scale-95 text-[#E3593C] opacity-42"
                            : "scale-100 text-[#E3593C] opacity-100"
                      }`}
                    >
                      <AmenityIcon id={item.id} />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Mobile readout below the circle (fixed height so tapping never shifts layout) */}
          <div className="mt-10 flex min-h-[72px] flex-col items-center justify-center text-center md:hidden">
            <AnimatePresence mode="wait" initial={false}>
              {activeItem ? (
                <motion.div
                  key={`mob-${activeItem.id}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center"
                >
                  <span className="font-serif text-[25px] font-light italic leading-tight text-[#E3593C]">
                    {activeItem.name}
                  </span>
                  <p className="mt-1 max-w-[30ch] font-sans text-[12px] leading-snug text-[#14110F]/70">
                    {activeItem.line}
                  </p>
                  {activeItem.note ? (
                    <span className="mt-1 font-sans text-[9px] font-medium tracking-[0.18em] text-[#E3593C]/85 uppercase">
                      {activeItem.note}
                    </span>
                  ) : null}
                </motion.div>
              ) : (
                <motion.p
                  key="mob-idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.24 }}
                  className="font-serif text-[19px] font-light text-[#14110F]/68"
                >
                  Tap an icon to{" "}
                  <span className="italic text-[#E3593C]">explore.</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  );
}
