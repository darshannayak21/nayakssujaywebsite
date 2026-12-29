"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, PhoneCall, X } from "lucide-react";
import { SujayFlower } from "./SujayFlower";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

interface SiteHeaderProps {
  onOpenDetailsPrompt?: () => void;
}

const NAV_LINKS = [
  {
    id: "about",
    label: "About",
    preview: "/images/about-coastal-corridor.webp",
    caption: "Murdeshwar Coast",
  },
  {
    id: "amenities",
    label: "Amenities",
    preview: "/images/about-arabian-sea.webp",
    caption: "Everything, taken care of",
  },
  {
    id: "rooms",
    label: "Rooms",
    preview: "/images/room-fourbed-sunset.webp",
    caption: "4 ways to stay",
  },
  {
    id: "reviews",
    label: "Reviews",
    preview: "/ig-post.png",
    caption: "4.8 ★ · 186 reviews",
  },
] as const;

type NavId = (typeof NAV_LINKS)[number]["id"];

/**
 * "THE HORIZON" Navbar:
 * - Full-width solid #E3593C band (76px -> slims to 56px on scroll down, returns on scroll up).
 * - Wipes down cleanly as the Hero logo docks into the top-left (turning crisp white).
 * - Bottom edge is a live animated SVG sea wave reacting to scroll velocity & hovered links.
 * - Half-set white sun sits on the wave beneath the active section and glides across on scroll.
 * - Hovering a link lifts the word, swells the wave beneath it, and drops a small image preview.
 * - Book Now pill fills with black upward like a rising tide.
 * - Mobile menu rises as a full-screen orange tide with large staggered links.
 */
