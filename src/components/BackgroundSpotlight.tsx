"use client";

import { useEffect, useRef } from "react";

/**
 * CSS-based Cursor Spotlight Overlay
 * Uses CSS custom properties for radial gradient tracking
 * Lighter weight than canvas, good fallback
 */
export function BackgroundSpotlight() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);

    setIsTouch("ontouchstart" in window || navigator.maxTouchPoints > 0);

    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reducedMotion || isTouch) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (!containerRef.current) return;
      containerRef.current.style.setProperty("--mouse-x", `${e.clientX}px`);
      containerRef.current.style.setProperty("--mouse-y", `${e.clientY}px`);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [reducedMotion, isTouch]);

  if (reducedMotion || isTouch) return null;

  return (
    <div
      ref={containerRef}
      id="cursor-spotlight"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden"
      style={{
        ["--mouse-x" as string]: "50vw",
        ["--mouse-y" as string]: "40vh",
      }}
    />
  );
}

import { useState } from "react";

export default BackgroundSpotlight;

