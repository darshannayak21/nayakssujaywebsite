"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import { SujayFlower } from "./SujayFlower";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

interface SiteHeaderProps {
  onOpenDetailsPrompt?: () => void;
}

const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "amenities", label: "Amenities" },
  { id: "rooms", label: "Rooms" },
  { id: "attractions", label: "Attractions" },
  { id: "reviews", label: "Reviews" },
] as const;

type NavId = (typeof NAV_LINKS)[number]["id"];

const SMOOTH_SPRING = { type: "spring", stiffness: 320, damping: 34, mass: 0.9 } as const;
const NO_BOUNCE_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * "THREE GLASS PEBBLES" Navbar:
 * - No solid band, no wave line, no sun, no tagline.
 * - Three separate floating translucent pieces, 18px from top, 56px tall:
 *   Left (flower + SUJAY), Center (links with sliding glass highlight), Right (phone icon + Book Now).
 * - Scrolling down glides all three pieces inward into ONE slim centered glass capsule (48px tall).
 *   Scrolling up separates them cleanly back apart.
 * - Only one backdrop-filter blur layer per visible surface (zero double-blur seams).
 * - Book Now is the ONLY solid orange (#E3593C) element, with gentle magnetic hover.
 * - Light ivory glass (55%) on light sections; smoked black glass with ivory text on dark sections.
 * - Mobile: two pebbles (logo, menu); the menu pebble expands smoothly into a glass panel.
 */
/** Resolve true non-sticky / non-pinned document bounds for accurate active highlights & nav jumps. */
function getSectionBounds(id: string) {
  const el = document.getElementById(id);
  if (!el) return null;
  let box: HTMLElement = el;
  const parent = el.parentElement;
  if (parent && (parent.classList.contains("pin-spacer") || getComputedStyle(el).position === "sticky")) {
    box = parent;
  }
  const r = box.getBoundingClientRect();
  const y = window.scrollY;
  const top = r.top + y;
  const height = Math.max(0, r.height);
  return { top, bottom: top + height, height, relTop: r.top, relBottom: r.bottom };
}

export function SiteHeader({ onOpenDetailsPrompt }: SiteHeaderProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const lastScrollYRef = useRef(0);
  const dirAccumRef = useRef(0);
  const mergedRef = useRef(false);
  const shownRef = useRef(false);

  const [visible, setVisible] = useState(false);
  const [merged, setMerged] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeId, setActiveId] = useState<NavId>("about");
  const [hoveredId, setHoveredId] = useState<NavId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { scrollTo, subscribeScroll, lenis, prefersReducedMotion } = useSmoothScroll();

  // Gentle magnetic spring motion for the solid orange Book Now pill (no bounce)
  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const springX = useSpring(magX, { stiffness: 260, damping: 26, mass: 0.6 });
  const springY = useSpring(magY, { stiffness: 260, damping: 26, mass: 0.6 });

  const onBookMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    magX.set(dx * 0.2);
    magY.set(dy * 0.24);
  };
  const onBookLeave = () => {
    magX.set(0);
    magY.set(0);
  };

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

  // Single shared Lenis scroll bus (updates state ONLY on discrete flips — zero per-frame React churn!)
  useEffect(() => {
    lastScrollYRef.current = typeof window !== "undefined" ? window.scrollY : 0;

    return subscribeScroll((y) => {
      const vh = window.innerHeight || 900;
      const delta = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      const aboutEl = document.getElementById("about");
      const aboutRect = aboutEl?.getBoundingClientRect();

      // Show glass pebbles once the hero S-zoom finishes into About (#about reaches top!)
      const nextShown = prefersReducedMotion
        ? true
        : aboutRect
          ? aboutRect.top <= vh * 0.08
          : y > vh;
      if (nextShown !== shownRef.current) {
        shownRef.current = nextShown;
        setVisible(nextShown);
      }

      // Merge three pebbles -> one slim capsule using accumulated direction so even gentle
      // Lenis wheel ticks (2 to 6px/frame) flow smoothly inward on scroll down and back out on scroll up.
      if (delta !== 0) {
        if ((delta > 0 && dirAccumRef.current < 0) || (delta < 0 && dirAccumRef.current > 0)) {
          dirAccumRef.current = delta;
        } else {
          dirAccumRef.current += delta;
        }
      }

      if (aboutRect && aboutRect.top < -vh * 0.25) {
        if (dirAccumRef.current >= 28 && !mergedRef.current) {
          mergedRef.current = true;
          dirAccumRef.current = 0;
          setMerged(true);
        } else if (dirAccumRef.current <= -22 && mergedRef.current) {
          mergedRef.current = false;
          dirAccumRef.current = 0;
          setMerged(false);
        }
      } else if (mergedRef.current) {
        mergedRef.current = false;
        dirAccumRef.current = 0;
        setMerged(false);
      }

      // Detect active section bottom-to-top using true non-sticky/non-pinned bounds so
      // overlapping -mt-[100svh] transitions (e.g. Amenities -> A/C Double Bed) flip instantly!
      const probeY = Math.min(vh * 0.28, 180);
      const isOver = (id: string) => {
        const b = getSectionBounds(id);
        return Boolean(b && b.relTop <= probeY && b.relBottom >= probeY);
      };

      let nextActive: NavId = "about";
      if (isOver("reviews")) {
        nextActive = "reviews";
      } else if (isOver("attractions")) {
        nextActive = "attractions";
      } else if (document.body.dataset.roomsRevealed === "true" || isOver("rooms")) {
        nextActive = "rooms";
      } else if (isOver("amenities")) {
        nextActive = "amenities";
      } else if (isOver("about-window") || isOver("about")) {
        nextActive = "about";
      }
      setActiveId((prev) => (prev === nextActive ? prev : nextActive));

      let nextTheme: "light" | "dark" = "light";
      if (nextActive === "rooms" || nextActive === "attractions") {
        nextTheme = "dark";
      } else if (nextActive === "reviews") {
        const whiteLayer = document.querySelector<HTMLElement>("[data-reviews-white]");
        const whiteOpacity = whiteLayer
          ? parseFloat(getComputedStyle(whiteLayer).opacity)
          : 0;
        nextTheme = whiteOpacity > 0.5 ? "light" : "dark";
      }
      setTheme((prev) => (prev === nextTheme ? prev : nextTheme));
    });
  }, [subscribeScroll, prefersReducedMotion]);

  const handleNavClick = (id: NavId) => {
    setMobileMenuOpen(false);
    const vh = window.innerHeight || 900;
    const isMob = window.innerWidth < 768;

    if (prefersReducedMotion) {
      scrollTo(`#${id === "about" ? "about-window" : id}`, { offset: 0 });
      return;
    }

    // Jump straight into each section's already-revealed frame (never blank/mid-entrance!)
    if (id === "about") {
      const b = getSectionBounds("about-window");
      if (b) {
        scrollTo(Math.round(b.top + 4), { duration: 1.0 });
        return;
      }
    } else if (id === "amenities") {
      const b = getSectionBounds("amenities");
      if (b) {
        const span = Math.max(vh, b.height - vh);
        // p = 0.038: "Amenities" + subtitle 100% opaque + ~80% of the white underline drawn!
        scrollTo(Math.round(b.top + span * 0.038), { duration: 1.1 });
        return;
      }
    } else if (id === "rooms") {
      const b = getSectionBounds("rooms");
      if (b) {
        scrollTo(Math.round(b.top + 4), { duration: 1.1 });
        return;
      }
    } else if (id === "attractions") {
      const att = getSectionBounds("attractions");
      const rev = getSectionBounds("reviews");
      if (att && rev) {
        const totalSpan = Math.max(vh, rev.bottom - att.top - vh);
        // Desktop: tp = 0.055 lands with curved 3D cards fully risen; mobile: right at start
        const target = isMob ? att.top + 4 : att.top + totalSpan * 0.055;
        scrollTo(Math.round(target), { duration: 1.1 });
        return;
      }
    } else if (id === "reviews") {
      const att = getSectionBounds("attractions");
      const rev = getSectionBounds("reviews");
      if (att && rev) {
        const totalSpan = Math.max(vh, rev.bottom - att.top - vh);
        // Desktop: r(0.225) ≈ 0.464; mobile: 0.225 -> iPhone & Google Reviews 100% risen!
        const tp = isMob ? 0.225 : 0.36 + ((0.225 - 0.075) / 0.925) * 0.64;
        scrollTo(Math.round(att.top + totalSpan * tp), { duration: 1.2 });
        return;
      }
    }

    scrollTo(`#${id}`, { offset: 0 });
  };

  const highlightTarget = hoveredId ?? activeId;
  const isDark = theme === "dark";

  return (
    <div
      data-nav-theme={theme}
      className="pointer-events-none fixed inset-x-0 top-[18px] z-[70] px-4 transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] md:px-6 lg:px-7"
    >
      {/* ===================== DESKTOP: THREE GLASS PEBBLES -> ONE SLIM CAPSULE ===================== */}
      <motion.div
        initial={false}
        animate={
          visible
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: -18 }
        }
        transition={prefersReducedMotion ? { duration: 0.15 } : SMOOTH_SPRING}
        className="mx-auto hidden max-w-[1480px] justify-center md:flex"
      >
        <motion.div
          ref={rowRef}
          layout
          transition={prefersReducedMotion ? { duration: 0 } : SMOOTH_SPRING}
          className={`relative flex items-center rounded-full transition-[height,padding,background-color,border-color,box-shadow,color] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            merged
              ? "glass-pebble pointer-events-auto h-[48px] w-fit justify-center gap-1 px-1.5"
              : "h-[56px] w-full justify-between"
          } ${isDark ? "text-[#FAF6F1]" : "text-[#14110F]"}`}
        >
          {/* PEBBLE 1 — Left: Crisp Sujay flower icon (back to top) */}
          <motion.button
            layout="position"
            type="button"
            onClick={() => scrollTo(0)}
            aria-label="Nayak's Sujay: Back to top"
            transition={prefersReducedMotion ? { duration: 0 } : SMOOTH_SPRING}
            className={`pointer-events-auto relative z-10 flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-[width,height,background-color,border-color,box-shadow,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-[#E3593C] ${
              merged
                ? "glass-pebble-transparent h-[40px] w-[40px] text-inherit"
                : "glass-pebble h-[56px] w-[56px]"
            } ${
              isDark
                ? "text-[#FAF6F1]/82 hover:text-[#FAF6F1]"
                : "text-[#14110F]/78 hover:text-[#14110F]"
            }`}
          >
            <SujayFlower size={28} color="currentColor" className="h-[28px] w-[28px] shrink-0" />
          </motion.button>

          {/* PEBBLE 2 — Center: Navigation links with sliding glass highlight */}
          <motion.nav
            layout="position"
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredId(null)}
            transition={prefersReducedMotion ? { duration: 0 } : SMOOTH_SPRING}
            className={`pointer-events-auto relative z-10 flex shrink-0 items-center gap-0.5 rounded-full transition-[height,padding,background-color,border-color,box-shadow,color] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              merged
                ? "glass-pebble-transparent h-[40px] px-1"
                : "glass-pebble h-[56px] px-2"
            } ${isDark ? "text-[#FAF6F1]" : "text-[#14110F]"}`}
          >
            {NAV_LINKS.map((link) => {
              const isHighlighted = highlightTarget === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(link.id)}
                  onFocus={() => setHoveredId(link.id)}
                  onBlur={() => setHoveredId(null)}
                  onClick={() => handleNavClick(link.id)}
                  aria-current={activeId === link.id ? "true" : undefined}
                  className={`relative shrink-0 whitespace-nowrap cursor-pointer rounded-full px-3.5 py-2 font-sans text-[12px] font-medium tracking-[0.06em] transition-colors duration-300 focus-visible:outline-[#E3593C] lg:px-4 ${
                    isHighlighted
                      ? isDark
                        ? "text-[#FAF6F1]"
                        : "text-[#14110F]"
                      : isDark
                        ? "text-[#FAF6F1]/72 hover:text-[#FAF6F1]"
                        : "text-[#14110F]/68 hover:text-[#14110F]"
                  }`}
                >
                  {isHighlighted ? (
                    <motion.span
                      layoutId="pebble-active-pill"
                      transition={prefersReducedMotion ? { duration: 0 } : SMOOTH_SPRING}
                      aria-hidden="true"
                      className={`absolute inset-0 -z-10 rounded-full transition-colors duration-300 ${
                        isDark ? "bg-[#FFFFFF]/14" : "bg-[#14110F]/[0.08]"
                      }`}
                    />
                  ) : null}
                  {link.label}
                </button>
              );
            })}
          </motion.nav>

          {/* PEBBLE 3 — Right: Phone icon + solid orange Book Now (magnetic hover) */}
          <motion.div
            layout="position"
            transition={prefersReducedMotion ? { duration: 0 } : SMOOTH_SPRING}
            className={`pointer-events-auto relative z-10 flex shrink-0 items-center gap-1.5 rounded-full transition-[height,padding,background-color,border-color,box-shadow,color] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              merged
                ? "glass-pebble-transparent h-[40px] pl-1 pr-0.5"
                : "glass-pebble h-[56px] pl-2 pr-2"
            } ${isDark ? "text-[#FAF6F1]" : "text-[#14110F]"}`}
          >
            <a
              href={SITE_CONFIG.contact.phoneHref}
              aria-label={`Call ${SITE_CONFIG.contact.phoneDisplay}`}
              title={`Call ${SITE_CONFIG.contact.phoneDisplay}`}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-300 focus-visible:outline-[#E3593C] ${
                isDark ? "hover:bg-[#FFFFFF]/14" : "hover:bg-[#14110F]/[0.08]"
              }`}
            >
              <Phone className="h-[15px] w-[15px]" strokeWidth={1.8} />
            </a>

            <motion.button
              type="button"
              onClick={onOpenDetailsPrompt}
              onPointerMove={onBookMove}
              onPointerLeave={onBookLeave}
              style={{ x: springX, y: springY }}
              whileTap={{ scale: 0.96 }}
              className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#E3593C] px-5 font-sans text-[11px] font-semibold tracking-[0.16em] text-[#FFFFFF] uppercase whitespace-nowrap transition-[height,opacity] duration-300 hover:opacity-92 focus-visible:outline-[#E3593C] ${
                merged ? "h-9" : "h-10"
              }`}
            >
              Book Now
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* ===================== MOBILE: TWO PEBBLES (MENU EXPANDS INTO GLASS PANEL) ===================== */}
      <motion.div
        initial={false}
        animate={
          visible
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: -16 }
        }
        transition={prefersReducedMotion ? { duration: 0.15 } : SMOOTH_SPRING}
        className="flex items-start justify-between gap-3 md:hidden"
      >
        {/* Mobile Left Pebble — Crisp Sujay flower icon */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            scrollTo(0);
          }}
          aria-label="Nayak's Sujay: Back to top"
          className={`glass-pebble pointer-events-auto flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-full transition-[background-color,border-color,color,box-shadow] duration-300 ${
            isDark ? "text-[#FAF6F1]/82" : "text-[#14110F]/78"
          }`}
        >
          <SujayFlower size={26} color="currentColor" className="h-[26px] w-[26px] shrink-0" />
        </button>

        {/* Mobile Right Pebble — Reliable tap target opening translucent glass menu panel */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMobileMenuOpen(true);
          }}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          className="glass-pebble pointer-events-auto relative z-10 flex h-[52px] shrink-0 cursor-pointer items-center gap-2 rounded-full px-5 font-sans text-[11px] font-medium tracking-[0.16em] uppercase active:scale-[0.97]"
        >
          <Menu className="h-4 w-4" strokeWidth={1.8} />
          <span>Menu</span>
        </button>

        <AnimatePresence>
          {mobileMenuOpen ? (
            <>
              <motion.div
                key="mobile-menu-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: NO_BOUNCE_EASE }}
                onClick={() => setMobileMenuOpen(false)}
                aria-hidden="true"
                className="pointer-events-auto fixed inset-0 z-[75] bg-[#0E0E0E]/28 backdrop-blur-[2px]"
              />
              <motion.div
                key="mobile-menu-panel"
                initial={{ opacity: 0, y: -12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.28, ease: NO_BOUNCE_EASE }}
                role="dialog"
                aria-modal="true"
                aria-label="Mobile navigation"
                className="glass-pebble pointer-events-auto fixed inset-x-4 top-[18px] z-[80] flex max-h-[calc(100dvh-36px)] flex-col gap-5 overflow-y-auto overscroll-contain rounded-[28px] p-5"
              >
                <div className="flex items-center justify-between">
                  <SujayFlower size={36} color="currentColor" />
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors ${
                      isDark ? "bg-[#FFFFFF]/12 text-[#FAF6F1]" : "bg-[#14110F]/[0.08] text-[#14110F]"
                    }`}
                  >
                    <X className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                </div>

                <nav className="flex flex-col">
                  {NAV_LINKS.map((link, idx) => {
                    const isCurrent = activeId === link.id;
                    return (
                      <motion.button
                        key={link.id}
                        type="button"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: 0.05 + idx * 0.03,
                          duration: 0.28,
                          ease: NO_BOUNCE_EASE,
                        }}
                        onClick={() => handleNavClick(link.id)}
                        className={`flex items-center justify-between rounded-xl px-3 py-3 text-left font-serif text-3xl font-light transition-colors ${
                          isCurrent
                            ? isDark
                              ? "bg-[#FFFFFF]/12 text-[#FAF6F1]"
                              : "bg-[#14110F]/[0.07] text-[#14110F]"
                            : ""
                        }`}
                      >
                        <span>{link.label}</span>
                        <span className="font-sans text-[10px] tracking-[0.2em] opacity-50">
                          0{idx + 1}
                        </span>
                      </motion.button>
                    );
                  })}
                </nav>

                <div className="flex items-center gap-3 pt-1">
                  <a
                    href={SITE_CONFIG.contact.phoneHref}
                    aria-label={`Call ${SITE_CONFIG.contact.phoneDisplay}`}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isDark ? "bg-[#FFFFFF]/12 text-[#FAF6F1]" : "bg-[#14110F]/[0.08] text-[#14110F]"
                    }`}
                  >
                    <Phone className="h-4 w-4" strokeWidth={1.8} />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenDetailsPrompt?.();
                    }}
                    className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full bg-[#E3593C] font-sans text-[11px] font-semibold tracking-[0.18em] text-[#FFFFFF] uppercase"
                  >
                    Book Now
                  </button>
                </div>
              </motion.div>
            </>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
