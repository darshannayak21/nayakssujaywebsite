"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, CustomEase, useGSAP);

if (!gsap.parseEase("sujay")) {
  CustomEase.create("sujay", "0.22, 1, 0.36, 1");
}

interface AmenitySpec {
  id: string;
  num: string;
  titleParts: { text: string; italic?: boolean }[];
  description: string;
  /** Vertical rhythm offset relative to base line (-1 = high, +1 = low) with organic variation. */
  yBias: number;
  /** Spacing factor before this node (subtle organic variance, never rigid). */
  gapFactor: number;
  /**
   * Single continuous open SVG path in a 128x128 local viewBox.
   * Starts at (0, 64) with horizontal tangent, ends at (128, 64) with horizontal tangent.
   * Rounded organic curves only — zero right-angle robotic corners.
   */
  mainPath: (ox: number, oy: number, s: number) => string;
  /** Optional short detail strokes drawn right after the main stroke and kept permanently. */
  detailPaths?: (ox: number, oy: number, s: number) => string[];
}

/** Scales a point inside local 0..128 icon coords onto the master SVG canvas. */
const mapIcon = (ox: number, oy: number, s: number) => (x: number, y: number) =>
  `${(ox + x * s).toFixed(1)},${(oy + (y - 64) * s).toFixed(1)}`;

