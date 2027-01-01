"use client";

import React from "react";
import CurvedLensCarousel from "@/components/ui/3d-curved-carousel";
import { SITE_CONFIG } from "@/data/siteConfig";

/**
 * Nearby Attractions — Between Rooms and Reviews.
 * Pure neutral obsidian (#0E0E10) gallery stage matching the curved-lens reference:
 * subtle neutral spotlight, crisp Cormorant Garamond single-line titles, frosted
 * dark-glass controls, and generous clearance below the fixed navbar and left of
 * the 52px corner scroll flower.
 */
export function AttractionsAtlasView({
  splitRef,
  scrollMode = false,
  scrollControlRef,
  entranceControlRef,
  background = "#0E0E10",
}: {
  splitRef?: React.MutableRefObject<((progress: number) => void) | null>;
  scrollMode?: boolean;
  scrollControlRef?: React.MutableRefObject<
    ((pos: number, enterT: number, topAlpha?: number, ctlAlpha?: number) => void) | null
  >;
  entranceControlRef?: React.MutableRefObject<
    ((enterT: number, topAlpha?: number, ctlAlpha?: number) => void) | null
  >;
  background?: string;
}) {
  return (
    <div className="sujay-atlas relative h-full w-full">
      <style>{`
        .sujay-atlas .clc-root {
          font-family: var(--font-jakarta), "Plus Jakarta Sans", system-ui, sans-serif;
        }
        .sujay-atlas .clc-glow {
          background: radial-gradient(50% 42% at 50% 46%, rgba(255, 248, 240, 0.055), transparent 70%);
        }
        .sujay-atlas .clc-top {
          top: clamp(96px, 11.5vh, 118px);
          left: clamp(24px, 4vw, 52px);
          right: clamp(24px, 4vw, 52px);
          opacity: 0.66;
          font-size: 11px;
          letter-spacing: 0.2em;
        }
        .sujay-atlas .clc-top b {
          font-weight: 500;
          letter-spacing: 0.18em;
          color: #FFFFFF;
        }
        .sujay-atlas .clc-top span {
          color: rgba(255, 255, 255, 0.62);
        }
        .sujay-atlas .clc-copy {
          left: clamp(24px, 4vw, 52px);
          bottom: clamp(38px, 5.5vh, 58px);
          max-width: min(760px, 64%);
        }
        .sujay-atlas .clc-kicker {
          color: rgba(255, 255, 255, 0.56);
          opacity: 1;
          font-weight: 400;
          font-size: 11px;
          letter-spacing: 0.24em;
          margin-bottom: 10px;
        }
        .sujay-atlas .clc-title {
          font-family: var(--font-cormorant), "Cormorant Garamond", Georgia, serif;
          font-weight: 400;
          font-size: clamp(36px, 4.8vw, 76px);
          line-height: 1.06;
          letter-spacing: -0.02em;
          color: #FFFFFF;
        }
        .sujay-atlas .clc-line {
          white-space: nowrap;
          padding-top: 0.08em;
          padding-bottom: 0.2em;
          margin-top: -0.08em;
          margin-bottom: -0.14em;
        }
        .sujay-atlas .clc-cap {
          color: rgba(255, 255, 255, 0.66);
          max-width: 38ch;
          font-size: 13.5px;
          line-height: 1.55;
          margin-top: 14px;
        }
        .sujay-atlas .clc-ctl {
          right: clamp(96px, 8vw, 120px);
          bottom: clamp(38px, 5.5vh, 58px);
          gap: 14px;
        }
        .sujay-atlas .clc-count {
          font-size: 12px;
          letter-spacing: 0.18em;
          opacity: 0.85;
        }
        .sujay-atlas .clc-bar {
          width: 128px;
          background: rgba(255, 255, 255, 0.16);
        }
        .sujay-atlas .clc-bar > span {
          background: #FFFFFF;
        }
        .sujay-atlas .clc-btn {
          width: 46px;
          height: 46px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.03));
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 10px 30px -10px rgba(0, 0, 0, 0.72);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }
        .sujay-atlas .clc-btn:hover {
          border-color: rgba(255, 255, 255, 0.34);
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.06));
          color: #FFFFFF;
        }
        .sujay-atlas .clc-btn:focus-visible {
          outline-color: #FFFFFF;
        }
        @media (max-width: 767px) {
          .sujay-atlas .clc-line {
            white-space: normal;
          }
        }
        @media (max-width: 640px) {
          .sujay-atlas .clc-top {
            top: 86px;
            left: 20px;
            right: 20px;
            font-size: 10px;
            letter-spacing: 0.16em;
          }
          .sujay-atlas .clc-copy {
            left: 20px;
            max-width: calc(100% - 40px);
            bottom: 92px;
          }
          .sujay-atlas .clc-title {
            font-size: clamp(32px, 9.4vw, 48px);
          }
          .sujay-atlas .clc-cap {
            font-size: 12.5px;
            margin-top: 8px;
          }
          .sujay-atlas .clc-ctl {
            left: 20px;
            right: 88px;
            bottom: max(24px, env(safe-area-inset-bottom));
            gap: 8px;
          }
          .sujay-atlas .clc-bar {
            width: 38px;
          }
          .sujay-atlas .clc-btn {
            width: 40px;
            height: 40px;
          }
        }
      `}</style>

      <CurvedLensCarousel
        slides={SITE_CONFIG.attractions}
        label="Around Murdeshwar"
        bend={0.44}
        background={background}
        ink="#FFFFFF"
        height={splitRef ? "100%" : "100dvh"}
        splitRef={splitRef}
        scrollMode={scrollMode}
        scrollControlRef={scrollControlRef}
        entranceControlRef={entranceControlRef}
      />
    </div>
  );
}

export function AttractionsSection() {
  return (
    <section
      id="attractions"
      aria-label="Nearby attractions around Murdeshwar"
      className="relative w-full bg-[#0E0E10]"
    >
      <AttractionsAtlasView />
    </section>
  );
}
