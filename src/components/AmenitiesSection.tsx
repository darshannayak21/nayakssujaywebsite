"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Car,
  ArrowUpDown,
  ShieldCheck,
  Wind,
  Sparkles,
  Wifi,
  Droplets,
  Zap,
  Users,
  DoorOpen,
} from "lucide-react";
import { SujayFlower } from "./SujayFlower";
import { PetalDivider } from "./PetalDivider";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface FloorSpec {
  code: string;
  title: string;
  note: string;
  items: { icon: React.ReactNode; label: string }[];
  image?: string;
}

const FLOORS: FloorSpec[] = [
  {
    code: "B1",
    title: "Underground parking",
    note: "Rare in Murdeshwar, no hunting for a spot.",
    items: [{ icon: <Car className="h-4 w-4" strokeWidth={1.5} />, label: "Covered basement bays" }],
  },
  {
    code: "G",
    title: "Reception & Lift",
    note: "Step straight in from parking with ease.",
    items: [
      { icon: <ArrowUpDown className="h-4 w-4" strokeWidth={1.5} />, label: "Lift" },
      { icon: <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />, label: "Safe and secure" },
    ],
  },
  {
    code: "01",
    title: "First Floor",
    note: "Calm, cool interiors built for rest.",
    items: [
      { icon: <Wind className="h-4 w-4" strokeWidth={1.5} />, label: "AC rooms" },
      { icon: <Sparkles className="h-4 w-4" strokeWidth={1.5} />, label: "Clean and comfortable" },
      { icon: <Wifi className="h-4 w-4" strokeWidth={1.5} />, label: "Free WiFi" },
    ],
    image: "/images/room-double-morning.webp",
  },
  {
    code: "02",
    title: "Second Floor",
    note: "Round-the-clock essentials, quietly handled.",
    items: [
      { icon: <Droplets className="h-4 w-4" strokeWidth={1.5} />, label: "24/7 hot water" },
      { icon: <Zap className="h-4 w-4" strokeWidth={1.5} />, label: "24 hour electricity" },
    ],
    image: "/images/room-fourbed-sunset.webp",
  },
  {
    code: "03",
    title: "Third Floor",
    note: "Space for families and sea-breeze evenings.",
    items: [
      { icon: <Users className="h-4 w-4" strokeWidth={1.5} />, label: "Family friendly" },
      { icon: <DoorOpen className="h-4 w-4" strokeWidth={1.5} />, label: "Balcony" },
    ],
    image: "/images/room-deluxe-noon.webp",
  },
  {
    code: "T",
    title: "Four ways to stay",
    note: "Choose the space that suits your stay.",
    items: [
      { icon: <SujayFlower size={14} color="#E3593C" />, label: "A/C Double Bed" },
      { icon: <SujayFlower size={14} color="#E3593C" />, label: "A/C Deluxe with Balcony" },
      { icon: <SujayFlower size={14} color="#E3593C" />, label: "A/C Four Bed" },
      { icon: <SujayFlower size={14} color="#E3593C" />, label: "A/C Suite" },
    ],
    image: "/images/room-suite-night.webp",
  },
];

/**
 * AMENITIES — "Ride the lift"
 * Restrained architectural line cutaway matching the About section:
 * - Pure #FFFFFF, #0E0E0E, and #E3593C palette, thin 1px consistent strokes, generous space.
 * - Pinned desktop cutaway: lift glides smoothly B1 -> T, active floor softly illuminated,
 *   subtle car entry (B1), gentle steam (F2), light beam (F2), balcony doors opening (F3),
 *   and lift doors sliding apart at Terrace directly into Rooms.
 * - Clean vertical architectural stack on mobile.
 */
