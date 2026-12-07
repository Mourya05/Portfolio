"use client";

import Image from "next/image";
import { FaGithub } from "react-icons/fa6";
import { motion } from "framer-motion";
import TelemetryNumber from "@/components/TelemetryNumber";
import StrataKVTelemetry from "@/components/simulations/StrataKVTelemetry";
import HobbyOSBootTerminal from "@/components/simulations/HobbyOSBootTerminal";
import NeuralMeshAnomaly from "@/components/simulations/NeuralMeshAnomaly";
import GMOscilloscope from "@/components/simulations/GMOscilloscope";

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface StatItem {
  label: string;
  value: number;
  unit: string;
  decimals: number;
}

interface FeaturedProject {
  idx: string;
  title: string;
  subtitle: string;
  description: string;
  architecture: string[];
  tags: string[];
  tagVariant: string;
  github: string;
  live?: string;
  image: string;
  stats?: StatItem[];
  simulation: "stratakv" | "hobbyos" | "neuralmesh" | "gm";
}

interface BentoProject {
  idx: string;
  title: string;
  description: string;
  tags: string[];
  tagVariant: string;
  github: string;
  live?: string;
  image?: string;
}

interface CompactProject {
  year: string;
  title: string;
  stack: string;
  github: string;
}

/* ─── Data ───────────────────────────────────────────────────────────────── */
const featuredProjects: FeaturedProject[] = [
  {
    idx: "01",
    title: "StrataKV",
    subtitle: "CUDA LLM Inference Engine",
    description:
      "From-scratch LLM inference engine in C++ and CUDA — no ML frameworks. Runs Llama 2 (1.1B) on a 4 GB GTX 1050 Ti. Implements vectorized loads, warp-level GEMV, and custom tokenizer.",
    architecture: [
      "Custom CUDA kernels",
      "Warp-level GEMV",
      "BPE tokenizer",
      "Memory-mapped weights",
      "GTX 1050 Ti · 4 GB VRAM",
    ],
    tags: ["C++", "CUDA", "LLM Inference", "x86 Systems"],
    tagVariant: "tag-systems",
    github: "https://github.com/Mourya05/StrataKV",
    image: "/projects/StrataKV.png",
    stats: [
      { label: "Decode speed", value: 34.13, unit: "tok/s", decimals: 2 },
      { label: "Model load", value: 11.6, unit: "s", decimals: 1 },
      { label: "Model size", value: 1.1, unit: "B params", decimals: 1 },
    ],
    simulation: "stratakv",
  },
  {
    idx: "02",
    title: "Hobby OS",
    subtitle: "Bare-Metal x86 Kernel",
    description:
      "32-bit x86 operating system kernel in C and NASM. Implements paging (4 KB pages), a first-fit heap allocator, interrupt descriptor tables, and kernel-mode system calls with SYSENTER/SYSEXIT.",
    architecture: [
      "GDT / TSS setup",
      "IDT & 8259 PIC remap",
      "4KB virtual paging (CR0.PG)",
      "Ring-3 syscalls (SYSENTER)",
      "First-fit heap allocator",
    ],
    tags: ["C", "NASM", "x86", "Paging", "IDT", "Syscalls"],
    tagVariant: "tag-systems",
    github: "https://github.com/Mourya05/hobby-os",
    image: "/projects/Hobby_OS.png",
    simulation: "hobbyos",
  },
  {
    idx: "03",
    title: "NeuralMesh",
    subtitle: "Ethereum Mempool Threat Visualizer",
    description:
      "Graph Attention Network (PyTorch Geometric) over live Ethereum mempool transactions to flag suspicious MEV patterns. Pairs with a FastAPI backend and real-time WebGL transaction visualizer.",
    architecture: [
      "GAT over transaction graph",
      "Live mempool ingestion",
      "MEV pattern detection",
      "FastAPI + WebSocket",
      "WebGL force-directed viz",
    ],
    tags: ["PyTorch Geometric", "FastAPI", "GAT", "WebGL", "MEV"],
    tagVariant: "tag-ml",
    github: "https://github.com/Mourya05/neuralmesh",
    image: "/projects/NeuralMesh.png",
    simulation: "neuralmesh",
  },
  {
    idx: "04",
    title: "Tab-Based GM Counting System",
    subtitle: "Nucleonix Radiation Detector",
    description:
      "Tablet app for a Geiger-Muller radiation detector. BLE via Nordic UART Service (NUS) to Arduino-based hardware, on-device SQLite storage, Node.js + Supabase backend. Built at Nucleonix.",
    architecture: [
      "React Native (Expo)",
      "BLE / Nordic UART Service",
      "SQLite local persistence",
      "Node.js + Supabase sync",
      "Arduino GM tube driver",
    ],
    tags: ["React Native", "BLE/NUS", "SQLite", "Node.js", "Supabase"],
    tagVariant: "tag-systems",
    github: "https://github.com/Mourya05/gm-counting-system",
    image: "/projects/Nucloenix_screen.png",
    simulation: "gm",
  },
];

