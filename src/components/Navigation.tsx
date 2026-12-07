"use client";

import { useState, useEffect, useRef } from "react";
import { FaGithub, FaLinkedin, FaEnvelope, FaDownload, FaCode, FaTerminal, FaBug, FaInfo } from "react-icons/fa6";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";

/* ─── Types ──────────────────────────────────────────────────────────────── */
type CmdItem = {
  id: string;
  label: string;
  meta?: string;
  group: string;
  action: () => void;
  icon?: React.ReactNode;
  keywords?: string[]; // For fuzzy search
};

/* ─── Cmd+K Command Palette ─────────────────────────────────────────────── */
function CommandPalette({
  open,
  onClose,
  onJarvis,
}: {
  open: boolean;
  onClose: () => void;
  onJarvis: () => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  function scrollTo(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 68;
    window.scrollTo({ top, behavior: "smooth" });
    onClose();
  }

  // Terminal easter egg functions
  const runNeofetch = () => {
    const output = [
      "                    .:-=+*#%@%#*+=-:.                   ",
      "                .:=+*#%@@@@@@@@@@%#*+=-.               ",
      "             .-=*%@@@@@@@@@@@@@@@@@@%*=-.             ",
      "           .-*%@@@@@@@@@@@@@@@@@@@@@@@@%*-.           ",
      "         .+#@@@@@@@@@@@@@@@@@@@@@@@@@@@@@#+.         ",
      "        :#@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@#+         ",
      "       *@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@#        ",
      "      =@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@=       ",
      "     -@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@-       ",
      "     @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@       ",
      "    .@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@.       ",
      "    @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@       ",
      "   .@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@.      ",
      "   @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@      ",
      "   @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@      ",
      "   @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@      ",
      "   @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@      ",
      "   @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@      ",
      "    @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@       ",
      "    .@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@.       ",
      "     @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@       ",
      "     -@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@-       ",
      "      =@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@=       ",
      "       *@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@#        ",
      "        :#@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@#+         ",
      "         .+#@@@@@@@@@@@@@@@@@@@@@@@@@@@@@#+.         ",
      "           .-*%@@@@@@@@@@@@@@@@@@@@@@@@%*-.           ",
      "             .-=*%@@@@@@@@@@@@@@@@@@%*=-.             ",
      "                .:=+*#%@@@@@@@@@@%#*+=-.               ",
      "                    .:-=+*#%@%#*+=-:.                   ",
      "",
      "       mourya@gcet-hyderabad                          ",
      "       ---------------                                 ",
      "       OS: Hobby OS x86_32 (Custom Kernel)            ",
      "       Kernel: 3.2.0-hobby                            ",
      "       Uptime: 4 years, 8 months (since 2022)         ",
      "       Packages: 47 (C, C++, CUDA, NASM, Python, R)  ",
      "       Shell: hobby-sh / bash                         ",
      "       Resolution: 1920x1080 (VGA text mode)          ",
      "       DE: Terminal (TTY1)                            ",
      "       WM: Custom (tiling, keyboard-driven)           ",
      "       Theme: Obsidian-Violet-Crimson [HUD]           ",
      "       Icons: Lucide / Custom                         ",
      "       Terminal: ttyS0 / COM1                         ",
      "       CPU: Intel i7-12700H (14 cores)                ",
      "       GPU: NVIDIA RTX 3060 / GTX 1050 Ti (CUDA)     ",
      "       Memory: 16GB DDR5 / 4GB VRAM                   ",
      "       Disk: 1TB NVMe (encrypted)                     ",
      "",
      "       \"I like knowing how things work underneath.\" ",
    ];
    showTerminalOutput(output.join("\n"));
    onClose();
  };

  const runBootHobbyOS = () => {
    const output = [
      "[    0.000000] Hobby OS v0.1.0 — Booting...",
      "[    0.000001] [OK] GDT & TSS loaded",
      "[    0.000002] [OK] IDT / 8259 PIC remapped",
      "[    0.000003] [OK] 4KB Virtual Paging enabled (CR0.PG=1)",
      "[    0.000004] [OK] Ring 3 Syscall ready (SYSENTER/SYSEXIT)",
      "[    0.000005] [OK] Heap allocator initialized (first-fit, 16MB)",
      "[    0.000006] [OK] PS/2 Keyboard controller initialized",
      "[    0.000007] [OK] Serial port COM1 (0x3F8) ready",
      "[    0.000008] [OK] VGA text mode 80x25 initialized",
      "[    0.000009] [OK] Timer interrupt (IRQ0) @ 1000Hz",
      "",
      "Hobby OS v0.1.0 (x86_32) — Built for GCET Systems Lab",
      "Type 'help' for available commands.",
      "",
      "root@hobby-os:~# _",
    ];
    showTerminalOutput(output.join("\n"));
    // Also scroll to projects to see the interactive terminal
    setTimeout(() => scrollTo("projects"), 500);
    onClose();
  };

  const runDiagnostics = () => {
    const output = [
      "╔══════════════════════════════════════════════════════════╗",
      "║           J.A.R.V.I.S. DIAGNOSTICS REPORT               ║",
      "║              MOURYA BIRRU — RECRUITER SUMMARY            ║",
      "╠══════════════════════════════════════════════════════════╣",
      "║                                                          ║",
      "║  TARGET ROLE: AI/ML Engineer · Data Scientist · SDE     ║",
      "║  AVAILABILITY: Immediate (Final Year, GCET Hyderabad)   ║",
      "║                                                          ║",
      "║  ── KEY DIFFERENTIATORS ──────────────────────────────  ║",
      "║  • CUDA LLM Inference Engine (StrataKV)                 ║",
      "║    – Runs Llama 2 1.1B on GTX 1050 Ti (4GB VRAM)        ║",
      "║    – 34 tok/s decode, custom warp-level GEMV            ║",
      "║                                                          ║",
      "║  • Bare-Metal x86 OS Kernel (Hobby OS)                  ║",
      "║    – 32-bit protected mode, paging, syscalls, heap      ║",
      "║    – Written in C + NASM assembly                        ║",
      "║                                                          ║",
      "║  • GNN MEV Detection (NeuralMesh)                       ║",
      "║    – PyTorch Geometric GAT on live Ethereum mempool     ║",
      "║    – Real-time WebGL threat visualization               ║",
      "║                                                          ║",
      "║  • BLE Radiation Monitor (Nucleonix)                    ║",
      "║    – React Native + NUS + Arduino GM tube               ║",
      "║    – On-device SQLite, Node.js/Supabase backend         ║",
      "║                                                          ║",
      "║  ── COMPETITIVE SIGNALS ──────────────────────────────  ║",
      "║  • IEEEXtreme 18.0: Global Rank 542                     ║",
      "║  • LeetCode: 2,205 Rating (Guardian, Top 0.9%)          ║",
      "║  • Smart Interviews: Global #119, #1 Cohort             ║",
      "║  • GATE CSE 2026: AIR 9602                              ║",
      "║  • Agentathon 2025 Finalist                             ║",
      "║                                                          ║",
      "║  ── TECH STACK ───────────────────────────────────────  ║",
      "║  Systems: C, C++, CUDA, x86 ASM, Linux/POSIX, BLE       ║",
      "║  AI/ML: PyTorch, PyG, CUDA Kernels, LLM Inference       ║",
      "║  Infra: React/React Native, Node.js, FastAPI, Docker    ║",
      "║  Data: SQL, SQLite, Supabase, Redis, NumPy/Pandas       ║",
      "║                                                          ║",
      "║  ── CONTACT ──────────────────────────────────────────  ║",
      "║  Email: mourya.birru@gmail.com                          ║",
      "║  GitHub: github.com/mourya05                            ║",
      "║  LinkedIn: linkedin.com/in/mourya-birru                 ║",
      "║  LeetCode: leetcode.com/u/Mourya_birru/                 ║",
      "║                                                          ║",
      "║  STATUS: ALL SYSTEMS NOMINAL — READY FOR DEPLOYMENT     ║",
      "╚══════════════════════════════════════════════════════════╝",
    ];
    showTerminalOutput(output.join("\n"));
    onClose();
  };

  // Terminal output modal
  const showTerminalOutput = (content: string) => {
    // Create a terminal-style modal
    const modal = document.createElement("div");
    modal.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      z-index: 10000; width: min(900px, 95vw); max-height: 80vh;
      background: #050508; border: 1px solid rgba(139, 92, 246, 0.4);
      backdrop-filter: blur(12px); border-radius: 4px;
      box-shadow: 0 0 48px rgba(139, 92, 246, 0.2), 0 16px 48px rgba(0,0,0,0.5);
      font-family: 'JetBrains Mono', 'Geist Mono', monospace;
      font-size: 12px; line-height: 1.5; color: #E2E8F0;
      overflow: auto; animation: modal-in 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    `;
    modal.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid rgba(139,92,246,0.2);background:rgba(139,92,246,0.05);">
        <div style="display:flex;gap:8px;">
          <span style="width:10px;height:10px;border-radius:50%;background:#FF5F56;"></span>
          <span style="width:10px;height:10px;border-radius:50%;background:#FFBD2E;"></span>
          <span style="width:10px;height:10px;border-radius:50%;background:#27C93F;"></span>
        </div>
        <span class="mono" style="font-size:10px;color:#8B5CF6;">TERMINAL_OUTPUT</span>
        <button id="close-term" style="background:none;border:none;color:#94A3B8;font-size:16px;cursor:pointer;padding:4px 8px;">×</button>
      </div>
      <pre style="padding:20px;margin:0;white-space:pre-wrap;word-break:break-word;">${content}</pre>
    `;
    document.body.appendChild(modal);

    const close = () => {
      modal.style.animation = "modal-in 0.15s ease reverse";
      setTimeout(() => modal.remove(), 150);
    };
    modal.querySelector("#close-term")?.addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", esc); } });
  };

  const commands: CmdItem[] = [
    // Navigation
    { id: "nav-projects",   label: "Go to Projects",   group: "Navigate",  action: () => scrollTo("projects"),   keywords: ["projects", "work", "portfolio"] },
    { id: "nav-experience", label: "Go to Experience",  group: "Navigate",  action: () => scrollTo("experience"), keywords: ["experience", "internship", "work"] },
    { id: "nav-stack",      label: "Go to Stack",       group: "Navigate",  action: () => scrollTo("stack"),      keywords: ["stack", "skills", "tech", "spec"] },
    { id: "nav-contact",    label: "Go to Contact",     group: "Navigate",  action: () => scrollTo("contact"),    keywords: ["contact", "email", "hire"] },
    { id: "nav-telem",      label: "Go to Telemetry",   group: "Navigate",  action: () => scrollTo("telemetry"),  keywords: ["telemetry", "competitive", "stats"] },

    // Actions
    {
      id: "open-resume", label: "Open Resume", group: "Actions",
      icon: <FaDownload size={13} />,
      action: () => { window.open("/Mourya_Resume.pdf", "_blank"); onClose(); },
      keywords: ["resume", "cv", "pdf"]
    },
    {
      id: "copy-email", label: "Copy Email", meta: "mourya.birru@gmail.com", group: "Actions",
      icon: <FaEnvelope size={13} />,
      action: () => { navigator.clipboard.writeText("mourya.birru@gmail.com"); onClose(); },
      keywords: ["email", "copy", "mail"]
    },
    {
      id: "toggle-reduced-motion", label: "Toggle Reduced Motion", group: "Actions",
      icon: <FaBug size={13} />,
      action: () => {
        // This would need a context to toggle globally; for now just notify
        showTerminalOutput("[SYSTEM] Reduced motion toggle requires browser setting change.\nUse OS accessibility settings or browser dev tools.");
        onClose();
      },
      keywords: ["reduced", "motion", "accessibility", "a11y"]
    },

    // Links
    {
      id: "open-github", label: "Open GitHub", meta: "mourya05", group: "Links",
      icon: <FaGithub size={13} />,
      action: () => { window.open("https://github.com/mourya05", "_blank"); onClose(); },
      keywords: ["github", "code", "repos"]
    },
    {
      id: "open-linkedin", label: "Open LinkedIn", meta: "mourya-birru", group: "Links",
      icon: <FaLinkedin size={13} />,
      action: () => { window.open("https://linkedin.com/in/mourya-birru", "_blank"); onClose(); },
      keywords: ["linkedin", "profile", "network"]
    },
    {
      id: "open-leetcode", label: "Open LeetCode", meta: "Mourya_birru", group: "Links",
      icon: <FaCode size={13} />,
      action: () => { window.open("https://leetcode.com/u/Mourya_birru/", "_blank"); onClose(); },
      keywords: ["leetcode", "coding", "algorithm"]
    },

    // Terminal Easter Eggs
    {
      id: "neofetch", label: "neofetch", group: "Terminal",
      icon: <FaInfo size={13} />,
      action: runNeofetch,
      keywords: ["neofetch", "system", "info", "specs"]
    },
    {
      id: "boot-hobby-os", label: "boot hobby-os", group: "Terminal",
      icon: <FaTerminal size={13} />,
      action: runBootHobbyOS,
      keywords: ["boot", "hobby", "os", "kernel", "x86"]
    },
    {
      id: "diagnostics", label: "diagnostics", group: "Terminal",
      icon: <FaBug size={13} />,
      action: runDiagnostics,
      keywords: ["diagnostics", "recruiter", "summary", "jarvis"]
    },
  ];

  const q = query.trim().toLowerCase();

  // Easter egg detection (jarvis/stark)
  useEffect(() => {
    if (q === "jarvis" || q === "stark") {
      onJarvis();
      onClose();
    }
  }, [q, onJarvis, onClose]);

  // Filter commands with fuzzy matching
  const filtered = q
    ? commands.filter((c) =>
        c.label.toLowerCase().includes(q) ||
        (c.meta && c.meta.toLowerCase().includes(q)) ||
        (c.keywords && c.keywords.some((k) => k.includes(q)))
      )
    : commands;

  useEffect(() => { setSelected(0); }, [query]);

  useEffect(() => {
    if (open) { setQuery(""); setSelected(0); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown") { e.preventDefault(); setSelected((s) => Math.min(s + 1, filtered.length - 1)); }
      if (e.key === "ArrowUp")   { e.preventDefault(); setSelected((s) => Math.max(s - 1, 0)); }
      if (e.key === "Enter")     { e.preventDefault(); filtered[selected]?.action(); }
      if (e.key === "Escape")    { onClose(); }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, filtered, selected, onClose]);

  const groups = ["Navigate", "Actions", "Links", "Terminal"];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] as const }}
            className="cmd-backdrop"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6, x: "-50%" }}
            animate={{ opacity: 1, scale: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, scale: 0.96, y: -6, x: "-50%" }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] as const }}
            className="cmd-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            style={{ maxHeight: "80vh" }}
          >
            {/* Search input */}
            <div className="cmd-input-wrapper" style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "14px 16px",
              borderBottom: "1px solid var(--border)",
            }}>
              <span className="mono" style={{ color: "var(--violet)", fontSize: 13 }}>⌘</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search…"
                className="cmd-input"
                aria-label="Search commands"
                style={{
                  flex: 1,
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 4,
                  color: "var(--text)",
                  fontSize: 14,
                  fontFamily: "var(--font-body)",
                  padding: "8px 12px",
                  outline: "none",
                }}
              />
              <span className="mono" style={{
                fontSize: 10,
                color: "var(--subtle)",
                padding: "2px 6px",
                border: "1px solid var(--border)",
                borderRadius: 3,
                letterSpacing: "0.06em",
              }}>
                ESC
              </span>
            </div>

            {/* Results */}
            <div style={{ maxHeight: "500px", overflowY: "auto", padding: "8px 0" }}>
              {filtered.length === 0 ? (
                <p className="mono" style={{ padding: "16px 20px", color: "var(--subtle)", fontSize: 12 }}>
                  No results for &quot;{query}&quot;
                </p>
              ) : (
                groups.map((group) => {
                  const items = filtered.filter((c) => c.group === group);
                  if (!items.length) return null;
                  return (
                    <div key={group}>
                      <p className="cmd-group-label">{group}</p>
                      {items.map((item) => {
                        const isSelected = filtered.indexOf(item) === selected;
                        return (
                          <button
                            key={item.id}
                            onClick={item.action}
                            onMouseEnter={() => setSelected(filtered.indexOf(item))}
                            className="cmd-item"
                            style={{
                              background: isSelected ? "var(--violet-dim)" : "transparent",
                              borderLeftColor: isSelected ? "var(--violet)" : "transparent",
                            }}
                          >
                            {item.icon && (
                              <span className="cmd-item-icon" style={{ color: isSelected ? "var(--violet)" : "var(--muted)" }}>
                                {item.icon}
                              </span>
                            )}
                            {!item.icon && (
                              <span
                                className="cmd-item-icon"
                                style={{
                                  width: 13,
                                  height: 13,
                                  flexShrink: 0,
                                  borderBottom: "1.5px solid currentColor",
                                  borderRight: "1.5px solid currentColor",
                                  display: "inline-block",
                                  transform: "rotate(-45deg) scale(0.65)",
                                  color: isSelected ? "var(--violet)" : "var(--muted)",
                                }}
                              />
                            )}
                            <span className="cmd-item-label">{item.label}</span>
                            {item.meta && (
                              <span className="cmd-item-meta">{item.meta}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="cmd-footer">
              <span>↑↓ navigate</span>
              <span>↵ select</span>
              <span>esc close</span>
              <span style={{ marginLeft: "auto", color: "var(--violet)", opacity: 0.7 }}>⌘K</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ─── Nav items ──────────────────────────────────────────────────────────── */
const navItems = [
  { name: "Work",       href: "#projects",   id: "projects"   },
  { name: "Experience", href: "#experience", id: "experience" },
  { name: "Stack",      href: "#stack",      id: "stack"      },
  { name: "Contact",    href: "#contact",    id: "contact"    },
];

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 68;
  window.scrollTo({ top, behavior: "smooth" });
}

/* ─── Exported function to open Command Palette from external components ─── */
export function openCommandPalette() {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true }));
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const obs: IntersectionObserver[] = [];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const o = new IntersectionObserver(
        ([e]) => { if (e.isIntersecting) setActive(id); },
        { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
      );
      o.observe(el);
      obs.push(o);
    });
    return () => obs.forEach(o => o.disconnect());
  }, [ids]);
  return active;
}

export function Navigation() {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [jarvisActive, setJarvisActive] = useState(false);
  const ids = navItems.map(i => i.id);
  const active = useActiveSection(ids);

  // Scroll progress hairline
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 400,
    damping: 40,
    restDelta: 0.001,
  });

  // Keyboard shortcut
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen(o => !o);
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Auto-dismiss JARVIS after 6 seconds
  useEffect(() => {
    if (!jarvisActive) return;
    const t = setTimeout(() => setJarvisActive(false), 6000);
    return () => clearTimeout(t);
  }, [jarvisActive]);

  // Close mobile on resize
  useEffect(() => {
    const h = () => { if (window.innerWidth >= 768) setMobileOpen(false); };
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);

  function handleJarvis() {
    setJarvisActive(true);
  }

  return (
    <>
      {/* ── Sticky header (fixed at top of viewport) ── */}
      <header
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          background: "rgba(7, 8, 10, 0.94)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--border)",
          height: 56,
        }}
      >
        <div
          className="flex items-center justify-between"
          style={{ maxWidth: 1200, margin: "0 auto", padding: "0 28px", height: "100%" }}
        >
          {/* Logo — monospace identifier */}
          <a
            href="#home"
            onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="mono group flex items-center gap-1.5 transition-colors"
            style={{
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.08em",
              color: "var(--text)",
              textDecoration: "none",
              userSelect: "none",
            }}
            aria-label="Back to top"
          >
            <span className="text-violet-500 opacity-80 group-hover:opacity-100 transition-opacity">●</span>
            <span>MOURYA.BIRRU</span>
            <span style={{ color: "var(--muted)" }}>// SYS_ML</span>
          </a>

          {/* Desktop nav */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
            {navItems.map(item => {
              const isActive = active === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={e => { e.preventDefault(); scrollToSection(item.id); }}
                  className="mono relative py-1"
                  style={{
                    fontSize: 11,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                    color: isActive ? "var(--text)" : "var(--muted)",
                    transition: "color 0.15s ease",
                  }}
                  aria-current={isActive ? "page" : undefined}
                  onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLAnchorElement).style.color = "var(--text)"; }}
                  onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLAnchorElement).style.color = "var(--muted)"; }}
                >
                  {item.name}
                  {/* Framer Motion layoutId active indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#8B5CF6]"
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] as const }}
                    />
                  )}
                </a>
              );
            })}

            {/* ⌘K button */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => setCmdOpen(true)}
              className="mono"
              style={{
                fontSize: 11,
                letterSpacing: "0.08em",
                color: "var(--muted)",
                background: "transparent",
                border: "1px solid var(--border)",
                padding: "4px 10px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 5,
                transition: "border-color 0.14s, color 0.14s",
              }}
              aria-label="Open command palette"
              onMouseEnter={e => { const el = e.currentTarget as HTMLButtonElement; el.style.borderColor = "var(--violet)"; el.style.color = "var(--violet)"; }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLButtonElement; el.style.borderColor = "var(--border)"; el.style.color = "var(--muted)"; }}
            >
              <span>⌘K</span>
            </motion.button>
          </nav>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(o => !o)}
            className="md:hidden flex flex-col gap-1.5 p-2"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            <span className="block w-5 h-px transition-all duration-200"
              style={{ background: "var(--text)", transform: mobileOpen ? "rotate(45deg) translateY(5px)" : "" }} />
            <span className="block w-5 h-px transition-all duration-200"
              style={{ background: "var(--text)", opacity: mobileOpen ? 0 : 1 }} />
            <span className="block w-5 h-px transition-all duration-200"
              style={{ background: "var(--text)", transform: mobileOpen ? "rotate(-45deg) translateY(-5px)" : "" }} />
          </button>
        </div>

        {/* ── Scroll progress hairline (pinned to bottom edge of sticky navbar) ── */}
        <motion.div
          className="absolute -bottom-[1px] left-0 right-0 h-[1.5px] bg-[#8B5CF6] pointer-events-none origin-left z-30 shadow-[0_0_8px_rgba(139,92,246,0.5)]"
          style={{ scaleX }}
        />
      </header>

      {/* Mobile full-screen menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] as const }}
            className="fixed inset-0 z-40 md:hidden flex flex-col items-center justify-center gap-9"
            style={{ background: "rgba(7, 8, 10, 0.98)", backdropFilter: "blur(12px)" }}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            {navItems.map(item => (
              <a
                key={item.id}
                href={item.href}
                onClick={e => {
                  e.preventDefault();
                  setMobileOpen(false);
                  setTimeout(() => scrollToSection(item.id), 60);
                }}
                className="mono"
                style={{
                  fontSize: 20,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: active === item.id ? "var(--amber)" : "var(--muted)",
                  textDecoration: "none",
                }}
              >
                {item.name}
              </a>
            ))}
            <button
              onClick={() => { setMobileOpen(false); setCmdOpen(true); }}
              className="mono"
              style={{
                fontSize: 13,
                color: "var(--muted)",
                background: "transparent",
                border: "1px solid var(--border)",
                padding: "8px 20px",
                cursor: "pointer",
                letterSpacing: "0.08em",
                marginTop: 12,
              }}
            >
              ⌘K — Command Palette
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Command Palette */}
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onJarvis={handleJarvis}
      />

      {/* JARVIS Blueprint Overlay */}
      <AnimatePresence>
        {jarvisActive && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="blueprint-overlay"
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: 12, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: 12, x: "-50%" }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] as const }}
              className="jarvis-toast"
              role="status"
              aria-live="polite"
            >
              J.A.R.V.I.S. // DIAGNOSTICS ONLINE — ALL SYSTEMS NOMINAL
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navigation;