export function SiteHeader({ onOpenDetailsPrompt }: SiteHeaderProps) {
  const bandWrapRef = useRef<HTMLDivElement>(null);
  const wavePathRef = useRef<SVGPathElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const visibleRef = useRef(false);
  const hoverXRef = useRef<number | null>(null);
  const hoverStrengthRef = useRef(0);
  const velocityRef = useRef(0);
  const phaseRef = useRef(0);
  const lastScrollYRef = useRef(0);

  const [hoveredLink, setHoveredLink] = useState<NavId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollTo, subscribeScroll, lenis, prefersReducedMotion } = useSmoothScroll();

  // Pause Lenis and support Escape key while mobile orange tide menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    lenis?.stop();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen, lenis]);

  // Measure horizontal center of a nav link relative to the full header width
  const measureLinkCenterX = (id: NavId) => {
    const btn = linkRefs.current[id];
    const header = bandWrapRef.current;
    if (!btn || !header) return null;
    const br = btn.getBoundingClientRect();
    const hr = header.getBoundingClientRect();
    return br.left - hr.left + br.width / 2;
  };

  // Subscribe to single shared Lenis scroll bus (ZERO React setState on scroll!)
  useEffect(() => {
    lastScrollYRef.current = typeof window !== "undefined" ? window.scrollY : 0;

    return subscribeScroll((y) => {
      const wrap = bandWrapRef.current;
      if (!wrap) return;

      const delta = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      // Feed velocity into wave ripple amplitude
      velocityRef.current = Math.min(28, velocityRef.current + Math.abs(delta) * 0.22);

      // Show Horizon band right as Hero logo docks into top-left (constant height, zero slim jump)
      const shouldShow = y > window.innerHeight * 0.56;
      if (shouldShow !== visibleRef.current) {
        visibleRef.current = shouldShow;
        wrap.dataset.visible = shouldShow ? "true" : "false";
      }
    });
  }, [subscribeScroll]);

  // Continuous 60fps sea wave & riding sun RAF loop (SVG path + transform only!)
  useEffect(() => {
    const pathEl = wavePathRef.current;
    if (!pathEl) return;

    const buildStaticWave = () => {
      pathEl.setAttribute(
        "d",
        "M0,0 L1440,0 L1440,10 Q1260,18 1080,10 T720,10 T360,10 T0,10 Z"
      );
    };

    if (prefersReducedMotion) {
      buildStaticWave();
      return;
    }

    let rafId = 0;
    const W = 1440;
    const STEPS = 60;
    const BASE_Y = 9;

    const sampleWaveY = (svgX: number, amp: number, ph: number, hoverSvgX: number | null, hoverStr: number) => {
      let y =
        BASE_Y +
        Math.sin((svgX / W) * Math.PI * 6 + ph) * amp +
        Math.sin((svgX / W) * Math.PI * 10 - ph * 1.35) * (amp * 0.38);
      if (hoverSvgX !== null && hoverStr > 0.01) {
        const dist = (svgX - hoverSvgX) / 86;
        y += Math.exp(-dist * dist) * 8.5 * hoverStr;
      }
      return y;
    };

    const tick = () => {
      // Skip SVG path work while hidden on Hero
      if (!visibleRef.current) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Decay velocity smoothly toward calm sea
      velocityRef.current *= 0.91;
      const targetHoverStr = hoverXRef.current !== null ? 1 : 0;
      hoverStrengthRef.current += (targetHoverStr - hoverStrengthRef.current) * 0.14;

      const amp = 2.6 + Math.min(7.5, velocityRef.current * 0.45);
      const speed = 0.022 + Math.min(0.085, velocityRef.current * 0.004);
      phaseRef.current += speed;

      const vw = window.innerWidth || 1440;
      const hoverSvgX = hoverXRef.current !== null ? (hoverXRef.current / vw) * W : null;

      let d = `M0,0 L${W},0 `;
      for (let i = STEPS; i >= 0; i--) {
        const x = (i / STEPS) * W;
        const y = sampleWaveY(x, amp, phaseRef.current, hoverSvgX, hoverStrengthRef.current);
        d += `L${x.toFixed(1)},${y.toFixed(2)} `;
      }
      d += "Z";
      pathEl.setAttribute("d", d);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  const handleLinkEnter = (id: NavId) => {
    setHoveredLink(id);
    const cx = measureLinkCenterX(id);
    if (cx !== null) hoverXRef.current = cx;
  };

  const handleLinkLeave = () => {
    setHoveredLink(null);
    hoverXRef.current = null;
  };

  const handleNavClick = (id: NavId) => {
    setMobileMenuOpen(false);
    setHoveredLink(null);
    hoverXRef.current = null;
    scrollTo(`#${id}`, { offset: 0 });
  };

  return (
    <>
      {/* Full-width solid #E3593C Horizon Band — constant 64px height, no white dot */}
      <div
        ref={bandWrapRef}
        data-visible="false"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 -translate-y-[125%] transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] data-[visible=true]:pointer-events-auto data-[visible=true]:translate-y-0"
      >
        <header className="relative h-[64px] w-full bg-[#E3593C] text-[#FFFFFF]">
          <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between px-5 md:px-7 lg:px-10">
            {/* Reserved left slot for the traveling Hero flower + wordmark (unchanged fly-to-top-left!) */}
            <button
              type="button"
              onClick={() => scrollTo(0)}
              aria-label="Nayak's Sujay — Back to top"
              className="h-11 w-40 shrink-0 cursor-pointer bg-transparent focus-visible:rounded-full md:w-48"
            />

            {/* Desktop Center Links: About, Numbers, Rooms, Reviews */}
            <nav
              ref={navRef}
              aria-label="Primary navigation"
              className="hidden items-center gap-8 md:flex lg:gap-10"
            >
              {NAV_LINKS.map((link) => {
                const isHovered = hoveredLink === link.id;
                return (
                  <div
                    key={link.id}
                    className="relative"
                    onMouseEnter={() => handleLinkEnter(link.id)}
                    onMouseLeave={handleLinkLeave}
                  >
                    <button
                      ref={(el) => {
                        linkRefs.current[link.id] = el;
                      }}
                      type="button"
                      onFocus={() => handleLinkEnter(link.id)}
                      onBlur={handleLinkLeave}
                      onClick={() => handleNavClick(link.id)}
                      className="cursor-pointer py-2 font-sans text-[12px] font-medium tracking-[0.2em] text-[#FFFFFF] uppercase transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-1 focus-visible:outline-[#FFFFFF]"
                    >
                      {link.label}
                    </button>

                    {/* Small image preview drops down on hover (transform + opacity only) */}
                    <AnimatePresence>
                      {isHovered ? (
                        <motion.div
                          key={`${link.id}-preview`}
                          initial={{ opacity: 0, y: -8, scale: 0.94 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.96 }}
                          transition={{ duration: 0.22, ease: [0.19, 1, 0.22, 1] }}
                          className="pointer-events-none absolute top-[calc(100%+26px)] left-1/2 z-50 w-40 -translate-x-1/2 overflow-hidden rounded-tr-[20px] rounded-bl-[20px] border border-[#0E0E0E]/12 bg-[#0E0E0E] p-1.5 shadow-[0_14px_34px_rgba(14,14,14,0.28)]"
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-tr-[14px] rounded-bl-[14px]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={link.preview}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <p className="mt-1.5 text-center font-sans text-[9px] font-medium tracking-[0.18em] text-[#FFFFFF]/85 uppercase">
                            {link.caption}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            {/* Desktop Right: Phone hover -> "Call us" + ringing icon, White Book Now with black rising tide */}
            <div className="hidden items-center gap-5 md:flex">
              <a
                href={SITE_CONFIG.contact.phoneHref}
                aria-label={`Call us at ${SITE_CONFIG.contact.phoneDisplay}`}
                className="group/phone relative flex h-9 items-center gap-2 overflow-hidden rounded-full px-3 font-sans text-[11px] font-medium tracking-[0.14em] text-[#FFFFFF] uppercase transition-colors hover:bg-[#FFFFFF]/12"
              >
                <PhoneCall
                  className="animate-phone-ring h-3.5 w-3.5 shrink-0"
                  strokeWidth={2}
                />
                <span className="relative block h-[1.3em] w-[124px] overflow-hidden leading-[1.3]">
                  <span className="flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover/phone:-translate-y-1/2">
                    <span className="block whitespace-nowrap">
                      {SITE_CONFIG.contact.phoneDisplay}
                    </span>
                    <span className="block whitespace-nowrap font-semibold">
                      Call us
                    </span>
                  </span>
                </span>
              </a>

              {/* White pill with orange text -> Black rising tide fill on hover */}
              <button
                type="button"
                onClick={onOpenDetailsPrompt}
                className="group/book relative inline-flex h-10 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#FFFFFF] px-6 font-sans text-[11px] font-semibold tracking-[0.2em] text-[#E3593C] uppercase transition-transform active:scale-[0.96] focus-visible:outline-[#FFFFFF]"
              >
                {/* Black tide rising from bottom */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[-10%] bottom-0 h-[135%] translate-y-[102%] rounded-t-[45%] bg-[#0E0E0E] transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover/book:translate-y-0"
                />
                <span className="relative z-10 transition-colors duration-300 group-hover/book:text-[#FFFFFF]">
                  Book Now
                </span>
              </button>
            </div>

            {/* Mobile Right: compact Book pill + Menu button */}
            <div className="flex items-center gap-2.5 md:hidden">
              <button
                type="button"
                onClick={onOpenDetailsPrompt}
                className="group/mbook relative inline-flex h-9 items-center justify-center overflow-hidden rounded-full bg-[#FFFFFF] px-4 font-sans text-[10px] font-semibold tracking-[0.18em] text-[#E3593C] uppercase active:scale-[0.96]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-y-full rounded-t-[45%] bg-[#0E0E0E] transition-transform duration-300 group-hover/mbook:translate-y-0"
                />
                <span className="relative z-10 group-hover/mbook:text-[#FFFFFF]">
                  Book
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FFFFFF]/35 text-[#FFFFFF]"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Gentle animated sea wave bottom edge (no white sun dot) */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mt-px h-[20px] w-full overflow-visible"
        >
          <svg
            viewBox="0 0 1440 24"
            preserveAspectRatio="none"
            className="block h-full w-full"
          >
            <path
              ref={wavePathRef}
              fill="#E3593C"
              d="M0,0 L1440,0 L1440,10 Q1260,18 1080,10 T720,10 T360,10 T0,10 Z"
            />
          </svg>
        </div>
      </div>

      {/* Mobile full-screen orange tide menu */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            key="horizon-mobile-menu"
            initial={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { y: "0%" }}
            exit={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
            transition={{ duration: 0.55, ease: [0.19, 1, 0.22, 1] }}
            className="fixed inset-0 z-[180] flex flex-col justify-between bg-[#E3593C] px-6 pt-6 pb-10 text-[#FFFFFF] md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
          >
            {/* Wave crest at top of rising tide */}
            <svg
              viewBox="0 0 720 36"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-[34px] h-[36px] w-full"
            >
              <path
                fill="#E3593C"
                d="M0,36 L0,22 Q180,-4 360,20 T720,18 L720,36 Z"
              />
            </svg>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <SujayFlower size={28} color="#FFFFFF" />
                <span className="font-serif text-xl tracking-[0.04em]">
                  Nayak&apos;s Sujay
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFFFFF]/40 text-[#FFFFFF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-3">
              {NAV_LINKS.map((link, idx) => (
                <motion.button
                  key={link.id}
                  type="button"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.14 + idx * 0.06,
                    duration: 0.4,
                    ease: [0.19, 1, 0.22, 1],
                  }}
                  onClick={() => handleNavClick(link.id)}
                  className="flex items-baseline justify-between border-b border-[#FFFFFF]/25 py-3 text-left font-serif text-5xl font-light text-[#FFFFFF]"
                >
                  <span>{link.label}</span>
                  <span className="font-sans text-[11px] tracking-[0.2em] opacity-75">
                    0{idx + 1}
                  </span>
                </motion.button>
              ))}
            </nav>

            <div className="space-y-4">
              <a
                href={SITE_CONFIG.contact.phoneHref}
                className="flex items-center gap-2.5 font-sans text-sm tracking-[0.14em] text-[#FFFFFF]"
              >
                <PhoneCall className="h-4 w-4" />
                {SITE_CONFIG.contact.phoneDisplay}
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDetailsPrompt?.();
                }}
                className="flex h-12 w-full items-center justify-center rounded-full bg-[#FFFFFF] font-sans text-xs font-semibold tracking-[0.22em] text-[#E3593C] uppercase"
              >
                Book Now
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
