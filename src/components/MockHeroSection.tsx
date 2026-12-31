"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { SujayFlower } from "./SujayFlower";
import {
  SujayWordmark,
  WORDMARK_NAYAKS_D,
  WORDMARK_S_CENTER,
  WORDMARK_SUJAY_D,
  WORDMARK_TAGLINE_D,
} from "./SujayWordmark";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/**
 * UNIFIED STICKY STAGE: Hero (S-zoom) -> About Part 1 (Text Left + Building Right -> Window Heading).
 *
 * Why unified (exact same pattern as ReviewsInstagramSection)?
 * - Zero rising cream wall slicing the hero mid-zoom!
 * - Zero blank empty scrolling after the white "S" fills the screen!
 * - Text & hotel building slide PURELY horizontally in from LEFT & RIGHT at dead vertical center
 *   the exact instant the white "S" melts into #FAF6F1 ivory.
 * - Full-viewport SVG live `viewBox` zoom keeps "S" 100% razor-sharp vector at every scale (zero bitmap blur!).
 * - Native sticky h-[100dvh] inside h-[430svh] track avoids iPhone Safari address-bar jumps.
 * - 100% deterministic from scroll progress and seamlessly reversible when scrolling back up.
 */
export function MockHeroSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);

  // Layer 1: Hero video, exact 1138/420 lockup & full-viewport vector zoom SVG
  const heroLayerRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const deskFlowerRef = useRef<HTMLDivElement>(null);
  const deskDividerRef = useRef<HTMLDivElement>(null);
  const deskWordmarkSlotRef = useRef<HTMLDivElement>(null);
  const mobFlowerRef = useRef<HTMLDivElement>(null);
  const mobDividerRef = useRef<HTMLDivElement>(null);
  const mobWordmarkSlotRef = useRef<HTMLDivElement>(null);
  const zoomSvgRef = useRef<SVGSVGElement>(null);
  const nayaksPathRef = useRef<SVGPathElement>(null);
  const sujayPathRef = useRef<SVGPathElement>(null);
  const taglinePathRef = useRef<SVGPathElement>(null);
  const ivoryVeilRef = useRef<HTMLDivElement>(null);

  // Layer 2: About Part 1 (already vertically centered at top: 0!)
  const aboutLayerRef = useRef<HTMLDivElement>(null);
  const leftStageRef = useRef<HTMLDivElement>(null);
  const rightStageRef = useRef<HTMLDivElement>(null);
  const manifestoRef = useRef<HTMLHeadingElement>(null);
  const centerRevealRef = useRef<HTMLDivElement>(null);

  const [isMobileViewport, setIsMobileViewport] = useState<boolean | null>(null);
  const { prefersReducedMotion } = useSmoothScroll();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Width-only resize refresh so mobile URL-bar height shifts never jank the timeline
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

  // Play hero video when visible; pause off-screen & under reduced motion
  useEffect(() => {
    const stage = stageRef.current;
    const vid = videoRef.current;
    if (!stage || !vid) return;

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
    io.observe(stage);
    return () => io.disconnect();
  }, [prefersReducedMotion, isMobileViewport]);

  useGSAP(
    () => {
      const track = trackRef.current;
      const stage = stageRef.current;
      const heroLayer = heroLayerRef.current;
      const svg = zoomSvgRef.current;
      const ivoryVeil = ivoryVeilRef.current;
      const bg = bgRef.current;
      const aboutLayer = aboutLayerRef.current;
      const leftStage = leftStageRef.current;
      const rightStage = rightStageRef.current;
      const centerReveal = centerRevealRef.current;
      if (
        !track ||
        !stage ||
        !heroLayer ||
        !svg ||
        !ivoryVeil ||
        !aboutLayer ||
        !leftStage ||
        !rightStage ||
        !centerReveal ||
        prefersReducedMotion
      ) {
        return;
      }

      const isDesk = () => window.innerWidth >= 768;

      const measureViewBoxes = () => {
        const vw = document.documentElement.clientWidth || window.innerWidth;
        const vh = stage.clientHeight || window.innerHeight;
        const slot = isDesk()
          ? deskWordmarkSlotRef.current
          : mobWordmarkSlotRef.current;
        const stageRect = stage.getBoundingClientRect();
        const r = slot?.getBoundingClientRect();

        if (!r || r.width <= 0 || r.height <= 0) {
          return {
            x0: -250,
            y0: -180,
            w0: 1750,
            h0: 970,
            x1: WORDMARK_S_CENTER.x - 16,
            y1: WORDMARK_S_CENTER.y - 10,
            w1: 32,
            h1: 20,
          };
        }

        const relLeft = r.left - stageRect.left;
        const relTop = r.top - stageRect.top;
        const uPerPx = Math.max(1250 / r.width, 610 / r.height);
        const w0 = vw * uPerPx;
        const h0 = vh * uPerPx;
        const x0 = 625 - (relLeft + r.width / 2) * uPerPx;
        const y0 = 305 - (relTop + r.height / 2) * uPerPx;

        // End viewBox fits strictly inside the solid white inscribed circle of "S" (r=28.15px)
        const aspect = vw / Math.max(1, vh);
        const fitDia = 34;
        const w1 = aspect >= 1 ? fitDia : fitDia * aspect;
        const h1 = aspect >= 1 ? fitDia / aspect : fitDia;
        const x1 = WORDMARK_S_CENTER.x - w1 / 2;
        const y1 = WORDMARK_S_CENTER.y - h1 / 2;

        return { x0, y0, w0, h0, x1, y1, w1, h1 };
      };

      // Word-by-word SplitText reveal for desktop (>= 1024px)
      let allWords: HTMLElement[] = [];
      let splitInstances: SplitText[] = [];
      const setupWords = () => {
        splitInstances.forEach((s) => s.revert());
        splitInstances = [];
        allWords = [];
        if (window.innerWidth >= 1024 && manifestoRef.current) {
          const spans =
            manifestoRef.current.querySelectorAll<HTMLElement>("[data-segment]");
          spans.forEach((span) => {
            const sp = new SplitText(span, { type: "words" });
            splitInstances.push(sp);
            (sp.words as HTMLElement[]).forEach((w) => allWords.push(w));
          });
        }
      };
      setupWords();

      const fadeEase = gsap.parseEase("power2.out");
      const zoomEase = gsap.parseEase("power2.inOut");
      const veilEase = gsap.parseEase("power2.inOut");
      const enterEase = gsap.parseEase("power3.out");
      const exitEase = gsap.parseEase("sine.inOut");

      let vb = measureViewBoxes();
      let hasScrolled = false;

      // Initial entrance on Hero lockup (flower -> divider -> wordmark)
      const introTargets = [
        deskFlowerRef.current,
        mobFlowerRef.current,
        deskDividerRef.current,
        mobDividerRef.current,
      ].filter(Boolean);
      const introTl = gsap.timeline();
      if (introTargets.length) {
        introTl.fromTo(
          introTargets,
          { opacity: 0, scale: 0.92 },
          { opacity: 1, scale: 1, duration: 0.65, ease: "power3.out" },
          0.08
        );
      }
      if (nayaksPathRef.current && sujayPathRef.current && taglinePathRef.current) {
        introTl
          .fromTo(
            nayaksPathRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.45, ease: "power2.out" },
            0.16
          )
          .fromTo(
            sujayPathRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.55, ease: "power2.out" },
            0.22
          )
          .fromTo(
            taglinePathRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.45, ease: "power2.out" },
            0.34
          );
      }
      if (bg) {
        gsap.fromTo(bg, { scale: 1.05 }, { scale: 1, duration: 1.2, ease: "power3.out" });
      }

      const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

      // Pure deterministic state derived straight from unified scroll progress tp (0..1)
      //   0.000 -> 0.065: Flower, divider, NAYAK'S & tagline fade gently away
      //   0.005 -> 0.285: Razor-sharp vector viewBox zoom straight into the white "S"
      //   0.225 -> 0.305: Pure white "S" melts seamlessly into #FAF6F1 ivory
      //   0.310 -> 0.440: About manifesto glides IN from LEFT, hotel building glides IN from RIGHT (dead vertical center!)
      //   0.400 -> 0.680: Word-by-word reveal on desktop (crisp hold on mobile)
      //   0.720 -> 0.875: Both glide smoothly OUT LEFT / RIGHT
      //   0.790 -> 0.960: "A Window to Murdeshwar" emerges cleanly from center gap
      const applyProgress = (tp: number) => {
        if (tp > 0.002 && !hasScrolled) {
          hasScrolled = true;
          introTl.progress(1);
        }

        // === HERO PHASE (0.000 -> 0.310) ===
        const heroGone = tp >= 0.315;
        heroLayer.style.visibility = heroGone ? "hidden" : "visible";

        if (!heroGone) {
          const subFade = 1 - fadeEase(clamp01(tp / 0.068));
          if (hasScrolled) {
            if (deskFlowerRef.current) {
              deskFlowerRef.current.style.opacity = subFade.toFixed(3);
              deskFlowerRef.current.style.transform = `scale(${(1 - (1 - subFade) * 0.08).toFixed(4)})`;
            }
            if (mobFlowerRef.current) {
              mobFlowerRef.current.style.opacity = subFade.toFixed(3);
              mobFlowerRef.current.style.transform = `scale(${(1 - (1 - subFade) * 0.08).toFixed(4)})`;
            }
            if (deskDividerRef.current) deskDividerRef.current.style.opacity = subFade.toFixed(3);
            if (mobDividerRef.current) mobDividerRef.current.style.opacity = subFade.toFixed(3);
            if (nayaksPathRef.current) nayaksPathRef.current.style.opacity = subFade.toFixed(3);
            if (taglinePathRef.current) taglinePathRef.current.style.opacity = subFade.toFixed(3);
          }
          if (lockupRef.current) {
            lockupRef.current.style.visibility = tp >= 0.075 ? "hidden" : "visible";
          }

          const zRaw = clamp01((tp - 0.005) / 0.28);
          const zEased = zoomEase(zRaw);
          const curW = vb.w0 * Math.pow(vb.w1 / vb.w0, zEased);
          const curH = vb.h0 * Math.pow(vb.h1 / vb.h0, zEased);

          const cx0 = vb.x0 + vb.w0 / 2;
          const cy0 = vb.y0 + vb.h0 / 2;
          const cx1 = vb.x1 + vb.w1 / 2;
          const cy1 = vb.y1 + vb.h1 / 2;
          const p = vb.w0 === vb.w1 ? zEased : (vb.w0 - curW) / (vb.w0 - vb.w1);
          const curX = cx0 + (cx1 - cx0) * p - curW / 2;
          const curY = cy0 + (cy1 - cy0) * p - curH / 2;

          svg.setAttribute(
            "viewBox",
            `${curX.toFixed(2)} ${curY.toFixed(2)} ${curW.toFixed(2)} ${curH.toFixed(2)}`
          );

          if (bg) {
            bg.style.transform = `scale(${(1 + 0.12 * zRaw).toFixed(4)})`;
          }

          const veilT = veilEase(clamp01((tp - 0.225) / 0.08));
          ivoryVeil.style.opacity = veilT.toFixed(3);
        }

        // === ABOUT PART 1 PHASE (0.310 -> 1.000) — PURELY HORIZONTAL AT DEAD CENTER ===
        const aboutShown = tp >= 0.305;
        aboutLayer.style.visibility = aboutShown ? "visible" : "hidden";

        if (aboutShown) {
          const isDesktopWords = allWords.length > 0;
          const inT = enterEase(clamp01((tp - 0.31) / 0.13));
          const outT = exitEase(clamp01((tp - 0.72) / 0.155));

          const leftX = -50 * (1 - inT) - 78 * outT;
          const rightX = 50 * (1 - inT) + 78 * outT;
          const sidesOpacity = inT * (1 - outT);
          const rightScale = 0.96 + 0.04 * inT - 0.03 * outT;

          leftStage.style.transform = `translate3d(${leftX.toFixed(2)}%, 0, 0)`;
          leftStage.style.opacity = sidesOpacity.toFixed(3);
          rightStage.style.transform = `translate3d(${rightX.toFixed(2)}%, 0, 0) scale(${rightScale.toFixed(4)})`;
          rightStage.style.opacity = sidesOpacity.toFixed(3);

          // Word-by-word reveal across left manifesto on desktop (>= 1024px)
          if (isDesktopWords) {
            const count = allWords.length;
            const span = 0.28;
            const step = span / Math.max(1, count);
            for (let i = 0; i < count; i++) {
              const start = 0.4 + i * step * 0.85;
              const wt = clamp01((tp - start) / (step * 2.2));
              allWords[i].style.opacity = (0.16 + 0.84 * wt).toFixed(3);
            }
          }

          // "A Window to Murdeshwar" emerges cleanly from the center gap
          const winT = enterEase(clamp01((tp - 0.79) / 0.17));
          centerReveal.style.opacity = winT.toFixed(3);
          centerReveal.style.transform = `translate3d(0, ${((1 - winT) * 20).toFixed(1)}px, 0) scale(${(0.94 + 0.06 * winT).toFixed(4)})`;
        }
      };

      applyProgress(0);

      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.45,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          vb = measureViewBoxes();
          applyProgress(self.progress);
        },
        onUpdate: (self) => applyProgress(self.progress),
      });

      return () => {
        st.kill();
        splitInstances.forEach((s) => s.revert());
      };
    },
    { scope: trackRef, dependencies: [prefersReducedMotion] }
  );

  // Reduced motion: static Hero lockup + static About intro stacked naturally
  if (prefersReducedMotion) {
    return (
      <>
        <section
          id="top"
          className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#0E0E0E] text-[#FFFFFF]"
          aria-label="Nayak's Sujay hero section"
        >
          <div className="pointer-events-none absolute inset-0 bg-[#0E0E0E]">
            <picture className="block h-full w-full">
              <source media="(max-width: 767px)" srcSet="/hero-hotel-mobile.jpg" />
              <img
                src="/hero-hotel.jpg"
                alt="Nayak's Sujay hotel view"
                className="h-full w-full object-cover object-center opacity-100"
              />
            </picture>
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(14,14,14,0.58) 0%, rgba(14,14,14,0.4) 50%, rgba(14,14,14,0.72) 100%)",
              }}
            />
          </div>

          <div
            className="relative z-10 hidden md:block"
            style={{ aspectRatio: "1138 / 420", width: "min(62vw, 680px)" }}
          >
            <div
              className="absolute flex items-center justify-center"
              style={{ left: "-0.97%", top: "-2.6%", width: "38.84%", height: "105.3%" }}
            >
              <SujayFlower size={440} color="#FFFFFF" className="h-full w-full" />
            </div>
            <div
              className="absolute bg-[#FFFFFF]"
              style={{ left: "41.9%", top: "0.5%", width: "0.26%", height: "98.8%" }}
            />
            <div
              className="absolute"
              style={{ left: "46.13%", top: "12.74%", width: "54.92%", height: "72.6%" }}
            >
              <SujayWordmark color="#FFFFFF" className="block h-full w-full" />
            </div>
          </div>

          <div className="relative z-10 flex w-full flex-col items-center gap-4 px-6 md:hidden">
            <div className="aspect-square w-[32vw] max-w-[140px]">
              <SujayFlower size={140} color="#FFFFFF" className="h-full w-full" />
            </div>
            <div className="h-[1.5px] w-24 bg-[#FFFFFF]" />
            <div className="w-[68vw] max-w-[270px]" style={{ aspectRatio: "1250 / 610" }}>
              <SujayWordmark color="#FFFFFF" className="block h-full w-full" />
            </div>
          </div>
        </section>

        <section
          id="about"
          aria-labelledby="about-heading"
          className="relative w-full bg-[#FAF6F1] py-24 text-[#14110F]"
        >
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-10 px-6 md:px-10 lg:flex-row lg:gap-16 lg:px-14">
            <div className="w-full max-w-[540px] text-left lg:w-[44%] lg:max-w-[500px]">
              <div className="mb-4 flex items-center gap-3 md:mb-6">
                <SujayFlower size={20} color="#E3593C" className="shrink-0" />
                <p className="font-sans text-[10.5px] font-semibold tracking-[0.24em] text-[#14110F]/80 uppercase">
                  {SITE_CONFIG.about.kicker}
                </p>
              </div>
              <h2
                id="about-heading"
                className="font-serif text-[clamp(1.42rem,5.2vw,1.95rem)] font-light leading-[1.28] tracking-[-0.015em] text-[#14110F] lg:text-[clamp(1.55rem,2.65vw,2.6rem)] lg:leading-[1.24]"
              >
                {SITE_CONFIG.about.manifestoSegments.map((seg, i) => (
                  <React.Fragment key={i}>
                    <span className={seg.accent ? "italic text-[#E3593C]" : "text-[#14110F]"}>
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
            <div className="flex w-full items-center justify-center lg:w-[46%] lg:justify-end">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/sujay-hotel-v2.webp"
                alt="Nayak's Sujay building on Murudeshwar Temple Highway"
                width={1105}
                height={1200}
                className="h-auto max-h-[52svh] w-auto max-w-full object-contain lg:max-h-[74svh]"
              />
            </div>
          </div>
          <div className="mx-auto mt-16 flex max-w-3xl flex-col items-center px-6 text-center">
            <SujayFlower size={26} color="#E3593C" className="mb-4 lg:mb-5" />
            <h3 className="font-serif text-[clamp(2.25rem,8.4vw,3.4rem)] font-light leading-[1.04] tracking-[-0.025em] text-[#14110F] lg:text-[clamp(2.6rem,5.4vw,4.9rem)] lg:leading-[1.03]">
              A Window to <span className="italic text-[#E3593C]">Murdeshwar</span>
            </h3>
          </div>
        </section>
      </>
    );
  }

  return (
    <div
      id="top"
      ref={trackRef}
      className="relative z-10 h-[430svh] w-full bg-[#FAF6F1]"
    >
      {/* Navbar & scroll-flower anchor starting the exact moment S fills #FAF6F1 */}
      <div
        id="about"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{ top: "104svh" }}
      />

      <section
        ref={stageRef}
        aria-label="Nayak's Sujay hero and introduction"
        className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#FAF6F1]"
      >
        {/* ============ LAYER 1: HERO (100dvh full-bleed the entire zoom — NEVER sliced!) ============ */}
        <div
          ref={heroLayerRef}
          className="absolute inset-0 z-10 flex items-center justify-center bg-[#0E0E0E] text-[#FFFFFF]"
        >
          {/* Full-bleed looping hotel video */}
          <div
            ref={bgRef}
            className="pointer-events-none absolute inset-0 bg-[#0E0E0E] will-change-transform"
          >
            {isMobileViewport === null ? (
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

          {/* EXACT Homecoming lockup (refined size) */}
          <div ref={lockupRef} className="pointer-events-none relative z-10 flex w-full items-center justify-center">
            <div
              className="relative hidden md:block"
              style={{ aspectRatio: "1138 / 420", width: "min(62vw, 680px)" }}
            >
              <div
                ref={deskFlowerRef}
                aria-hidden="true"
                className="absolute flex items-center justify-center"
                style={{ left: "-0.97%", top: "-2.6%", width: "38.84%", height: "105.3%" }}
              >
                <SujayFlower size={440} color="#FFFFFF" className="h-full w-full" />
              </div>
              <div
                ref={deskDividerRef}
                aria-hidden="true"
                className="absolute bg-[#FFFFFF]"
                style={{ left: "41.9%", top: "0.5%", width: "0.26%", height: "98.8%" }}
              />
              <div
                ref={deskWordmarkSlotRef}
                aria-hidden="true"
                className="absolute"
                style={{ left: "46.13%", top: "12.74%", width: "54.92%", height: "72.6%" }}
              />
            </div>

            <div className="flex w-full flex-col items-center gap-4 px-6 md:hidden">
              <div
                ref={mobFlowerRef}
                aria-hidden="true"
                className="flex aspect-square w-[32vw] max-w-[140px] items-center justify-center"
              >
                <SujayFlower size={140} color="#FFFFFF" className="h-full w-full" />
              </div>
              <div
                ref={mobDividerRef}
                aria-hidden="true"
                className="h-[1.5px] w-24 bg-[#FFFFFF]"
              />
              <div
                ref={mobWordmarkSlotRef}
                aria-hidden="true"
                style={{ aspectRatio: "1250 / 610" }}
                className="w-[68vw] max-w-[270px]"
              />
            </div>
          </div>

          {/* FULL-VIEWPORT VECTOR SVG — razor-sharp live viewBox zoom straight into white "S" */}
          <svg
            ref={zoomSvgRef}
            viewBox="0 0 1250 610"
            preserveAspectRatio="xMidYMid meet"
            fill="#FFFFFF"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Nayak's Sujay — Experience the Divine Comfort"
            className="pointer-events-none absolute inset-0 z-[15] h-full w-full"
          >
            <path ref={nayaksPathRef} id="hero-nayaks" fillRule="evenodd" d={WORDMARK_NAYAKS_D} />
            <path ref={sujayPathRef} id="hero-sujay" fillRule="evenodd" d={WORDMARK_SUJAY_D} />
            <path ref={taglinePathRef} id="hero-tagline" fillRule="evenodd" d={WORDMARK_TAGLINE_D} />
          </svg>

          {/* Smooth crossfade from pure white S interior into exact #FAF6F1 ivory */}
          <div
            ref={ivoryVeilRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 bg-[#FAF6F1] opacity-0 will-change-[opacity]"
          />
        </div>

        {/* ============ LAYER 2: ABOUT INTRO (already dead-center — slides PURELY LEFT & RIGHT!) ============ */}
        <div
          ref={aboutLayerRef}
          style={{ visibility: "hidden" }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#FAF6F1] text-[#14110F]"
        >
          <div className="relative mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center gap-6 px-6 pt-20 pb-8 md:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:px-14 lg:pt-[96px] lg:pb-12 xl:gap-24">
            {/* LEFT: Manifesto text */}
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

            {/* RIGHT: Transparent hotel building cutout */}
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

          {/* Emerges cleanly from center gap once left & right part */}
          <div
            ref={centerRevealRef}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center will-change-[transform,opacity]"
          >
            <SujayFlower size={26} color="#E3593C" className="mb-4 lg:mb-5" />
            <h3 className="font-serif text-[clamp(2.25rem,8.4vw,3.4rem)] font-light leading-[1.04] tracking-[-0.025em] text-[#14110F] lg:text-[clamp(2.6rem,5.4vw,4.9rem)] lg:leading-[1.03]">
              A Window to{" "}
              <span className="italic text-[#E3593C]">Murdeshwar</span>
            </h3>
          </div>
        </div>
      </section>
    </div>
  );
}
