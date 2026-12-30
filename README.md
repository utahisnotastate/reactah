# Reactah — Golden Master Akashic Horizon Edition

[![CI](https://github.com/utahisnotastate/reactah/actions/workflows/ci.yml/badge.svg)](https://github.com/utahisnotastate/reactah/actions/workflows/ci.yml)
[![Auto-Docs](https://github.com/utahisnotastate/reactah/actions/workflows/docs-autodeploy.yml/badge.svg)](https://utahisnotastate.github.io/reactah/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://github.com/utahisnotastate/reactah)

> **"Trivialize Everything."** — *Bury the Complexity. Promote the Simplicity.*

**Reactah** is a local-first, zero-cloud React 19 UI framework paired with **Utah Design (`@reactah/utah-design`)** — Daylight-first OKLCH optical glass styling inspired by `utahcreates.com` — designed so anyone can build production AI applications in minutes using beginner-friendly components (`<VideoStudioList />` / `<DeepFakeVideoList />`, `<AIChatBox />`, `<SmartSearchTable />`, `<AutoFillForm />`, `<WorkflowBuilder />`, `<VoiceRecorder />`, `<HardwareMonitor />`, `<AICanvas />`, and `<UtahCard />`), backed by deterministic World-A mathematical physics, a zero-unsafe Rust kernel (`crates/reactah_kernel`), and a stateless Path B MCP `2026-07-28` local gateway.

- **Live Interactive Docs, 8 Tutorials, Utah Design Gallery & Template Previews**: [utahisnotastate.github.io/reactah](https://utahisnotastate.github.io/reactah/)
- **GitHub Releases & Tarballs**: [github.com/utahisnotastate/reactah/releases](https://github.com/utahisnotastate/reactah/releases)
- **Utah Design Pro Storefront Blueprint**: [docs/UTAH_DESIGN_STOREFRONT_PLAN.md](docs/UTAH_DESIGN_STOREFRONT_PLAN.md)

---

## 30-Second Quick Start

```bash
# 1. Scaffold a new Reactah app (5 templates: ai-studio, video-app, chat-bot, hardware-hud, minimal)
node packages/create-reactah-app/bin/create-reactah-app.mjs my-ai-app --template ai-studio

# 2. Or install and run the included Akashic Horizon Studio monorepo
npm install
npm run build
npm run dev
```

### Boot the Local Path B MCP Gateway (Optional — Zero Cloud Required)

```bash
pip install -r server/requirements.txt
uvicorn server.reactah_gateway:app --host 127.0.0.1 --port 8723
```

---

## Beginner-First API Surface

| What You Write | What Runs Under the Hood |
|---|---|
| `createStore(name, init)` + `useStore(store, pick)` | Zero-boilerplate reactive store with `localStorage` persistence + `BroadcastChannel` cross-tab sync |
| `useUndo(store)` | 1-line bounded Undo/Redo history stack |
| `useLiveFetch(key, tool, args)` | Private Stale-While-Revalidate data loader over Path B MCP `2026-07-28` |
| `useSpring(target, preset)` | Exact closed-form analytical damped harmonic oscillator (60Hz == 120Hz == 240Hz, zero Euler drift) |
| `<VideoStudioList />` / `<DeepFakeVideoList />` | Local AI video synthesis with RPCA ADMM-SVT delta compression, NATURA Liquid Time-Constant stabilization, and Split Conformal quality lock |
| `<AIChatBox />` | Optimistic-preview local AI chat with automatic rollback and optional local Ollama integration |
| `<SmartSearchTable />` | Gromov-Wasserstein aligned semantic table with offline WebGPU/CPU trigram fallback |
| `<AutoFillForm />` | Messy notes → structured fields with stateless MCP `2026-07-28` MRTR single-use confirmation nonces |
| `<HardwareMonitor />` | Read-only World-A bench monitor for M5Stack CoreS3 Port A I2C (3.3V, CRC16-CCITT) & Nooelec NESDR SMArt v5 PSD floor |
| `<ReactahDevTools />` | Floating OLED live state inspector (`Ctrl+Shift+U`, auto-stripped in production) |

---

## Monorepo Layout

```text
reactah/
├── crates/reactah_kernel/          # Rust #![forbid(unsafe_code)] ConformalGate, CUSUM, VRAM Simplex, Exact Spring
├── packages/reactah/               # React 19 UI framework (core, 13 components, spring motion, OKLCH CSS, DevTools, WebGPU worker)
├── packages/create-reactah-app/    # Zero-dependency 5-template project scaffolder
├── packages/reactah-cli/           # CLI: reactah dev | add | doctor | docs
├── apps/akashic-studio/            # Full Vite 6 + React 19 Studio showcase app
├── server/                         # Path B MCP 2026-07-28 gateway, RPCA+NATURA engine, CoreS3/NESDR hardware bridge
├── scripts/                        # Deterministic World-A math verifier, AST docs generator, rebrand guard
├── docs/                           # Auto-generated API reference, Autonomous Ops blueprint, & interactive tutorial site
└── .github/workflows/              # Autonomous CI, GitHub Pages auto-deploy, Release, and Weekly Maintenance
```

---

## Deterministic Verification (Zero-LLM CI)

```bash
# Run all World-A math & physics proofs
python scripts/verify_all_math.py

# Verify RPCA differential oracle & NATURA liquid cell
python server/reactah_engine.py

# Verify CoreS3 CRC16-CCITT ring buffer & NESDR SMArt v5 PSD floor
python server/hardware_telemetry_worker.py

# Run zero-unsafe Rust kernel tests
cargo test --manifest-path crates/reactah_kernel/Cargo.toml

# Generate Merkle-verified interactive documentation & tutorial site
npm run docs
```

---

## World-A Epistemic & Hardware Safety

- `cloud_required: false` — Runs 100% locally on `127.0.0.1`.
- M5Stack CoreS3 external I2C strictly isolated to Port A (`GPIO 2` SDA / `GPIO 1` SCL, 3.3V logic).
- Nooelec NESDR SMArt v5 strictly receive-only (`100 kHz – 1.75 GHz`).
- MIT Licensed — Sovereign IP of Utah Hans (`utahisnotastate`).
