# Reactah — Golden Master Akashic Horizon Docs

> *"Trivialize Everything. Bury the Complexity. Promote the Simplicity."* — Auto-generated directly from source AST.

## Quick Start (30 Seconds)

```bash
npx create-reactah-app my-ai-app --template ai-studio
cd my-ai-app && npm install && npm run dev:all
```

## Auto-Extracted API Reference

| Symbol | Category | Source File | Description |
| :--- | :--- | :--- | :--- |
| `advanceSpringExact` | Motion | `packages/reactah/src/motion/useSpring.ts` | Exact closed-form analytical damped harmonic oscillator step. Unconditionally stable at 60Hz, 120Hz, and 240Hz (zero Euler drift). Complexity: Time O(1), Space O(1). |
| `AICanvas` | Components | `packages/reactah/src/components/index.tsx` | Interactive local AI sketch & prompt canvas with spring-animated brush preview. |
| `AIChatBox` | Components | `packages/reactah/src/components/index.tsx` | Drop-in local AI chatbox with optimistic previews, auto-saved history, and safe rollback. |
| `AutoFillForm` | Components | `packages/reactah/src/components/index.tsx` | Paste messy notes -> auto-filled structured fields with stateless MCP 2026-07-28 MRTR confirmation. |
| `CommandBar` | Core | `packages/reactah/src/core/reactahCore.tsx` | Ctrl+K / Cmd+K Spotlight Command Palette powered by exact analytical spring motion. Complexity: Time O(C) command filtering, Space O(C). |
| `createStore` | Core | `packages/reactah/src/core/reactahCore.tsx` | Local Path B MCP 2026-07-28 URL (default: http://127.0.0.1:8723/mcp) */ url: string; token: string; } export interface ReactahStore<T extends Record<string, unknown>> { get: () => T; set: (patch: Partial<T> \| ((prev: T) => Partial<T>)) => void; /** Runs an async AI action with in |
| `DeepFakeVideoList` | Components | `packages/reactah/src/components/index.tsx` | Beginner alias for VideoStudioList matching the requested DeepFakeVideoList API. |
| `embedTrigram` | Offline Worker | `packages/reactah/src/workers/localAiWorker.ts` | Deterministic hashed trigram vectorizer for instant zero-download offline browser fallback. Complexity: Time O(\|text\|), Space O(128). |
| `HardwareMonitor` | Components | `packages/reactah/src/components/index.tsx` | Read-only World-A bench hardware monitor for CoreS3 COM5 Port A I2C (3.3V CRC16) & NESDR SMArt v5. |
| `LoadingShimmer` | Components | `packages/reactah/src/components/index.tsx` | Animated shimmer placeholder skeleton for local AI loading states. |
| `McpAppSurface` | Components | `packages/reactah/src/components/index.tsx` | Sandboxed host for MCP Apps (io.modelcontextprotocol/ui) without allow-same-origin escalation. |
| `PopModal` | Components | `packages/reactah/src/components/index.tsx` | Spring-animated modal dialog with Escape key & backdrop dismiss. |
| `rankLocalDocuments` | Offline Worker | `packages/reactah/src/workers/localAiWorker.ts` | Ranks documents locally using cosine similarity over deterministic trigram vectors. Complexity: Time O(D * \|text\| + D log D), Space O(D). |
| `ReactahApp` | Core | `packages/reactah/src/core/reactahCore.tsx` | One-tag root wrapper for every Reactah app. Sets up OKLCH dark/light theme, local Path B MCP 2026-07-28 bridge, and animated ToastStack. |
| `ReactahDevTools` | DevTools | `packages/reactah/src/devtools/ReactahDevTools.tsx` | Drop-in floating OLED inspector overlay toggled with Ctrl+Shift+U. Set `allowInProd` to true for live showcase sites (e.g. utahcreates.com). Complexity: Time O(S + I) where S = stores, I = mounted islands. |
| `SafeBox` | Components | `packages/reactah/src/components/index.tsx` | Beginner-friendly ErrorBoundary so one buggy AI widget never white-screens your app. |
| `SlideDrawer` | Components | `packages/reactah/src/components/index.tsx` | Spring-animated side drawer for inspectors, model settings, or job logs. |
| `SmartSearchTable` | Components | `packages/reactah/src/components/index.tsx` | Local AI-ranked, sortable data grid backed by Gromov-Wasserstein alignment, private SWR caching, and zero-download offline trigram fallback when the local gateway is stopped. |
| `TabPages` | Core | `packages/reactah/src/core/reactahCore.tsx` | Keep-alive page switcher that preserves mounted AI state and buffers across tab changes. Complexity: Time O(R) where R = tab count, Space O(R). |
| `useLiveFetch` | Core | `packages/reactah/src/core/reactahCore.tsx` | Baked-in private Stale-While-Revalidate data loader (replaces TanStack Query). Complexity: Time O(1) cache lookup, Space O(K) cached keys. |
| `useReactah` | Core | `packages/reactah/src/core/reactahCore.tsx` | Accesses Reactah theme controls, toast notifications, and the local Path B MCP bridge. Complexity: Time O(1), Space O(1). |
| `useSpring` | Motion | `packages/reactah/src/motion/useSpring.ts` | Beginner-friendly 1-line spring animation hook honoring prefers-reduced-motion. Complexity: Time O(1) per animation frame, Space O(1). |
| `useStore` | Core | `packages/reactah/src/core/reactahCore.tsx` | Reads a reactive slice from any ReactahStore without unnecessary re-renders. Complexity: Time O(1), Space O(1). |
| `useUndo` | Core | `packages/reactah/src/core/reactahCore.tsx` | Adds 1-line bounded Undo / Redo history to any ReactahStore. Complexity: Time O(1) per undo/redo, Space O(limit * \|T\|). |
| `UtahAccordionCard` | Utah Design | `packages/utah-design/src/components/UtahPrimitives.tsx` | Expandable optical glass accordion card with smooth disclosure state and zero layout jump. |
| `UtahAlert` | Utah Design | `packages/utah-design/src/components/UtahPrimitives.tsx` | Semantic callout banner for World-A verified states, warnings, and info notices. |
| `UtahBadge` | Utah Design | `packages/utah-design/src/components/UtahCard.tsx` | Cyber-editorial bullion-gold or telemetry-cyan badge from Utah Design. |
| `UtahBentoCard` | Utah Design | `packages/utah-design/src/components/UtahPrimitives.tsx` | Container-query responsive Bento Grid card that automatically adapts between stack and split layouts. |
| `UtahButton` | Utah Design | `packages/utah-design/src/components/UtahPrimitives.tsx` | Multi-variant Utah Design button (gold bullion primary, cyan telemetry, optical glass, ghost, or danger). |
| `UtahCard` | Utah Design | `packages/utah-design/src/components/UtahCard.tsx` | Flagship Utah Design multi-layer optical glass card with directional gold/cyan specular edge-light, conformal confidence aura, pointer-reactive 3D elevation, container-query slots, and collapsible telemetry strip. |
| `UtahCommandCard` | Utah Design | `packages/utah-design/src/components/UtahPrimitives.tsx` | Interactive quick-action command launcher card with keyboard shortcut keycap. |
| `UtahInput` | Utah Design | `packages/utah-design/src/components/UtahPrimitives.tsx` | Optical glass text input with optional label and monospace telemetry styling. |
| `UtahMetricCard` | Utah Design | `packages/utah-design/src/components/UtahPrimitives.tsx` | High-density KPI metric card with delta pill and conformal confidence readout. |
| `UtahPricingCard` | Utah Design | `packages/utah-design/src/components/UtahPrimitives.tsx` | High-conversion SaaS / template storefront pricing card with bullion-gold recommended bevel. |
| `VideoStudioList` | Components | `packages/reactah/src/components/index.tsx` | Drop-in local AI video generation list with RPCA compression, NATURA flicker smoothing, and Conformal checks. Complexity: Time O(J) where J = clips.length, Space O(J). |
| `VoiceRecorder` | Components | `packages/reactah/src/components/index.tsx` | Local click-to-record speech-to-text widget with Causal Cepstral Hilbert noise cleanup. |
| `WorkflowBuilder` | Components | `packages/reactah/src/components/index.tsx` | Multi-step local agent pipeline runner with deterministic ordering and opaque SQLite handle chaining. |
