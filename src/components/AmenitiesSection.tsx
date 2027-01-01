"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Users } from "lucide-react";
import { Ipad } from "@/components/ui/ipad";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG } from "@/data/siteConfig";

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

/**
 * Hand-drawn architectural line-art paths in a 1600x1000 viewBox aligned directly
 * to `public/images/rooms/double-bed-1.webp` (A/C Double Bed).
 * Sketched stroke-by-stroke inside the iPad before crossfading to the real photograph.
 */
const ROOM_SKETCH_STROKES: readonly { d: string; weight?: number; opacity?: number }[] = [
  // Room envelope, ceiling soffit, floor perspective & ceiling fan
  { d: "M372,48 C410,118 545,126 1120,126 C1222,126 1296,104 1365,68", weight: 2.2, opacity: 0.72 },
  { d: "M942,126 L942,566", weight: 1.6, opacity: 0.55 },
  { d: "M376,126 L376,596", weight: 1.6, opacity: 0.55 },
  { d: "M376,596 L942,566", weight: 1.8, opacity: 0.65 },
  { d: "M640,582 L416,990", weight: 1.1, opacity: 0.28 },
  { d: "M760,575 L882,990", weight: 1.1, opacity: 0.28 },
  { d: "M376,735 L942,700", weight: 1.1, opacity: 0.26 },
  { d: "M772,126 L772,154 M738,154 C758,144 786,144 806,154 M690,148 L854,158", weight: 1.8, opacity: 0.68 },
  // Left TV console wall unit & desk counter
  { d: "M88,146 L248,156 L248,708 L88,718 Z", weight: 2.4, opacity: 0.9 },
  { d: "M204,406 L246,414 L246,590 L204,582 Z", weight: 2.2, opacity: 0.92 },
  { d: "M124,606 L368,600 L368,816 L124,864", weight: 2.2, opacity: 0.88 },
  // Window frame & coastal foliage silhouettes inside glass
  { d: "M408,296 L682,296 L682,542 L408,542 Z", weight: 2.6, opacity: 0.95 },
  { d: "M422,310 L668,310 L668,528 L422,528 Z", weight: 1.6, opacity: 0.62 },
  { d: "M458,522 C474,458 516,416 566,368 M518,522 C568,452 612,418 652,354 M440,428 C482,392 522,388 574,404", weight: 1.4, opacity: 0.48 },
  // Left & right cinched curtain drapes
  { d: "M256,146 C254,282 276,392 274,480 C272,535 264,578 262,612 M298,146 C294,284 308,396 300,482 C294,536 286,576 284,612 M340,148 C332,286 336,396 328,482 C324,536 320,576 318,610", weight: 1.8, opacity: 0.78 },
  { d: "M698,146 C704,282 728,392 724,480 C720,534 712,576 710,610 M740,148 C742,284 756,394 748,480 C744,536 738,578 736,612 M782,150 C778,284 780,394 770,482 C766,536 762,578 760,612", weight: 1.8, opacity: 0.78 },
  // Accent chair by window
  { d: "M412,670 C438,662 472,638 494,578 C490,632 472,674 440,686 C408,696 392,690 388,678", weight: 2.2, opacity: 0.9 },
  { d: "M402,692 L392,792 M435,686 L430,782 M476,682 L494,775 M492,672 L508,765", weight: 1.9, opacity: 0.85 },
  // Framed traditional artwork on right wall
  { d: "M1082,296 L1356,238 L1356,422 L1082,436 Z", weight: 2.6, opacity: 0.95 },
  { d: "M1098,308 L1340,256 L1340,410 L1098,422 Z", weight: 1.4, opacity: 0.58 },
  { d: "M1134,378 C1175,332 1218,386 1256,326 C1280,296 1304,358 1322,334 M1142,350 C1185,322 1226,336 1264,306", weight: 1.3, opacity: 0.45 },
  // Upholstered headboard, bedside sconce lamps & right nightstand
  { d: "M1016,496 L1392,520 L1392,600 L1016,568 Z", weight: 2.4, opacity: 0.9 },
  { d: "M980,478 L1018,482 L1018,518 L980,514 Z", weight: 2.1, opacity: 0.9 },
  { d: "M1412,516 L1480,522 L1480,584 L1412,576 Z", weight: 2.3, opacity: 0.92 },
  { d: "M1302,724 L1496,706 L1546,742 L1354,768 Z M1302,724 L1302,834 L1496,884 L1546,840 L1546,742", weight: 2.2, opacity: 0.88 },
  // Queen bed frame, mattress, crisp pillows & folded swan towel centerpiece
  { d: "M684,616 C836,602 996,588 1110,582 C1222,618 1308,650 1358,676 C1210,702 1014,740 860,764 C770,716 712,670 684,616 Z", weight: 2.8, opacity: 0.98 },
  { d: "M684,616 L684,690 C746,746 810,790 860,818 L1358,736 L1358,676", weight: 2.5, opacity: 0.94 },
  { d: "M678,690 C746,746 816,796 860,830 L1362,746 L1362,776 L860,862 C816,828 746,776 678,722 Z", weight: 2.5, opacity: 0.92 },
  { d: "M986,546 C1028,542 1068,548 1094,578 C1065,606 1014,612 982,592 Z", weight: 2.2, opacity: 0.94 },
  { d: "M1044,558 C1088,554 1126,564 1148,596 C1118,624 1068,628 1038,608 Z", weight: 2.2, opacity: 0.94 },
  { d: "M1136,574 C1184,576 1236,592 1266,624 C1224,652 1164,658 1126,634 Z", weight: 2.4, opacity: 0.96 },
  { d: "M820,628 C824,606 838,596 844,618 L844,652 C876,650 912,656 948,668", weight: 2.2, opacity: 0.92 },
];

interface PathGeometry {
  masterD: string;
  totalWidth: number;
  titleX: number;
  titleW: number;
  titleY: number;
  baseY: number;
  pinX: number;
  iconSize: number;
  strokeW: number;
  ipadScreenW: number;
  ipadScreenH: number;
  ipadPad: number;
  ipadOuterW: number;
  ipadOuterH: number;
  ipadCenterX: number;
  ipadCenterY: number;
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
    ipadLeadStart: number;
    ipadLeadEnd: number;
    totalLen: number;
  };
}