const EIGHT_AMENITIES: readonly AmenitySpec[] = [
  {
    id: "parking",
    num: "01",
    titleParts: [{ text: "Underground " }, { text: "parking", italic: true }],
    description:
      "Dedicated sheltered parking beneath the stay, a rare find in Murdeshwar.",
    yBias: -1.04,
    gapFactor: 0.96,
    mainPath: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      // Sleek minimalist car profile flowing seamlessly into the horizontal line
      return [
        `M${p(0, 64)}`,
        `C${p(10, 64)} ${p(14, 63)} ${p(17, 57)}`,
        `C${p(20, 50)} ${p(25, 47)} ${p(35, 45)}`,
        `C${p(43, 35)} ${p(50, 27)} ${p(64, 27)}`,
        `C${p(78, 27)} ${p(85, 35)} ${p(93, 45)}`,
        `C${p(103, 47)} ${p(108, 50)} ${p(111, 57)}`,
        `C${p(114, 63)} ${p(118, 64)} ${p(128, 64)}`,
      ].join(" ");
    },
    detailPaths: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      return [
        `M${p(18, 19)} C${p(44, 7)} ${p(84, 7)} ${p(110, 19)}`,
        `M${p(30, 66)} C${p(30, 55)} ${p(46, 55)} ${p(46, 66)} C${p(46, 77)} ${p(30, 77)} ${p(30, 66)}`,
        `M${p(82, 66)} C${p(82, 55)} ${p(98, 55)} ${p(98, 66)} C${p(98, 77)} ${p(82, 77)} ${p(82, 66)}`,
        `M${p(47, 66)} C${p(58, 66)} ${p(70, 66)} ${p(81, 66)}`,
        `M${p(45, 44)} C${p(53, 36)} ${p(75, 36)} ${p(83, 44)}`,
      ];
    },
  },
  {
    id: "lift",
    num: "02",
    titleParts: [
      { text: "Quiet " },
      { text: "lift", italic: true },
      { text: " access" },
    ],
    description:
      "Direct, effortless access from underground parking to every floor.",
    yBias: 0.94,
    gapFactor: 1.08,
    mainPath: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      // Rounded elevator capsule arch framing twin up/down chevrons
      return [
        `M${p(0, 64)}`,
        `C${p(16, 64)} ${p(26, 62)} ${p(26, 48)}`,
        `C${p(26, 30)} ${p(31, 20)} ${p(46, 20)}`,
        `C${p(58, 20)} ${p(70, 20)} ${p(82, 20)}`,
        `C${p(97, 20)} ${p(102, 30)} ${p(102, 48)}`,
        `C${p(102, 62)} ${p(112, 64)} ${p(128, 64)}`,
      ].join(" ");
    },
    detailPaths: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      return [
        `M${p(26, 72)} C${p(26, 95)} ${p(33, 106)} ${p(46, 106)} C${p(58, 106)} ${p(70, 106)} ${p(82, 106)} C${p(95, 106)} ${p(102, 95)} ${p(102, 72)}`,
        `M${p(50, 54)} C${p(55, 48)} ${p(61, 42)} ${p(64, 39)} C${p(67, 42)} ${p(73, 48)} ${p(78, 54)}`,
        `M${p(50, 74)} C${p(55, 80)} ${p(61, 86)} ${p(64, 89)} C${p(67, 86)} ${p(73, 80)} ${p(78, 74)}`,
      ];
    },
  },
  {
    id: "ac",
    num: "03",
    titleParts: [{ text: "Air-conditioned", italic: true }, { text: " rooms" }],
    description:
      "Calm, cool climate control throughout the coastal day.",
    yBias: -0.92,
    gapFactor: 1.02,
    mainPath: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      // Sleek rounded split-AC capsule with cool descending air waves
      return [
        `M${p(0, 64)}`,
        `C${p(10, 64)} ${p(14, 57)} ${p(16, 44)}`,
        `C${p(18, 30)} ${p(24, 26)} ${p(38, 26)}`,
        `C${p(52, 26)} ${p(76, 26)} ${p(90, 26)}`,
        `C${p(104, 26)} ${p(110, 30)} ${p(112, 44)}`,
        `C${p(114, 57)} ${p(118, 64)} ${p(128, 64)}`,
      ].join(" ");
    },
    detailPaths: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      return [
        `M${p(20, 62)} C${p(44, 64)} ${p(84, 64)} ${p(108, 62)}`,
        `M${p(30, 44)} C${p(50, 42)} ${p(78, 42)} ${p(98, 44)}`,
        `M${p(36, 76)} C${p(30, 85)} ${p(44, 91)} ${p(38, 101)}`,
        `M${p(64, 76)} C${p(58, 85)} ${p(72, 91)} ${p(66, 101)}`,
        `M${p(92, 76)} C${p(86, 85)} ${p(100, 91)} ${p(94, 101)}`,
      ];
    },
  },
  {
    id: "wifi",
    num: "04",
    titleParts: [{ text: "Free " }, { text: "WiFi", italic: true }],
    description:
      "Reliable complimentary connection across every room.",
    yBias: 1.06,
    gapFactor: 0.94,
    mainPath: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      // Concentric flowing WiFi outer wave arc
      return [
        `M${p(0, 64)}`,
        `C${p(12, 64)} ${p(16, 56)} ${p(22, 46)}`,
        `C${p(34, 26)} ${p(94, 26)} ${p(106, 46)}`,
        `C${p(112, 56)} ${p(116, 64)} ${p(128, 64)}`,
      ].join(" ");
    },
    detailPaths: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      return [
        `M${p(34, 62)} C${p(46, 44)} ${p(82, 44)} ${p(94, 62)}`,
        `M${p(48, 76)} C${p(56, 64)} ${p(72, 64)} ${p(80, 76)}`,
        `M${p(58, 92)} C${p(58, 85)} ${p(70, 85)} ${p(70, 92)} C${p(70, 99)} ${p(58, 99)} ${p(58, 92)}`,
      ];
    },
  },
  {
    id: "hot-water",
    num: "05",
    titleParts: [
      { text: "24/7 " },
      { text: "hot", italic: true },
      { text: " water" },
    ],
    description:
      "Warm showers waiting at any hour of day or night.",
    yBias: -1.0,
    gapFactor: 1.05,
    mainPath: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      // Silky rounded water droplet with gentle warm interior swell
      return [
        `M${p(0, 64)}`,
        `C${p(16, 64)} ${p(26, 66)} ${p(32, 78)}`,
        `C${p(39, 95)} ${p(50, 106)} ${p(64, 106)}`,
        `C${p(82, 106)} ${p(96, 90)} ${p(94, 68)}`,
        `C${p(92, 48)} ${p(76, 30)} ${p(64, 18)}`,
        `C${p(52, 30)} ${p(38, 48)} ${p(40, 66)}`,
        `C${p(42, 78)} ${p(52, 70)} ${p(68, 66)}`,
        `C${p(86, 62)} ${p(108, 64)} ${p(128, 64)}`,
      ].join(" ");
    },
    detailPaths: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      return [
        `M${p(96, 38)} C${p(90, 30)} ${p(102, 24)} ${p(96, 15)}`,
        `M${p(108, 46)} C${p(102, 38)} ${p(114, 32)} ${p(108, 23)}`,
      ];
    },
  },
  {
    id: "electricity",
    num: "06",
    titleParts: [{ text: "24-hour " }, { text: "electricity", italic: true }],
    description:
      "Continuous power backup for an uninterrupted stay.",
    yBias: 0.96,
    gapFactor: 0.98,
    mainPath: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      // Organic flowing lightning bolt with soft rounded pivots
      return [
        `M${p(0, 64)}`,
        `C${p(16, 64)} ${p(26, 64)} ${p(36, 54)}`,
        `C${p(48, 42)} ${p(60, 28)} ${p(70, 18)}`,
        `C${p(74, 14)} ${p(76, 18)} ${p(73, 26)}`,
        `C${p(69, 38)} ${p(66, 46)} ${p(64, 52)}`,
        `C${p(62, 57)} ${p(74, 56)} ${p(88, 56)}`,
        `C${p(95, 56)} ${p(96, 60)} ${p(91, 66)}`,
        `C${p(80, 80)} ${p(68, 94)} ${p(58, 106)}`,
        `C${p(54, 111)} ${p(51, 107)} ${p(54, 99)}`,
        `C${p(58, 87)} ${p(62, 76)} ${p(64, 70)}`,
        `C${p(66, 64)} ${p(88, 64)} ${p(128, 64)}`,
      ].join(" ");
    },
    detailPaths: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      return [
        `M${p(98, 38)} C${p(104, 32)} ${p(109, 28)} ${p(114, 28)}`,
        `M${p(18, 88)} C${p(22, 94)} ${p(28, 98)} ${p(34, 98)}`,
      ];
    },
  },
  {
    id: "safe",
    num: "07",
    titleParts: [{ text: "Safe", italic: true }, { text: " and secure" }],
    description:
      "Calm, well-kept premises for worry-free evenings.",
    yBias: -0.96,
    gapFactor: 1.04,
    mainPath: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      // Symmetrical smooth shield crown flowing cleanly across
      return [
        `M${p(0, 64)}`,
        `C${p(14, 64)} ${p(24, 62)} ${p(26, 46)}`,
        `C${p(28, 30)} ${p(32, 26)} ${p(44, 24)}`,
        `C${p(54, 22)} ${p(60, 17)} ${p(64, 16)}`,
        `C${p(68, 17)} ${p(74, 22)} ${p(84, 24)}`,
        `C${p(96, 26)} ${p(100, 30)} ${p(102, 46)}`,
        `C${p(104, 62)} ${p(114, 64)} ${p(128, 64)}`,
      ].join(" ");
    },
    detailPaths: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      return [
        `M${p(26, 48)} C${p(26, 76)} ${p(42, 99)} ${p(64, 108)} C${p(86, 99)} ${p(102, 76)} ${p(102, 48)}`,
        `M${p(46, 62)} C${p(52, 68)} ${p(56, 72)} ${p(60, 76)} C${p(66, 66)} ${p(76, 54)} ${p(84, 46)}`,
      ];
    },
  },
  {
    id: "balcony",
    num: "08",
    titleParts: [{ text: "Private " }, { text: "balcony", italic: true }],
    description:
      "Open air, coastal breeze, and evening sky views.",
    yBias: 0.92,
    gapFactor: 1.0,
    mainPath: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      // Graceful coastal arch framing horizon sun and rounded balustrade
      return [
        `M${p(0, 64)}`,
        `C${p(12, 64)} ${p(20, 64)} ${p(24, 52)}`,
        `C${p(30, 28)} ${p(46, 18)} ${p(64, 18)}`,
        `C${p(82, 18)} ${p(98, 28)} ${p(104, 52)}`,
        `C${p(108, 64)} ${p(116, 64)} ${p(128, 64)}`,
      ].join(" ");
    },
    detailPaths: (ox, oy, s) => {
      const p = mapIcon(ox, oy, s);
      return [
        `M${p(22, 74)} C${p(46, 74)} ${p(82, 74)} ${p(106, 74)}`,
        `M${p(24, 74)} C${p(24, 84)} ${p(24, 94)} ${p(26, 100)} C${p(46, 100)} ${p(82, 100)} ${p(102, 100)} C${p(104, 94)} ${p(104, 84)} ${p(104, 74)}`,
        `M${p(44, 74)} C${p(44, 82)} ${p(44, 92)} ${p(44, 100)}`,
        `M${p(64, 74)} C${p(64, 82)} ${p(64, 92)} ${p(64, 100)}`,
        `M${p(84, 74)} C${p(84, 82)} ${p(84, 92)} ${p(84, 100)}`,
        `M${p(46, 60)} C${p(46, 40)} ${p(82, 40)} ${p(82, 60)}`,
        `M${p(38, 60)} C${p(54, 60)} ${p(74, 60)} ${p(90, 60)}`,
      ];
    },
  },
];

