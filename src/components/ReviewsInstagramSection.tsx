"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Heart, Star } from "lucide-react";
import { IphoneFrameSvg } from "./IphoneFrameSvg";
import { SujayFlower } from "./SujayFlower";
import { MagneticButton } from "./MagneticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Exact scaling ratio from 736px wide screenshots onto 402x874 canvas.
 */
const S = 402 / 736; // 0.546195652...
const FULL_IG_H = Math.round(1600 * S * 100) / 100; // 873.91px

// Reviews screenshot layers (736px wide scaled to 402px wide)
const REV_HEADER_H = 297 * S; // 162.22px
const REV_FOOTER_H = 264 * S; // 144.20px
const REV_STRIP_H = 5250 * S; // 2867.53px
const REV_MIDDLE_H = 874 - REV_HEADER_H - REV_FOOTER_H; // 567.58px
const REV_SCROLL_MAX = REV_STRIP_H - REV_MIDDLE_H; // 2299.95px (~2300px)

// Instagram screenshot layers (736x1600 scaled to 402x874)
const IG_HEADER_H = 215 * S; // 117.43px
const IG_BIO_SRC_Y = 215 * S; // 117.43px
const IG_BIO_H = (800 - 215) * S; // 319.52px
const IG_TAB_SRC_Y = 800 * S; // 436.96px
const IG_TAB_H = (904 - 800) * S; // 56.80px
const IG_GRID_SRC_Y = 308 * S; // 168.23px
const IG_GRID_H = (1600 - 308) * S; // 705.68px

// Extra 5.5px scroll keeps Row 4 flush with bottom edge (zero blank gap)
const GRID_EXTRA_SCROLL = 5.5;
const POST6_LEFT = 492 * S; // 268.73px
const POST6_W = (736 - 492) * S; // 133.27px
const POST6_H = (960 - 634) * S; // 178.06px
const POST6_TOP_AFTER_SCROLL =
  IG_HEADER_H + IG_TAB_H - GRID_EXTRA_SCROLL + (634 - 308) * S;
const POST6_CENTER_X = POST6_LEFT + POST6_W / 2;
const POST6_CENTER_Y = POST6_TOP_AFTER_SCROLL + POST6_H / 2;

// Measured icon bounds from /public/home.png projected onto 402x874 canvas
const SAFARI_ICON = { x: 37.4, y: 773.7, w: 62.4, h: 62.4, cx: 68.6, cy: 804.9 };
const INSTA_ICON = { x: 308.9, y: 89.2, w: 63.6, h: 61.9, cx: 340.7, cy: 120.1 };
const POST_HEART = { cx: 23.8, cy: 747.3 };

const PRELOAD_SRCS = [
  "/reviews-header.png",
  "/reviews-footer.png",
  "/reviews-strip.png",
  "/home.png",
  "/ig-profile.png",
  "/ig-grid.png",
  "/ig-post.png",
];

/**
 * Compute crisp responsive phone scales positioned strictly BELOW the Horizon navbar
 * (`safeTop = 94px` desktop, `86px` mobile) so the phone's top bezel is NEVER cut.
 */
function computePhoneScale(vw: number, vh: number) {
  if (vw < 768) {
    const safeTop = 86;
    const availH = vh - safeTop - 16;
    const fullScale = Math.min(0.62, (availH * 0.88) / 902);
    const halfScale = Math.min(0.76, (vw * 0.86) / 430);
    const igScale = Math.min(0.46, (availH * 0.56) / 902);
    // Keep Stage 1 top edge safely below mobile heading + rating (`top: 86px`, ~56px tall -> clear at 148px)
    const halfMinY = 148 - (vh - 902 * halfScale) / 2;
    return {
      halfScale,
      halfY: Math.max(halfMinY, vh * 0.2),
      fullScale,
      fullY: (safeTop - 16) / 2,
      igScale,
      igX: 0,
      igY: safeTop + (902 * igScale) / 2 + 12 - vh / 2,
    };
  }
  const safeTop = 84;
  const availH = vh - safeTop - 20;
  const fullScale = Math.min(0.84, (availH * 0.94) / 902);
  // Desktop Instagram step: 85% of full-view size, centered at 28% vw, vertically centered below navbar
  const igScale = fullScale * 0.85;
  const igX = -0.22 * vw;
  const halfScale = Math.min(0.96, (vh * 0.98) / 902);
  const halfMinY = safeTop + 16 - (vh - 902 * halfScale) / 2;
  const safeCenterY = (safeTop - 20) / 2;
  return {
    halfScale,
    halfY: Math.max(halfMinY, vh * 0.18),
    fullScale,
    fullY: safeCenterY,
    igScale,
    igX,
    igY: safeCenterY,
  };
}

