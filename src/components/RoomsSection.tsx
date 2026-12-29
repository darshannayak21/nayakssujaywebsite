"use client";

import React, { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Users, Sun, Sunrise, Sunset, Moon } from "lucide-react";
import { SujayFlower } from "./SujayFlower";
import { MagneticButton } from "./MagneticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG, type RoomData } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface RoomsSectionProps {
  onSelectRoom?: (room: RoomData) => void;
}

const LIGHT_ICONS: Record<RoomData["lightingLabel"], React.ReactNode> = {
  MORNING: <Sunrise className="h-3.5 w-3.5 text-[#E3593C]" />,
  NOON: <Sun className="h-3.5 w-3.5 text-[#E3593C]" />,
  SUNSET: <Sunset className="h-3.5 w-3.5 text-[#E3593C]" />,
  NIGHT: <Moon className="h-3.5 w-3.5 text-[#E3593C]" />,
};

/**
 * 60fps Rooms Walkthrough:
 * - ZERO React state updates on scroll (updates dot `data-active` & light badge text imperatively).
 * - Animates strictly `transform` and `opacity` (no animated blurs/shadows).
 * - Uses `useGSAP` for clean ScrollTrigger disposal.
 */
export function RoomsSection({ onSelectRoom }: RoomsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const roomWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leftDoorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rightDoorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const giantNameRefs = useRef<(HTMLDivElement | null)[]>([]);
  const metaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nextDoorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const { scrollTo, prefersReducedMotion } = useSmoothScroll();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion) return;

      const total = SITE_CONFIG.rooms.length;
      let lastIdx = -1;

      const updateActiveUI = (idx: number) => {
        if (idx === lastIdx) return;
        lastIdx = idx;
        dotRefs.current.forEach((btn, bIdx) => {
          if (btn) btn.dataset.active = bIdx === idx ? "true" : "false";
        });
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: `+=${total * 125}%`,
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(total - 1, Math.floor(self.progress * total));
            updateActiveUI(idx);
          },
        },
      });
      stRef.current = tl.scrollTrigger ?? null;
      updateActiveUI(0);

      SITE_CONFIG.rooms.forEach((_, i) => {
        const start = i / total;
        const dur = 1 / total;
        const wrap = roomWrapRefs.current[i];
        const leftDoor = leftDoorRefs.current[i];
        const rightDoor = rightDoorRefs.current[i];
        const photo = photoRefs.current[i];
        const giantName = giantNameRefs.current[i];
        const meta = metaRefs.current[i];
        const nextDoor = nextDoorRefs.current[i];

        if (!wrap) return;

        gsap.set(wrap, { autoAlpha: i === 0 ? 1 : 0, zIndex: total - i });
        if (leftDoor) gsap.set(leftDoor, { rotateY: 0, transformOrigin: "left center" });
        if (rightDoor) gsap.set(rightDoor, { rotateY: 0, transformOrigin: "right center" });
        if (photo) gsap.set(photo, { scale: 1.15, yPercent: 0 });
        if (giantName) gsap.set(giantName, { yPercent: 22, opacity: 0, scale: 0.96 });
        if (meta) gsap.set(meta, { y: 36, opacity: 0 });
        if (nextDoor) gsap.set(nextDoor, { scale: 0.65, opacity: 0 });

        if (i > 0) {
          tl.to(wrap, { autoAlpha: 1, duration: dur * 0.12, ease: "none" }, start - dur * 0.04);
        }

        if (leftDoor) {
          tl.to(leftDoor, { rotateY: -108, opacity: 0.15, duration: dur * 0.36, ease: "power2.inOut" }, start + dur * 0.04);
        }
        if (rightDoor) {
          tl.to(rightDoor, { rotateY: 108, opacity: 0.15, duration: dur * 0.36, ease: "power2.inOut" }, start + dur * 0.04);
        }
        if (photo) {
          tl.to(photo, { scale: 1.0, yPercent: -2, duration: dur * 0.72, ease: "power1.out" }, start + dur * 0.05);
        }
        if (giantName) {
          tl.to(giantName, { yPercent: 0, opacity: 1, scale: 1, duration: dur * 0.28, ease: "power3.out" }, start + dur * 0.2);
          tl.to(giantName, { yPercent: -12, opacity: 0, duration: dur * 0.22, ease: "power2.in" }, start + dur * 0.72);
        }
        if (meta) {
          tl.to(meta, { y: 0, opacity: 1, duration: dur * 0.25, ease: "power3.out" }, start + dur * 0.26);
          tl.to(meta, { y: -20, opacity: 0, duration: dur * 0.2, ease: "power2.in" }, start + dur * 0.74);
        }
        if (nextDoor && i < total - 1) {
          tl.to(nextDoor, { scale: 1, opacity: 1, duration: dur * 0.22, ease: "power2.out" }, start + dur * 0.56);
          tl.to(nextDoor, { scale: 4.2, opacity: 0, duration: dur * 0.24, ease: "power2.in" }, start + dur * 0.76);
        }
        if (i < total - 1) {
          tl.to(wrap, { autoAlpha: 0, duration: dur * 0.14, ease: "none" }, start + dur * 0.9);
        }
      });
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  const jumpToRoom = (index: number) => {
    const st = stRef.current;
    if (!st) return;
    const targetProgress = (index + 0.44) / SITE_CONFIG.rooms.length;
    scrollTo(st.start + (st.end - st.start) * targetProgress, { duration: 1.05 });
  };

  if (prefersReducedMotion) {
    return (
      <section
        id="rooms"
        className="w-full bg-[#FFFFFF] px-5 py-20 text-[#0E0E0E] md:px-12"
        aria-label="Rooms at Nayak's Sujay"
      >
        <div className="mx-auto max-w-[1400px] space-y-16">
          {SITE_CONFIG.rooms.map((room) => (
            <div
              key={room.id}
              className="grid grid-cols-1 gap-8 border-t border-[#0E0E0E]/15 pt-10 md:grid-cols-12"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-tr-[28%] rounded-bl-[28%] md:col-span-7">
                <Image src={room.image} alt={room.imageAlt} fill loading="lazy" className="object-cover" />
              </div>
              <div className="flex flex-col justify-between gap-4 md:col-span-5">
                <div>
                  <span className="font-sans text-[10px] tracking-[0.24em] text-[#E3593C] uppercase">
                    {room.indexLabel} · {room.lightingLabel}
                  </span>
                  <h2 className="mt-2 font-serif text-4xl font-light">{room.name}</h2>
                  <p className="mt-2 font-sans text-sm text-[#0E0E0E]/70">{room.capacity}</p>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-serif text-3xl italic text-[#E3593C]">{room.price}</span>
                  <MagneticButton variant="dark" size="sm" onClick={() => onSelectRoom?.(room)}>
                    Book Room
                  </MagneticButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      id="rooms"
      ref={sectionRef}
      className="relative h-[100svh] w-full overflow-hidden bg-[#0E0E0E] text-[#FFFFFF]"
      aria-label="Rooms — Walk through the doors"
    >
      {/* Section label pills removed per cleanup request */}

      <nav
        aria-label="Room selector"
        className="absolute top-1/2 right-4 z-50 flex -translate-y-1/2 flex-col items-end gap-4 md:right-8"
      >
        {SITE_CONFIG.rooms.map((room, i) => (
          <button
            key={room.id}
            ref={(el) => {
              dotRefs.current[i] = el;
            }}
            data-active={i === 0 ? "true" : "false"}
            type="button"
            onClick={() => jumpToRoom(i)}
            aria-label={`Jump to ${room.name}`}
            className="group/dot flex items-center gap-3 focus-visible:outline-[#E3593C]"
          >
            <span className="pointer-events-none hidden translate-x-2 rounded-full border border-[#FFFFFF]/20 bg-[#0E0E0E]/90 px-3 py-1 font-sans text-[10px] tracking-[0.18em] text-[#FFFFFF] uppercase opacity-0 transition-[opacity,transform] duration-200 group-hover/dot:translate-x-0 group-hover/dot:opacity-100 group-data-[active=true]/dot:translate-x-0 group-data-[active=true]/dot:opacity-100 md:inline-block">
              {room.indexLabel} · {room.shortName}
            </span>
            <span className="block h-2.5 w-2.5 rounded-full border border-[#FFFFFF]/65 bg-[#0E0E0E]/60 transition-[transform,background-color,border-color] duration-200 group-hover/dot:border-[#E3593C] group-data-[active=true]/dot:scale-125 group-data-[active=true]/dot:border-[#E3593C] group-data-[active=true]/dot:bg-[#E3593C]" />
          </button>
        ))}
      </nav>

      <div className="relative h-full w-full" style={{ perspective: "1400px" }}>
        {SITE_CONFIG.rooms.map((room, i) => (
          <div
            key={room.id}
            ref={(el) => {
              roomWrapRefs.current[i] = el;
            }}
            style={{ backgroundColor: room.atmosphere.bg }}
            className="absolute inset-0 h-full w-full overflow-hidden"
          >
            <div
              ref={(el) => {
                photoRefs.current[i] = el;
              }}
              className="absolute inset-0 will-change-transform"
            >
              <Image
                src={room.image}
                alt={room.imageAlt}
                fill
                loading={i === 0 ? "eager" : "lazy"}
                sizes="100vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: room.atmosphere.overlay }}
              />
            </div>

            <div
              ref={(el) => {
                giantNameRefs.current[i] = el;
              }}
              className="pointer-events-none absolute inset-x-0 top-[22%] z-10 flex justify-center px-4 text-center will-change-transform md:top-[20%]"
            >
              <h2 className="font-serif text-[clamp(3.2rem,10.5vw,9.5rem)] font-light leading-[0.88] tracking-[-0.03em] text-[#FFFFFF]/92">
                {room.name}
              </h2>
            </div>

            {i < SITE_CONFIG.rooms.length - 1 ? (
              <div
                ref={(el) => {
                  nextDoorRefs.current[i] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 z-20 flex h-44 w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-tl-none rounded-tr-[42%] rounded-br-none rounded-bl-[42%] border border-[#FFFFFF]/55 bg-[#0E0E0E]/75 will-change-transform md:h-56 md:w-40"
              >
                <SujayFlower size={26} color="#E3593C" />
                <span className="mt-2 font-sans text-[9px] tracking-[0.24em] text-[#FFFFFF]/80 uppercase">
                  Next Door
                </span>
              </div>
            ) : null}

            <div
              ref={(el) => {
                metaRefs.current[i] = el;
              }}
              className="absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-5 px-5 pb-10 md:flex-row md:items-end md:px-10 md:pb-12 lg:px-14 will-change-transform"
            >
              <div className="max-w-xl">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFFFFF]/25 bg-[#0E0E0E]/75 px-3 py-1 font-sans text-[10px] font-medium tracking-[0.22em] text-[#FFFFFF] uppercase">
                    {LIGHT_ICONS[room.lightingLabel]}
                    {room.indexLabel} · {room.lightingLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFFFFF]/25 bg-[#0E0E0E]/75 px-3 py-1 font-sans text-[10px] tracking-[0.16em] text-[#FFFFFF]/90 uppercase">
                    <Users className="h-3 w-3 text-[#E3593C]" />
                    {room.capacity}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {room.highlights.map((item) => (
                    <span
                      key={item}
                      className="font-sans text-[11px] tracking-[0.1em] text-[#FFFFFF]/85 after:ml-2 after:text-[#E3593C] after:content-['•'] last:after:content-none"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <p className="mt-2 font-sans text-[10px] tracking-[0.12em] text-[#FFFFFF]/55 uppercase">
                  {room.placeholderNote}
                </p>
              </div>

              <div className="flex items-end gap-6">
                <div className="text-left md:text-right">
                  <p className="font-sans text-[10px] tracking-[0.22em] text-[#FFFFFF]/70 uppercase">
                    {room.priceNote}
                  </p>
                  <p className="font-serif text-4xl font-light italic text-[#FFFFFF] md:text-5xl">
                    {room.price}
                  </p>
                </div>

                <MagneticButton
                  variant="orange"
                  size="md"
                  onClick={() => onSelectRoom?.(room)}
                >
                  Book
                </MagneticButton>
              </div>
            </div>

            <div
              className="pointer-events-none absolute inset-0 z-30 flex"
              style={{ perspective: "1800px" }}
              aria-hidden="true"
            >
              <div
                ref={(el) => {
                  leftDoorRefs.current[i] = el;
                }}
                style={{
                  backgroundColor: room.atmosphere.doorBg,
                  borderRight: `2px solid ${room.atmosphere.doorAccent}`,
                }}
                className="relative flex h-full w-1/2 items-center justify-end overflow-hidden pr-5 will-change-transform md:pr-10"
              >
                <div className="pointer-events-none absolute inset-6 rounded-tl-none rounded-tr-[42%] rounded-br-none rounded-bl-none border border-[#E3593C]/35 md:inset-12" />
                <div className="relative z-10 flex flex-col items-end text-right">
                  <span
                    className={`font-sans text-[10px] tracking-[0.28em] uppercase ${
                      room.atmosphere.doorBg === "#FFFFFF"
                        ? "text-[#0E0E0E]/60"
                        : "text-[#FFFFFF]/70"
                    }`}
                  >
                    Room {room.indexLabel}
                  </span>
                  <span
                    className={`mt-2 font-serif text-[clamp(2rem,5vw,4.6rem)] font-light leading-none ${
                      room.atmosphere.doorBg === "#FFFFFF"
                        ? "text-[#0E0E0E]"
                        : "text-[#FFFFFF]"
                    }`}
                  >
                    {room.shortName.split(" ")[0]}
                  </span>
                </div>
                <span className="ml-4 h-24 w-1.5 rounded-full bg-[#E3593C] md:ml-8 md:h-32" />
              </div>

              <div
                ref={(el) => {
                  rightDoorRefs.current[i] = el;
                }}
                style={{
                  backgroundColor: room.atmosphere.doorBg,
                  borderLeft: `2px solid ${room.atmosphere.doorAccent}`,
                }}
                className="relative flex h-full w-1/2 items-center justify-start overflow-hidden pl-5 will-change-transform md:pl-10"
              >
                <div className="pointer-events-none absolute inset-6 rounded-tl-[42%] rounded-tr-none rounded-br-none rounded-bl-none border border-[#E3593C]/35 md:inset-12" />
                <span className="mr-4 h-24 w-1.5 rounded-full bg-[#E3593C] md:mr-8 md:h-32" />
                <div className="relative z-10 flex flex-col items-start text-left">
                  <span
                    className={`font-sans text-[10px] tracking-[0.28em] uppercase ${
                      room.atmosphere.doorBg === "#FFFFFF"
                        ? "text-[#0E0E0E]/60"
                        : "text-[#FFFFFF]/70"
                    }`}
                  >
                    {room.lightingLabel}
                  </span>
                  <span
                    className={`mt-2 font-serif text-[clamp(2rem,5vw,4.6rem)] font-light italic leading-none ${
                      room.atmosphere.doorBg === "#FFFFFF"
                        ? "text-[#E3593C]"
                        : room.atmosphere.doorBg === "#E3593C"
                          ? "text-[#0E0E0E]"
                          : "text-[#E3593C]"
                    }`}
                  >
                    {room.price}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
