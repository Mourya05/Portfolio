"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  FaGithub,
  FaLinkedin,
  FaDownload,
  FaCopy,
  FaCheck,
  FaEnvelope,
  FaPaperPlane,
  FaCode,
  FaArrowUp,
  FaTerminal,
  FaKey,
} from "react-icons/fa6";
import { motion, AnimatePresence } from "framer-motion";

const EMAIL = "mourya.birru@gmail.com";

const inputBase = "w-full px-4 py-3 text-white transition-all focus:outline-none mono";

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [hydTime, setHydTime] = useState("");
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouch();

  // Live Hyderabad time (IST = UTC+5:30)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const istOffset = 5.5 * 60 * 60 * 1000; // IST = UTC+5:30
      const hydTime = new Date(now.getTime() + istOffset);
      const hours = hydTime.getUTCHours().toString().padStart(2, "0");
      const minutes = hydTime.getUTCMinutes().toString().padStart(2, "0");
      const seconds = hydTime.getUTCSeconds().toString().padStart(2, "0");
      setHydTime(`${hours}:${minutes}:${seconds}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  function copyEmail() {
    navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");
    try {
      const res = await fetch("https://formsubmit.co/ajax/" + EMAIL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject || "New Portfolio Inquiry",
          message: formData.message,
          _subject: `Portfolio Contact from ${formData.name}: ${formData.subject || "New Message"}`,
          _template: "table",
        }),
      });
      if (res.ok) {
        setStatus("success");
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Submission failed — please email directly.");
      }
    } catch (err: unknown) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong. Please email directly.");
    }
  }

  function fieldStyle(id: string): React.CSSProperties {
    return {
      background: "#050508",
      border: `1px solid ${focusedField === id ? "rgba(139, 92, 246, 0.5)" : "rgba(139, 92, 246, 0.2)"}`,
      fontSize: 13,
      color: "var(--text)",
      fontFamily: "var(--font-mono)",
      transition: "border-color 0.15s ease, box-shadow 0.15s ease",
    };
  }

  // External comms grid data
  const commsLinks = [
    { id: "resume", href: "/Mourya_Resume.pdf", download: "Mourya_Birru_Resume.pdf", icon: <FaDownload size={12} />, label: "Resume", tag: "DOC_PDF" },
    { id: "github", href: "https://github.com/mourya05", icon: <FaGithub size={12} />, label: "GitHub", tag: "CODE_REPO" },
    { id: "linkedin", href: "https://linkedin.com/in/mourya-birru", icon: <FaLinkedin size={12} />, label: "LinkedIn", tag: "NETWORK" },
    { id: "leetcode", href: "https://leetcode.com/u/Mourya_birru/", icon: <FaCode size={12} />, label: "LeetCode", tag: "ALGO_RANK" },
  ];

  return (
    <section id="contact" className="py-24 lg:py-32">
      <div className="section-wrap">

        {/* Section Header */}
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-[1px] h-3.5 bg-violet-500" />
          <span className="eyebrow">SEC_05 // ESTABLISH UPLINK</span>
          <div className="flex-1 h-[1px] bg-[var(--border)] ml-2" />
        </div>

        <h2
          className="section-heading tracking-tight font-semibold text-white mb-14"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.08 }}
        >
          Contact
        </h2>

        {/* Asymmetric Split: Left 5 cols, Right 7 cols */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* ── LEFT COLUMN: UPLINK // DIRECT (5 cols) ── */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as const }}
            className="lg:col-span-5"
          >
            <UplinkPanel hydTime={hydTime} />
          </motion.div>

          {/* ── RIGHT COLUMN: TRANSMIT // DIRECT_INBOX (7 cols) ── */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] as const }}
            className="lg:col-span-7"
          >
            <TransmitConsole
              formData={formData}
              setFormData={setFormData}
              status={status}
              setStatus={setStatus}
              errorMessage={errorMessage}
              setErrorMessage={setErrorMessage}
              focusedField={focusedField}
              setFocusedField={setFocusedField}
              handleSubmit={handleSubmit}
            />
          </motion.div>

        </div>

      </div>
    </section>
  );
}

/* ─── Uplink Panel (Left Column) ────────────────────────────────────────── */
function UplinkPanel({ hydTime }: { hydTime: string }) {
  const [copied, setCopied] = useState(false);

  function copyEmail() {
    navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleCardMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
  }

  return (
    <div
      onMouseMove={handleCardMouseMove}
      className="uplink-panel corner-card group relative flex flex-col h-full overflow-hidden"
      style={{
        background: "rgba(11, 12, 20, 0.92)",
        border: "1px solid rgba(139, 92, 246, 0.16)",
        backdropFilter: "blur(12px)",
      }}
    >
      <HudBrackets />

      {/* Soft mouse-tracking radial spotlight behind content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
        style={{
          background:
            "radial-gradient(350px circle at var(--x, 50%) var(--y, 30%), rgba(139, 92, 246, 0.12), transparent 70%)",
        }}
      />

      {/* Header with Status Beacon & Live Clock */}
      <div className="relative z-10 p-4 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="status-dot-wrap">
              <span className="status-dot status-dot--violet status-pulse" style={{ animation: "pulse-status 1.5s ease-in-out infinite" }} />
            </span>
            <span className="mono text-[10px] text-violet-400 tracking-[0.1em] uppercase">
              STATUS: OPEN_TO_ROLES
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="mono text-[10px] text-cyan-400">HYD, IN · IST</span>
            <span className="mono text-[13px] font-mono tabular-nums text-violet-400 font-bold">
              {hydTime}
            </span>
          </div>
        </div>
        <p className="text-[14px] text-[var(--muted)] leading-relaxed max-w-[380px]">
          Open to AI/ML, Data Science and SDE roles. If you&apos;re working on something interesting, or want to collaborate, drop a line below or reach out directly.
        </p>
      </div>

      {/* One-Click Email Terminal Box */}
      <div className="relative z-10 p-4 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
        <div className="inline-flex flex-wrap items-center gap-3 w-full sm:w-auto p-3 sm:px-4 sm:py-3 bg-[#050508] border border-[var(--border)] rounded-none">
          <FaEnvelope size={13} className="text-violet-500 shrink-0" />
          <a
            href={`mailto:${EMAIL}`}
            className="mono text-[13px] text-white tracking-[0.03em] hover:text-violet-400 transition-colors flex-1 min-w-0 truncate"
          >
            {EMAIL}
          </a>

          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => { navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
            className={`mono text-[11px] px-3 py-1.5 tracking-[0.08em] relative overflow-hidden flex items-center gap-1.5 transition-all duration-150 ${
              copied ? "text-cyan-400 bg-cyan-400/10 border-cyan-400/30" : "text-[var(--muted)] bg-transparent border-[var(--border)]"
            }`}
            aria-label="Copy email address"
            style={{ border: "1px solid", minHeight: 36 }}
          >
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.span
                  key="copied"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] as const }}
                  className="flex items-center gap-1.5 font-semibold"
                >
                  <FaCheck size={10} className="text-cyan-400" />
                  <span>COPIED ✓</span>
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] as const }}
                  className="flex items-center gap-1.5"
                >
                  <FaCopy size={10} />
                  <span>COPY</span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* External Comms Grid (2×2) */}
      <div className="relative z-10 p-4">
        <span className="mono text-[9px] text-violet-400 tracking-[0.1em] uppercase mb-3 block">
          EXTERNAL COMMS
        </span>
        <div className="grid grid-cols-2 gap-3">
          {commsLinks.map((link) => (
            <motion.a
              key={link.id}
              whileTap={{ scale: 0.96 }}
              whileHover={{ x: 2, y: -2 }}
              href={link.href}
              download={"download" in link ? link.download : undefined}
              target={"download" in link ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="comms-tile corner-card relative overflow-hidden group flex items-center gap-3 p-3"
              style={{
                background: "rgba(11, 12, 20, 0.85)",
                border: "1px solid rgba(139, 92, 246, 0.12)",
                backdropFilter: "blur(12px)",
              }}
            >
              <HudBrackets />
              <span className="mono text-[8px] text-cyan-400 shrink-0">{link.tag}</span>
              <div className="flex-1 min-w-0">
                <span className="text-[13px] font-medium text-white group-hover:text-violet-300 transition-colors truncate block">
                  {link.icon} {link.label}
                </span>
              </div>
              <span className="mono text-[10px] text-violet-400/80 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-200 shrink-0">↗</span>
            </motion.a>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Transmit Console (Right Column) ────────────────────────────────────── */
function TransmitConsole({
  formData,
  setFormData,
  status,
  setStatus,
  errorMessage,
  setErrorMessage,
  focusedField,
  setFocusedField,
  handleSubmit,
}: {
  formData: { name: string; email: string; subject: string; message: string };
  setFormData: React.Dispatch<React.SetStateAction<{ name: string; email: string; subject: string; message: string }>>;
  status: "idle" | "submitting" | "success" | "error";
  setStatus: React.Dispatch<React.SetStateAction<"idle" | "submitting" | "success" | "error">>;
  errorMessage: string;
  setErrorMessage: React.Dispatch<React.SetStateAction<string>>;
  focusedField: string | null;
  setFocusedField: React.Dispatch<React.SetStateAction<string | null>>;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
}) {
  const reducedMotion = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isTouch = useIsTouch();

  // Magnetic button effect
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || isTouch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    e.currentTarget.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
  }, [reducedMotion, isTouch]);

  const handleMouseLeave = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = "translate(0, 0)";
  }, []);

  function fieldStyle(id: string): React.CSSProperties {
    return {
      background: "#050508",
      border: `1px solid ${focusedField === id ? "rgba(139, 92, 246, 0.5)" : "rgba(139, 92, 246, 0.2)"}`,
      fontSize: 13,
      color: "var(--text)",
      fontFamily: "var(--font-mono)",
      transition: "border-color 0.15s ease, box-shadow 0.15s ease",
    };
  }

  return (
    <div
      className="transmit-console corner-card relative overflow-hidden group hover:border-violet-500/40 transition-colors"
      style={{
        background: "rgba(11, 12, 20, 0.92)",
        border: "1px solid rgba(139, 92, 246, 0.16)",
        backdropFilter: "blur(12px)",
      }}
    >
      <HudBrackets />

      {/* Channel Header */}
      <div className="p-4 border-b border-[var(--border)] bg-[var(--surface)] shrink-0 flex items-center justify-between">
        <span className="mono text-[9px] text-violet-400 tracking-[0.1em] uppercase">
          CHANNEL: ENCRYPTED · DIRECT TO INBOX
        </span>
        <span className="mono text-[10px] text-cyan-400">SECURE</span>
      </div>

      {/* Form Content */}
      <div className="p-5 sm:p-6">
        {status === "success" ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="p-5 border border-cyan-400/30 bg-cyan-400/5 flex flex-col gap-3"
          >
            <div className="flex items-center gap-2 font-bold text-white">
              <FaCheck className="text-cyan-400" />
              <span>[OK] TRANSMISSION RECEIVED</span>
            </div>
            <p className="text-[13px] text-[var(--muted)] leading-relaxed">
              Details forwarded to inbox. Expect a reply within 24–48 hours.
            </p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="btn-ghost self-start text-[11px] px-3.5 py-1.5"
            >
              TRANSMIT ANOTHER
            </button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Row 1: Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TerminalInput
                id="name"
                label="01 // IDENTIFIER"
                placeholder="Mourya"
                value={formData.name}
                onChange={(v) => setFormData({ ...formData, name: v })}
                focusedField={focusedField}
                setFocusedField={setFocusedField}
                required
              />
              <TerminalInput
                id="email"
                label="02 // RETURN_ADDRESS"
                type="email"
                placeholder="you@domain.com"
                value={formData.email}
                onChange={(v) => setFormData({ ...formData, email: v })}
                focusedField={focusedField}
                setFocusedField={setFocusedField}
                required
              />
            </div>

            {/* Row 2: Subject */}
            <TerminalInput
              id="subject"
              label="03 // SUBJECT"
              placeholder="Opportunity / Collaboration / Query"
              value={formData.subject}
              onChange={(v) => setFormData({ ...formData, subject: v })}
              focusedField={focusedField}
              setFocusedField={setFocusedField}
            />

            {/* Row 3: Message */}
            <TerminalTextarea
              id="message"
              label="04 // PAYLOAD"
              placeholder="Hi Mourya, I'd like to talk about..."
              value={formData.message}
              onChange={(v) => setFormData({ ...formData, message: v })}
              focusedField={focusedField}
              setFocusedField={setFocusedField}
              required
            />

            {/* Error State */}
            {status === "error" && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2"
              >
                <FaTerminal size={12} className="text-red-400 shrink-0" />
                <span>{errorMessage} </span>
                <a
                  href={`mailto:${EMAIL}?subject=${encodeURIComponent(formData.subject || "Portfolio Contact")}&body=${encodeURIComponent(formData.message)}`}
                  className="underline text-white ml-1 font-medium"
                >
                  FALLBACK: EMAIL CLIENT
                </a>
              </motion.div>
            )}

            {/* Submit CTA */}
            <div className="flex items-center justify-end pt-2">
              <motion.button
                ref={buttonRef}
                whileTap={{ scale: 0.97 }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                type="submit"
                disabled={status === "submitting"}
                className="transmit-btn btn-magnetic relative overflow-hidden"
                style={{
                  background: "linear-gradient(90deg, #8B5CF6, #F43F5E)",
                  border: "none",
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  padding: "12px 28px",
                  cursor: "pointer",
                  transition: "transform 0.15s ease, box-shadow 0.15s ease",
                }}
              >
                <FaPaperPlane size={11} className="mr-2" />
                <span>{status === "submitting" ? "TRANSMITTING…" : "TRANSMIT MESSAGE"}</span>
              </motion.button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ─── Terminal Input Component ───────────────────────────────────────────── */
function TerminalInput({
  id,
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  focusedField,
  setFocusedField,
  required = false,
}: {
  id: string;
  label: string;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  focusedField: string | null;
  setFocusedField: React.Dispatch<React.SetStateAction<string | null>>;
  required?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const [hasFocus, setHasFocus] = useState(false);

  const handleFocus = () => {
    setHasFocus(true);
    setFocusedField(id);
  };
  const handleBlur = () => {
    setHasFocus(false);
    setFocusedField(null);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`cf-${id}`} className="mono text-[9px] tracking-[0.12em] uppercase text-[var(--muted)]">
        {label}
      </label>
      <input
        id={`cf-${id}`}
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputBase}
        style={{
          background: "#050508",
          border: `1px solid ${focusedField === id ? "rgba(139, 92, 246, 0.5)" : "rgba(139, 92, 246, 0.2)"}`,
          fontSize: 13,
          color: "var(--text)",
          fontFamily: "var(--font-mono)",
          transition: "border-color 0.15s ease, box-shadow 0.15s ease",
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
        aria-required={required}
      />
    </div>
  );
}

/* ─── Terminal Textarea Component ────────────────────────────────────────── */
function TerminalTextarea({
  id,
  label,
  placeholder,
  value,
  onChange,
  focusedField,
  setFocusedField,
  required = false,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  focusedField: string | null;
  setFocusedField: React.Dispatch<React.SetStateAction<string | null>>;
  required?: boolean;
}) {
  const [hasFocus, setHasFocus] = useState(false);

  const handleFocus = () => {
    setHasFocus(true);
    setFocusedField(id);
  };
  const handleBlur = () => {
    setHasFocus(false);
    setFocusedField(null);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`cf-${id}`} className="mono text-[9px] tracking-[0.12em] uppercase text-[var(--muted)]">
        {label}
      </label>
      <textarea
        id={`cf-${id}`}
        rows={5}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputBase} resize-y min-h-[110px]`}
        style={{
          background: "#050508",
          border: `1px solid ${focusedField === id ? "rgba(139, 92, 246, 0.5)" : "rgba(139, 92, 246, 0.2)"}`,
          fontSize: 13,
          color: "var(--text)",
          fontFamily: "var(--font-mono)",
          transition: "border-color 0.15s ease, box-shadow 0.15s ease",
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
        aria-required={required}
      />
    </div>
  );
}

/* ─── Comms Links Data ───────────────────────────────────────────────────── */
const commsLinks = [
  { id: "resume", href: "/Mourya_Resume.pdf", download: "Mourya_Birru_Resume.pdf", icon: <FaDownload size={12} />, label: "Resume", tag: "DOC_PDF" },
  { id: "github", href: "https://github.com/mourya05", icon: <FaGithub size={12} />, label: "GitHub", tag: "CODE_REPO" },
  { id: "linkedin", href: "https://linkedin.com/in/mourya-birru", icon: <FaLinkedin size={12} />, label: "LinkedIn", tag: "NETWORK" },
  { id: "leetcode", href: "https://leetcode.com/u/Mourya_birru/", icon: <FaCode size={12} />, label: "LeetCode", tag: "ALGO_RANK" },
];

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

/* ─── HUD Brackets Component ─────────────────────────────────────────────── */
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