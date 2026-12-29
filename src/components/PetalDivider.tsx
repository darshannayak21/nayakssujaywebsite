"use client";

import React from "react";
import { SujayFlower } from "./SujayFlower";

interface PetalDividerProps {
  theme?: "light" | "dark" | "orange";
  labelLeft?: string;
  labelRight?: string;
  className?: string;
  spinSlowly?: boolean;
}

export function PetalDivider({
  theme = "light",
  labelLeft,
  labelRight,
  className = "",
  spinSlowly = false,
}: PetalDividerProps) {
  const lineColor =
    theme === "dark"
      ? "bg-white/20"
      : theme === "orange"
        ? "bg-[#0E0E0E]/25"
        : "bg-[#0E0E0E]/15";

  const logoColor =
    theme === "dark"
      ? "text-[#E3593C]"
      : theme === "orange"
        ? "text-[#0E0E0E]"
        : "text-[#E3593C]";

  const textColor =
    theme === "dark"
      ? "text-white/65"
      : theme === "orange"
        ? "text-[#0E0E0E]/80"
        : "text-[#0E0E0E]/60";

  return (
    <div
      className={`flex w-full items-center gap-4 md:gap-6 ${className}`}
      role="separator"
      aria-label={labelLeft ? `${labelLeft} divider` : "Section divider"}
    >
      {labelLeft ? (
        <span
          className={`shrink-0 font-sans text-[11px] font-medium tracking-[0.22em] uppercase ${textColor}`}
        >
          {labelLeft}
        </span>
      ) : null}

      <div className={`h-px flex-1 ${lineColor}`} />

      <div
        className={`shrink-0 ${logoColor} ${spinSlowly ? "animate-petal-slow" : ""}`}
      >
        <SujayFlower size={26} />
      </div>

      <div className={`h-px flex-1 ${lineColor}`} />

      {labelRight ? (
        <span
          className={`shrink-0 font-sans text-[11px] font-medium tracking-[0.22em] uppercase ${textColor}`}
        >
          {labelRight}
        </span>
      ) : null}
    </div>
  );
}
