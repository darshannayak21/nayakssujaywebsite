"use client";

import React, { useEffect, useRef } from "react";
import { SujayFlower } from "./SujayFlower";
import { useSmoothScroll } from "./SmoothScrollProvider";

/**
 * Bare 52px spinning Sujay flower in bottom-right corner (no white circle, border, or shadow).
 * - Progressively fills petals 1..8 and dots 1..8 as you scroll (0% -> 100%).
 * - Orange (#E3593C) on light sections, white (#FFFFFF) on dark or orange sections.
 * - ZERO React state updates on scroll.
 */
export function RotatingScrollBadge() {
  const rotorRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const { scrollTo, subscribeScroll, prefersReducedMotion } = useSmoothScroll();

  useEffect(() => {
    let lastKey = "";

    return subscribeScroll((y, ratio) => {
      const rotor = rotorRef.current;
      const svg = svgRef.current;
      if (!rotor || !svg) return;

      if (!prefersReducedMotion) {
        rotor.style.transform = `rotate(${(ratio * 540).toFixed(2)}deg)`;
      }

      // Sample section at bottom-right corner
      const sampleY = window.innerHeight - 48;
      const aboutEl = document.getElementById("about");
      const isInside = (id: string) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top <= sampleY && r.bottom >= sampleY;
      };

      let tone: "light" | "dark" = "dark";
      if (isInside("about")) {
        tone = "light";
      } else if (isInside("reviews")) {
        const whiteLayer = document.querySelector<HTMLElement>("[data-reviews-white]");
        const whiteOpacity = whiteLayer ? parseFloat(getComputedStyle(whiteLayer).opacity) : 0;
        tone = whiteOpacity > 0.5 ? "light" : "dark";
      } else if (y > 0) {
        tone = "dark";
      }

      // Start filling petals strictly from the top of the About section (0% at #about top -> 100% at page bottom)
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const aboutTop = aboutEl ? aboutEl.getBoundingClientRect().top + y : 0;
      const aboutStart = Math.max(0, aboutTop - window.innerHeight * 0.5);
      const aboutSpan = Math.max(1, maxScroll - aboutStart);
      const aboutRatio = Math.min(1, Math.max(0, (y - aboutStart) / aboutSpan));
      const filledCount =
        y < aboutStart ? 0 : Math.min(8, Math.ceil(aboutRatio * 8));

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
      type="button"
      onClick={() => scrollTo(0)}
      aria-label="Scroll to top"
      data-cursor="TOP"
      className="rotating-scroll-badge fixed right-6 bottom-6 z-40 flex h-[52px] w-[52px] items-center justify-center bg-transparent transition-transform duration-200 hover:scale-110 focus-visible:rounded-full focus-visible:outline-[#E3593C] md:right-8 md:bottom-8"
    >
      <div
        ref={rotorRef}
        className="flex items-center justify-center will-change-transform"
      >
        <SujayFlower
          svgRef={svgRef}
          size={52}
          filledCount={0}
          filledColor="#FFFFFF"
          unfilledColor="rgba(255, 255, 255, 0.22)"
          centerColor="#FFFFFF"
          title="Scroll progress"
        />
      </div>
    </button>
  );
}
