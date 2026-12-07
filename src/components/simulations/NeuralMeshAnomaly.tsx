"use client";

import { useEffect, useRef, useState, useCallback } from "react";

/**
 * NeuralMesh Ethereum Mempool Threat Visualizer
 * - Force-directed node graph (Ethereum nodes)
 * - Packets travel along edges
 * - Periodic MEV anomaly detection (crimson pulse)
 * - "MEV ANOMALY DETECTED" micro-tag
 * - Pauses when off-screen
 * - Respects prefers-reduced-motion
 */
interface NeuralMeshAnomalyProps {
  className?: string;
}

interface Node {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  type: "validator" | "relay" | "mempool" | "searcher";
  anomaly?: boolean;
  anomalyTimer?: number;
}

interface Edge {
  source: number;
  target: number;
  packets: Packet[];
}

interface Packet {
  progress: number; // 0 to 1
  speed: number;
  color: string;
  isAnomaly: boolean;
}

const NODE_COLORS = {
  validator: "#8B5CF6",  // violet
  relay: "#22D3EE",      // cyan
  mempool: "#A78BFA",    // light violet
  searcher: "#F43F5E",   // crimson
};

const NODE_LABELS = {
  validator: "VALIDATOR",
  relay: "RELAY",
  mempool: "MEMPOOL",
  searcher: "SEARCHER",
};

