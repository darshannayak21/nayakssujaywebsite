"use client";

import React, { useEffect, useRef } from "react";
import { SujayFlower } from "./SujayFlower";
import { useSmoothScroll } from "./SmoothScrollProvider";

export const CORNER_FLOWER_NATIVE = 440;
export const CORNER_FLOWER_SMALL = 52;

/**
 * Compute exact fixed top/left-origin transform that parks the native 440px SVG flower
 * as a crisp 52px corner badge (32px desktop / 24px mobile from bottom-right edges).
 * Keeping the native CSS layout box at 440x440 ensures Chrome rasterizes full vector
 * crispness so growing it into The Homecoming lockup is RAZOR-SHARP (zero bitmap blur!).
 */
export function getCornerFlowerRest() {
  if (typeof window === "undefined") {
    return { x: 1440 - 32 - 26 - 220, y: 900 - 32 - 26 - 220, scale: CORNER_FLOWER_SMALL / CORNER_FLOWER_NATIVE };
  }
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = window.visualViewport?.height ?? document.documentElement.clientHeight ?? window.innerHeight;
  const offset = vw >= 768 ? 32 : 24;
  return {
    x: vw - offset - CORNER_FLOWER_SMALL / 2 - CORNER_FLOWER_NATIVE / 2,
    y: vh - offset - CORNER_FLOWER_SMALL / 2 - CORNER_FLOWER_NATIVE / 2,
    scale: CORNER_FLOWER_SMALL / CORNER_FLOWER_NATIVE,
  };
}

/**
 * Single persistent Sujay flower DOM element shared across the entire site:
 * - Corner mode: 52px bare flower spinning with scroll and filling petals 1..8 from #about.
 * - Homecoming mode (`document.body.dataset.homecoming === "true"`):
 *   lifted off cleanly by HomecomingSection to exact lockup size (~427px) at full vector sharpness.
 *   Never duplicated, ZERO React state updates on scroll.
 */