/** Build the single continuous flowing master path (horizontal-tangent cubic Beziers, zero corners). */
function buildSectionGeometry(
  vw: number,
  vh: number,
  isDesktop: boolean,
  minTitleY = 0
): PathGeometry {
  const iconSize = isDesktop ? Math.min(204, Math.max(150, vw * 0.14)) : Math.min(132, Math.max(106, vw * 0.3));
  const iconScale = iconSize / 128;
  const strokeW = isDesktop ? 7 : 5;
  const pinX = vw * (isDesktop ? 0.58 : 0.55);
  const baseY = vh * (isDesktop ? 0.49 : 0.5);
  const ampY = vh * (isDesktop ? 0.165 : 0.11);

  const titleX = isDesktop ? Math.max(64, vw * 0.08) : 28;
  const titleW = isDesktop
    ? Math.min(460, vw * 0.36)
    : Math.min(300, Math.max(220, vw - 56));
  const titleY = Math.max(baseY + (isDesktop ? 16 : 22), minTitleY);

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

  // Continue the exact same white line straight into the left edge of the @eldoraui iPad mockup!
  const ipadAspect = isDesktop ? 520 / 400 : 400 / 520;
  const ipadOuterW = isDesktop
    ? Math.min(820, vw * 0.66, Math.max(360, vh - 210) * ipadAspect)
    : Math.min(vw * 0.84, 340, Math.max(260, vh - 220) * ipadAspect);
  const ipadOuterH = ipadOuterW / ipadAspect;
  // Exact inner screen aperture percentages matching src/components/ui/ipad.tsx
  const ipadScreenW = ipadOuterW * (isDesktop ? 457.25 / 520 : 342.87 / 400);
  const ipadScreenH = ipadOuterH * (isDesktop ? 342.87 / 400 : 457.25 / 520);
  const ipadPad = 0;
  const ipadCenterX = prevX + (isDesktop ? Math.max(420, vw * 0.44) : Math.max(260, vw * 0.62)) + ipadOuterW / 2;
  // Tuck white line slightly behind the outer #aaabac aluminum edge (18.58/520 desk, 15.15/400 portrait)
  const ipadLeftEdgeX = ipadCenterX - ipadOuterW * (isDesktop ? 0.464 : 0.456);
  // Keep mobile iPad slightly higher so it sits comfortably above iOS Safari's bottom URL bar
  const ipadCenterY = vh * (isDesktop ? 0.56 : 0.49);

  const leadDx = ipadLeftEdgeX - prevX;
  const trailD =
    `C${(prevX + leadDx * 0.44).toFixed(1)},${prevY.toFixed(1)} ` +
    `${(prevX + leadDx * 0.56).toFixed(1)},${ipadCenterY.toFixed(1)} ` +
    `${ipadLeftEdgeX.toFixed(1)},${ipadCenterY.toFixed(1)}`;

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

  const ipadLeadStart = measure(running);
  running += " " + trailD;
  const ipadLeadEnd = measure(running);
  const totalLen = ipadLeadEnd;
  document.body.removeChild(tmpSvg);

  return {
    masterD,
    totalWidth: ipadCenterX + vw * 0.85,
    titleX,
    titleW,
    titleY,
    baseY,
    pinX,
    iconSize,
    strokeW,
    ipadScreenW,
    ipadScreenH,
    ipadPad,
    ipadOuterW,
    ipadOuterH,
    ipadCenterX,
    ipadCenterY,
    nodes,
    ranges: {
      titleEnd,
      waveInStart,
      waveInEnd,
      iconStart,
      iconEnd,
      ipadLeadStart,
      ipadLeadEnd,
      totalLen,
    },
  };
}

/**
 * AMENITIES — Terracotta (#E3593C) horizontal journey:
 *  - Revealed directly on the same #E3593C background the instant About's pinned "26"
 *    zoom finishes and unpins (zero rising orange strip, zero cream flash, zero veil).
 *  - ONE continuous organic flowing cubic-Bezier master path (starts as the underline
 *    under "Amenities", zero corners, zero rigid straight runs).
 *  - Alternating HIGH / LOW rhythm (odd HIGH + label below, even LOW + label above)
 *    with delicate hairline + dot connectors & consistent tabular typography.
 *  - Icons STAY permanently drawn as the track slides past — zero morph-back!
 *    Detail strokes stagger right after main icon stroke + 1.04->1 settle pulse.
 *  - Position-locked TRAVEL -> ARRIVE -> DRAW -> HOLD (28%!) -> RELEASE per amenity.
 */
