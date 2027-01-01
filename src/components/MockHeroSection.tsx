"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * HERO — Full-bleed looping hotel video with razor-sharp vector "S" zoom.
 * Melts directly into #FAF6F1 and fades straight onto AboutSection (pulled up via -mt-[100svh])
 * so there is ZERO blank ivory screen after going inside the "S".
 */
export function MockHeroSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);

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
          vid.play().catch(() => { });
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
      if (!track || !stage || !heroLayer || !svg || !ivoryVeil || prefersReducedMotion) {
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

      const fadeEase = gsap.parseEase("power2.out");
      const zoomEase = gsap.parseEase("power2.inOut");
      const veilEase = gsap.parseEase("power2.inOut");

      let vb = measureViewBoxes();
      let hasScrolled = false;
      let lastComplete: boolean | null = null;

      const dispatchHeroState = (complete: boolean) => {
        if (lastComplete === complete) return;
        lastComplete = complete;
        window.dispatchEvent(
          new CustomEvent("sujay:hero-s-complete", { detail: { complete } })
        );
      };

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

      // Unified hero zoom timeline (0..1 across 75svh of crisp scroll):
      //   0.00 -> 0.22: Flower, divider, NAYAK'S & tagline fade gently away
      //   0.02 -> 0.78: Razor-sharp vector viewBox zoom straight into the white "S"
      //   0.62 -> 0.88: White "S" melts into 100% opaque #FAF6F1 ivory
      //   0.88 -> 1.00: Holds pure #FAF6F1 until AboutSection is DEAD-STILL at top: 0px,
      //                 then hands off instantly (0px vertical slide-up!) so left & right
      //                 wings glide purely horizontally inward on motionless #FAF6F1!
      const applyProgress = (tp: number) => {
        if (tp > 0.004 && !hasScrolled) {
          hasScrolled = true;
          introTl.progress(1);
        }

        if (tp >= 0.996) {
          stage.style.visibility = "hidden";
          stage.style.opacity = "0";
          heroLayer.style.visibility = "hidden";
          dispatchHeroState(true);
          return;
        }

        stage.style.visibility = "visible";
        stage.style.opacity = "1";
        heroLayer.style.visibility = "visible";
        dispatchHeroState(false);

        const subFade = 1 - fadeEase(clamp01(tp / 0.22));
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
          lockupRef.current.style.visibility = tp >= 0.24 ? "hidden" : "visible";
        }

        const zRaw = clamp01((tp - 0.02) / 0.76);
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

        const veilT = veilEase(clamp01((tp - 0.62) / 0.26));
        ivoryVeil.style.opacity = veilT.toFixed(3);
      };

      applyProgress(0);

      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          vb = measureViewBoxes();
          applyProgress(self.progress);
        },
        onUpdate: (self) => applyProgress(self.progress),
        onLeave: () => applyProgress(1),
        onEnterBack: () => {
          stage.style.visibility = "visible";
          stage.style.opacity = "1";
          heroLayer.style.visibility = "visible";
          dispatchHeroState(false);
        },
      });

      return () => {
        st.kill();
      };
    },
    { scope: trackRef, dependencies: [prefersReducedMotion] }
  );

  if (prefersReducedMotion) {
    return (
      <section
        id="top"
        className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#0E0E0E] text-[#FFFFFF]"
        aria-label="Nayak's Sujay hero section"
      >
        <div id="about" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px" />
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
    );
  }

  return (
    <div
      id="top"
      ref={trackRef}
      className="pointer-events-none relative z-30 h-[175svh] w-full"
    >
      {/* Navbar & scroll-flower anchor triggered right as white "S" melts into #FAF6F1 */}
      <div
        id="about"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{ top: "62svh" }}
      />

      <section
        ref={stageRef}
        aria-label="Nayak's Sujay hero section"
        className="pointer-events-none sticky top-0 h-[100dvh] w-full overflow-hidden will-change-[opacity]"
      >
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

          {/* Exact Homecoming lockup */}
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

          {/* Full-viewport vector SVG — razor-sharp live viewBox zoom straight into white "S" */}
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
      </section>
    </div>
  );
}
