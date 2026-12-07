"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TelemetryNumber from "@/components/TelemetryNumber";

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface Skill {
  name: string;
  domain: "sys" | "ai" | "infra";
  provenance: string; // Project/Company where deployed
}

interface AchievementItem {
  title: string;
  context: string;
  isKey: boolean;
  href?: string;
}

interface CertItem {
  name: string;
  issuer: string;
  signal: boolean;
  href?: string;
}

/* ─── Data ───────────────────────────────────────────────────────────────── */
const skills: Skill[] = [
  // SYS_CORE
  { name: "C", domain: "sys", provenance: "Hobby OS · StrataKV" },
  { name: "C++", domain: "sys", provenance: "StrataKV" },
  { name: "CUDA", domain: "sys", provenance: "StrataKV" },
  { name: "x86 Assembly (NASM)", domain: "sys", provenance: "Hobby OS" },
  { name: "Python", domain: "sys", provenance: "Supraja · Nucleonix · Agnirva" },
  { name: "R", domain: "sys", provenance: "Probabilistic Char Recognition" },
  { name: "Linux / POSIX", domain: "sys", provenance: "Hobby OS · Supraja" },
  { name: "BLE / GATT", domain: "sys", provenance: "Nucleonix GM" },

  // AI_NEURAL
  { name: "PyTorch", domain: "ai", provenance: "NeuralMesh · Agnirva" },
  { name: "PyTorch Geometric", domain: "ai", provenance: "NeuralMesh" },
  { name: "CUDA Kernels", domain: "ai", provenance: "StrataKV" },
  { name: "Bayesian Inference", domain: "ai", provenance: "Probabilistic Char Recognition" },
  { name: "OpenCV", domain: "ai", provenance: "Attendance · Air Canvas" },
  { name: "LLM Inference", domain: "ai", provenance: "StrataKV" },
  { name: "SQL", domain: "ai", provenance: "Supraja · Nucleonix" },
  { name: "NumPy / Pandas", domain: "ai", provenance: "Agnirva · Supraja" },

  // INFRA_OPS
  { name: "React / React Native", domain: "infra", provenance: "Nucleonix GM" },
  { name: "Node.js", domain: "infra", provenance: "Nucleonix · Supraja" },
  { name: "FastAPI", domain: "infra", provenance: "NeuralMesh" },
  { name: "Supabase", domain: "infra", provenance: "Nucleonix GM" },
  { name: "SQLite", domain: "infra", provenance: "Nucleonix · Hobby OS" },
  { name: "Docker", domain: "infra", provenance: "NeuralMesh · Supraja" },
  { name: "Git", domain: "infra", provenance: "All Projects" },
  { name: "Redis", domain: "infra", provenance: "NeuralMesh" },
];

const achievements: AchievementItem[] = [
  { title: "IEEEXtreme 18.0", context: "Global Rank 542", isKey: true },
  { title: "LeetCode Guardian", context: "2,205 Rating · Top 0.9% · #7,667 Global", isKey: true },
  { title: "Smart Interviews", context: "Global #119 · 131,436 Score · #1 Cohort", isKey: true, href: "https://smartinterviews.in/certificate/b80d8446" },
  { title: "GATE CSE 2026", context: "AIR 9602", isKey: true },
  { title: "Biweekly Contest 196", context: "Rank 63 / 19,209 · Top 0.33%", isKey: false },
  { title: "Weekly Contest 529", context: "Rank 115 / 28,221 · Top 0.41%", isKey: false },
  { title: "Agentathon 2025 Finalist", context: "Agentic AI Hackathon, Malla Reddy", isKey: false },
  { title: "CTF Hackathon · Best Student", context: "Supraja Technologies (2025)", isKey: false },
];