const compactProjects: CompactProject[] = [
  { year: "2025", title: "Probabilistic Character Recognition", stack: "R · Bayesian Inference · MAP", github: "https://github.com/Mourya05/probabilistic-char-recognition" },
  { year: "2025", title: "Student Attendance System", stack: "Python · OpenCV · Face Recognition", github: "https://github.com/Mourya05/attendance-system" },
  { year: "2024", title: "Air Canvas", stack: "Python · OpenCV · MediaPipe", github: "https://github.com/mourya05" },
  { year: "2024", title: "Eat-IQ", stack: "React · Node.js · SQLite", github: "https://github.com/Mourya05/eat-iq" },
  { year: "2024", title: "Custom POSIX Shell", stack: "C · POSIX · Process management", github: "https://github.com/Mourya05/custom-shell" },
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

/* ─── Mouse move for card spotlight ───────────────────────────────────────── */
function handleCardMouseMove(e: React.MouseEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
}

/* ─── Featured Project Card with Simulation ───────────────────────────────── */
function FeaturedProjectCard({ project }: { project: FeaturedProject }) {
  // Render the appropriate simulation component
  const renderSimulation = () => {
    switch (project.simulation) {
      case "stratakv":
        return <StrataKVTelemetry />;
      case "hobbyos":
        return <HobbyOSBootTerminal />;
      case "neuralmesh":
        return <NeuralMeshAnomaly />;
      case "gm":
        return <GMOscilloscope />;
      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] as const }}
      className="h-full"
    >
      <div
        onMouseMove={handleCardMouseMove}
        className="corner-card group relative flex flex-col h-full overflow-hidden transition-colors duration-200 hover:border-violet-500/40"
        style={{
          background: "rgba(11, 12, 20, 0.85)",
          border: "1px solid rgba(139, 92, 246, 0.16)",
          backdropFilter: "blur(12px)",
        }}
      >
        <HudBrackets />

        {/* Mouse-tracking radial gradient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
          style={{
            background:
              "radial-gradient(400px circle at var(--mouse-x, 50%) var(--mouse-y, 30%), rgba(139, 92, 246, 0.12), transparent 70%)",
          }}
        />

        {/* Header with index and GitHub link */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
          <div className="flex items-center gap-3">
            <span className="mono text-[10px] text-violet-400 tracking-[0.1em] uppercase font-semibold">
              {project.idx} · {project.simulation.toUpperCase()}
            </span>
          </div>
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="mono inline-flex items-center gap-1.5 text-[11px] text-[var(--muted)] hover:text-violet-400 transition-colors"
            aria-label={`GitHub — ${project.title}`}
          >
            <FaGithub size={13} />
            <span>GitHub</span>
          </a>
        </div>

        {/* Simulation Panel */}
        <div className="flex-1 p-4 min-h-[380px]">
          {renderSimulation()}
        </div>

        {/* Info Panel */}
        <div className="p-4 border-t border-[var(--border)] bg-[var(--surface)] shrink-0">
          <h3 className="text-lg font-bold text-white mb-1 group-hover:text-violet-300 transition-colors">
            {project.title}
          </h3>
          <p className="mono text-xs text-violet-400 tracking-[0.06em] mb-2 font-medium">
            {project.subtitle}
          </p>
          <p className="text-sm text-[var(--muted)] leading-relaxed mb-3">
            {project.description}
          </p>

          {/* Architecture */}
          <div className="mb-3">
            <p className="mono text-[9px] tracking-[0.12em] text-[var(--subtle)] uppercase mb-1.5">
              Architecture
            </p>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {project.architecture.map((a) => (
                <span key={a} className="mono text-[var(--muted)]">
                  · {a}
                </span>
              ))}
            </div>
          </div>

          {/* Stats if available */}
          {project.stats && (
            <div className="grid grid-cols-3 gap-3 p-3 bg-violet-500/5 border border-violet-500/20 mb-3">
              {project.stats.map((s) => (
                <div key={s.label} className="flex flex-col gap-0.5">
                  <div className="flex items-baseline gap-1">
                    <span className="mono text-lg font-bold text-violet-400 leading-none tabular-nums">
                      <TelemetryNumber value={s.value} decimals={s.decimals} duration={0.6} scramble />
                    </span>
                    <span className="mono text-[10px] text-[var(--muted)]">{s.unit}</span>
                  </div>
                  <span className="mono text-[9px] text-[var(--subtle)] tracking-[0.05em]">{s.label}</span>
                </div>
              ))}
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border)]">
            {project.tags.map((t) => (
              <span key={t} className={`tag ${project.tagVariant}`}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Compact Project Card (for bento grid - keeping for potential use) ─────── */
function BentoCard({ project }: { project: BentoProject }) {
  return (
    <div
      onMouseMove={handleCardMouseMove}
      className="corner-card group relative flex flex-col h-full overflow-hidden transition-colors duration-200 hover:border-violet-500/40"
      style={{
        background: "rgba(11, 12, 20, 0.85)",
        border: "1px solid rgba(139, 92, 246, 0.16)",
        backdropFilter: "blur(12px)",
      }}
    >
      <HudBrackets />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
        style={{
          background:
            "radial-gradient(350px circle at var(--mouse-x, 50%) var(--mouse-y, 30%), rgba(139, 92, 246, 0.12), transparent 75%)",
        }}
      />

      {project.image && (
        <div
          className="relative overflow-hidden shrink-0 border-b border-[var(--border)]"
          style={{
            aspectRatio: "16/9",
            background: "#050810",
          }}
        >
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover object-center filter saturate-[0.8] brightness-90 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ background: "linear-gradient(to top, rgba(13,16,22,0.95) 0%, transparent 60%)" }}
          />
          <span className="mono absolute z-10 top-2 left-2.5 text-[9px] tracking-[0.1em] text-violet-400 uppercase font-semibold">
            {project.idx}
          </span>
        </div>
      )}

      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-2 relative z-20">
        <div className="flex justify-between items-start gap-2">
          <h3 className="text-[15px] font-bold text-[var(--text)] leading-snug m-0 group-hover:text-white transition-colors">
            {project.title}
          </h3>
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="mono inline-flex items-center gap-1.5 text-[11px] text-[var(--muted)] hover:text-violet-400 transition-colors shrink-0"
            aria-label={`GitHub — ${project.title}`}
          >
            <FaGithub size={13} />
          </a>
        </div>
        <p className="text-[13px] text-[var(--muted)] leading-relaxed m-0 flex-1">
          {project.description}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-[var(--border)]">
          {project.tags.map((t) => (
            <span key={t} className={`tag ${project.tagVariant} transition-colors hover:border-violet-500/50`}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Main section ───────────────────────────────────────────────────────── */
export default function ProjectsSection() {
  return (
    <section id="projects" className="py-24 lg:py-32">
      <div className="section-wrap">

        {/* Section header */}
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-[1px] h-3.5 bg-violet-500" />
          <span className="eyebrow">Featured Engineering Work</span>
          <div className="flex-1 h-[1px] bg-[var(--border)] ml-2" />
        </div>

        <h2
          className="section-heading tracking-tight font-semibold text-white mb-14"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.08 }}
        >
          Projects
        </h2>

        {/* ── Featured Projects Grid: 2x2 on desktop, stacked on mobile ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.1 },
            },
          }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-14"
        >
          {featuredProjects.map((project) => (
            <motion.div
              key={project.idx}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
                },
              }}
              className="h-full min-h-[520px]"
            >
              <FeaturedProjectCard project={project} />
            </motion.div>
          ))}
        </motion.div>

        {/* ── More Projects: Compact Index Table with Interactive Hover ── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as const }}
        >
          <div className="flex items-center gap-2.5 mb-3.5">
            <span className="eyebrow text-[var(--muted)]">More Projects</span>
            <div className="flex-1 h-[1px] bg-[var(--border)] ml-2" />
          </div>

          <div className="corner-card overflow-hidden" style={{ borderColor: "rgba(139, 92, 246, 0.16)" }}>
            <HudBrackets />

            {/* Table header */}
            <div
              className="mono grid grid-cols-[56px_1fr_1fr_32px] gap-x-4 px-5 py-2 border-b border-[var(--border)] bg-[var(--surface)] text-[9px] tracking-[0.12em] uppercase text-[var(--subtle)]"
            >
              <span>Year</span>
              <span>Project</span>
              <span>Stack</span>
              <span className="text-center">Repo</span>
            </div>

            {/* Rows with animated left border accent, title shift, and icon rotate */}
            {compactProjects.map((cp) => (
              <div
                key={cp.title}
                className="group relative mono grid grid-cols-[56px_1fr_1fr_32px] gap-x-4 px-5 py-3 items-center border-b last:border-b-0 border-[var(--border)] transition-colors duration-150 hover:bg-violet-500/[0.03]"
              >
                {/* 2px violet left-border accent sliding down on hover */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-[2px] bg-violet-500 scale-y-0 group-hover:scale-y-100 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] origin-top pointer-events-none"
                />

                <span className="text-[11px] text-[var(--subtle)]">{cp.year}</span>

                {/* Project title shifts 4px right */}
                <span className="text-[13px] text-[var(--text)] font-medium transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:text-white">
                  {cp.title}
                </span>

                <span className="text-[11px] text-[var(--muted)]">{cp.stack}</span>

                {/* GitHub icon rotates slightly and brightens */}
                <a
                  href={cp.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--muted)] flex justify-center transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-12 group-hover:scale-110 group-hover:text-violet-400"
                  aria-label={`GitHub — ${cp.title}`}
                >
                  <FaGithub size={13} />
                </a>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  );
}