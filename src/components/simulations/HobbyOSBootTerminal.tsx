"use client";

import { useEffect, useRef, useState, useCallback } from "react";

/**
 * Hobby OS Interactive Boot Terminal
 * - Sequential kernel init log printing
 * - Blinking block cursor
 * - Replay button
 * - Mock commands: meminfo, uname
 * - Pauses when off-screen
 * - Respects prefers-reduced-motion
 */
interface HobbyOSBootTerminalProps {
  className?: string;
}

const BOOT_LOGS = [
  { text: "[    0.000000] Linux version 3.2.0-hobby (builder@hobby-os) #1 SMP PREEMPT", delay: 0 },
  { text: "[    0.000000] Command line: root=/dev/ram0 console=ttyS0 earlyprintk=serial", delay: 50 },
  { text: "[    0.000000] BIOS-provided physical RAM map:", delay: 80 },
  { text: "[    0.000000]  BIOS-e820: [mem 0x0000000000000000-0x000000000009ffff] usable", delay: 100 },
  { text: "[    0.000000]  BIOS-e820: [mem 0x0000000000100000-0x000000000fffffff] usable", delay: 100 },
  { text: "[    0.000000] NX (Execute Disable) protection: active", delay: 120 },
  { text: "[    0.000000] SMBIOS 2.8 present.", delay: 120 },
  { text: "[    0.000000] DMI: QEMU Standard PC (Q35 + ICH9, 2009), BIOS 1.14.0-2 04/01/2014", delay: 150 },
  { text: "", delay: 100 },
  { text: "[    0.000001] [OK] GDT & TSS loaded", delay: 80, success: true },
  { text: "[    0.000002] [OK] IDT / 8259 PIC remapped", delay: 80, success: true },
  { text: "[    0.000003] [OK] 4KB Virtual Paging enabled (CR0.PG=1)", delay: 80, success: true },
  { text: "[    0.000004] [OK] Ring 3 Syscall ready (SYSENTER/SYSEXIT)", delay: 80, success: true },
  { text: "[    0.000005] [OK] Heap allocator initialized (first-fit, 16MB)", delay: 80, success: true },
  { text: "[    0.000006] [OK] PS/2 Keyboard controller initialized", delay: 80, success: true },
  { text: "[    0.000007] [OK] Serial port COM1 (0x3F8) ready", delay: 80, success: true },
  { text: "[    0.000008] [OK] VGA text mode 80x25 initialized", delay: 80, success: true },
  { text: "[    0.000009] [OK] Timer interrupt (IRQ0) @ 1000Hz", delay: 80, success: true },
  { text: "", delay: 100 },
  { text: "[    0.000010] VFS: Mounted root (ramfs) readonly on device 1:0.", delay: 100 },
  { text: "[    0.000011] devtmpfs: mounted", delay: 80 },
  { text: "[    0.000012] Freeing unused kernel memory: 128K freed", delay: 80 },
  { text: "", delay: 150 },
  { text: "Hobby OS v0.1.0 (x86_32) — Built for GCET Systems Lab", delay: 100, highlight: true },
  { text: "Type 'help' for available commands. Type 'meminfo' or 'uname -a' for system info.", delay: 80, dim: true },
];

const COMMANDS: Record<string, string[]> = {
  help: [
    "Available commands:",
    "  help       - Show this help",
    "  meminfo    - Display memory information",
    "  uname -a   - Display kernel version info",
    "  reboot     - Restart boot sequence",
    "  clear      - Clear screen",
  ],
  meminfo: [
    "MemTotal:        16384 kB",
    "MemFree:         12288 kB",
    "MemAvailable:    14336 kB",
    "Buffers:           512 kB",
    "Cached:           2048 kB",
    "SwapCached:          0 kB",
    "Active:           1024 kB",
    "Inactive:         1536 kB",
    "PageTables:        128 kB",
    "VmallocTotal:   122880 kB",
    "VmallocUsed:       256 kB",
    "VmallocChunk:   122624 kB",
  ],
  "uname -a": [
    "HobbyOS 3.2.0-hobby #1 SMP PREEMPT x86_32 GNU/Linux",
    "Build: Mar 15 2026 14:32:10",
    "Arch: i686 (32-bit protected mode)",
    "Features: Paging, Syscalls, Interrupts, Heap, VFS",
  ],
  clear: [],
};

