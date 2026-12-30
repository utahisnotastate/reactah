// Flagship 5-Mode OKLCH Stylesheet for Reactah + Utah Design Docs, Tutorial & Template Marketplace
// Synthesized from Gemini API world-ui-designer pass + utahcreates.com obsidian/gold/cyan DNA.

export const DOCS_CSS = `
:root {
  --font-sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --ease-linear: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-spring: cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

/* Mode 1 (DEFAULT): Daylight Alabaster Light Mode — Crisp High-Contrast Editorial Glass */
[data-mode="daylight"], :root {
  --bg-canvas: oklch(98% 0.004 250);
  --bg-surface: oklch(100% 0 0 / 0.90);
  --bg-surface-solid: oklch(100% 0 0);
  --bg-surface-hover: oklch(95.5% 0.006 250);
  --border-subtle: oklch(85% 0.014 250);
  --border-glow: oklch(62% 0.15 80 / 0.55);
  --text-primary: oklch(16% 0.018 255);
  --text-secondary: oklch(42% 0.018 255);
  --accent-primary: oklch(58% 0.16 78);      /* Warm Bullion Gold */
  --accent-secondary: oklch(50% 0.17 212);   /* Crisp Telemetry Cyan */
  --accent-ok: oklch(48% 0.15 152);
  --accent-warn: oklch(58% 0.16 78);
  --accent-err: oklch(54% 0.20 25);
  --shadow-elevation: 0 14px 34px -10px rgba(15, 23, 42, 0.10), 0 2px 6px rgba(15, 23, 42, 0.04);
  --glass-blur: blur(16px) saturate(140%);
  --aurora-1: oklch(88% 0.07 205 / 0.32);
  --aurora-2: oklch(90% 0.07 82 / 0.28);
  color-scheme: light;
}

/* Mode 2: Obsidian Glass (Opt-In Dark Mode — utahcreates.com lineage) */
[data-mode="obsidian"] {
  --bg-canvas: oklch(11.5% 0.012 260);
  --bg-surface: oklch(16% 0.016 260 / 0.78);
  --bg-surface-solid: oklch(16.5% 0.016 260);
  --bg-surface-hover: oklch(20% 0.02 260 / 0.88);
  --border-subtle: oklch(30% 0.025 255 / 0.55);
  --border-glow: oklch(78% 0.16 85 / 0.55);
  --text-primary: oklch(97% 0.008 255);
  --text-secondary: oklch(72% 0.018 255);
  --accent-primary: oklch(79% 0.14 85);
  --accent-secondary: oklch(84% 0.16 200);
  --accent-ok: oklch(76% 0.17 152);
  --accent-warn: oklch(82% 0.16 82);
  --accent-err: oklch(66% 0.21 25);
  --shadow-elevation: 0 22px 50px -14px rgba(0, 0, 0, 0.72), 0 0 24px rgba(212, 175, 55, 0.09);
  --glass-blur: blur(20px) saturate(165%);
  --aurora-1: oklch(34% 0.12 215 / 0.28);
  --aurora-2: oklch(36% 0.11 85 / 0.18);
  color-scheme: dark;
}

/* Mode 2: Bullion Gold Editorial */
[data-mode="bullion"] {
  --bg-canvas: oklch(12.5% 0.02 82);
  --bg-surface: oklch(17.5% 0.032 82 / 0.84);
  --bg-surface-solid: oklch(18% 0.032 82);
  --bg-surface-hover: oklch(22.5% 0.045 82 / 0.92);
  --border-subtle: oklch(48% 0.11 84 / 0.62);
  --border-glow: oklch(85% 0.18 85 / 0.75);
  --text-primary: oklch(98.5% 0.01 85);
  --text-secondary: oklch(78% 0.06 85);
  --accent-primary: oklch(83% 0.17 85);
  --accent-secondary: oklch(90% 0.11 95);
  --shadow-elevation: 0 22px 50px -14px rgba(212, 175, 55, 0.22);
  --glass-blur: blur(22px) saturate(170%);
  --aurora-1: oklch(42% 0.14 85 / 0.26);
  --aurora-2: oklch(28% 0.09 55 / 0.20);
  color-scheme: dark;
}

/* Mode 3: Telemetry Cyan HUD */
[data-mode="telemetry"] {
  --bg-canvas: oklch(10.5% 0.022 222);
  --bg-surface: oklch(14.5% 0.036 220 / 0.8);
  --bg-surface-solid: oklch(15% 0.036 220);
  --bg-surface-hover: oklch(18.5% 0.055 215 / 0.9);
  --border-subtle: oklch(44% 0.12 205 / 0.6);
  --border-glow: oklch(84% 0.18 198 / 0.72);
  --text-primary: oklch(98% 0.016 200);
  --text-secondary: oklch(75% 0.055 205);
  --accent-primary: oklch(84% 0.17 198);
  --accent-secondary: oklch(79% 0.14 85);
  --shadow-elevation: 0 22px 50px -14px rgba(0, 242, 254, 0.22), inset 0 0 18px rgba(0, 242, 254, 0.08);
  --glass-blur: blur(16px) saturate(170%);
  --aurora-1: oklch(42% 0.16 202 / 0.28);
  --aurora-2: oklch(30% 0.12 250 / 0.22);
  color-scheme: dark;
}

/* Mode 4: Daylight Alabaster */
[data-mode="daylight"] {
  --bg-canvas: oklch(97.5% 0.004 250);
  --bg-surface: oklch(100% 0 0 / 0.88);
  --bg-surface-solid: oklch(100% 0 0);
  --bg-surface-hover: oklch(95% 0.006 250);
  --border-subtle: oklch(84% 0.014 250);
  --border-glow: oklch(62% 0.15 82 / 0.45);
  --text-primary: oklch(16% 0.015 255);
  --text-secondary: oklch(44% 0.016 255);
  --accent-primary: oklch(58% 0.16 80);
  --accent-secondary: oklch(52% 0.16 212);
  --accent-ok: oklch(50% 0.15 152);
  --accent-warn: oklch(58% 0.16 78);
  --accent-err: oklch(54% 0.20 25);
  --shadow-elevation: 0 16px 36px -12px rgba(15, 23, 42, 0.1), 0 2px 6px rgba(15, 23, 42, 0.04);
  --glass-blur: blur(14px);
  --aurora-1: oklch(84% 0.08 210 / 0.25);
  --aurora-2: oklch(88% 0.07 85 / 0.22);
  color-scheme: light;
}

/* Mode 5: Wireframe Blueprint */
[data-mode="wireframe"] {
  --bg-canvas: oklch(13% 0.04 252);
  --bg-surface: oklch(14% 0.04 252 / 0.92);
  --bg-surface-solid: oklch(14% 0.04 252);
  --bg-surface-hover: oklch(18% 0.05 252);
  --border-subtle: oklch(66% 0.14 248 / 0.72);
  --border-glow: oklch(82% 0.14 240 / 0.9);
  --text-primary: oklch(90% 0.08 245);
  --text-secondary: oklch(70% 0.08 248);
  --accent-primary: oklch(84% 0.14 240);
  --accent-secondary: oklch(84% 0.14 200);
  --shadow-elevation: none;
  --glass-blur: none;
  --aurora-1: transparent;
  --aurora-2: transparent;
  color-scheme: dark;
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--font-sans);
  background:
    radial-gradient(1000px 560px at 14% -8%, var(--aurora-1), transparent 62%),
    radial-gradient(860px 520px at 88% -4%, var(--aurora-2), transparent 62%),
    var(--bg-canvas);
  color: var(--text-primary);
  min-height: 100dvh;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  transition: background 0.3s var(--ease-linear), color 0.3s var(--ease-linear);
}

[data-mode="wireframe"] body {
  background-image:
    linear-gradient(to right, oklch(66% 0.14 248 / 0.12) 1px, transparent 1px),
    linear-gradient(to bottom, oklch(66% 0.14 248 / 0.12) 1px, transparent 1px);
  background-size: 28px 28px;
}

a { color: var(--accent-secondary); text-decoration: none; }
a:hover { text-decoration: underline; }
code, pre, kbd { font-family: var(--font-mono); }

/* Sticky Glass Topbar */
.topbar {
  position: sticky; top: 0; z-index: 60;
  backdrop-filter: var(--glass-blur); -webkit-backdrop-filter: var(--glass-blur);
  background: color-mix(in oklch, var(--bg-canvas) 76%, transparent);
  border-bottom: 1px solid var(--border-subtle);
}
.topbar-inner {
  max-width: 1260px; margin: 0 auto; padding: 12px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
}
.brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 1.08rem; letter-spacing: -0.02em; color: var(--text-primary); }
.brand-mark {
  width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  color: oklch(12% 0.02 260); font-weight: 900; font-size: 0.9rem;
}
.nav-links { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.nav-pill {
  border: 1px solid transparent; background: transparent; color: var(--text-secondary);
  padding: 7px 13px; border-radius: 999px; font-size: 0.86rem; font-weight: 600; cursor: pointer;
  transition: all 0.2s var(--ease-linear);
}
.nav-pill:hover { color: var(--text-primary); background: var(--bg-surface-hover); }
.nav-pill.active {
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  color: oklch(12% 0.02 260); font-weight: 700;
}

/* Mode Switcher Pill Bar */
.mode-bar {
  display: flex; align-items: center; gap: 4px; padding: 4px;
  border-radius: 999px; border: 1px solid var(--border-subtle); background: var(--bg-surface);
  flex-wrap: wrap;
}
.mode-btn {
  border: 0; background: transparent; color: var(--text-secondary);
  padding: 5px 10px; border-radius: 999px; font-size: 0.76rem; font-weight: 700; cursor: pointer;
  transition: all 0.18s ease;
}
.mode-btn.active { background: var(--accent-primary); color: oklch(12% 0.02 260); }

/* Layout Shell */
.wrap { max-width: 1260px; margin: 0 auto; padding: 28px 20px 96px; display: grid; gap: 28px; }

/* Surfaces & Cards */
.card {
  background: var(--bg-surface);
  backdrop-filter: var(--glass-blur); -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  box-shadow: var(--shadow-elevation);
  padding: 22px;
  transition: border-color 0.25s ease, transform 0.25s var(--ease-linear);
}
.card:hover { border-color: var(--border-glow); }

/* Specular Interactive UtahCard */
.utah-card {
  position: relative; border-radius: 20px; padding: 22px;
  background: var(--bg-surface);
  backdrop-filter: var(--glass-blur); -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-elevation), inset 0 1px 0 oklch(1 0 0 / 0.12);
  transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--ty, 0px));
  transition: border-color 0.25s ease, background 0.25s ease;
}
.utah-card::before {
  content: ""; position: absolute; inset: -1px; border-radius: inherit; padding: 1px; pointer-events: none;
  background: radial-gradient(560px circle at var(--mx, 50%) var(--my, 0%), var(--accent-primary) 0%, var(--accent-secondary) 38%, transparent 72%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; opacity: 0.85;
}

/* Hero Section */
.hero { display: grid; gap: 22px; padding: 34px 28px; }
.hero h1 {
  margin: 0; font-size: clamp(2.1rem, 4.8vw, 3.4rem); line-height: 1.08; letter-spacing: -0.03em;
  background: linear-gradient(125deg, var(--text-primary) 20%, var(--accent-primary) 65%, var(--accent-secondary) 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.hero-sub { font-size: 1.12rem; color: var(--text-secondary); max-width: 780px; margin: 0; }
.hero-actions { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
.hero-bento { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; }

/* Buttons */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  border: 1px solid var(--border-subtle); background: var(--bg-surface-solid); color: var(--text-primary);
  padding: 10px 16px; border-radius: 12px; font-weight: 700; font-size: 0.88rem; cursor: pointer;
  transition: transform 0.14s var(--ease-spring), box-shadow 0.2s ease, border-color 0.2s ease;
}
.btn:hover { border-color: var(--accent-primary); transform: translateY(-1px); text-decoration: none; }
.btn:active { transform: scale(0.97); }
.btn-gold { background: linear-gradient(135deg, var(--accent-primary), color-mix(in oklch, var(--accent-primary) 75%, oklch(55% 0.15 70))); color: oklch(12% 0.02 260); border: 0; }
.btn-cyan { background: color-mix(in oklch, var(--accent-secondary) 16%, transparent); color: var(--accent-secondary); border-color: color-mix(in oklch, var(--accent-secondary) 55%, transparent); }
.btn-ghost { background: transparent; border-color: transparent; color: var(--text-secondary); }
.btn-danger { background: color-mix(in oklch, var(--accent-err) 18%, transparent); color: var(--accent-err); border-color: color-mix(in oklch, var(--accent-err) 55%, transparent); }
.btn-sm { padding: 6px 12px; font-size: 0.78rem; border-radius: 10px; }

/* Badges */
.badge {
  display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px;
  font-size: 0.74rem; font-weight: 700; letter-spacing: 0.03em;
  border: 1px solid var(--border-subtle); background: color-mix(in oklch, var(--accent-secondary) 12%, transparent);
  color: var(--text-primary);
}
.badge-gold { border-color: color-mix(in oklch, var(--accent-primary) 55%, transparent); background: color-mix(in oklch, var(--accent-primary) 15%, transparent); color: var(--accent-primary); }
.badge-cyan { border-color: color-mix(in oklch, var(--accent-secondary) 55%, transparent); background: color-mix(in oklch, var(--accent-secondary) 15%, transparent); color: var(--accent-secondary); }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent-ok); box-shadow: 0 0 10px var(--accent-ok); }

/* Grids & Typography */
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 18px; }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
.grid-4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
.section-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; flex-wrap: wrap; }
.section-head h2 { margin: 0; font-size: 1.5rem; letter-spacing: -0.02em; }
.muted { color: var(--text-secondary); margin: 0; }
.kicker { font-size: 0.74rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent-primary); }

/* Inputs & Code */
.input {
  width: 100%; padding: 11px 14px; border-radius: 12px; font: inherit;
  border: 1px solid var(--border-subtle); background: color-mix(in oklch, var(--bg-canvas) 75%, var(--bg-surface-solid));
  color: var(--text-primary); outline: none;
}
.input:focus { border-color: var(--accent-secondary); box-shadow: 0 0 0 3px color-mix(in oklch, var(--accent-secondary) 24%, transparent); }
pre {
  margin: 12px 0 0; padding: 14px 16px; border-radius: 12px; overflow-x: auto;
  background: color-mix(in oklch, var(--bg-canvas) 86%, var(--bg-surface-solid));
  border: 1px solid var(--border-subtle); font-size: 0.82rem; line-height: 1.5;
}

/* Tables */
.table-wrap { overflow-x: auto; border-radius: 14px; border: 1px solid var(--border-subtle); }
table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
th, td { padding: 12px 14px; text-align: left; border-bottom: 1px solid var(--border-subtle); }
th { background: color-mix(in oklch, var(--bg-canvas) 70%, var(--bg-surface-solid)); font-weight: 700; color: var(--text-secondary); font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; }
tr:last-child td { border-bottom: 0; }

/* Panels */
.panel { display: none; }
.panel.active { display: grid; gap: 22px; }

/* Code / Preview Toggle inside Gallery */
.demo-tabs { display: flex; gap: 6px; margin-bottom: 10px; }
.demo-tab { border: 1px solid var(--border-subtle); background: transparent; color: var(--text-secondary); padding: 4px 10px; border-radius: 8px; font-size: 0.74rem; font-weight: 700; cursor: pointer; }
.demo-tab.active { background: var(--accent-secondary); color: oklch(12% 0.02 260); border-color: transparent; }

/* Spring Playground */
.spring-stage {
  height: 116px; border-radius: 14px; border: 1px solid var(--border-subtle);
  background: color-mix(in oklch, var(--bg-canvas) 80%, var(--bg-surface-solid));
  position: relative; overflow: hidden; display: flex; align-items: center; padding: 0 24px;
}
.spring-orb {
  width: 52px; height: 52px; border-radius: 16px;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  box-shadow: 0 0 32px color-mix(in oklch, var(--accent-secondary) 45%, transparent);
  will-change: transform;
}

/* Custom Scrollbar */
::-webkit-scrollbar { width: 7px; height: 7px; }
::-webkit-scrollbar-track { background: var(--bg-canvas); }
::-webkit-scrollbar-thumb { background: var(--border-subtle); border-radius: 999px; }
::-webkit-scrollbar-thumb:hover { background: var(--accent-primary); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  .utah-card { transform: none !important; }
}
`;
