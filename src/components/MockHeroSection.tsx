"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SujayFlower } from "./SujayFlower";
import { SujayWordmark } from "./SujayWordmark";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Pure, minimal Hero matching the EXACT 1138 / 420 horizontal logo proportions:
 *   flower:   left -0.97%, top -2.6%,  width 38.84%, height 105.3%
 *   divider:  left 41.9%,  top 0.5%,   width 0.26%,  height 98.8%
 *   wordmark: left 46.13%, top 12.74%, width 54.92%, height 72.6%
 * Zero extra badges, pincodes, addresses, or scroll buttons.
 * On scroll: ONLY the flower spins and flies smoothly to the left glass pebble (28px/26px);
 * the divider and wordmark stay inside the hero and fade upward naturally.
 */
export function MockHeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const deskSlotRef = useRef<HTMLDivElement>(null);
  const deskDividerRef = useRef<HTMLSpanElement>(null);
  const deskWordmarkRef = useRef<HTMLDivElement>(null);
  const deskNayaksRef = useRef<SVGPathElement>(null);
  const deskSujayRef = useRef<SVGPathElement>(null);
  const deskTaglineRef = useRef<SVGPathElement>(null);

  const mobSlotRef = useRef<HTMLDivElement>(null);
  const mobWordmarkRef = useRef<HTMLDivElement>(null);
  const mobWordmarkInnerRef = useRef<HTMLDivElement>(null);

  const flowerLockupRef = useRef<HTMLDivElement>(null);
  const flowerSpinRef = useRef<HTMLDivElement>(null);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean | null>(null);
  const { subscribeScroll, prefersReducedMotion } = useSmoothScroll();

  // Refresh ScrollTrigger only on real width changes (rotation), NOT mobile URL-bar height jitter
  useEffect(() => {
    let lastW = window.innerWidth;
    let t = 0;
    const onResize = () => {
      const nextW = window.innerWidth;
      if (Math.abs(nextW - lastW) <= 1) return;
      lastW = nextW;
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Play hero background video when in view; pause off-screen & under reduced motion
  useEffect(() => {
    const section = sectionRef.current;
    const vid = videoRef.current;
    if (!section || !vid) return;

    if (prefersReducedMotion) {
      vid.pause();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, [prefersReducedMotion, isMobileViewport]);

  useEffect(() => {
    let lastDocked = false;
    let lastHandedOff = false;
    return subscribeScroll((y) => {
      const section = sectionRef.current;
      const vh = window.innerHeight || 900;
      const dockEnd = Math.max(200, (section?.offsetHeight ?? vh) - 80);
      const nextDocked = y > dockEnd * 0.5;
      const nextHandedOff = y >= dockEnd;
      const wrap = flowerLockupRef.current;
      if (!wrap) return;
      if (nextDocked !== lastDocked) {
        lastDocked = nextDocked;
        wrap.dataset.docked = nextDocked ? "true" : "false";
      }
      if (nextHandedOff !== lastHandedOff) {
        lastHandedOff = nextHandedOff;
        wrap.dataset.handedOff = nextHandedOff ? "true" : "false";
      }
    });
  }, [subscribeScroll]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const flowerFixed = flowerLockupRef.current;
      const flowerSpin = flowerSpinRef.current;
      if (!section || !flowerFixed || !flowerSpin || prefersReducedMotion) return;

      // Subtle background parallax (transform only)
      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1.05 },
          { scale: 1, duration: 1.4, ease: "power3.out" }
        );
        gsap.to(bgRef.current, {
          yPercent: 14,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      const mm = gsap.matchMedia();

      const setupFlight = (isDesktop: boolean) => {
        const slot = isDesktop ? deskSlotRef.current : mobSlotRef.current;
        const wordmark = isDesktop ? deskWordmarkRef.current : mobWordmarkRef.current;
        const divider = isDesktop ? deskDividerRef.current : null;
        if (!slot) return;

        // Sequential clean entrance reveal on desktop (flower -> divider -> #nayaks -> #sujay -> #tagline)
        const introTl = gsap.timeline();
        introTl.fromTo(
          flowerSpin,
          { opacity: 0, scale: 0.88 },
          { opacity: 1, scale: 1, duration: 0.65, ease: "power3.out" },
          0.1
        );
        if (isDesktop && divider && deskNayaksRef.current && deskSujayRef.current && deskTaglineRef.current) {
          introTl
            .fromTo(
              divider,
              { scaleY: 0, opacity: 0, transformOrigin: "center center" },
              { scaleY: 1, opacity: 1, duration: 0.36, ease: "power2.out" },
              "-=0.18"
            )
            .fromTo(
              deskNayaksRef.current,
              { opacity: 0, y: 12 },
              { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" },
              "-=0.18"
            )
            .fromTo(
              deskSujayRef.current,
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
              "-=0.22"
            )
            .fromTo(
              deskTaglineRef.current,
              { opacity: 0, y: 10 },
              { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" },
              "-=0.2"
            );
        }

        if (!isDesktop && mobWordmarkInnerRef.current) {
          introTl.fromTo(
            mobWordmarkInnerRef.current,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
            0.22
          );
        }

        const measureStart = () => {
          const sr = slot.getBoundingClientRect();
          const scrollTop = window.scrollY || 0;
          const size = sr.width || 220;
          return {
            x: sr.left + size / 2,
            y: sr.top + scrollTop + size / 2,
            size,
          };
        };

        const measureEnd = () => {
          const vw = window.innerWidth;
          const targetFlowerSize = isDesktop ? 28 : 26;
          const selector = isDesktop ? "[data-pebble-slot]" : "[data-pebble-slot-mobile]";
          const pebbleEl = document.querySelector<HTMLElement>(selector);
          if (pebbleEl) {
            const pr = pebbleEl.getBoundingClientRect();
            if (pr.width > 0 && pr.height > 0) {
              return {
                x: pr.left + pr.width / 2,
                y: 18 + pr.height / 2,
                scale: targetFlowerSize / 260,
              };
            }
          }
          const outerPad = vw >= 1024 ? 28 : vw >= 768 ? 24 : 16;
          const innerLeft = outerPad + Math.max(0, (vw - outerPad * 2 - 1480) / 2);
          const pebbleSize = isDesktop ? 56 : 52;
          return {
            x: innerLeft + pebbleSize / 2,
            y: 18 + pebbleSize / 2,
            scale: targetFlowerSize / 260,
          };
        };

        // Keep fixed flying flower rendered at crisp 260px native vector box (scaled to match exact slot!)
        const fadeTargets = [divider, wordmark].filter(Boolean);
        if (fadeTargets.length) {
          gsap.fromTo(
            fadeTargets,
            { y: 0, opacity: 1 },
            {
              y: -44,
              opacity: 0,
              ease: "power1.out",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "bottom top+=140",
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }

        gsap.set(flowerFixed, { xPercent: -50, yPercent: -50 });

        const flowerTl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top+=80",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        flowerTl.fromTo(
          flowerFixed,
          {
            x: () => measureStart().x,
            y: () => measureStart().y,
            scale: () => measureStart().size / 260,
          },
          {
            x: () => measureEnd().x,
            y: () => measureEnd().y,
            scale: () => measureEnd().scale,
            ease: "power1.inOut",
            duration: 1,
          },
          0
        );

        flowerTl.fromTo(
          flowerSpin,
          { rotate: 0 },
          { rotate: 180, ease: "none", duration: 1 },
          0
        );
      };

      mm.add("(min-width: 768px)", () => setupFlight(true));
      mm.add("(max-width: 767px)", () => setupFlight(false));
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <>
      <section
        id="top"
        ref={sectionRef}
        className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#0E0E0E] text-[#FFFFFF]"
        aria-label="Nayak's Sujay hero section"
      >
        <div
          ref={bgRef}
          className="pointer-events-none absolute inset-0 bg-[#0E0E0E] will-change-transform"
        >
          {/* Never stack a separate poster behind a translucent video — prevents double-image ghosting */}
          {prefersReducedMotion || isMobileViewport === null ? (
            <picture className="block h-full w-full">
              <source media="(max-width: 767px)" srcSet="/hero-hotel-mobile.jpg" />
              <img
                src="/hero-hotel.jpg"
                alt="Nayak's Sujay hotel view"
                className="h-full w-full object-cover object-center opacity-100"
              />
            </picture>
          ) : (
            <video
              key={isMobileViewport ? "hero-mob" : "hero-desk"}
              ref={videoRef}
              src={isMobileViewport ? "/hero-hotel-mobile.mp4" : "/hero-hotel.mp4"}
              poster={isMobileViewport ? "/hero-hotel-mobile.jpg" : "/hero-hotel.jpg"}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              className="block h-full w-full object-cover object-center opacity-100"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(14,14,14,0.58) 0%, rgba(14,14,14,0.4) 50%, rgba(14,14,14,0.72) 100%)",
            }}
          />
        </div>

        {/* DESKTOP — EXACT 1138 / 420 horizontal lockup matching actual brand logo */}
        <div
          className="relative z-10 hidden md:block"
          style={{
            aspectRatio: "1138 / 420",
            width: "min(62vw, 680px)",
          }}
        >
          <div
            ref={deskSlotRef}
            aria-hidden="true"
            className="absolute flex items-center justify-center"
            style={{
              left: "-0.97%",
              top: "-2.6%",
              width: "38.84%",
              height: "105.3%",
            }}
          >
            {prefersReducedMotion ? (
              <SujayFlower size={260} color="#FFFFFF" className="h-full w-full" />
            ) : null}
          </div>

          <span
            ref={deskDividerRef}
            aria-hidden="true"
            className="absolute bg-[#FFFFFF]/90 will-change-[transform,opacity]"
            style={{
              left: "41.9%",
              top: "0.5%",
              width: "0.26%",
              height: "98.8%",
            }}
          />

          <div
            ref={deskWordmarkRef}
            className="absolute will-change-[transform,opacity]"
            style={{
              left: "46.13%",
              top: "12.74%",
              width: "54.92%",
              height: "72.6%",
            }}
          >
            <SujayWordmark
              color="#FFFFFF"
              nayaksRef={deskNayaksRef}
              sujayRef={deskSujayRef}
              taglineRef={deskTaglineRef}
              className="block h-full w-full"
            />
          </div>
        </div>

        {/* MOBILE — Clean centered stacked logo lockup */}
        <div className="relative z-10 flex w-full flex-col items-center gap-6 px-6 md:hidden">
          <div
            ref={mobSlotRef}
            aria-hidden="true"
            className="flex aspect-square w-[38vw] max-w-[160px] items-center justify-center"
          >
            {prefersReducedMotion ? (
              <SujayFlower size={160} color="#FFFFFF" className="h-full w-full" />
            ) : null}
          </div>

          <div
            ref={mobWordmarkRef}
            style={{ aspectRatio: "1250 / 610" }}
            className="w-[74vw] max-w-[300px] will-change-[transform,opacity]"
          >
            <div ref={mobWordmarkInnerRef} className="h-full w-full will-change-[transform,opacity]">
              <SujayWordmark color="#FFFFFF" className="block h-full w-full" />
            </div>
          </div>
        </div>
      </section>

      {/* Flying flower ONLY — native 260px vector SVG scaled cleanly down to 28px/26px */}
      {!prefersReducedMotion ? (
        <div
          ref={flowerLockupRef}
          data-hero-lockup
          data-docked="false"
          data-handed-off="false"
          data-theme="light"
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[72] h-[260px] w-[260px] will-change-transform"
        >
          <div
            ref={flowerSpinRef}
            data-lockup-flower
            className="flex h-full w-full items-center justify-center text-[#FFFFFF] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          >
            <SujayFlower size={260} color="currentColor" className="h-full w-full" />
          </div>
        </div>
      ) : null}
    </>
  );
}
