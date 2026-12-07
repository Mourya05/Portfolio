"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface Experience {
  company: string;
  role: string;
  period: string;
  type: string;
  tags: string[];
  bullets: string[];
  depIndex: string;
  microAccent: "nucleonix" | "avasan" | "supraja" | "agnirva";
  typeClass: string;
  tagBulletMap: Record<string, number[]>;
}

interface Leadership {
  role: string;
  org: string;
  period: string;
  active: boolean;
  missionClass: string;
}

/* ─── Data ───────────────────────────────────────────────────────────────── */
const experiences: Experience[] = [
  {
    company: "Nucleonix Systems",
    role: "Software Engineer Intern",
    period: "Feb 2026 – Jun 2026",
    type: "ON-SITE · HYD",
    tags: ["React Native", "BLE/NUS", "Arduino", "SQLite", "Supabase", "Node.js"],
    bullets: [
      "Built the Tab-Based GM Counting System — a cross-platform tablet app for real-time Geiger-Muller radiation monitoring with live dose-rate readouts.",
      "Integrated <strong>Nordic UART Service (NUS)</strong> BLE communication between the React Native app and Arduino-based GM detector hardware; handled packet framing and error recovery.",
      "Designed on-device <strong>SQLite</strong> schema for timestamped radiation logs and built a <strong>Node.js / Supabase</strong> sync pipeline for cloud backup and analytics.",
    ],
    depIndex: "DEP_01",
    microAccent: "nucleonix",
    typeClass: "type-on-site",
    tagBulletMap: {
      "React Native": [0, 1, 2],
      "BLE/NUS": [1],
      "Arduino": [1],
      "SQLite": [2],
      "Supabase": [2],
      "Node.js": [2],
    },
  },
  {
    company: "Avasan Chakra",
    role: "Software Development Engineer Intern",
    period: "Apr 2026 – May 2026",
    type: "REMOTE · STARTUP",
    tags: ["Algorithms", "Python", "Sustainable Tech"],
    bullets: [
      "Contributed algorithmic solutions for <strong>load-balancing</strong> and scheduling systems in a startup targeting energy efficiency for high-rise building infrastructure.",
      "Shipped two modules: a <strong>resource-allocation optimizer</strong> and a <strong>predictive maintenance flag system</strong> integrated into the existing Python codebase.",
    ],
    depIndex: "DEP_02",
    microAccent: "avasan",
    typeClass: "type-remote",
    tagBulletMap: {
      "Algorithms": [0, 1],
      "Python": [0, 1],
      "Sustainable Tech": [0],
    },
  },
  {
    company: "Supraja Technologies",
    role: "Security & Backend Intern",
    period: "May 2025 – Aug 2025",
    type: "ON-SITE · VJA",
    tags: ["Python", "Multiprocessing", "SQL", "Kali Linux", "OSINT"],
    bullets: [
      "Built a <strong>multiprocessing</strong> Python engine for automated hash validation and structured log parsing, reducing batch processing time by <strong>~3× on 4-core hardware</strong>.",
      "Designed and maintained <strong>SQL</strong> ETL pipelines for aggregating security event data from disparate network sources into a normalized reporting schema.",
      "Conducted hands-on network security assessments (passive reconnaissance, traffic analysis) in isolated lab environments using <strong>Kali Linux</strong> tooling.",
    ],
    depIndex: "DEP_03",
    microAccent: "supraja",
    typeClass: "type-on-site",
    tagBulletMap: {
      "Python": [0, 1, 2],
      "Multiprocessing": [0],
      "SQL": [1],
      "Kali Linux": [2],
      "OSINT": [2],
    },
  },
  {
    company: "Agnirva",
    role: "AI Intern",
    period: "Apr 2025 – Jun 2025",
    type: "REMOTE · SPACE-TECH",
    tags: ["Generative AI", "Python", "Prompt Engineering", "LLM Fine-tuning"],
    bullets: [
      "Contributed to AI research pipelines for space-domain applications, including dataset curation, <strong>prompt engineering</strong> for instruction-tuned models, and evaluation harness development.",
      "Prototyped an <strong>LLM</strong>-based Q&A system for internal knowledge retrieval, integrating <strong>retrieval-augmented generation (RAG)</strong> over technical documentation.",
    ],
    depIndex: "DEP_04",
    microAccent: "agnirva",
    typeClass: "type-remote",
    tagBulletMap: {
      "Generative AI": [0, 1],
      "Python": [0, 1],
      "Prompt Engineering": [0],
      "LLM Fine-tuning": [0, 1],
    },
  },
];

