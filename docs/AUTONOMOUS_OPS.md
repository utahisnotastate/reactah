# Reactah — Autonomous Creation, Deployment & Maintenance Guide

This document defines the zero-touch automation pipelines that build, verify, deploy, and maintain **Reactah** (`https://github.com/utahisnotastate/reactah`).

## 1. Automated GitHub Actions Workflows

| Workflow | Trigger | What It Verifies & Publishes |
|---|---|---|
| `.github/workflows/ci.yml` | Every `push` and `pull_request` | Rebrand zero-leak guard, Rust `cargo test` + `clippy`, Python World-A math proofs, `reactah_engine.py`, `hardware_telemetry_worker.py`, FastAPI gateway `pytest`, TypeScript `typecheck`, Vite studio `build`, and `create-reactah-app` scaffolder smoke test |
| `.github/workflows/docs-autodeploy.yml` | Push to `main` or manual dispatch | Runs deterministic proofs, executes `gen_docs_from_source.mjs` twice to prove SHA-256 Merkle idempotence, and deploys `docs/dist` to GitHub Pages |
| `.github/workflows/release.yml` | Tag `v*.*.*` or manual dispatch | Runs full CI verification, packs `reactah`, `create-reactah-app`, and `reactah-cli` tarballs, and publishes a GitHub Release with SHA-256 checksums |
| `.github/workflows/maintenance.yml` | Weekly schedule (Sundays 06:00 UTC) | Re-runs math proofs, Rust tests, and docs Merkle drift check to guarantee bit-exact long-term stability |

## 2. Local-First Multi-AI Maintenance Loop

1. **Gemini Skill Mesh (`C:\code\geminiapi`)**: Run budget-capped (`$50/mo` hard ceiling) architectural reviews, tutorial copywriting, and QA sweeps using `python -m mesh run <skill>`.
2. **Local Ollama Fleet (`127.0.0.1:11434`)**: Use `qwen2.5-coder:14b` or `deepseek-r1:14b` for zero-cost PR review and optional live local chat in `server/reactah_gateway.py` (`REACTAH_OLLAMA_MODEL=qwen2.5-coder:14b`).
3. **Deterministic Zero-LLM Oracles**: Every change must pass `npm run verify:all` and Python/Rust differential tests before merging.
