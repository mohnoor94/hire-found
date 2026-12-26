"use client";

import { useEffect, useRef } from "react";

/**
 * Writes how far an element has scrolled off the top of the screen to its
 * `--p` custom property, from 0 to 1. The stylesheet decides what moves.
 */
export function useScrollProgress<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const write = () => {
      frame = 0;
      const { top, height } = el.getBoundingClientRect();
      const raw = -top / Math.max(1, height);
      el.style.setProperty("--p", Math.min(1, Math.max(0, raw)).toFixed(4));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(write);
    };

    // Only listen while the element is near the screen.
    const observer = new IntersectionObserver(([entry]) => {
      write();
      if (entry.isIntersecting) {
        window.addEventListener("scroll", queue, { passive: true });
        window.addEventListener("resize", queue);
      } else {
        window.removeEventListener("scroll", queue);
        window.removeEventListener("resize", queue);
      }
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
