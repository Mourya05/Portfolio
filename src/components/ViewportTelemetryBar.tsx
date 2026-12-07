"use client";

import { useEffect, useState, useRef } from "react";

/**
 * Fixed Viewport Telemetry Bar (HUD Strip)
 * Displays:
 * - Live scroll progress
 * - Active section code (e.g., SEC_02 // PROJECTS · 42%)
 * - Cursor X/Y coordinates
 * - Pulsing SYS_ONLINE status indicator
 */
const SECTIONS = [
  { id: "home", code: "SEC_00", label: "HERO" },
  { id: "telemetry", code: "SEC_01", label: "TELEMETRY" },
  { id: "projects", code: "SEC_02", label: "PROJECTS" },
  { id: "experience", code: "SEC_03", label: "EXPERIENCE" },
  { id: "stack", code: "SEC_04", label: "SPEC SHEET" },
  { id: "contact", code: "SEC_05", label: "CONTACT" },
];

export function ViewportTelemetryBar() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(SECTIONS[0]);
  const [sectionProgress, setSectionProgress] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Reduced motion & touch detection
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);

    setIsTouch("ontouchstart" in window || navigator.maxTouchPoints > 0);

    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Scroll progress & active section detection
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? scrollY / docHeight : 0);
    };

    // IntersectionObserver for active section
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const section = SECTIONS.find((s) => s.id === entry.target.id);
            if (section) setActiveSection(section);
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );

    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observerRef.current?.observe(el);
    });

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observerRef.current?.disconnect();
    };
  }, []);

  // Section progress calculation
  useEffect(() => {
    const sectionEl = document.getElementById(activeSection.id);
    if (!sectionEl) return;

    const rect = sectionEl.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const sectionHeight = rect.height;
    const visibleHeight = Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0);
    const progress = sectionHeight > 0 ? (visibleHeight / sectionHeight) * 100 : 0;
    setSectionProgress(Math.max(0, Math.min(100, progress)));
  }, [activeSection, scrollProgress]);

  // Mouse position tracking (disabled on touch/reduced-motion)
  useEffect(() => {
    if (reducedMotion || isTouch) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [reducedMotion, isTouch]);

  // Hide on mobile/touch or reduced motion
  if (isTouch || reducedMotion) return null;

  const progressPercent = Math.round(scrollProgress * 100);
  const sectionCode = `${activeSection.code} // ${activeSection.label} · ${Math.round(sectionProgress)}%`;

  return (
    <div className="hud-telemetry-bar" aria-hidden="true" role="status">
      <div className="hud-segment">
        <span className="hud-label">SCROLL</span>
        <span className="hud-value mono" style={{ fontVariantNumeric: "tabular-nums" }}>
          {progressPercent.toString().padStart(3, "0")}%
        </span>
        <span className="hud-label" style={{ color: "var(--subtle)" }}>│</span>
        <span className="hud-label">SECTION</span>
        <span className="hud-value mono">{sectionCode}</span>
      </div>

      <div className="hud-segment" style={{ color: "var(--subtle)" }}>
        <span className="hud-label">CURSOR</span>
        <span className="hud-value mono">
          X:{mousePos.x.toString().padStart(4, "0")} Y:{mousePos.y.toString().padStart(4, "0")}
        </span>
      </div>

      <div className="hud-status">
        <span className="hud-status-dot online status-pulse" aria-hidden="true" />
        <span className="hud-status-text mono">SYS_ONLINE</span>
      </div>
    </div>
  );
}

export default ViewportTelemetryBar;