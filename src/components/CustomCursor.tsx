"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { SujayFlower } from "./SujayFlower";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeCursorCapable(callback: () => void) {
  const fine = window.matchMedia(FINE_POINTER_QUERY);
  const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
  fine.addEventListener("change", callback);
  reduced.addEventListener("change", callback);
  return () => {
    fine.removeEventListener("change", callback);
    reduced.removeEventListener("change", callback);
  };
}

function getCursorCapableSnapshot() {
  return (
    window.matchMedia(FINE_POINTER_QUERY).matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

function getCursorCapableServerSnapshot() {
  return false;
}

/**
 * Spinning Sujay flower cursor (no center dot).
 * Hides smoothly when hovering inside `[data-hide-cursor]` (the iPhone showcase),
 * and sets `document.body.dataset.overPhone` so floating flower buttons hide too.
 */
export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const enabled = useSyncExternalStore(
    subscribeCursorCapable,
    getCursorCapableSnapshot,
    getCursorCapableServerSnapshot
  );
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string>("");
  const [isPressed, setIsPressed] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove("has-custom-cursor");
      delete document.body.dataset.overPhone;
      return;
    }

    document.body.classList.add("has-custom-cursor");
    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    const xTo = gsap.quickTo(cursorEl, "x", { duration: 0.18, ease: "power3.out" });
    const yTo = gsap.quickTo(cursorEl, "y", { duration: 0.18, ease: "power3.out" });

    let prevLabel = "";
    let prevInteractive = false;
    let prevHidden = false;
    let lastX = -1;
    let lastY = -1;

    const syncFromTarget = (target: HTMLElement | null) => {
      const hideZone = Boolean(target?.closest("[data-hide-cursor]"));

      if (hideZone !== prevHidden) {
        prevHidden = hideZone;
        if (hideZone) {
          document.body.dataset.overPhone = "true";
          setVisible(false);
        } else {
          delete document.body.dataset.overPhone;
          setVisible(true);
        }
      } else if (!hideZone) {
        setVisible(true);
      }

      if (hideZone) return;

      const labeledEl = target?.closest("[data-cursor]") as HTMLElement | null;
      const interactiveEl = target?.closest("a, button, [role='button'], input, select, textarea");

      const nextLabel = labeledEl?.getAttribute("data-cursor") || "";
      const nextInteractive = Boolean(labeledEl || interactiveEl);

      if (nextLabel !== prevLabel) {
        prevLabel = nextLabel;
        setLabel(nextLabel);
      }
      if (nextInteractive !== prevInteractive) {
        prevInteractive = nextInteractive;
        setIsHoveringInteractive(nextInteractive);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lastX = e.clientX;
      lastY = e.clientY;
      xTo(e.clientX);
      yTo(e.clientY);
      syncFromTarget(e.target as HTMLElement | null);
    };

    const onScroll = () => {
      if (lastX < 0 || lastY < 0) return;
      syncFromTarget(document.elementFromPoint(lastX, lastY) as HTMLElement | null);
    };

    const onLeave = () => {
      setVisible(false);
      delete document.body.dataset.overPhone;
    };
    const onEnter = () => setVisible(true);
    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    return () => {
      document.body.classList.remove("has-custom-cursor");
      delete document.body.dataset.overPhone;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  const hasLabel = label.length > 0;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[9999] hidden md:block"
      aria-hidden="true"
    >
      <div
        ref={cursorRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150 will-change-transform ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        <div
          data-cursor-ring
          className={`flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.19,1,0.22,1)] ${
            hasLabel
              ? "h-16 min-w-20 gap-1.5 border-[#E3593C] bg-[#E3593C] px-4 text-[#FFFFFF]"
              : isHoveringInteractive
                ? "h-12 w-12 border-[#E3593C] bg-[#E3593C]/12 text-[#E3593C]"
                : "h-10 w-10 border-[#E3593C]/55 bg-transparent text-[#E3593C]"
          } ${isPressed ? "scale-90" : "scale-100"}`}
        >
          {hasLabel ? (
            <>
              <SujayFlower size={15} className="shrink-0 animate-petal-slow" />
              <span className="font-sans text-[10px] font-semibold tracking-[0.2em] uppercase">
                {label}
              </span>
            </>
          ) : (
            <SujayFlower
              size={isHoveringInteractive ? 22 : 18}
              className="opacity-90 animate-petal-slow"
            />
          )}
        </div>
      </div>
    </div>
  );
}
