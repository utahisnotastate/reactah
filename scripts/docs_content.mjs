// Rich structured content for the Reactah + Utah Design flagship documentation,
// 8-lesson tutorial track, 10-category component gallery, and Creative-Tim-style marketplace.

export const COMPARISON_ROWS = [
  {
    dim: "State Management",
    std: "Redux Toolkit / Zustand + manual localStorage + custom BroadcastChannel boilerplate",
    reactah: "createStore() + useStore() with built-in localStorage persistence & cross-tab sync",
    win: "Zero reducers; instant multi-tab sync in 3 lines",
  },
  {
    dim: "Undo / Redo History",
    std: "External immer patches or custom middleware stacks",
    reactah: "useUndo(store, limit) bounded O(1) history hook built into reactah/core",
    win: "1-line Undo/Redo for any AI studio or editor",
  },
  {
    dim: "Data Fetching & Cache",
    std: "TanStack Query + manual abort controllers + custom JSON-RPC wrappers",
    reactah: "useLiveFetch() private Stale-While-Revalidate hook wired to Path B MCP 2026-07-28",
    win: "Zero-cloud loopback caching with AbortSignal safety",
  },
  {
    dim: "AI Video & Media UI",
    std: "Build uploaders, progress polling, error boundaries & inspectors from scratch",
    reactah: "Drop-in <VideoStudioList /> / <DeepFakeVideoList /> + <AICanvas /> + <VoiceRecorder />",
    win: "RPCA delta compression + NATURA temporal lock + SafeBox",
  },
  {
    dim: "Form Security",
    std: "Plain form submits vulnerable to accidental or replayed agent writes",
    reactah: "<AutoFillForm /> with stateless MCP 2026-07-28 single-use MRTR confirmation nonces",
    win: "Fail-closed human-in-the-loop confirmation by default",
  },
  {
    dim: "Animation Physics",
    std: "Frame-dependent Euler integration that drifts between 60Hz and 240Hz monitors",
    reactah: "useSpring() exact closed-form analytical damped harmonic oscillator (JS + Rust)",
    win: "Identical trajectories across 60Hz, 120Hz & 240Hz (<1e-12 err)",
  },
  {
    dim: "Design System",
    std: "Heavy runtime CSS-in-JS (Emotion/MUI) or repetitive utility-class sprawl",
    reactah: "Utah Design (@reactah/utah-design): pure OKLCH Light-first optical glass + UtahCard",
    win: "5 switchable OKLCH modes, pointer specular bevels, CLS = 0",
  },
  {
    dim: "Offline & Hardware AI",
    std: "Cloud API keys required; manual WebSocket/serial plumbing",
    reactah: "cloud_required: false — offline trigram worker, optional Ollama, CoreS3 & NESDR bridge",
    win: "Runs 100% locally on 127.0.0.1 with zero API bills",
  },
];

