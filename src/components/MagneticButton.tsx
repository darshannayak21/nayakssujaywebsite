"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";

interface MagneticButtonProps {
  children: string;
  onClick?: () => void;
  href?: string;
  variant?: "dark" | "light" | "orange" | "outline-dark" | "outline-light";
  size?: "sm" | "md" | "lg";
  showArrow?: boolean;
  className?: string;
  type?: "button" | "submit" | "reset";
  ariaLabel?: string;
  cursorLabel?: string;
}

/**
 * Award-level magnetic pill button:
 * - Magnetic pull toward pointer (desktop fine pointer only)
 * - Vermilion/inverted circular fill sweeping out from EXACT cursor entry point
 * - Dual-layer vertical text roll on hover
 * - Diagonal arrow swap motion
 * - Soft tactile press feedback
 */
export function MagneticButton({
  children,
  onClick,
  href,
  variant = "dark",
  size = "md",
  showArrow = true,
  className = "",
  type = "button",
  ariaLabel,
  cursorLabel,
}: MagneticButtonProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLSpanElement>(null);

  const sizeClasses =
    size === "sm"
      ? "h-10 px-5 text-[11px] tracking-[0.18em]"
      : size === "lg"
        ? "h-14 px-8 text-[12px] tracking-[0.2em]"
        : "h-12 px-6 text-[11px] tracking-[0.18em]";

  const baseStyles: Record<NonNullable<MagneticButtonProps["variant"]>, string> = {
    dark: "bg-[#0E0E0E] text-[#FFFFFF] border-[#0E0E0E]",
    light: "bg-[#FFFFFF] text-[#0E0E0E] border-[#FFFFFF]",
    orange: "bg-[#E3593C] text-[#FFFFFF] border-[#E3593C]",
    "outline-dark": "bg-transparent text-[#0E0E0E] border-[#0E0E0E]/30 hover:border-[#E3593C]",
    "outline-light": "bg-transparent text-[#FFFFFF] border-[#FFFFFF]/35 hover:border-[#E3593C]",
  };

  const fillBg: Record<NonNullable<MagneticButtonProps["variant"]>, string> = {
    dark: "bg-[#E3593C]",
    light: "bg-[#E3593C]",
    orange: "bg-[#0E0E0E]",
    "outline-dark": "bg-[#E3593C]",
    "outline-light": "bg-[#E3593C]",
  };

  const hoverTextColor =
    variant === "orange" ? "text-[#FFFFFF]" : "text-[#FFFFFF]";

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const maxDist = Math.max(
      Math.hypot(x, y),
      Math.hypot(rect.width - x, y),
      Math.hypot(x, rect.height - y),
      Math.hypot(rect.width - x, rect.height - y)
    );
    if (circleRef.current) {
      const diameter = maxDist * 2.15;
      circleRef.current.style.left = `${x}px`;
      circleRef.current.style.top = `${y}px`;
      circleRef.current.style.width = `${diameter}px`;
      circleRef.current.style.height = `${diameter}px`;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !wrapperRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left - rect.width / 2;
    const relY = e.clientY - rect.top - rect.height / 2;

    gsap.to(wrapperRef.current, {
      x: relX * 0.22,
      y: relY * 0.28,
      duration: 0.4,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    if (circleRef.current && e.pointerType === "mouse") {
      const rect = e.currentTarget.getBoundingClientRect();
      circleRef.current.style.left = `${e.clientX - rect.left}px`;
      circleRef.current.style.top = `${e.clientY - rect.top}px`;
    }
    if (wrapperRef.current) {
      gsap.to(wrapperRef.current, {
        x: 0,
        y: 0,
        duration: 0.65,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
      });
    }
  };

  const innerContent = (
    <>
      <span
        ref={circleRef}
        aria-hidden="true"
        className={`magnetic-fill-circle pointer-events-none absolute rounded-full ${fillBg[variant]}`}
      />
      <span className="relative z-10 flex items-center gap-2.5 overflow-hidden">
        <span className="relative block h-[1.3em] overflow-hidden leading-[1.3]">
          <span className="magnetic-roll-track">
            <span className="block whitespace-nowrap">{children}</span>
            <span className={`block whitespace-nowrap ${hoverTextColor}`} aria-hidden="true">
              {children}
            </span>
          </span>
        </span>
        {showArrow ? (
          <span className="relative block h-3.5 w-3.5 overflow-hidden" aria-hidden="true">
            <ArrowUpRight className="magnetic-arrow-out absolute inset-0 h-3.5 w-3.5" strokeWidth={1.75} />
            <ArrowUpRight
              className={`magnetic-arrow-in absolute inset-0 h-3.5 w-3.5 ${hoverTextColor}`}
              strokeWidth={1.75}
            />
          </span>
        ) : null}
      </span>
    </>
  );

  const commonClass = `group/mag relative inline-flex items-center justify-center overflow-hidden rounded-full border font-sans font-medium uppercase select-none transition-[border-color,transform] duration-200 active:scale-[0.96] ${sizeClasses} ${baseStyles[variant]} ${className}`;

  return (
    <div ref={wrapperRef} className="inline-block will-change-transform">
      {href ? (
        <a
          href={href}
          onClick={onClick}
          aria-label={ariaLabel || children}
          data-cursor={cursorLabel}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className={commonClass}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          aria-label={ariaLabel || children}
          data-cursor={cursorLabel}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className={commonClass}
        >
          {innerContent}
        </button>
      )}
    </div>
  );
}