interface PathGeometry {
  masterD: string;
  totalWidth: number;
  titleX: number;
  titleY: number;
  baseY: number;
  pinX: number;
  iconSize: number;
  strokeW: number;
  nodes: {
    cx: number;
    cy: number;
    isHigh: boolean;
    labelYOffset: number;
    detailDs: string[];
  }[];
  /** Cumulative length ranges sampled cleanly via getPointAtLength */
  ranges: {
    titleEnd: number;
    waveInStart: number[];
    waveInEnd: number[];
    iconStart: number[];
    iconEnd: number[];
    totalLen: number;
  };
}

/** Build the single continuous flowing master path (horizontal-tangent cubic Beziers, zero corners). */
function buildSectionGeometry(vw: number, vh: number, isDesktop: boolean): PathGeometry {
  const iconSize = isDesktop ? Math.min(204, Math.max(150, vw * 0.14)) : Math.min(132, Math.max(106, vw * 0.3));
  const iconScale = iconSize / 128;
  const strokeW = isDesktop ? 7 : 5;
  const pinX = vw * (isDesktop ? 0.58 : 0.55);
  const baseY = vh * (isDesktop ? 0.49 : 0.44);
  const ampY = vh * (isDesktop ? 0.165 : 0.115);

  const titleX = isDesktop ? Math.max(64, vw * 0.08) : 28;
  const titleW = isDesktop ? Math.min(460, vw * 0.36) : Math.min(260, vw * 0.68);
  const titleY = baseY + (isDesktop ? 16 : 22);

  // Subtle organic hand-drawn swell under the "Amenities" title (cubic Bezier, horizontal tangents)
  const titleEndX = titleX + titleW;
  const titleMidX = titleX + titleW * 0.52;
  const segments: string[] = [
    `M${titleX.toFixed(1)},${titleY.toFixed(1)} ` +
    `C${(titleX + titleW * 0.24).toFixed(1)},${(titleY + 8).toFixed(1)} ` +
    `${(titleMidX - 30).toFixed(1)},${(titleY - 9).toFixed(1)} ` +
    `${titleMidX.toFixed(1)},${(titleY - 2).toFixed(1)} ` +
    `C${(titleMidX + 42).toFixed(1)},${(titleY + 7).toFixed(1)} ` +
    `${(titleEndX - 40).toFixed(1)},${(titleY - 4).toFixed(1)} ` +
    `${titleEndX.toFixed(1)},${titleY.toFixed(1)}`,
  ];

  let prevX = titleEndX;
  let prevY = titleY;

  const baseStep = isDesktop ? Math.max(440, vw * 0.41) : Math.max(250, vw * 0.72);
  const nodes: PathGeometry["nodes"] = [];
  const segStrings: { waveIn: string; icon: string }[] = [];

  EIGHT_AMENITIES.forEach((item, i) => {
    const gap = baseStep * item.gapFactor * (i === 0 ? 0.92 : 1);
    const cx = prevX + gap;
    const cy = baseY + item.yBias * ampY;
    const iconLeftX = cx - iconSize / 2;
    const iconRightX = cx + iconSize / 2;

    // Smooth S-curve cubic Bezier with horizontal tangents (zero corners, zero straight runs!)
    const dx = iconLeftX - prevX;
    const cp1x = prevX + dx * 0.44;
    const cp2x = prevX + dx * 0.56;
    const waveInD =
      `C${cp1x.toFixed(1)},${prevY.toFixed(1)} ` +
      `${cp2x.toFixed(1)},${cy.toFixed(1)} ` +
      `${iconLeftX.toFixed(1)},${cy.toFixed(1)}`;

    // Icon path starting cleanly at (iconLeftX, cy) and ending at (iconRightX, cy)
    const iconRaw = item.mainPath(iconLeftX, cy, iconScale);
    const iconTail = iconRaw.replace(/^M[0-9.,-]+\s+/, "");

    const detailDs = item.detailPaths ? item.detailPaths(iconLeftX, cy, iconScale) : [];

    segStrings.push({ waveIn: waveInD, icon: iconTail });
    nodes.push({
      cx,
      cy,
      isHigh: i % 2 === 0,
      labelYOffset: iconSize / 2 + (isDesktop ? 26 : 18),
      detailDs,
    });

    prevX = iconRightX;
    prevY = cy;
  });

  // Final trailing organic exit wave off the right edge
  const exitEndX = prevX + Math.max(460, vw * 0.65);
  const exitDx = exitEndX - prevX;
  const trailD =
    `C${(prevX + exitDx * 0.42).toFixed(1)},${prevY.toFixed(1)} ` +
    `${(prevX + exitDx * 0.62).toFixed(1)},${(baseY - 26).toFixed(1)} ` +
    `${exitEndX.toFixed(1)},${(baseY - 12).toFixed(1)}`;

  const fullParts = [segments[0]];
  segStrings.forEach((s) => {
    fullParts.push(s.waveIn, s.icon);
  });
  fullParts.push(trailD);
  const masterD = fullParts.join(" ");

  // Measure exact cumulative lengths via hidden temporary SVG path element
  const ns = "http://www.w3.org/2000/svg";
  const tmpSvg = document.createElementNS(ns, "svg");
  const tmpPath = document.createElementNS(ns, "path");
  tmpSvg.appendChild(tmpPath);
  tmpSvg.style.position = "absolute";
  tmpSvg.style.width = "0";
  tmpSvg.style.height = "0";
  tmpSvg.style.visibility = "hidden";
  document.body.appendChild(tmpSvg);

  const measure = (d: string) => {
    tmpPath.setAttribute("d", d);
    return tmpPath.getTotalLength();
  };

  let running = segments[0];
  const titleEnd = measure(running);
  const waveInStart: number[] = [];
  const waveInEnd: number[] = [];
  const iconStart: number[] = [];
  const iconEnd: number[] = [];

  segStrings.forEach((s) => {
    const wStart = measure(running);
    running += " " + s.waveIn;
    const wEnd = measure(running);
    running += " " + s.icon;
    const iEnd = measure(running);
    waveInStart.push(wStart);
    waveInEnd.push(wEnd);
    iconStart.push(wEnd);
    iconEnd.push(iEnd);
  });

  running += " " + trailD;
  const totalLen = measure(running);
  document.body.removeChild(tmpSvg);

  return {
    masterD,
    totalWidth: exitEndX + 80,
    titleX,
    titleY,
    baseY,
    pinX,
    iconSize,
    strokeW,
    nodes,
    ranges: {
      titleEnd,
      waveInStart,
      waveInEnd,
      iconStart,
      iconEnd,
      totalLen,
    },
  };
}

