"use client";

import { useEffect, useRef, useState, useCallback } from "react";

/**
 * Tab-Based GM Counting System - Geiger-Müller Oscilloscope
 * - Real-time oscillating waveform canvas (CPM, µSv/h)
 * - Blinking BLE // NUS SYNCED badge
 * - Subtle click-spike jitter on hover
 * - Pauses when off-screen
 * - Respects prefers-reduced-motion
 */
interface GMOscilloscopeProps {
  className?: string;
}

export function GMOscilloscope({ className = "" }: GMOscilloscopeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [cpm, setCpm] = useState(42);
  const [usvPerHour, setUsvPerHour] = useState(0.28);
  const [bleSynced, setBleSynced] = useState(true);
  const [lastClickTime, setLastClickTime] = useState(0);

  const waveformRef = useRef<number[]>(Array(200).fill(0));
  const noiseRef = useRef<number[]>(Array(200).fill(0));

  // Intersection Observer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "50px", threshold: 0.01 }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Reduced motion
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Generate realistic GM tube waveform (Poisson-distributed clicks)
  const generateWaveform = useCallback(() => {
    const waveform: number[] = [];
    const now = Date.now();

    for (let i = 0; i < 200; i++) {
      // Base noise floor
      let val = (Math.random() - 0.5) * 0.02;

      // Periodic GM clicks based on CPM
      const clickInterval = 60000 / Math.max(1, cpm); // ms between clicks
      const phase = (now + i * 16) % clickInterval; // 16ms per sample ~ 60fps

      // Click pulse (sharp spike with exponential decay)
      if (phase < 8) {
        const t = phase / 8;
        val += Math.exp(-t * 8) * (0.8 + Math.random() * 0.4);
      }

      // Hover-induced jitter
      if (isHovered && Math.random() < 0.02) {
        val += (Math.random() - 0.5) * 0.5;
      }

      waveform.push(val);
    }

    return waveform;
  }, [cpm, isHovered]);

  // Update CPM and µSv/h periodically (simulate radioactive decay variations)
  useEffect(() => {
    if (!isVisible || reducedMotion) return;

    const interval = setInterval(() => {
      // CPM varies 35-55 (background + small source)
      const baseCpm = 42;
      const variation = Math.sin(Date.now() / 8000) * 8 + (Math.random() - 0.5) * 4;
      const newCpm = Math.max(20, Math.round(baseCpm + variation));
      setCpm(newCpm);

      // µSv/h conversion (approx: 1 CPM ≈ 0.006 µSv/h for typical GM tube)
      // But with energy compensation factor
      const newUsv = (newCpm * 0.0065) + (Math.random() - 0.5) * 0.02;
      setUsvPerHour(Math.max(0.1, Math.min(1.0, newUsv)));
    }, 2000);

    return () => clearInterval(interval);
  }, [isVisible, reducedMotion]);

  // BLE sync status - occasional desync/resync
  useEffect(() => {
    if (!isVisible || reducedMotion) return;

    const interval = setInterval(() => {
      if (Math.random() < 0.02) { // 2% chance to toggle
        setBleSynced(false);
        setTimeout(() => setBleSynced(true), 500 + Math.random() * 1000);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isVisible, reducedMotion]);

  // Handle hover for click-spike jitter
  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  const handleClick = () => {
    setLastClickTime(Date.now());
    // Add a manual click spike
    const waveform = waveformRef.current;
    const idx = Math.floor(Math.random() * 200);
    waveform[idx] += 1.5;
  };

  // Animation loop for canvas
  const animate = useCallback(() => {
    if (!isVisible || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // Generate new waveform data
    const waveform = generateWaveform();
    waveformRef.current = waveform;

    // Draw grid
    ctx.strokeStyle = "rgba(139, 92, 246, 0.06)";
    ctx.lineWidth = 0.5;

    // Vertical grid lines
    for (let i = 0; i <= 10; i++) {
      const x = (width / 10) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Horizontal grid lines
    for (let i = 0; i <= 6; i++) {
      const y = (height / 6) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Center line
    ctx.strokeStyle = "rgba(139, 92, 246, 0.12)";
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Draw waveform
    const centerY = height / 2;
    const scale = height * 0.35; // Amplitude scale

    ctx.beginPath();
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Gradient for waveform
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, "#8B5CF6");
    gradient.addColorStop(0.5, "#A78BFA");
    gradient.addColorStop(1, "#22D3EE");
    ctx.strokeStyle = gradient;

    waveform.forEach((val, i) => {
      const x = (width / (waveform.length - 1)) * i;
      const y = centerY - val * scale;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Glow effect
    ctx.shadowColor = "#8B5CF6";
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Draw click markers (recent spikes)
    const now = Date.now();
    waveform.forEach((val, i) => {
      if (val > 0.5) {
        const x = (width / (waveform.length - 1)) * i;
        const y = centerY - val * scale;

        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#F43F5E";
        ctx.fill();

        ctx.shadowColor = "#F43F5E";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

    // Manual click pulse
    if (now - lastClickTime < 300) {
      const progress = (now - lastClickTime) / 300;
      const x = width * 0.5;
      const y = centerY;

      ctx.beginPath();
      ctx.arc(x, y, 8 + progress * 20, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(244, 63, 94, ${1 - progress})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    animationRef.current = requestAnimationFrame(animate);
  }, [isVisible, reducedMotion, generateWaveform, lastClickTime]);

  useEffect(() => {
    if (!reducedMotion) {
      animationRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [animate, reducedMotion]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      className={`corner-card relative ${className}`}
      style={{
        background: "rgba(11, 12, 20, 0.9)",
        border: "1px solid rgba(139, 92, 246, 0.2)",
        backdropFilter: "blur(12px)",
        minHeight: 380,
        display: "flex",
        flexDirection: "column",
        cursor: "crosshair",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-2 p-2 border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center gap-2">
          <span className="mono text-[10px] text-violet-400 tracking-[0.1em] uppercase">
            NUCLEONIX_GM_OSCILLOSCOPE
          </span>
          <span className="mono text-[9px] text-cyan-400/80">BLE // NUS · ARDUINO</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`mono text-[9px] px-2 py-0.5 rounded border ${
              bleSynced
                ? "text-green-400 border-green-400/30 bg-green-400/10"
                : "text-crimson-400 border-crimson-400/30 bg-crimson-400/10 animate-pulse"
            }`}
          >
            {bleSynced ? "BLE // NUS SYNCED" : "BLE // NUS SYNC LOST"}
          </span>
          <span className="status-dot-wrap">
            <span
              className={`status-dot status-pulse ${
                bleSynced ? "status-dot--green" : "status-dot--crimson"
              }`}
            />
          </span>
        </div>
      </div>

      {/* Oscilloscope Canvas */}
      <div className="flex-1 relative" style={{ minHeight: 280 }}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ width: "100%", height: "100%", display: "block" }}
        />

        {/* Overlay grid labels */}
        <div className="absolute inset-0 pointer-events-none flex items-end justify-between p-3 text-[8px]">
          <div className="flex flex-col items-start gap-1 text-cyan-400/60">
            <span className="mono">+1.0V</span>
            <span className="mono">0V</span>
            <span className="mono">-1.0V</span>
          </div>
          <div className="flex flex-col items-end gap-1 text-violet-400/60">
            <span className="mono">0ms</span>
            <span className="mono">1.6s</span>
            <span className="mono">3.2s</span>
          </div>
        </div>

        {/* Click hint */}
        {isHovered && (
          <div className="absolute top-3 right-3 pointer-events-none">
            <span className="mono text-[8px] text-crimson-400/80 animate-pulse">
              CLICK FOR SPIKE
            </span>
          </div>
        )}
      </div>

      {/* Metrics Readout */}
      <div className="grid grid-cols-2 gap-3 p-3 border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-col gap-0.5">
          <span className="mono text-[9px] text-[var(--subtle)]">CPM (Counts/Min)</span>
          <span className="mono text-[20px] font-bold text-violet-400 tabular-nums">
            {cpm}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="mono text-[9px] text-[var(--subtle)]">µSv/h (Dose Rate)</span>
          <span className="mono text-[20px] font-bold text-cyan-400 tabular-nums">
            {usvPerHour.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Footer spec */}
      <div className="flex flex-wrap gap-4 px-3 py-2 border-t border-[var(--border)] text-[9px]">
        <span className="mono text-[var(--subtle)]">TUBE: SBM-20 / J305</span>
        <span className="mono text-[var(--subtle)]">HV: 400V</span>
        <span className="mono text-violet-400">BACKEND: Node.js + Supabase</span>
        <span className="mono text-cyan-400">STORAGE: SQLite (on-device)</span>
      </div>
    </div>
  );
}

export default GMOscilloscope;