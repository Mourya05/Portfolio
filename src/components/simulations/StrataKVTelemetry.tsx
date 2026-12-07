"use client";

import { useEffect, useRef, useState, useCallback } from "react";

/**
 * StrataKV Live Inference Telemetry Widget
 * - Streaming token output line
 * - Animated VRAM utilization bar (GTX 1050 Ti · 4GB)
 * - Warp-efficiency sparkline
 * - Live tok/s readout
 * - Pauses when off-screen (IntersectionObserver)
 * - Respects prefers-reduced-motion
 */
interface StrataKVTelemetryProps {
  className?: string;
}

const TOKENS = [
  "the", "neural", "network", "processes", "data", "through", "layers",
  "weights", "activate", "patterns", "emerge", "from", "silicon",
  "cuda", "cores", "compute", "inference", "at", "speed", "light",
  "vram", "optimized", "for", "4gb", "gtx", "1050", "ti", "engine",
  "llama", "tokenizer", "decodes", "stream", "tokens", "per", "second",
];

export function StrataKVTelemetry({ className = "" }: StrataKVTelemetryProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [vramUsed, setVramUsed] = useState(3850); // MB out of 4096
  const [tokPerSec, setTokPerSec] = useState(34.13);
  const [warpEfficiency, setWarpEfficiency] = useState(87.3);
  const [tokenStream, setTokenStream] = useState<string[]>([]);
  const [streamIndex, setStreamIndex] = useState(0);

  // VRAM sparkline data
  const vramHistoryRef = useRef<number[]>(Array(60).fill(3850));
  const warpHistoryRef = useRef<number[]>(Array(60).fill(87.3));

  // Intersection Observer for visibility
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

  // Reduced motion check
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Token streaming simulation
  useEffect(() => {
    if (!isVisible || reducedMotion) return;

    let tokenIndex = 0;
    let frame = 0;

    const streamTokens = () => {
      frame++;
      if (frame % 8 === 0 && tokenIndex < TOKENS.length) { // New token every ~133ms
        setTokenStream((prev) => {
          const next = [...prev, TOKENS[tokenIndex]];
          tokenIndex++;
          // Keep last 12 tokens visible
          return next.slice(-12);
        });
      }

      // Loop the token stream
      if (tokenIndex >= TOKENS.length) {
        tokenIndex = 0;
        setTokenStream([]);
      }

      animationRef.current = requestAnimationFrame(streamTokens);
    };

    animationRef.current = requestAnimationFrame(streamTokens);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isVisible, reducedMotion]);

  // VRAM / tok/s / warp efficiency fluctuation
  useEffect(() => {
    if (!isVisible || reducedMotion) return;

    const interval = setInterval(() => {
      // VRAM fluctuates 3800-3950 MB
      const newVram = 3850 + Math.sin(Date.now() / 3000) * 40 + (Math.random() - 0.5) * 20;
      setVramUsed(Math.max(3700, Math.min(3980, newVram)));
      vramHistoryRef.current.push(newVram);
      if (vramHistoryRef.current.length > 60) vramHistoryRef.current.shift();

      // tok/s fluctuates 32-36
      const newTps = 34.13 + Math.sin(Date.now() / 2500) * 1.5 + (Math.random() - 0.5) * 0.8;
      setTokPerSec(Math.max(30, Math.min(38, newTps)));

      // Warp efficiency 82-92%
      const newWarp = 87.3 + Math.sin(Date.now() / 4000) * 3 + (Math.random() - 0.5) * 2;
      setWarpEfficiency(Math.max(75, Math.min(95, newWarp)));
      warpHistoryRef.current.push(newWarp);
      if (warpHistoryRef.current.length > 60) warpHistoryRef.current.shift();
    }, 100);

    return () => clearInterval(interval);
  }, [isVisible, reducedMotion]);

  // Canvas rendering for sparklines
  const drawSparklines = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const drawSparkline = (
      data: number[],
      color: string,
      minVal: number,
      maxVal: number,
      yOffset: number
    ) => {
      if (data.length < 2) return;

      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const stepX = width / (data.length - 1);
      data.forEach((val, i) => {
        const x = i * stepX;
        const normalized = (val - minVal) / (maxVal - minVal);
        const y = yOffset - normalized * (height / 2 - 4) + 2;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Glow effect
      ctx.shadowColor = color;
      ctx.shadowBlur = 4;
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    // VRAM sparkline (top half) - Violet
    drawSparkline(vramHistoryRef.current, "#8B5CF6", 3700, 4000, height / 2);

    // Warp efficiency sparkline (bottom half) - Cyan
    drawSparkline(warpHistoryRef.current, "#22D3EE", 75, 95, height);
  }, [reducedMotion]);

  // Draw sparklines on animation frame
  useEffect(() => {
    if (reducedMotion) return;
    let frameId: number;
    const loop = () => {
      drawSparklines();
      frameId = requestAnimationFrame(loop);
    };
    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [drawSparklines, reducedMotion]);

  const vramPercent = (vramUsed / 4096) * 100;
  const isHighVram = vramPercent > 90;

  return (
    <div
      ref={containerRef}
      className={`corner-card p-4 ${className}`}
      style={{
        background: "rgba(11, 12, 20, 0.9)",
        border: "1px solid rgba(139, 92, 246, 0.2)",
        backdropFilter: "blur(12px)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="mono text-[10px] text-violet-400 tracking-[0.1em] uppercase">
            STRATAKV_TELEMETRY
          </span>
          <span className="mono text-[9px] text-cyan-400/80">GTX 1050 Ti · 4GB VRAM</span>
        </div>
        <span className="status-dot-wrap">
          <span className="status-dot status-dot--violet status-pulse" />
        </span>
      </div>

      {/* Token Stream Output */}
      <div className="mb-3 p-3 bg-[var(--surface)] border border-[var(--border)] rounded min-h-[2.5rem]">
        <div className="flex items-center gap-2">
          <span className="mono text-[10px] text-cyan-400">▶</span>
          <span className="mono text-[11px] text-[var(--muted)]">inference_stream</span>
          <span className="mono text-[10px] text-violet-400 animate-pulse">●</span>
        </div>
        <div className="mono text-[12px] text-violet-300 font-medium mt-1.5 min-h-[1.5em]">
          {tokenStream.join(" ")}
          <span className="animate-pulse text-violet-400">█</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        {/* VRAM Bar */}
        <div>
          <div className="flex justify-between items-baseline mb-1">
            <span className="mono text-[10px] text-[var(--muted)]">VRAM</span>
            <span className="mono text-[12px] font-bold text-violet-400 tabular-nums">
              {vramUsed.toFixed(0)} / 4096 MB
            </span>
          </div>
          <div className="h-2 bg-[var(--surface)] border border-[var(--border)] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${vramPercent}%`,
                background: isHighVram
                  ? "linear-gradient(90deg, #F43F5E, #EF4444)"
                  : "linear-gradient(90deg, #8B5CF6, #A78BFA)",
                boxShadow: isHighVram
                  ? "0 0 8px rgba(244, 63, 94, 0.5)"
                  : "0 0 8px rgba(139, 92, 246, 0.4)",
              }}
            />
          </div>
          <span className="mono text-[9px] text-[var(--subtle)]">
            {vramPercent.toFixed(1)}% utilized {isHighVram && "⚠ HIGH"}
          </span>
        </div>

        {/* Warp Efficiency */}
        <div>
          <div className="flex justify-between items-baseline mb-1">
            <span className="mono text-[10px] text-[var(--muted)]">WARP EFF</span>
            <span className="mono text-[12px] font-bold text-cyan-400 tabular-nums">
              {warpEfficiency.toFixed(1)}%
            </span>
          </div>
          <div className="h-2 bg-[var(--surface)] border border-[var(--border)] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${warpEfficiency}%`,
                background: "linear-gradient(90deg, #22D3EE, #06B6D4)",
                boxShadow: "0 0 8px rgba(34, 211, 238, 0.4)",
              }}
            />
          </div>
        </div>
      </div>

      {/* tok/s Readout + Sparklines Canvas */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <span className="mono text-[10px] text-[var(--muted)]">THROUGHPUT</span>
          <span className="mono text-[18px] font-bold text-white tabular-nums">
            {tokPerSec.toFixed(2)}
          </span>
          <span className="mono text-[10px] text-violet-400">tok/s</span>
        </div>

        {/* Sparklines Canvas */}
        <div className="flex-1 max-w-[200px]" style={{ height: 48 }}>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{ width: "100%", height: "100%", display: "block" }}
          />
        </div>
      </div>

      {/* Footer spec line */}
      <div className="mt-3 pt-3 border-t border-[var(--border)] flex flex-wrap gap-4 text-[9px]">
        <span className="mono text-[var(--subtle)]">CUDA_CORES: 768</span>
        <span className="mono text-[var(--subtle)]">SMs: 6</span>
        <span className="mono text-[var(--subtle)]">VRAM_BW: 112 GB/s</span>
        <span className="mono text-cyan-400">WEIGHTS: mmap()</span>
      </div>
    </div>
  );
}

export default StrataKVTelemetry;