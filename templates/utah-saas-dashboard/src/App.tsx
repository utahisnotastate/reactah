import React from "react";
import "reactah/styles/reactah.css";
import "@reactah/utah-design/styles/utah-design.css";
import {
  CommandBar,
  ReactahApp,
  TabPages,
  createStore,
  useReactah,
  useStore,
  useUndo,
} from "reactah/core";
import { AIChatBox, AutoFillForm, SmartSearchTable } from "reactah/components";
import { ReactahDevTools } from "reactah/devtools";
import {
  UtahAccordionCard,
  UtahAlert,
  UtahButton,
  UtahCard,
  UtahCommandCard,
  UtahMetricCard,
  UtahPricingCard,
} from "@reactah/utah-design";

type PageId = "overview" | "customers" | "ai-ops" | "billing";

const saasStore = createStore("utah-saas-dashboard", {
  page: "overview" as PageId,
  workspaceName: "Acme AI Operations",
});

function DashboardShell(): React.JSX.Element {
  const { theme, toggleTheme, notify } = useReactah();
  const page = useStore(saasStore, (s) => s.page);
  const workspaceName = useStore(saasStore, (s) => s.workspaceName);
  const history = useUndo(saasStore);

  return (
    <>
      <header
        className="rt-card"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "1.35rem" }}>{workspaceName}</h1>
          <small style={{ color: "var(--rt-muted)" }}>
            Utah SaaS Dashboard · Trivialize Everything — Bury the Complexity, Promote the Simplicity.
          </small>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <UtahButton variant="glass" disabled={!history.canUndo} onClick={() => history.undo()}>
            Undo
          </UtahButton>
          <UtahButton variant="cyan" onClick={toggleTheme}>
            {theme === "light" ? "Obsidian Dark" : "Daylight Light"}
          </UtahButton>
          <UtahButton
            variant="gold"
            onClick={() => notify("Exported local snapshot with zero cloud calls.", "ok")}
          >
            Export Snapshot
          </UtahButton>
        </div>
      </header>

      <CommandBar
        commands={[
          { id: "ov", label: "Jump to Executive Overview", run: () => history.saveStep({ page: "overview" }) },
          { id: "cu", label: "Jump to Semantic Customer Table", run: () => history.saveStep({ page: "customers" }) },
          { id: "ai", label: "Jump to Local AI Ops Assistant", run: () => history.saveStep({ page: "ai-ops" }) },
          { id: "bi", label: "Jump to Billing & License Tiers", run: () => history.saveStep({ page: "billing" }) },
          { id: "th", label: "Toggle Daylight Light / Obsidian Dark", run: toggleTheme },
        ]}
      />

      <TabPages
        activeTab={page}
        onSelect={(next) => history.saveStep({ page: next })}
        tabs={[
          {
            id: "overview",
            label: "Executive Overview",
            view: (
              <div style={{ display: "grid", gap: "16px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
                  <UtahMetricCard label="Monthly Revenue" value="$48,920" delta="+18.4%" confidence={0.97} />
                  <UtahMetricCard label="Active AI Seats" value="1,284" delta="+112" confidence={0.95} />
                  <UtahMetricCard label="Local Latency" value="14 ms" delta="Zero-Cloud" confidence={0.99} />
                  <UtahMetricCard label="Conformal SLA" value="96.4%" delta="Verified" confidence={0.964} />
                </div>

                <UtahCard
                  title="AI Operations Command Deck"
                  subtitle="Powered by Reactah + Utah Design — Daylight-first OKLCH optical glass"
                  modelTag="Reactah MCP 2026-07-28"
                  confidence={0.964}
                  vramUsage="1.4 GB / 12 GB"
                  layout="split"
                >
                  <p style={{ margin: 0, color: "var(--utah-muted)" }}>
                    Every KPI, search table, AI assistant, and MRTR form runs 100% locally on 127.0.0.1
                    with automatic BroadcastChannel cross-tab sync and bounded Undo/Redo.
                  </p>
                  <UtahCommandCard
                    title="Open Command Palette"
                    description="Jump anywhere instantly"
                    shortcut="Ctrl+K"
                    onRun={() => notify("Press Ctrl+K anywhere to open the Spotlight Command Bar.", "info")}
                  />
                </UtahCard>

                <UtahAlert tone="cyan" title="World-A Verified Production Template">
                  Built with zero-unsafe Rust kernel invariants, exact closed-form spring physics, and Daylight Light Mode default.
                </UtahAlert>

                <UtahAccordionCard
                  title="How do I connect my local Ollama model?"
                  summary="Set REACTAH_OLLAMA_MODEL before starting server/reactah_gateway.py"
                >
                  <pre style={{ margin: 0, fontSize: "0.82rem" }}>
                    $env:REACTAH_OLLAMA_MODEL = &quot;qwen2.5-coder:14b&quot;{"\n"}
                    uvicorn server.reactah_gateway:app --host 127.0.0.1 --port 8723
                  </pre>
                </UtahAccordionCard>
              </div>
            ),
          },
          {
            id: "customers",
            label: "Customers & Records",
            view: <SmartSearchTable />,
          },
          {
            id: "ai-ops",
            label: "AI Ops & MRTR Intake",
            view: (
              <div style={{ display: "grid", gap: "16px" }}>
                <AIChatBox />
                <AutoFillForm
                  fields={["customerName", "planTier", "seatCount"]}
                  onDone={() => notify("Customer intake verified with single-use MRTR nonce!", "ok")}
                />
              </div>
            ),
          },
          {
            id: "billing",
            label: "Billing & Plans",
            view: (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
                <UtahPricingCard
                  tier="Single Template"
                  price="$79"
                  cadence="one-time"
                  features={["Full React 19 + TypeScript source", "Daylight-first OKLCH tokens", "12 months updates"]}
                  ctaLabel="Buy Single ($79)"
                  onSelect={() => window.open("https://utahcreates.com/store/reactah/", "_blank")}
                />
                <UtahPricingCard
                  tier="All-Access Pass"
                  price="$199"
                  cadence="/ 12 months"
                  highlighted
                  features={["All 12+ Pro Templates", "Complete 10-Variant UtahCard Suite", "Monthly template drops"]}
                  ctaLabel="Get All-Access ($199)"
                  onSelect={() => window.open("https://utahcreates.com/store/reactah/", "_blank")}
                />
                <UtahPricingCard
                  tier="Agency Commercial"
                  price="$499"
                  cadence="/ 12 months"
                  features={["Up to 10 developer seats", "Unlimited client deliverables", "Priority engineering support"]}
                  ctaLabel="Get Agency ($499)"
                  onSelect={() => window.open("https://utahcreates.com/store/reactah/", "_blank")}
                />
              </div>
            ),
          },
        ]}
      />

      <ReactahDevTools stores={{ saas: saasStore }} />
    </>
  );
}

export default function App(): React.JSX.Element {
  return (
    <ReactahApp
      defaultTheme="light"
      bridge={{
        url: "http://127.0.0.1:8723/mcp",
        token: import.meta.env.VITE_REACTAH_TOKEN ?? "dev-local-reactah-token",
      }}
    >
      <DashboardShell />
    </ReactahApp>
  );
}
