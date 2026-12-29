"use client";

import React from "react";

/**
 * Verbatim geometry from `d:\iphone-frame.svg` (viewBox 0 0 430 902).
 * Inlined directly so Chrome never hits a broken `<img>` icon or SVG namespace issue.
 * Zero paths, radii, buttons, or Dynamic Island coordinates were altered.
 */
export function IphoneFrameSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 430 902"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="sujay-iphone-titanium" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#5c5c60" />
          <stop offset=".03" stopColor="#d6d6da" />
          <stop offset=".08" stopColor="#77777c" />
          <stop offset=".92" stopColor="#77777c" />
          <stop offset=".97" stopColor="#d6d6da" />
          <stop offset="1" stopColor="#5c5c60" />
        </linearGradient>
      </defs>
      <rect x="0" y="170" width="6" height="34" rx="2" fill="url(#sujay-iphone-titanium)" />
      <rect x="0" y="235" width="6" height="66" rx="2" fill="url(#sujay-iphone-titanium)" />
      <rect x="0" y="315" width="6" height="66" rx="2" fill="url(#sujay-iphone-titanium)" />
      <rect x="424" y="270" width="6" height="104" rx="2" fill="url(#sujay-iphone-titanium)" />
      <path
        fill="url(#sujay-iphone-titanium)"
        fillRule="evenodd"
        d="M77,3H353A74,74 0 0 1 427,77V825A74,74 0 0 1 353,899H77A74,74 0 0 1 3,825V77A74,74 0 0 1 77,3ZM76,14H354A62,62 0 0 1 416,76V826A62,62 0 0 1 354,888H76A62,62 0 0 1 14,826V76A62,62 0 0 1 76,14Z"
      />
      <path
        fill="#1c1c1e"
        fillRule="evenodd"
        d="M77,6H353A71,71 0 0 1 424,77V825A71,71 0 0 1 353,896H77A71,71 0 0 1 6,825V77A71,71 0 0 1 77,6ZM76,14H354A62,62 0 0 1 416,76V826A62,62 0 0 1 354,888H76A62,62 0 0 1 14,826V76A62,62 0 0 1 76,14Z"
      />
      <path
        fill="#000"
        fillRule="evenodd"
        d="M77.0,7.5H353.0A69.5,69.5 0 0 1 422.5,77.0V825.0A69.5,69.5 0 0 1 353.0,894.5H77.0A69.5,69.5 0 0 1 7.5,825.0V77.0A69.5,69.5 0 0 1 77.0,7.5ZM76,14H354A62,62 0 0 1 416,76V826A62,62 0 0 1 354,888H76A62,62 0 0 1 14,826V76A62,62 0 0 1 76,14Z"
      />
      <rect x="152.5" y="25" width="125" height="37" rx="18.5" fill="#000" />
      <circle cx="255" cy="43.5" r="6" fill="#0b0d18" />
      <circle cx="255" cy="43.5" r="2.5" fill="#1b2340" />
    </svg>
  );
}