export const TUTORIALS = [
  {
    id: "lesson-1",
    badge: "Lesson 1 · 2 min · Beginner",
    title: "30-Second Quick Start & <ReactahApp>",
    summary:
      "Scaffold a complete local-first React 19 + Utah Design application in seconds with Daylight Light Mode enabled by default.",
    code: `# 1. Scaffold a new Reactah project (5 zero-dependency templates)
npx create-reactah-app my-ai-app --template ai-studio
cd my-ai-app && npm install

# 2. Boot both Vite 6 UI and the local Path B MCP 2026-07-28 gateway
npm run dev:all

# 3. Verify your local environment (Node >= 20, cloud_required: false, HTTP 405 guard)
npx reactah doctor`,
    built:
      "You now have a running Vite 6 + React 19 app wrapped in <ReactahApp defaultTheme=\"light\"> with toast notifications, OKLCH themes, and a local loopback MCP bridge.",
  },
  {
    id: "lesson-2",
    badge: "Lesson 2 · 3 min · Core State",
    title: "Zero-Boilerplate State: createStore, useStore & useUndo",
    summary:
      "Replace Redux, Zustand, and manual persistence with a 3-line reactive store that auto-saves to localStorage and syncs live across tabs.",
    code: `import { createStore, useStore, useUndo } from "reactah/core";

const studioStore = createStore("my-studio", {
  projectTitle: "Utah AI Studio",
  activeTab: "video",
});

export function StudioHeader() {
  const title = useStore(studioStore, (s) => s.projectTitle);
  const history = useUndo(studioStore, 40);

  return (
    <header className="rt-card">
      <h1>{title}</h1>
      <button onClick={() => history.saveStep({ projectTitle: "Reactah v1.0" })}>Rename</button>
      <button disabled={!history.canUndo} onClick={() => history.undo()}>Undo</button>
      <button disabled={!history.canRedo} onClick={() => history.redo()}>Redo</button>
    </header>
  );
}`,
    built:
      "Open two browser tabs side by side: renaming the project updates both tabs instantly via BroadcastChannel, and Undo/Redo steps cleanly through bounded O(1) snapshots.",
  },
  {
    id: "lesson-3",
    badge: "Lesson 3 · 4 min · Video AI",
    title: "Local AI Video Studio (<VideoStudioList /> / <DeepFakeVideoList />)",
    summary:
      "Drop in a single component to render local AI video jobs backed by RPCA ADMM-SVT delta compression, NATURA temporal stabilization, and Split Conformal quality locks.",
    code: `import { DeepFakeVideoList } from "reactah/components";

export function VideoPage() {
  return (
    <DeepFakeVideoList
      maxGpuMb={8192}
      qualityLock={0.95}
      clips={[
        {
          id: "briefing-01",
          title: "Founder Briefing — Scene 01",
          sourceVideo: "local://clips/host_driver.mp4",
          avatarModel: "local://models/avatar_alpha.utahml",
        },
      ]}
    />
  );
}`,
    built:
      "You get a complete GPU-capped video job grid wrapped in <SafeBox>, live RPCA sparse delta ratios, provenance badges, and a spring-animated <SlideDrawer> JSON inspector.",
  },
  {
    id: "lesson-4",
    badge: "Lesson 4 · 4 min · Conversational AI",
    title: "Optimistic Local AI Chat (<AIChatBox /> + Optional Ollama)",
    summary:
      "Ship a zero-cloud chat interface with instant optimistic message previews, automatic rollback on error, and optional loopback Ollama integration.",
    code: `import { AIChatBox } from "reactah/components";

// Optional: connect your local Ollama model to server/reactah_gateway.py
// $env:REACTAH_OLLAMA_MODEL = "qwen2.5-coder:14b"
// uvicorn server.reactah_gateway:app --host 127.0.0.1 --port 8723

export function ChatPage() {
  return <AIChatBox />;
}`,
    built:
      "Messages appear immediately with optimistic previews, persist automatically across reloads, and roll back cleanly if the local gateway is unreachable.",
  },
  {
    id: "lesson-5",
    badge: "Lesson 5 · 3 min · Data & Offline AI",
    title: "Semantic Tables (<SmartSearchTable />) with Offline Fallback",
    summary:
      "Render sortable, AI-ranked data grids backed by private SWR caching and an automatic zero-download browser trigram fallback.",
    code: `import { SmartSearchTable } from "reactah/components";

export function RecordsPage() {
  return <SmartSearchTable />;
}`,
    built:
      "When the local gateway is online, rows rank via Gromov-Wasserstein alignment. When offline, SmartSearchTable seamlessly switches to local trigram cosine similarity with zero errors.",
  },
  {
    id: "lesson-6",
    badge: "Lesson 6 · 4 min · MCP Security",
    title: "Two-Step MRTR Confirmation Forms (<AutoFillForm />)",
    summary:
      "Turn messy pasted notes into structured JSON fields protected by stateless MCP 2026-07-28 single-use confirmation nonces.",
    code: `import { AutoFillForm } from "reactah/components";
import { useReactah } from "reactah/core";

export function IntakePage() {
  const { notify } = useReactah();
  return (
    <AutoFillForm
      fields={["projectName", "budget", "targetHardware"]}
      onDone={(extracted) => notify(\`Saved \${extracted.projectName}\`, "ok")}
    />
  );
}`,
    built:
      "The first submit requests a single-use SQLite WAL nonce (`input_required`). Typing CONFIRM commits the structured data and immediately burns the nonce to prevent replay attacks.",
  },
  {
    id: "lesson-7",
    badge: "Lesson 7 · 3 min · Physics Motion",
    title: "Exact Closed-Form Spring Physics (useSpring)",
    summary:
      "Animate modals, drawers, and cards using the exact analytical damped harmonic oscillator — mathematically identical at 60Hz, 120Hz, and 240Hz.",
    code: `import { useSpring } from "reactah/motion";

export function SpringBanner({ expanded }: { expanded: boolean }) {
  const scale = useSpring(expanded ? 1 : 0.94, "snappy");
  return (
    <div className="rt-card" style={{ transform: \`scale(\${scale})\` }}>
      Zero Euler integration drift across every refresh rate.
    </div>
  );
}`,
    built:
      "Test all four presets (`snappy`, `smooth`, `bouncy`, `gentle`) right inside the Spring Playground tab — honoring `prefers-reduced-motion` automatically.",
  },
  {
    id: "lesson-8",
    badge: "Lesson 8 · 5 min · Hardware & CI/CD",
    title: "Bench Hardware Telemetry (<HardwareMonitor />) & Auto-Deploy",
    summary:
      "Monitor read-only M5Stack CoreS3 Port A I2C (3.3V, CRC16-CCITT) and receive-only Nooelec NESDR SMArt v5 PSD floors, backed by automated GitHub Actions CI.",
    code: `import { HardwareMonitor, WorkflowBuilder } from "reactah/components";

export function BenchPage() {
  return (
    <>
      <HardwareMonitor pollMs={2000} />
      <WorkflowBuilder />
    </>
  );
}`,
    built:
      "Push to GitHub main and `.github/workflows/ci.yml` + `docs-autodeploy.yml` automatically verify Rust, Python, TypeScript, Merkle docs idempotence, and publish GitHub Pages.",
  },
];

