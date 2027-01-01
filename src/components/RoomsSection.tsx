"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ChevronLeft, ChevronRight, Users, X } from "lucide-react";
import { MagneticButton } from "./MagneticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG, type RoomData } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

interface RoomsSectionProps {
  onSelectRoom?: (room: RoomData) => void;
}

const SLIDE_INTERVAL_MS = 4600;
const SLIDE_EASE = [0.22, 1, 0.36, 1] as const;

const photoSlideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? "100%" : "-100%",
    scale: 1.04,
  }),
  center: {
    x: "0%",
    scale: 1,
    transition: { duration: 0.92, ease: SLIDE_EASE },
  },
  exit: (dir: number) => ({
    x: dir > 0 ? "-100%" : "100%",
    scale: 1.02,
    transition: { duration: 0.92, ease: SLIDE_EASE },
  }),
};

/**
 * ROOMS — Full-screen curtain slide between 5 rooms, with smooth horizontal photo sliding inside each room.
 * - Real A/C Double Bed photos slide smoothly automatically and via swipe / hairline progress bars / arrows.
 * - Ready out of the box for real photo sets of the remaining 3 rooms.
 * - Incoming room slides straight up over the previous room like a silk curtain.
 * - Bottom right: 5 thumbnails with room names and a filling #E3593C progress line; click to jump.
 * - "View details" expands cleanly into a full-screen sliding gallery modal with keyboard nav.
 */