export function AmenitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const floorRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const floorRectRefs = useRef<(SVGRectElement | null)[]>([]);
  const liftCarRef = useRef<SVGGElement>(null);
  const floorCodeRef = useRef<HTMLSpanElement>(null);
  const floorTitleRef = useRef<HTMLHeadingElement>(null);
  const carLineRef = useRef<SVGGElement>(null);
  const steamGroupRef = useRef<SVGGElement>(null);
  const lightWashRef = useRef<SVGRectElement>(null);
  const doorLeftRef = useRef<SVGLineElement>(null);
  const doorRightRef = useRef<SVGLineElement>(null);
  const liftDoorLRef = useRef<HTMLDivElement>(null);
  const liftDoorRRef = useRef<HTMLDivElement>(null);
  const photoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const { prefersReducedMotion } = useSmoothScroll();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const total = FLOORS.length; // 6 levels: index 0 (B1 bottom) .. 5 (T top)
        const shaftBottomY = 448;
        const shaftStep = 74;
        let lastIdx = -1;

        const setActiveFloor = (idx: number) => {
          if (idx === lastIdx) return;
          lastIdx = idx;
          if (floorCodeRef.current) floorCodeRef.current.textContent = FLOORS[idx].code;
          if (floorTitleRef.current) floorTitleRef.current.textContent = FLOORS[idx].title;
          floorRowRefs.current.forEach((el, i) => {
            if (el) el.dataset.active = i === idx ? "true" : "false";
          });
          floorRectRefs.current.forEach((el, i) => {
            if (el) el.style.opacity = i === idx ? "0.08" : "0";
          });
          photoRefs.current.forEach((el, i) => {
            if (el) el.dataset.active = i === idx ? "true" : "false";
          });
        };

        // Initial states
        gsap.set(liftCarRef.current, { y: 0 });
        gsap.set(carLineRef.current, { x: -46, opacity: 0.25 });
        gsap.set(steamGroupRef.current, { y: 8, opacity: 0 });
        gsap.set(lightWashRef.current, { opacity: 0 });
        gsap.set(liftDoorLRef.current, { xPercent: -100 });
        gsap.set(liftDoorRRef.current, { xPercent: 100 });
        setActiveFloor(0);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=380%",
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = Math.min(0.999, Math.max(0, self.progress / 0.88));
              const idx = Math.min(total - 1, Math.floor(p * total));
              setActiveFloor(idx);
            },
          },
        });

        // Lift car glides steadily upward B1 -> T (no bounce, calm architectural motion)
        tl.to(
          liftCarRef.current,
          {
            y: -(total - 1) * shaftStep,
            ease: "none",
            duration: 0.88,
          },
          0
        );

        // Floor B1 (0.00 -> 0.16): Minimal single-line car glides gently into basement bay
        tl.to(
          carLineRef.current,
          { x: 0, opacity: 1, duration: 0.12, ease: "power2.out" },
          0.02
        );

        // Floor 2 (0.44 -> 0.62): Subtle steam lines rise & soft electricity light switches on
        tl.to(
          steamGroupRef.current,
          { y: -6, opacity: 0.9, duration: 0.12, ease: "power1.out" },
          0.46
        );
        tl.to(
          lightWashRef.current,
          { opacity: 0.24, duration: 0.08, ease: "power1.out" },
          0.5
        );

        // Floor 3 (0.60 -> 0.78): Balcony doors slide gently apart toward the sea horizon
        tl.to(
          doorLeftRef.current,
          { attr: { x2: 320 }, duration: 0.1, ease: "power2.out" },
          0.64
        );
        tl.to(
          doorRightRef.current,
          { attr: { x2: 392 }, duration: 0.1, ease: "power2.out" },
          0.64
        );

        // Final exit (0.88 -> 1.00): Elegant lift doors slide closed-then-apart into Rooms
        tl.to(
          liftDoorLRef.current,
          { xPercent: 0, duration: 0.05, ease: "power2.inOut" },
          0.88
        );
        tl.to(
          liftDoorRRef.current,
          { xPercent: 0, duration: 0.05, ease: "power2.inOut" },
          0.88
        );
        tl.to(
          liftDoorLRef.current,
          { xPercent: -100, duration: 0.06, ease: "power2.out" },
          0.94
        );
        tl.to(
          liftDoorRRef.current,
          { xPercent: 100, duration: 0.06, ease: "power2.out" },
          0.94
        );

        // Keep reference shaftBottomY used clearly
        void shaftBottomY;
      });
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <section
      id="amenities"
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-[#FFFFFF] text-[#0E0E0E]"
      aria-labelledby="amenities-heading"
    >
      {/* Subtle architectural curtain doors opening right into Rooms at Terrace */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 hidden lg:block"
        style={{ display: "none" }}
      />

      {/* Desktop Pinned Architectural Section Cutaway */}
      <div className="editorial-grid-light relative mx-auto hidden h-[100svh] max-w-[1600px] flex-col justify-between px-10 pt-24 pb-10 lg:flex lg:px-14">
        {/* Local subtle lift-door reveal panels scoped inside section */}
        <div
          ref={liftDoorLRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2 border-r border-[#E3593C] bg-[#0E0E0E] will-change-transform"
        />
        <div
          ref={liftDoorRRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-30 w-1/2 border-l border-[#E3593C] bg-[#0E0E0E] will-change-transform"
        />

        {/* Quiet Top Row */}
        <div className="flex items-end justify-between gap-8 border-b border-[#0E0E0E]/12 pb-6">
          <div>
            <p className="font-sans text-[10px] font-semibold tracking-[0.26em] text-[#E3593C] uppercase">
              02 — Amenities
            </p>
            <h2
              id="amenities-heading"
              className="mt-2 font-serif text-[clamp(2.4rem,4vw,3.9rem)] font-light leading-[1.02] tracking-[-0.02em] text-[#0E0E0E]"
            >
              Everything,{" "}
              <span className="italic text-[#E3593C]">taken care of.</span>
            </h2>
          </div>

          {/* Minimal Floor Indicator */}
          <div className="flex items-center gap-4 border-l border-[#0E0E0E]/15 pl-6">
            <span className="font-sans text-[10px] tracking-[0.22em] text-[#0E0E0E]/50 uppercase">
              Floor
            </span>
            <span
              ref={floorCodeRef}
              className="font-serif text-4xl font-light text-[#E3593C] tabular-nums"
            >
              B1
            </span>
            <h3
              ref={floorTitleRef}
              className="hidden font-sans text-xs font-medium tracking-[0.16em] text-[#0E0E0E]/75 uppercase xl:block"
            >
              Underground parking
            </h3>
          </div>
        </div>

        {/* Main 12-Col Architectural Cutaway + Active Floor Details */}
        <div className="grid flex-1 grid-cols-12 items-center gap-10 py-6">
          {/* LEFT (Cols 1-6): Architect's Thin-Line Elevation Cutaway */}
          <div className="col-span-6 flex items-center justify-center">
            <svg
              viewBox="0 0 460 520"
              className="h-auto max-h-[64svh] w-full max-w-[520px]"
              fill="none"
              role="img"
              aria-label="Architectural cutaway section of Nayak's Sujay showing levels B1 through Terrace"
            >
              {/* Building outer thin hairline shell */}
              <rect
                x="62"
                y="40"
                width="350"
                height="444"
                stroke="#0E0E0E"
                strokeWidth="1.25"
              />

              {/* Ground datum line extending cleanly */}
              <line
                x1="16"
                y1="410"
                x2="444"
                y2="410"
                stroke="#0E0E0E"
                strokeWidth="1"
                strokeDasharray="3 4"
                opacity="0.45"
              />

              {/* Central Lift Shaft guide rails */}
              <line x1="210" y1="40" x2="210" y2="484" stroke="#0E0E0E" strokeWidth="1" opacity="0.28" />
              <line x1="264" y1="40" x2="264" y2="484" stroke="#0E0E0E" strokeWidth="1" opacity="0.28" />

              {/* Soft light wash on Floor 2 (electricity switches on) */}
              <rect
                ref={lightWashRef}
                x="63"
                y="188"
                width="348"
                height="74"
                fill="#E3593C"
                opacity="0"
              />

              {/* Six floor slabs (B1 bottom index 0 .. T top index 5) */}
              {FLOORS.map((floor, idx) => {
                const yTop = 410 - idx * 74;
                return (
                  <g key={floor.code}>
                    {/* Horizontal slab line */}
                    <line
                      x1="62"
                      y1={yTop + 74}
                      x2="412"
                      y2={yTop + 74}
                      stroke="#0E0E0E"
                      strokeWidth="1"
                      opacity="0.25"
                    />
                    {/* Minimal floor code on left architectural margin */}
                    <text
                      x="38"
                      y={yTop + 42}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#0E0E0E"
                      opacity="0.55"
                      fontFamily="var(--font-jakarta), sans-serif"
                      letterSpacing="1.5"
                    >
                      {floor.code}
                    </text>

                    {/* Active floor subtle architectural light wash */}
                    <rect
                      ref={(el) => {
                        floorRectRefs.current[idx] = el;
                      }}
                      x="63"
                      y={yTop + 1}
                      width="348"
                      height="72"
                      fill="#E3593C"
                      style={{
                        opacity: idx === 0 ? 0.08 : 0,
                        transition: "opacity 0.35s ease-out",
                      }}
                    />
                  </g>
                );
              })}

              {/* Minimal single-line car gliding into Basement (B1) */}
              <g ref={carLineRef}>
                <path
                  d="M108 468 L116 456 L154 456 L166 468 L178 468 L178 476 L102 476 L102 468 Z"
                  stroke="#E3593C"
                  strokeWidth="1.25"
                  fill="none"
                />
                <circle cx="118" cy="476" r="4" stroke="#E3593C" strokeWidth="1.25" fill="#FFFFFF" />
                <circle cx="162" cy="476" r="4" stroke="#E3593C" strokeWidth="1.25" fill="#FFFFFF" />
              </g>

              {/* Refined steam lines on Floor 2 (24/7 hot water) */}
              <g ref={steamGroupRef} stroke="#E3593C" strokeWidth="1.2" opacity="0">
                <path d="M126 244 C122 232 130 226 126 216" />
                <path d="M138 244 C134 232 142 226 138 216" />
                <path d="M150 244 C146 232 154 226 150 216" />
              </g>

              {/* Minimal Balcony Doors opening on Floor 3 */}
              <g stroke="#0E0E0E" strokeWidth="1.25">
                <line ref={doorLeftRef} x1="306" y1="128" x2="356" y2="128" />
                <line ref={doorRightRef} x1="406" y1="128" x2="356" y2="128" />
                <rect x="306" y="128" width="100" height="58" stroke="#0E0E0E" strokeOpacity="0.28" strokeWidth="1" fill="none" />
              </g>

              {/* Minimal Terrace roof parapet & horizon line */}
              <line x1="62" y1="40" x2="412" y2="40" stroke="#E3593C" strokeWidth="1.5" />
              <line x1="312" y1="22" x2="394" y2="22" stroke="#E3593C" strokeWidth="1" opacity="0.5" />

              {/* Moving Lift Cabin */}
              <g ref={liftCarRef} className="will-change-transform">
                <rect
                  x="215"
                  y="418"
                  width="44"
                  height="60"
                  fill="#0E0E0E"
                  stroke="#E3593C"
                  strokeWidth="1.25"
                />
                <line x1="237" y1="418" x2="237" y2="478" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
                <circle cx="237" cy="410" r="2.5" fill="#E3593C" />
              </g>
            </svg>
          </div>

          {/* RIGHT (Cols 7-12): Floor List + Active Amenity Detail & Optional Real Photo */}
          <div className="col-span-6 flex h-full max-h-[64svh] flex-col justify-between gap-6">
            {/* Refined Floor Selector List */}
            <div className="divide-y divide-[#0E0E0E]/12 border-y border-[#0E0E0E]/12">
              {FLOORS.slice()
                .reverse()
                .map((floor, revIdx) => {
                  const origIdx = FLOORS.length - 1 - revIdx;
                  return (
                    <div
                      key={floor.code}
                      ref={(el) => {
                        floorRowRefs.current[origIdx] = el;
                      }}
                      data-active={origIdx === 0 ? "true" : "false"}
                      className="group/fl flex items-center justify-between gap-6 py-3.5 transition-opacity duration-300 opacity-35 data-[active=true]:opacity-100"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="w-7 font-serif text-lg italic text-[#E3593C]">
                          {floor.code}
                        </span>
                        <div>
                          <p className="font-serif text-2xl font-light text-[#0E0E0E]">
                            {floor.title}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#0E0E0E]/60">
                            {floor.note}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-3 text-[#0E0E0E]/85">
                        {floor.items.map((item) => (
                          <span
                            key={item.label}
                            className="inline-flex items-center gap-1.5 font-sans text-[10px] font-medium tracking-[0.12em] uppercase"
                          >
                            <span className="text-[#E3593C]">{item.icon}</span>
                            {item.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Subtle Active Floor Photo Preview (single crisp frame, opacity swap only) */}
            <div className="relative h-36 w-full overflow-hidden border border-[#0E0E0E]/10 bg-[#0E0E0E]/5">
              {FLOORS.map((floor, idx) =>
                floor.image ? (
                  <div
                    key={floor.code}
                    ref={(el) => {
                      photoRefs.current[idx] = el;
                    }}
                    data-active={idx === 2 ? "true" : "false"}
                    className="absolute inset-0 opacity-0 transition-opacity duration-500 data-[active=true]:opacity-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={floor.image}
                      alt={floor.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    key={floor.code}
                    ref={(el) => {
                      photoRefs.current[idx] = el;
                    }}
                    data-active={idx === 0 ? "true" : "false"}
                    className="absolute inset-0 flex items-center justify-between px-6 opacity-0 transition-opacity duration-500 data-[active=true]:opacity-100"
                  >
                    <span className="font-serif text-xl italic text-[#0E0E0E]/75">
                      {floor.note}
                    </span>
                    <SujayFlower size={28} color="#E3593C" />
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Clean Vertical Stack */}
      <div className="mx-auto max-w-2xl px-5 py-20 lg:hidden">
        <PetalDivider
          theme="light"
          labelLeft="02 — AMENITIES"
          className="mb-10"
        />
        <h2 className="font-serif text-[clamp(2.2rem,8vw,3.4rem)] font-light leading-[1.06] text-[#0E0E0E]">
          Everything,{" "}
          <span className="italic text-[#E3593C]">taken care of.</span>
        </h2>

        <div className="mt-10 divide-y divide-[#0E0E0E]/12 border-y border-[#0E0E0E]/12">
          {FLOORS.map((floor) => (
            <div key={floor.code} className="py-6">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-xl italic text-[#E3593C]">
                  {floor.code}
                </span>
                <h3 className="font-serif text-2xl font-light text-[#0E0E0E]">
                  {floor.title}
                </h3>
              </div>
              <p className="mt-1.5 pl-9 font-sans text-xs text-[#0E0E0E]/65">
                {floor.note}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 pl-9">
                {floor.items.map((item) => (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium text-[#0E0E0E]/85"
                  >
                    <span className="text-[#E3593C]">{item.icon}</span>
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
