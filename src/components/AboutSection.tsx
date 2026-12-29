"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowUpRight } from "lucide-react";
import { PetalDivider } from "./PetalDivider";
import { SujayFlower } from "./SujayFlower";
import { MagneticButton } from "./MagneticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG, type EditorialImage } from "@/data/siteConfig";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

interface AboutSectionProps {
  onOpenDetailsPrompt?: () => void;
}

const FRAME_RADIUS_MAP: Record<EditorialImage["frame"], string> = {
  "tall-rect": "rounded-none",
  "petal-tr-bl": "rounded-tl-none rounded-tr-[42%] rounded-br-none rounded-bl-[42%]",
  "petal-tl-br": "rounded-tl-[42%] rounded-tr-none rounded-br-[42%] rounded-bl-none",
};

interface MechanicalNumber {
  id: string;
  digits: number[];
  suffix?: string;
  label: string;
  sublabel: string;
}

const ABOUT_NUMBERS: MechanicalNumber[] = [
  { id: "rooms", digits: [2, 6], label: "Rooms", sublabel: "Quiet coastal stays" },
  { id: "opened", digits: [2, 0, 2, 6], label: "Opened", sublabel: "Nayak Plaza, Murdeshwar" },
  { id: "statue", digits: [1, 2, 3], suffix: "ft", label: "Shiva statue nearby", sublabel: "Sacred temple landmark" },
  { id: "types", digits: [4], label: "Room types", sublabel: "Double, Deluxe, Four Bed & Suite" },
];

const CLEAN_CAPTIONS = [
  { numeral: "I", label: "Coastal Architecture", caption: "Warm lime plaster and dark teak opening toward the Arabian Sea breeze." },
  { numeral: "II", label: "Sea & Sunset", caption: "Minutes from Murdeshwar's calm evening shoreline and horizon light." },
  { numeral: "III", label: "Divine Comfort", caption: "Unhurried temple-town stillness shaped with quiet warmth." },
];

/**
 * Approved About layout & 12-column editorial grid preserved.
 * Now integrates the mechanical-counter Numbers strip (`26`, `2026`, `123 ft`, `4`):
 * digits roll on scroll, fill cleanly from outline to #E3593C via opacity, with a thin line drawing underneath.
 */
