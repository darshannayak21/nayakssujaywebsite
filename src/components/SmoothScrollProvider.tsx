"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export type ScrollSubscriber = (scrollY: number, progress: number) => void;

interface SmoothScrollContextValue {
  lenis: Lenis | null;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { offset?: number; duration?: number }
  ) => void;
  subscribeScroll: (cb: ScrollSubscriber) => () => void;
  prefersReducedMotion: boolean;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lenis: null,
  scrollTo: () => {},
  subscribeScroll: () => () => {},
  prefersReducedMotion: false,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

/**
 * Single Lenis instance driven solely by gsap.ticker.
 * Broadcasts imperative scroll updates to subscribers so ZERO components
 * register duplicate window scroll listeners or call setState on scroll.
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const subscribersRef = useRef<Set<ScrollSubscriber>>(new Set());
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const subscribeScroll = useCallback((cb: ScrollSubscriber) => {
    subscribersRef.current.add(cb);
    const docHeight =
      typeof document !== "undefined"
        ? document.documentElement.scrollHeight - window.innerHeight
        : 0;
    const y = typeof window !== "undefined" ? window.scrollY : 0;
    const p = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
    cb(y, p);
    return () => {
      subscribersRef.current.delete(cb);
    };
  }, []);

  useEffect(() => {
    const notify = (y: number) => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const p = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      subscribersRef.current.forEach((cb) => cb(y, p));
    };

    if (prefersReducedMotion) {
      const onNativeScroll = () => notify(window.scrollY);
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      notify(window.scrollY);
      return () => {
        window.removeEventListener("scroll", onNativeScroll);
      };
    }

    const lenisInstance = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });

    const rafId = requestAnimationFrame(() => {
      setLenis(lenisInstance);
      notify(lenisInstance.scroll);
    });

    const onLenisScroll = ({ scroll }: { scroll: number }) => {
      ScrollTrigger.update();
      notify(scroll);
    };

    lenisInstance.on("scroll", onLenisScroll);

    const tick = (time: number) => {
      lenisInstance.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      cancelAnimationFrame(rafId);
      gsap.ticker.remove(tick);
      lenisInstance.off("scroll", onLenisScroll);
      lenisInstance.destroy();
      setLenis(null);
    };
  }, [prefersReducedMotion]);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { offset?: number; duration?: number }
    ) => {
      if (lenis) {
        lenis.scrollTo(target, {
          offset: options?.offset ?? 0,
          duration: options?.duration ?? 1.1,
        });
      } else if (typeof target === "string") {
        document.querySelector(target)?.scrollIntoView({ behavior: "auto" });
      } else if (typeof target === "number") {
        window.scrollTo({ top: target });
      } else {
        target.scrollIntoView({ behavior: "auto" });
      }
    },
    [lenis]
  );

  return (
    <SmoothScrollContext.Provider
      value={{ lenis, scrollTo, subscribeScroll, prefersReducedMotion }}
    >
      {children}
    </SmoothScrollContext.Provider>
  );
}
