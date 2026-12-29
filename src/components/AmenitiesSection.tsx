"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const IDLE_CYCLE_MS = 3800;

/**
 * AMENITIES — One screen, no pinning, no extra scroll.
 * Warm ivory (#FAF6F1), heading "Everything, taken care of.", tall editorial photo left,
 * clean two-column serif list with hairline dividers right.
 * Hover or tap wipes the photo smoothly, shifts the name right, turns it orange, and shows one short line.
 * Cycles slowly when idle; pauses on hover/focus or off-screen.
 */
export function AmenitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const dividerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const nameMaskRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pausedRef = useRef(false);
  const inViewRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const { prefersReducedMotion } = useSmoothScroll();

  const items = SITE_CONFIG.amenities;
  const activeItem = items[activeIndex] ?? items[0];

  // Track visibility so idle cycling stops when scrolled away
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gentle idle auto-cycle across amenities (pauses on hover, focus, or reduced-motion)
  useEffect(() => {
    if (prefersReducedMotion) return;
    const id = window.setInterval(() => {
      if (pausedRef.current || !inViewRef.current) return;
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, IDLE_CYCLE_MS);
    return () => window.clearInterval(id);
  }, [items.length, prefersReducedMotion]);

  // One-time subtle entry: hairline dividers draw horizontally, serif names rise cleanly
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion) return;

      const dividers = dividerRefs.current.filter(Boolean) as HTMLSpanElement[];
      const names = nameMaskRefs.current.filter(Boolean) as HTMLSpanElement[];

      gsap.set(dividers, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(names, { yPercent: 108, opacity: 0 });
      if (headingRef.current) {
        gsap.set(headingRef.current, { y: 26, opacity: 0 });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 76%",
          once: true,
        },
      });

      if (headingRef.current) {
        tl.to(headingRef.current, {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
        });
      }

      tl.to(
        dividers,
        {
          scaleX: 1,
          duration: 0.75,
          stagger: 0.04,
          ease: "power2.out",
        },
        "-=0.5"
      );

      tl.to(
        names,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.04,
          ease: "power3.out",
        },
        "-=0.62"
      );
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  // Split 10 items cleanly into two balanced 5-item columns
  const leftCol = items.slice(0, 5);
  const rightCol = items.slice(5, 10);

  const renderRow = (item: (typeof items)[number], idx: number) => {
    const isActive = idx === activeIndex;
    return (
      <div
        key={item.id}
        className="relative"
        onMouseEnter={() => {
          pausedRef.current = true;
          setActiveIndex(idx);
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
      >
        {/* Top hairline divider drawn once on entry */}
        <span
          ref={(el) => {
            dividerRefs.current[idx] = el;
          }}
          aria-hidden="true"
          className="block h-px w-full bg-[#14110F]/14 will-change-transform"
        />

        <button
          type="button"
          onClick={() => setActiveIndex(idx)}
          onFocus={() => {
            pausedRef.current = true;
            setActiveIndex(idx);
          }}
          onBlur={() => {
            pausedRef.current = false;
          }}
          aria-pressed={isActive}
          className="group flex w-full cursor-pointer flex-col items-start py-3.5 text-left focus-visible:outline-[#E3593C] md:py-[18px] lg:py-5"
        >
          <span className="block overflow-hidden pb-0.5">
            <span
              ref={(el) => {
                nameMaskRefs.current[idx] = el;
              }}
              className="block will-change-transform"
            >
              <span
                className={`block font-serif text-[clamp(1.5rem,2.1vw,2.15rem)] font-light leading-[1.12] tracking-[-0.015em] transition-[transform,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? "translate-x-2.5 text-[#E3593C]"
                    : "translate-x-0 text-[#14110F] group-hover:translate-x-2 group-hover:text-[#E3593C]"
                }`}
              >
                {item.name}
              </span>
            </span>
          </span>

          {/* Small calm note strictly for Underground parking */}
          {item.note ? (
            <span
              className={`mt-1 block font-sans text-[10px] font-medium tracking-[0.2em] uppercase transition-[transform,opacity,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive
                  ? "translate-x-2.5 text-[#E3593C]/85"
                  : "translate-x-0 text-[#14110F]/48"
              }`}
            >
              {item.note}
            </span>
          ) : null}

          {/* One short line glides open smoothly for the active amenity */}
          <AnimatePresence initial={false}>
            {isActive ? (
              <motion.p
                key={`${item.id}-line`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0, y: 6 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, height: "auto", y: 0 }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0, y: -4 }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden pl-2.5 font-sans text-[13px] leading-relaxed text-[#14110F]/68"
              >
                <span className="block pt-1.5">{item.line}</span>
              </motion.p>
            ) : null}
          </AnimatePresence>
        </button>
      </div>
    );
  };

  return (
    <section
      id="amenities"
      ref={sectionRef}
      aria-label="Amenities at Nayak's Sujay"
      className="relative flex w-full items-center bg-[#FAF6F1] text-[#14110F] lg:min-h-[100svh]"
    >
      {/* ===================== MOBILE (< lg): CLEAN SINGLE-SCREEN EDITORIAL STACK ===================== */}
      <div className="mx-auto flex w-full max-w-[680px] flex-col px-5 pt-22 pb-16 sm:px-8 lg:hidden">
        <h2 className="font-serif text-[clamp(2.15rem,9vw,3rem)] font-light leading-[1.04] tracking-[-0.025em] text-[#14110F]">
          Everything,{" "}
          <span className="italic text-[#E3593C]">taken care of.</span>
        </h2>

        {/* Clean non-sticky photo directly below heading */}
        <div className="relative mt-6 aspect-[16/10] w-full overflow-hidden bg-[#ECE5DC]">
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={`mob-${activeItem.id}`}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { clipPath: "inset(100% 0% 0% 0%)", scale: 1.05 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { clipPath: "inset(0% 0% 0% 0%)", scale: 1 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0.4, scale: 0.99 }
              }
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 will-change-[transform,clip-path,opacity]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeItem.image}
                alt={activeItem.imageAlt}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Fixed-height active caption strip — zero layout shift when tapping or cycling */}
        <div className="mt-4 min-h-[76px] border-b border-[#14110F]/14 pb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-serif text-2xl font-light italic leading-tight text-[#E3593C]">
              {activeItem.name}
            </span>
            {activeItem.note ? (
              <span className="font-sans text-[9.5px] font-medium tracking-[0.18em] text-[#E3593C]/85 uppercase">
                {activeItem.note}
              </span>
            ) : null}
          </div>
          <p className="mt-1.5 font-sans text-[13px] leading-snug text-[#14110F]/72">
            {activeItem.line}
          </p>
        </div>

        {/* Compact 2-column serif selector grid — all 10 amenities visible together */}
        <div className="grid grid-cols-2 gap-x-5">
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`mob-btn-${item.id}`}
                type="button"
                onClick={() => {
                  pausedRef.current = true;
                  setActiveIndex(idx);
                }}
                aria-pressed={isActive}
                className="flex cursor-pointer flex-col items-start border-b border-[#14110F]/12 py-3 text-left focus-visible:outline-[#E3593C]"
              >
                <span
                  className={`font-serif text-[17px] font-light leading-[1.15] transition-colors duration-300 sm:text-[19px] ${
                    isActive ? "text-[#E3593C]" : "text-[#14110F]"
                  }`}
                >
                  {item.name}
                </span>
                {item.note ? (
                  <span className="mt-0.5 font-sans text-[8.5px] font-medium tracking-[0.14em] text-[#14110F]/48 uppercase">
                    {item.note}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================== DESKTOP (>= lg): EXACT UNTOUCHED LAYOUT ===================== */}
      <div className="mx-auto hidden w-full max-w-[1520px] grid-cols-12 items-center gap-14 px-14 pt-[112px] pb-14 lg:grid xl:gap-20">
        {/* LEFT: One large tall photo with smooth upward curtain wipe */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] w-full max-h-[calc(100svh-184px)] overflow-hidden bg-[#ECE5DC]">
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={activeItem.id}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { clipPath: "inset(100% 0% 0% 0%)", scale: 1.06 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { clipPath: "inset(0% 0% 0% 0%)", scale: 1 }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0.4, scale: 0.99 }
                }
                transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 will-change-[transform,clip-path,opacity]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeItem.image}
                  alt={activeItem.imageAlt}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT: Heading + clean two-column serif list with hairline dividers */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <div className="mb-8 lg:mb-11">
            <h2
              ref={headingRef}
              className="font-serif text-[clamp(2.5rem,4.6vw,4.35rem)] font-light leading-[1.03] tracking-[-0.025em] text-[#14110F]"
            >
              Everything,{" "}
              <span className="italic text-[#E3593C]">taken care of.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10 lg:gap-x-12">
            <div>
              {leftCol.map((item, localIdx) => renderRow(item, localIdx))}
              <span
                aria-hidden="true"
                className="block h-px w-full bg-[#14110F]/14 sm:hidden"
              />
              <span
                aria-hidden="true"
                className="hidden h-px w-full bg-[#14110F]/14 sm:block"
              />
            </div>

            <div>
              {rightCol.map((item, localIdx) => renderRow(item, localIdx + 5))}
              <span
                aria-hidden="true"
                className="block h-px w-full bg-[#14110F]/14"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
