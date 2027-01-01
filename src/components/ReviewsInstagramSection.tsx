"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Heart, Star } from "lucide-react";
import { AttractionsAtlasView, AttractionsSection } from "./AttractionsSection";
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
    const safeTop = 78;
    const availH = vh - safeTop - 16;
    const fullScale = Math.min(0.62, (availH * 0.84) / 902);
    const halfScale = Math.min(0.76, (vw * 0.86) / 430);
    // Mobile Instagram layout: one-line heading on top (44px) -> phone in middle -> @nayaks_sujay + CTA below (124px)
    const igTopY = safeTop + 44; // ~122px from top
    const igBottomReserve = 136; // space for flower + @nayaks_sujay + 1-line subtitle + button + safe area
    const igBandH = Math.max(240, vh - igTopY - igBottomReserve);
    const igScale = Math.min(0.52, Math.max(0.32, igBandH / 902));
    const igCenterY = igTopY + igBandH / 2 - vh / 2;
    // Keep Stage 1 top edge safely below mobile heading + rating (`top: 82px`, ~56px tall -> clear at 148px)
    const halfMinY = 152 - (vh - 902 * halfScale) / 2;
    const halfY = Math.max(halfMinY, 158 - (vh - 902 * halfScale) / 2);
    // Keep vertical motion strictly monotonic (never dips down then back up on tall phones)
    const fullY = Math.min(halfY, (safeTop - 16) / 2);
    return {
      halfScale,
      halfY,
      fullScale,
      fullY,
      igScale,
      igX: 0,
      igY: Math.min(fullY, igCenterY),
    };
  }
  const safeTop = 84;
  const availH = vh - safeTop - 20;
  const fullScale = Math.min(0.84, (availH * 0.94) / 902);
  // Desktop Instagram step: subtly enlarged (93% of full-view size), centered at 28% vw
  const igScale = fullScale * 0.93;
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
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const attractionsWrapRef = useRef<HTMLDivElement>(null);
  const attractionsSplitRef = useRef<((progress: number) => void) | null>(null);
  const attractionsScrollRef = useRef<((pos: number, enterT: number) => void) | null>(null);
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

  // Recompute downstream ScrollTriggers ONLY when mobile/desktop track height actually flips (1240svh vs 1720svh)
  const prevIsMobileRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (prevIsMobileRef.current === null) {
      prevIsMobileRef.current = isMobile;
      return;
    }
    if (prevIsMobileRef.current === isMobile) return;
    prevIsMobileRef.current = isMobile;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [isMobile]);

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
      const track = trackRef.current;
      if (!track || prefersReducedMotion) return;

      const getDims = () => {
        const vw = window.innerWidth;
        const stageH = stageRef.current?.clientHeight || window.innerHeight;
        return computePhoneScale(vw, stageH);
      };
      const getEnterY = () => {
        const stageH = stageRef.current?.clientHeight || window.innerHeight;
        return (stageH + 902 * getDims().halfScale) / 2 + 40;
      };

      // Initial deterministic state: Attractions intact, phone parked cleanly below viewport
      attractionsSplitRef.current?.(0);
      if (!isMobile) {
        attractionsScrollRef.current?.(0, 0);
      }
      if (attractionsWrapRef.current) {
        attractionsWrapRef.current.style.visibility = "visible";
        attractionsWrapRef.current.style.opacity = "1";
      }
      if (phoneWrapperRef.current) {
        phoneWrapperRef.current.style.visibility = "hidden";
        phoneWrapperRef.current.style.pointerEvents = "none";
      }
      if (revSidesWrapRef.current) revSidesWrapRef.current.style.visibility = "hidden";
      if (instaTextRef.current) instaTextRef.current.style.visibility = "hidden";

      gsap.set(whiteBgRef.current, { opacity: 0 });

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
      if (textMetaRefs.current[2]) {
        gsap.set(textMetaRefs.current[2], { pointerEvents: "none" });
      }
      headingLineRefs.current.forEach((el) => {
        if (el) gsap.set(el, { yPercent: 105, opacity: 0 });
      });
      textMetaRefs.current.forEach((el) => {
        if (el) gsap.set(el, { y: 18, opacity: 0 });
      });

      // Reviews-step side columns start hidden while Attractions occupies the stage
      gsap.set(revSidesWrapRef.current, { opacity: 0 });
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

      const splitEase = gsap.parseEase("power2.inOut");
      const ratingEase = gsap.parseEase("power2.out");
      const enterEase = gsap.parseEase("power2.out");
      const phoneInOutEase = gsap.parseEase("power3.inOut");
      const attrCount = SITE_CONFIG.attractions.length;

      // On desktop, remap Beats 0..6 ([0.075..1.0]) into [0.36..1.0] so ALL 10 attraction cards
      // finish their scroll tour strictly BEFORE the split & phone rise begin.
      // On mobile, r(t) === t and rd(d) === d (unchanged swipeable carousel).
      const r = (t: number) => (isMobile ? t : 0.36 + ((t - 0.075) / 0.925) * 0.64);
      const rd = (d: number) => (isMobile ? d : (d / 0.925) * 0.64);

      let lastRatingText = "";
      let lastSplitSent = -1;

      const syncLayersFromProgress = (tp: number) => {
        // Desktop: 100% scroll-driven entrance + sequential tour through ALL 10 attraction cards
        // (skip redundant WebGL redraws once Attractions is hidden behind Reviews / Instagram)
        if (!isMobile && tp <= r(0.205)) {
          const rawEnter = Math.max(0, Math.min(1, tp / 0.052));
          const enterT = enterEase(rawEnter) * 1.5;
          const rawTour = Math.max(0, Math.min(1, (tp - 0.044) / 0.292));
          const tourPos = rawTour * Math.max(0, attrCount - 1);
          attractionsScrollRef.current?.(tourPos, enterT);
        }

        // Pure progress-derived split (immune to ScrollTrigger.refresh / invalidateOnRefresh!)
        const splitStart = isMobile ? 0.068 : r(0.075);
        const splitDur = isMobile ? 0.09 : rd(0.115);
        const rawSplit = Math.max(0, Math.min(1, (tp - splitStart) / splitDur));
        const easedSplit = rawSplit <= 0 ? 0 : rawSplit >= 1 ? 1 : splitEase(rawSplit);
        if (Math.abs(easedSplit - lastSplitSent) > 0.0005 || easedSplit === 0 || easedSplit === 1) {
          lastSplitSent = easedSplit;
          attractionsSplitRef.current?.(easedSplit);
        }

        // Strict deterministic visibility & hit-target isolation so previous page never peeks behind the iPhone on mobile
        if (attractionsWrapRef.current) {
          if (isMobile) {
            const mobFade = Math.max(0, Math.min(1, (tp - 0.068) / 0.062));
            const mobAlpha = 1 - splitEase(mobFade);
            attractionsWrapRef.current.style.opacity = mobAlpha.toFixed(3);
            attractionsWrapRef.current.style.visibility = mobAlpha <= 0.005 ? "hidden" : "visible";
            attractionsWrapRef.current.style.pointerEvents = mobFade > 0.02 ? "none" : "auto";
          } else {
            attractionsWrapRef.current.style.opacity = "1";
            attractionsWrapRef.current.style.visibility = tp > r(0.2) ? "hidden" : "visible";
            attractionsWrapRef.current.style.pointerEvents = tp > r(0.08) ? "none" : "auto";
          }
        }
        if (phoneWrapperRef.current) {
          const phoneVisible = tp >= r(0.088);
          phoneWrapperRef.current.style.visibility = phoneVisible ? "visible" : "hidden";
          phoneWrapperRef.current.style.pointerEvents = phoneVisible ? "auto" : "none";

          // Pure progress-derived phone position & scale (immune to invalidateOnRefresh / URL-bar jumps!)
          const d = getDims();
          const enterY = getEnterY();
          let px = 0;
          let py = enterY;
          let ps = d.halfScale;

          const pEnterStart = r(0.11);
          const pEnterEnd = r(0.21);
          const pZoomStart = r(0.54);
          const pZoomEnd = r(0.6);
          const pIgStart = r(0.708);
          const pIgEnd = r(0.776);

          if (tp < pEnterStart) {
            px = 0;
            py = enterY;
            ps = d.halfScale;
          } else if (tp < pEnterEnd) {
            const t = enterEase((tp - pEnterStart) / (pEnterEnd - pEnterStart));
            px = 0;
            py = enterY + (d.halfY - enterY) * t;
            ps = d.halfScale;
          } else if (tp < pZoomStart) {
            px = 0;
            py = d.halfY;
            ps = d.halfScale;
          } else if (tp < pZoomEnd) {
            const t = phoneInOutEase((tp - pZoomStart) / (pZoomEnd - pZoomStart));
            px = 0;
            py = d.halfY + (d.fullY - d.halfY) * t;
            ps = d.halfScale + (d.fullScale - d.halfScale) * t;
          } else if (tp < pIgStart) {
            px = 0;
            py = d.fullY;
            ps = d.fullScale;
          } else if (tp < pIgEnd) {
            const t = phoneInOutEase((tp - pIgStart) / (pIgEnd - pIgStart));
            px = d.igX * t;
            py = d.fullY + (d.igY - d.fullY) * t;
            ps = d.fullScale + (d.igScale - d.fullScale) * t;
          } else {
            px = d.igX;
            py = d.igY;
            ps = d.igScale;
          }

          phoneWrapperRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) scale(${ps.toFixed(5)})`;
        }
        if (revSidesWrapRef.current) {
          const sidesStart = isMobile ? 0.165 : r(0.185);
          const sidesEnd = isMobile ? 0.535 : r(0.555);
          const sidesVisible = tp >= sidesStart && tp <= sidesEnd;
          revSidesWrapRef.current.style.visibility = sidesVisible ? "visible" : "hidden";
          if (isMobile) {
            // Deterministic mobile fade-in & clean exit before white background rises (zero flicker / glitch!)
            const mIn = splitEase(Math.max(0, Math.min(1, (tp - 0.175) / 0.048)));
            const mOut = splitEase(Math.max(0, Math.min(1, (tp - 0.485) / 0.048)));
            const mAlpha = mIn * (1 - mOut);
            revSidesWrapRef.current.style.opacity = mAlpha.toFixed(3);
            if (revMobileHeadRef.current) {
              const liftY = (1 - mIn) * 10 - mOut * 10;
              revMobileHeadRef.current.style.opacity = "1";
              revMobileHeadRef.current.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0)`;
            }
          }
        }
        if (instaTextRef.current) {
          instaTextRef.current.style.visibility = tp >= r(0.725) ? "visible" : "hidden";
        }

        // Flip track & stage backdrop strictly AFTER whiteBgRef has finished reaching opacity: 1 (zero flash!)
        const isWhiteStage = tp >= r(0.605);
        if (trackRef.current) {
          trackRef.current.style.backgroundColor = isWhiteStage ? "#FFFFFF" : "#0E0E0E";
        }
        if (stageRef.current) {
          stageRef.current.style.backgroundColor = isWhiteStage ? "#FFFFFF" : "#0E0E0E";
        }

        // Pure progress-derived 4.8 rating counter (never stuck after fast flick or refresh!)
        if (revRatingNumRef.current) {
          const rt = Math.max(0, Math.min(1, (tp - r(0.23)) / rd(0.12)));
          const text = (ratingEase(rt) * 4.8).toFixed(1);
          if (text !== lastRatingText) {
            lastRatingText = text;
            revRatingNumRef.current.textContent = text;
          }
        }
      };

      // Unified sticky track:
      // Desktop: 1720svh (0.00..0.36 ALL 10 attractions scroll tour -> 0.36..1.00 split, phone, reviews, IG)
      // Mobile:  1240svh (0.00..0.075 swipeable attractions -> 0.075..1.00 split, phone, reviews, IG)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.55,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            syncLayersFromProgress(self.progress);
          },
        },
        onUpdate: () => {
          syncLayersFromProgress(tl.progress());
        },
      });

      // Ensure timeline duration spans exactly 0..1 even with no tween ending past 1
      tl.to({}, { duration: 1 }, 0);

      // =========================================================
      // PHASE 0 -> 1: Carousel split & phone rise driven deterministically from syncLayersFromProgress()
      // =========================================================
      if (!isMobile) {
        tl.fromTo(
          revSidesWrapRef.current,
          { opacity: 0 },
          { opacity: 1, duration: rd(0.025), ease: "power2.out", immediateRender: true },
          r(0.195)
        );
      }

      // =========================================================
      // BEAT 1: Scroll REAL reviews-strip.png from pixel 0 to very last review
      // =========================================================
      tl.fromTo(
        reviewsScrollRef.current,
        { y: 0 },
        {
          y: -REV_SCROLL_MAX,
          ease: "none",
          duration: rd(0.31),
          immediateRender: true,
        },
        r(0.21)
      );

      // Restrained side editorial reveals during Beat 1 (smooth, calm, slow ease-out)
      revLeftLinesRef.current.forEach((el, i) => {
        if (!el) return;
        tl.fromTo(
          el,
          { xPercent: -18, opacity: 0 },
          { xPercent: 0, opacity: 1, duration: rd(0.05), ease: "power2.out", immediateRender: true },
          r(0.215 + i * 0.016)
        );
      });
      if (!isMobile) {
        if (revRightHeadingRef.current) {
          tl.fromTo(
            revRightHeadingRef.current,
            { xPercent: 18, opacity: 0 },
            { xPercent: 0, opacity: 1, duration: rd(0.055), ease: "power2.out", immediateRender: true },
            r(0.22)
          );
        }
      }

      revStarRefs.current.forEach((el, i) => {
        if (!el) return;
        tl.fromTo(
          el,
          { opacity: 0.2, scale: 0.85 },
          { opacity: 1, scale: 1, duration: rd(0.028), ease: "power2.out", immediateRender: true },
          r(0.24 + i * 0.02)
        );
      });

      // Right phrases lighting up one by one as reviews scroll
      revWordRefs.current.forEach((el, i) => {
        if (!el) return;
        tl.fromTo(
          el,
          { opacity: 0.16 },
          { opacity: 1, duration: rd(0.04), ease: "power1.out", immediateRender: true },
          r(0.265 + i * 0.052)
        );
      });

      // Gentle differential vertical drift
      tl.fromTo(
        revLeftRef.current,
        { y: 20 },
        { y: -22, ease: "none", duration: rd(0.285), immediateRender: true },
        r(0.215)
      );
      tl.fromTo(
        revRightRef.current,
        { y: -14 },
        { y: 20, ease: "none", duration: rd(0.285), immediateRender: true },
        r(0.215)
      );

      // Clean outward exit BEFORE the phone moves left (desktop; mobile exits deterministically in syncLayersFromProgress)
      if (!isMobile) {
        tl.to(revLeftRef.current, { x: -48, opacity: 0, duration: rd(0.04), ease: "power2.in" }, r(0.5));
        tl.to(revRightRef.current, { x: 48, opacity: 0, duration: rd(0.04), ease: "power2.in" }, r(0.5));
        tl.to(revSidesWrapRef.current, { opacity: 0, duration: rd(0.035), ease: "power2.in" }, r(0.508));
      }

      // Pause briefly on the last review before closing!

      // =========================================================
      // BEAT 2: Zoom out to full phone (centered), bg turns white
      // =========================================================
      tl.fromTo(
        whiteBgRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          duration: rd(0.06),
          ease: "power2.inOut",
          immediateRender: true,
          onStart: () => {
            if (reviewsDragRef.current) {
              dragOffsetRef.current = 0;
              reviewsDragRef.current.style.transform = "translate3d(0, 0, 0)";
            }
          },
        },
        r(0.54)
      );

      // =========================================================
      // BEAT 3: CLOSE REVIEWS into Safari dock icon
      // =========================================================
      tl.to(
        reviewsHomeBarRef.current,
        { y: -14, scaleX: 1.18, duration: rd(0.02), ease: "power2.out" },
        r(0.6)
      );
      tl.to(homeScreenRef.current, { scale: 1, duration: rd(0.072), ease: "power3.out" }, r(0.604));
      tl.to(
        reviewsScreenRef.current,
        {
          scale: 0.155,
          x: SAFARI_ICON.cx - 201,
          y: SAFARI_ICON.cy - 437,
          borderRadius: "105px",
          duration: rd(0.06),
          ease: "power3.inOut",
        },
        r(0.604)
      );
      tl.to(
        reviewsScreenRef.current,
        { opacity: 0, scale: 0.11, duration: rd(0.02), ease: "power2.in" },
        r(0.66)
      );

      // Short pause on real Home Screen

      // =========================================================
      // BEAT 4: OPEN INSTAGRAM + Phone scales to 93% & glides to 28% left
      // =========================================================
      tl.to(
        instaPressRef.current,
        { opacity: 0.38, scale: 0.9, duration: rd(0.016), ease: "power2.out" },
        r(0.7)
      );
      tl.to(
        instaPressRef.current,
        { opacity: 0, scale: 1, duration: rd(0.012), ease: "power2.out" },
        r(0.716)
      );
      tl.to(igAppRef.current, { opacity: 1, duration: rd(0.008), ease: "none" }, r(0.712));
      tl.to(
        igAppRef.current,
        { scale: 1, borderRadius: "0px", duration: rd(0.06), ease: "power3.out" },
        r(0.712)
      );

      // Text column fades in & heading lines reveal ONE BY ONE as phone settles
      tl.to(instaTextRef.current, { opacity: 1, duration: rd(0.024), ease: "none" }, r(0.74));
      if (textMetaRefs.current[0]) {
        tl.to(textMetaRefs.current[0], { y: 0, opacity: 1, duration: rd(0.032), ease: "power3.out" }, r(0.74));
      }
      headingLineRefs.current.forEach((line, i) => {
        if (!line) return;
        tl.to(
          line,
          { yPercent: 0, opacity: 1, duration: rd(0.036), ease: "power3.out" },
          r(0.752 + i * 0.018)
        );
      });
      if (textMetaRefs.current[1]) {
        tl.to(textMetaRefs.current[1], { y: 0, opacity: 1, duration: rd(0.032), ease: "power3.out" }, r(0.796));
      }
      if (textMetaRefs.current[2]) {
        tl.to(
          textMetaRefs.current[2],
          { y: 0, opacity: 1, pointerEvents: "auto", duration: rd(0.032), ease: "power3.out" },
          r(0.808)
        );
      }

      // =========================================================
      // BEAT 5: Scroll Instagram Profile -> sticky tab bar lock
      // =========================================================
      tl.to(igBioRef.current, { y: -IG_BIO_H, duration: rd(0.075), ease: "power1.inOut" }, r(0.795));
      tl.to(igTabsRef.current, { y: -IG_BIO_H, duration: rd(0.075), ease: "power1.inOut" }, r(0.795));
      tl.to(igGridRef.current, { y: -IG_BIO_H, duration: rd(0.075), ease: "power1.inOut" }, r(0.795));
      tl.to(
        igGridRef.current,
        { y: -(IG_BIO_H + GRID_EXTRA_SCROLL), duration: rd(0.02), ease: "power2.out" },
        r(0.87)
      );

      // Pause briefly on clearly visible 2+ rows of posts

      // =========================================================
      // BEAT 6: Tap 6th post (cloud bed) -> expand -> heart pop
      // =========================================================
      tl.to(
        postTapRef.current,
        { opacity: 0.65, scale: 1.05, duration: rd(0.015), ease: "power2.out" },
        r(0.91)
      );
      tl.to(
        postTapRef.current,
        { opacity: 0, scale: 1.4, duration: rd(0.015), ease: "power2.out" },
        r(0.925)
      );
      tl.to(igPostRef.current, { opacity: 1, duration: rd(0.008), ease: "none" }, r(0.922));
      tl.to(
        igPostRef.current,
        { scale: 1, borderRadius: "0px", duration: rd(0.042), ease: "power3.out" },
        r(0.922)
      );
      tl.to(
        heartBurstRef.current,
        { opacity: 0.92, scale: 1.15, duration: rd(0.016), ease: "back.out(2.2)" },
        r(0.964)
      );
      tl.to(
        heartBurstRef.current,
        { opacity: 0, scale: 1.4, duration: rd(0.02), ease: "power2.out" },
        r(0.98)
      );
      tl.to(
        heartIconPopRef.current,
        { opacity: 1, scale: 1.42, duration: rd(0.016), ease: "back.out(2.6)" },
        r(0.964)
      );
      tl.to(
        heartIconPopRef.current,
        { scale: 1, opacity: 0, duration: rd(0.02), ease: "power2.out" },
        r(0.98)
      );

      // Sync initial frame from ScrollTrigger's real position (avoids tp=0 flash on resize/HMR)
      syncLayersFromProgress(tl.scrollTrigger ? tl.scrollTrigger.progress : tl.progress());

      const trackEl = trackRef.current;
      const stageEl = stageRef.current;
      const attractionsEl = attractionsWrapRef.current;
      const phoneEl = phoneWrapperRef.current;
      const revSidesEl = revSidesWrapRef.current;
      const revMobHeadEl = revMobileHeadRef.current;
      const instaEl = instaTextRef.current;

      return () => {
        if (trackEl) trackEl.style.backgroundColor = "";
        if (stageEl) stageEl.style.backgroundColor = "";
        if (attractionsEl) {
          attractionsEl.style.opacity = "";
          attractionsEl.style.visibility = "";
          attractionsEl.style.pointerEvents = "";
        }
        if (phoneEl) {
          phoneEl.style.transform = "";
          phoneEl.style.visibility = "";
          phoneEl.style.pointerEvents = "";
        }
        if (revSidesEl) {
          revSidesEl.style.opacity = "";
          revSidesEl.style.visibility = "";
        }
        if (revMobHeadEl) {
          revMobHeadEl.style.opacity = "";
          revMobHeadEl.style.transform = "";
        }
        if (instaEl) {
          instaEl.style.visibility = "";
        }
      };
    },
    { scope: trackRef, dependencies: [prefersReducedMotion, isMobile] }
  );

  if (prefersReducedMotion) {
    return (
      <>
        <AttractionsSection />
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
      </>
    );
  }

  return (
    <div
      ref={trackRef}
      className={`relative w-full bg-[#0E0E0E] ${
        isMobile ? "h-[1240svh]" : "h-[1720svh]"
      }`}
    >
      {/* Anchor ranges for navbar active highlights & scrollTo("#attractions" / "#reviews") */}
      <div
        id="attractions"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0"
        style={{ height: isMobile ? "239svh" : "620svh" }}
      />
      <div
        id="reviews"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{ top: isMobile ? "239svh" : "620svh" }}
      />

      <section
        ref={stageRef}
        className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#0E0E0E]"
        aria-label="Nearby Attractions, Google Reviews, and Instagram Showcase"
      >
        {/* Opacity-only white background fade */}
        <div
          ref={whiteBgRef}
          data-reviews-white="true"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#FFFFFF] will-change-[opacity]"
        />

        {/* Layer 1: Live WebGL Attractions Carousel (scroll-driven on desktop, swipeable on mobile) */}
        <div ref={attractionsWrapRef} className="absolute inset-0 z-10">
          <AttractionsAtlasView
            splitRef={attractionsSplitRef}
            scrollMode={!isMobile}
            scrollControlRef={attractionsScrollRef}
            background="transparent"
          />
        </div>

        {/* Layer 2: Google Reviews iPhone + Side Columns + Instagram CTA */}
        <div className="pointer-events-none relative z-20 flex h-full w-full items-center justify-center">
        {/* === RESTRAINED REVIEWS-STEP SIDE COLUMNS (exit outward before Beat 2) === */}
        <div
          ref={revSidesWrapRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden will-change-[opacity]"
        >
          {/* DESKTOP LEFT: Loved by our guests / Never fails to delight. / 4.8 + stars */}
          <div
            ref={revLeftRef}
            className="absolute top-1/2 left-[4%] hidden max-w-[290px] -translate-y-1/2 flex-col items-start text-left will-change-transform lg:flex xl:left-[6%] xl:max-w-[330px]"
          >
            <span className="block overflow-hidden py-[0.12em] -my-[0.12em]">
              <span
                ref={(el) => { revLeftLinesRef.current[0] = el; }}
                className="block font-sans text-[10px] font-medium tracking-[0.26em] text-[#E3593C] uppercase will-change-transform"
              >
                Loved by our guests
              </span>
            </span>

            <h3 className="mt-4 font-serif text-[clamp(2.4rem,3.6vw,3.9rem)] font-light leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
              <span className="block overflow-hidden pt-[0.06em] pb-[0.16em] -mt-[0.06em] -mb-[0.12em]">
                <span
                  ref={(el) => { revLeftLinesRef.current[1] = el; }}
                  className="block will-change-transform"
                >
                  Never fails
                </span>
              </span>
              <span className="block overflow-hidden pt-[0.06em] pb-[0.24em] -mt-[0.06em] -mb-[0.18em]">
                <span
                  ref={(el) => { revLeftLinesRef.current[2] = el; }}
                  className="block italic text-[#E3593C] will-change-transform"
                >
                  to delight.
                </span>
              </span>
            </h3>

            <div className="mt-8">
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
            <h3 className="overflow-hidden pt-[0.08em] pb-[0.2em] -mt-[0.08em] -mb-[0.14em] font-serif text-[clamp(1.75rem,2.4vw,2.6rem)] font-light leading-[1.18] tracking-[-0.015em] text-[#FFFFFF]">
              <span
                ref={revRightHeadingRef}
                className="block will-change-transform"
              >
                Luxury stay in the heart of{" "}
                <span className="italic text-[#E3593C]">Murdeshwar</span>
              </span>
            </h3>

            <div className="mt-8 flex flex-col gap-3 font-sans text-sm tracking-[0.04em] text-[#FFFFFF]">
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
            className="absolute inset-x-5 top-[82px] flex flex-col items-center text-center lg:hidden"
          >
            <p className="font-serif text-[25px] font-light leading-tight text-[#FFFFFF]">
              Never fails <span className="italic text-[#E3593C]">to delight.</span>
            </p>
            <div className="mt-1 flex items-center gap-2 font-sans text-[11px] text-[#FFFFFF]/70">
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
          className="pointer-events-auto relative z-20 w-[430px] shrink-0 select-none will-change-transform"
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
            - Mobile: one-line heading ON TOP -> phone in MIDDLE -> @nayaks_sujay + subtitle + button BELOW */}
        <div
          ref={instaTextRef}
          className={`z-20 flex flex-col will-change-transform ${
            isMobile
              ? "pointer-events-none absolute inset-0 items-center justify-between px-4 pt-[78px] pb-[max(16px,env(safe-area-inset-bottom))] text-center"
              : "absolute top-1/2 left-[52%] right-[12%] -translate-y-1/2 items-start text-left"
          }`}
        >
          {isMobile ? (
            <>
              {/* Mobile Top: single-line heading above the phone */}
              <h2 className="whitespace-nowrap font-serif text-[clamp(1.16rem,5.1vw,1.65rem)] font-light leading-tight tracking-[-0.02em] text-[#0E0E0E]">
                <span className="inline-block overflow-hidden align-bottom py-[0.06em]">
                  <span
                    ref={(el) => {
                      headingLineRefs.current[0] = el;
                    }}
                    className="inline-block will-change-transform"
                  >
                    Follow us for updates{" "}
                    <span className="italic text-[#E3593C]">and discounts</span>
                  </span>
                </span>
              </h2>

              {/* Mobile Bottom: @nayaks_sujay + short line + Follow button cleanly below phone */}
              <div className="flex flex-col items-center">
                <div
                  ref={(el) => {
                    textMetaRefs.current[0] = el;
                  }}
                  className="mb-1.5 flex items-center gap-2 will-change-transform"
                >
                  <SujayFlower size={17} color="#E3593C" />
                  <span className="font-sans text-[10.5px] font-semibold tracking-[0.24em] text-[#E3593C] uppercase">
                    {SITE_CONFIG.instagramHandle}
                  </span>
                </div>

                <p
                  ref={(el) => {
                    textMetaRefs.current[1] = el;
                  }}
                  className="max-w-xs font-sans text-[11px] leading-snug text-[#0E0E0E]/68 will-change-transform"
                >
                  New offers, room updates and Murdeshwar moments.
                </p>

                <div
                  ref={(el) => {
                    textMetaRefs.current[2] = el;
                  }}
                  className="mt-3 will-change-transform"
                >
                  <MagneticButton
                    variant="orange"
                    size="sm"
                    href="https://instagram.com/nayaks_sujay"
                    cursorLabel="FOLLOW"
                  >
                    Follow on Instagram
                  </MagneticButton>
                </div>
              </div>
            </>
          ) : (
            <>
              <div
                ref={(el) => {
                  textMetaRefs.current[0] = el;
                }}
                className="mb-5 flex items-center gap-3 will-change-transform"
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
                      className={`block will-change-transform ${
                        i === 2 ? "italic text-[#E3593C]" : ""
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
                className="mt-6 max-w-md font-sans text-[15px] leading-relaxed text-[#0E0E0E]/68 will-change-transform"
              >
                New offers, room updates and Murdeshwar moments.
              </p>

              <div
                ref={(el) => {
                  textMetaRefs.current[2] = el;
                }}
                className="mt-8 will-change-transform"
              >
                <MagneticButton
                  variant="orange"
                  size="lg"
                  href="https://instagram.com/nayaks_sujay"
                  cursorLabel="FOLLOW"
                >
                  Follow on Instagram
                </MagneticButton>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
    </div>
  );
}