export function NeuralMeshAnomaly({ className = "" }: NeuralMeshAnomalyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [anomalyCount, setAnomalyCount] = useState(0);
  const [lastAnomaly, setLastAnomaly] = useState<string | null>(null);

  const nodesRef = useRef<Node[]>([]);
  const edgesRef = useRef<Edge[]>([]);
  const widthRef = useRef(0);
  const heightRef = useRef(0);

  // Initialize graph
  const initGraph = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    widthRef.current = width;
    heightRef.current = height;

    // Create nodes in a rough circle with some randomness
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.35;

    const nodeTypes: Array<Node["type"]> = [
      "validator", "validator", "validator", "validator",
      "relay", "relay", "relay",
      "mempool", "mempool",
      "searcher", "searcher", "searcher",
    ];

    nodesRef.current = nodeTypes.map((type, i) => {
      const angle = (i / nodeTypes.length) * Math.PI * 2;
      const r = radius * (0.7 + Math.random() * 0.3);
      return {
        id: i,
        x: centerX + Math.cos(angle) * r,
        y: centerY + Math.sin(angle) * r,
        vx: 0,
        vy: 0,
        radius: type === "validator" ? 10 : type === "searcher" ? 9 : 8,
        type,
      };
    });

    // Create edges (fully connected with some probability)
    edgesRef.current = [];
    for (let i = 0; i < nodesRef.current.length; i++) {
      for (let j = i + 1; j < nodesRef.current.length; j++) {
        if (Math.random() < 0.4) {
          edgesRef.current.push({
            source: i,
            target: j,
            packets: [],
          });
        }
      }
    }

    // Ensure minimum connectivity
    nodesRef.current.forEach((node, i) => {
      const hasEdge = edgesRef.current.some((e) => e.source === i || e.target === i);
      if (!hasEdge && i > 0) {
        edgesRef.current.push({
          source: 0,
          target: i,
          packets: [],
        });
      }
    });
  }, []);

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

  // Handle resize
  useEffect(() => {
    const handleResize = () => initGraph();
    window.addEventListener("resize", handleResize);
    initGraph();
    return () => window.removeEventListener("resize", handleResize);
  }, [initGraph]);

  // Spawn packets periodically
  useEffect(() => {
    if (!isVisible || reducedMotion) return;

    const interval = setInterval(() => {
      if (edgesRef.current.length === 0) return;

      // Pick random edge
      const edge = edgesRef.current[Math.floor(Math.random() * edgesRef.current.length)];
      const sourceNode = nodesRef.current[edge.source];
      const targetNode = nodesRef.current[edge.target];

      // Determine packet color based on node types
      const isSearcher = sourceNode.type === "searcher" || targetNode.type === "searcher";
      const isAnomaly = isSearcher && Math.random() < 0.15; // 15% chance for searcher traffic

      edge.packets.push({
        progress: 0,
        speed: 0.008 + Math.random() * 0.006,
        color: isAnomaly ? "#F43F5E" : isSearcher ? "#F43F5E" : "#8B5CF6",
        isAnomaly,
      });
    }, 300 + Math.random() * 400);

    return () => clearInterval(interval);
  }, [isVisible, reducedMotion]);

  // Trigger MEV anomaly periodically
  useEffect(() => {
    if (!isVisible || reducedMotion) return;

    const interval = setInterval(() => {
      // Find searcher nodes
      const searchers = nodesRef.current.filter((n) => n.type === "searcher");
      if (searchers.length === 0) return;

      const target = searchers[Math.floor(Math.random() * searchers.length)];
      target.anomaly = true;
      target.anomalyTimer = Date.now() + 2000; // 2 second anomaly

      setAnomalyCount((c) => c + 1);
      setLastAnomaly(`MEV ANOMALY DETECTED @ NODE_${target.id}`);
    }, 5000 + Math.random() * 5000); // Every 5-10 seconds

    return () => clearInterval(interval);
  }, [isVisible, reducedMotion]);

  // Animation loop
  const animate = useCallback(() => {
    if (!isVisible || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = widthRef.current;
    const height = heightRef.current;

    // Setup canvas
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const nodes = nodesRef.current;
    const edges = edgesRef.current;

    // Force-directed simulation step
    const k = 0.02; // spring constant
    const repulsion = 8000;
    const damping = 0.9;

    // Repulsion between all nodes
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.1;
        const force = repulsion / (dist * dist);
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }

    // Spring attraction along edges
    edges.forEach((edge) => {
      const a = nodes[edge.source];
      const b = nodes[edge.target];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 0.1;
      const force = k * (dist - 120);
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      a.vx += fx;
      a.vy += fy;
      b.vx -= fx;
      b.vy -= fy;
    });

    // Center attraction
    const centerX = width / 2;
    const centerY = height / 2;
    nodes.forEach((node) => {
      const dx = centerX - node.x;
      const dy = centerY - node.y;
      const dist = Math.hypot(dx, dy) || 0.1;
      const force = 0.0005 * dist;
      node.vx += (dx / dist) * force;
      node.vy += (dy / dist) * force;
    });

    // Update positions
    nodes.forEach((node) => {
      node.vx *= damping;
      node.vy *= damping;
      node.x += node.vx;
      node.y += node.vy;

      // Check anomaly timer
      if (node.anomaly && node.anomalyTimer && Date.now() > node.anomalyTimer) {
        node.anomaly = false;
        node.anomalyTimer = 0;
      }
    });

    // Update packets
    edges.forEach((edge) => {
      const a = nodes[edge.source];
      const b = nodes[edge.target];

      // Move packets
      edge.packets = edge.packets
        .map((p) => ({ ...p, progress: p.progress + p.speed }))
        .filter((p) => p.progress < 1.05);

      // Draw edge line
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = "rgba(139, 92, 246, 0.12)";
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Draw packets
      edge.packets.forEach((packet) => {
        const px = a.x + (b.x - a.x) * packet.progress;
        const py = a.y + (b.y - a.y) * packet.progress;

        ctx.beginPath();
        ctx.arc(px, py, packet.isAnomaly ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = packet.color;
        ctx.fill();

        // Glow for anomaly packets
        if (packet.isAnomaly) {
          ctx.shadowColor = "#F43F5E";
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(244, 63, 94, 0.3)";
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });
    });

    // Draw nodes
    nodes.forEach((node) => {
      const color = NODE_COLORS[node.type];
      const isAnomaly = node.anomaly;

      // Node glow for anomaly
      if (isAnomaly) {
        const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 100);
        ctx.shadowColor = "#F43F5E";
        ctx.shadowBlur = 15 * pulse;
      }

      // Node circle
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = isAnomaly ? "#F43F5E" : color;
      ctx.fill();

      // Inner highlight
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.fill();

      ctx.shadowBlur = 0;

      // Node label (small)
      if (node.radius > 8) {
        ctx.font = "7px 'JetBrains Mono', monospace";
        ctx.fillStyle = "rgba(243, 244, 246, 0.6)";
        ctx.textAlign = "center";
        ctx.fillText(NODE_LABELS[node.type], node.x, node.y - node.radius - 4);
      }
    });

    animationRef.current = requestAnimationFrame(animate);
  }, [isVisible, reducedMotion]);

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
      className={`corner-card relative ${className}`}
      style={{
        background: "rgba(11, 12, 20, 0.9)",
        border: "1px solid rgba(139, 92, 246, 0.2)",
        backdropFilter: "blur(12px)",
        minHeight: 380,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-2 p-2 border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center gap-2">
          <span className="mono text-[10px] text-violet-400 tracking-[0.1em] uppercase">
            NEURALMESH_MEMPOOL
          </span>
          <span className="mono text-[9px] text-cyan-400/80">GAT · ETH MAINNET</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="mono text-[9px] text-[var(--muted)]">ANOMALIES</span>
          <span className="mono text-[14px] font-bold text-crimson-400 tabular-nums">
            {anomalyCount}
          </span>
          <span className="status-dot-wrap">
            <span className="status-dot status-dot--crimson status-pulse" />
          </span>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative" style={{ minHeight: 300 }}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ width: "100%", height: "100%", display: "block" }}
        />

        {/* Legend */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-3">
          {[
            { color: "#8B5CF6", label: "VALIDATOR" },
            { color: "#22D3EE", label: "RELAY" },
            { color: "#A78BFA", label: "MEMPOOL" },
            { color: "#F43F5E", label: "SEARCHER" },
          ].map((item) => (
            <span
              key={item.label}
              className="mono text-[8px] flex items-center gap-1"
              style={{ color: item.color }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: item.color }} />
              {item.label}
            </span>
          ))}
        </div>

        {/* Anomaly Alert Overlay */}
        {lastAnomaly && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
            className="absolute top-3 left-1/2 -translate-x-1/2 z-10"
            style={{ pointerEvents: "none" }}
          >
            <div
              className="px-3 py-1.5 rounded"
              style={{
                background: "rgba(244, 63, 94, 0.95)",
                border: "1px solid #F43F5E",
                boxShadow: "0 0 24px rgba(244, 63, 94, 0.5)",
                animation: "pulse-status 0.5s ease-in-out 3",
              }}
            >
              <span className="mono text-[10px] text-white font-bold tracking-[0.05em]">
                {lastAnomaly}
              </span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Footer stats */}
      <div className="flex flex-wrap gap-4 p-2 border-t border-[var(--border)] text-[9px]">
        <span className="mono text-[var(--subtle)]">NODES: {nodesRef.current.length}</span>
        <span className="mono text-[var(--subtle)]">EDGES: {edgesRef.current.length}</span>
        <span className="mono text-cyan-400">PACKETS: {edgesRef.current.reduce((sum, e) => sum + e.packets.length, 0)}</span>
        <span className="mono text-violet-400">GNN: PyG · GAT</span>
      </div>
    </div>
  );
}

import { motion } from "framer-motion";

export default NeuralMeshAnomaly;