/**
 * AMENITIES — Upgraded terracotta (#E3593C) horizontal journey:
 *  - FIX 1: Zoom straight INTO the SVG-masked numeral "26" (Cormorant Light + fattening stroke
 *           + final solid #E3593C veil so zero cream pixel ever peeks through).
 *  - FIX 2: ONE continuous organic flowing cubic-Bezier master path (starts as the underline
 *           under "Amenities", zero corners, zero rigid straight runs, glowing pen dot).
 *  - FIX 3: Alternating HIGH / LOW rhythm (odd HIGH + label below, even LOW + label above)
 *           with delicate hairline + dot connectors & consistent tabular typography.
 *  - FIX 4: Icons STAY permanently drawn as the track slides past — zero morph-back!
 *           Detail strokes stagger right after main icon stroke + 1.04->1 settle pulse.
 *  - FIX 5: Position-locked TRAVEL -> ARRIVE -> DRAW -> HOLD (28%!) -> RELEASE per amenity.
 *           Pen tip tracks exact getPointAtLength coordinate at ~58vw desktop / ~55vw mobile.
 */
export function AmenitiesSection() {
  const rootRef = useRef<HTMLDivElement>(null);
  const portalTriggerRef = useRef<HTMLDivElement>(null);
  const portalOverlayRef = useRef<HTMLDivElement>(null);
  const portalSvgRef = useRef<SVGSVGElement>(null);
  const portalMaskGroupRef = useRef<SVGGElement>(null);
  const portalMaskTextRef = useRef<SVGTextElement>(null);
  const portalSolidVeilRef = useRef<HTMLDivElement>(null);

  const stageRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const masterSvgRef = useRef<SVGSVGElement>(null);
  const masterPathRef = useRef<SVGPathElement>(null);
  const penDotRef = useRef<SVGCircleElement>(null);
  const leftVeilRef = useRef<HTMLDivElement>(null);

  const titleWrapRef = useRef<HTMLDivElement>(null);
  const titleHeadingRef = useRef<HTMLSpanElement>(null);
  const titleSubRef = useRef<HTMLParagraphElement>(null);

  const detailPathRefs = useRef<(SVGPathElement | null)[][]>(
    EIGHT_AMENITIES.map(() => [])
  );
  const nodeLabelRefs = useRef<(HTMLLIElement | null)[]>([]);
  const nodeFadeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nodePulseRefs = useRef<(HTMLDivElement | null)[]>([]);

  const { prefersReducedMotion } = useSmoothScroll();

  useEffect(() => {
    let active = true;
    const refreshAll = () => {
      if (active) ScrollTrigger.refresh();
    };
    const onOrient = () => {
      window.setTimeout(refreshAll, 180);
    };
    document.fonts?.ready.then(refreshAll);
    window.addEventListener("orientationchange", onOrient);
    return () => {
      active = false;
      window.removeEventListener("orientationchange", onOrient);
      delete document.body.dataset.theme;
    };
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      const portalTrigger = portalTriggerRef.current;
      const portalOverlay = portalOverlayRef.current;
      const portalSvg = portalSvgRef.current;
      const portalMaskGroup = portalMaskGroupRef.current;
      const portalMaskText = portalMaskTextRef.current;
      const portalSolidVeil = portalSolidVeilRef.current;
      const stage = stageRef.current;
      const track = trackRef.current;
      const masterSvg = masterSvgRef.current;
      const masterPath = masterPathRef.current;
      const penDot = penDotRef.current;
      if (!root || !stage || !track) return;

      if (prefersReducedMotion) {
        const items = root.querySelectorAll<HTMLElement>("[data-rm-item]");
        gsap.fromTo(
          items,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.05,
            ease: "sujay",
            scrollTrigger: { trigger: root, start: "top 80%", once: true },
          }
        );
        const st = ScrollTrigger.create({
          trigger: root,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => { document.body.dataset.theme = "on-orange"; },
          onEnterBack: () => { document.body.dataset.theme = "on-orange"; },
          onLeave: () => { delete document.body.dataset.theme; },
          onLeaveBack: () => { delete document.body.dataset.theme; },
        });
        return () => {
          st.kill();
          delete document.body.dataset.theme;
        };
      }

      const sujayEase = gsap.parseEase("sujay");
      const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

      let portalOnOrange = false;
      let stageOnOrange = false;
      const syncTheme = () => {
        if (portalOnOrange || stageOnOrange) {
          document.body.dataset.theme = "on-orange";
        } else {
          delete document.body.dataset.theme;
        }
      };

      // ===== FIX 1: ZOOM INTO "26" SVG TEXT MASK (native SVG transform for iPhone Safari parity) =====
      let portalCX = window.innerWidth * 0.2;
      let portalCY = window.innerHeight * 0.5;
      const measurePortalNumeral = () => {
        if (!portalMaskText || !portalMaskGroup || !portalSvg) return;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        portalSvg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
        const numEl = document.querySelector<HTMLElement>("[data-portal-numeral]");
        if (numEl) {
          const r = numEl.getBoundingClientRect();
          const cs = getComputedStyle(numEl);
          portalCX = r.left + r.width / 2;
          portalCY = r.top + r.height / 2;
          portalMaskText.setAttribute("x", portalCX.toFixed(1));
          portalMaskText.setAttribute("y", portalCY.toFixed(1));
          portalMaskText.setAttribute("font-size", cs.fontSize);
          portalMaskText.style.fontFamily = cs.fontFamily;
          portalMaskText.style.fontWeight = cs.fontWeight || "300";
          portalMaskText.style.letterSpacing = cs.letterSpacing;
        } else {
          portalCX = vw * 0.5;
          portalCY = vh * 0.5;
          portalMaskText.setAttribute("x", portalCX.toFixed(1));
          portalMaskText.setAttribute("y", portalCY.toFixed(1));
          portalMaskText.setAttribute("font-size", "72px");
        }
      };

      const setAboutFade = (fade: number) => {
        const aboutSection = document.getElementById("about-window");
        if (aboutSection) {
          aboutSection.style.opacity = fade <= 0.001 ? "" : String((1 - fade * 0.55).toFixed(3));
        }
      };

      const portalSt =
        portalTrigger && portalOverlay && portalSvg && portalMaskGroup && portalMaskText && portalSolidVeil
          ? (() => {
            measurePortalNumeral();
            portalOverlay.style.visibility = "hidden";
            portalSolidVeil.style.opacity = "0";
            portalSolidVeil.style.visibility = "hidden";

            const applyPortal = (p: number) => {
              if (p <= 0.004) {
                portalOverlay.style.visibility = "hidden";
                portalSolidVeil.style.visibility = "hidden";
                portalSolidVeil.style.opacity = "0";
                setAboutFade(0);
                portalOnOrange = false;
                syncTheme();
                return;
              }

              // Track the live "26" position closely during initial handoff so zoom starts dead-on
              if (p < 0.08) {
                measurePortalNumeral();
              }

              portalOverlay.style.visibility = "visible";

              // Smooth exponential camera zoom into "26" + progressive stroke fattening to close thin Cormorant gaps
              const zT = Math.pow(clamp01(p / 0.88), 2.15);
              const scale = 1 + zT * 92;
              const strokeW = zT * 18;

              // Native SVG transform matrix avoids WebKit/iOS CSS transformOrigin drift inside <mask>
              portalMaskGroup.setAttribute(
                "transform",
                `translate(${portalCX.toFixed(1)} ${portalCY.toFixed(1)}) scale(${scale.toFixed(3)}) translate(${(-portalCX).toFixed(1)} ${(-portalCY).toFixed(1)})`
              );
              portalMaskText.setAttribute("stroke-width", strokeW.toFixed(2));
              setAboutFade(clamp01(p / 0.48));

              // Solid #E3593C veil guarantees pure terracotta behind Amenities until stage reaches top: 0
              const solidT = clamp01((p - 0.78) / 0.14);
              portalSolidVeil.style.visibility = solidT > 0 ? "visible" : "hidden";
              portalSolidVeil.style.opacity = solidT.toFixed(3);

              portalOnOrange = p > 0.52;
              syncTheme();
            };

            applyPortal(0);

              return ScrollTrigger.create({
                trigger: portalTrigger,
                start: "top 86%",
                end: "bottom top",
                scrub: 0.45,
                invalidateOnRefresh: true,
                onRefresh: (self) => {
                  measurePortalNumeral();
                  applyPortal(self.progress);
                },
                onEnter: () => measurePortalNumeral(),
              onEnterBack: () => measurePortalNumeral(),
              onUpdate: (self) => applyPortal(self.progress),
              onLeave: () => {
                // Amenities stage now completely fills 100svh at top: 0 — hide fixed mask cleanly
                portalOverlay.style.visibility = "hidden";
                portalSolidVeil.style.visibility = "hidden";
                portalSolidVeil.style.opacity = "0";
                setAboutFade(0);
                portalOnOrange = false;
                syncTheme();
              },
              onLeaveBack: () => applyPortal(0),
            });
          })()
          : null;

      // ===== FIX 2–5: CONTINUOUS ORGANIC MASTER PATH + POSITION-LOCKED DRAW/HOLD =====
      const mm = gsap.matchMedia();

      const setupHorizontal = (isDesktop: boolean) => {
        if (!masterSvg || !masterPath || !penDot) return;

        let geo = buildSectionGeometry(window.innerWidth, stage.clientHeight || window.innerHeight, isDesktop);
        const detailLengths: number[][] = [];

        const applyGeometryToDom = () => {
          const vw = window.innerWidth;
          const vh = stage.clientHeight || window.innerHeight;
          geo = buildSectionGeometry(vw, vh, isDesktop);

          masterSvg.setAttribute("width", String(geo.totalWidth));
          masterSvg.setAttribute("height", String(vh));
          masterSvg.setAttribute("viewBox", `0 0 ${geo.totalWidth} ${vh}`);
          masterPath.setAttribute("d", geo.masterD);
          masterPath.setAttribute("stroke-width", String(geo.strokeW));
          masterPath.style.strokeDasharray = `${geo.ranges.totalLen}`;
          masterPath.style.strokeDashoffset = `${geo.ranges.totalLen}`;

          // Position title block precisely above title underline based on live measured height
          if (titleWrapRef.current) {
            const h = titleWrapRef.current.offsetHeight || (isDesktop ? 172 : 124);
            titleWrapRef.current.style.left = `${geo.titleX}px`;
            titleWrapRef.current.style.top = `${Math.max(76, geo.titleY - h - (isDesktop ? 24 : 18))}px`;
          }

          // Inject detail paths & measure their lengths + position alternating HIGH/LOW labels
          geo.nodes.forEach((node, idx) => {
            const ds = node.detailDs;
            const els = detailPathRefs.current[idx] ?? [];
            detailLengths[idx] = [];
            ds.forEach((d, dIdx) => {
              const el = els[dIdx];
              if (!el) return;
              el.setAttribute("d", d);
              el.setAttribute("stroke-width", String(Math.max(3.5, geo.strokeW * 0.72)));
              const len = el.getTotalLength();
              detailLengths[idx][dIdx] = len;
              el.style.strokeDasharray = `${len}`;
              el.style.strokeDashoffset = `${len}`;
            });

            const li = nodeLabelRefs.current[idx];
            if (li) {
              const labelW = isDesktop ? 310 : Math.min(280, vw * 0.76);
              const leftPx = Math.max(20, Math.min(geo.totalWidth - labelW - 20, node.cx - labelW / 2));
              li.style.left = `${leftPx.toFixed(1)}px`;
              li.style.width = `${labelW.toFixed(1)}px`;
              if (node.isHigh) {
                li.style.top = `${(node.cy + node.labelYOffset).toFixed(1)}px`;
                li.style.bottom = "";
              } else {
                const bottomSpace = vh - (node.cy - node.labelYOffset);
                li.style.top = "";
                li.style.bottom = `${Math.max(72, bottomSpace).toFixed(1)}px`;
              }
            }

            // Verification check: confirm icon bounding box fits fully inside viewport when centered at pinX
            if (process.env.NODE_ENV === "development") {
              const leftEdge = geo.pinX - geo.iconSize / 2;
              const rightEdge = geo.pinX + geo.iconSize / 2;
              if (leftEdge < 0 || rightEdge > vw) {
                console.warn(
                  `[AmenitiesSection] Icon ${idx + 1} would clip at pinX=${geo.pinX}: [${leftEdge}, ${rightEdge}] vs vw=${vw}`
                );
              }
            }
          });
        };

        applyGeometryToDom();

        const count = EIGHT_AMENITIES.length;
        const titleSlice = 0.08;
        const trailSlice = 0.06;
        const unitSlice = (1 - titleSlice - trailSlice) / count; // ~0.1075 per amenity
        // Scroll distance generous so user watches EVERY icon draw and clearly reads during HOLD
        const totalScrollPct = (count * (isDesktop ? 105 : 92) + 120);

        const applyHorizontal = (p: number) => {
          const vw = window.innerWidth;
          const R = geo.ranges;

          let trackX = 0;
          let drawLen = 0;
          let isDrawing = false;

          if (p <= titleSlice) {
            // PHASE 0 — Title rises + hand-drawn underline sweeps left->right under "Amenities"
            const t = clamp01(p / titleSlice);
            const titleIn = sujayEase(clamp01(t / 0.52));
            if (titleHeadingRef.current) {
              titleHeadingRef.current.style.transform = `translate3d(0, ${((1 - titleIn) * 105).toFixed(1)}%, 0)`;
              titleHeadingRef.current.style.opacity = titleIn.toFixed(3);
            }
            if (titleSubRef.current) {
              const subIn = sujayEase(clamp01((t - 0.18) / 0.45));
              titleSubRef.current.style.transform = `translate3d(0, ${((1 - subIn) * 16).toFixed(1)}px, 0)`;
              titleSubRef.current.style.opacity = subIn.toFixed(3);
            }
            const lineT = sujayEase(clamp01((t - 0.25) / 0.75));
            drawLen = lineT * R.titleEnd;
            isDrawing = lineT > 0.02 && lineT < 0.99;
            trackX = 0;
          } else if (p < 1 - trailSlice) {
            // Ensure title fully revealed
            if (titleHeadingRef.current) {
              titleHeadingRef.current.style.transform = "translate3d(0, 0, 0)";
              titleHeadingRef.current.style.opacity = "1";
            }
            if (titleSubRef.current) {
              titleSubRef.current.style.transform = "translate3d(0, 0, 0)";
              titleSubRef.current.style.opacity = "1";
            }

            const rel = (p - titleSlice) / unitSlice;
            const idx = Math.min(count - 1, Math.floor(rel));
            const localT = clamp01(rel - idx); // 0..1 within this amenity's slice
            const node = geo.nodes[idx];
            const prevStopX = idx === 0 ? 0 : geo.pinX - geo.nodes[idx - 1].cx;
            const thisStopX = geo.pinX - node.cx;

            // (a) TRAVEL (0.00..0.30): slide track left while wave-in draws right to icon left edge
            // (b) ARRIVE & DRAW (0.30..0.64): track HOLDS STILL at pinX while pen draws the icon!
            // (c) HOLD (0.64..0.92): ~28% calm reading hold with subtle float & overshoot settle!
            // (d) RELEASE (0.92..1.00): smooth ease into next wave!
            if (localT < 0.3) {
              const tt = sujayEase(localT / 0.3);
              trackX = prevStopX + (thisStopX - prevStopX) * tt;
              drawLen = R.waveInStart[idx] + (R.waveInEnd[idx] - R.waveInStart[idx]) * tt;
              isDrawing = true;
            } else if (localT < 0.64) {
              trackX = thisStopX;
              const dt = sujayEase((localT - 0.3) / 0.34);
              drawLen = R.iconStart[idx] + (R.iconEnd[idx] - R.iconStart[idx]) * dt;
              isDrawing = true;
            } else {
              trackX = thisStopX;
              drawLen = R.iconEnd[idx];
              isDrawing = false;
            }
          } else {
            // BEAT 5 — Final trailing wave sweeps off right edge, orange holds cleanly
            const lastNode = geo.nodes[count - 1];
            const lastStopX = geo.pinX - lastNode.cx;
            const trailT = sujayEase(clamp01((p - (1 - trailSlice)) / (trailSlice * 0.78)));
            trackX = lastStopX - trailT * (vw * 0.28);
            drawLen = R.iconEnd[count - 1] + (R.totalLen - R.iconEnd[count - 1]) * trailT;
            isDrawing = trailT < 0.96;
          }

          // Apply horizontal track transform (pure GPU translate3d)
          track.style.transform = `translate3d(${trackX.toFixed(1)}px, 0, 0)`;

          // Draw master stroke permanently (NEVER morphs back!)
          const clampedLen = Math.max(0, Math.min(R.totalLen, drawLen));
          masterPath.style.strokeDashoffset = `${(R.totalLen - clampedLen).toFixed(1)}`;

          // Move glowing pen tip dot strictly to live SVG point (fades out during hold/idle!)
          if (isDrawing && clampedLen > 2) {
            const pt = masterPath.getPointAtLength(clampedLen);
            penDot.setAttribute("cx", pt.x.toFixed(1));
            penDot.setAttribute("cy", pt.y.toFixed(1));
            penDot.style.opacity = "1";
          } else {
            penDot.style.opacity = "0";
          }

          // Fade left-third dimming veil in only after the opening "Amenities" title begins scrolling left
          if (leftVeilRef.current) {
            const veilT = clamp01((p - 0.07) / 0.09);
            leftVeilRef.current.style.opacity = veilT.toFixed(3);
          }

          // Update every amenity's detail strokes, overshoot-settle, label reveal, parallax & idle float
          geo.nodes.forEach((node, i) => {
            const nodeStart = titleSlice + i * unitSlice;
            const iconDoneP = nodeStart + unitSlice * 0.64;
            const localT = (p - nodeStart) / unitSlice;

            // Detail strokes draw right after main icon finishes (staggered gracefully) and STAY permanently!
            const dEls = detailPathRefs.current[i] ?? [];
            const dLens = detailLengths[i] ?? [];

            dEls.forEach((el, dIdx) => {
              if (!el) return;
              const len = dLens[dIdx] || 0;
              const staggerDelay = Math.min(0.12, dIdx * 0.024);
              const dt = sujayEase(clamp01((p - (iconDoneP - unitSlice * 0.05 + unitSlice * staggerDelay)) / (unitSlice * 0.14)));
              el.style.strokeDashoffset = `${(len * (1 - dt)).toFixed(1)}`;
            });

            // Label reveal + subtle parallax (0.92x track speed relative to own icon while scrolling past!)
            const li = nodeLabelRefs.current[i];
            const fadeWrap = nodeFadeRefs.current[i];
            const pulseWrap = nodePulseRefs.current[i];

            if (li && fadeWrap) {
              const labelT = sujayEase(clamp01((localT - 0.42) / 0.24));
              const restTrackX = geo.pinX - node.cx;
              const parallaxDx = (trackX - restTrackX) * -0.08;
              const yRise = (1 - labelT) * (node.isHigh ? 18 : -18);

              li.style.transform = `translate3d(${parallaxDx.toFixed(1)}px, 0, 0)`;
              fadeWrap.style.opacity = labelT.toFixed(3);
              fadeWrap.style.transform = `translate3d(0, ${yRise.toFixed(1)}px, 0)`;
            }

            // Subtle overshoot & settle (scale 1.04 -> 1) when completed, followed by calm idle float!
            if (pulseWrap) {
              let settle = 1;
              if (localT >= 0.6 && localT <= 0.74) {
                const pt = (localT - 0.6) / 0.14;
                settle = 1 + 0.04 * Math.sin(pt * Math.PI);
              }
              pulseWrap.style.transform = `scale(${settle.toFixed(4)})`;
              const isSettled = localT >= 0.75;
              if (isSettled && !pulseWrap.classList.contains("amenity-idle-float")) {
                pulseWrap.classList.add("amenity-idle-float");
                pulseWrap.style.animationDelay = `${(i * 0.45).toFixed(2)}s`;
              } else if (!isSettled && pulseWrap.classList.contains("amenity-idle-float")) {
                pulseWrap.classList.remove("amenity-idle-float");
                pulseWrap.style.animationDelay = "";
              }
            }
          });
        };

        applyHorizontal(0);

        const st = ScrollTrigger.create({
          trigger: stage,
          start: "top top",
          end: `+=${totalScrollPct}%`,
          pin: true,
          scrub: 0.72,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            applyGeometryToDom();
            applyHorizontal(self.progress);
          },
          onEnter: () => { stageOnOrange = true; syncTheme(); },
          onEnterBack: () => { stageOnOrange = true; syncTheme(); },
          onLeave: () => { stageOnOrange = false; syncTheme(); },
          onLeaveBack: () => { stageOnOrange = false; syncTheme(); },
          onUpdate: (self) => applyHorizontal(self.progress),
        });

        return () => {
          st.kill();
          stageOnOrange = false;
        };
      };

      mm.add("(min-width: 768px)", () => setupHorizontal(true));
      mm.add("(max-width: 767px)", () => setupHorizontal(false));

      return () => {
        portalSt?.kill();
        setAboutFade(0);
        portalOnOrange = false;
        stageOnOrange = false;
        delete document.body.dataset.theme;
      };
    },
    { scope: rootRef, dependencies: [prefersReducedMotion] }
  );

  // ===== REDUCED MOTION: static #E3593C grid, zero pin, zero zoom =====
  if (prefersReducedMotion) {
    return (
      <section
        id="amenities"
        ref={rootRef}
        aria-labelledby="amenities-heading"
        className="relative z-30 w-full bg-[#E3593C] px-6 py-24 text-[#FFFFFF] md:px-10 lg:px-14 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px]">
          <h2
            id="amenities-heading"
            className="font-serif text-[clamp(3.6rem,9vw,7.5rem)] font-light leading-[0.98] tracking-[-0.025em] text-[#FFFFFF]"
          >
            Amenities
          </h2>
          <p className="mt-4 font-sans text-[14px] font-semibold tracking-[0.2em] text-[#FAF6F1] uppercase md:text-[15px]">
            Eight things we never compromise on
          </p>
          <span aria-hidden="true" className="mt-8 block h-px w-full bg-[#FFFFFF]/45" />
          <ul className="mt-14 grid grid-cols-1 gap-x-12 gap-y-12 md:grid-cols-2">
            {EIGHT_AMENITIES.map((item) => (
              <li
                key={item.id}
                data-rm-item
                className="flex items-start gap-6 border-b border-[#FFFFFF]/25 pb-8"
              >
                <svg
                  viewBox="0 0 128 128"
                  className="h-16 w-16 shrink-0"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={item.mainPath(0, 64, 1)} />
                  {item.detailPaths?.(0, 64, 1).map((d, dIdx) => (
                    <path key={dIdx} d={d} strokeWidth="4.5" />
                  ))}
                </svg>
                <div>
                  <span className="font-serif text-lg font-light text-[#FAF6F1] tabular-nums">
                    {item.num} / 08
                  </span>
                  <h3 className="mt-1 font-serif text-3xl font-light leading-tight text-[#FFFFFF]">
                    {item.titleParts.map((part, pIdx) =>
                      part.italic ? (
                        <span key={pIdx} className="italic text-[#FAF6F1]">
                          {part.text}
                        </span>
                      ) : (
                        <React.Fragment key={pIdx}>{part.text}</React.Fragment>
                      )
                    )}
                  </h3>
                  <p className="mt-2 font-sans text-[18px] leading-relaxed text-[#FAF6F1]">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <div ref={rootRef} className="relative z-30 w-full">
      {/* Beat 1 trigger strip seamlessly continuing About's cream surface */}
      <div
        ref={portalTriggerRef}
        aria-hidden="true"
        className="relative h-[86svh] w-full bg-[#FAF6F1]"
      />

      {/* FIX 1: Fixed SVG <text> mask zooming directly INTO numeral "26" */}
      <div
        ref={portalOverlayRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[32]"
        style={{ visibility: "hidden" }}
      >
        <svg
          ref={portalSvgRef}
          className="block h-full w-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <mask
              id="portal-26-mask"
              maskUnits="userSpaceOnUse"
              maskContentUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="100%"
              height="100%"
            >
              <rect x="0" y="0" width="100%" height="100%" fill="#000000" />
              <g ref={portalMaskGroupRef}>
                <text
                  ref={portalMaskTextRef}
                  x="50%"
                  y="50%"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#FFFFFF"
                  stroke="#FFFFFF"
                  strokeWidth="0"
                  strokeLinejoin="round"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  26
                </text>
              </g>
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="#E3593C"
            mask="url(#portal-26-mask)"
          />
        </svg>
      </div>

      {/* Final solid #E3593C guarantee over last 12% of zoom (zero cream flash!) */}
      <div
        ref={portalSolidVeilRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[32] bg-[#E3593C] opacity-0 will-change-[opacity]"
        style={{ visibility: "hidden" }}
      />

      {/* Pinned terracotta horizontal stage (100svh for iPhone Safari stability!) */}
      <section
        id="amenities"
        ref={stageRef}
        aria-labelledby="amenities-heading"
        className="relative z-[33] h-[100svh] w-full overflow-hidden bg-[#E3593C] text-[#FFFFFF]"
      >
        {/* Subtle left-third dimming veil so older completed shapes & labels uniformly recede to ~70% */}
        <div
          ref={leftVeilRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-0 z-[25] w-[34vw] will-change-[opacity]"
          style={{
            opacity: 0,
            background:
              "linear-gradient(90deg, rgba(227, 89, 60, 0.30) 0%, rgba(227, 89, 60, 0.24) 68%, rgba(227, 89, 60, 0) 100%)",
          }}
        />

        {/* Sliding world track */}
        <div
          ref={trackRef}
          className="relative z-10 h-full w-max will-change-transform"
        >
          {/* Title block seated directly above the hand-drawn opening underline */}
          <div
            ref={titleWrapRef}
            className="absolute z-20 max-w-lg"
            style={{ left: "8vw", top: "24svh" }}
          >
            <div className="overflow-hidden pb-3">
              <h2
                id="amenities-heading"
                className="font-serif text-[clamp(3.6rem,9.2vw,7.8rem)] font-light leading-[0.94] tracking-[-0.03em] text-[#FFFFFF]"
              >
                <span
                  ref={titleHeadingRef}
                  className="block will-change-[transform,opacity]"
                >
                  Amenities
                </span>
              </h2>
            </div>
            <div className="overflow-hidden">
              <p
                ref={titleSubRef}
                className="mt-3 font-sans text-[14px] font-semibold tracking-[0.18em] text-[#FAF6F1] uppercase md:text-[15px] will-change-[transform,opacity]"
              >
                Eight things we never compromise on
              </p>
            </div>
          </div>

          {/* ONE continuous organic master SVG path + detail strokes + glowing pen tip */}
          <svg
            ref={masterSvgRef}
            aria-hidden="true"
            fill="none"
            className="pointer-events-none relative z-10 block h-full overflow-visible"
          >
            <path
              ref={masterPathRef}
              stroke="#FFFFFF"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {EIGHT_AMENITIES.map((item, idx) =>
              (item.detailPaths?.(0, 64, 1) ?? []).map((_, dIdx) => (
                <path
                  key={`${item.id}-detail-${dIdx}`}
                  ref={(el) => {
                    if (!detailPathRefs.current[idx]) detailPathRefs.current[idx] = [];
                    detailPathRefs.current[idx][dIdx] = el;
                  }}
                  stroke="#FAF6F1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))
            )}
            <circle
              ref={penDotRef}
              r="7"
              fill="#FFFFFF"
              className="transition-opacity duration-200"
              style={{ opacity: 0 }}
            />
          </svg>

          {/* Real semantic <ul> of all 8 amenities positioned strictly to each icon's alternating HIGH/LOW slot */}
          <ul className="pointer-events-none absolute inset-0 z-20">
            {EIGHT_AMENITIES.map((item, idx) => {
              const isHigh = idx % 2 === 0;
              return (
                <li
                  key={item.id}
                  ref={(el) => {
                    nodeLabelRefs.current[idx] = el;
                  }}
                  className="pointer-events-auto absolute will-change-transform"
                >
                  <div
                    ref={(el) => {
                      nodeFadeRefs.current[idx] = el;
                    }}
                    className={`flex flex-col items-start text-left will-change-[transform,opacity] ${isHigh ? "" : "flex-col-reverse"
                      }`}
                  >
                    {/* Delicate hairline + dot connector to the drawn shape */}
                    <div
                      aria-hidden="true"
                      className={`flex flex-col items-start pl-1 ${isHigh ? "mb-3" : "mt-3"
                        }`}
                    >
                      {isHigh ? (
                        <>
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FAF6F1]" />
                          <span className="ml-[2px] h-5 w-px bg-[#FAF6F1]/55" />
                        </>
                      ) : (
                        <>
                          <span className="ml-[2px] h-5 w-px bg-[#FAF6F1]/55" />
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FAF6F1]" />
                        </>
                      )}
                    </div>

                    <div
                      ref={(el) => {
                        nodePulseRefs.current[idx] = el;
                      }}
                      className="will-change-transform"
                    >
                      <span className="font-serif text-[20px] font-light tracking-[0.06em] text-[#FAF6F1] tabular-nums md:text-[22px]">
                        {item.num} / 08
                      </span>
                      <h3 className="mt-1 font-serif text-[clamp(1.85rem,2.7vw,2.6rem)] font-light leading-[1.06] tracking-[-0.02em] text-[#FFFFFF]">
                        {item.titleParts.map((part, pIdx) =>
                          part.italic ? (
                            <span key={pIdx} className="italic text-[#FAF6F1]">
                              {part.text}
                            </span>
                          ) : (
                            <React.Fragment key={pIdx}>{part.text}</React.Fragment>
                          )
                        )}
                      </h3>
                      <p className="mt-2 font-sans text-[14.5px] leading-[1.55] text-[#FAF6F1] md:text-[15.5px]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