const certifications: CertItem[] = [
  { name: "AWS Academy Graduate", issuer: "AWS Academy", signal: true, href: "https://www.credly.com/badges/82c2dac7-56c7-4bad-96be-4771e73322c9/public_url" },
  { name: "Google Cloud Vertex AI", issuer: "Google Cloud", signal: true, href: "https://www.skills.google/public_profiles/100838d3-2691-48e1-b313-65879efd89cd/badges/21250910" },
  { name: "CCNA: Introduction to Networks", issuer: "Cisco", signal: true, href: "https://www.credly.com/badges/0ac2e2d3-8989-461d-b15a-9217c6731c47/public_url" },
  { name: "MongoDB Associate Developer", issuer: "MongoDB", signal: true, href: "https://www.credly.com/badges/f32359cd-2281-4eb3-9af6-b4b34aede54b/public_url" },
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

/* ─── Zone 1: Interactive Capability Matrix ──────────────────────────────── */
function CapabilityMatrix() {
  const [activeFilter, setActiveFilter] = useState<"all" | "sys" | "ai" | "infra">("all");
  const [hoveredSkill, setHoveredSkill] = useState<Skill | null>(null);
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouch();

  // Intersection Observer for scramble reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px", threshold: 0.1 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const filteredSkills = activeFilter === "all"
    ? skills
    : skills.filter((s) => s.domain === activeFilter);

  const domainTabs = [
    { id: "all", label: "ALL", count: skills.length },
    { id: "sys", label: "SYS_CORE", count: skills.filter((s) => s.domain === "sys").length },
    { id: "ai", label: "AI_NEURAL", count: skills.filter((s) => s.domain === "ai").length },
    { id: "infra", label: "INFRA_OPS", count: skills.filter((s) => s.domain === "infra").length },
  ];

  const handleSkillHover = (skill: Skill | null) => {
    setHoveredSkill(skill);
  };

  const handleSkillClick = (skill: Skill) => {
    if (isTouch) {
      setHoveredSkill(hoveredSkill === skill ? null : skill);
    }
  };

  return (
    <div ref={containerRef} className="capability-matrix">
      {/* Header with filter tabs and provenance readout */}
      <div className="matrix-header">
        <div className="matrix-tabs">
          {domainTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as "all" | "sys" | "ai" | "infra")}
              className={`matrix-tab ${activeFilter === tab.id ? "active" : ""}`}
              aria-pressed={activeFilter === tab.id}
            >
              <span className="tab-label">{tab.label}</span>
              <span className="tab-count">{tab.count}</span>
            </button>
          ))}
        </div>
        <div className="provenance-readout" aria-live="polite">
          {hoveredSkill ? (
            <>
              <span className="readout-label">DEPLOYED_IN</span>
              <span className="readout-value">{hoveredSkill.provenance}</span>
            </>
          ) : (
            <span className="readout-idle">HOVER SKILL TO INSPECT DEPLOYMENT</span>
          )}
        </div>
      </div>

      {/* Skills Grid */}
      <div className="skills-grid">
        {filteredSkills.map((skill) => {
          const isHovered = hoveredSkill === skill;
          const isDimmed = hoveredSkill && hoveredSkill !== skill;
          return (
            <button
              key={skill.name}
              type="button"
              onMouseEnter={() => handleSkillHover(skill)}
              onMouseLeave={() => handleSkillHover(null)}
              onClick={() => handleSkillClick(skill)}
              onTouchStart={(e) => { e.preventDefault(); handleSkillClick(skill); }}
              className={`skill-chip ${skill.domain} ${isHovered ? "hovered" : ""} ${isDimmed ? "dimmed" : ""}`}
              aria-label={`${skill.name} — ${skill.provenance}`}
              aria-pressed={isHovered}
            >
              <span className="chip-dot" aria-hidden="true" />
              <span className="chip-name">{skill.name}</span>
            </button>
          );
        })}
      </div>

      {/* Domain Legend */}
      <div className="domain-legend">
        <span className="legend-item sys"><span className="legend-dot" /> SYS_CORE</span>
        <span className="legend-item ai"><span className="legend-dot" /> AI_NEURAL</span>
        <span className="legend-item infra"><span className="legend-dot" /> INFRA_OPS</span>
      </div>
    </div>
  );
}