export function AmenitiesSection() {
  const rootRef = useRef<HTMLDivElement>(null);

  const stageRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const masterSvgRef = useRef<SVGSVGElement>(null);
  const masterPathRef = useRef<SVGPathElement>(null);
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

  // Continued-line iPad showcase + room sketch -> real photo -> zoom straight into #rooms
  const ipadAnchorRef = useRef<HTMLDivElement>(null);
  const ipadCardRef = useRef<HTMLDivElement>(null);
  const ipadHeaderRef = useRef<HTMLDivElement>(null);
  const ipadScreenRef = useRef<HTMLDivElement>(null);
  const ipadSketchWrapRef = useRef<HTMLDivElement>(null);
  const ipadSketchPathRefs = useRef<(SVGPathElement | null)[]>([]);
  const ipadPhotoWrapRef = useRef<HTMLDivElement>(null);
  const ipadUiOverlayRef = useRef<HTMLDivElement>(null);
  const [isMobileIpad, setIsMobileIpad] = useState(false);

  const { prefersReducedMotion } = useSmoothScroll();
  const rooms = SITE_CONFIG.rooms;
  const featuredRoom = rooms[0];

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
      delete document.body.dataset.amenitiesOrange;
      if (document.body.dataset.aboutOrange !== "true") {
        delete document.body.dataset.theme;
      }
    };
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      const stage = stageRef.current;
      const track = trackRef.current;
      const masterSvg = masterSvgRef.current;
      const masterPath = masterPathRef.current;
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
          onEnter: () => {
            document.body.dataset.amenitiesOrange = "true";
            document.body.dataset.theme = "on-orange";
          },
          onEnterBack: () => {
            document.body.dataset.amenitiesOrange = "true";
            document.body.dataset.theme = "on-orange";
          },
          onLeave: () => {
            delete document.body.dataset.amenitiesOrange;
            if (document.body.dataset.aboutOrange !== "true") {
              delete document.body.dataset.theme;
            }
          },
          onLeaveBack: () => {
            delete document.body.dataset.amenitiesOrange;
            if (document.body.dataset.aboutOrange !== "true") {
              delete document.body.dataset.theme;
            }
          },
        });
        return () => {
          st.kill();
          delete document.body.dataset.amenitiesOrange;
          if (document.body.dataset.aboutOrange !== "true") {
            delete document.body.dataset.theme;
          }
        };
      }

      const sujayEase = gsap.parseEase("sujay");
      const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

      let stageOnOrange = false;
      const syncTheme = () => {
        if (stageOnOrange) {
          document.body.dataset.amenitiesOrange = "true";
        } else {
          delete document.body.dataset.amenitiesOrange;
        }
        if (
          document.body.dataset.aboutOrange === "true" ||
          document.body.dataset.amenitiesOrange === "true"
        ) {
          document.body.dataset.theme = "on-orange";
        } else {
          delete document.body.dataset.theme;
        }
      };

      // Keep Amenities pulled up by CSS -mt-[100svh] (stable across mobile URL-bar height shifts —
      // never overwrite marginTop with window.innerHeight on resize, which jumps mobile scroll).

      // Hide Amenities until About's wave completes AND smoothly crossfade out once iPad reaches Rooms at top:0
      let aboutComplete = false;
      let doneAtEnd = false;
      let paintRooms = false;
      let hideTimer: number | null = null;
      let lastDispatchedRevealed: boolean | null = null;
      let lastDispatchedPaint: boolean | null = null;

      const clearHideTimer = () => {
        if (hideTimer !== null) {
          window.clearTimeout(hideTimer);
          hideTimer = null;
        }
      };

      const dispatchRoomsPaint = (paint: boolean) => {
        if (lastDispatchedPaint === paint) return;
        lastDispatchedPaint = paint;
        window.dispatchEvent(
          new CustomEvent("sujay:rooms-paint", { detail: { paint } })
        );
      };

      const syncStageVisibility = (fadeOut = false) => {
        const revealed = aboutComplete && !doneAtEnd;
        if (revealed) {
          clearHideTimer();
          stage.style.transition = "none";
          stage.style.visibility = "visible";
          stage.style.opacity = "1";
          stage.style.pointerEvents = "auto";
        } else if (doneAtEnd && fadeOut) {
          // Smooth optical dissolve directly onto the already-painted live Rooms section underneath
          clearHideTimer();
          stage.style.pointerEvents = "none";
          stage.style.transition = "opacity 260ms cubic-bezier(0.22, 1, 0.36, 1)";
          stage.style.opacity = "0";
          hideTimer = window.setTimeout(() => {
            hideTimer = null;
            if (doneAtEnd) {
              stage.style.visibility = "hidden";
              stage.style.transition = "none";
            }
          }, 280);
        } else {
          clearHideTimer();
          stage.style.transition = "none";
          stage.style.visibility = "hidden";
          stage.style.opacity = "0";
          stage.style.pointerEvents = "none";
        }

        // Notify RoomsSection so Room 01 always starts cleanly on photo 1 after entering through the iPad
        if (lastDispatchedRevealed !== doneAtEnd) {
          lastDispatchedRevealed = doneAtEnd;
          if (doneAtEnd) {
            document.body.dataset.roomsRevealed = "true";
          } else {
            delete document.body.dataset.roomsRevealed;
          }
          window.dispatchEvent(
            new CustomEvent("sujay:rooms-revealed", { detail: { revealed: doneAtEnd } })
          );
        }
      };
      syncStageVisibility(false);

      const onAboutZoomState = (e: Event) => {
        const detail = (e as CustomEvent<{ complete?: boolean }>).detail;
        aboutComplete = Boolean(detail?.complete);
        syncStageVisibility();
      };
      window.addEventListener("sujay:about-zoom-state", onAboutZoomState);

      // ===== CONTINUOUS ORGANIC MASTER PATH + POSITION-LOCKED DRAW/HOLD =====
      const mm = gsap.matchMedia();

      const setupHorizontal = (isDesktop: boolean) => {
        if (!masterSvg || !masterPath) return;

        let geo = buildSectionGeometry(window.innerWidth, stage.clientHeight || window.innerHeight, isDesktop);
        const detailLengths: number[][] = [];
        const sketchLengths: number[] = [];
        let ipadCoverScale = 1.8;
        let fullOuterW = geo.ipadOuterW;
        let fullOuterH = geo.ipadOuterH;
        let fullScreenW = geo.ipadScreenW;
        let fullScreenH = geo.ipadScreenH;
        let restScale = 1;

        const applyGeometryToDom = () => {
          const vw = window.innerWidth;
          const vh = stage.clientHeight || window.innerHeight;
          const titleGap = isDesktop ? 28 : 26;
          const minTitleTop = isDesktop ? 96 : 92;
          const titleBoxW = isDesktop
            ? Math.min(460, vw * 0.36)
            : Math.min(300, Math.max(220, vw - 56));

          // Constrain mobile title width to match underline span before measuring wrapped height
          let titleH = isDesktop ? 172 : 140;
          if (titleWrapRef.current) {
            titleWrapRef.current.style.maxWidth = isDesktop ? "" : `${titleBoxW}px`;
            titleH = titleWrapRef.current.offsetHeight || titleH;
          }

          const minTitleY = minTitleTop + titleH + titleGap;
          geo = buildSectionGeometry(vw, vh, isDesktop, minTitleY);

          masterSvg.setAttribute("width", String(geo.totalWidth));
          masterSvg.setAttribute("height", String(vh));
          masterSvg.setAttribute("viewBox", `0 0 ${geo.totalWidth} ${vh}`);
          masterPath.setAttribute("d", geo.masterD);
          masterPath.setAttribute("stroke-width", String(geo.strokeW));
          masterPath.style.strokeDasharray = `${geo.ranges.totalLen}`;
          masterPath.style.strokeDashoffset = `${geo.ranges.totalLen}`;
          masterPath.style.opacity = "0";
          masterPath.style.visibility = "hidden";

          // Position title block strictly above title underline with guaranteed clearance
          if (titleWrapRef.current) {
            titleWrapRef.current.style.left = `${geo.titleX}px`;
            titleWrapRef.current.style.top = `${Math.round(geo.titleY - titleH - titleGap)}px`;
          }

          // Compute zoom cover scale using the tallest possible mobile viewport height (100lvh / collapsed URL bar)
          const coverVh = Math.max(vh, window.innerHeight, window.visualViewport?.height ?? 0);
          ipadCoverScale =
            Math.max(
              vw / Math.max(80, geo.ipadScreenW - 22),
              coverVh / Math.max(80, geo.ipadScreenH - 22)
            ) * 1.05;

          // Render the iPad at FULL zoomed pixel resolution and scale DOWN at rest (restScale -> 1.0)
          // so Chrome & iOS Safari never stretch a small cached bitmap — 100% razor-sharp!
          fullOuterW = geo.ipadOuterW * ipadCoverScale;
          fullOuterH = geo.ipadOuterH * ipadCoverScale;
          fullScreenW = geo.ipadScreenW * ipadCoverScale;
          fullScreenH = geo.ipadScreenH * ipadCoverScale;
          restScale = 1 / ipadCoverScale;

          // Size the realistic @eldoraui iPad frame to full zoomed resolution
          setIsMobileIpad(!isDesktop);
          if (ipadCardRef.current) {
            ipadCardRef.current.style.width = `${fullOuterW.toFixed(1)}px`;
            ipadCardRef.current.style.height = `${fullOuterH.toFixed(1)}px`;
          }
          if (ipadScreenRef.current) {
            // Exact @eldoraui screen aperture inside the 520x400 (desktop) or 400x520 (mobile) SVG
            if (isDesktop) {
              ipadScreenRef.current.style.left = "6.0327%";
              ipadScreenRef.current.style.top = "7.1175%";
              ipadScreenRef.current.style.width = "87.9327%";
              ipadScreenRef.current.style.height = "85.7175%";
              ipadScreenRef.current.style.borderRadius = "2.1% / 2.8%";
            } else {
              ipadScreenRef.current.style.left = "7.1175%";
              ipadScreenRef.current.style.top = "6.0327%";
              ipadScreenRef.current.style.width = "85.7175%";
              ipadScreenRef.current.style.height = "87.9327%";
              ipadScreenRef.current.style.borderRadius = "2.8% / 2.1%";
            }
          }
          if (ipadHeaderRef.current) {
            const headerTop = Math.max(
              isDesktop ? 82 : 70,
              geo.ipadCenterY - geo.ipadOuterH / 2 - (isDesktop ? 104 : 74)
            );
            ipadHeaderRef.current.style.top = `${headerTop.toFixed(1)}px`;
          }

          // Measure every architectural room-sketch stroke length once
          ROOM_SKETCH_STROKES.forEach((_, sIdx) => {
            const el = ipadSketchPathRefs.current[sIdx];
            if (!el) return;
            const len = el.getTotalLength();
            sketchLengths[sIdx] = len;
            el.style.strokeDasharray = `${len}`;
            el.style.strokeDashoffset = `${len}`;
          });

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
              el.style.opacity = "0";
              el.style.visibility = "hidden";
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
        const titleSlice = 0.06;
        const amenitiesSpan = 0.63; // 0.06 -> 0.69 (all 8 amenities keep generous pace)
        const amenitiesEnd = titleSlice + amenitiesSpan;
        const unitSlice = amenitiesSpan / count;
        // Continued line -> iPad popup -> architectural room sketch -> photo reveal -> zoom straight into #rooms
        const totalScrollPct = count * (isDesktop ? 105 : 92) + (isDesktop ? 440 : 400);

        const applyHorizontal = (p: number) => {
          const vw = window.innerWidth;
          const vh = stage.clientHeight || window.innerHeight;
          const R = geo.ranges;
          const lastNode = geo.nodes[count - 1];
          const lastStopX = geo.pinX - lastNode.cx;
          const ipadStopX = vw / 2 - geo.ipadCenterX;

          let trackX = 0;
          let drawLen = 0;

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
            trackX = 0;
          } else if (p < amenitiesEnd) {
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
            const localT = clamp01(rel - idx);
            const node = geo.nodes[idx];
            const prevStopX = idx === 0 ? 0 : geo.pinX - geo.nodes[idx - 1].cx;
            const thisStopX = geo.pinX - node.cx;

            if (localT < 0.3) {
              const tt = sujayEase(localT / 0.3);
              trackX = prevStopX + (thisStopX - prevStopX) * tt;
              drawLen = R.waveInStart[idx] + (R.waveInEnd[idx] - R.waveInStart[idx]) * tt;
            } else if (localT < 0.64) {
              trackX = thisStopX;
              const dt = sujayEase((localT - 0.3) / 0.34);
              drawLen = R.iconStart[idx] + (R.iconEnd[idx] - R.iconStart[idx]) * dt;
            } else {
              trackX = thisStopX;
              drawLen = R.iconEnd[idx];
            }
          } else {
            // BEAT 5 — Continued white line carries directly into the @manuarora700 iPad center stage!
            const lineCarryT = sujayEase(clamp01((p - amenitiesEnd) / 0.075));
            trackX = lastStopX + (ipadStopX - lastStopX) * lineCarryT;
            drawLen = R.ipadLeadStart + (R.ipadLeadEnd - R.ipadLeadStart) * lineCarryT;
          }

          // Apply horizontal track transform (pure GPU translate3d)
          track.style.transform = `translate3d(${trackX.toFixed(1)}px, 0, 0)`;

          // Draw master stroke permanently (hidden at 0 length so round-cap dot never appears)
          // Fade master stroke gently only during the final zoom inside the iPad screen
          const lineFadeOut = sujayEase(clamp01((p - 0.925) / 0.03));
          const clampedLen = Math.max(0, Math.min(R.totalLen, drawLen));
          const showMaster = clampedLen > 1 && lineFadeOut < 0.999;
          masterPath.style.strokeDashoffset = `${(R.totalLen - clampedLen).toFixed(1)}`;
          masterPath.style.opacity = showMaster ? (1 - lineFadeOut).toFixed(3) : "0";
          masterPath.style.visibility = showMaster ? "visible" : "hidden";

          // Fade left-third dimming veil in after opening title scrolls left, and out as iPad arrives
          if (leftVeilRef.current) {
            const veilIn = clamp01((p - 0.06) / 0.08);
            const veilOut = clamp01((p - amenitiesEnd) / 0.06);
            leftVeilRef.current.style.opacity = (veilIn * (1 - veilOut)).toFixed(3);
          }

          // Update every amenity's detail strokes, overshoot-settle, label reveal, parallax & idle float
          geo.nodes.forEach((node, i) => {
            const nodeStart = titleSlice + i * unitSlice;
            const iconDoneP = nodeStart + unitSlice * 0.64;
            const localT = (p - nodeStart) / unitSlice;

            const dEls = detailPathRefs.current[i] ?? [];
            const dLens = detailLengths[i] ?? [];

            dEls.forEach((el, dIdx) => {
              if (!el) return;
              const len = dLens[dIdx] || 0;
              const staggerDelay = Math.min(0.12, dIdx * 0.024);
              const dt = sujayEase(clamp01((p - (iconDoneP - unitSlice * 0.05 + unitSlice * staggerDelay)) / (unitSlice * 0.14)));
              const showDetail = dt > 0.005;
              el.style.strokeDashoffset = `${(len * (1 - dt)).toFixed(1)}`;
              el.style.opacity = showDetail ? "1" : "0";
              el.style.visibility = showDetail ? "visible" : "hidden";
            });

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

          // ===== PHASE 6: CONTINUED-LINE IPAD -> ROOM SKETCH -> REAL PHOTO -> ZOOM INTO ROOMS =====
          const ipadAnchor = ipadAnchorRef.current;
          const ipadCard = ipadCardRef.current;
          const ipadHeader = ipadHeaderRef.current;
          const ipadSketchWrap = ipadSketchWrapRef.current;
          const ipadPhotoWrap = ipadPhotoWrapRef.current;

          if (ipadAnchor && ipadCard && ipadHeader && ipadSketchWrap && ipadPhotoWrap) {
            const showIpad = p >= amenitiesEnd - 0.005;
            ipadAnchor.style.visibility = showIpad ? "visible" : "hidden";
            ipadHeader.style.visibility = showIpad ? "visible" : "hidden";

            if (showIpad) {
              // Follow exact trackX so the iPad physically arrives attached to the continued white line!
              const ipadScreenCX = trackX + geo.ipadCenterX;
              const ipadScreenLeft = ipadScreenCX - fullOuterW / 2;
              const ipadScreenTop = geo.ipadCenterY - fullOuterH / 2;

              // Smooth dolly zoom straight into the screen (scales DOWN at rest -> native 1.0 at full-bleed!)
              const popT = sujayEase(clamp01((p - (amenitiesEnd + 0.02)) / 0.08));
              const zoomRaw = clamp01((p - 0.928) / 0.058);
              const zoomT = zoomRaw < 0.5
                ? 2 * zoomRaw * zoomRaw
                : 1 - Math.pow(-2 * zoomRaw + 2, 2) / 2;

              const rotateX = (1 - popT) * 22;
              const baseScale = restScale * (0.84 + 0.16 * popT);
              const finalScale = baseScale * Math.pow(ipadCoverScale, zoomT);
              const centerShiftY = (1 - popT) * 32 + (vh / 2 - geo.ipadCenterY) * zoomT;
              const centerShiftX = (vw / 2 - ipadScreenCX) * zoomT;

              ipadAnchor.style.transform = `translate3d(${(ipadScreenLeft + centerShiftX).toFixed(1)}px, ${(ipadScreenTop + centerShiftY).toFixed(1)}px, 0)`;
              ipadCard.style.opacity = clamp01((p - (amenitiesEnd + 0.015)) / 0.045).toFixed(3);
              ipadCard.style.transform =
                zoomT >= 0.999
                  ? "scale(1)"
                  : `rotateX(${rotateX.toFixed(2)}deg) scale(${finalScale.toFixed(4)})`;

              // Heading "Take a look at our rooms" fades gently in & rises cleanly out before zoom
              const headIn = sujayEase(clamp01((p - (amenitiesEnd + 0.055)) / 0.048));
              const headOut = sujayEase(clamp01((p - 0.916) / 0.03));
              ipadHeader.style.opacity = (headIn * (1 - headOut)).toFixed(3);
              ipadHeader.style.transform = `translate3d(0, ${((1 - headIn) * 20 - headOut * 40).toFixed(1)}px, 0)`;

              // Sketch the real A/C Double Bed room stroke-by-stroke inside the iPad screen (0.76 -> 0.875)
              const sketchOverall = clamp01((p - (amenitiesEnd + 0.07)) / 0.11);
              const sketchCount = ROOM_SKETCH_STROKES.length;
              for (let sIdx = 0; sIdx < sketchCount; sIdx++) {
                const el = ipadSketchPathRefs.current[sIdx];
                if (!el) continue;
                const len = sketchLengths[sIdx] || 0;
                const startFrac = (sIdx / sketchCount) * 0.62;
                const st = sujayEase(clamp01((sketchOverall - startFrac) / 0.38));
                el.style.strokeDashoffset = `${(len * (1 - st)).toFixed(1)}`;
              }

              // Crossfade smoothly from hand-drawn room sketch -> real glowing A/C Double Bed photograph + UI!
              const photoIn = sujayEase(clamp01((p - 0.862) / 0.052));
              ipadPhotoWrap.style.opacity = photoIn.toFixed(3);
              ipadSketchWrap.style.opacity = (1 - photoIn).toFixed(3);

              // Keep the room title, details, BOOK button, and all 5 thumbnails 100% solid & unclipped
              // by gently lifting/scaling the UI layer into the viewport's visible safe zone as we zoom in.
              if (ipadUiOverlayRef.current) {
                const visW = vw / finalScale;
                const visH = vh / finalScale;
                const cropY = Math.max(0, (fullScreenH - visH) / 2);
                const fitRatio = Math.min(1, visW / Math.max(1, fullScreenW), visH / Math.max(1, fullScreenH));
                const targetUiScale = isDesktop
                  ? Math.min(1, Math.max(0.78, fitRatio))
                  : Math.min(1, (visW / Math.max(1, fullScreenW)) * 0.96);
                const curUiScale = 1 + (targetUiScale - 1) * zoomT;
                const curUiLiftY = -cropY * zoomT;
                ipadUiOverlayRef.current.style.opacity = "1";
                ipadUiOverlayRef.current.style.transformOrigin = "center bottom";
                ipadUiOverlayRef.current.style.transform = `translate3d(0, ${curUiLiftY.toFixed(1)}px, 0) scale(${curUiScale.toFixed(4)})`;
              }
            }

            // Flip theme off terracotta smoothly as the dark room fills the viewport
            const shouldOrange = stageOnOrange && p < 0.962;
            if (shouldOrange) {
              document.body.dataset.amenitiesOrange = "true";
              document.body.dataset.theme = "on-orange";
            } else {
              delete document.body.dataset.amenitiesOrange;
              if (document.body.dataset.aboutOrange !== "true") {
                delete document.body.dataset.theme;
              }
            }

            // Pre-paint live Rooms strictly behind the opaque zoomed iPad before handoff (zero black flash!)
            const nextPaint = p >= 0.85 || doneAtEnd;
            if (nextPaint !== paintRooms) {
              paintRooms = nextPaint;
              dispatchRoomsPaint(paintRooms);
            }
          }
        };

        applyHorizontal(0);

        const st = ScrollTrigger.create({
          trigger: stage,
          start: "top top",
          end: `+=${totalScrollPct}%`,
          pin: true,
          scrub: 0.78,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            applyGeometryToDom();
            applyHorizontal(self.progress);
            aboutComplete = self.scroll() >= self.start - 1;
            const atRooms = self.scroll() >= self.end - 1;
            doneAtEnd = atRooms;
            paintRooms = self.progress >= 0.85 || atRooms;
            dispatchRoomsPaint(paintRooms);
            syncStageVisibility(false);
          },
          onEnter: () => {
            aboutComplete = true;
            doneAtEnd = false;
            stageOnOrange = true;
            syncStageVisibility(false);
            syncTheme();
          },
          onEnterBack: () => {
            aboutComplete = true;
            doneAtEnd = false;
            paintRooms = true;
            dispatchRoomsPaint(true);
            stageOnOrange = true;
            syncStageVisibility(false);
            syncTheme();
          },
          onLeave: () => {
            applyHorizontal(1);
            paintRooms = true;
            dispatchRoomsPaint(true);
            doneAtEnd = true;
            stageOnOrange = false;
            syncStageVisibility(true);
            syncTheme();
          },
          onLeaveBack: () => {
            aboutComplete = false;
            doneAtEnd = false;
            paintRooms = false;
            dispatchRoomsPaint(false);
            stageOnOrange = false;
            syncStageVisibility(false);
            syncTheme();
          },
          onUpdate: (self) => {
            applyHorizontal(self.progress);
            if (!doneAtEnd && self.scroll() >= self.end - 1) {
              paintRooms = true;
              dispatchRoomsPaint(true);
              doneAtEnd = true;
              stageOnOrange = false;
              syncStageVisibility(true);
              syncTheme();
            }
          },
        });

        return () => {
          clearHideTimer();
          st.kill();
          stageOnOrange = false;
        };
      };

      mm.add("(min-width: 768px)", () => setupHorizontal(true));
      mm.add("(max-width: 767px)", () => setupHorizontal(false));

      return () => {
        clearHideTimer();
        window.removeEventListener("sujay:about-zoom-state", onAboutZoomState);
        delete document.body.dataset.roomsRevealed;
        aboutComplete = true;
        doneAtEnd = false;
        syncStageVisibility(false);
        stageOnOrange = false;
        delete document.body.dataset.amenitiesOrange;
        if (document.body.dataset.aboutOrange !== "true") {
          delete document.body.dataset.theme;
        }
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
    <div ref={rootRef} className="pointer-events-none relative z-[36] -mt-[100svh] w-full">
      {/* Pinned terracotta horizontal stage (100lvh fills behind iOS Safari's dynamic bar with zero bottom gap!) */}
      <section
        id="amenities"
        ref={stageRef}
        aria-labelledby="amenities-heading"
        style={{ visibility: "hidden", opacity: 0, pointerEvents: "none", perspective: "1200px" }}
        className="relative z-[36] h-[100lvh] w-full overflow-hidden bg-[#E3593C] text-[#FFFFFF]"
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

          {/* ONE continuous organic master SVG path + detail strokes */}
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

        {/* Heading seated above the continued-line iPad showcase */}
        <div
          ref={ipadHeaderRef}
          style={{ opacity: 0, visibility: "hidden" }}
          className="pointer-events-none absolute inset-x-0 z-[33] flex flex-col items-center px-6 text-center will-change-[transform,opacity]"
        >
          <span className="font-sans text-[10px] font-semibold tracking-[0.26em] text-[#FAF6F1]/90 uppercase md:text-[11px]">
            26 Rooms · 5 Categories
          </span>
          <h3 className="mt-1.5 font-serif text-[clamp(2rem,5.2vw,3.9rem)] font-light leading-[1.0] tracking-[-0.025em] text-[#FFFFFF]">
            Take a look at{" "}
            <span className="italic text-[#FAF6F1]">our rooms</span>
          </h3>
        </div>

        {/* Realistic @eldoraui iPad mockup continuing straight off the white line */}
        <div
          ref={ipadAnchorRef}
          style={{ visibility: "hidden", perspective: "1200px" }}
          className="pointer-events-none absolute top-0 left-0 z-[32]"
        >
          <div
            ref={ipadCardRef}
            style={{
              opacity: 0,
              transformOrigin: "center center",
            }}
            className="relative"
          >
            {/* Shadow sits ONLY on bezel SVG so Chrome never flattens the live screen into a blurry filter bitmap */}
            <Ipad
              orientation={isMobileIpad ? "portrait" : "landscape"}
              style={{
                filter:
                  "drop-shadow(0 28px 54px rgba(0,0,0,0.34)) drop-shadow(0 10px 22px rgba(0,0,0,0.22))",
              }}
              className="pointer-events-none absolute inset-0 h-full w-full text-[#14110F]"
              aria-hidden="true"
            />

            {/* Native HTML screen aperture placed exactly over the @eldoraui inner glass */}
            <div
              ref={ipadScreenRef}
              className="absolute overflow-hidden bg-[#14110F] [container-type:size]"
              style={{
                left: "6.0327%",
                top: "7.1175%",
                width: "87.9327%",
                height: "85.7175%",
                borderRadius: "2.1% / 2.8%",
              }}
            >
              {/* Layer 1: Architectural room blueprint sketched stroke-by-stroke in warm ivory */}
              <div
                ref={ipadSketchWrapRef}
                aria-hidden="true"
                className="absolute inset-0 z-10 h-full w-full bg-[#14110F]"
              >
                <div
                  className="absolute inset-0 opacity-35"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(250,246,241,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(250,246,241,0.08) 1px, transparent 1px)",
                    backgroundSize: "40px 40px",
                  }}
                />
                <svg
                  viewBox="0 0 1600 1000"
                  preserveAspectRatio="xMidYMid slice"
                  fill="none"
                  className="relative h-full w-full"
                >
                  {ROOM_SKETCH_STROKES.map((stroke, sIdx) => (
                    <path
                      key={sIdx}
                      ref={(el) => {
                        ipadSketchPathRefs.current[sIdx] = el;
                      }}
                      d={stroke.d}
                      stroke="#FAF6F1"
                      strokeOpacity={stroke.opacity ?? 0.9}
                      strokeWidth={stroke.weight ?? 2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </svg>
              </div>

              {/* Layer 2: Real A/C Double Bed photograph + container-queried Rooms UI (100% unclipped on desktop & phone!) */}
              <div
                ref={ipadPhotoWrapRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="absolute inset-0 z-20 h-full w-full overflow-hidden bg-[#14110F]"
              >
                <Image
                  src={featuredRoom.image}
                  alt={featuredRoom.imageAlt}
                  fill
                  loading="eager"
                  quality={92}
                  sizes="(max-width: 767px) 90vw, 100vw"
                  className="object-cover object-center"
                  draggable={false}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(0deg, rgba(14,14,14,0.82) 0%, rgba(14,14,14,0.34) 40%, rgba(14,14,14,0.12) 100%)",
                  }}
                />

                {/* Fluid container-query UI: stays 100% solid, native-sharp & unclipped */}
                <div ref={ipadUiOverlayRef} className="relative z-10 h-full w-full">
                  {isMobileIpad ? (
                    <div className="flex h-full w-full flex-col justify-end px-[6cqw] pb-[5.5cqw]">
                      <div className="mb-[3cqw] flex items-center gap-[2cqw]">
                        <div className="flex items-center gap-[1.6cqw]">
                          {featuredRoom.gallery.map((_, gIdx) => (
                            <span key={gIdx} className="block h-[2px] w-[7cqw] overflow-hidden rounded-full bg-[#FFFFFF]/28">
                              {gIdx === 0 ? <span className="block h-full w-full bg-[#E3593C]" /> : null}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-[1.4cqw]">
                          <span className="flex h-[5.6cqw] w-[5.6cqw] items-center justify-center rounded-full border border-[#FFFFFF]/28 bg-[#0E0E0E]/40 text-[#FFFFFF]">
                            <ChevronLeft className="h-[3cqw] w-[3cqw]" />
                          </span>
                          <span className="flex h-[5.6cqw] w-[5.6cqw] items-center justify-center rounded-full border border-[#FFFFFF]/28 bg-[#0E0E0E]/40 text-[#FFFFFF]">
                            <ChevronRight className="h-[3cqw] w-[3cqw]" />
                          </span>
                        </div>
                      </div>

                      <p className="font-serif text-[10.8cqw] font-light leading-[1.0] tracking-[-0.025em] text-[#FFFFFF]">
                        {featuredRoom.name}
                      </p>
                      <span className="mt-[2.2cqw] inline-flex items-center gap-[1.6cqw] font-sans text-[2.6cqw] font-medium tracking-[0.16em] text-[#FFFFFF]/88 uppercase">
                        <Users className="h-[3cqw] w-[3cqw] shrink-0 text-[#E3593C]" strokeWidth={1.7} />
                        <span className="truncate">{featuredRoom.capacity}</span>
                      </span>
                      <div className="mt-[2cqw] flex flex-wrap items-baseline gap-x-[2.5cqw] gap-y-[0.5cqw]">
                        <span className="font-serif text-[6.8cqw] font-light italic leading-none text-[#FFFFFF]">
                          {featuredRoom.price}
                        </span>
                        <span className="font-sans text-[2.1cqw] tracking-[0.16em] text-[#FFFFFF]/65 uppercase">
                          {featuredRoom.priceNote}
                        </span>
                      </div>
                      <div className="mt-[3.2cqw] flex items-center gap-[3.5cqw]">
                        <span className="inline-flex h-[8.5cqw] items-center gap-[1.6cqw] rounded-full bg-[#E3593C] px-[4.4cqw] font-sans text-[2.6cqw] font-medium tracking-[0.16em] text-[#FFFFFF] uppercase">
                          <span>Book</span>
                          <ArrowUpRight className="h-[3cqw] w-[3cqw]" strokeWidth={1.75} />
                        </span>
                        <span className="border-b border-[#FFFFFF]/55 pb-[0.6cqw] font-sans text-[2.4cqw] font-medium tracking-[0.18em] text-[#FFFFFF] uppercase">
                          View details
                        </span>
                      </div>

                      {/* 5 real room thumbnails neatly laid out across the bottom */}
                      <div className="mt-[4.8cqw] grid grid-cols-5 gap-[1.6cqw]">
                        {rooms.map((room, i) => (
                          <div key={room.id} className="flex flex-col items-start">
                            <div
                              className={`relative aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-[#1D1917] ${
                                i === 0 ? "opacity-100" : "opacity-65"
                              }`}
                            >
                              <Image src={room.image} alt="" fill sizes="220px" className="object-cover" />
                            </div>
                            <span className="mt-[1cqw] block h-[1.5px] w-full overflow-hidden bg-[#FFFFFF]/22">
                              <span
                                className="block h-full w-full origin-left bg-[#E3593C]"
                                style={{ transform: i === 0 ? "scaleX(0.32)" : "scaleX(0)" }}
                              />
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="relative h-full w-full">
                      {/* Bottom-left room details sized strictly in cqw so zero text EVER clips */}
                      <div className="absolute bottom-[5.8cqw] left-[4.8cqw] max-w-[44cqw]">
                        <div className="mb-[2cqw] flex items-center gap-[1.4cqw]">
                          <div className="flex items-center gap-[0.9cqw]">
                            {featuredRoom.gallery.map((_, gIdx) => (
                              <span
                                key={gIdx}
                                className="block h-[2px] w-[3.6cqw] overflow-hidden rounded-full bg-[#FFFFFF]/28"
                              >
                                {gIdx === 0 ? (
                                  <span className="block h-full w-full bg-[#E3593C]" />
                                ) : null}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center gap-[0.8cqw]">
                            <span className="flex h-[3.2cqw] w-[3.2cqw] items-center justify-center rounded-full border border-[#FFFFFF]/28 bg-[#0E0E0E]/35 text-[#FFFFFF]/88">
                              <ChevronLeft className="h-[1.6cqw] w-[1.6cqw]" />
                            </span>
                            <span className="flex h-[3.2cqw] w-[3.2cqw] items-center justify-center rounded-full border border-[#FFFFFF]/28 bg-[#0E0E0E]/35 text-[#FFFFFF]/88">
                              <ChevronRight className="h-[1.6cqw] w-[1.6cqw]" />
                            </span>
                          </div>
                        </div>

                        <p className="font-serif text-[6.1cqw] font-light leading-[0.98] tracking-[-0.025em] text-[#FFFFFF]">
                          {featuredRoom.name}
                        </p>

                        <div className="mt-[2cqw] flex flex-col gap-[1.8cqw]">
                          <div className="flex flex-wrap items-center gap-x-[1.6cqw] gap-y-[0.8cqw]">
                            <span className="inline-flex items-center gap-[0.9cqw] font-sans text-[1.25cqw] font-medium tracking-[0.16em] text-[#FFFFFF]/88 uppercase">
                              <Users
                                className="h-[1.5cqw] w-[1.5cqw] shrink-0 text-[#E3593C]"
                                strokeWidth={1.7}
                              />
                              {featuredRoom.capacity}
                            </span>
                            <div className="flex items-baseline gap-[1cqw]">
                              <span className="font-serif text-[3.35cqw] font-light italic leading-none text-[#FFFFFF]">
                                {featuredRoom.price}
                              </span>
                              <span className="font-sans text-[1.05cqw] tracking-[0.16em] text-[#FFFFFF]/65 uppercase">
                                {featuredRoom.priceNote}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-[2.2cqw]">
                            <span className="inline-flex h-[4.6cqw] items-center gap-[1cqw] rounded-full bg-[#E3593C] px-[2.4cqw] font-sans text-[1.2cqw] font-medium tracking-[0.16em] text-[#FFFFFF] uppercase">
                              <span>Book</span>
                              <ArrowUpRight className="h-[1.45cqw] w-[1.45cqw]" strokeWidth={1.75} />
                            </span>
                            <span className="border-b border-[#FFFFFF]/55 pb-[0.35cqw] font-sans text-[1.15cqw] font-medium tracking-[0.18em] text-[#FFFFFF] uppercase">
                              View details
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Bottom-right 5 room thumbnails sized strictly inside remaining 45cqw */}
                      <div className="absolute right-[4.2cqw] bottom-[5.8cqw] flex items-start gap-[0.7cqw]">
                        {rooms.map((room, i) => (
                          <div key={room.id} className="flex w-[8.1cqw] flex-col items-start text-left">
                            <div
                              className={`relative aspect-[16/10] w-full overflow-hidden bg-[#1D1917] ${
                                i === 0 ? "opacity-100" : "opacity-65"
                              }`}
                            >
                              <Image
                                src={room.image}
                                alt=""
                                fill
                                sizes="260px"
                                className="object-cover"
                              />
                            </div>
                            <div className="mt-[0.7cqw] h-[2px] w-full overflow-hidden bg-[#FFFFFF]/22">
                              <span
                                className="block h-full w-full origin-left bg-[#E3593C]"
                                style={{ transform: i === 0 ? "scaleX(0.28)" : "scaleX(0)" }}
                              />
                            </div>
                            <span
                              className={`mt-[0.65cqw] w-full truncate font-sans text-[0.78cqw] font-medium tracking-[0.09em] uppercase ${
                                i === 0 ? "text-[#FFFFFF]" : "text-[#FFFFFF]/70"
                              }`}
                            >
                              {room.shortName}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
