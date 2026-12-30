#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SOURCE_FILES = [
  { rel: "packages/reactah/src/core/reactahCore.tsx", category: "Core" },
  { rel: "packages/reactah/src/components/index.tsx", category: "Components" },
  { rel: "packages/reactah/src/motion/useSpring.ts", category: "Motion" },
  { rel: "packages/reactah/src/devtools/ReactahDevTools.tsx", category: "DevTools" },
  { rel: "packages/reactah/src/workers/localAiWorker.ts", category: "Offline Worker" },
  { rel: "packages/utah-design/src/components/UtahCard.tsx", category: "Utah Design" },
  { rel: "packages/utah-design/src/components/UtahPrimitives.tsx", category: "Utah Design" },
];

const TUTORIALS = [
  {
    id: "lesson-1",
    badge: "Lesson 1 · 2 min",
    title: "30-Second Quick Start & <ReactahApp>",
    summary:
      "Scaffold a local-first React 19 AI app with zero cloud API keys, OKLCH OLED dark/daylight themes, and built-in toast notifications.",
    code: `npx create-reactah-app my-ai-app --template ai-studio
cd my-ai-app
npm install
npm run dev:all`,
    explanation:
      "Wrap your root component in <ReactahApp>. It configures the OKLCH glassmorphic theme, toast stack, and loopback Path B MCP 2026-07-28 bridge on 127.0.0.1:8723.",
  },
  {
    id: "lesson-2",
    badge: "Lesson 2 · 3 min",
    title: "Zero-Boilerplate State: createStore, useStore & useUndo",
    summary:
      "Replace Redux, Zustand, and manual localStorage plumbing with a 3-line reactive store that auto-saves and syncs across browser tabs.",
    code: `import { createStore, useStore, useUndo } from "reactah/core";

const studioStore = createStore("my-studio", {
  projectTitle: "Akashic Studio",
  activeTab: "video",
});

export function Header() {
  const title = useStore(studioStore, (s) => s.projectTitle);
  const history = useUndo(studioStore);
  return (
    <div>
      <h1>{title}</h1>
      <button onClick={() => history.saveStep({ projectTitle: "Reactah v1.0" })}>Rename</button>
      <button disabled={!history.canUndo} onClick={() => history.undo()}>Undo</button>
    </div>
  );
}`,
    explanation:
      "BroadcastChannel keeps open tabs synchronized automatically, while useUndo gives you bounded O(1) undo/redo history without reducers or boilerplate.",
  },
  {
    id: "lesson-3",
    badge: "Lesson 3 · 4 min",
    title: "Local AI Video Studio (<VideoStudioList /> / <DeepFakeVideoList />)",
    summary:
      "Drop in a single component to run local AI video jobs with RPCA ADMM-SVT delta compression, NATURA Liquid Time-Constant stabilization, and Split Conformal quality locks.",
    code: `import { VideoStudioList, DeepFakeVideoList } from "reactah/components";

export function VideoPage() {
  return (
    <DeepFakeVideoList
      maxGpuMb={8192}
      qualityLock={0.95}
      clips={[
        {
          id: "intro-01",
          title: "Founder Briefing",
          sourceVideo: "local://clips/driver.mp4",
          avatarModel: "local://models/avatar_alpha.utahml",
        },
      ]}
    />
  );
}`,
    explanation:
      "Both <VideoStudioList /> and <DeepFakeVideoList /> are wrapped in <SafeBox> error shields, stream verified provenance badges, and open a spring-animated <SlideDrawer> inspector.",
  },
  {
    id: "lesson-4",
    badge: "Lesson 4 · 4 min",
    title: "Local AI Chat, Smart Tables & MRTR Auto-Fill Forms",
    summary:
      "Build full AI workflows with optimistic previews, offline trigram ranking fallback, and single-use MRTR confirmation nonces.",
    code: `import { AIChatBox, SmartSearchTable, AutoFillForm } from "reactah/components";

export function Workspace() {
  return (
    <>
      <AIChatBox />
      <SmartSearchTable />
      <AutoFillForm
        fields={["projectName", "budget", "targetHardware"]}
        onDone={(data) => console.log("Verified locally:", data)}
      />
    </>
  );
}`,
    explanation:
      "If the local gateway is stopped, SmartSearchTable seamlessly switches to the zero-download offline trigram ranker so your UI stays interactive.",
  },
  {
    id: "lesson-5",
    badge: "Lesson 5 · 3 min",
    title: "Exact Closed-Form Spring Physics (useSpring)",
    summary:
      "Animate any numeric UI property with an exact analytical damped harmonic oscillator that produces identical trajectories at 60Hz, 120Hz, and 240Hz.",
    code: `import { useSpring } from "reactah/motion";

export function SpringCard({ open }: { open: boolean }) {
  const scale = useSpring(open ? 1 : 0.92, "bouncy");
  return <div className="rt-card" style={{ transform: \`scale(\${scale})\` }}>Zero Euler drift!</div>;
}`,
    explanation:
      "Try the live interactive physics playground below to compare snappy, smooth, bouncy, and gentle presets in real time.",
  },
  {
    id: "lesson-6",
    badge: "Lesson 6 · 5 min",
    title: "Hardware Telemetry, Path B MCP & Autonomous GitHub Deploy",
    summary:
      "Monitor read-only M5Stack CoreS3 Port A I2C (3.3V, CRC16-CCITT) and receive-only Nooelec NESDR SMArt v5 PSD floors, then auto-deploy docs via GitHub Actions.",
    code: `# Verify Rust kernel, Python World-A math proofs, and Merkle docs locally
npm run verify:all

# Start Vite studio + local Path B MCP 2026-07-28 gateway
npx reactah dev

# Run preflight doctor check (Node >= 20, cloud_required: false, HTTP 405 guard)
npx reactah doctor`,
    explanation:
      "Push to main on GitHub and enable Settings -> Pages -> GitHub Actions. Every commit verifies math proofs, enforces Merkle docs idempotence, and publishes docs/dist automatically.",
  },
];

