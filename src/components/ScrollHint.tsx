"use client";

import React, { useEffect, useState } from "react";
import { useSmoothScroll } from "./SmoothScrollProvider";

type CueKey = "hero" | "about" | "amenities" | "attractions" | "reviews";

const CUE_LABEL: Record<CueKey, string> = {
  hero: "Scroll",
  about: "Keep scrolling",
  amenities: "Keep scrolling",
  attractions: "Scroll to explore",
  reviews: "Keep scrolling",
};

/**
 * Subtle, unobtrusive global "Keep scrolling" hairline cue.
 * - Automatically adapts tone (ivory on dark/orange, obsidian on light).
 * - Hides cleanly during loader, Homecoming, Rooms (thumbnails already act as cue),
 *   and on compact mobile inside About where bottom CTAs sit.
 * - Zero per-frame React churn: setState only fires on discrete state flips.
 */
export function ScrollHint() {
  const { subscribeScroll, prefersReducedMotion } = useSmoothScroll();
  const [state, setState] = useState<{
    visible: boolean;
    tone: "light" | "dark";
    key: CueKey;
    hideMobile: boolean;
  }>({ visible: true, tone: "dark", key: "hero", hideMobile: false });

  useEffect(() => {
    const getBounds = (id: string) => {
      const el = document.getElementById(id);
      if (!el) return null;
      let box: HTMLElement = el;
      const parent = el.parentElement;
      if (parent && (parent.classList.contains("pin-spacer") || getComputedStyle(el).position === "sticky")) {
        box = parent;
      }
      const r = box.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, height: r.height };
    };

    return subscribeScroll((y) => {
      if (
        document.body.dataset.loading === "true" ||
        document.body.dataset.homecoming === "true"
      ) {
        setState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }

      const vh = window.innerHeight || 900;
      const probe = Math.min(vh * 0.35, 260);
      const isOver = (id: string) => {
        const b = getBounds(id);
        return Boolean(b && b.top <= probe && b.bottom >= probe);
      };

      const homecoming = document.getElementById("homecoming");
      if (homecoming && homecoming.getBoundingClientRect().top <= vh * 1.02) {
        setState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }

      let nextVisible = true;
      let nextTone: "light" | "dark" = "dark";
      let nextKey: CueKey = "hero";
      let nextHideMobile = false;

      if (isOver("reviews")) {
        const whiteLayer = document.querySelector<HTMLElement>("[data-reviews-white]");
        const whiteOpacity = whiteLayer ? parseFloat(getComputedStyle(whiteLayer).opacity) : 0;
        nextKey = "reviews";
        nextTone = whiteOpacity > 0.5 ? "light" : "dark";
        nextHideMobile = true; // Mobile reviews header/CTA occupies bottom edge near IG
      } else if (isOver("attractions")) {
        nextKey = "attractions";
        nextTone = "dark";
        nextHideMobile = true; // Mobile Attractions controls sit along the bottom strip
      } else if (document.body.dataset.roomsRevealed === "true" || isOver("rooms")) {
        // Rooms has 5 thumbnail progress bars along the bottom
        nextVisible = false;
      } else if (document.body.dataset.amenitiesOrange === "true" || isOver("amenities")) {
        nextKey = "amenities";
        nextTone = "dark";
        nextHideMobile = false;
      } else if (isOver("about-window")) {
        nextKey = "about";
        nextTone = document.body.dataset.theme === "on-orange" ? "dark" : "light";
        nextHideMobile = true; // Mobile About has Copy address + Book a stay along the bottom
      } else if (y < vh * 0.72) {
        nextKey = "hero";
        nextTone = "dark";
        nextHideMobile = false;
      } else {
        nextVisible = false;
      }

      setState((prev) =>
        prev.visible === nextVisible &&
        prev.tone === nextTone &&
        prev.key === nextKey &&
        prev.hideMobile === nextHideMobile
          ? prev
          : { visible: nextVisible, tone: nextTone, key: nextKey, hideMobile: nextHideMobile }
      );
    });
  }, [subscribeScroll]);

  if (prefersReducedMotion) return null;

  const isLightBg = state.tone === "light";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 z-[55] -translate-x-1/2 flex-col items-center gap-1.5 transition-opacity duration-400 md:bottom-6 ${
        state.hideMobile ? "hidden md:flex" : "flex"
      } ${state.visible ? "opacity-100" : "opacity-0"}`}
    >
      <span
        className={`font-sans text-[8.5px] font-medium tracking-[0.26em] uppercase whitespace-nowrap transition-colors duration-300 md:text-[9px] ${
          isLightBg ? "text-[#14110F]/56" : "text-[#FAF6F1]/74"
        }`}
      >
        {CUE_LABEL[state.key]}
      </span>
      <span
        className={`relative block h-5 w-px overflow-hidden transition-colors duration-300 ${
          isLightBg ? "bg-[#14110F]/18" : "bg-[#FAF6F1]/26"
        }`}
      >
        <span
          className={`animate-scroll-drip block h-2.5 w-full rounded-full transition-colors duration-300 ${
            isLightBg ? "bg-[#E3593C]" : "bg-[#FAF6F1]"
          }`}
        />
      </span>
    </div>
  );
}
