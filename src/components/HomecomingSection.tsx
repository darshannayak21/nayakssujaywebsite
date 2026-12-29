"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HomecomingWordmark } from "./HomecomingWordmark";
import { SujayFlower } from "./SujayFlower";
import {
  CORNER_FLOWER_NATIVE,
  getCornerFlowerRest,
} from "./RotatingScrollBadge";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HomecomingSectionProps {
  onOpenDetailsPrompt?: () => void;
}

function fillCornerFlowerColor(svg: SVGSVGElement | null, color: string) {
  if (!svg) return;
  for (let i = 1; i <= 8; i++) {
    const p = svg.querySelector<SVGPathElement>(`#petal-${i}`);
    const d = svg.querySelector<SVGCircleElement>(`#dot-${i}`);
    if (p) p.style.fill = color;
    if (d) d.style.fill = color;
  }
  const c = svg.querySelector<SVGCircleElement>("#center");
  if (c) c.style.fill = color;
}

function getReviewsFlowerColor(): string {
  const whiteLayer = document.querySelector<HTMLElement>("[data-reviews-white]");
  const whiteOpacity = whiteLayer ? parseFloat(getComputedStyle(whiteLayer).opacity) : 1;
  return whiteOpacity > 0.5 ? "#E3593C" : "#FFFFFF";
}

/**
 * "THE HOMECOMING" — Auto-rising fixed full-screen #E3593C curtain after Reviews.
 * - ZERO conflicting inline CSS transform / Tailwind translate classes: GSAP exclusively owns yPercent.
 * - Short 10svh sentinel keeps Reviews uncropped until the curtain glides cleanly over 100% of the screen.
 * - Reuses the native 440px vector SVG from RotatingScrollBadge (zero blur, zero duplicate flowers).
 * - Scrolling back up unwinds calmly (timeScale 1.85) back to the corner badge and restores the navbar.
 */