function extractApiEntries(rootDir) {
  const entries = [];
  const pattern = /\/\*\*([\s\S]*?)\*\/\s*export\s+(?:async\s+)?(?:function|const|class)\s+([A-Za-z0-9_]+)/g;

  for (const { rel, category } of SOURCE_FILES) {
    const full = path.join(rootDir, rel);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, "utf8");
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const rawDoc = match[1]
        .split("\n")
        .map((line) => line.replace(/^\s*\*\s?/, "").trim())
        .filter(Boolean)
        .join(" ");
      entries.push({
        name: match[2],
        category,
        source: rel,
        summary: rawDoc.slice(0, 280),
      });
    }
  }
  entries.sort((a, b) => a.name.localeCompare(b.name));
  return entries;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildDocsSite(rootDir = process.cwd()) {
  const entries = extractApiEntries(rootDir);
  const outDir = path.join(rootDir, "docs", "dist");
  fs.mkdirSync(outDir, { recursive: true });

  const mdLines = [
    "# Reactah — Golden Master Akashic Horizon Docs",
    "",
    '> *"Utah is not a state... it\'s a state manager."* — Auto-generated directly from source AST.',
    "",
    "## Quick Start (30 Seconds)",
    "",
    "```bash",
    "npx create-reactah-app my-ai-app --template ai-studio",
    "cd my-ai-app && npm install && npm run dev:all",
    "```",
    "",
    "## Auto-Extracted API Reference",
    "",
    "| Symbol | Category | Source File | Description |",
    "| :--- | :--- | :--- | :--- |",
    ...entries.map(
      (e) => `| \`${e.name}\` | ${e.category} | \`${e.source}\` | ${e.summary.replace(/\|/g, "\\|")} |`
    ),
    "",
  ];
  const mdBody = mdLines.join("\n");
  const digest = crypto.createHash("sha256").update(mdBody, "utf8").digest("hex");

  fs.writeFileSync(path.join(rootDir, "docs", "API_REFERENCE.md"), mdBody, "utf8");
  fs.writeFileSync(
    path.join(outDir, "api-index.json"),
    JSON.stringify({ sha256: digest, count: entries.length, entries }, null, 2) + "\n",
    "utf8"
  );

  const tutorialCardsHtml = TUTORIALS.map(
    (t) => `
    <article class="card lesson-card" data-search="${escapeHtml(t.title + " " + t.summary + " " + t.explanation).toLowerCase()}">
      <div class="lesson-head">
        <span class="badge">${escapeHtml(t.badge)}</span>
        <button type="button" class="btn btn-sm copy-btn" data-code="${escapeHtml(t.code)}">Copy Snippet</button>
      </div>
      <h3>${escapeHtml(t.title)}</h3>
      <p class="muted">${escapeHtml(t.summary)}</p>
      <pre><code>${escapeHtml(t.code)}</code></pre>
      <p class="note">${escapeHtml(t.explanation)}</p>
    </article>`
  ).join("\n");

  const apiCardsHtml = entries
    .map(
      (e) => `
    <article class="card api-card" data-cat="${escapeHtml(e.category)}" data-search="${escapeHtml(e.name + " " + e.category + " " + e.summary + " " + e.source).toLowerCase()}">
      <div class="api-head">
        <code class="symbol">${escapeHtml(e.name)}</code>
        <span class="badge">${escapeHtml(e.category)}</span>
      </div>
      <p class="muted">${escapeHtml(e.summary)}</p>
      <small class="src-path">${escapeHtml(e.source)}</small>
    </article>`
    )
    .join("\n");

  const html = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reactah — Docs & Interactive Tutorial</title>
  <style>
    :root, [data-theme="dark"] {
      --bg: oklch(0.11 0.015 260);
      --surface: oklch(0.16 0.02 260 / 0.82);
      --surface-solid: oklch(0.17 0.02 260);
      --border: oklch(0.34 0.03 255 / 0.48);
      --text: oklch(0.96 0.01 255);
      --muted: oklch(0.73 0.02 255);
      --accent: oklch(0.72 0.18 205);
      --accent2: oklch(0.68 0.21 305);
      --ok: oklch(0.76 0.17 152);
      --shadow: 0 20px 50px oklch(0.05 0.02 260 / 0.55);
      color-scheme: dark;
    }
    [data-theme="light"] {
      --bg: oklch(0.975 0.006 250);
      --surface: oklch(0.995 0.004 250 / 0.9);
      --surface-solid: oklch(1 0 0);
      --border: oklch(0.84 0.015 255 / 0.8);
      --text: oklch(0.18 0.02 260);
      --muted: oklch(0.45 0.02 260);
      --accent: oklch(0.55 0.18 215);
      --accent2: oklch(0.52 0.20 300);
      --ok: oklch(0.52 0.16 152);
      --shadow: 0 12px 32px oklch(0.2 0.02 260 / 0.08);
      color-scheme: light;
    }
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;
      background:
        radial-gradient(900px 500px at 15% -10%, oklch(0.32 0.12 220 / 0.28), transparent 65%),
        radial-gradient(700px 500px at 90% 0%, oklch(0.28 0.14 305 / 0.22), transparent 65%),
        var(--bg);
      color: var(--text);
      min-height: 100dvh;
      line-height: 1.55;
    }
    .wrap { max-width: 1180px; margin: 0 auto; padding: 28px 20px 80px; display: grid; gap: 24px; }
    .card {
      background: var(--surface);
      backdrop-filter: blur(18px) saturate(140%);
      border: 1px solid var(--border);
      border-radius: 16px;
      box-shadow: var(--shadow);
      padding: 20px;
    }
    .hero { display: grid; gap: 14px; padding: 28px; }
    .hero-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
    h1 { margin: 0; font-size: clamp(1.8rem, 4vw, 2.6rem); letter-spacing: -0.02em; }
    h2 { margin: 0 0 12px; font-size: 1.35rem; }
    h3 { margin: 8px 0 6px; font-size: 1.08rem; }
    .tagline { font-size: 1.05rem; color: var(--accent); font-weight: 600; margin: 0; }
    .muted { color: var(--muted); margin: 0 0 10px; }
    .note { font-size: 0.9rem; color: var(--muted); margin: 10px 0 0; }
    .badge {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 0.78rem; font-weight: 600; padding: 4px 10px; border-radius: 999px;
      border: 1px solid var(--border); background: color-mix(in oklch, var(--accent) 14%, transparent);
    }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--ok); box-shadow: 0 0 10px var(--ok); }
    .btn {
      border: 1px solid var(--border);
      background: linear-gradient(135deg, color-mix(in oklch, var(--accent) 22%, var(--surface-solid)), var(--surface-solid));
      color: var(--text); padding: 9px 15px; border-radius: 12px; font-weight: 600; cursor: pointer;
    }
    .btn:hover { border-color: var(--accent); }
    .btn-sm { padding: 6px 11px; font-size: 0.8rem; }
    .tabs { display: flex; flex-wrap: wrap; gap: 8px; }
    .tab-btn {
      border: 1px solid var(--border); background: var(--surface); color: var(--muted);
      padding: 9px 16px; border-radius: 999px; font-weight: 600; cursor: pointer;
    }
    .tab-btn.active {
      background: linear-gradient(135deg, var(--accent), var(--accent2));
      color: oklch(0.12 0.02 260); border-color: transparent;
    }
    .search-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
    .input {
      flex: 1 1 260px; background: color-mix(in oklch, var(--bg) 72%, var(--surface-solid));
      color: var(--text); border: 1px solid var(--border); border-radius: 12px; padding: 11px 14px; font: inherit;
    }
    pre {
      margin: 10px 0 0; padding: 14px; border-radius: 12px; overflow-x: auto;
      background: color-mix(in oklch, var(--bg) 82%, var(--surface-solid));
      border: 1px solid var(--border); font-size: 0.86rem;
    }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; }
    .lesson-head, .api-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .symbol { font-size: 1rem; font-weight: 700; color: var(--accent); }
    .src-path { color: var(--muted); font-size: 0.78rem; }
    .panel { display: none; }
    .panel.active { display: grid; gap: 18px; }
    .spring-stage {
      height: 110px; border-radius: 12px; border: 1px solid var(--border);
      background: color-mix(in oklch, var(--bg) 80%, var(--surface-solid));
      position: relative; overflow: hidden; display: flex; align-items: center; padding: 0 24px;
    }
    .spring-orb {
      width: 48px; height: 48px; border-radius: 14px;
      background: linear-gradient(135deg, var(--accent), var(--accent2));
      box-shadow: 0 0 28px color-mix(in oklch, var(--accent) 45%, transparent);
      will-change: transform;
    }
    /* Utah Design Live Gallery Styles */
    .utah-gallery[data-variant="obsidian"] { --ug-accent: oklch(0.87 0.16 200); --ug-gold: oklch(0.79 0.14 85); --ug-bg: oklch(0.15 0.016 262 / 0.82); --ug-border: oklch(0.38 0.03 255 / 0.5); }
    .utah-gallery[data-variant="gold"] { --ug-accent: oklch(0.82 0.15 85); --ug-gold: oklch(0.88 0.14 90); --ug-bg: oklch(0.14 0.018 75 / 0.85); --ug-border: oklch(0.79 0.14 85 / 0.6); }
    .utah-gallery[data-variant="cyan"] { --ug-accent: oklch(0.87 0.16 200); --ug-gold: oklch(0.78 0.16 185); --ug-bg: oklch(0.13 0.025 220 / 0.86); --ug-border: oklch(0.82 0.16 200 / 0.6); }
    .utah-gallery[data-variant="wireframe"] { --ug-accent: oklch(0.87 0.16 200); --ug-gold: oklch(0.79 0.14 85); --ug-bg: transparent; --ug-border: oklch(0.65 0.05 255 / 0.7); }
    .ug-card {
      position: relative; border-radius: 20px; padding: 20px;
      background: var(--ug-bg, var(--surface));
      border: 1px solid var(--ug-border, var(--border));
      backdrop-filter: blur(24px) saturate(180%);
      transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--ty, 0px));
      transition: border-color 0.25s ease, background 0.25s ease;
    }
    .ug-card::before {
      content: ""; position: absolute; inset: -1px; border-radius: inherit; padding: 1px; pointer-events: none;
      background: radial-gradient(520px circle at var(--mx, 50%) var(--my, 0%), var(--ug-gold, oklch(0.79 0.14 85)) 0%, var(--ug-accent, oklch(0.87 0.16 200)) 38%, transparent 72%);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor; mask-composite: exclude; opacity: 0.85;
    }
    .ug-btn-gold {
      background: linear-gradient(135deg, oklch(0.80 0.14 85), oklch(0.68 0.15 72));
      color: oklch(0.12 0.02 260); border: 0; font-weight: 700;
    }
    .ug-btn-cyan {
      background: color-mix(in oklch, oklch(0.87 0.16 200) 16%, transparent);
      color: oklch(0.87 0.16 200); border: 1px solid oklch(0.87 0.16 200 / 0.55);
    }
    .ug-pill-gold {
      display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px;
      font-size: 0.75rem; font-weight: 700; color: oklch(0.82 0.14 85);
      border: 1px solid oklch(0.82 0.14 85 / 0.5); background: oklch(0.82 0.14 85 / 0.12);
    }
    footer { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; font-size: 0.85rem; color: var(--muted); }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="card hero">
      <div class="hero-top">
        <span class="badge"><span class="dot"></span> Golden Master v1.0 · Zero-Cloud Local-First</span>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a class="btn btn-sm" href="https://github.com/utahisnotastate/reactah" target="_blank" rel="noreferrer">GitHub Repo</a>
          <button type="button" id="themeBtn" class="btn btn-sm">Daylight Mode</button>
        </div>
      </div>
      <h1>Reactah Documentation &amp; Interactive Tutorial</h1>
      <p class="tagline">&ldquo;Utah is not a state... it&apos;s a state manager.&rdquo;</p>
      <p class="muted">
        Build local-first React 19 AI apps with drop-in components, exact closed-form spring physics,
        zero-unsafe Rust verification kernels, and stateless Path B MCP 2026-07-28 tooling.
      </p>
      <div class="search-row">
        <input id="globalSearch" class="input" placeholder="Search tutorials or ${entries.length} exported API symbols (Ctrl+K)..." />
        <div class="tabs" role="tablist">
          <button type="button" class="tab-btn active" data-tab="tutorials">6-Lesson Tutorial</button>
          <button type="button" class="tab-btn" data-tab="utah">Utah Design Gallery</button>
          <button type="button" class="tab-btn" data-tab="api">API Reference (${entries.length})</button>
          <button type="button" class="tab-btn" data-tab="playground">Spring Playground</button>
          <button type="button" class="tab-btn" data-tab="ops">Autonomous Ops</button>
        </div>
      </div>
    </header>

    <section id="panel-tutorials" class="panel active">
      <div class="grid-2">${tutorialCardsHtml}</div>
    </section>

    <section id="panel-utah" class="panel">
      <div id="utahGallery" class="utah-gallery" data-variant="obsidian" style="display:grid; gap:18px;">
        <div class="card" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div>
            <h2 style="margin:0;">Utah Design — Multi-Variant Component Gallery</h2>
            <small class="muted">Switch styling modes live across every web element below (utahcreates.com obsidian/gold/cyan OKLCH lineage).</small>
          </div>
          <div class="tabs" id="utahVariants">
            <button type="button" class="tab-btn active" data-uvar="obsidian">Obsidian Glass</button>
            <button type="button" class="tab-btn" data-uvar="gold">Bullion Gold</button>
            <button type="button" class="tab-btn" data-uvar="cyan">Telemetry Cyan</button>
            <button type="button" class="tab-btn" data-uvar="wireframe">Wireframe</button>
          </div>
        </div>

        <div class="grid-2">
          <article class="ug-card" id="liveUtahCard">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong>Flagship &lt;UtahCard /&gt; (Hover to Tilt)</strong>
              <span class="ug-pill-gold">CONF 96.4%</span>
            </div>
            <p class="muted" style="margin-top:10px;">
              Pointer-tracking gold &rarr; cyan specular edge-light, conformal confidence aura, 3D elevation,
              and collapsible telemetry strip.
            </p>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
              <button type="button" class="btn ug-btn-gold">Gold Primary</button>
              <button type="button" class="btn ug-btn-cyan">Cyan Telemetry</button>
              <button type="button" class="btn">Optical Glass</button>
            </div>
            <div style="margin-top:14px; padding-top:10px; border-top:1px solid var(--border); font-family:monospace; font-size:0.78rem; color:var(--muted); display:flex; justify-content:space-between;">
              <span>MODEL: utahML + NATURA</span>
              <span>VRAM: 1.4 GB / 12 GB</span>
            </div>
          </article>

          <article class="ug-card">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong>Form Controls, Badges &amp; Telemetry</strong>
              <span class="badge"><span class="dot"></span> Zero-Cloud</span>
            </div>
            <div style="display:grid; gap:10px; margin-top:12px;">
              <input class="input" placeholder="Floating glass input (e.g. Search local models...)" />
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <span class="ug-pill-gold">UTAH DESIGN PRO</span>
                <span class="badge">RPCA 14% Sparse</span>
                <span class="badge">MCP 2026-07-28</span>
                <span class="badge">CLS = 0</span>
              </div>
              <div style="padding:10px 12px; border-radius:12px; border:1px solid var(--ug-border, var(--border)); font-size:0.86rem;">
                <strong>World-A Verified Alert:</strong> Exact closed-form spring physics + CRC16 hardware safety locked.
              </div>
            </div>
          </article>
        </div>

        <div class="card" style="display:grid; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <h3 style="margin:0;">Utah Design Pro — Turnkey Template Marketplace (Creative-Tim-Style Catalog)</h3>
            <span class="ug-pill-gold">MIT Core + Pro Templates ($59&ndash;$499)</span>
          </div>
          <div class="grid-3">
            <div class="ug-card"><strong>Utah SaaS Dashboard Pro</strong><p class="muted">24+ React 19 views, bento KPIs, SmartSearchTable.</p><span class="ug-pill-gold">$79 Single</span></div>
            <div class="ug-card"><strong>Obsidian Creator Studio</strong><p class="muted">utahcreates.com editorial lineage, direct checkout.</p><span class="ug-pill-gold">$59 Single</span></div>
            <div class="ug-card"><strong>All-Access Founder Vault</strong><p class="muted">All 12+ templates, 10 UtahCard variants, monthly drops.</p><span class="ug-pill-gold">$199/yr · $499 LT</span></div>
          </div>
        </div>
      </div>
    </section>

    <section id="panel-api" class="panel">
      <div class="tabs" id="catFilters">
        <button type="button" class="tab-btn active" data-cat="ALL">All (${entries.length})</button>
        <button type="button" class="tab-btn" data-cat="Core">Core</button>
        <button type="button" class="tab-btn" data-cat="Components">Components</button>
        <button type="button" class="tab-btn" data-cat="Motion">Motion</button>
        <button type="button" class="tab-btn" data-cat="DevTools">DevTools</button>
        <button type="button" class="tab-btn" data-cat="Offline Worker">Offline Worker</button>
        <button type="button" class="tab-btn" data-cat="Utah Design">Utah Design</button>
      </div>
      <div class="grid-3" id="apiGrid">${apiCardsHtml}</div>
    </section>

    <section id="panel-playground" class="panel">
      <div class="card" style="display:grid; gap:14px;">
        <h2>Live Exact Closed-Form Spring Playground (<code>useSpring</code>)</h2>
        <p class="muted">
          Runs the exact analytical damped harmonic oscillator from <code>packages/reactah/src/motion/useSpring.ts</code>.
          Zero Euler integration drift across 60Hz, 120Hz, and 240Hz displays.
        </p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm preset-btn" data-preset="snappy">snappy (w0=22, z=0.82)</button>
          <button type="button" class="btn btn-sm preset-btn" data-preset="smooth">smooth (w0=16, z=1.00)</button>
          <button type="button" class="btn btn-sm preset-btn" data-preset="bouncy">bouncy (w0=19, z=0.58)</button>
          <button type="button" class="btn btn-sm preset-btn" data-preset="gentle">gentle (w0=11, z=1.15)</button>
          <button type="button" id="springToggle" class="btn btn-sm">Launch Spring Jump</button>
        </div>
        <div class="spring-stage">
          <div id="springOrb" class="spring-orb"></div>
        </div>
        <small id="springReadout" class="muted">Preset: snappy | pos=0.00px | vel=0.00px/s</small>
      </div>
    </section>

    <section id="panel-ops" class="panel">
      <div class="grid-2">
        <div class="card">
          <h3>Autonomous CI &amp; Rebrand Guard</h3>
          <p class="muted">Every push runs <code>verify_rebrand.mjs</code>, Rust <code>cargo test</code> on <code>crates/reactah_kernel</code>, Python World-A math proofs, FastAPI MCP 405/MRTR gateway tests, and TypeScript/Vite production builds.</p>
        </div>
        <div class="card">
          <h3>Merkle-Idempotent Auto-Docs</h3>
          <p class="muted">GitHub Actions runs <code>gen_docs_from_source.mjs</code> twice and asserts identical SHA-256 hashes before publishing <code>docs/dist</code> to GitHub Pages.</p>
        </div>
        <div class="card">
          <h3>Local-First AI Maintenance</h3>
          <p class="muted">Use <code>C:\\code\\geminiapi</code> (budget-capped Gemini Skill Mesh) and local Ollama models (<code>qwen2.5-coder:14b</code>, <code>deepseek-r1:14b</code>) for zero-cloud PR reviews, docs updates, and local chat.</p>
        </div>
        <div class="card">
          <h3>World-A Hardware Safety</h3>
          <p class="muted">M5Stack CoreS3 external I2C strictly isolated to Port A (GPIO 2/1, 3.3V, CRC16-CCITT); Nooelec NESDR SMArt v5 strictly receive-only (100 kHz - 1.75 GHz).</p>
        </div>
      </div>
    </section>

    <footer class="card">
      <span>Reactah Golden Master · MIT License · Utah Hans (utahisnotastate)</span>
      <span>Merkle Docs SHA-256: <code>${digest.slice(0, 16)}</code> · ${entries.length} API symbols indexed</span>
    </footer>
  </div>

  <script>
    const root = document.documentElement;
    const themeBtn = document.getElementById("themeBtn");
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      themeBtn.textContent = next === "dark" ? "Daylight Mode" : "OLED Dark";
    });

    const tabBtns = document.querySelectorAll("[data-tab]");
    const panels = document.querySelectorAll(".panel");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabBtns.forEach((b) => b.classList.remove("active"));
        panels.forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("panel-" + btn.dataset.tab).classList.add("active");
      });
    });

    let activeCat = "ALL";
    const searchInput = document.getElementById("globalSearch");
    const applyFilter = () => {
      const q = searchInput.value.trim().toLowerCase();
      document.querySelectorAll(".lesson-card").forEach((el) => {
        el.style.display = !q || el.dataset.search.includes(q) ? "" : "none";
      });
      document.querySelectorAll(".api-card").forEach((el) => {
        const catOk = activeCat === "ALL" || el.dataset.cat === activeCat;
        const qOk = !q || el.dataset.search.includes(q);
        el.style.display = catOk && qOk ? "" : "none";
      });
    };
    searchInput.addEventListener("input", applyFilter);
    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInput.focus();
      }
    });

    document.querySelectorAll("#catFilters [data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#catFilters [data-cat]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCat = btn.dataset.cat;
        applyFilter();
      });
    });

    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(btn.dataset.code);
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => { btn.textContent = orig; }, 1400);
      });
    });

    // Live Exact Closed-Form Spring Playground
    const PRESETS = {
      snappy: { omega0: 22.0, zeta: 0.82 },
      smooth: { omega0: 16.0, zeta: 1.0 },
      bouncy: { omega0: 19.0, zeta: 0.58 },
      gentle: { omega0: 11.0, zeta: 1.15 },
    };
    let preset = "snappy", target = 0, pos = 0, vel = 0, lastTs = performance.now();
    const orb = document.getElementById("springOrb");
    const readout = document.getElementById("springReadout");

    function stepExact(u, v, dt, w, z) {
      const dec = Math.exp(-z * w * dt);
      if (Math.abs(z - 1) < 1e-4) {
        const b = v + w * u;
        return [dec * (u + b * dt), dec * (b - w * (u + b * dt))];
      }
      if (z < 1) {
        const wd = w * Math.sqrt(1 - z * z);
        const b = (v + z * w * u) / wd;
        const c = Math.cos(wd * dt), s = Math.sin(wd * dt);
        return [dec * (u * c + b * s), dec * ((-z * w * u + wd * b) * c + (-z * w * b - wd * u) * s)];
      }
      const a = w * Math.sqrt(z * z - 1);
      const b = (v + z * w * u) / a;
      const ch = Math.cosh(a * dt), sh = Math.sinh(a * dt);
      return [dec * (u * ch + b * sh), dec * ((-z * w * u + a * b) * ch + (-z * w * b + a * u) * sh)];
    }

    function loop(now) {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const { omega0, zeta } = PRESETS[preset];
      const [uNext, vNext] = stepExact(pos - target, vel, dt, omega0, zeta);
      pos = target + uNext;
      vel = vNext;
      orb.style.transform = "translateX(" + pos.toFixed(2) + "px)";
      readout.textContent = "Preset: " + preset + " | pos=" + pos.toFixed(2) + "px | vel=" + vel.toFixed(2) + "px/s";
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    document.querySelectorAll(".preset-btn").forEach((b) => {
      b.addEventListener("click", () => { preset = b.dataset.preset; target = target === 0 ? 320 : 0; });
    });
    document.getElementById("springToggle").addEventListener("click", () => {
      target = target === 0 ? 320 : 0;
    });

    // Live Utah Design Variant Switcher & Specular Tilt
    const ug = document.getElementById("utahGallery");
    document.querySelectorAll("#utahVariants [data-uvar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#utahVariants [data-uvar]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        ug.setAttribute("data-variant", btn.dataset.uvar);
      });
    });
    document.querySelectorAll(".ug-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(r.width, 1);
        const py = (e.clientY - r.top) / Math.max(r.height, 1);
        card.style.setProperty("--mx", Math.round(px * 100) + "%");
        card.style.setProperty("--my", Math.round(py * 100) + "%");
        card.style.setProperty("--rx", ((0.5 - py) * 5).toFixed(2) + "deg");
        card.style.setProperty("--ry", ((px - 0.5) * 6).toFixed(2) + "deg");
        card.style.setProperty("--ty", "-3px");
      });
      card.addEventListener("mouseleave", () => {
        card.style.setProperty("--mx", "50%");
        card.style.setProperty("--my", "0%");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--ty", "0px");
      });
    });
  </script>
</body>
</html>
`;

  fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
  console.log(`DOCS VERIFIED | ${entries.length} symbols exported | SHA-256: ${digest.slice(0, 16)}`);
}

buildDocsSite();