export function AboutSection({ onOpenDetailsPrompt }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const manifestoRef = useRef<HTMLHeadingElement>(null);
  const numbersGridRef = useRef<HTMLDivElement>(null);
  const [selectedImage, setSelectedImage] = useState<(EditorialImage & { cleanLabel: string; cleanCaption: string }) | null>(null);
  const { prefersReducedMotion, lenis } = useSmoothScroll();

  useEffect(() => {
    if (!selectedImage) return;
    lenis?.stop();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedImage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedImage, lenis]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion) return;

      // 1. Opacity-only scroll-scrubbed manifesto
      if (manifestoRef.current) {
        const segmentSpans =
          manifestoRef.current.querySelectorAll<HTMLElement>("[data-segment]");
        const allWords: HTMLElement[] = [];

        segmentSpans.forEach((span) => {
          const split = new SplitText(span, { type: "words" });
          (split.words as HTMLElement[]).forEach((word) => {
            allWords.push(word);
          });
        });

        gsap.set(allWords, { opacity: 0.16 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: manifestoRef.current,
            start: "top 82%",
            end: "bottom 42%",
            scrub: 0.5,
          },
        });

        allWords.forEach((word, index) => {
          tl.to(word, { opacity: 1, ease: "none", duration: 1 }, index * 0.2);
        });
      }

      // 2. Transform-only petal-open reveal + slower photo counter-parallax
      const frames = section.querySelectorAll<HTMLElement>("[data-petal-frame]");
      frames.forEach((frame, idx) => {
        const shellEl = frame.querySelector<HTMLElement>("[data-frame-shell]");
        const curtainEl = frame.querySelector<HTMLElement>("[data-frame-curtain]");
        const imgEl = frame.querySelector<HTMLElement>("[data-parallax-img]");
        const frameType = frame.getAttribute("data-frame-type");

        if (shellEl) {
          gsap.fromTo(
            shellEl,
            {
              scale: frameType === "tall-rect" ? 0.94 : 0.84,
              rotate:
                frameType === "petal-tr-bl"
                  ? -5
                  : frameType === "petal-tl-br"
                    ? 5
                    : 0,
            },
            {
              scale: 1,
              rotate: 0,
              ease: "power2.out",
              scrollTrigger: {
                trigger: frame,
                start: "top 92%",
                end: "top 34%",
                scrub: 0.6,
              },
            }
          );
        }

        if (curtainEl) {
          gsap.fromTo(
            curtainEl,
            { scaleY: 1, transformOrigin: "top center" },
            {
              scaleY: 0,
              ease: "power2.out",
              scrollTrigger: {
                trigger: frame,
                start: "top 90%",
                end: "top 38%",
                scrub: 0.6,
              },
            }
          );
        }

        if (imgEl) {
          gsap.fromTo(
            imgEl,
            { yPercent: -10, scale: 1.22 },
            {
              yPercent: 10,
              scale: 1.18,
              ease: "none",
              scrollTrigger: {
                trigger: frame,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        if (idx > 0) {
          gsap.matchMedia().add("(min-width: 1024px)", () => {
            gsap.fromTo(
              frame,
              { y: idx === 1 ? 26 : 18 },
              {
                y: idx === 1 ? -26 : -18,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              }
            );
          });
        }
      });

      // 3. Mechanical Counter Numbers (outline -> #E3593C fill via opacity + thin line draw)
      if (numbersGridRef.current) {
        const cards = numbersGridRef.current.querySelectorAll<HTMLElement>("[data-num-card]");
        const numTl = gsap.timeline({
          scrollTrigger: {
            trigger: numbersGridRef.current,
            start: "top 86%",
            end: "bottom 56%",
            scrub: 0.7,
          },
        });

        cards.forEach((card, cardIdx) => {
          const offset = cardIdx * 0.14;
          const reels = card.querySelectorAll<HTMLElement>("[data-reel]");
          const fills = card.querySelectorAll<HTMLElement>("[data-num-fill]");
          const line = card.querySelector<HTMLElement>("[data-num-line]");

          reels.forEach((reel, rIdx) => {
            const target = Number(reel.getAttribute("data-target") || "0");
            const steps = target + 10;
            numTl.fromTo(
              reel,
              { yPercent: 0 },
              {
                yPercent: -(steps / 20) * 100,
                ease: "power2.inOut",
                duration: 0.62,
              },
              offset + rIdx * 0.04
            );
          });

          if (fills.length) {
            numTl.fromTo(
              fills,
              { opacity: 0 },
              { opacity: 1, ease: "power1.out", duration: 0.4 },
              offset + 0.24
            );
          }

          if (line) {
            numTl.fromTo(
              line,
              { scaleX: 0, transformOrigin: "left center" },
              { scaleX: 1, ease: "power2.out", duration: 0.5 },
              offset + 0.18
            );
          }
        });
      }
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  const [corridorImg, seaImg, diyaImg] = SITE_CONFIG.about.images;
  const openClean = (img: EditorialImage, idx: number) =>
    setSelectedImage({
      ...img,
      cleanLabel: CLEAN_CAPTIONS[idx].label,
      cleanCaption: CLEAN_CAPTIONS[idx].caption,
    });

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-[#FFFFFF] text-[#0E0E0E]"
      aria-labelledby="about-heading"
    >
      <div aria-hidden="true" className="h-2 w-full bg-[#E3593C]" />

      <div className="editorial-grid-light relative mx-auto max-w-[1600px] px-5 pt-16 pb-20 md:px-10 md:pt-24 md:pb-28 lg:px-14 lg:pt-28 lg:pb-32">
        <PetalDivider
          theme="light"
          labelLeft={SITE_CONFIG.about.eyebrow}
          labelRight={SITE_CONFIG.locationShort}
          spinSlowly
          className="mb-14 md:mb-20 lg:mb-24"
        />

        {/* Editorial Header + Manifesto */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-3">
            <div className="flex items-start gap-3">
              <SujayFlower size={22} color="#E3593C" className="mt-0.5 shrink-0" />
              <div>
                <p className="font-sans text-[11px] font-semibold tracking-[0.22em] text-[#0E0E0E] uppercase">
                  {SITE_CONFIG.about.kicker}
                </p>
                <p className="mt-2 font-sans text-xs leading-relaxed text-[#0E0E0E]/60">
                  {SITE_CONFIG.contact.addressLine1}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-9">
            <h2
              id="about-heading"
              ref={manifestoRef}
              className="font-serif text-[clamp(2.15rem,5.2vw,5.15rem)] font-light leading-[1.06] tracking-[-0.02em] text-[#0E0E0E]"
            >
              {SITE_CONFIG.about.manifestoSegments.map((seg, i) => (
                <React.Fragment key={i}>
                  <span
                    data-segment
                    className={seg.accent ? "italic text-[#E3593C]" : "text-[#0E0E0E]"}
                  >
                    {seg.text}
                  </span>
                  {i < SITE_CONFIG.about.manifestoSegments.length - 1 ? " " : ""}
                </React.Fragment>
              ))}
            </h2>
          </div>
        </div>

        <div className="my-16 h-px w-full bg-[#0E0E0E]/12 md:my-24 lg:my-28" />

        {/* Approved Asymmetrical Photo Grid */}
        <div className="grid grid-cols-1 items-start gap-14 md:gap-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <PetalImageCard
              image={corridorImg}
              caption={CLEAN_CAPTIONS[0]}
              aspectClass="aspect-[3/4]"
              onOpen={() => openClean(corridorImg, 0)}
            />
          </div>

          <div className="flex flex-col gap-12 lg:col-span-7 lg:pl-10 xl:pl-16">
            <div className="grid grid-cols-1 items-center gap-8 sm:grid-cols-12">
              <div className="sm:col-span-7 lg:col-span-8">
                <div className="relative mx-auto max-w-[440px] sm:mx-0">
                  <PetalImageCard
                    image={seaImg}
                    caption={CLEAN_CAPTIONS[1]}
                    aspectClass="aspect-square"
                    onOpen={() => openClean(seaImg, 1)}
                  />
                </div>
              </div>

              <div className="flex flex-row items-center gap-4 border-t border-[#0E0E0E]/12 pt-5 sm:col-span-5 sm:flex-col sm:items-start sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 lg:col-span-4">
                <div className="text-[#E3593C]">
                  <SujayFlower size={46} color="#E3593C" className="animate-petal-slow" />
                </div>
                <div>
                  <p className="font-serif text-2xl font-light italic text-[#0E0E0E]">
                    Nayak&apos;s Sujay
                  </p>
                  <p className="mt-1.5 font-sans text-[11px] leading-relaxed text-[#0E0E0E]/65">
                    Every curved frame echoes the exact two-rounded, two-sharp
                    petal geometry of your emblem.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 items-end gap-10 border-t border-[#0E0E0E]/12 pt-10 sm:grid-cols-12 md:pt-12">
              <div className="flex flex-col gap-6 sm:col-span-6">
                <p className="font-sans text-[15px] leading-[1.78] text-[#0E0E0E]/80 md:text-base">
                  Located at Nayak Plaza on Murudeshwar Temple Highway,
                  Nayak&apos;s Sujay offers a calm base in Karnataka&apos;s
                  coastal temple town — minutes from the shoreline and sacred
                  landmarks.
                </p>

                <p className="font-sans text-[15px] leading-[1.78] text-[#0E0E0E]/72 md:text-base">
                  Four thoughtfully arranged room types, underground parking,
                  elevator access, and attentive hospitality come together in a
                  quiet space built for families, couples, and travellers.
                </p>

                <div className="pt-2">
                  <MagneticButton variant="dark" size="md" onClick={onOpenDetailsPrompt}>
                    Book a Stay
                  </MagneticButton>
                </div>
              </div>

              <div className="sm:col-span-6">
                <div className="mx-auto max-w-[360px] sm:ml-auto sm:mr-0">
                  <PetalImageCard
                    image={diyaImg}
                    caption={CLEAN_CAPTIONS[2]}
                    aspectClass="aspect-[3/4]"
                    onOpen={() => openClean(diyaImg, 2)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* === NUMBERS INTEGRATED INTO ABOUT (Mechanical Odometer, Outline -> Orange Fill, Line Draw) === */}
        <div
          ref={numbersGridRef}
          className="mt-20 border-t border-[#0E0E0E]/15 pt-14 md:mt-28 md:pt-16 lg:mt-32 lg:pt-20"
        >
          <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4 lg:gap-x-10">
            {ABOUT_NUMBERS.map((num, idx) => (
              <div
                key={num.id}
                data-num-card
                className="flex flex-col justify-between gap-4"
              >
                <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#0E0E0E]/50 uppercase">
                  0{idx + 1} · {num.label}
                </span>

                {/* Huge light serif odometer digits: outline base + #E3593C fill overlay */}
                <div className="flex items-baseline gap-1.5 font-serif text-[clamp(3.6rem,6.8vw,6.8rem)] font-light leading-[0.92] tracking-[-0.03em] tabular-nums">
                  <div className="flex items-center">
                    {num.digits.map((digit, dIdx) => (
                      <span
                        key={`${num.id}-${dIdx}`}
                        className="relative inline-block h-[1em] w-[0.54em] overflow-hidden"
                      >
                        {prefersReducedMotion ? (
                          <span className="block leading-[1em] text-[#E3593C]">
                            {digit}
                          </span>
                        ) : (
                          <span
                            data-reel
                            data-target={digit}
                            className="flex flex-col will-change-transform"
                          >
                            {Array.from({ length: 20 }, (_, n) => (
                              <span
                                key={n}
                                className="relative flex h-[1em] items-center justify-center leading-[1em]"
                              >
                                {/* Restrained architectural outline digit */}
                                <span
                                  style={{
                                    WebkitTextStroke: "1.25px rgba(227,89,60,0.65)",
                                    color: "transparent",
                                  }}
                                >
                                  {n % 10}
                                </span>
                                {/* Solid #E3593C fill crossfading via GPU opacity */}
                                <span
                                  data-num-fill
                                  aria-hidden="true"
                                  className="absolute inset-0 flex items-center justify-center text-[#E3593C] will-change-[opacity]"
                                >
                                  {n % 10}
                                </span>
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>

                  {num.suffix ? (
                    <span className="font-serif text-[0.42em] italic text-[#E3593C]">
                      {num.suffix}
                    </span>
                  ) : null}
                </div>

                {/* Thin vermilion line drawing beneath each number */}
                <div className="relative h-px w-full bg-[#0E0E0E]/12">
                  <div
                    data-num-line
                    className={`h-full w-full bg-[#E3593C] ${
                      prefersReducedMotion ? "" : "origin-left will-change-transform"
                    }`}
                  />
                </div>

                <p className="font-sans text-[12px] tracking-[0.02em] text-[#0E0E0E]/60">
                  {num.sublabel}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Subtle transition strip into Amenities */}
      <div className="relative border-t border-[#0E0E0E]/10 bg-[#FFFFFF] text-[#0E0E0E]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-8 md:px-10 lg:px-14">
          <div className="flex items-center gap-3 text-[#0E0E0E]/55">
            <SujayFlower size={18} color="#E3593C" />
            <span className="font-sans text-[10px] font-medium tracking-[0.26em] uppercase">
              Continue below
            </span>
          </div>
          <ArrowUpRight className="h-4 w-4 text-[#E3593C]" />
        </div>
      </div>

      {/* Clean Lightbox Modal */}
      <AnimatePresence>
        {selectedImage ? (
          <motion.div
            key="about-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0E0E0E]/92 p-4 md:p-10"
            role="dialog"
            aria-modal="true"
            aria-label={selectedImage.cleanLabel}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden border border-[#FFFFFF]/15 bg-[#0E0E0E] text-[#FFFFFF] md:grid-cols-12"
            >
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                aria-label="Close image preview"
                className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#FFFFFF]/25 bg-[#0E0E0E]/80 text-[#FFFFFF] transition-colors hover:border-[#E3593C] hover:bg-[#E3593C]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[4/5] w-full bg-[#0E0E0E] md:col-span-7 md:aspect-auto md:min-h-[520px]">
                <Image
                  src={selectedImage.src}
                  alt={selectedImage.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col justify-center gap-5 p-7 md:col-span-5 md:p-10">
                <SujayFlower size={22} color="#E3593C" />
                <h3 className="font-serif text-4xl font-light italic">
                  {selectedImage.cleanLabel}
                </h3>
                <p className="font-sans text-sm leading-relaxed text-[#FFFFFF]/75">
                  {selectedImage.cleanCaption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

interface PetalImageCardProps {
  image: EditorialImage;
  caption: { numeral: string; label: string; caption: string };
  aspectClass: string;
  onOpen: () => void;
}

function PetalImageCard({ image, caption, aspectClass, onOpen }: PetalImageCardProps) {
  const radiusClass = FRAME_RADIUS_MAP[image.frame];

  return (
    <figure
      data-petal-frame
      data-frame-type={image.frame}
      className="group flex flex-col will-change-transform"
    >
      <button
        type="button"
        onClick={onOpen}
        data-cursor="VIEW"
        aria-label={`Open preview: ${caption.label}`}
        className="relative block w-full overflow-visible text-left focus-visible:outline-[#E3593C]"
      >
        <div
          data-frame-shell
          style={{ transformOrigin: image.hingeOrigin }}
          className={`relative w-full overflow-hidden border border-[#0E0E0E]/10 bg-[#FFFFFF] will-change-transform ${aspectClass} ${radiusClass}`}
        >
          <div data-parallax-img className="relative h-full w-full will-change-transform">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              loading="lazy"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.05]"
            />
          </div>
          <div
            data-frame-curtain
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#FFFFFF] will-change-transform"
          />
        </div>
      </button>

      <figcaption className="mt-4 flex items-baseline gap-2.5 border-t border-[#0E0E0E]/12 pt-3">
        <span className="font-serif text-lg italic text-[#E3593C]">
          {caption.numeral}
        </span>
        <span className="font-sans text-[11px] font-medium tracking-[0.2em] text-[#0E0E0E] uppercase">
          {caption.label}
        </span>
      </figcaption>
    </figure>
  );
}