export function ReviewsInstagramSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const whiteBgRef = useRef<HTMLDivElement>(null);
  const phoneWrapperRef = useRef<HTMLDivElement>(null);
  const screenLayerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Screen 1: Real Reviews images (fixed header/footer + scrubbed & draggable strip)
  const reviewsScreenRef = useRef<HTMLDivElement>(null);
  const reviewsScrollRef = useRef<HTMLDivElement>(null);
  const reviewsDragRef = useRef<HTMLDivElement>(null);
  const reviewsHomeBarRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef(0);
  const dragStartYRef = useRef<number | null>(null);
  const dragBaseRef = useRef(0);

  // Screen 2: Home screen
  const homeScreenRef = useRef<HTMLDivElement>(null);
  const instaPressRef = useRef<HTMLDivElement>(null);

  // Screen 3: Instagram Profile + Sticky Tabs + Grid
  const igAppRef = useRef<HTMLDivElement>(null);
  const igBioRef = useRef<HTMLDivElement>(null);
  const igTabsRef = useRef<HTMLDivElement>(null);
  const igGridRef = useRef<HTMLDivElement>(null);
  const postTapRef = useRef<HTMLDivElement>(null);

  // Screen 4: 6th Post full screen + Heart pop
  const igPostRef = useRef<HTMLDivElement>(null);
  const heartBurstRef = useRef<HTMLDivElement>(null);
  const heartIconPopRef = useRef<HTMLDivElement>(null);

  // Restrained Reviews-step side columns (exit cleanly before Beat 2)
  const revSidesWrapRef = useRef<HTMLDivElement>(null);
  const revLeftRef = useRef<HTMLDivElement>(null);
  const revRightRef = useRef<HTMLDivElement>(null);
  const revLeftLinesRef = useRef<(HTMLSpanElement | null)[]>([]);
  const revRightHeadingRef = useRef<HTMLSpanElement>(null);
  const revRatingNumRef = useRef<HTMLSpanElement>(null);
  const revStarRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const revWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const revPetalRefs = useRef<(HTMLDivElement | null)[]>([]);
  const revMobileHeadRef = useRef<HTMLDivElement>(null);

  // Right-side editorial text column & line-by-line heading reveals (Instagram step)
  const instaTextRef = useRef<HTMLDivElement>(null);
  const headingLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const textMetaRefs = useRef<(HTMLElement | null)[]>([]);

  const [isMobile, setIsMobile] = useState(false);
  const { prefersReducedMotion } = useSmoothScroll();

  // Preload all 8 images immediately so zero frames ever flash
  useEffect(() => {
    PRELOAD_SRCS.forEach((src) => {
      const img = new Image();
      img.decoding = "sync";
      img.src = src;
    });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Lock 402x874 canvas cleanly to screen cutout width (zero reflow)
  useEffect(() => {
    const screenEl = screenLayerRef.current;
    const canvasEl = canvasRef.current;
    if (!screenEl || !canvasEl) return;

    const syncScale = () => {
      const rawW = screenEl.offsetWidth || screenEl.getBoundingClientRect().width;
      if (rawW > 0) {
        canvasEl.style.transform = `scale(${rawW / 402})`;
      }
    };
    syncScale();
    const ro = new ResizeObserver(syncScale);
    ro.observe(screenEl);
    return () => ro.disconnect();
  }, []);

  // Direct drag & touch scrolling inside the middle Reviews strip (zero setState)
  const onStripPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartYRef.current = e.clientY;
    dragBaseRef.current = dragOffsetRef.current;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onStripPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null || !reviewsDragRef.current) return;
    const delta = e.clientY - dragStartYRef.current;
    const next = Math.max(-600, Math.min(600, dragBaseRef.current + delta));
    dragOffsetRef.current = next;
    reviewsDragRef.current.style.transform = `translate3d(0, ${next}px, 0)`;
  };
  const onStripPointerUp = () => {
    dragStartYRef.current = null;
  };

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion) return;

      const getDims = () => computePhoneScale(window.innerWidth, window.innerHeight);

      // Initial deterministic state
      gsap.set(whiteBgRef.current, { opacity: 0 });
      gsap.set(phoneWrapperRef.current, {
        scale: () => getDims().halfScale,
        y: () => getDims().halfY,
        x: 0,
      });

      gsap.set(reviewsScreenRef.current, {
        opacity: 1,
        scale: 1,
        x: 0,
        y: 0,
        borderRadius: "0px",
        transformOrigin: "50% 50%",
      });
      gsap.set(reviewsHomeBarRef.current, { y: 0, scaleX: 1, opacity: 1 });
      gsap.set(reviewsScrollRef.current, { y: 0 });

      gsap.set(homeScreenRef.current, {
        opacity: 1,
        scale: 1.08,
        transformOrigin: "50% 50%",
      });
      gsap.set(instaPressRef.current, { opacity: 0, scale: 1 });

      gsap.set(igAppRef.current, {
        opacity: 0,
        scale: 0.158,
        borderRadius: "96px",
        transformOrigin: `${INSTA_ICON.cx}px ${INSTA_ICON.cy}px`,
      });
      gsap.set(igBioRef.current, { y: 0 });
      gsap.set(igTabsRef.current, { y: 0 });
      gsap.set(igGridRef.current, { y: 0 });
      gsap.set(postTapRef.current, { opacity: 0, scale: 0.4 });

      gsap.set(igPostRef.current, {
        opacity: 0,
        scale: POST6_W / 402,
        borderRadius: "24px",
        transformOrigin: `${POST6_CENTER_X}px ${POST6_CENTER_Y}px`,
      });
      gsap.set(heartBurstRef.current, { opacity: 0, scale: 0.2 });
      gsap.set(heartIconPopRef.current, { opacity: 0, scale: 0.5 });

      gsap.set(instaTextRef.current, { opacity: 0 });
      headingLineRefs.current.forEach((el) => {
        if (el) gsap.set(el, { yPercent: 105, opacity: 0 });
      });
      textMetaRefs.current.forEach((el) => {
        if (el) gsap.set(el, { y: 18, opacity: 0 });
      });

      // Reviews-step side columns initial states
      gsap.set(revSidesWrapRef.current, { opacity: 1 });
      gsap.set(revLeftRef.current, { x: 0, y: 20, opacity: 1 });
      gsap.set(revRightRef.current, { x: 0, y: -14, opacity: 1 });
      revLeftLinesRef.current.forEach((el) => {
        if (el) gsap.set(el, { xPercent: -18, opacity: 0 });
      });
      if (revRightHeadingRef.current) {
        gsap.set(revRightHeadingRef.current, { xPercent: 18, opacity: 0 });
      }
      revStarRefs.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 0.2, scale: 0.85 });
      });
      revWordRefs.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 0.16 });
      });
      if (revMobileHeadRef.current) {
        gsap.set(revMobileHeadRef.current, { opacity: 0, y: 12 });
      }

      const ratingCounter = { val: 0 };
      let lastRatingText = "";

      // Total scroll length = 900% (900vh) -> Beat 1 gets ~350vh strictly for readable reviews!
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=900%",
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // =========================================================
      // BEAT 1 (0.00 -> 0.39, ~351vh): Scroll REAL reviews-strip.png from pixel 0 to very last review
      tl.to(
        reviewsScrollRef.current,
        {
          y: -REV_SCROLL_MAX,
          ease: "none",
          duration: 0.39,
        },
        0
      );

      // Restrained side editorial reveals during Beat 1 (smooth, calm, slow ease-out)
      revLeftLinesRef.current.forEach((el, i) => {
        if (!el) return;
        tl.to(el, { xPercent: 0, opacity: 1, duration: 0.06, ease: "power2.out" }, 0.01 + i * 0.02);
      });
      if (revRightHeadingRef.current) {
        tl.to(revRightHeadingRef.current, { xPercent: 0, opacity: 1, duration: 0.07, ease: "power2.out" }, 0.02);
      }
      if (revMobileHeadRef.current) {
        tl.to(revMobileHeadRef.current, { opacity: 1, y: 0, duration: 0.06, ease: "power2.out" }, 0.01);
      }

      // 4.8 count-up & 5 stars filling one by one (zero setState)
      tl.to(
        ratingCounter,
        {
          val: 4.8,
          duration: 0.16,
          ease: "power2.out",
          onUpdate: () => {
            const text = ratingCounter.val.toFixed(1);
            if (text !== lastRatingText && revRatingNumRef.current) {
              lastRatingText = text;
              revRatingNumRef.current.textContent = text;
            }
          },
        },
        0.04
      );
      revStarRefs.current.forEach((el, i) => {
        if (!el) return;
        tl.to(el, { opacity: 1, scale: 1, duration: 0.035, ease: "power2.out" }, 0.05 + i * 0.025);
      });

      // Right phrases lighting up one by one as reviews scroll
      revWordRefs.current.forEach((el, i) => {
        if (!el) return;
        tl.to(el, { opacity: 1, duration: 0.05, ease: "power1.out" }, 0.08 + i * 0.065);
      });

      // Gentle differential vertical drift & faint ambient petal float
      tl.to(revLeftRef.current, { y: -22, ease: "none", duration: 0.36 }, 0.02);
      tl.to(revRightRef.current, { y: 20, ease: "none", duration: 0.36 }, 0.02);
      revPetalRefs.current.forEach((el, i) => {
        if (!el) return;
        tl.to(
          el,
          { y: i % 2 === 0 ? -34 : 28, rotate: i % 2 === 0 ? 18 : -16, ease: "none", duration: 0.38 },
          0
        );
      });

      // Clean outward exit BEFORE the phone moves left (0.37 -> 0.42)
      tl.to(revLeftRef.current, { x: -48, opacity: 0, duration: 0.05, ease: "power2.in" }, 0.37);
      tl.to(revRightRef.current, { x: 48, opacity: 0, duration: 0.05, ease: "power2.in" }, 0.37);
      tl.to(revSidesWrapRef.current, { opacity: 0, duration: 0.045, ease: "power2.in" }, 0.38);

      // Pause briefly on the last review (0.39 -> 0.425, ~31vh) before closing!

      // =========================================================
      // BEAT 2 (0.425 -> 0.50): Zoom out to full phone (centered), bg turns white
      // =========================================================
      tl.to(
        whiteBgRef.current,
        {
          opacity: 1,
          duration: 0.075,
          ease: "power2.inOut",
          onStart: () => {
            if (reviewsDragRef.current) {
              dragOffsetRef.current = 0;
              reviewsDragRef.current.style.transform = "translate3d(0, 0, 0)";
            }
          },
        },
        0.425
      );
      tl.to(
        phoneWrapperRef.current,
        {
          scale: () => getDims().fullScale,
          y: () => getDims().fullY,
          x: 0,
          duration: 0.075,
          ease: "power3.inOut",
        },
        0.425
      );

      // =========================================================
      // BEAT 3 (0.50 -> 0.60): CLOSE REVIEWS into Safari dock icon
      // =========================================================
      tl.to(
        reviewsHomeBarRef.current,
        { y: -14, scaleX: 1.18, duration: 0.025, ease: "power2.out" },
        0.5
      );
      tl.to(homeScreenRef.current, { scale: 1, duration: 0.09, ease: "power3.out" }, 0.505);
      tl.to(
        reviewsScreenRef.current,
        {
          scale: 0.155,
          x: SAFARI_ICON.cx - 201,
          y: SAFARI_ICON.cy - 437,
          borderRadius: "105px",
          duration: 0.075,
          ease: "power3.inOut",
        },
        0.505
      );
      tl.to(
        reviewsScreenRef.current,
        { opacity: 0, scale: 0.11, duration: 0.025, ease: "power2.in" },
        0.575
      );

      // Short pause on real Home Screen (0.60 -> 0.625)

      // =========================================================
      // BEAT 4 (0.625 -> 0.72): OPEN INSTAGRAM + Phone scales to 85% & glides to 28% left
      // =========================================================
      tl.to(
        instaPressRef.current,
        { opacity: 0.38, scale: 0.9, duration: 0.02, ease: "power2.out" },
        0.625
      );
      tl.to(
        instaPressRef.current,
        { opacity: 0, scale: 1, duration: 0.015, ease: "power2.out" },
        0.645
      );
      tl.to(igAppRef.current, { opacity: 1, duration: 0.01, ease: "none" }, 0.64);
      tl.to(
        igAppRef.current,
        { scale: 1, borderRadius: "0px", duration: 0.075, ease: "power3.out" },
        0.64
      );
      // Scale phone to 85% of full-view & glide left to center = 28% vw (top on mobile)
      tl.to(
        phoneWrapperRef.current,
        {
          scale: () => getDims().igScale,
          x: () => getDims().igX,
          y: () => getDims().igY,
          duration: 0.085,
          ease: "power3.inOut",
        },
        0.635
      );

      // Text column fades in & heading lines reveal ONE BY ONE as phone settles
      tl.to(instaTextRef.current, { opacity: 1, duration: 0.03, ease: "none" }, 0.675);
      if (textMetaRefs.current[0]) {
        tl.to(textMetaRefs.current[0], { y: 0, opacity: 1, duration: 0.04, ease: "power3.out" }, 0.675);
      }
      headingLineRefs.current.forEach((line, i) => {
        if (!line) return;
        tl.to(
          line,
          { yPercent: 0, opacity: 1, duration: 0.045, ease: "power3.out" },
          0.69 + i * 0.022
        );
      });
      if (textMetaRefs.current[1]) {
        tl.to(textMetaRefs.current[1], { y: 0, opacity: 1, duration: 0.04, ease: "power3.out" }, 0.745);
      }
      if (textMetaRefs.current[2]) {
        tl.to(textMetaRefs.current[2], { y: 0, opacity: 1, duration: 0.04, ease: "power3.out" }, 0.76);
      }

      // =========================================================
      // BEAT 5 (0.74 -> 0.86): Scroll Instagram Profile -> sticky tab bar lock
      // =========================================================
      tl.to(igBioRef.current, { y: -IG_BIO_H, duration: 0.09, ease: "power1.inOut" }, 0.74);
      tl.to(igTabsRef.current, { y: -IG_BIO_H, duration: 0.09, ease: "power1.inOut" }, 0.74);
      tl.to(igGridRef.current, { y: -IG_BIO_H, duration: 0.09, ease: "power1.inOut" }, 0.74);
      tl.to(
        igGridRef.current,
        { y: -(IG_BIO_H + GRID_EXTRA_SCROLL), duration: 0.025, ease: "power2.out" },
        0.83
      );

      // Pause briefly on clearly visible 2+ rows of posts (0.855 -> 0.88)

      // =========================================================
      // BEAT 6 (0.88 -> 1.00): Tap 6th post (cloud bed) -> expand -> heart pop
      // =========================================================
      tl.to(
        postTapRef.current,
        { opacity: 0.65, scale: 1.05, duration: 0.02, ease: "power2.out" },
        0.88
      );
      tl.to(
        postTapRef.current,
        { opacity: 0, scale: 1.4, duration: 0.02, ease: "power2.out" },
        0.9
      );
      tl.to(igPostRef.current, { opacity: 1, duration: 0.01, ease: "none" }, 0.895);
      tl.to(
        igPostRef.current,
        { scale: 1, borderRadius: "0px", duration: 0.055, ease: "power3.out" },
        0.895
      );
      tl.to(
        heartBurstRef.current,
        { opacity: 0.92, scale: 1.15, duration: 0.02, ease: "back.out(2.2)" },
        0.95
      );
      tl.to(
        heartBurstRef.current,
        { opacity: 0, scale: 1.4, duration: 0.025, ease: "power2.out" },
        0.97
      );
      tl.to(
        heartIconPopRef.current,
        { opacity: 1, scale: 1.42, duration: 0.02, ease: "back.out(2.6)" },
        0.95
      );
      tl.to(
        heartIconPopRef.current,
        { scale: 1, opacity: 0, duration: 0.025, ease: "power2.out" },
        0.97
      );
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  if (prefersReducedMotion) {
    return (
      <section
        id="reviews"
        className="w-full bg-[#FFFFFF] px-5 py-20 text-[#0E0E0E] md:px-12"
        aria-label="Google Reviews and Instagram"
      >
        <div className="mx-auto max-w-[1300px] space-y-5 border-t border-[#0E0E0E]/15 pt-10">
          <span className="font-sans text-xs tracking-[0.22em] text-[#E3593C] uppercase">
            {SITE_CONFIG.instagramHandle}
          </span>
          <h2 className="font-serif text-5xl font-light">
            Follow us for updates and discounts
          </h2>
          <p className="font-sans text-sm text-[#0E0E0E]/70">
            New offers, room updates and Murdeshwar moments.
          </p>
          <MagneticButton variant="orange" href="https://instagram.com/nayaks_sujay">
            Follow on Instagram
          </MagneticButton>
        </div>
      </section>
    );
  }

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="relative h-[100svh] w-full overflow-hidden bg-[#0E0E0E]"
      aria-label="Google Reviews and Instagram Showcase"
    >
      {/* Opacity-only white background fade */}
      <div
        ref={whiteBgRef}
        data-reviews-white="true"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#FFFFFF] will-change-[opacity]"
      />

      {/* Section label pill removed per cleanup request */}

      {/* Main pinned stage */}
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {/* === RESTRAINED REVIEWS-STEP SIDE COLUMNS (exit outward before Beat 2) === */}
        <div
          ref={revSidesWrapRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden will-change-[opacity]"
        >
          {/* Thin faint hairline architectural rules */}
          <div className="hidden lg:block">
            <span className="absolute top-[22%] left-0 h-px w-[22%] bg-[#E3593C]/20" />
            <span className="absolute right-0 bottom-[22%] h-px w-[22%] bg-[#E3593C]/20" />
            <span className="absolute top-[16%] bottom-[16%] left-[28%] w-px bg-[#FFFFFF]/[0.06]" />
            <span className="absolute top-[16%] right-[28%] bottom-[16%] w-px bg-[#FFFFFF]/[0.06]" />
          </div>

          {/* 3 restrained faint drifting petals */}
          <div
            ref={(el) => { revPetalRefs.current[0] = el; }}
            className="absolute top-[26%] left-[20%] hidden opacity-[0.09] will-change-transform lg:block"
          >
            <SujayFlower size={28} color="#E3593C" />
          </div>
          <div
            ref={(el) => { revPetalRefs.current[1] = el; }}
            className="absolute right-[18%] bottom-[28%] hidden opacity-[0.08] will-change-transform lg:block"
          >
            <SujayFlower size={34} color="#E3593C" />
          </div>
          <div
            ref={(el) => { revPetalRefs.current[2] = el; }}
            className="absolute top-[64%] left-[8%] hidden opacity-[0.07] will-change-transform lg:block"
          >
            <SujayFlower size={20} color="#FFFFFF" />
          </div>

          {/* DESKTOP LEFT: Loved by our guests / Never fails to delight. / 4.8 + stars */}
          <div
            ref={revLeftRef}
            className="absolute top-1/2 left-[4%] hidden max-w-[290px] -translate-y-1/2 flex-col items-start text-left will-change-transform lg:flex xl:left-[6%] xl:max-w-[330px]"
          >
            <span className="overflow-hidden">
              <span
                ref={(el) => { revLeftLinesRef.current[0] = el; }}
                className="block font-sans text-[10px] font-medium tracking-[0.26em] text-[#E3593C] uppercase will-change-transform"
              >
                Loved by our guests
              </span>
            </span>

            <h3 className="mt-4 font-serif text-[clamp(2.4rem,3.6vw,3.9rem)] font-light leading-[1.02] tracking-[-0.02em] text-[#FFFFFF]">
              <span className="block overflow-hidden">
                <span
                  ref={(el) => { revLeftLinesRef.current[1] = el; }}
                  className="block will-change-transform"
                >
                  Never fails
                </span>
              </span>
              <span className="block overflow-hidden">
                <span
                  ref={(el) => { revLeftLinesRef.current[2] = el; }}
                  className="block italic text-[#E3593C] will-change-transform"
                >
                  to delight.
                </span>
              </span>
            </h3>

            <div className="mt-8 border-t border-[#FFFFFF]/12 pt-5">
              <div className="flex items-baseline gap-3">
                <span
                  ref={revRatingNumRef}
                  className="font-serif text-6xl font-light leading-none text-[#FFFFFF] tabular-nums"
                >
                  0.0
                </span>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1 text-[#E3593C]">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <span
                        key={s}
                        ref={(el) => { revStarRefs.current[s] = el; }}
                        className="inline-block will-change-transform"
                      >
                        <Star className="h-3.5 w-3.5 fill-current" />
                      </span>
                    ))}
                  </div>
                  <span className="font-sans text-[11px] tracking-[0.06em] text-[#FFFFFF]/60">
                    186 Google reviews
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* DESKTOP RIGHT: Heading + 4 restrained lines lighting up one by one */}
          <div
            ref={revRightRef}
            className="absolute top-1/2 right-[4%] hidden max-w-[290px] -translate-y-1/2 flex-col items-end text-right will-change-transform lg:flex xl:right-[6%] xl:max-w-[330px]"
          >
            <h3 className="overflow-hidden font-serif text-[clamp(1.75rem,2.4vw,2.6rem)] font-light leading-[1.15] tracking-[-0.015em] text-[#FFFFFF]">
              <span
                ref={revRightHeadingRef}
                className="block will-change-transform"
              >
                Luxury stay in the heart of{" "}
                <span className="italic text-[#E3593C]">Murdeshwar</span>
              </span>
            </h3>

            <div className="mt-8 flex flex-col gap-3 border-t border-[#FFFFFF]/12 pt-5 font-sans text-sm tracking-[0.04em] text-[#FFFFFF]">
              {[
                "Spotless rooms.",
                "Warm hospitality.",
                "Steps from the temple.",
                "Perfect for families.",
              ].map((phrase, idx) => (
                <span
                  key={phrase}
                  ref={(el) => { revWordRefs.current[idx] = el; }}
                  className="block will-change-[opacity]"
                >
                  {phrase}
                </span>
              ))}
            </div>
          </div>

          {/* MOBILE ONLY: restrained heading & rating neatly above the phone */}
          <div
            ref={revMobileHeadRef}
            className="absolute inset-x-5 top-[86px] flex flex-col items-center text-center will-change-transform lg:hidden"
          >
            <p className="font-serif text-[26px] font-light leading-tight text-[#FFFFFF]">
              Never fails <span className="italic text-[#E3593C]">to delight.</span>
            </p>
            <div className="mt-1.5 flex items-center gap-2 font-sans text-[11px] text-[#FFFFFF]/70">
              <span className="font-medium text-[#FFFFFF]">4.8</span>
              <Star className="h-3 w-3 fill-[#E3593C] text-[#E3593C]" />
              <span>· 186 Google reviews</span>
            </div>
          </div>
        </div>

        {/* ONE SINGLE WRAPPER: aspect-ratio 430/902, width only */}
        <div
          ref={phoneWrapperRef}
          data-hide-cursor="true"
          style={{ aspectRatio: "430 / 902" }}
          className="relative z-20 w-[430px] shrink-0 select-none will-change-transform"
        >
          {/* Baked static two-layer contact shadow */}
          <div aria-hidden="true" className="pointer-events-none">
            <div
              className="pointer-events-none absolute -bottom-7 left-1/2 h-12 w-[82%] -translate-x-1/2 rounded-full opacity-55"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(14,14,14,0.5) 0%, rgba(14,14,14,0.16) 46%, transparent 72%)",
              }}
            />
            <div
              className="pointer-events-none absolute -bottom-3 left-1/2 h-5 w-[64%] -translate-x-1/2 rounded-full opacity-75"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(14,14,14,0.62) 0%, transparent 75%)",
              }}
            />
          </div>

          {/* Screen layer precisely behind /public/iphone-frame.svg */}
          <div
            ref={screenLayerRef}
            style={{
              left: "3.256%",
              top: "1.552%",
              width: "93.488%",
              height: "96.896%",
              borderRadius: "15.42% / 7.09%",
            }}
            className="absolute z-10 overflow-hidden bg-[#000000]"
          >
            {/* Fixed 402x874 canvas scaled proportionally — ZERO reflow */}
            <div
              ref={canvasRef}
              style={{ width: "402px", height: "874px" }}
              className="relative origin-top-left overflow-hidden bg-[#000000]"
            >
              {/* === LAYER 1: Real iPhone Home Screen (`/public/home.png`) === */}
              <div
                ref={homeScreenRef}
                aria-hidden="true"
                className="absolute inset-0 z-10 overflow-hidden bg-[#0E0E0E] will-change-transform"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/home.png"
                  alt="iPhone home screen"
                  loading="eager"
                  decoding="sync"
                  className="h-full w-full object-cover"
                />
                <div
                  ref={instaPressRef}
                  className="pointer-events-none absolute rounded-[14px] bg-[#000000] will-change-transform"
                  style={{
                    left: `${INSTA_ICON.x}px`,
                    top: `${INSTA_ICON.y}px`,
                    width: `${INSTA_ICON.w}px`,
                    height: `${INSTA_ICON.h}px`,
                  }}
                />
              </div>

              {/* === LAYER 2: Real Google Reviews Images (header / scrollable strip / footer) === */}
              <div
                ref={reviewsScreenRef}
                className="absolute inset-0 z-20 flex flex-col overflow-hidden bg-[#FFFFFF] will-change-transform"
              >
                {/* Fixed top header (162px scaled) */}
                <div
                  className="relative z-20 w-[402px] shrink-0 overflow-hidden bg-[#FFFFFF]"
                  style={{ height: `${REV_HEADER_H}px` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/reviews-header.png"
                    alt="Google Reviews header"
                    loading="eager"
                    decoding="sync"
                    draggable={false}
                    className="block h-full w-[402px] max-w-none object-cover object-top"
                  />
                </div>

                {/* Middle clipped area — scrolls from pixel 0 to very last review (drag & touch enabled!) */}
                <div
                  onPointerDown={onStripPointerDown}
                  onPointerMove={onStripPointerMove}
                  onPointerUp={onStripPointerUp}
                  onPointerCancel={onStripPointerUp}
                  className="relative z-10 flex-1 overflow-hidden bg-[#FFFFFF] touch-pan-y select-none"
                  style={{ height: `${REV_MIDDLE_H}px` }}
                >
                  <div ref={reviewsScrollRef} className="will-change-transform">
                    <div ref={reviewsDragRef} className="will-change-transform">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/reviews-strip.png"
                        alt="Google Reviews list for Nayak's Sujay"
                        loading="eager"
                        decoding="sync"
                        draggable={false}
                        style={{ width: "402px", height: `${REV_STRIP_H}px` }}
                        className="block max-w-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Fixed bottom footer (144px scaled) + swipe-up home bar */}
                <div
                  className="relative z-20 w-[402px] shrink-0 overflow-hidden"
                  style={{ height: `${REV_FOOTER_H}px` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/reviews-footer.png"
                    alt="Google Reviews price bar"
                    loading="eager"
                    decoding="sync"
                    draggable={false}
                    className="block h-full w-[402px] max-w-none object-cover object-bottom"
                  />
                  <div
                    ref={reviewsHomeBarRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[7px] left-1/2 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-[#FFFFFF] will-change-transform"
                  />
                </div>
              </div>

              {/* === LAYER 3: Instagram App (3 screenshots stitched seamlessly) === */}
              <div
                ref={igAppRef}
                className="absolute inset-0 z-30 overflow-hidden bg-[#0B0F14] will-change-transform"
              >
                <div
                  ref={igGridRef}
                  className="absolute right-0 left-0 overflow-hidden will-change-transform"
                  style={{
                    top: `${IG_HEADER_H + IG_BIO_H + IG_TAB_H}px`,
                    height: `${IG_GRID_H}px`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/ig-grid.png"
                    alt="Instagram post grid"
                    loading="eager"
                    decoding="sync"
                    style={{
                      width: "402px",
                      height: `${FULL_IG_H}px`,
                      transform: `translate3d(0, -${IG_GRID_SRC_Y}px, 0)`,
                    }}
                    className="block max-w-none"
                  />
                  <div
                    ref={postTapRef}
                    className="pointer-events-none absolute rounded-full bg-[#FFFFFF]/45 will-change-transform"
                    style={{
                      left: `${POST6_LEFT + POST6_W / 2 - 36}px`,
                      top: `${(634 - 308) * S + POST6_H / 2 - 36}px`,
                      width: "72px",
                      height: "72px",
                    }}
                  />
                </div>

                <div
                  ref={igBioRef}
                  className="absolute right-0 left-0 z-10 overflow-hidden bg-[#0B0F14] will-change-transform"
                  style={{ top: `${IG_HEADER_H}px`, height: `${IG_BIO_H}px` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/ig-profile.png"
                    alt="Instagram profile bio"
                    loading="eager"
                    decoding="sync"
                    style={{
                      width: "402px",
                      height: `${FULL_IG_H}px`,
                      transform: `translate3d(0, -${IG_BIO_SRC_Y}px, 0)`,
                    }}
                    className="block max-w-none"
                  />
                </div>

                <div
                  ref={igTabsRef}
                  className="absolute right-0 left-0 z-20 overflow-hidden bg-[#0B0F14] will-change-transform"
                  style={{ top: `${IG_HEADER_H + IG_BIO_H}px`, height: `${IG_TAB_H}px` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/ig-profile.png"
                    alt="Instagram profile tabs"
                    loading="eager"
                    decoding="sync"
                    style={{
                      width: "402px",
                      height: `${FULL_IG_H}px`,
                      transform: `translate3d(0, -${IG_TAB_SRC_Y}px, 0)`,
                    }}
                    className="block max-w-none"
                  />
                </div>

                <div
                  className="absolute top-0 right-0 left-0 z-30 overflow-hidden bg-[#0B0F14]"
                  style={{ height: `${IG_HEADER_H}px` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/ig-profile.png"
                    alt="Instagram profile header"
                    loading="eager"
                    decoding="sync"
                    style={{ width: "402px", height: `${FULL_IG_H}px` }}
                    className="block max-w-none"
                  />
                </div>

                {/* === LAYER 4: 6th Post Full Screen (`/public/ig-post.png`) + Heart Pop === */}
                <div
                  ref={igPostRef}
                  className="absolute inset-0 z-40 overflow-hidden bg-[#0B0F14] will-change-transform"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/ig-post.png"
                    alt="Nayak's Sujay Instagram post — cloud bed"
                    loading="eager"
                    decoding="sync"
                    className="h-full w-full object-cover"
                  />
                  <div
                    ref={heartBurstRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[43%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#FFFFFF] will-change-transform"
                  >
                    <Heart className="h-24 w-24 fill-[#FFFFFF]" />
                  </div>
                  <div
                    ref={heartIconPopRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute will-change-transform"
                    style={{
                      left: `${POST_HEART.cx - 12}px`,
                      top: `${POST_HEART.cy - 12}px`,
                    }}
                  >
                    <Heart className="h-6 w-6 fill-[#FF3040] text-[#FF3040]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Official verbatim SVG frame inlined directly (never breaks, Dynamic Island & side buttons built in!) */}
          <IphoneFrameSvg className="pointer-events-none absolute inset-0 z-40 h-full w-full" />
        </div>

        {/* Instagram CTA Text Column:
            - Desktop: exact left 52% to 88% (width 36%), vertically centered with phone
            - Mobile: centered cleanly beneath phone */}
        <div
          ref={instaTextRef}
          className={`z-20 flex flex-col will-change-transform ${isMobile
            ? "absolute inset-x-6 bottom-7 items-center text-center"
            : "absolute top-1/2 left-[52%] right-[12%] -translate-y-1/2 items-start text-left"
            }`}
        >
          <div
            ref={(el) => {
              textMetaRefs.current[0] = el;
            }}
            className="mb-4 flex items-center gap-3 will-change-transform md:mb-5"
          >
            <SujayFlower size={22} color="#E3593C" />
            <span className="font-sans text-[11px] font-semibold tracking-[0.26em] text-[#E3593C] uppercase">
              {SITE_CONFIG.instagramHandle}
            </span>
          </div>

          <h2 className="font-serif text-[clamp(2rem,4.5vw,4.7rem)] font-light leading-[1.06] tracking-[-0.025em] text-[#0E0E0E]">
            {["Follow us", "for updates", "and discounts"].map((line, i) => (
              <span key={line} className="block overflow-hidden py-[0.1em] -my-[0.06em]">
                <span
                  ref={(el) => {
                    headingLineRefs.current[i] = el;
                  }}
                  className={`block will-change-transform ${i === 2 ? "italic text-[#E3593C]" : ""
                    }`}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>

          <p
            ref={(el) => {
              textMetaRefs.current[1] = el;
            }}
            className="mt-4 max-w-md font-sans text-xs leading-relaxed text-[#0E0E0E]/68 will-change-transform md:mt-6 md:text-[15px]"
          >
            New offers, room updates and Murdeshwar moments.
          </p>

          <div
            ref={(el) => {
              textMetaRefs.current[2] = el;
            }}
            className="mt-6 will-change-transform md:mt-8"
          >
            <MagneticButton
              variant="orange"
              size={isMobile ? "md" : "lg"}
              href="https://instagram.com/nayaks_sujay"
              cursorLabel="FOLLOW"
            >
              Follow on Instagram
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
