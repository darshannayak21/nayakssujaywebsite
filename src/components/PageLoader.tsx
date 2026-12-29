"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SujayFlower } from "./SujayFlower";
import {
  CORNER_FLOWER_SMALL,
  getCornerFlowerRest,
} from "./RotatingScrollBadge";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

/**
 * Opening Page Loader:
 * - Pure white (#FFFFFF) full screen, NO lenis.stop() scrollbar toggle (zero horizontal page shift!).
 * - One crisp orange (#E3593C) flower spinning gently in the center (88px desktop / 76px mobile).
 * - Smoothly exits using a single unified easing curve into the exact bottom-right corner badge center.
 */
export function PageLoader() {
  const backdropRef = useRef<HTMLDivElement>(null);
  const flowerPosRef = useRef<HTMLDivElement>(null);
  const flowerSpinRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const { prefersReducedMotion } = useSmoothScroll();

  useEffect(() => {
    if (prefersReducedMotion) {
      delete document.body.dataset.loading;
      return;
    }

    const backdrop = backdropRef.current;
    const flowerPos = flowerPosRef.current;
    const flowerSpin = flowerSpinRef.current;
    if (!backdrop || !flowerPos || !flowerSpin) return;

    document.body.dataset.loading = "true";

    // Block accidental wheel/touch scrolling smoothly while white veil covers screen (never hides scrollbar!)
    const blockScroll = (e: Event) => e.preventDefault();
    backdrop.addEventListener("wheel", blockScroll, { passive: false });
    backdrop.addEventListener("touchmove", blockScroll, { passive: false });

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const startSize = vw >= 768 ? 88 : 76;
    const rest = getCornerFlowerRest();
    const cornerCenterX = rest.x + 220;
    const cornerCenterY = rest.y + 220;
    const dx = cornerCenterX - vw / 2;
    const dy = cornerCenterY - vh / 2;
    const endScale = CORNER_FLOWER_SMALL / startSize;

    // Gentle continuous spin while waiting
    const spinTween = gsap.to(flowerSpin, {
      rotate: 360,
      duration: 2.0,
      repeat: -1,
      ease: "none",
    });

    const startTime = performance.now();
    let cancelled = false;
    let launched = false;
    let waitTimer = 0;
    let exitTl: gsap.core.Timeline | null = null;

    const launchExit = () => {
      if (cancelled || launched) return;
      launched = true;
      const elapsed = performance.now() - startTime;
      const waitMs = Math.max(0, 820 - elapsed);

      waitTimer = window.setTimeout(() => {
        if (cancelled) return;
        const currentRot = Number(gsap.getProperty(flowerSpin, "rotation") || 0);
        // Always add at least half a turn so spin glides smoothly without snapping backward
        const settleRot = Math.ceil((currentRot + 180) / 360) * 360;
        spinTween.kill();

        exitTl = gsap.timeline({
          onComplete: () => {
            if (cancelled) return;
            delete document.body.dataset.loading;
            ScrollTrigger.refresh();
            setDone(true);
          },
        });

        // White veil fades smoothly away revealing the clean Hero
        exitTl.to(
          backdrop,
          { opacity: 0, duration: 0.72, ease: "power2.inOut" },
          0.08
        );

        // Single unified smooth curve straight to bottom-right scrolling flower center
        exitTl.to(
          flowerPos,
          {
            x: dx,
            y: dy,
            scale: endScale,
            duration: 1.0,
            ease: "power3.inOut",
          },
          0
        );
        exitTl.to(
          flowerSpin,
          { rotate: settleRot, duration: 1.0, ease: "power2.out" },
          0
        );
        // Gentle handoff crossfade into RestingScrollBadge right as it lands
        exitTl.to(
          flowerPos,
          { opacity: 0, duration: 0.16, ease: "none" },
          0.88
        );
      }, waitMs);
    };

    if (document.readyState === "complete") {
      launchExit();
    } else {
      window.addEventListener("load", launchExit, { once: true });
    }
    const safetyTimer = window.setTimeout(launchExit, 1800);

    return () => {
      cancelled = true;
      window.clearTimeout(waitTimer);
      window.clearTimeout(safetyTimer);
      backdrop.removeEventListener("wheel", blockScroll);
      backdrop.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("load", launchExit);
      spinTween.kill();
      exitTl?.kill();
      delete document.body.dataset.loading;
    };
  }, [prefersReducedMotion]);

  if (done || prefersReducedMotion) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[260] flex items-center justify-center"
      aria-label="Loading Nayak's Sujay"
      role="status"
    >
      <div
        ref={backdropRef}
        className="pointer-events-auto absolute inset-0 bg-[#FFFFFF] will-change-[opacity]"
      />

      <div
        ref={flowerPosRef}
        className="relative z-10 flex h-[76px] w-[76px] items-center justify-center md:h-[88px] md:w-[88px] will-change-transform"
      >
        <div
          ref={flowerSpinRef}
          className="flex h-full w-full items-center justify-center will-change-transform"
        >
          <SujayFlower size={88} color="#E3593C" className="h-full w-full" />
        </div>
      </div>
    </div>
  );
}