export function RoomsSection({ onSelectRoom }: RoomsSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const curtainRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const metaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const thumbBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const thumbFillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const [activeRoomIdx, setActiveRoomIdx] = useState(0);
  const [roomInView, setRoomInView] = useState(false);
  const [roomsRevealed, setRoomsRevealed] = useState(false);
  const [slideState, setSlideState] = useState<{ idx: number; dir: number }[]>(() =>
    SITE_CONFIG.rooms.map(() => ({ idx: 0, dir: 1 }))
  );
  const [sliderPaused, setSliderPaused] = useState(false);

  const [galleryRoom, setGalleryRoom] = useState<RoomData | null>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [galleryDir, setGalleryDir] = useState(1);
  const { lenis, scrollTo, prefersReducedMotion } = useSmoothScroll();

  const rooms = SITE_CONFIG.rooms;

  const stepRoomSlide = (roomIdx: number, delta: number) => {
    const total = rooms[roomIdx]?.gallery.length ?? 0;
    if (total <= 1) return;
    setSlideState((prev) =>
      prev.map((s, i) =>
        i === roomIdx
          ? { idx: (s.idx + delta + total) % total, dir: delta >= 0 ? 1 : -1 }
          : s
      )
    );
  };

  const goToRoomSlide = (roomIdx: number, targetIdx: number) => {
    const total = rooms[roomIdx]?.gallery.length ?? 0;
    if (total <= 1) return;
    setSlideState((prev) =>
      prev.map((s, i) => {
        if (i !== roomIdx || s.idx === targetIdx) return s;
        return { idx: targetIdx, dir: targetIdx > s.idx ? 1 : -1 };
      })
    );
  };

  const activeSlideIdx = slideState[activeRoomIdx]?.idx ?? 0;

  // Pre-paint synchronously before Amenities dissolves away so there is zero black flash,
  // and wait until the iPad handoff finishes before starting Room 01's auto-slide timer.
  useEffect(() => {
    const syncPaint = (visible: boolean) => {
      if (stageRef.current) {
        stageRef.current.style.visibility = visible ? "visible" : "hidden";
      }
    };

    const syncInitial = () => {
      const revealed = prefersReducedMotion || document.body.dataset.roomsRevealed === "true";
      syncPaint(revealed);
      if (revealed) {
        setRoomsRevealed(true);
      }
    };
    const raf = requestAnimationFrame(syncInitial);

    const onPaint = (e: Event) => {
      const paint = Boolean((e as CustomEvent<{ paint?: boolean }>).detail?.paint);
      syncPaint(paint || prefersReducedMotion);
      if (paint) {
        setSlideState((prev) =>
          prev[0]?.idx === 0 && prev[0]?.dir === 1
            ? prev
            : prev.map((s, i) => (i === 0 ? { idx: 0, dir: 1 } : s))
        );
      }
    };

    const onRevealed = (e: Event) => {
      const next = Boolean((e as CustomEvent<{ revealed?: boolean }>).detail?.revealed);
      if (next) syncPaint(true);
      setRoomsRevealed(next);
      // Always start cleanly on photo 1 of A/C Double Bed when entering from the iPad
      setSlideState((prev) =>
        prev[0]?.idx === 0 && prev[0]?.dir === 1
          ? prev
          : prev.map((s, i) => (i === 0 ? { idx: 0, dir: 1 } : s))
      );
    };

    window.addEventListener("sujay:rooms-paint", onPaint);
    window.addEventListener("sujay:rooms-revealed", onRevealed);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("sujay:rooms-paint", onPaint);
      window.removeEventListener("sujay:rooms-revealed", onRevealed);
    };
  }, [prefersReducedMotion]);

  // Pause auto-slide when Rooms is scrolled off-screen
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const io = new IntersectionObserver(
      (entries) => setRoomInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.05 }
    );
    io.observe(track);
    return () => io.disconnect();
  }, []);

  // Auto-slide the active room's multiple photos smoothly (only AFTER iPad reveal completes!)
  useEffect(() => {
    if (prefersReducedMotion || !roomInView || !roomsRevealed || galleryRoom || sliderPaused) {
      return;
    }
    const activeTotal = rooms[activeRoomIdx]?.gallery.length ?? 0;
    if (activeTotal <= 1) return;

    const timer = window.setTimeout(() => {
      setSlideState((prev) =>
        prev.map((s, i) =>
          i === activeRoomIdx
            ? { idx: (s.idx + 1) % activeTotal, dir: 1 }
            : s
        )
      );
    }, SLIDE_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [
    activeRoomIdx,
    activeSlideIdx,
    roomInView,
    roomsRevealed,
    galleryRoom,
    sliderPaused,
    prefersReducedMotion,
    rooms,
  ]);

  // Pause Lenis scroll and enable keyboard arrows/Escape inside gallery modal
  useEffect(() => {
    if (!galleryRoom) return;
    lenis?.stop();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setGalleryRoom(null);
      } else if (e.key === "ArrowRight") {
        setGalleryDir(1);
        setGalleryIdx((prev) => (prev + 1) % galleryRoom.gallery.length);
      } else if (e.key === "ArrowLeft") {
        setGalleryDir(-1);
        setGalleryIdx(
          (prev) => (prev - 1 + galleryRoom.gallery.length) % galleryRoom.gallery.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [galleryRoom, lenis]);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track || prefersReducedMotion) return;

      const count = rooms.length;
      const segments = count - 1; // 3 curtain slides = ~4 screens total
      let lastActive = -1;

      const updateThumbs = (progress: number) => {
        const scaled = progress * segments;
        const activeIdx = Math.min(count - 1, Math.round(scaled));
        if (activeIdx !== lastActive) {
          lastActive = activeIdx;
          setActiveRoomIdx(activeIdx);
          thumbBtnRefs.current.forEach((btn, idx) => {
            if (btn) btn.dataset.active = idx === activeIdx ? "true" : "false";
          });
        }
        // Filling orange line on active thumbnail (pure scaleX, zero setState)
        thumbFillRefs.current.forEach((bar, idx) => {
          if (!bar) return;
          let fill = 0;
          if (idx < activeIdx) {
            fill = 0;
          } else if (idx === activeIdx) {
            if (idx < count - 1) {
              fill = Math.min(1, Math.max(0.18, scaled - (idx - 0.5)));
            } else {
              fill = 1;
            }
          }
          bar.style.transform = `scaleX(${fill.toFixed(3)})`;
        });
      };

      // Masked line-by-line split on each room title
      const lineSplits = titleRefs.current.map((h) => {
        if (!h) return null;
        return new SplitText(h, { type: "lines", mask: "lines" });
      });

      // Deterministic initial state
      rooms.forEach((_, i) => {
        const curtain = curtainRefs.current[i];
        const photo = photoRefs.current[i];
        const dim = dimRefs.current[i];
        const lines = (lineSplits[i]?.lines ?? []) as HTMLElement[];
        const meta = metaRefs.current[i];

        if (curtain) {
          gsap.set(curtain, {
            zIndex: i + 1,
            yPercent: i === 0 ? 0 : 100,
          });
        }
        if (photo) {
          gsap.set(photo, {
            scale: i === 0 ? 1.0 : 1.08,
            yPercent: 0,
          });
        }
        if (dim) {
          gsap.set(dim, { opacity: 0 });
        }
        if (lines.length) {
          gsap.set(lines, { yPercent: i === 0 ? 0 : 108, opacity: i === 0 ? 1 : 0 });
        }
        if (meta) {
          gsap.set(meta, { y: i === 0 ? 0 : 20, opacity: i === 0 ? 1 : 0 });
        }
      });

      updateThumbs(0);

      const isDesktopSnap = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
      let forcedVisible = false;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.7,
          invalidateOnRefresh: true,
          // Desktop mouse wheel gets gentle room snapping; mobile touch scrolls freely without yanking back up!
          ...(isDesktopSnap
            ? {
                snap: {
                  snapTo: Array.from({ length: count }, (_, idx) => idx / segments),
                  duration: { min: 0.28, max: 0.52 },
                  delay: 0.08,
                  ease: "power2.out",
                },
              }
            : {}),
          onEnter: () => {
            if (stageRef.current) stageRef.current.style.visibility = "visible";
            if (!forcedVisible) {
              forcedVisible = true;
              setRoomsRevealed(true);
            }
          },
          onEnterBack: () => {
            if (stageRef.current) stageRef.current.style.visibility = "visible";
            if (!forcedVisible) {
              forcedVisible = true;
              setRoomsRevealed(true);
            }
          },
          onLeaveBack: () => {
            forcedVisible = false;
          },
          onUpdate: (self) => {
            if (self.progress > 0.005) {
              if (stageRef.current) stageRef.current.style.visibility = "visible";
              if (!forcedVisible) {
                forcedVisible = true;
                setRoomsRevealed(true);
              }
            }
            updateThumbs(self.progress);
          },
        },
      });
      stRef.current = tl.scrollTrigger ?? null;

      // Subtle opening settle on Room 0 photo when scrolling begins
      if (photoRefs.current[0]) {
        tl.fromTo(
          photoRefs.current[0],
          { scale: 1.05 },
          { scale: 1.0, duration: 0.22, ease: "none" },
          0
        );
      }

      // Curtain transitions 0 -> 1 -> 2 -> 3
      for (let i = 1; i < count; i++) {
        const start = i - 1;
        const prevPhoto = photoRefs.current[i - 1];
        const prevDim = dimRefs.current[i - 1];
        const prevLines = (lineSplits[i - 1]?.lines ?? []) as HTMLElement[];
        const prevMeta = metaRefs.current[i - 1];

        const curtain = curtainRefs.current[i];
        const photo = photoRefs.current[i];
        const lines = (lineSplits[i]?.lines ?? []) as HTMLElement[];
        const meta = metaRefs.current[i];

        // Quiet outgoing copy early
        if (prevMeta) {
          tl.to(prevMeta, { opacity: 0, y: -12, duration: 0.24, ease: "power1.in" }, start);
        }
        if (prevLines.length) {
          tl.to(prevLines, { opacity: 0, yPercent: -24, duration: 0.26, ease: "power1.in" }, start);
        }

        // Old photo moves slower & dims slightly while covered by incoming curtain
        if (prevPhoto) {
          tl.to(prevPhoto, { yPercent: -16, duration: 1, ease: "none" }, start);
        }
        if (prevDim) {
          tl.to(prevDim, { opacity: 0.46, duration: 0.85, ease: "none" }, start);
        }

        // Incoming room curtain slides straight upward edge-to-edge
        if (curtain) {
          tl.to(curtain, { yPercent: 0, duration: 0.82, ease: "power2.inOut" }, start);
        }

        // Incoming photo settles gracefully from 1.08 -> 1.0 scale
        if (photo) {
          tl.to(photo, { scale: 1.0, duration: 0.96, ease: "power2.out" }, start + 0.04);
        }

        // Title rises line by line, then guests/price/buttons follow calmly
        if (lines.length) {
          tl.to(
            lines,
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.36,
              stagger: 0.07,
              ease: "power3.out",
            },
            start + 0.42
          );
        }
        if (meta) {
          tl.to(
            meta,
            { y: 0, opacity: 1, duration: 0.34, ease: "power2.out" },
            start + 0.56
          );
        }
      }
    },
    { scope: trackRef, dependencies: [prefersReducedMotion] }
  );

  const jumpToRoom = (index: number) => {
    const st = stRef.current;
    if (!st) return;
    const progress = index / (rooms.length - 1);
    scrollTo(st.start + (st.end - st.start) * progress, { duration: 0.95 });
  };

  const openGallery = (room: RoomData) => {
    setGalleryDir(1);
    setGalleryIdx(0);
    setGalleryRoom(room);
  };

  if (prefersReducedMotion) {
    return (
      <section
        id="rooms"
        className="w-full bg-[#14110F] text-[#FAF6F1]"
        aria-label="Rooms at Nayak's Sujay"
      >
        {rooms.map((room) => (
          <div
            key={room.id}
            className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden"
          >
            <Image
              src={room.image}
              alt={room.imageAlt}
              fill
              loading="lazy"
              quality={92}
              sizes="100vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{ background: room.atmosphere.overlay }}
            />
            <div className="relative z-10 max-w-2xl px-6 pb-14 md:px-12 lg:px-16">
              <h2 className="font-serif text-[clamp(2.8rem,6vw,5.4rem)] font-light leading-[0.98] text-[#FFFFFF]">
                {room.name}
              </h2>
              <div className="mt-5 flex flex-wrap items-center gap-5 font-sans text-xs tracking-[0.18em] text-[#FFFFFF]/85 uppercase">
                <span className="inline-flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 text-[#E3593C]" />
                  {room.capacity}
                </span>
                <span className="font-serif text-3xl font-light italic normal-case tracking-normal text-[#FFFFFF]">
                  {room.price}
                </span>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <MagneticButton
                  variant="orange"
                  size="md"
                  onClick={() => onSelectRoom?.(room)}
                >
                  Book
                </MagneticButton>
                <button
                  type="button"
                  onClick={() => openGallery(room)}
                  className="cursor-pointer border-b border-[#FFFFFF]/55 pb-1 font-sans text-[11px] font-medium tracking-[0.22em] text-[#FFFFFF] uppercase transition-colors hover:border-[#E3593C] hover:text-[#E3593C]"
                >
                  View details
                </button>
              </div>
            </div>
          </div>
        ))}
        <RoomGalleryModal
          room={galleryRoom}
          index={galleryIdx}
          direction={galleryDir}
          onChangeIndex={(nextIdx, dir) => {
            setGalleryDir(dir);
            setGalleryIdx(nextIdx);
          }}
          onClose={() => setGalleryRoom(null)}
          onBook={(room) => {
            setGalleryRoom(null);
            onSelectRoom?.(room);
          }}
        />
      </section>
    );
  }

  return (
    <>
      {/* Native sticky track with dynamic viewport height (h-[100dvh]):
          -mt-[100lvh] matches Amenities' 100lvh stage; stays hidden until Amenities finishes zooming
          so Rooms never peeks out beneath iOS Safari's collapsing URL bar! */}
      <div
        id="rooms"
        ref={trackRef}
        style={{ height: `${rooms.length * 100}svh` }}
        className="relative z-[35] -mt-[100lvh] w-full bg-[#14110F]"
      >
        <section
          ref={stageRef}
          style={{ visibility: "hidden" }}
          className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#14110F] text-[#FFFFFF]"
          aria-label="Rooms at Nayak's Sujay"
        >
        {/* Stacked Full-Screen Curtain Rooms (each room smoothly slides its own photos horizontally!) */}
        {rooms.map((room, i) => {
          const roomSlide = slideState[i] ?? { idx: 0, dir: 1 };
          const activePhoto = room.gallery[roomSlide.idx] ?? {
            src: room.image,
            alt: room.imageAlt,
            caption: "",
          };
          const hasMultiple = room.gallery.length > 1;
          const isAutoPlaying =
            hasMultiple &&
            i === activeRoomIdx &&
            roomInView &&
            roomsRevealed &&
            !galleryRoom &&
            !sliderPaused &&
            !prefersReducedMotion;
          const nextPhoto = hasMultiple
            ? room.gallery[(roomSlide.idx + 1) % room.gallery.length]
            : null;
          const prevPhoto =
            hasMultiple && room.gallery.length > 2
              ? room.gallery[
                  (roomSlide.idx - 1 + room.gallery.length) % room.gallery.length
                ]
              : null;

          return (
            <div
              key={room.id}
              ref={(el) => {
                curtainRefs.current[i] = el;
              }}
              onPointerDown={(e) => {
                if (!hasMultiple) return;
                swipeStartRef.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerCancel={() => {
                swipeStartRef.current = null;
              }}
              onPointerUp={(e) => {
                const start = swipeStartRef.current;
                swipeStartRef.current = null;
                if (!start || !hasMultiple) return;
                const dx = e.clientX - start.x;
                const dy = e.clientY - start.y;
                // Only slide horizontally if clearly a horizontal swipe (never hijacks vertical room scroll)
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                  stepRoomSlide(i, dx < 0 ? 1 : -1);
                }
              }}
              className="absolute inset-0 h-full w-full overflow-hidden bg-[#14110F] will-change-transform touch-pan-y"
            >
              {/* Full-bleed Smooth Horizontal Photo Slider */}
              <div
                ref={(el) => {
                  photoRefs.current[i] = el;
                }}
                className="absolute inset-0 h-full w-full overflow-hidden will-change-transform"
              >
                {/* Warm next/prev Next.js responsive image URLs so first slide never flashes blank */}
                {roomInView && i === activeRoomIdx && nextPhoto ? (
                  <Image
                    src={nextPhoto.src}
                    alt=""
                    aria-hidden="true"
                    fill
                    loading="eager"
                    quality={92}
                    sizes="100vw"
                    className="pointer-events-none object-cover object-center opacity-0"
                    draggable={false}
                  />
                ) : null}
                {roomInView && i === activeRoomIdx && prevPhoto ? (
                  <Image
                    src={prevPhoto.src}
                    alt=""
                    aria-hidden="true"
                    fill
                    loading="eager"
                    quality={92}
                    sizes="100vw"
                    className="pointer-events-none object-cover object-center opacity-0"
                    draggable={false}
                  />
                ) : null}
                <AnimatePresence initial={false} custom={roomSlide.dir}>
                  <motion.div
                    key={`${room.id}-slide-${roomSlide.idx}`}
                    custom={roomSlide.dir}
                    variants={photoSlideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="absolute inset-0 will-change-transform"
                  >
                    <Image
                      src={activePhoto.src}
                      alt={activePhoto.alt}
                      fill
                      loading={i === 0 ? "eager" : "lazy"}
                      quality={92}
                      sizes="100vw"
                      className="object-cover object-center"
                      draggable={false}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Soft permanent bottom-left legibility gradient */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(0deg, rgba(14,14,14,0.82) 0%, rgba(14,14,14,0.34) 40%, rgba(14,14,14,0.12) 100%)",
                }}
              />

              {/* Outgoing dim overlay (pure opacity) */}
              <div
                ref={(el) => {
                  dimRefs.current[i] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#0E0E0E] will-change-[opacity]"
              />

              {/* Always bottom-left room copy + subtle photo slide bars/arrows */}
              <div className="relative z-10 flex h-full w-full flex-col justify-end px-5 pb-[118px] sm:px-6 sm:pb-32 md:px-12 md:pb-36 lg:px-16 lg:pb-14">
                <div className="max-w-lg lg:max-w-[430px] xl:max-w-xl">
                  {hasMultiple ? (
                    <div
                      onMouseEnter={() => setSliderPaused(true)}
                      onMouseLeave={() => setSliderPaused(false)}
                      className="mb-4 flex items-center gap-3"
                    >
                      <div className="flex items-center gap-2">
                        {room.gallery.map((g, gIdx) => {
                          const isCurrent = gIdx === roomSlide.idx;
                          return (
                            <button
                              key={`${room.id}-bar-${gIdx}`}
                              type="button"
                              onClick={() => goToRoomSlide(i, gIdx)}
                              aria-label={`View photo ${gIdx + 1} of ${room.name}`}
                              className="group/bar cursor-pointer py-2 focus-visible:outline-[#E3593C]"
                            >
                              <span className="relative block h-[2px] w-7 overflow-hidden rounded-full bg-[#FFFFFF]/28 sm:w-9">
                                {isCurrent ? (
                                  <motion.span
                                    key={`${room.id}-fill-${roomSlide.idx}-${isAutoPlaying}`}
                                    initial={{ scaleX: isAutoPlaying ? 0 : 1 }}
                                    animate={{ scaleX: 1 }}
                                    transition={
                                      isAutoPlaying
                                        ? { duration: SLIDE_INTERVAL_MS / 1000, ease: "linear" }
                                        : { duration: 0.2 }
                                    }
                                    className="block h-full w-full origin-left bg-[#E3593C] will-change-transform"
                                  />
                                ) : null}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => stepRoomSlide(i, -1)}
                          aria-label={`Previous photo of ${room.name}`}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#FFFFFF]/28 bg-[#0E0E0E]/35 text-[#FFFFFF]/88 backdrop-blur-sm transition-colors hover:border-[#E3593C] hover:bg-[#E3593C] hover:text-[#FFFFFF]"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepRoomSlide(i, 1)}
                          aria-label={`Next photo of ${room.name}`}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#FFFFFF]/28 bg-[#0E0E0E]/35 text-[#FFFFFF]/88 backdrop-blur-sm transition-colors hover:border-[#E3593C] hover:bg-[#E3593C] hover:text-[#FFFFFF]"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : null}

                  <h2
                    ref={(el) => {
                      titleRefs.current[i] = el;
                    }}
                    className="font-serif text-[clamp(2.05rem,8.4vw,2.9rem)] font-light leading-[1.0] tracking-[-0.025em] text-[#FFFFFF] md:text-[clamp(2.4rem,4.9vw,5rem)] md:leading-[0.98]"
                  >
                    {room.name}
                  </h2>

                  <div
                    ref={(el) => {
                      metaRefs.current[i] = el;
                    }}
                    className="mt-5 flex flex-col gap-5 will-change-[transform,opacity]"
                  >
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                      <span className="inline-flex items-center gap-2 font-sans text-[11px] font-medium tracking-[0.2em] text-[#FFFFFF]/88 uppercase">
                        <Users
                          className="h-3.5 w-3.5 text-[#E3593C]"
                          strokeWidth={1.7}
                        />
                        {room.capacity}
                      </span>

                      <span
                        aria-hidden="true"
                        className="hidden h-3 w-px bg-[#FFFFFF]/30 sm:block"
                      />

                      <div className="flex items-baseline gap-2.5">
                        <span className="font-serif text-3xl font-light italic leading-none text-[#FFFFFF] md:text-4xl">
                          {room.price}
                        </span>
                        <span className="font-sans text-[10px] tracking-[0.2em] text-[#FFFFFF]/65 uppercase">
                          {room.priceNote}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-5">
                      <MagneticButton
                        variant="orange"
                        size="md"
                        onClick={() => onSelectRoom?.(room)}
                      >
                        Book
                      </MagneticButton>

                      <button
                        type="button"
                        onClick={() => openGallery(room)}
                        className="cursor-pointer border-b border-[#FFFFFF]/55 pb-1 font-sans text-[11px] font-medium tracking-[0.22em] text-[#FFFFFF] uppercase transition-colors duration-300 hover:border-[#E3593C] hover:text-[#E3593C] focus-visible:outline-[#E3593C]"
                      >
                        View details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Bottom-right: room thumbnails with names & filling orange line */}
        <nav
          aria-label="Room thumbnails"
          className="absolute right-[84px] bottom-[max(20px,env(safe-area-inset-bottom))] left-5 z-40 grid grid-cols-5 gap-1.5 sm:right-24 sm:bottom-6 sm:left-6 sm:gap-2 md:right-28 md:left-12 md:gap-2.5 lg:bottom-12 lg:left-auto lg:flex"
        >
          {rooms.map((room, i) => (
            <button
              key={room.id}
              ref={(el) => {
                thumbBtnRefs.current[i] = el;
              }}
              data-active={i === 0 ? "true" : "false"}
              type="button"
              onClick={() => jumpToRoom(i)}
              aria-label={`Jump to ${room.name}`}
              className="group/thumb relative flex cursor-pointer flex-col items-start text-left focus-visible:outline-[#E3593C] lg:w-[74px] xl:w-[100px]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1D1917] opacity-65 transition-opacity duration-300 group-hover/thumb:opacity-95 group-data-[active=true]/thumb:opacity-100">
                <Image
                  src={room.image}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </div>

              {/* Filling orange progress hairline */}
              <div
                aria-hidden="true"
                className="mt-1.5 h-[2px] w-full overflow-hidden bg-[#FFFFFF]/22"
              >
                <span
                  ref={(el) => {
                    thumbFillRefs.current[i] = el;
                  }}
                  className="block h-full w-full origin-left bg-[#E3593C] will-change-transform"
                  style={{ transform: i === 0 ? "scaleX(0.25)" : "scaleX(0)" }}
                />
              </div>

              <span className="mt-1.5 hidden truncate font-sans text-[9.5px] font-medium tracking-[0.14em] text-[#FFFFFF]/70 uppercase transition-colors group-hover/thumb:text-[#FFFFFF] group-data-[active=true]/thumb:text-[#FFFFFF] sm:block">
                {room.shortName}
              </span>
            </button>
          ))}
        </nav>
        </section>
      </div>

      {/* Smooth expanding room details & photo gallery */}
      <RoomGalleryModal
        room={galleryRoom}
        index={galleryIdx}
        direction={galleryDir}
        onChangeIndex={(nextIdx, dir) => {
          setGalleryDir(dir);
          setGalleryIdx(nextIdx);
        }}
        onClose={() => setGalleryRoom(null)}
        onBook={(room) => {
          setGalleryRoom(null);
          onSelectRoom?.(room);
        }}
      />
    </>
  );
}

interface RoomGalleryModalProps {
  room: RoomData | null;
  index: number;
  direction: number;
  onChangeIndex: (idx: number, dir: number) => void;
  onClose: () => void;
  onBook: (room: RoomData) => void;
}

function RoomGalleryModal({
  room,
  index,
  direction,
  onChangeIndex,
  onClose,
  onBook,
}: RoomGalleryModalProps) {
  return (
    <AnimatePresence>
      {room ? (
        <motion.div
          key="room-gallery-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-[220] flex items-center justify-center bg-[#0E0E0E]/92 p-4 backdrop-blur-md md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${room.name} gallery`}
        >
          <motion.div
            key={room.id}
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92svh] w-full max-w-[1280px] flex-col overflow-y-auto overscroll-contain bg-[#14110F] text-[#FAF6F1] shadow-2xl lg:grid lg:grid-cols-12 lg:overflow-hidden"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close room gallery"
              className="absolute top-4 right-4 z-30 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#FFFFFF]/25 bg-[#14110F]/70 text-[#FFFFFF] backdrop-blur-sm transition-colors hover:border-[#E3593C] hover:bg-[#E3593C]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Gallery Stage (smooth horizontal slide!) */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E0E0E] lg:col-span-8 lg:aspect-auto lg:min-h-[640px]">
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={`${room.id}-${index}`}
                  custom={direction}
                  variants={photoSlideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0 will-change-transform"
                >
                  <Image
                    src={room.gallery[index]?.src ?? room.image}
                    alt={room.gallery[index]?.alt ?? room.imageAlt}
                    fill
                    quality={92}
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Bottom caption + Prev/Next */}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-gradient-to-t from-[#0E0E0E]/85 to-transparent px-5 pt-12 pb-4 md:px-7">
                <span className="font-sans text-[11px] tracking-[0.18em] text-[#FFFFFF]/80 uppercase">
                  {room.gallery[index]?.caption}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeIndex(
                        (index - 1 + room.gallery.length) % room.gallery.length,
                        -1
                      )
                    }
                    aria-label="Previous photo"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#FFFFFF]/25 bg-[#0E0E0E]/55 text-[#FFFFFF] transition-colors hover:border-[#E3593C] hover:bg-[#E3593C]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeIndex((index + 1) % room.gallery.length, 1)
                    }
                    aria-label="Next photo"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#FFFFFF]/25 bg-[#0E0E0E]/55 text-[#FFFFFF] transition-colors hover:border-[#E3593C] hover:bg-[#E3593C]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Room Details Column */}
            <div className="flex flex-col justify-between gap-6 p-6 md:p-8 lg:col-span-4 lg:p-10">
              <div>
                <p className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#E3593C] uppercase">
                  {room.indexLabel} · {room.lightingLabel}
                </p>
                <h3 className="mt-3 font-serif text-4xl font-light leading-[1.02] text-[#FAF6F1]">
                  {room.name}
                </h3>

                <div className="my-6 h-px w-full bg-[#FAF6F1]/14" />

                <div className="space-y-2.5 font-sans text-xs tracking-[0.12em] text-[#FAF6F1]/78">
                  <p className="flex items-center justify-between">
                    <span className="uppercase text-[#FAF6F1]/50">Guests</span>
                    <span>{room.capacity}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="uppercase text-[#FAF6F1]/50">Rate</span>
                    <span className="font-serif text-2xl font-light italic text-[#E3593C]">
                      {room.price}
                    </span>
                  </p>
                </div>

                <ul className="mt-6 flex flex-wrap gap-2">
                  {room.highlights.map((h) => (
                    <li
                      key={h}
                      className="rounded-full border border-[#FAF6F1]/18 px-3 py-1 font-sans text-[10px] tracking-[0.16em] text-[#FAF6F1]/80 uppercase"
                    >
                      {h}
                    </li>
                  ))}
                </ul>

                {/* Thumbnail picker inside modal */}
                <div className="mt-7 grid grid-cols-3 gap-2">
                  {room.gallery.map((g, gIdx) => (
                    <button
                      key={g.src + gIdx}
                      type="button"
                      onClick={() => onChangeIndex(gIdx, gIdx > index ? 1 : -1)}
                      aria-label={`View photo ${gIdx + 1}`}
                      className={`relative aspect-[16/10] cursor-pointer overflow-hidden border transition-opacity ${
                        gIdx === index
                          ? "border-[#E3593C] opacity-100"
                          : "border-transparent opacity-55 hover:opacity-90"
                      }`}
                    >
                      <Image
                        src={g.src}
                        alt=""
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <MagneticButton
                  variant="orange"
                  size="md"
                  onClick={() => onBook(room)}
                >
                  Book room
                </MagneticButton>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer font-sans text-[11px] font-medium tracking-[0.2em] text-[#FAF6F1]/65 uppercase transition-colors hover:text-[#FAF6F1]"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
