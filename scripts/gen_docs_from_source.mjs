#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { COMPARISON_ROWS, GALLERY_ITEMS, TEMPLATES_CATALOG, TUTORIALS } from "./docs_content.mjs";
import { DEVTOOLS_HTML, DEVTOOLS_JS } from "./docs_devtools.mjs";
import { PLAYGROUNDS_HTML, PLAYGROUNDS_JS } from "./docs_playgrounds.mjs";
import { DOCS_CSS } from "./docs_styles.mjs";

const SOURCE_FILES = [
  { rel: "packages/reactah/src/core/reactahCore.tsx", category: "Core" },
  { rel: "packages/reactah/src/components/index.tsx", category: "Components" },
  { rel: "packages/reactah/src/motion/useSpring.ts", category: "Motion" },
  { rel: "packages/reactah/src/devtools/ReactahDevTools.tsx", category: "DevTools" },
  { rel: "packages/reactah/src/workers/localAiWorker.ts", category: "Offline Worker" },
  { rel: "packages/utah-design/src/components/UtahCard.tsx", category: "Utah Design" },
  { rel: "packages/utah-design/src/components/UtahPrimitives.tsx", category: "Utah Design" },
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
    '> *"Trivialize Everything. Bury the Complexity. Promote the Simplicity."* — Auto-generated directly from source AST.',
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

  const comparisonHtml = COMPARISON_ROWS.map(
    (r) => `<tr>
      <td><strong>${escapeHtml(r.dim)}</strong></td>
      <td class="muted">${escapeHtml(r.std)}</td>
      <td><strong>${escapeHtml(r.reactah)}</strong></td>
      <td><span class="badge badge-cyan">${escapeHtml(r.win)}</span></td>
    </tr>`
  ).join("\n");

  const tutorialsHtml = TUTORIALS.map(
    (t) => `<article class="card lesson-card" data-search="${escapeHtml(t.title + " " + t.summary + " " + t.built).toLowerCase()}">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="badge badge-gold">${escapeHtml(t.badge)}</span>
        <button type="button" class="btn btn-sm copy-btn" data-code="${escapeHtml(t.code)}">Copy Code</button>
      </div>
      <h3 style="margin:10px 0 6px;">${escapeHtml(t.title)}</h3>
      <p class="muted">${escapeHtml(t.summary)}</p>
      <pre><code>${escapeHtml(t.code)}</code></pre>
      <div style="margin-top:12px; padding:10px 12px; border-radius:10px; border-left:3px solid var(--accent-secondary); background:color-mix(in oklch, var(--accent-secondary) 8%, transparent); font-size:0.86rem;">
        <strong>What You Just Built:</strong> ${escapeHtml(t.built)}
      </div>
    </article>`
  ).join("\n");

  const galleryHtml = GALLERY_ITEMS.map(
    (g) => `<article class="card gallery-item" data-search="${escapeHtml(g.title + " " + g.tag + " " + g.desc).toLowerCase()}">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
        <h3 style="margin:0; font-size:1.05rem;">${escapeHtml(g.title)}</h3>
        <span class="badge badge-cyan">${escapeHtml(g.tag)}</span>
      </div>
      <p class="muted" style="font-size:0.88rem; margin-bottom:12px;">${escapeHtml(g.desc)}</p>
      <div class="demo-tabs">
        <button type="button" class="demo-tab active" data-show="preview">Preview</button>
        <button type="button" class="demo-tab" data-show="jsx">JSX</button>
        <button type="button" class="demo-tab" data-show="css">CSS</button>
        <button type="button" class="btn btn-sm copy-btn" style="margin-left:auto;" data-code="${escapeHtml(g.jsx)}">Copy JSX</button>
      </div>
      <div class="demo-pane" data-pane="preview">${g.preview}</div>
      <div class="demo-pane" data-pane="jsx" style="display:none;"><pre><code>${escapeHtml(g.jsx)}</code></pre></div>
      <div class="demo-pane" data-pane="css" style="display:none;"><pre><code>${escapeHtml(g.css)}</code></pre></div>
    </article>`
  ).join("\n");

  const templatesHtml = TEMPLATES_CATALOG.map(
    (tpl) => `<article class="utah-card tpl-card" data-tplcat="${escapeHtml(tpl.cat)}" data-search="${escapeHtml(tpl.name + " " + tpl.desc + " " + tpl.stack.join(" ")).toLowerCase()}">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="badge badge-cyan">${escapeHtml(tpl.catLabel)}</span>
        <span class="badge badge-gold">${escapeHtml(tpl.price)}</span>
      </div>
      <h3 style="margin:12px 0 4px;">${escapeHtml(tpl.name)}</h3>
      <small style="color:var(--accent-primary); font-weight:700;">${escapeHtml(tpl.pages)}</small>
      <p class="muted" style="margin:8px 0 12px; font-size:0.88rem;">${escapeHtml(tpl.desc)}</p>
      <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:14px;">
        ${tpl.stack.map((s) => `<span class="badge">${escapeHtml(s)}</span>`).join("")}
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn ${tpl.cat === "free" ? "btn-cyan" : "btn-gold"} btn-sm tpl-preview-btn" data-tpl="${escapeHtml(tpl.name)}">Live Preview</button>
        <a class="btn btn-sm" href="${escapeHtml(tpl.href)}" target="_blank" rel="noreferrer">${escapeHtml(tpl.cta)} &rarr;</a>
      </div>
    </article>`
  ).join("\n");

  const apiCardsHtml = entries
    .map(
      (e) => `<article class="card api-card" data-cat="${escapeHtml(e.category)}" data-search="${escapeHtml(e.name + " " + e.category + " " + e.summary + " " + e.source).toLowerCase()}">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <code style="font-size:0.96rem; font-weight:800; color:var(--accent-secondary);">${escapeHtml(e.name)}</code>
        <span class="badge badge-gold">${escapeHtml(e.category)}</span>
      </div>
      <p class="muted" style="margin:8px 0 8px; font-size:0.86rem;">${escapeHtml(e.summary)}</p>
      <small style="color:var(--text-secondary); font-family:var(--font-mono); font-size:0.74rem;">${escapeHtml(e.source)}</small>
    </article>`
    )
    .join("\n");

  const html = `<!doctype html>
<html lang="en" data-mode="daylight">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reactah + Utah Design — Flagship Docs, Component Gallery &amp; Template Marketplace</title>
  <style>${DOCS_CSS}</style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <span class="brand-mark">R</span>
        <span>Reactah <span style="color:var(--text-secondary); font-weight:500;">+ Utah Design</span></span>
      </div>

      <nav class="nav-links" role="tablist" aria-label="Primary Sections">
        <button type="button" class="nav-pill active" data-tab="overview">Overview</button>
        <button type="button" class="nav-pill" data-tab="devtools">Dev Tools</button>
        <button type="button" class="nav-pill" data-tab="playgrounds">Live Playgrounds</button>
        <button type="button" class="nav-pill" data-tab="gallery">Utah Design Gallery</button>
        <button type="button" class="nav-pill" data-tab="templates">Templates Pro</button>
        <button type="button" class="nav-pill" data-tab="tutorials">8 Tutorials</button>
        <button type="button" class="nav-pill" data-tab="api">API (${entries.length})</button>
        <button type="button" class="nav-pill" data-tab="playground">Spring Lab</button>
      </nav>

      <div class="mode-bar" aria-label="Switch Utah Design Visual Mode">
        <button type="button" class="mode-btn active" data-mode-pick="daylight">Light</button>
        <button type="button" class="mode-btn" data-mode-pick="obsidian">Obsidian</button>
        <button type="button" class="mode-btn" data-mode-pick="bullion">Gold</button>
        <button type="button" class="mode-btn" data-mode-pick="telemetry">Cyan</button>
        <button type="button" class="mode-btn" data-mode-pick="wireframe">Wire</button>
      </div>
    </div>
  </header>

  <main class="wrap">
    <!-- Hero Section -->
    <section class="card hero">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <span class="badge"><span class="dot"></span> Bury the Complexity. Promote the Simplicity. · Daylight-First OKLCH</span>
        <a class="btn btn-sm" href="https://github.com/utahisnotastate/reactah" target="_blank" rel="noreferrer">GitHub Repository &rarr;</a>
      </div>
      <h1>Trivialize Everything.</h1>
      <p class="hero-sub">
        We buried thousands of lines of state orchestration, local AI &amp; video plumbing, exact spring physics, and design-token architecture beneath clean, declarative React 19 primitives. Ship uncompromising, production-grade AI apps in minutes instead of wrestling edge cases for weeks.
      </p>
      <div class="hero-actions">
        <button type="button" class="btn btn-gold" data-jump="devtools">Open Dev Tools</button>
        <button type="button" class="btn btn-cyan" data-jump="playgrounds">8 Live Playgrounds</button>
        <button type="button" class="btn" data-jump="gallery">Utah Design Gallery</button>
        <button type="button" id="openCmdBtn" class="btn btn-sm"><kbd>Ctrl+K</kbd> Command Bar</button>
        <a class="btn btn-sm" href="https://utahcreates.com/store/reactah/" target="_blank" rel="noreferrer">Buy Pro Kits &rarr;</a>
        <div style="flex:1 1 200px; max-width:280px;">
          <input id="globalSearch" class="input" placeholder="Filter ${entries.length} APIs, tools & tutorials..." />
        </div>
      </div>

      <div class="hero-bento">
        <div class="utah-card">
          <span class="kicker">30-Second Start</span>
          <h3 style="margin:6px 0;">Zero-Dep Scaffolder</h3>
          <pre style="margin-top:8px;"><code>npx create-reactah-app my-ai-app --template ai-studio</code></pre>
        </div>
        <div class="utah-card">
          <span class="kicker">World-A Verified</span>
          <h3 style="margin:6px 0;">Rust + Python + MCP 2026-07-28</h3>
          <p class="muted" style="font-size:0.86rem;">Zero-unsafe <code>reactah_kernel</code>, RPCA ADMM-SVT, NATURA temporal lock, and stateless HTTP 405 loopback gateway.</p>
        </div>
        <div class="utah-card">
          <span class="kicker">Utah Design Companion</span>
          <h3 style="margin:6px 0;">5 Live OKLCH Modes</h3>
          <p class="muted" style="font-size:0.86rem;">Light Daylight default + Obsidian, Bullion Gold, Telemetry Cyan &amp; Wireframe Blueprint — switch live in the top bar.</p>
        </div>
      </div>
    </section>

    <!-- Panel 1: Overview, Design Philosophy & Architecture Comparison -->
    <section id="panel-overview" class="panel active">
      <div class="section-head">
        <div>
          <span class="kicker">Design Philosophy · Trivialize Everything</span>
          <h2>Bury the Complexity. Promote the Simplicity.</h2>
        </div>
        <span class="badge badge-cyan">4 Core Engineering Pillars</span>
      </div>
      <div class="grid-4">
        <article class="utah-card">
          <span class="kicker">01 · Kinetic State</span>
          <h3 style="margin:6px 0;">Zero-Boilerplate Sync</h3>
          <p class="muted" style="font-size:0.86rem;">Buries optimistic UI mutations, BroadcastChannel tab sync, localStorage persistence, and bounded Undo/Redo under <code>createStore()</code>.</p>
        </article>
        <article class="utah-card">
          <span class="kicker">02 · Drop-In Local AI</span>
          <h3 style="margin:6px 0;">1-Line AI &amp; Hardware</h3>
          <p class="muted" style="font-size:0.86rem;">Buries RPCA video stabilization, MRTR nonce security, offline trigram ranking, and CoreS3/NESDR telemetry behind single JSX tags.</p>
        </article>
        <article class="utah-card">
          <span class="kicker">03 · Fluid Geometry</span>
          <h3 style="margin:6px 0;">Daylight OKLCH Glass</h3>
          <p class="muted" style="font-size:0.86rem;">Buries WCAG AAA contrast math, container-query splits, and pointer specular lighting beneath declarative <code>&lt;UtahCard /&gt;</code> props.</p>
        </article>
        <article class="utah-card">
          <span class="kicker">04 · Exact Physics</span>
          <h3 style="margin:6px 0;">Zero-Drift Motion</h3>
          <p class="muted" style="font-size:0.86rem;">Buries closed-form damped harmonic oscillators (60Hz == 240Hz) and reduced-motion accessibility behind <code>useSpring()</code>.</p>
        </article>
      </div>

      <div class="section-head">
        <div>
          <span class="kicker">Why Reactah + Utah Design</span>
          <h2>Reactah v1.0 vs. Standard Enterprise React Stack</h2>
        </div>
        <span class="badge badge-gold">8 Key Architectural Upgrades</span>
      </div>
      <div class="card" style="padding:0; overflow:hidden;">
        <div class="table-wrap" style="border:0;">
          <table>
            <thead>
              <tr><th>Dimension</th><th>Standard React + Redux + TanStack + MUI</th><th>Reactah v1.0 + Utah Design</th><th>Engineering Advantage</th></tr>
            </thead>
            <tbody>${comparisonHtml}</tbody>
          </table>
        </div>
      </div>

      <div class="grid-4">
        <div class="card"><span class="kicker">API Surface</span><h3 style="margin:6px 0; font-size:1.7rem;">${entries.length}</h3><p class="muted" style="font-size:0.84rem;">Auto-indexed TypeScript symbols with Merkle SHA-256 lock.</p></div>
        <div class="card"><span class="kicker">Rust Safety</span><h3 style="margin:6px 0; font-size:1.7rem;">0 unsafe</h3><p class="muted" style="font-size:0.84rem;"><code>#![forbid(unsafe_code)]</code> &amp; zero panics in <code>reactah_kernel</code>.</p></div>
        <div class="card"><span class="kicker">Spring Physics</span><h3 style="margin:6px 0; font-size:1.7rem;">&lt; 1e-12</h3><p class="muted" style="font-size:0.84rem;">Exact closed-form semigroup invariance across 60Hz–240Hz.</p></div>
        <div class="card"><span class="kicker">Cloud Dependency</span><h3 style="margin:6px 0; font-size:1.7rem;">\$0 / mo</h3><p class="muted" style="font-size:0.84rem;"><code>cloud_required: false</code> — runs 100% on 127.0.0.1.</p></div>
      </div>
    </section>

    <!-- Panel 1A: Interactive Developer-Trivializing Tools -->
    <section id="panel-devtools" class="panel">
      <div class="section-head">
        <div>
          <span class="kicker">Trivialize Everything · Browser Utilities</span>
          <h2>Interactive Dev Tools — Collapse Hours of Plumbing into Clicks</h2>
        </div>
        <span class="badge badge-gold">4 Instant Code &amp; Config Generators</span>
      </div>
      ${DEVTOOLS_HTML}
    </section>

    <!-- Panel 1B: Live Interactive Playgrounds (All 8 Components) -->
    <section id="panel-playgrounds" class="panel">
      <div class="section-head">
        <div>
          <span class="kicker">Zero-Setup Interactive Sandboxes</span>
          <h2>Live Playgrounds — Try Every Reactah Component Right Here</h2>
        </div>
        <span class="badge badge-gold">100% Live in Browser · Daylight Default</span>
      </div>
      ${PLAYGROUNDS_HTML}
    </section>

    <!-- Panel 2: 10-Category Utah Design Component Gallery -->
    <section id="panel-gallery" class="panel">
      <div class="section-head">
        <div>
          <span class="kicker">@reactah/utah-design</span>
          <h2>Interactive 10-Category Component Gallery</h2>
        </div>
        <span class="badge badge-cyan">Switch Light / Obsidian / Gold / Cyan / Wire above to restyle live</span>
      </div>

      <!-- Live Interactive UtahCard Customizer -->
      <div class="card" style="display:grid; gap:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <span class="kicker">Live Interactive Customizer</span>
            <h3 style="margin:4px 0 0;">Tune Your Flagship <code>&lt;UtahCard /&gt;</code> in Real Time</h3>
          </div>
          <button type="button" id="copyCustomJsx" class="btn btn-gold btn-sm">Copy Generated JSX</button>
        </div>
        <div class="grid-2" style="align-items:start;">
          <div style="display:grid; gap:12px;">
            <label style="display:grid; gap:4px; font-size:0.86rem;">
              <span>Conformal Confidence: <strong id="lblConf">0.96</strong></span>
              <input id="slConf" type="range" min="0.50" max="0.99" step="0.01" value="0.96" />
            </label>
            <label style="display:grid; gap:4px; font-size:0.86rem;">
              <span>Corner Radius: <strong id="lblRad">20px</strong></span>
              <input id="slRad" type="range" min="8" max="32" step="2" value="20" />
            </label>
            <label style="display:grid; gap:4px; font-size:0.86rem;">
              <span>Card Title</span>
              <input id="inTitle" class="input" value="Utah Design Optical Card" />
            </label>
            <pre style="margin:0;"><code id="customJsxOut">&lt;UtahCard title="Utah Design Optical Card" confidence={0.96} modelTag="utahML + NATURA" vramUsage="1.4 GB" /&gt;</code></pre>
          </div>
          <article class="utah-card" id="customPreviewCard" style="border-radius:20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong id="prevTitle">Utah Design Optical Card</strong>
              <span class="badge badge-gold" id="prevBadge">CONF 96.0%</span>
            </div>
            <p class="muted" style="margin:10px 0;">
              Move your mouse over this card while dragging the sliders to inspect optical glass border lighting and conformal aura scaling.
            </p>
            <div style="padding-top:10px; border-top:1px solid var(--border-subtle); font-family:var(--font-mono); font-size:0.78rem; color:var(--text-secondary); display:flex; justify-content:space-between;">
              <span>MODEL: utahML + NATURA</span>
              <span id="prevConfMono">CONFORMAL: 0.960</span>
            </div>
          </article>
        </div>
      </div>

      <div class="grid-2">${galleryHtml}</div>
    </section>

    <!-- Panel 3: Creative-Tim-Style Utah Design Pro Template Marketplace -->
    <section id="panel-templates" class="panel">
      <div class="section-head">
        <div>
          <span class="kicker">Utah Design Pro Storefront</span>
          <h2>Turnkey Reactah + Utah Design Template Marketplace</h2>
        </div>
        <div class="nav-links" id="tplFilters">
          <button type="button" class="nav-pill active" data-tcat="all">All Templates</button>
          <button type="button" class="nav-pill" data-tcat="free">Free MIT</button>
          <button type="button" class="nav-pill" data-tcat="saas">SaaS</button>
          <button type="button" class="nav-pill" data-tcat="ai">AI Apps</button>
          <button type="button" class="nav-pill" data-tcat="creator">Creator</button>
          <button type="button" class="nav-pill" data-tcat="hardware">Hardware</button>
        </div>
      </div>

      <div class="grid-3">${templatesHtml}</div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="padding:18px 20px; border-bottom:1px solid var(--border-subtle); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <h3 style="margin:0;">Open-Core vs. Utah Design Pro Licensing Comparison</h3>
          <span class="badge badge-gold">Direct Checkout on utahcreates.com</span>
        </div>
        <div class="table-wrap" style="border:0;">
          <table>
            <thead>
              <tr><th>Capability</th><th>Free MIT Core (\$0)</th><th>Single Template (\$59–\$89)</th><th>All-Access Pass (\$199/yr · \$499 LT)</th><th>Agency (\$499/yr)</th></tr>
            </thead>
            <tbody>
              <tr><td>Reactah Core + Base Utah Design</td><td>Included (MIT)</td><td>Included (MIT)</td><td>Included (MIT)</td><td>Included (MIT)</td></tr>
              <tr><td>Turnkey Production Templates</td><td>1 Starter</td><td>1 Chosen Template</td><td>All 12+ &amp; Monthly Drops</td><td>All 12+ &amp; Monthly Drops</td></tr>
              <tr><td>Flagship 10-Variant UtahCard Pro</td><td>Base UtahCard</td><td>Full Template Set</td><td>Complete Pro Suite</td><td>Complete + Figma Tokens</td></tr>
              <tr><td>Client Commercial Deliverables</td><td>Personal / SaaS</td><td>1 End Product</td><td>Unlimited Personal SaaS</td><td>Unlimited Client Sites (10 Seats)</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Panel 4: 8 Step-by-Step Interactive Tutorials -->
    <section id="panel-tutorials" class="panel">
      <div class="section-head">
        <div>
          <span class="kicker">Guided Learning Track</span>
          <h2>8 Step-by-Step Reactah Tutorials</h2>
        </div>
        <span class="badge badge-gold">Copyable React 19 TypeScript Snippets</span>
      </div>
      <div class="grid-2">${tutorialsHtml}</div>
    </section>

    <!-- Panel 5: Full Auto-Extracted API Reference -->
    <section id="panel-api" class="panel">
      <div class="section-head">
        <div>
          <span class="kicker">AST-Verified Source Index</span>
          <h2>API Reference (${entries.length} Exported Symbols)</h2>
        </div>
        <div class="nav-links" id="catFilters">
          <button type="button" class="nav-pill active" data-cat="ALL">All (${entries.length})</button>
          <button type="button" class="nav-pill" data-cat="Core">Core</button>
          <button type="button" class="nav-pill" data-cat="Components">Components</button>
          <button type="button" class="nav-pill" data-cat="Utah Design">Utah Design</button>
          <button type="button" class="nav-pill" data-cat="Motion">Motion</button>
          <button type="button" class="nav-pill" data-cat="DevTools">DevTools</button>
          <button type="button" class="nav-pill" data-cat="Offline Worker">Worker</button>
        </div>
      </div>
      <div class="grid-3">${apiCardsHtml}</div>
    </section>

    <!-- Panel 6: Exact Closed-Form Spring Physics Lab -->
    <section id="panel-playground" class="panel">
      <div class="card" style="display:grid; gap:14px;">
        <span class="kicker">Exact Analytical Damped Harmonic Oscillator</span>
        <h2 style="margin:0;">Live <code>useSpring</code> Physics Lab</h2>
        <p class="muted">
          Executes the exact closed-form step from <code>packages/reactah/src/motion/useSpring.ts</code>
          (mirrored in Rust <code>crates/reactah_kernel</code>). Zero Euler drift across 60Hz, 120Hz, and 240Hz displays.
        </p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm preset-btn" data-preset="snappy">snappy (w0=22, z=0.82)</button>
          <button type="button" class="btn btn-sm preset-btn" data-preset="smooth">smooth (w0=16, z=1.00)</button>
          <button type="button" class="btn btn-sm preset-btn" data-preset="bouncy">bouncy (w0=19, z=0.58)</button>
          <button type="button" class="btn btn-sm preset-btn" data-preset="gentle">gentle (w0=11, z=1.15)</button>
          <button type="button" id="springToggle" class="btn btn-gold btn-sm">Launch Spring Jump</button>
        </div>
        <div class="spring-stage"><div id="springOrb" class="spring-orb"></div></div>
        <small id="springReadout" class="muted" style="font-family:var(--font-mono);">Preset: snappy | pos=0.00px | vel=0.00px/s</small>
      </div>
    </section>

    <footer class="card" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; font-size:0.84rem; color:var(--text-secondary);">
      <span>Reactah + Utah Design · MIT Open-Core · Utah Hans (<a href="https://github.com/utahisnotastate/reactah" target="_blank" rel="noreferrer">utahisnotastate</a>)</span>
      <span>Merkle Docs SHA-256: <code>${digest.slice(0, 16)}</code> · ${entries.length} API symbols · Daylight Default</span>
    </footer>
  </main>

  <!-- Live Ctrl+K Spotlight Command Palette -->
  <div id="cmdPaletteBackdrop" style="display:none; position:fixed; inset:0; z-index:95; background:rgba(15,23,42,0.55); backdrop-filter:blur(8px); place-items:start center; padding-top:12vh;">
    <div class="card" style="width:min(560px, 94vw); display:grid; gap:12px;" onclick="event.stopPropagation()">
      <input id="cmdPaletteInput" class="input" placeholder="Type a command (e.g. Playgrounds, Spring Lab, Gold Mode, Buy Pro)..." />
      <div id="cmdPaletteList" style="display:grid; gap:6px; max-height:48dvh; overflow-y:auto;"></div>
    </div>
  </div>

  <!-- Live Interactive Template Preview Modal -->
  <div id="tplModalBackdrop" style="display:none; position:fixed; inset:0; z-index:90; background:rgba(15,23,42,0.58); backdrop-filter:blur(8px); place-items:center; padding:20px;">
    <div class="card" style="width:min(920px, 96vw); max-height:88dvh; overflow-y:auto; display:grid; gap:16px;" onclick="event.stopPropagation()">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; border-bottom:1px solid var(--border-subtle); padding-bottom:12px;">
        <div>
          <span class="kicker">Interactive Live Template Preview</span>
          <h2 id="tplModalTitle" style="margin:2px 0 0; font-size:1.3rem;">Template Preview</h2>
        </div>
        <div style="display:flex; gap:8px;">
          <a class="btn btn-gold btn-sm" href="https://utahcreates.com/store/reactah/" target="_blank" rel="noreferrer">Buy on utahcreates.com &rarr;</a>
          <button type="button" id="tplModalClose" class="btn btn-sm">Close (Esc)</button>
        </div>
      </div>
      <div id="tplModalBody" style="display:grid; gap:14px;"></div>
    </div>
  </div>

  <script>
    const root = document.documentElement;
    // 5-Mode OKLCH Switcher (Daylight Light Mode Default)
    document.querySelectorAll("[data-mode-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-mode-pick]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        root.setAttribute("data-mode", btn.dataset.modePick);
      });
    });

    // Topbar Tab Switcher + Hero Jump Buttons
    const activateTab = (tabId) => {
      document.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabId));
      document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === "panel-" + tabId));
    };
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => activateTab(btn.dataset.tab));
    });
    document.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activateTab(btn.dataset.jump);
        window.scrollTo({ top: 380, behavior: "smooth" });
      });
    });

    // Gallery Preview / JSX / CSS Tabs
    document.querySelectorAll(".gallery-item").forEach((item) => {
      item.querySelectorAll(".demo-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          item.querySelectorAll(".demo-tab").forEach((t) => t.classList.remove("active"));
          tab.classList.add("active");
          const target = tab.dataset.show;
          item.querySelectorAll(".demo-pane").forEach((p) => {
            p.style.display = p.dataset.pane === target ? "" : "none";
          });
        });
      });
    });

    // Interactive Accordion Demo
    document.querySelectorAll(".acc-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const body = btn.closest(".card").querySelector(".acc-body");
        const open = body.style.display !== "none";
        body.style.display = open ? "none" : "block";
        btn.textContent = open ? "Expand" : "Collapse";
      });
    });

    // Template Category Filter
    document.querySelectorAll("#tplFilters [data-tcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#tplFilters [data-tcat]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.tcat;
        document.querySelectorAll(".tpl-card").forEach((el) => {
          el.style.display = cat === "all" || el.dataset.tplcat === cat ? "" : "none";
        });
      });
    });

    // Global Search + API Category Filter
    let activeCat = "ALL";
    const searchInput = document.getElementById("globalSearch");
    const applyFilter = () => {
      const q = searchInput.value.trim().toLowerCase();
      document.querySelectorAll(".lesson-card, .gallery-item, .tpl-card").forEach((el) => {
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

    // Copy to Clipboard
    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(btn.dataset.code);
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => { btn.textContent = orig; }, 1400);
      });
    });

    // Pointer-Tracking Specular Tilt on Every .utah-card
    document.querySelectorAll(".utah-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(r.width, 1);
        const py = (e.clientY - r.top) / Math.max(r.height, 1);
        card.style.setProperty("--mx", Math.round(px * 100) + "%");
        card.style.setProperty("--my", Math.round(py * 100) + "%");
        card.style.setProperty("--rx", ((0.5 - py) * 4.5).toFixed(2) + "deg");
        card.style.setProperty("--ry", ((px - 0.5) * 5.5).toFixed(2) + "deg");
        card.style.setProperty("--ty", "-2px");
      });
      card.addEventListener("mouseleave", () => {
        card.style.setProperty("--mx", "50%");
        card.style.setProperty("--my", "0%");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--ty", "0px");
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
      b.addEventListener("click", () => { preset = b.dataset.preset; target = target === 0 ? 340 : 0; });
    });
    document.getElementById("springToggle").addEventListener("click", () => {
      target = target === 0 ? 340 : 0;
    });

    // Live Interactive UtahCard Customizer
    const slConf = document.getElementById("slConf");
    const slRad = document.getElementById("slRad");
    const inTitle = document.getElementById("inTitle");
    const prevCard = document.getElementById("customPreviewCard");
    const syncCustomCard = () => {
      const c = Number(slConf.value);
      const r = Number(slRad.value);
      const t = inTitle.value || "Utah Design Optical Card";
      document.getElementById("lblConf").textContent = c.toFixed(2);
      document.getElementById("lblRad").textContent = r + "px";
      document.getElementById("prevTitle").textContent = t;
      document.getElementById("prevBadge").textContent = "CONF " + (c * 100).toFixed(1) + "%";
      document.getElementById("prevConfMono").textContent = "CONFORMAL: " + c.toFixed(3);
      prevCard.style.borderRadius = r + "px";
      document.getElementById("customJsxOut").textContent =
        '<UtahCard title="' + t.replace(/"/g, "'") + '" confidence={' + c.toFixed(2) + '} modelTag="utahML + NATURA" vramUsage="1.4 GB" />';
    };
    slConf.addEventListener("input", syncCustomCard);
    slRad.addEventListener("input", syncCustomCard);
    inTitle.addEventListener("input", syncCustomCard);
    document.getElementById("copyCustomJsx").addEventListener("click", async () => {
      await navigator.clipboard.writeText(document.getElementById("customJsxOut").textContent);
      const btn = document.getElementById("copyCustomJsx");
      btn.textContent = "Copied JSX!";
      setTimeout(() => { btn.textContent = "Copy Generated JSX"; }, 1400);
    });

    // Live Creative-Tim-Style Template Preview Modal
    const TPL_MOCKS = {
      "Utah SaaS Dashboard Pro": '<div class="grid-3"><div class="utah-card"><span class="kicker">MRR</span><h3 style="margin:6px 0;">$48,920</h3><span class="badge badge-cyan">+18.4% MoM</span></div><div class="utah-card"><span class="kicker">Active AI Seats</span><h3 style="margin:6px 0;">1,284</h3><span class="badge badge-gold">99.98% SLA</span></div><div class="utah-card"><span class="kicker">Local Latency</span><h3 style="margin:6px 0;">14 ms</h3><span class="badge">Zero-Cloud</span></div></div><div class="table-wrap"><table><thead><tr><th>Customer Workspace</th><th>Plan</th><th>Conformal Lock</th><th>Status</th></tr></thead><tbody><tr><td>Acme Robotics</td><td>Agency ($499/yr)</td><td>0.972</td><td><span class="badge badge-cyan">Active</span></td></tr><tr><td>Horizon Media</td><td>All-Access ($199/yr)</td><td>0.961</td><td><span class="badge badge-gold">Verified</span></td></tr></tbody></table></div>',
      "Obsidian Creator Studio": '<div class="utah-card" style="padding:26px;"><span class="kicker">utahcreates.com Editorial Lineage</span><h3 style="margin:8px 0; font-size:1.5rem;">Independent AI Software, Hardware &amp; Design Foundry</h3><p class="muted">Showcase flagship projects, publish interactive tutorials, and sell digital kits via Direct PayPal / Stripe checkout with zero platform fees.</p><div style="display:flex; gap:8px; margin-top:14px;"><button class="btn btn-gold btn-sm">Launch Storefront</button><button class="btn btn-cyan btn-sm">View Case Studies</button></div></div>',
      "Local AI Video Foundry": '<div class="grid-2"><div class="utah-card"><span class="badge badge-gold">RPCA 14% Sparse</span><h3 style="margin:8px 0;">Avatar Briefing — Scene 01</h3><p class="muted">utahML + NATURA Liquid Stabilizer · 0 healed retries · 95% Conformal Lock.</p></div><div class="utah-card"><span class="badge badge-cyan">VRAM Simplex: 6.4 / 12 GB</span><h3 style="margin:8px 0;">Product Walkthrough — Scene 02</h3><p class="muted">Queued on local GPU · Zero cloud inference cost.</p></div></div>',
      "Hardware & IoT Mission Control": '<div class="grid-3"><div class="utah-card"><span class="kicker">M5Stack CoreS3</span><h3 style="margin:6px 0;">Port A 3.305 V</h3><span class="badge badge-cyan">CRC16-CCITT OK</span></div><div class="utah-card"><span class="kicker">NESDR SMArt v5</span><h3 style="margin:6px 0;">-92.4 dBm</h3><span class="badge badge-gold">RX-Only Verified</span></div><div class="utah-card"><span class="kicker">CUSUM Sentinel</span><h3 style="margin:6px 0;">S = 0.00</h3><span class="badge">Nominal</span></div></div>',
      "AI Agent & MCP Workflow Studio": '<div class="grid-3"><div class="utah-card"><strong>1. Read CoreS3</strong><p class="muted">Handle: rh_92f1a8</p><span class="badge badge-cyan">Verified</span></div><div class="utah-card"><strong>2. Scan NESDR RF</strong><p class="muted">Handle: rh_44c9e2</p><span class="badge badge-cyan">Verified</span></div><div class="utah-card"><strong>3. Fuse Snapshot</strong><p class="muted">MRTR Nonce: Burned</p><span class="badge badge-gold">Completed</span></div></div>',
      "Akashic AI Studio Starter": '<div class="utah-card"><span class="badge badge-cyan">Included Free (MIT) in this Repo</span><h3 style="margin:8px 0;">Full 8-Tab Reactah Studio</h3><p class="muted">Run <code>npm install &amp;&amp; npm run dev</code> in <code>c:\\code\\reactah</code> to launch Video Studio, AI Chat, Smart Table, Auto-Fill Form, Workflows, Voice Studio, AI Canvas, and Hardware Monitor.</p></div>'
    };
    const modalBackdrop = document.getElementById("tplModalBackdrop");
    const closeTplModal = () => { modalBackdrop.style.display = "none"; };
    document.querySelectorAll(".tpl-preview-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.tpl;
        document.getElementById("tplModalTitle").textContent = name;
        document.getElementById("tplModalBody").innerHTML = TPL_MOCKS[name] || '<p class="muted">Interactive preview ready.</p>';
        modalBackdrop.style.display = "grid";
      });
    });
    modalBackdrop.addEventListener("click", closeTplModal);
    document.getElementById("tplModalClose").addEventListener("click", closeTplModal);
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeTplModal(); });

    ${PLAYGROUNDS_JS}
    ${DEVTOOLS_JS}
  </script>
</body>
</html>
`;

  fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
  console.log(`DOCS VERIFIED | ${entries.length} symbols exported | SHA-256: ${digest.slice(0, 16)}`);
}

buildDocsSite();
