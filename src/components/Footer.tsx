"use client";

import { useState } from "react";
import { FaGithub, FaLinkedin, FaCode, FaKeyboard, FaArrowUp } from "react-icons/fa6";
import { motion } from "framer-motion";
import { openCommandPalette } from "@/components/Navigation";

export default function Footer() {
  const [cmdOpen, setCmdOpen] = useState(false);

  const handleTopClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="hud-footer" style={{ borderTop: "1px solid rgba(139, 92, 246, 0.16)" }}>
      <div
        className="mono"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          maxWidth: 1200,
          margin: "0 auto",
          padding: "12px 28px",
          gap: 24,
          fontSize: 10,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "var(--muted)",
        }}
      >
        {/* Left: Identity */}
        <div className="flex items-center gap-4">
          <span className="text-violet-500 font-bold">●</span>
          <span className="text-white font-semibold">MOURYA.BIRRU</span>
          <span className="text-[var(--muted)]">// SYS_ML</span>
          <span className="text-[var(--muted)]">·</span>
          <span className="text-cyan-400">HYD, IN</span>
        </div>

        {/* Center: Copyright */}
        <div className="flex-1 text-center">
          <span className="text-[var(--subtle)]">
            © {new Date().getFullYear()} Mourya Birru · Final-year CS · GCET, Hyderabad
          </span>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-3">
          {/* ⌘K Trigger */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => openCommandPalette()}
            className="footer-btn mono inline-flex items-center gap-1.5 px-3 py-1.5"
            aria-label="Open command palette"
            style={{
              background: "transparent",
              border: "1px solid var(--border)",
              color: "var(--muted)",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLButtonElement;
              el.style.borderColor = "var(--violet)";
              el.style.color = "var(--violet)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLButtonElement;
              el.style.borderColor = "var(--border)";
              el.style.color = "var(--muted)";
            }}
          >
            <FaKeyboard size={11} />
            <span>⌘K</span>
          </motion.button>

          {/* TOP ↑ Smooth Scroll */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleTopClick}
            className="footer-btn mono inline-flex items-center gap-1.5 px-3 py-1.5"
            aria-label="Scroll to top"
            style={{
              background: "linear-gradient(90deg, #8B5CF6, #F43F5E)",
              border: "none",
              color: "#050508",
              fontWeight: 700,
              cursor: "pointer",
              transition: "transform 0.15s ease, box-shadow 0.15s ease",
            }}
            onMouseEnter={(e) => {
              if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 24px rgba(139, 92, 246, 0.3)";
              }
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
            }}
          >
            <FaArrowUp size={11} />
            <span>TOP ↑</span>
          </motion.button>
        </div>
      </div>
    </footer>
  );
}

/* ─── openCommandPalette (imported from Navigation) ─────────────────────── */
// This function is exported from Navigation.tsx to trigger the command palette