export function RotatingScrollBadge() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rotorRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const { scrollTo, subscribeScroll, prefersReducedMotion } = useSmoothScroll();

  // Keep resting corner placement accurate on mount & resize (outside Homecoming)
  useEffect(() => {
    const placeRest = () => {
      if (document.body.dataset.homecoming === "true") return;
      const btn = buttonRef.current;
      if (!btn) return;
      const r = getCornerFlowerRest();
      btn.style.transform = `translate3d(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px, 0) scale(${r.scale.toFixed(5)})`;
    };
    placeRest();
    window.addEventListener("resize", placeRest);
    window.visualViewport?.addEventListener("resize", placeRest);
    return () => {
      window.removeEventListener("resize", placeRest);
      window.visualViewport?.removeEventListener("resize", placeRest);
    };
  }, []);

  useEffect(() => {
    let lastKey = "";

    return subscribeScroll((y, ratio) => {
      if (document.body.dataset.homecoming === "true") return;

      const rotor = rotorRef.current;
      const svg = svgRef.current;
      if (!rotor || !svg) return;

      const angle = prefersReducedMotion ? 0 : ratio * 540;
      rotor.dataset.angle = angle.toFixed(2);
      if (!prefersReducedMotion) {
        rotor.style.transform = `rotate(${angle.toFixed(2)}deg)`;
      }

      const sampleY = window.innerHeight - 48;
      const isInside = (id: string) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top <= sampleY && r.bottom >= sampleY;
      };

      let tone: "light" | "dark" = "dark";
      if (document.body.dataset.theme === "on-orange") {
        tone = "dark";
      } else if (isInside("about") || isInside("about-window")) {
        tone = "light";
      } else if (isInside("reviews")) {
        const whiteLayer = document.querySelector<HTMLElement>("[data-reviews-white]");
        const whiteOpacity = whiteLayer ? parseFloat(getComputedStyle(whiteLayer).opacity) : 0;
        tone = whiteOpacity > 0.5 ? "light" : "dark";
      } else if (y > 0) {
        tone = "dark";
      }

      // Measure true non-sticky / non-pinned document bounds so each of the 8 petals
      // corresponds smartly to a real section — finishing cleanly at 8/8 BEFORE Homecoming!
      const getBounds = (id: string) => {
        const el = document.getElementById(id);
        if (!el) return null;
        let box: HTMLElement = el;
        const parent = el.parentElement;
        if (parent) {
          const isSticky = getComputedStyle(el).position === "sticky";
          if (parent.classList.contains("pin-spacer") || isSticky) {
            box = parent;
          }
        }
        const r = box.getBoundingClientRect();
        const top = r.top + y;
        const height = Math.max(0, r.height);
        return { top, bottom: top + height, height };
      };

      const vh = window.innerHeight || 900;
      const probe = y + vh * 0.25;

      const aboutB = getBounds("about-window");
      const amenitiesB = getBounds("amenities");
      const roomsB = getBounds("rooms");
      const attractionsB = getBounds("attractions");
      const reviewsB = getBounds("reviews");
      const homecomingB = getBounds("homecoming");

      const amenitiesSpan = amenitiesB ? Math.max(vh, amenitiesB.height - vh) : 0;
      const roomsSpan = roomsB ? Math.max(vh, roomsB.height - vh) : 0;
      const reviewsSpan = reviewsB ? Math.max(vh, reviewsB.height - vh) : 0;
      const homecomingLimit = homecomingB
        ? Math.max(0, homecomingB.top - vh * 1.15)
        : Number.POSITIVE_INFINITY;

      const milestones: number[] = [];
      if (aboutB) milestones.push(aboutB.top + vh * 0.02); // 1: About
      if (amenitiesB) milestones.push(amenitiesB.top + vh * 0.05); // 2: Amenities start
      if (amenitiesB) milestones.push(amenitiesB.top + amenitiesSpan * 0.48); // 3: Amenities mid
      if (roomsB) milestones.push(roomsB.top + vh * 0.05); // 4: Rooms start
      if (roomsB) milestones.push(roomsB.top + roomsSpan * 0.5); // 5: Rooms mid
      if (attractionsB) milestones.push(attractionsB.top + vh * 0.05); // 6: Attractions
      if (reviewsB) milestones.push(reviewsB.top + vh * 0.05); // 7: Reviews (iPhone)
      if (reviewsB) {
        // 8: Full flower solidly lit right as Instagram opens — well BEFORE Homecoming!
        milestones.push(Math.min(reviewsB.top + reviewsSpan * 0.45, homecomingLimit));
      }

      let filledCount = 0;
      for (const m of milestones) {
        if (probe >= m) filledCount++;
      }
      filledCount = Math.min(8, Math.max(0, filledCount));

      const key = `${tone}-${filledCount}`;
      if (key !== lastKey) {
        lastKey = key;
        const activeColor = tone === "light" ? "#E3593C" : "#FFFFFF";
        const inactiveColor =
          tone === "light"
            ? "rgba(227, 89, 60, 0.2)"
            : "rgba(255, 255, 255, 0.22)";

        for (let i = 0; i < 8; i++) {
          const fill = i < filledCount ? activeColor : inactiveColor;
          const p = svg.querySelector<SVGPathElement>(`#petal-${i + 1}`);
          const d = svg.querySelector<SVGCircleElement>(`#dot-${i + 1}`);
          if (p) p.style.fill = fill;
          if (d) d.style.fill = fill;
        }
        const center = svg.querySelector<SVGCircleElement>("#center");
        if (center) center.style.fill = activeColor;
      }
    });
  }, [subscribeScroll, prefersReducedMotion]);

  return (
    <button
      ref={buttonRef}
      type="button"
      data-corner-flower
      onClick={() => {
        if (document.body.dataset.homecoming === "true") return;
        scrollTo(0);
      }}
      aria-label="Scroll to top"
      data-cursor="TOP"
      style={{
        width: `${CORNER_FLOWER_NATIVE}px`,
        height: `${CORNER_FLOWER_NATIVE}px`,
        transform: `translate3d(calc(100vw - 278px), calc(100vh - 278px), 0) scale(${(
          CORNER_FLOWER_SMALL / CORNER_FLOWER_NATIVE
        ).toFixed(5)})`,
      }}
      className="rotating-scroll-badge fixed top-0 left-0 z-[60] flex origin-center items-center justify-center bg-transparent focus-visible:rounded-full focus-visible:outline-[#E3593C] will-change-transform"
    >
      <div className="flex h-full w-full items-center justify-center transition-transform duration-200 md:hover:scale-110">
        <div
          ref={rotorRef}
          data-corner-flower-rotor
          data-angle="0"
          className="flex h-full w-full items-center justify-center will-change-transform"
        >
          <SujayFlower
            svgRef={svgRef}
            size={CORNER_FLOWER_NATIVE}
            filledCount={0}
            filledColor="#FFFFFF"
            unfilledColor="rgba(255, 255, 255, 0.22)"
            centerColor="#FFFFFF"
            className="h-full w-full"
            title="Scroll progress"
          />
        </div>
      </div>
    </button>
  );
}