const leadership: Leadership[] = [
  { role: "PR Head", org: "GCET Coding Club", period: "Dec 2024 – Jun 2026", active: true, missionClass: "COMMS_LEAD" },
  { role: "Webmaster", org: "IEEE Education Society", period: "Aug 2025 – Dec 2025", active: false, missionClass: "WEB_OPS" },
  { role: "Google Student Dev Ambassador", org: "Google", period: "Jul 2025 – Dec 2025", active: false, missionClass: "DEV_ENVOY" },
];

/* ─── HUD Corner Brackets ────────────────────────────────────────────────── */
function HudBrackets() {
  return (
    <>
      <span aria-hidden="true" className="hud-bracket hud-bracket-tl" />
      <span aria-hidden="true" className="hud-bracket hud-bracket-tr" />
      <span aria-hidden="true" className="hud-bracket hud-bracket-bl" />
      <span aria-hidden="true" className="hud-bracket hud-bracket-br" />
    </>
  );
}

/* ─── Micro-Accent Components ────────────────────────────────────────────── */
function MicroAccentNucleonix({ hovered }: { hovered: boolean }) {
  return (
    <svg viewBox="0 0 36 20" className="micro-accent" aria-hidden="true">
      <defs>
        <filter id="ble-glow">
          <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#ble-glow)">
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={18}
            cy={10}
            r={3 + i * 4}
            fill="none"
            stroke="#8B5CF6"
            strokeWidth={0.8}
            strokeOpacity={hovered ? 0.9 : 0.5}
            style={{
              animation: `ble-pulse ${1.5 + i * 0.3}s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </g>
      <text x={18} y={10} textAnchor="middle" dominantBaseline="central" fontSize="5" fontFamily="'JetBrains Mono', monospace" fill="#22D3EE" fontWeight="bold">
        NUS
      </text>
      <style jsx>{`
        @keyframes ble-pulse {
          0%, 100% { stroke-opacity: 0.4; r: 3; }
          50% { stroke-opacity: 1; r: 5; }
        }
      `}</style>
    </svg>
  );
}

function MicroAccentAvasan({ hovered }: { hovered: boolean }) {
  return (
    <svg viewBox="0 0 36 20" className="micro-accent" aria-hidden="true">
      <defs>
        <filter id="equalizer-glow">
          <feGaussianBlur stdDeviation="1" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#equalizer-glow)">
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={6 + i * 7}
            y={18}
            width={4}
            height="-10"
            fill="#22D3EE"
            fillOpacity={hovered ? 1 : 0.6}
            style={{
              transformOrigin: "bottom",
              animation: `eq-bounce ${0.8 + i * 0.15}s ease-in-out infinite`,
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </g>
      <style jsx>{`
        @keyframes eq-bounce {
          0%, 100% { height: 4px; y: 14; }
          50% { height: 14px; y: 4; }
        }
      `}</style>
    </svg>
  );
}

function MicroAccentSupraja({ hovered }: { hovered: boolean }) {
  return (
    <svg viewBox="0 0 36 20" className="micro-accent" aria-hidden="true">
      <defs>
        <filter id="throughput-glow">
          <feGaussianBlur stdDeviation="1" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#throughput-glow)">
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={3 + i * 8}
            y={16}
            width={6}
            height={-4 - i * 3}
            fill={i === 3 ? "#F43F5E" : "#8B5CF6"}
            fillOpacity={hovered ? 1 : 0.7}
            rx={1}
            style={{
              transformOrigin: "bottom",
              animation: `tp-rise ${1.2 + i * 0.2}s ease-out infinite`,
              animationDelay: `${i * 0.15}s`,
            }}
          />
        ))}
        {/* 3× badge */}
        <text
          x={30}
          y={6}
          fontSize="6"
          fontFamily="'JetBrains Mono', monospace"
          fill="#F43F5E"
          fontWeight="bold"
          textAnchor="end"
        >
          3×
        </text>
      </g>
      <style jsx>{`
        @keyframes tp-rise {
          0%, 100% { height: 2px; y: 18; }
          50% { height: 14px; y: 4; }
        }
      `}</style>
    </svg>
  );
}

function MicroAccentAgnirva({ hovered }: { hovered: boolean }) {
  return (
    <svg viewBox="0 0 36 20" className="micro-accent" aria-hidden="true">
      <defs>
        <filter id="orbit-glow">
          <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ellipse
        cx={18}
        cy={10}
        rx={14}
        ry={7}
        fill="none"
        stroke="#8B5CF6"
        strokeWidth={0.5}
        strokeOpacity={0.3}
        strokeDasharray="4 4"
      />
      <circle
        cx={18}
        cy={10}
        r={4}
        fill="none"
        stroke="#A78BFA"
        strokeWidth={1}
        strokeOpacity={0.5}
      />
      <circle
        r={3.5}
        fill="#F43F5E"
        filter="url(#orbit-glow)"
        style={{
          animation: `orbit ${3}s linear infinite`,
          transformOrigin: "18px 10px",
        }}
      >
        <animateMotion
          path="M 4,10 A 14,7 0 1,1 32,10 A 14,7 0 1,1 4,10"
          dur="3s"
          repeatCount="indefinite"
          rotate="auto"
        />
      </circle>
      <style jsx>{`
        @keyframes orbit {
          0% { transform: rotate(0deg) translateX(14px) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(14px) rotate(-360deg); }
        }
      `}</style>
    </svg>
  );
}

function MicroAccent({ type, hovered }: { type: Experience["microAccent"]; hovered: boolean }) {
  switch (type) {
    case "nucleonix":
      return <MicroAccentNucleonix hovered={hovered} />;
    case "avasan":
      return <MicroAccentAvasan hovered={hovered} />;
    case "supraja":
      return <MicroAccentSupraja hovered={hovered} />;
    case "agnirva":
      return <MicroAccentAgnirva hovered={hovered} />;
  }
}

/* ─── Mission Dossier Card ───────────────────────────────────────────────── */
function MissionDossierCard({
  exp,
  isActiveNode,
  hovered,
  onMouseEnter,
  onMouseLeave,
}: {
  exp: Experience;
  isActiveNode: boolean;
  hovered: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  const [highlightedTags, setHighlightedTags] = useState<Set<string>>(new Set());
  const [focusedBullet, setFocusedBullet] = useState<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // Track mouse for spotlight
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  }, [reducedMotion]);

  const handleTagHover = (tag: string) => {
    setHighlightedTags((prev) => new Set([...prev, tag]));
    const bulletIndices = exp.tagBulletMap[tag] || [];
    if (bulletIndices.length > 0) setFocusedBullet(bulletIndices[0]);
  };

  const handleTagLeave = (tag: string) => {
    setHighlightedTags((prev) => {
      const next = new Set(prev);
      next.delete(tag);
      return next;
    });
    setFocusedBullet(null);
  };

  const handleTagClick = (tag: string) => {
    const bulletIndices = exp.tagBulletMap[tag] || [];
    if (bulletIndices.length > 0) {
      setFocusedBullet(bulletIndices[0]);
      setHighlightedTags((prev) => {
        const next = new Set(prev);
        if (next.has(tag)) next.delete(tag);
        else next.add(tag);
        return next;
      });
    }
  };

  const isBulletHighlighted = (index: number) => {
    if (focusedBullet !== null && focusedBullet === index) return true;
    return highlightedTags.size > 0 && Array.from(highlightedTags).some((tag) => exp.tagBulletMap[tag]?.includes(index));
  };

  return (
    <div
      ref={cardRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onMouseMove={handleMouseMove}
      className="mission-dossier-card group relative flex flex-col h-full overflow-hidden transition-all duration-200"
      style={{
        background: "rgba(11, 12, 20, 0.92)",
        border: "1px solid rgba(139, 92, 246, 0.16)",
        backdropFilter: "blur(12px)",
        borderRadius: 0,
      }}
    >
      <HudBrackets />

      {/* Mouse-tracking radial gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
        style={{
          background:
            "radial-gradient(300px circle at var(--mouse-x, 50%) var(--mouse-y, 30%), rgba(139, 92, 246, 0.1), transparent 70%)",
        }}
      />

      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
        <div className="flex items-center gap-3">
          <span className="mono text-[10px] text-violet-400 tracking-[0.1em] uppercase font-semibold">
            {exp.depIndex} // {exp.period}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`mono text-[9px] px-2 py-0.5 rounded border ${
              exp.typeClass === "type-on-site"
                ? "text-cyan-400 border-cyan-400/30 bg-cyan-400/10"
                : "text-violet-400 border-violet-400/30 bg-violet-400/10"
            }`}
          >
            {exp.type}
          </span>
          <MicroAccent type={exp.microAccent} hovered={hovered} />
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col gap-3 relative z-20">
        <div className="flex flex-wrap items-baseline gap-2">
          <h3 className="text-[17px] font-bold text-white m-0 group-hover:text-violet-300 transition-colors">
            {exp.role}
          </h3>
          <span className="text-sm text-violet-300 font-medium">· {exp.company}</span>
        </div>

        {/* Bullets with monospace indices */}
        <ul className="list-none p-0 m-0 flex flex-col gap-2">
          {exp.bullets.map((b, i) => {
            const highlighted = isBulletHighlighted(i);
            return (
              <li
                key={i}
                className={`flex items-start gap-2.5 text-sm leading-relaxed transition-all duration-200 ${
                  highlighted
                    ? "text-white"
                    : highlightedTags.size > 0
                    ? "opacity-45"
                    : ""
                }`}
                style={{
                  color: highlighted ? "#F3F4F6" : "var(--muted)",
                }}
              >
                <span className="mono text-[11px] shrink-0 mt-0.5 text-violet-400 font-mono tabular-nums">
                  {(i + 1).toString().padStart(2, "0")}
                </span>
                <span dangerouslySetInnerHTML={{ __html: b }} />
              </li>
            );
          })}
        </ul>

        {/* Tech Pills with cross-reference */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border)]">
          {exp.tags.map((tag) => {
            const isHighlighted = highlightedTags.has(tag);
            const bulletIndices = exp.tagBulletMap[tag] || [];
            return (
              <button
                key={tag}
                type="button"
                onMouseEnter={() => handleTagHover(tag)}
                onMouseLeave={() => handleTagLeave(tag)}
                onClick={() => handleTagClick(tag)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  handleTagClick(tag);
                }}
                className={`tag transition-all duration-150 ${
                  isHighlighted
                    ? "border-violet-500 bg-violet-500/20 text-violet-300 shadow-[0_0_8px_rgba(139,92,246,0.3)]"
                    : ""
                }`}
                style={{
                  borderColor: isHighlighted ? "var(--violet)" : "var(--border)",
                  background: isHighlighted ? "rgba(139, 92, 246, 0.2)" : "var(--surface)",
                }}
                aria-pressed={isHighlighted}
                aria-label={`Highlight bullets for ${tag}`}
              >
                {tag}
                {bulletIndices.length > 0 && (
                  <span className="mono ml-1 text-[9px] opacity-70">
                    → {bulletIndices.map((i) => (i + 1).toString().padStart(2, "0")).join(",")}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

/* ─── Timeline Node ──────────────────────────────────────────────────────── */
function TimelineNode({
  depIndex,
  isActive,
  isVisible,
  reducedMotion,
}: {
  depIndex: string;
  isActive: boolean;
  isVisible: boolean;
  reducedMotion: boolean;
}) {
  return (
    <div className="timeline-node-wrapper relative flex flex-col items-center">
      {/* Diamond/Hex node */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0.5 }}
        animate={{
          scale: isActive ? 1.15 : 1,
          backgroundColor: isActive ? "#8B5CF6" : "#1A1D2E",
          boxShadow: isActive
            ? "0 0 0 3px rgba(139, 92, 246, 0.3), 0 0 20px rgba(244, 63, 94, 0.6), 0 0 40px rgba(139, 92, 246, 0.4)"
            : "none",
        }}
        transition={{
          duration: reducedMotion ? 0 : 0.4,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="timeline-node diamond"
        style={{
          width: 14,
          height: 14,
          transform: "rotate(45deg)",
          border: "2px solid rgba(139, 92, 246, 0.4)",
          backgroundColor: isActive ? "#8B5CF6" : "#1A1D2E",
          zIndex: 10,
        }}
      >
        <span
          className="mono absolute inset-0 flex items-center justify-center text-[7px] text-white"
          style={{ transform: "rotate(-45deg)" }}
        >
          {depIndex.replace("DEP_", "")}
        </span>
      </motion.div>

      {/* Pulse ring on activation */}
      <AnimatePresence>
        {isActive && !reducedMotion && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0.6 }}
            animate={{ scale: 2.5, opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute inset-0 pointer-events-none"
            style={{
              border: "2px solid #F43F5E",
              borderRadius: "50%",
              transform: "rotate(45deg)",
            }}
          />
        )}
      </AnimatePresence>

      {/* Node label */}
      <span
        className={`mono text-[8px] mt-2 px-1 whitespace-nowrap transition-colors duration-200 ${
          isActive ? "text-violet-300 font-semibold" : "text-[var(--subtle)]"
        }`}
        style={{ background: "var(--bg, #07080A)" }}
      >
        {depIndex}
      </span>
    </div>
  );
}

/* ─── Leadership Command Card ────────────────────────────────────────────── */
function LeadershipCommandCard({
  leader,
  hovered,
}: {
  leader: Leadership;
  hovered: boolean;
}) {
  return (
    <div
      onMouseEnter={() => {}}
      onMouseLeave={() => {}}
      className="leadership-card corner-card relative group flex flex-col p-4 transition-all duration-200"
      style={{
        background: "rgba(11, 12, 20, 0.92)",
        border: "1px solid rgba(139, 92, 246, 0.16)",
        backdropFilter: "blur(12px)",
      }}
    >
      <HudBrackets />

      {/* Scanline sweep on hover */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[1px] bg-violet-500/50 scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
      />

      <div className="flex items-start gap-3 mb-3">
        <span className="mono text-[8px] text-violet-400 tracking-[0.1em] uppercase font-semibold shrink-0">
          {leader.missionClass}
        </span>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-semibold text-white group-hover:text-violet-300 transition-colors block">
            {leader.role}
          </span>
          <span className="text-[12px] text-[var(--muted)]">— {leader.org}</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="mono text-[10px] text-[var(--subtle)]">{leader.period}</span>
        {leader.active && (
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" aria-hidden="true" />
            <span className="mono text-[9px] text-violet-400">ACTIVE</span>
          </span>
        )}
      </div>
    </div>
  );
}

/* ─── Main Section ───────────────────────────────────────────────────────── */
export default function ExperienceTimeline() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [cardHovered, setCardHovered] = useState<Set<number>>(new Set());
  const [sectionVisible, setSectionVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();

  // IntersectionObserver for section visibility
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setSectionVisible(entry.isIntersecting);
      },
      { rootMargin: "0px", threshold: 0.1 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Scroll progress for spine fill (tracks the timeline cards container directly)
  useEffect(() => {
    const handleScroll = () => {
      const target = timelineRef.current ?? sectionRef.current;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const anchor = viewportHeight * 0.45;
      const progress = rect.height > 0 ? Math.max(0, Math.min(1, (anchor - rect.top) / rect.height)) : 0;
      setScrollProgress(progress);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // IntersectionObserver for each card to drive active node
  useEffect(() => {
    const cards = experiences.map((_, i) => document.getElementById(`experience-card-${i}`)).filter(Boolean) as HTMLElement[];
    if (cards.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.id.split("-").pop() || "0", 10);
            setActiveIndex(index);
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="experience" ref={sectionRef} className="py-24 lg:py-32" style={{ position: "relative" }}>
      <div className="section-wrap relative">

        {/* Section Header */}
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-[1px] h-3.5 bg-violet-500" />
          <span className="eyebrow">Experience Log</span>
          <div className="flex-1 h-[1px] bg-[var(--border)] ml-2" />
        </div>

        <h2 className="section-heading tracking-tight font-semibold text-white mb-14" style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.08 }}>
          Internships
        </h2>

        {/* ── Telemetry Spine + Cards Grid ── */}
        <div ref={timelineRef} className="relative">
          {/* Desktop vertical spine line + progress fill */}
          <div
            ref={spineRef}
            className="hidden lg:block absolute left-[31px] top-6 bottom-6 w-[2px] bg-[rgba(139,92,246,0.15)] pointer-events-none"
          >
            <motion.div
              className="w-full origin-top"
              style={{
                height: `${scrollProgress * 100}%`,
                background: "linear-gradient(180deg, rgba(139,92,246,0.9) 0%, rgba(34,211,238,0.75) 100%)",
              }}
            />
            <motion.div
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full pointer-events-none"
              style={{
                top: `${scrollProgress * 100}%`,
                background: "#22D3EE",
                boxShadow: "0 0 10px rgba(34, 211, 238, 0.8), 0 0 20px rgba(139, 92, 246, 0.5)",
                opacity: sectionVisible ? 1 : 0,
              }}
              transition={{ duration: 0.2 }}
            />
          </div>

          {/* Mobile mini spine on left edge */}
          <div className="lg:hidden absolute left-4 top-6 bottom-6 w-[2px] bg-[rgba(139,92,246,0.15)] pointer-events-none">
            <div
              className="w-full"
              style={{
                height: `${scrollProgress * 100}%`,
                background: "linear-gradient(180deg, rgba(139,92,246,0.9) 0%, rgba(34,211,238,0.75) 100%)",
              }}
            />
            <div
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
              style={{
                top: `${scrollProgress * 100}%`,
                background: "#22D3EE",
                boxShadow: "0 0 8px rgba(34, 211, 238, 0.8)",
                opacity: sectionVisible ? 1 : 0,
              }}
            />
          </div>

          {/* Unified Timeline Rows: each node aligns directly with its card */}
          <div className="flex flex-col gap-6">
            {experiences.map((exp, i) => (
              <div
                key={exp.depIndex}
                id={`experience-card-${i}`}
                className="relative flex items-start"
              >
                {/* Desktop Node aligned to card top */}
                <div className="hidden lg:flex w-16 flex-shrink-0 justify-center pt-6 relative z-10">
                  <TimelineNode
                    depIndex={exp.depIndex}
                    isActive={activeIndex === i}
                    isVisible={sectionVisible}
                    reducedMotion={reducedMotion}
                  />
                </div>

                {/* Mobile Node dot on mini spine */}
                <div className="lg:hidden absolute left-[11px] top-7 z-10">
                  <div
                    className="w-3 h-3 rotate-45 border-2 transition-colors duration-200"
                    style={{
                      borderColor: activeIndex === i ? "#8B5CF6" : "rgba(139, 92, 246, 0.4)",
                      backgroundColor: activeIndex === i ? "#8B5CF6" : "#1A1D2E",
                    }}
                  />
                </div>

                {/* Card */}
                <div className="flex-1 min-w-0 pl-10 lg:pl-8">
                  <MissionDossierCard
                    exp={exp}
                    isActiveNode={activeIndex === i}
                    hovered={cardHovered.has(i)}
                    onMouseEnter={() => setCardHovered((prev) => new Set([...prev, i]))}
                    onMouseLeave={() => setCardHovered((prev) => { const next = new Set(prev); next.delete(i); return next; })}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Leadership & Community — Tactical Command Strip ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2, margin: "-100px" }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] as const }}
          className="mt-16"
        >
          <div className="flex items-center gap-2.5 mb-6">
            <span className="w-[1px] h-3.5 bg-violet-500" />
            <span className="eyebrow">Leadership & Community</span>
            <div className="flex-1 h-[1px] bg-[var(--border)] ml-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {leadership.map((leader, i) => (
              <div
                key={leader.org + leader.period}
                className="relative"
              >
                <LeadershipCommandCard leader={leader} hovered={false} />
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  );
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  return isMobile;
}