export const GALLERY_ITEMS = [
  {
    id: "g-card",
    title: "1. Flagship <UtahCard />",
    tag: "Signature Component",
    desc: "Multi-layer optical glass with pointer-tracking gold/cyan specular edge-light, 3D tilt, conformal badge, and collapsible telemetry strip.",
    preview: `<article class="utah-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <strong>Optical Specular Card (Hover to Tilt)</strong>
        <span class="badge badge-gold">CONF 96.4%</span>
      </div>
      <p class="muted" style="margin-top:8px;">Replaces flat Material elevation with perceptual OKLCH glass and live conformal telemetry.</p>
      <div style="margin-top:12px; padding-top:10px; border-top:1px solid var(--border-subtle); font-family:var(--font-mono); font-size:0.76rem; color:var(--text-secondary); display:flex; justify-content:space-between;">
        <span>MODEL: utahML + NATURA</span><span>VRAM: 1.4 GB</span>
      </div>
    </article>`,
    jsx: `<UtahCard title="Optical Specular Card" modelTag="utahML + NATURA" confidence={0.964} vramUsage="1.4 GB">\n  <p>Perceptual OKLCH optical glass card.</p>\n</UtahCard>`,
    css: `.utah-card {\n  backdrop-filter: blur(20px) saturate(165%);\n  border-radius: 20px;\n  transform: perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry));\n}`,
  },
  {
    id: "g-buttons",
    title: "2. Buttons & Action Controls",
    tag: "5 Variants",
    desc: "Bullion Gold Primary, Telemetry Cyan, Optical Glass, Ghost, and Destructive buttons with spring press physics and zero width shift.",
    preview: `<div style="display:flex; gap:8px; flex-wrap:wrap;">
      <button type="button" class="btn btn-gold">Gold Primary</button>
      <button type="button" class="btn btn-cyan">Cyan Telemetry</button>
      <button type="button" class="btn">Optical Glass</button>
      <button type="button" class="btn btn-ghost">Ghost</button>
      <button type="button" class="btn btn-danger">Danger</button>
    </div>`,
    jsx: `<UtahButton variant="gold">Gold Primary</UtahButton>\n<UtahButton variant="cyan">Cyan Telemetry</UtahButton>\n<UtahButton variant="glass">Optical Glass</UtahButton>\n<UtahButton variant="danger">Danger</UtahButton>`,
    css: `.btn-gold { background: linear-gradient(135deg, var(--accent-primary), ...); }\n.btn:active { transform: scale(0.97); }`,
  },
  {
    id: "g-inputs",
    title: "3. Forms, Inputs & Search",
    tag: "Accessible Focus",
    desc: "Glass inputs with OKLCH focus rings, monospace token fields, and clean form spacing.",
    preview: `<div style="display:grid; gap:10px;">
      <input class="input" placeholder="Standard Utah Input (e.g. Project Name)" />
      <input class="input" style="font-family:var(--font-mono);" value="http://127.0.0.1:8723/mcp" readonly />
    </div>`,
    jsx: `<UtahInput label="Project Name" placeholder="Akashic Studio" />\n<UtahInput label="Local MCP Gateway" mono defaultValue="http://127.0.0.1:8723/mcp" />`,
    css: `.input:focus {\n  border-color: var(--accent-secondary);\n  box-shadow: 0 0 0 3px color-mix(in oklch, var(--accent-secondary) 24%, transparent);\n}`,
  },
  {
    id: "g-badges",
    title: "4. Badges & Live Status Dots",
    tag: "Telemetry Pills",
    desc: "High-contrast status badges for conformal locks, protocol versions, and hardware heartbeats.",
    preview: `<div style="display:flex; gap:8px; flex-wrap:wrap;">
      <span class="badge"><span class="dot"></span> Local Zero-Cloud</span>
      <span class="badge badge-gold">UTAH DESIGN PRO</span>
      <span class="badge badge-cyan">MCP 2026-07-28</span>
      <span class="badge">RPCA 14% Sparse</span>
      <span class="badge">CLS = 0</span>
    </div>`,
    jsx: `<UtahBadge tone="gold">UTAH DESIGN PRO</UtahBadge>\n<UtahBadge tone="cyan">MCP 2026-07-28</UtahBadge>`,
    css: `.badge-gold {\n  color: var(--accent-primary);\n  border-color: color-mix(in oklch, var(--accent-primary) 55%, transparent);\n}`,
  },
  {
    id: "g-metrics",
    title: "5. KPI Metric Tiles",
    tag: "<UtahMetricCard />",
    desc: "High-density numeric tiles pairing tabular metrics with delta pills and conformal confidence readouts.",
    preview: `<div class="grid-2" style="gap:10px;">
      <div class="utah-card" style="padding:14px;">
        <span class="kicker">Conformal Coverage</span>
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-top:6px;">
          <strong style="font-size:1.6rem;">95.4%</strong><span class="badge badge-cyan">+2.1%</span>
        </div>
      </div>
      <div class="utah-card" style="padding:14px;">
        <span class="kicker">Spring Drift</span>
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-top:6px;">
          <strong style="font-size:1.6rem;">0.00px</strong><span class="badge badge-gold">240Hz OK</span>
        </div>
      </div>
    </div>`,
    jsx: `<UtahMetricCard label="Conformal Coverage" value="95.4%" delta="+2.1%" confidence={0.954} />`,
    css: `.kicker { font-size: 0.74rem; letter-spacing: 0.1em; text-transform: uppercase; }`,
  },
  {
    id: "g-pricing",
    title: "6. Pricing Tier Cards",
    tag: "<UtahPricingCard />",
    desc: "Conversion-tuned SaaS & storefront cards with bullion-gold highlight bevels and clear feature lists.",
    preview: `<div class="utah-card" style="padding:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong>All-Access Pass</strong><span class="badge badge-gold">Most Popular</span>
      </div>
      <div style="margin:8px 0;"><strong style="font-size:1.7rem;">$199</strong> <span class="muted">/ year</span></div>
      <p class="muted" style="font-size:0.84rem;">All 12+ Reactah templates, 10 UtahCard variants, monthly drops.</p>
      <button type="button" class="btn btn-gold btn-sm" style="margin-top:10px;">Unlock All-Access</button>
    </div>`,
    jsx: `<UtahPricingCard tier="All-Access Pass" price="$199" cadence="/ year" highlighted features={["12+ Pro Templates", "10 UtahCard Variants", "Monthly Drops"]} />`,
    css: `/* Highlighted tier inherits --accent-primary gold specular border */`,
  },
  {
    id: "g-accordion",
    title: "7. Accordion Disclosures",
    tag: "<UtahAccordionCard />",
    desc: "Interactive expandable optical glass panels for FAQs, settings, and model logs (click to test!).",
    preview: `<div class="card" style="padding:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <strong>How does Reactah stay 100% zero-cloud?</strong>
        <button type="button" class="btn btn-sm acc-toggle">Expand</button>
      </div>
      <div class="acc-body" style="display:none; margin-top:10px; padding-top:10px; border-top:1px solid var(--border-subtle); color:var(--text-secondary); font-size:0.86rem;">
        Every gateway endpoint binds strictly to 127.0.0.1:8723 with SQLite WAL storage and an offline browser trigram worker fallback.
      </div>
    </div>`,
    jsx: `<UtahAccordionCard title="Zero-Cloud Architecture" summary="127.0.0.1 MCP + offline worker">\n  <p>Runs completely locally with zero cloud API fees.</p>\n</UtahAccordionCard>`,
    css: `/* Zero layout shift disclosure with clean hairline separator */`,
  },
  {
    id: "g-alerts",
    title: "8. Semantic Callout Alerts",
    tag: "<UtahAlert />",
    desc: "Accessible status banners for World-A mathematical proofs, hardware safety notices, and drift warnings.",
    preview: `<div style="display:grid; gap:8px;">
      <div style="padding:12px 14px; border-radius:12px; border:1px solid var(--accent-secondary); background:var(--bg-surface-solid);">
        <strong style="font-size:0.88rem;">World-A Verified</strong>
        <div class="muted" style="font-size:0.82rem;">Rust kernel (0 unsafe, 0 unwrap) + RPCA oracle (&lt;1e-12) passed.</div>
      </div>
      <div style="padding:12px 14px; border-radius:12px; border:1px solid var(--accent-primary); background:var(--bg-surface-solid);">
        <strong style="font-size:0.88rem;">Hardware Safety Lock</strong>
        <div class="muted" style="font-size:0.82rem;">CoreS3 Port A GPIO 2/1 (3.3V) &amp; NESDR SMArt v5 receive-only enforced.</div>
      </div>
    </div>`,
    jsx: `<UtahAlert tone="cyan" title="World-A Verified">Rust kernel + RPCA oracle passed.</UtahAlert>\n<UtahAlert tone="gold" title="Hardware Safety Lock">CoreS3 Port A 3.3V enforced.</UtahAlert>`,
    css: `/* OKLCH semantic borders remain WCAG AAA legible in both Daylight and Obsidian */`,
  },
  {
    id: "g-command",
    title: "9. Command Launcher Cards",
    tag: "<UtahCommandCard />",
    desc: "Keyboard-first action tiles with crisp monospace keycaps pairing directly with <CommandBar />.",
    preview: `<div class="utah-card" style="padding:14px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
      <div><strong>Open Spotlight Command Bar</strong><div class="muted" style="font-size:0.82rem;">Jump to any AI widget or toggle themes instantly.</div></div>
      <span class="btn btn-cyan btn-sm"><kbd>Ctrl+K</kbd></span>
    </div>`,
    jsx: `<UtahCommandCard title="Open Spotlight" description="Jump to any view" shortcut="Ctrl+K" onRun={openCmd} />`,
    css: `kbd { font-family: var(--font-mono); font-weight: 700; }`,
  },
  {
    id: "g-table",
    title: "10. Data Tables & Bento Grids",
    tag: "<SmartSearchTable />",
    desc: "Clean, high-density optical tables with sticky headers, monospace scores, and semantic badges.",
    preview: `<div class="table-wrap">
      <table>
        <thead><tr><th>Module</th><th>Engine</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td><code>reactah_kernel</code></td><td>Rust (0 unsafe)</td><td><span class="badge badge-cyan">PASS</span></td></tr>
          <tr><td><code>reactah_gateway</code></td><td>MCP 2026-07-28</td><td><span class="badge badge-gold">405 GUARD</span></td></tr>
        </tbody>
      </table>
    </div>`,
    jsx: `<SmartSearchTable />`,
    css: `.table-wrap { overflow-x: auto; border-radius: 14px; border: 1px solid var(--border-subtle); }`,
  },
];

