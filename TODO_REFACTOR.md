# Portfolio Refactor: Cybernetic HUD (J.A.R.V.I.S. Telemetry)

## Phase 1: Design System & Core Infrastructure
- [x] Update globals.css with new Obsidian-Violet-Crimson color palette
- [x] Update fonts: Space Grotesk + JetBrains Mono (or Geist Mono)
- [x] Create reactive canvas background (NeuralGrid/StarField component)
- [x] Create Viewport Telemetry Bar (fixed HUD strip with scroll progress, section code, cursor coords, SYS_ONLINE)
- [x] Add corner bracket HUD chrome (8px L-shaped SVG/CSS borders)

## Phase 2: Critical Bug & Copy Fixes
- [x] Fix TelemetryNumber: render actual final values in initial DOM (not zero)
- [x] Fix typo: "Agentation 2025 Finalist" → "Agentathon 2025 Finalist" in StackSection

## Phase 3: Living Micro-Simulations (Featured Projects)
- [x] StrataKV: Live inference telemetry widget (streaming tokens, VRAM bar, warp sparkline, tok/s)
- [x] Hobby OS: Interactive boot-sequence terminal with replay & mock commands
- [x] NeuralMesh: Force-node graph with MEV anomaly detection (crimson pulses)
- [x] Tab-Based GM: Real-time oscilloscope (CPM, µSv/h) with BLE sync badge

## Phase 4: Interactive System Mechanics
- [x] Upgrade ⌘K Command Palette: keyboard nav, section nav, actions, easter eggs (neofetch, boot hobby-os, diagnostics)
- [x] Character-scramble reveal on section headings (200ms)
- [x] Mouse-tracking glowing border spotlights on all cards
- [x] Magnetic pull on primary CTAs

## Phase 5: Performance & Polish
- [x] IntersectionObserver to pause off-screen canvas loops
- [x] GPU-composited animations only (transform, opacity, clip-path)
- [x] Respect prefers-reduced-motion
- [x] Mobile responsiveness (simplify HUD, disable cursor spotlights on touch)
- [x] Frame rate audit

---

## Color Palette (New)
- Base background: `#050508` (deep obsidian)
- Elevated cards: `#0B0C14` with `backdrop-filter: blur(12px)`, `1px solid rgba(139, 92, 246, 0.16)`
- Primary accent (Electric Violet): `#8B5CF6` / `#A78BFA`
- Alert accent (Crimson): `#F43F5E` / `#EF4444`
- Secondary data (Cyan): `#22D3EE`
- Text primary: `#F3F4F6`
- Text secondary: `#94A3B8`
- Fonts: JetBrains Mono / Geist Mono (telemetry), Inter / Space Grotesk (headings/body)