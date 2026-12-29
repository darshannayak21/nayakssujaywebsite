"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown } from "lucide-react";
import { SujayFlower } from "./SujayFlower";
import { SujayWordmark } from "./SujayWordmark";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Hero with exact `sujay-wordmark.svg` + `sujay-flower.svg`.
 * ZERO React state updates on scroll: toggles `data-docked` directly via the single scroll bus.
 * Uses `useGSAP` for automatic ScrollTrigger cleanup.
 */
export function MockHeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const lockupWrapRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const flowerWrapRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLSpanElement>(null);
  const wordmarkWrapRef = useRef<HTMLDivElement>(null);
  const nayaksRef = useRef<SVGPathElement>(null);
  const sujayRef = useRef<SVGPathElement>(null);
  const taglineRef = useRef<SVGPathElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const { scrollTo, subscribeScroll, prefersReducedMotion } = useSmoothScroll();

  useEffect(() => {
    let lastDocked = false;
    return subscribeScroll((y) => {
      const next = y > window.innerHeight * 0.56;
      if (next !== lastDocked && lockupWrapRef.current) {
        lastDocked = next;
        lockupWrapRef.current.dataset.docked = next ? "true" : "false";
      }
    });
  }, [subscribeScroll]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const lockup = lockupRef.current;
      const flowerWrap = flowerWrapRef.current;
      const wordmarkWrap = wordmarkWrapRef.current;
      if (!section || !lockup || !flowerWrap || !wordmarkWrap || prefersReducedMotion) return;

      // Subtle background parallax (transform only)
      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1.06 },
          { scale: 1, duration: 1.4, ease: "power3.out" }
        );
        gsap.to(bgRef.current, {
          yPercent: 16,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      // Sequential entrance reveal: flower lands first, then #nayaks → #sujay → #tagline
      const introTl = gsap.timeline();
      introTl
        .fromTo(
          flowerWrap,
          { opacity: 0, scale: 0.86 },
          { opacity: 1, scale: 1, duration: 0.6, ease: "power3.out" }
        )
        .fromTo(
          dividerRef.current,
          { scaleY: 0, opacity: 0, transformOrigin: "center center" },
          { scaleY: 1, opacity: 1, duration: 0.35, ease: "power2.out" },
          "-=0.14"
        )
        .fromTo(
          nayaksRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" },
          "-=0.18"
        )
        .fromTo(
          sujayRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.52, ease: "power3.out" },
          "-=0.22"
        )
        .fromTo(
          taglineRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" },
          "-=0.2"
        );

      const computeTarget = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isDesktop = vw >= 1024;
        const isTablet = vw >= 768;
        const containerPad = isDesktop ? 40 : isTablet ? 28 : 20;
        const containerLeft = Math.max(0, (vw - 1600) / 2);
        const targetX =
          containerLeft + containerPad - vw / 2 + (isDesktop ? 86 : isTablet ? 78 : 58);
        // Dead-center vertically inside the constant 64px Horizon navbar
        const targetY = 32 - vh / 2;
        const targetScale = isDesktop ? 0.25 : isTablet ? 0.26 : 0.27;
        return { x: targetX, y: targetY, scale: targetScale };
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top+=80",
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
      });

      // Keep NAYAK'S, SUJAY, AND EXPERIENCE THE DIVINE COMFORT visible in the top-left navbar!
      if (dividerRef.current) {
        tl.to(dividerRef.current, { opacity: 0.7, duration: 0.24, ease: "power1.out" }, 0);
      }

      // Lockup shrinks & docks to top-left
      tl.to(
        lockup,
        {
          x: () => computeTarget().x,
          y: () => computeTarget().y,
          scale: () => computeTarget().scale,
          ease: "power2.inOut",
          duration: 1,
        },
        0
      );

      // Flower spins cleanly
      tl.to(flowerWrap, { rotate: 180, scale: 0.92, ease: "none", duration: 1 }, 0);

      if (subtitleRef.current) {
        tl.to(subtitleRef.current, { opacity: 0, y: -24, ease: "power1.out", duration: 0.6 }, 0);
      }
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <>
      <section
        id="top"
        ref={sectionRef}
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0E0E0E] text-[#FFFFFF]"
        aria-label="Nayak's Sujay hero section"
      >
        <div
          ref={bgRef}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <Image
            src={SITE_CONFIG.hero.image}
            alt={SITE_CONFIG.hero.imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-80"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(14,14,14,0.68) 0%, rgba(14,14,14,0.28) 46%, rgba(14,14,14,0.88) 100%)",
            }}
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mx-auto max-w-[1600px] border-x border-[#FFFFFF]/10"
        />

        <div className="relative z-10 h-24 md:h-28" />

        <div
          ref={subtitleRef}
          className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col items-center justify-between px-6 pt-6 pb-8 text-center will-change-transform md:px-12"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/25 bg-[#0E0E0E]/60 px-4 py-1.5 font-sans text-[10px] font-medium tracking-[0.26em] text-[#FFFFFF]/90 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E3593C]" />
            {SITE_CONFIG.hero.badge}
          </span>

          <div className="mt-auto flex flex-col items-center gap-3 pb-2">
            <p className="font-sans text-[11px] font-medium tracking-[0.34em] text-[#FFFFFF]/90 uppercase md:text-xs">
              {SITE_CONFIG.tagline}
            </p>
            <p className="max-w-md font-sans text-[11px] leading-relaxed text-[#FFFFFF]/65 md:text-xs">
              {SITE_CONFIG.hero.note}
            </p>
          </div>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1600px] items-end justify-between gap-4 border-t border-[#FFFFFF]/15 px-6 py-6 md:px-10 lg:px-14">
          <div className="hidden font-sans text-[10px] tracking-[0.22em] text-[#FFFFFF]/70 uppercase sm:block">
            {SITE_CONFIG.contact.addressLine1}
          </div>

          <button
            type="button"
            onClick={() => scrollTo("#about")}
            data-cursor="EXPLORE"
            className="group mx-auto flex items-center gap-3 rounded-full border border-[#FFFFFF]/25 bg-[#0E0E0E]/65 px-5 py-2.5 font-sans text-[11px] font-medium tracking-[0.24em] text-[#FFFFFF] uppercase transition-colors hover:border-[#E3593C] hover:bg-[#E3593C] sm:mx-0"
          >
            <span>Scroll to 01 · About</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>

          <div className="hidden font-sans text-[10px] tracking-[0.22em] text-[#FFFFFF]/70 uppercase sm:block">
            {SITE_CONFIG.contact.phoneDisplay}
          </div>
        </div>
      </section>

      {!prefersReducedMotion ? (
        <div
          ref={lockupWrapRef}
          data-docked="false"
          aria-hidden="true"
          className="group/lock pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
        >
          <div
            ref={lockupRef}
            className="flex flex-col items-center gap-5 will-change-transform md:flex-row md:gap-8 lg:gap-10"
          >
            <div ref={flowerWrapRef} className="shrink-0 will-change-transform">
              <SujayFlower
                size={156}
                color="currentColor"
                className="h-24 w-24 text-[#FFFFFF] transition-colors duration-300 group-data-[docked=true]/lock:text-[#FFFFFF] sm:h-28 sm:w-28 md:h-36 md:w-36 lg:h-40 lg:w-40"
              />
            </div>

            <span
              ref={dividerRef}
              className="hidden h-28 w-px shrink-0 bg-[#FFFFFF]/85 transition-colors duration-300 group-data-[docked=true]/lock:bg-[#FFFFFF]/40 md:block lg:h-32"
            />

            <div ref={wordmarkWrapRef} className="shrink-0 will-change-transform">
              <SujayWordmark
                color="currentColor"
                nayaksRef={nayaksRef}
                sujayRef={sujayRef}
                taglineRef={taglineRef}
                className="block h-auto w-[250px] text-[#FFFFFF] transition-colors duration-300 group-data-[docked=true]/lock:text-[#FFFFFF] sm:w-[295px] md:w-[320px] lg:w-[375px]"
              />
            </div>
          </div>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-5 left-5 z-50 flex items-center gap-2.5 md:left-8 lg:left-10"
        >
          <SujayFlower size={26} color="#FFFFFF" />
          <SujayWordmark color="#FFFFFF" className="h-auto w-24" />
        </div>
      )}
    </>
  );
}