export const TEMPLATES_CATALOG = [
  {
    name: "Akashic AI Studio Starter",
    cat: "free",
    catLabel: "Free MIT",
    price: "$0 · MIT",
    pages: "8 Tabs · 13 AI Widgets",
    desc: "Included in this repo! Complete Vite 6 + React 19 + UtahCard studio with Video, Chat, Smart Table, Auto-Fill Form, Workflows, Voice, Canvas & Hardware Monitor.",
    stack: ["React 19", "Utah Design", "MCP 2026-07-28"],
    cta: "Use Free Now",
    href: "https://github.com/utahisnotastate/reactah",
  },
  {
    name: "Utah SaaS Dashboard Pro",
    cat: "saas",
    catLabel: "SaaS",
    price: "$79 · Pro",
    pages: "24+ Pages · 60+ Blocks",
    desc: "Enterprise admin & AI ops control plane featuring bento KPIs, RBAC settings, billing screens, and sortable SmartSearchTable views.",
    stack: ["React 19", "UtahCard Pro", "5 OKLCH Modes"],
    cta: "Preview Pro Spec",
    href: "https://github.com/utahisnotastate/reactah/blob/main/docs/UTAH_DESIGN_STOREFRONT_PLAN.md",
  },
  {
    name: "Obsidian Creator Studio",
    cat: "creator",
    catLabel: "Creator",
    price: "$59 · Pro",
    pages: "12 Pages · Portfolio & Store",
    desc: "Inspired by utahcreates.com — editorial studio portfolio, case-study cards, and direct-checkout digital product vault.",
    stack: ["Editorial Glass", "Direct PayPal", "CLS = 0"],
    cta: "Preview Pro Spec",
    href: "https://github.com/utahisnotastate/reactah/blob/main/docs/UTAH_DESIGN_STOREFRONT_PLAN.md",
  },
  {
    name: "Local AI Video Foundry",
    cat: "ai",
    catLabel: "AI Apps",
    price: "$89 · Pro",
    pages: "14 Views · GPU Queue UI",
    desc: "Turnkey local video generation workbench built on <VideoStudioList />, <AICanvas />, VRAM simplex monitors, and slide-over clip inspectors.",
    stack: ["utahML", "NATURA LTC", "RPCA Engine"],
    cta: "Preview Pro Spec",
    href: "https://github.com/utahisnotastate/reactah/blob/main/docs/UTAH_DESIGN_STOREFRONT_PLAN.md",
  },
  {
    name: "Hardware & IoT Mission Control",
    cat: "hardware",
    catLabel: "Hardware",
    price: "$89 · Pro",
    pages: "10 HUDs · Live Telemetry",
    desc: "Bench observability suite for M5Stack CoreS3 Port A I2C (CRC16-CCITT), receive-only NESDR SMArt v5 PSD waterfall, and CUSUM drift alerts.",
    stack: ["CoreS3", "NESDR v5", "Rust Kernel"],
    cta: "Preview Pro Spec",
    href: "https://github.com/utahisnotastate/reactah/blob/main/docs/UTAH_DESIGN_STOREFRONT_PLAN.md",
  },
  {
    name: "AI Agent & MCP Workflow Studio",
    cat: "ai",
    catLabel: "AI Apps",
    price: "$89 · Pro",
    pages: "16 Views · Node Pipeline",
    desc: "Visual multi-agent orchestrator with <WorkflowBuilder />, MRTR confirmation modals, SQLite WAL handle inspection, and local Ollama chat.",
    stack: ["MCP 2026-07-28", "Ollama Local", "SQLite WAL"],
    cta: "Preview Pro Spec",
    href: "https://github.com/utahisnotastate/reactah/blob/main/docs/UTAH_DESIGN_STOREFRONT_PLAN.md",
  },
];