/* ─── Zone 2: Credentials & Telemetry Bento Grid ─────────────────────────── */
function CredentialsBento() {
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px", threshold: 0.1 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const keyAchievements = achievements.filter((a) => a.isKey);
  const otherAchievements = achievements.filter((a) => !a.isKey);

  return (
    <div ref={containerRef} className="credentials-bento">
      {/* ── Competitive Telemetry Bay (8 cols) ── */}
      <div className="telemetry-bay">
        {/* Top Row: 4 Flagship Stat Tiles */}
        <div className="stat-tiles">
          {keyAchievements.map((a, i) => (
            <StatTile
              key={a.title}
              label={a.title}
              value={extractValue(a.context)}
              context={extractContext(a.context)}
              isKey={a.isKey}
              href={a.href}
              delayed={!reducedMotion && isInView}
            />
          ))}
        </div>

        {/* Bottom Row: Compact Contest & Hackathon Log */}
        <div className="contest-log">
          {otherAchievements.map((a) => (
            <ContestRow key={a.title} achievement={a} delayed={!reducedMotion && isInView} />
          ))}
        </div>
      </div>

      {/* ── Academic Core (4 cols) ── */}
      <AcademicCore delayed={!reducedMotion && isInView} />

      {/* ── Verified Clearances (12 cols - 4 strip) ── */}
      <VerifiedClearances certs={certifications} delayed={!reducedMotion && isInView} />
    </div>
  );
}

/* ─── Stat Tile Component ────────────────────────────────────────────────── */
function StatTile({
  label,
  value,
  context,
  isKey,
  href,
  delayed,
}: {
  label: string;
  value: string;
  context: string;
  isKey: boolean;
  href?: string;
  delayed: boolean;
}) {
  const tileRef = useRef<HTMLDivElement>(null);
  const [scramble, setScramble] = useState(true);

  useEffect(() => {
    if (!delayed) return;
    const timer = setTimeout(() => setScramble(false), 100 + Math.random() * 100);
    return () => clearTimeout(timer);
  }, [delayed]);

  return (
    <motion.div
      ref={tileRef}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="stat-tile corner-card group relative overflow-hidden"
      style={{
        background: "rgba(11, 12, 20, 0.92)",
        border: "1px solid rgba(139, 92, 246, 0.16)",
        backdropFilter: "blur(12px)",
      }}
    >
      <HudBrackets />

      <div className="tile-content p-4">
        <span className="mono text-[9px] text-violet-400 tracking-[0.1em] uppercase mb-2 block">
          {label}
        </span>
        <div className="flex items-baseline gap-2 mb-1">
          {scramble ? (
            <ScrambleNumber value={value} className="mono text-[28px] font-bold text-white tabular-nums" />
          ) : (
            <span className="mono text-[28px] font-bold text-white tabular-nums">{value}</span>
          )}
        </div>
        <span className="mono text-[11px] text-cyan-400">{context}</span>

        {/* Tier bar */}
        <div className="tier-bar mt-3 h-1 bg-[var(--border)] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "92%" }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="h-full"
            style={{
              background: isKey
                ? "linear-gradient(90deg, #F43F5E, #8B5CF6)"
                : "linear-gradient(90deg, #8B5CF6, #A78BFA)",
            }}
          />
        </div>
      </div>

      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0"
          aria-label={`View ${label} certificate`}
        />
      )}
    </motion.div>
  );
}

function extractValue(ctx: string): string {
  const match = ctx.match(/^([\d,]+(?:\.\d+)?)\s/);
  if (match) return match[1];
  const rankMatch = ctx.match(/#?(\d+)/);
  if (rankMatch) return `#${rankMatch[1]}`;
  return ctx.split(" ")[0];
}

function extractContext(ctx: string): string {
  const value = extractValue(ctx);
  return ctx.replace(value, "").trim().replace(/^·\s*/, "");
}

/* ─── Contest Row Component ──────────────────────────────────────────────── */
function ContestRow({ achievement, delayed }: { achievement: AchievementItem; delayed: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, delay: delayed ? 0.15 : 0, ease: [0.16, 1, 0.3, 1] }}
      className="contest-row corner-card group relative overflow-hidden"
      style={{
        background: "rgba(11, 12, 20, 0.85)",
        border: "1px solid rgba(139, 92, 246, 0.12)",
        backdropFilter: "blur(12px)",
      }}
    >
      <HudBrackets />

      {/* Left accent tick */}
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 bottom-0 w-[2px] bg-violet-500 scale-y-0 group-hover:scale-y-100 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] origin-top"
      />

      <div className="flex items-center justify-between gap-4 p-3">
        <div className="flex-1 min-w-0">
          <span className="text-[13px] font-medium text-white group-hover:text-violet-300 transition-colors block truncate">
            {achievement.title}
          </span>
          <span className="mono text-[11px] text-[var(--muted)] truncate block">
            {achievement.context}
          </span>
        </div>
        {achievement.href && (
          <a
            href={achievement.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mono text-[10px] text-violet-400/80 hover:text-violet-300 transition-colors shrink-0"
            aria-label={`View ${achievement.title} certificate`}
          >
            ↗
          </a>
        )}
      </div>
    </motion.div>
  );
}