export function HomecomingSection({ onOpenDetailsPrompt }: HomecomingSectionProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLElement>(null);

  const deskSlotRef = useRef<HTMLDivElement>(null);
  const deskDividerRef = useRef<HTMLDivElement>(null);
  const deskWordmarkWrapRef = useRef<HTMLDivElement>(null);
  const deskTaglineRef = useRef<SVGGElement>(null);
  const deskNayaksRef = useRef<SVGGElement>(null);
  const deskSheenRef = useRef<HTMLDivElement>(null);

  const mobSlotRef = useRef<HTMLDivElement>(null);
  const mobDividerRef = useRef<HTMLDivElement>(null);
  const mobWordmarkWrapRef = useRef<HTMLDivElement>(null);
  const mobTaglineRef = useRef<SVGGElement>(null);
  const mobNayaksRef = useRef<SVGGElement>(null);
  const mobSheenRef = useRef<HTMLDivElement>(null);

  const footerMetaRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion, subscribeScroll } = useSmoothScroll();
  const reverseFnRef = useRef<(() => void) | null>(null);
  const isActiveRef = useRef(false);

  useEffect(() => {
    return () => {
      delete document.body.dataset.homecoming;
    };
  }, []);

  // Fail-safe: guarantee the orange curtain NEVER stays stuck if scroll jumps or refreshes above sentinel
  useEffect(() => {
    return subscribeScroll((y) => {
      if (!isActiveRef.current) return;
      const sentinel = sentinelRef.current;
      if (!sentinel) return;
      const top = sentinel.getBoundingClientRect().top;
      if (y < window.innerHeight || top > window.innerHeight * 1.02) {
        reverseFnRef.current?.();
      }
    });
  }, [subscribeScroll]);

  useGSAP(
    () => {
      const sentinel = sentinelRef.current;
      const curtain = curtainRef.current;
      if (!sentinel || !curtain) return;

      if (prefersReducedMotion) {
        gsap.set(curtain, { yPercent: 100, autoAlpha: 0, pointerEvents: "none" });
        const st = ScrollTrigger.create({
          trigger: sentinel,
          start: "top 95%",
          end: "bottom bottom",
          onEnter: () => {
            if (window.scrollY < window.innerHeight * 1.5) return;
            document.body.dataset.homecoming = "true";
            gsap.to(curtain, {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.5,
              ease: "power2.out",
              pointerEvents: "none",
            });
            const btn = document.querySelector<HTMLElement>("[data-corner-flower]");
            if (btn) btn.style.opacity = "0";
          },
          onLeaveBack: () => {
            delete document.body.dataset.homecoming;
            gsap.to(curtain, {
              yPercent: 100,
              duration: 0.45,
              ease: "power2.inOut",
              onComplete: () => {
                gsap.set(curtain, { autoAlpha: 0 });
              },
            });
            const btn = document.querySelector<HTMLElement>("[data-corner-flower]");
            if (btn) btn.style.opacity = "1";
          },
        });
        return () => st.kill();
      }

      const mm = gsap.matchMedia();

      const buildTimeline = (isDesktop: boolean) => {
        const slotEl = isDesktop ? deskSlotRef.current : mobSlotRef.current;
        const dividerEl = isDesktop ? deskDividerRef.current : mobDividerRef.current;
        const wordmarkWrapEl = isDesktop ? deskWordmarkWrapRef.current : mobWordmarkWrapRef.current;
        const taglineEl = isDesktop ? deskTaglineRef.current : mobTaglineRef.current;
        const nayaksEl = isDesktop ? deskNayaksRef.current : mobNayaksRef.current;
        const letters = wordmarkWrapEl
          ? Array.from(wordmarkWrapEl.querySelectorAll<SVGPathElement>("[data-sujay-letter]"))
          : [];
        const sheenEl = isDesktop ? deskSheenRef.current : mobSheenRef.current;

        const cornerBtn = document.querySelector<HTMLButtonElement>("[data-corner-flower]");
        const cornerRotor = document.querySelector<HTMLElement>("[data-corner-flower-rotor]");
        const cornerSvg = cornerBtn?.querySelector("svg") ?? null;

        // Measure slot center strictly relative to the fixed curtain box (invariant to yPercent)
        const measureLockedTarget = () => {
          if (!slotEl || !curtain) return getCornerFlowerRest();
          const curRect = curtain.getBoundingClientRect();
          const sr = slotEl.getBoundingClientRect();
          const targetCenterX = sr.left - curRect.left + sr.width / 2;
          const targetCenterY = sr.top - curRect.top + sr.height / 2;
          return {
            x: targetCenterX - CORNER_FLOWER_NATIVE / 2,
            y: targetCenterY - CORNER_FLOWER_NATIVE / 2,
            scale: sr.width / CORNER_FLOWER_NATIVE,
          };
        };

        // Never mix clearProps:"transform" with yPercent (clearProps runs after & wipes yPercent!).
        gsap.set(curtain, {
          yPercent: 100,
          autoAlpha: 0,
          pointerEvents: "none",
        });

        if (dividerEl) {
          gsap.set(dividerEl, isDesktop ? { scaleY: 0 } : { scaleX: 0 });
          gsap.set(dividerEl, { transformOrigin: "center center" });
        }
        if (taglineEl) {
          gsap.set(
            taglineEl,
            isDesktop
              ? { opacity: 0, x: -1260, y: -242, scale: 1.08, svgOrigin: "627 547" }
              : { opacity: 0, x: 0, y: -560, scale: 1.06, svgOrigin: "627 547" }
          );
        }
        if (letters.length) {
          gsap.set(letters, { y: 340, opacity: 1 });
        }
        if (nayaksEl) {
          gsap.set(nayaksEl, { y: -58, opacity: 0 });
        }
        if (sheenEl) {
          gsap.set(sheenEl, { xPercent: -125, opacity: 0 });
        }
        if (footerMetaRef.current) {
          gsap.set(footerMetaRef.current, { y: 14, opacity: 0 });
        }

        let activeTl: gsap.core.Timeline | null = null;
        let closeTl: gsap.core.Timeline | null = null;
        let isActive = false;

        const onResizeWhileParked = () => {
          if (!isActive || !cornerBtn || !activeTl || activeTl.progress() < 0.3) return;
          const target = measureLockedTarget();
          gsap.set(cornerBtn, { x: target.x, y: target.y, scale: target.scale });
        };
        window.addEventListener("resize", onResizeWhileParked);
        window.visualViewport?.addEventListener("resize", onResizeWhileParked);

        const playSequence = () => {
          // Guard against premature firing before pin spacers finish measuring on mount
          if (window.scrollY < window.innerHeight * 1.5) return;
          isActive = true;
          isActiveRef.current = true;
          closeTl?.kill();
          closeTl = null;
          document.body.dataset.homecoming = "true";
          // Keep curtain pointer-events-none so wheel/touch scrolling always flows through freely
          curtain.style.pointerEvents = "none";
          fillCornerFlowerColor(cornerSvg, "#FFFFFF");

          if (activeTl) {
            activeTl.kill();
            activeTl = null;
          }

          const rest = getCornerFlowerRest();
          const startAngle = Number(cornerRotor?.dataset.angle || "0");
          const endAngle = Math.round(startAngle / 360) * 360 + 360;

          if (cornerBtn) {
            gsap.set(cornerBtn, { x: rest.x, y: rest.y, scale: rest.scale });
          }

          const tl = gsap.timeline({
            defaults: { overwrite: "auto" },
            onReverseComplete: () => {
              curtain.style.pointerEvents = "none";
              const r = getCornerFlowerRest();
              if (cornerBtn) {
                gsap.set(cornerBtn, { x: r.x, y: r.y, scale: r.scale });
              }
              if (cornerRotor) {
                const restAngle = Number(cornerRotor.dataset.angle || "0");
                gsap.set(cornerRotor, { rotate: restAngle });
              }
              delete document.body.dataset.homecoming;
            },
          });

          // 0. (0.00 -> 0.92s): Full-screen #E3593C curtain rises smoothly to cover 100% of screen
          tl.fromTo(
            curtain,
            { yPercent: 100, autoAlpha: 1 },
            { yPercent: 0, autoAlpha: 1, duration: 0.92, ease: "power3.inOut" },
            0
          );

          // 1. (0.20 -> 1.70s): Exact same 440px vector flower glides in ONE unified curve into logo slot & spins 360° upright
          if (cornerBtn) {
            tl.to(
              cornerBtn,
              {
                x: () => measureLockedTarget().x,
                y: () => measureLockedTarget().y,
                scale: () => measureLockedTarget().scale,
                duration: 1.5,
                ease: "power3.inOut",
                onComplete: () => {
                  if (!isActive) return;
                  const finalT = measureLockedTarget();
                  gsap.set(cornerBtn, { x: finalT.x, y: finalT.y, scale: finalT.scale });
                },
              },
              0.2
            );
          }
          if (cornerRotor) {
            tl.fromTo(
              cornerRotor,
              { rotate: startAngle },
              { rotate: endAngle, duration: 1.52, ease: "power3.out" },
              0.2
            );
          }

          // 2. (1.48 -> 2.12s): Thin divider draws outward from center
          if (dividerEl) {
            tl.to(
              dividerEl,
              isDesktop
                ? { scaleY: 1, duration: 0.64, ease: "power3.out" }
                : { scaleX: 1, duration: 0.64, ease: "power3.out" },
              1.48
            );
          }

          // 3. (1.96 -> 2.78s, holds through ~3.2s): Tagline slides out large & centered
          if (taglineEl) {
            tl.to(
              taglineEl,
              isDesktop
                ? { opacity: 1, x: 0, duration: 0.82, ease: "power3.out" }
                : { opacity: 1, y: -220, duration: 0.78, ease: "power3.out" },
              1.96
            );

            // 4. (3.22 -> 4.02s): Tagline shrinks & glides smoothly down to exact final position
            tl.to(
              taglineEl,
              { x: 0, y: 0, scale: 1, duration: 0.8, ease: "power3.inOut" },
              3.22
            );
          }

          // 5. (3.72 -> 4.96s): SUJAY rises letter by letter, then NAYAK'S drops in above
          if (letters.length) {
            tl.to(
              letters,
              {
                y: 0,
                duration: 0.72,
                stagger: 0.085,
                ease: "power3.out",
              },
              3.72
            );
          }
          if (nayaksEl) {
            tl.to(
              nayaksEl,
              { y: 0, opacity: 1, duration: 0.62, ease: "power3.out" },
              4.34
            );
          }

          // 6. (4.88 -> 5.75s): Single soft diagonal sheen + address / phone / Book Now fade in small
          if (sheenEl) {
            tl.to(sheenEl, { opacity: 0.45, duration: 0.16, ease: "none" }, 4.88);
            tl.to(sheenEl, { xPercent: 125, duration: 0.86, ease: "power2.inOut" }, 4.88);
            tl.to(sheenEl, { opacity: 0, duration: 0.2, ease: "none" }, 5.58);
          }
          if (footerMetaRef.current) {
            tl.to(
              footerMetaRef.current,
              { y: 0, opacity: 1, duration: 0.62, ease: "power2.out" },
              5.02
            );
          }

          activeTl = tl;
        };

        const reverseSequence = () => {
          isActive = false;
          isActiveRef.current = false;
          activeTl?.pause();
          closeTl?.kill();

          const r = getCornerFlowerRest();
          const restAngle = Number(cornerRotor?.dataset.angle || "0");
          const reviewsColor = getReviewsFlowerColor();

          // Switch flower to match Reviews background immediately so it's 100% visible returning to corner!
          fillCornerFlowerColor(cornerSvg, reviewsColor);

          const tl = gsap.timeline({
            defaults: { overwrite: "auto" },
            onComplete: () => {
              curtain.style.pointerEvents = "none";
              delete document.body.dataset.homecoming;
              // Re-seed all Homecoming children cleanly for next re-entry
              if (dividerEl) {
                gsap.set(dividerEl, isDesktop ? { scaleY: 0 } : { scaleX: 0 });
              }
              if (taglineEl) {
                gsap.set(
                  taglineEl,
                  isDesktop
                    ? { opacity: 0, x: -1260, y: -242, scale: 1.08, svgOrigin: "627 547" }
                    : { opacity: 0, x: 0, y: -560, scale: 1.06, svgOrigin: "627 547" }
                );
              }
              if (letters.length) gsap.set(letters, { y: 340, opacity: 1 });
              if (nayaksEl) gsap.set(nayaksEl, { y: -58, opacity: 0 });
              if (sheenEl) gsap.set(sheenEl, { xPercent: -125, opacity: 0 });
              if (footerMetaRef.current) gsap.set(footerMetaRef.current, { y: 14, opacity: 0 });
              // Snap scroll badge directly to live Reviews tone/fill
              fillCornerFlowerColor(cornerSvg, getReviewsFlowerColor());
              if (cornerBtn) gsap.set(cornerBtn, { x: r.x, y: r.y, scale: r.scale });
              if (cornerRotor) gsap.set(cornerRotor, { rotate: restAngle });
              gsap.set(curtain, { yPercent: 100, autoAlpha: 0, pointerEvents: "none" });
            },
          });

          // Smooth unhurried curtain drop & immediate simultaneous flower return to bottom-right
          if (footerMetaRef.current) {
            tl.to(footerMetaRef.current, { opacity: 0, y: 10, duration: 0.3, ease: "power2.in" }, 0);
          }
          if (cornerBtn) {
            tl.to(cornerBtn, { x: r.x, y: r.y, scale: r.scale, duration: 0.85, ease: "power3.inOut" }, 0);
          }
          if (cornerRotor) {
            tl.to(cornerRotor, { rotate: restAngle, duration: 0.85, ease: "power3.inOut" }, 0);
          }
          tl.to(curtain, { yPercent: 100, duration: 0.9, ease: "power3.inOut" }, 0.08);
          closeTl = tl;
        };

        reverseFnRef.current = reverseSequence;

        const st = ScrollTrigger.create({
          trigger: sentinel,
          start: "top 95%",
          end: "bottom bottom",
          invalidateOnRefresh: true,
          onEnter: playSequence,
          onEnterBack: playSequence,
          onLeaveBack: reverseSequence,
        });

        return () => {
          reverseFnRef.current = null;
          isActiveRef.current = false;
          window.removeEventListener("resize", onResizeWhileParked);
          window.visualViewport?.removeEventListener("resize", onResizeWhileParked);
          st.kill();
          activeTl?.kill();
          closeTl?.kill();
          curtain.style.pointerEvents = "none";
          if (cornerBtn) {
            const r = getCornerFlowerRest();
            gsap.set(cornerBtn, { x: r.x, y: r.y, scale: r.scale });
          }
          delete document.body.dataset.homecoming;
        };
      };

      mm.add("(min-width: 768px)", () => buildTimeline(true));
      mm.add("(max-width: 767px)", () => buildTimeline(false));
    },
    { scope: sentinelRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <>
      {/* Tiny transparent scroll sentinel after Reviews — triggers automatic curtain rise */}
      <div
        id="homecoming"
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none relative h-[10svh] w-full bg-[#FFFFFF]"
      />

      {/* Fixed full-screen #E3593C curtain — ZERO inline transform / Tailwind translate classes */}
      <section
        ref={curtainRef}
        aria-label="Nayak's Sujay — The Homecoming"
        style={{ visibility: "hidden", opacity: 0 }}
        className="pointer-events-none fixed inset-0 z-50 flex w-full flex-col items-center justify-center overflow-hidden bg-[#E3593C] text-[#FFFFFF] will-change-transform"
      >
        {/* ===================== DESKTOP EXACT LOCKUP (1138 / 420) ===================== */}
        <div
          className="relative hidden md:block"
          style={{
            aspectRatio: "1138 / 420",
            width: "min(78vw, 1100px)",
          }}
        >
          <div
            ref={deskSlotRef}
            aria-hidden="true"
            className="pointer-events-none absolute flex items-center justify-center"
            style={{
              left: "-0.97%",
              top: "-2.6%",
              width: "38.84%",
              height: "105.3%",
            }}
          >
            {prefersReducedMotion ? (
              <SujayFlower size={440} color="#FFFFFF" className="h-full w-full" />
            ) : null}
          </div>

          <div
            ref={deskDividerRef}
            aria-hidden="true"
            className="pointer-events-none absolute bg-[#FFFFFF] will-change-transform"
            style={{
              left: "41.9%",
              top: "0.5%",
              width: "0.26%",
              height: "98.8%",
            }}
          />

          <div
            className="pointer-events-none absolute overflow-hidden"
            style={{
              left: "42.16%",
              top: "0%",
              width: "59.84%",
              height: "100%",
            }}
          >
            <div
              ref={deskWordmarkWrapRef}
              className="absolute"
              style={{
                left: `${((46.13 - 42.16) / 59.84) * 100}%`,
                top: "12.74%",
                width: `${(54.92 / 59.84) * 100}%`,
                height: "72.6%",
              }}
            >
              <HomecomingWordmark
                clipId="hc-sujay-desk"
                taglineRef={deskTaglineRef}
                nayaksRef={deskNayaksRef}
                className="block h-full w-full overflow-visible"
              />
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-[4%] -inset-y-[6%] overflow-hidden"
          >
            <div
              ref={deskSheenRef}
              className="absolute -inset-y-[30%] inset-x-0 will-change-[transform,opacity]"
              style={{
                background:
                  "linear-gradient(108deg, transparent 34%, rgba(255,255,255,0.28) 50%, transparent 66%)",
              }}
            />
          </div>
        </div>

        {/* ===================== MOBILE STACKED LOCKUP ===================== */}
        <div className="relative -mt-12 flex w-full flex-col items-center gap-5 px-6 sm:-mt-8 sm:gap-6 md:hidden">
          <div
            ref={mobSlotRef}
            aria-hidden="true"
            className="relative flex aspect-square w-[42vw] max-w-[180px] items-center justify-center"
          >
            {prefersReducedMotion ? (
              <SujayFlower size={180} color="#FFFFFF" className="h-full w-full" />
            ) : null}
          </div>

          <div
            ref={mobDividerRef}
            aria-hidden="true"
            className="h-[1.5px] w-28 bg-[#FFFFFF] will-change-transform"
          />

          <div className="relative w-[86vw] max-w-[360px] overflow-hidden">
            <div ref={mobWordmarkWrapRef} style={{ aspectRatio: "1250 / 610" }} className="w-full">
              <HomecomingWordmark
                clipId="hc-sujay-mob"
                taglineRef={mobTaglineRef}
                nayaksRef={mobNayaksRef}
                className="block h-full w-full overflow-visible"
              />
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div
              ref={mobSheenRef}
              className="absolute -inset-y-[20%] inset-x-0 will-change-[transform,opacity]"
              style={{
                background:
                  "linear-gradient(108deg, transparent 34%, rgba(255,255,255,0.28) 50%, transparent 66%)",
              }}
            />
          </div>
        </div>

        {/* Bottom small white Book Now, phone, and address (ONLY these receive pointer events) */}
        <div
          ref={footerMetaRef}
          className="pointer-events-auto absolute inset-x-5 bottom-[max(22px,env(safe-area-inset-bottom))] flex flex-col items-center justify-between gap-3 text-center text-[#FFFFFF] sm:inset-x-6 sm:flex-row md:inset-x-10 md:bottom-8 md:text-left lg:inset-x-14 will-change-[transform,opacity]"
        >
          <p className="max-w-sm font-sans text-[10px] font-medium tracking-[0.14em] text-[#FFFFFF]/82 uppercase sm:text-[10.5px] sm:tracking-[0.16em]">
            {SITE_CONFIG.contact.fullAddress}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5">
            <a
              href={SITE_CONFIG.contact.phoneHref}
              className="font-sans text-[11px] font-medium tracking-[0.18em] text-[#FFFFFF]/90 uppercase transition-opacity hover:opacity-100"
            >
              {SITE_CONFIG.contact.phoneDisplay}
            </a>

            <button
              type="button"
              onClick={onOpenDetailsPrompt}
              className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-[#FFFFFF]/65 bg-[#FFFFFF] px-5 font-sans text-[10.5px] font-semibold tracking-[0.2em] text-[#E3593C] uppercase transition-transform duration-200 hover:scale-[1.03] active:scale-[0.96] focus-visible:outline-[#FFFFFF]"
            >
              Book Now
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