export function HobbyOSBootTerminal({ className = "" }: HobbyOSBootTerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [lines, setLines] = useState<Array<{ text: string; success?: boolean; highlight?: boolean; dim?: boolean }>>([]);
  const [bootComplete, setBootComplete] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [cursorVisible, setCursorVisible] = useState(true);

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

  // Blinking cursor
  useEffect(() => {
    if (reducedMotion) {
      setCursorVisible(true);
      return;
    }
    const interval = setInterval(() => setCursorVisible((v) => !v), 530);
    return () => clearInterval(interval);
  }, [reducedMotion]);

  // Boot sequence animation
  const runBootSequence = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setLines([]);
    setBootComplete(false);

    let logIndex = 0;

    const processNextLog = () => {
      if (logIndex >= BOOT_LOGS.length) {
        setBootComplete(true);
        return;
      }

      const log = BOOT_LOGS[logIndex];

      timeoutRef.current = setTimeout(() => {
        setLines((prev) => [...prev, log]);
        logIndex++;
        processNextLog();
      }, reducedMotion ? 0 : log.delay);
    };

    processNextLog();
  }, [reducedMotion]);

  // Run boot on mount and when visible
  useEffect(() => {
    if (isVisible) {
      runBootSequence();
    }
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [isVisible, runBootSequence]);

  // Handle command execution
  const handleCommand = useCallback((cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    if (!trimmed) return;

    setCommandHistory((prev) => [...prev, cmd]);
    setHistoryIndex(-1);

    const output = COMMANDS[trimmed] || [
      `hobby-os: command not found: ${trimmed}`,
      "Type 'help' for available commands.",
    ];

    setLines((prev) => [
      ...prev,
      { text: `root@hobby-os:~# ${cmd}`, highlight: true },
      ...output.map((t) => ({ text: t })),
      { text: "" },
    ]);

    setInputValue("");
  }, []);

  // Handle input keydown
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCommand(inputValue);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0 && historyIndex < commandHistory.length - 1) {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setInputValue(commandHistory[commandHistory.length - 1 - nextIndex] ?? "");
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInputValue(commandHistory[commandHistory.length - 1 - nextIndex] ?? "");
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInputValue("");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      // Simple tab completion for known commands
      const matches = Object.keys(COMMANDS).filter((c) => c.startsWith(inputValue.toLowerCase()));
      if (matches.length === 1) {
        setInputValue(matches[0]);
      }
    }
  };

  // Scroll to bottom when lines change
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines]);

  // Focus input on click
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  return (
    <div
      ref={containerRef}
      className={`corner-card ${className}`}
      style={{
        background: "rgba(5, 5, 8, 0.95)",
        border: "1px solid rgba(139, 92, 246, 0.2)",
        backdropFilter: "blur(12px)",
        height: 380,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-2 p-2 border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            {["#FF5F56", "#FFBD2E", "#27C93F"].map((c, i) => (
              <span key={i} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
            ))}
          </div>
          <span className="mono text-[10px] text-[var(--muted)]">hobby-os_boot.log</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="mono text-[9px] text-violet-400">BOOT</span>
          <span className="status-dot-wrap">
            <span className={`status-dot status-dot--violet ${bootComplete ? "status-pulse" : ""}`} />
          </span>
        </div>
      </div>

      {/* Terminal Output */}
      <div
        ref={terminalRef}
        onClick={handleTerminalClick}
        className="flex-1 min-h-0 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed"
        style={{
          background: "#050508",
          fontFamily: "'JetBrains Mono', 'Geist Mono', monospace",
          color: "#E2E8F0",
          lineHeight: 1.5,
        }}
      >
        {lines.map((line, i) => (
          <div
            key={i}
            className="flex gap-2"
            style={{
              color: line.success
                ? "#22C55E"
                : line.highlight
                ? "#A78BFA"
                : line.dim
                ? "#64748B"
                : "#E2E8F0",
              opacity: line.dim ? 0.7 : 1,
            }}
          >
            <span className="whitespace-pre-wrap break-words">{line.text}</span>
          </div>
        ))}

        {/* Input line with blinking cursor */}
        {bootComplete && (
          <div className="flex gap-2">
            <span className="text-cyan-400 shrink-0">root@hobby-os:~#</span>
            <input
              ref={inputRef}
              type="text"
              value={inputValue ?? ""}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#E2E8F0",
                fontFamily: "inherit",
                fontSize: "inherit",
                lineHeight: "inherit",
              }}
              placeholder=""
              autoFocus
            />
            {cursorVisible && <span className="text-violet-400 animate-pulse">█</span>}
          </div>
        )}
      </div>

      {/* Control buttons */}
      <div className="flex items-center gap-2 p-2 border-t border-[var(--border)] bg-[var(--surface)]">
        <button
          onClick={runBootSequence}
          className="btn-ghost text-[10px] px-3 py-1.5"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          ⟳ Replay Boot
        </button>
        <button
          onClick={() => handleCommand("meminfo")}
          className="btn-ghost text-[10px] px-3 py-1.5"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          meminfo
        </button>
        <button
          onClick={() => handleCommand("uname -a")}
          className="btn-ghost text-[10px] px-3 py-1.5"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          uname -a
        </button>
        <button
          onClick={() => handleCommand("clear")}
          className="btn-ghost text-[10px] px-3 py-1.5"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          clear
        </button>
      </div>
    </div>
  );
}

export default HobbyOSBootTerminal;