/* ─── Academic Core Component ────────────────────────────────────────────── */
function AcademicCore({ delayed }: { delayed: boolean }) {
  const [scramble, setScramble] = useState(true);
  const [semesterProgress, setSemesterProgress] = useState(0);

  useEffect(() => {
    if (!delayed) return;
    const timer = setTimeout(() => setScramble(false), 150);
    const timer2 = setTimeout(() => setSemesterProgress(100), 500);
    return () => { clearTimeout(timer); clearTimeout(timer2); };
  }, [delayed]);

  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delayed ? 0.2 : 0, ease: [0.16, 1, 0.3, 1] }}
      className="academic-core corner-card relative overflow-hidden"
      style={{
        background: "rgba(11, 12, 20, 0.92)",
        border: "1px solid rgba(139, 92, 246, 0.16)",
        backdropFilter: "blur(12px)",
      }}
    >
      <HudBrackets />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <span className="mono text-[9px] text-violet-400 tracking-[0.1em] uppercase">
            SYS_ORIGIN // ACADEMIC
          </span>
          <span className="mono text-[10px] text-cyan-400">GCET-2027</span>
        </div>

        {/* Degree Info */}
        <div className="mb-5">
          <span className="text-[17px] font-bold text-white block mb-1">
            B.Tech — Computer Science & Engineering
          </span>
          <span className="text-[13px] text-[var(--muted)] block mb-1">
            Geethanjali College of Engineering and Technology
          </span>
          <div className="flex flex-wrap gap-4 mt-2">
            <span className="mono text-[11px] text-[var(--muted)]">Hyderabad, IN</span>
            <span className="mono text-[11px] text-violet-400">Grad 2027</span>
          </div>
        </div>

        {/* CGPA */}
        <div className="mb-6">
          <span className="mono text-[9px] text-[var(--subtle)] tracking-[0.1em] uppercase mb-1.5 block">
            CGPA
          </span>
          <div className="flex items-baseline gap-3">
            {scramble ? (
              <ScrambleNumber value="8.22" decimals={2} className="mono text-[36px] font-bold text-white tabular-nums" />
            ) : (
              <span className="mono text-[36px] font-bold text-white tabular-nums">8.22</span>
            )}
            <span className="mono text-[14px] text-violet-400">/ 10.0</span>
          </div>
        </div>

        {/* Semester Progress Bar */}
        <div className="progress-section">
          <div className="flex items-center justify-between mb-2">
            <span className="mono text-[9px] text-[var(--subtle)] tracking-[0.1em] uppercase">
              SEMESTER PROGRESS
            </span>
            <span className="mono text-[10px] text-cyan-400">
              SEM 8 / 08
            </span>
          </div>
          <div className="progress-bar h-3 bg-[var(--border)] rounded-full overflow-hidden relative">
            {/* 8 segment blocks: 7 solid violet, 8th pulsing cyan/violet */}
            <div className="absolute inset-0 flex">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 mx-0.5 relative"
                  style={{
                    background: i < 7
                      ? "linear-gradient(90deg, #8B5CF6, #A78BFA)"
                      : "linear-gradient(90deg, #22D3EE, #F43F5E)",
                    opacity: i < 7 ? 1 : 0.8,
                    animation: i === 7 && !reducedMotion ? "pulse-semester 2s ease-in-out infinite" : "none",
                  }}
                />
              ))}
            </div>
          </div>
          <span className="mono text-[10px] text-[var(--muted)] mt-1 block text-right">
            GRAD 2027
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Verified Clearances Component ──────────────────────────────────────── */
function VerifiedClearances({ certs, delayed }: { certs: CertItem[]; delayed: boolean }) {
  const signalCerts = certs.filter((c) => c.signal);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delayed ? 0.3 : 0, ease: [0.16, 1, 0.3, 1] }}
      className="verified-clearances"
    >
      <div className="clearances-header mb-4">
        <span className="mono text-[9px] text-violet-400 tracking-[0.1em] uppercase">
          Verified Clearances
        </span>
        <span className="mono text-[10px] text-[var(--subtle)]">{signalCerts.length} ACTIVE</span>
      </div>

      <div className="clearances-strip">
        {signalCerts.map((cert, i) => (
          <motion.div
            key={cert.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: delayed ? 0.35 + i * 0.08 : 0, ease: [0.16, 1, 0.3, 1] }}
            className="clearance-card corner-card group relative overflow-hidden"
            style={{
              background: "rgba(11, 12, 20, 0.85)",
              border: "1px solid rgba(139, 92, 246, 0.12)",
              backdropFilter: "blur(12px)",
            }}
          >
            <HudBrackets />

            {/* Holographic sheen sweep */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -translate-x-full opacity-0 group-hover:translate-x-full group-hover:opacity-20 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                background: "linear-gradient(110deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%)",
              }}
            />

            <div className="p-4 flex items-center gap-3 relative z-10">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0 shadow-[0_0_8px_#22D3EE]" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <span className="text-[13px] font-medium text-white group-hover:text-violet-300 transition-colors block truncate">
                  {cert.name}
                </span>
                <span className="mono text-[10px] text-[var(--muted)] truncate block">
                  {cert.issuer}
                </span>
              </div>
              {cert.href && (
                <a
                  href={cert.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono text-[10px] text-violet-400/80 hover:text-violet-300 transition-colors shrink-0"
                  aria-label={`View ${cert.name} verification`}
                >
                  ↗
                </a>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

/* ─── Scramble Number Component ──────────────────────────────────────────── */
function ScrambleNumber({ value, decimals = 0, className = "" }: { value: string; decimals?: number; className?: string }) {
  const [display, setDisplay] = useState("");
  const [frame, setFrame] = useState(0);
  const isInteger = !value.includes(".");

  useEffect(() => {
    let frames = 0;
    const totalFrames = 12;
    const interval = setInterval(() => {
      frames++;
      setFrame(frames);
      if (frames >= totalFrames) {
        clearInterval(interval);
        setDisplay(value);
      } else {
        let scrambled = "";
        for (let i = 0; i < value.length; i++) {
          const char = value[i];
          if (char === "." || char === "#") {
            scrambled += char;
          } else if (frames / totalFrames > i / value.length) {
            scrambled += char;
          } else {
            scrambled += String.fromCharCode(48 + Math.floor(Math.random() * 10));
          }
        }
        setDisplay(scrambled);
      }
    }, 20);
    return () => clearInterval(interval);
  }, [value]);

  return <span className={className}>{display || value}</span>;
}

/* ─── Hooks ──────────────────────────────────────────────────────────────── */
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

function useIsTouch() {
  const [isTouch, setIsTouch] = useState(false);
  useEffect(() => {
    setIsTouch("ontouchstart" in window || navigator.maxTouchPoints > 0);
  }, []);
  return isTouch;
}

/* ─── Main Section ───────────────────────────────────────────────────────── */
export default function StackSection() {
  return (
    <section id="stack" className="py-24 lg:py-32">
      <div className="section-wrap">

        {/* Section Header */}
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-[1px] h-3.5 bg-violet-500" />
          <span className="eyebrow">Technical Stack</span>
          <div className="flex-1 h-[1px] bg-[var(--border)] ml-2" />
        </div>

        <h2
          className="section-heading tracking-tight font-semibold text-white mb-14"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.08 }}
        >
          Capability Matrix
        </h2>

        {/* ── Zone 1: Interactive Capability Matrix ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] as const }}
          className="mb-16"
        >
          <CapabilityMatrix />
        </motion.div>

        {/* ── Zone 2: Credentials & Telemetry Bento Grid ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] as const }}
        >
          <CredentialsBento />
        </motion.div>

      </div>
    </section>
  );
}