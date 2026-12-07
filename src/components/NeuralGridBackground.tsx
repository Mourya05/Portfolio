"use client";

import { useEffect, useRef, useState, useCallback } from "react";

/**
 * Neural Grid / Star-Field Background
 * - Drifting nodes with faint violet connection lines
 * - Cursor attraction/warp effect
 * - Pauses when off-screen or reduced-motion
 * - Low opacity (0.25-0.35) via CSS
 */
export function NeuralGridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const nodesRef = useRef<Array<Node>>([]);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const viewportRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Node type
  interface Node {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    baseX: number;
    baseY: number;
    hue: number; // 0-1 for violet variation
  }

  // Configuration
  const CONFIG = {
    nodeCount: 80,
    connectionRadius: 140,
    mouseAttractRadius: 280,
    mouseAttractForce: 0.08,
    driftSpeed: 0.15,
    nodeRadiusMin: 0.8,
    nodeRadiusMax: 2.2,
    lineOpacity: 0.08,
    nodeOpacity: 0.45,
    colors: {
      violet: "139, 92, 246",
      violetBright: "167, 139, 250",
      crimson: "244, 63, 94",
      cyan: "34, 211, 238",
    },
  };

  // Initialize nodes
  const initNodes = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { width, height } = viewportRef.current;
    const count = Math.min(CONFIG.nodeCount, Math.floor((width * height) / 12000));

    nodesRef.current = Array.from({ length: count }, () => {
      const x = Math.random() * width;
      const y = Math.random() * height;
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * CONFIG.driftSpeed,
        vy: (Math.random() - 0.5) * CONFIG.driftSpeed,
        radius: CONFIG.nodeRadiusMin + Math.random() * (CONFIG.nodeRadiusMax - CONFIG.nodeRadiusMin),
        baseX: x,
        baseY: y,
        hue: Math.random(),
      };
    });
  }, []);

  // Resize handler
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    viewportRef.current = { width, height };

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext("2d");
    if (ctx) ctx.scale(dpr, dpr);

    initNodes();
  }, [initNodes]);

  // Mouse move handler
  const handleMouseMove = useCallback((e: MouseEvent) => {
    mouseRef.current = {
      x: e.clientX,
      y: e.clientY,
      active: true,
    };
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current.active = false;
  }, []);

  // Animation loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isVisible || reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = viewportRef.current;
    const nodes = nodesRef.current;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Update node positions
    nodes.forEach((node) => {
      // Drift
      node.x += node.vx;
      node.y += node.vy;

      // Boundary wrap with soft bounce
      if (node.x < -50) node.x = width + 50;
      if (node.x > width + 50) node.x = -50;
      if (node.y < -50) node.y = height + 50;
      if (node.y > height + 50) node.y = -50;

      // Cursor attraction
      if (mouseRef.current.active) {
        const dx = mouseRef.current.x - node.x;
        const dy = mouseRef.current.y - node.y;
        const dist = Math.hypot(dx, dy);

        if (dist < CONFIG.mouseAttractRadius && dist > 1) {
          const force = (1 - dist / CONFIG.mouseAttractRadius) * CONFIG.mouseAttractForce;
          node.vx += (dx / dist) * force;
          node.vy += (dy / dist) * force;
        }
      }

      // Velocity damping
      node.vx *= 0.99;
      node.vy *= 0.99;

      // Clamp velocity
      const maxSpeed = 0.8;
      const speed = Math.hypot(node.vx, node.vy);
      if (speed > maxSpeed) {
        node.vx = (node.vx / speed) * maxSpeed;
        node.vy = (node.vy / speed) * maxSpeed;
      }
    });

    // Draw connections (first pass - lines)
    ctx.lineWidth = 0.5;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);

        if (dist < CONFIG.connectionRadius) {
          const opacity = CONFIG.lineOpacity * (1 - dist / CONFIG.connectionRadius);
          // Color based on node hues - mostly violet, occasional cyan
          const hueBlend = (a.hue + b.hue) / 2;
          const color = hueBlend > 0.7 ? CONFIG.colors.cyan : CONFIG.colors.violet;
          ctx.strokeStyle = `rgba(${color}, ${opacity})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Draw nodes (second pass - circles on top)
    nodes.forEach((node) => {
      const opacity = CONFIG.nodeOpacity;
      const color = node.hue > 0.85
        ? CONFIG.colors.cyan
        : node.hue < 0.15
          ? CONFIG.colors.crimson
          : CONFIG.colors.violet;

      ctx.fillStyle = `rgba(${color}, ${opacity})`;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();

      // Occasional glow for special nodes
      if (node.hue > 0.9 || node.hue < 0.1) {
        const glowColor = node.hue > 0.9 ? CONFIG.colors.cyan : CONFIG.colors.crimson;
        ctx.shadowColor = `rgba(${glowColor}, 0.6)`;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

    animationRef.current = requestAnimationFrame(animate);
  }, [isVisible, reducedMotion]);

  // Intersection Observer for visibility
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: "100px", threshold: 0.01 }
    );

    observer.observe(canvas);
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

  // Setup
  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    // Start animation
    if (!reducedMotion) {
      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [handleResize, handleMouseMove, handleMouseLeave, animate, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      id="hud-canvas-bg"
      aria-hidden="true"
      style={{
        display: reducedMotion ? "none" : "block",
      }}
    />
  );
}

export default NeuralGridBackground;