import React from "react";
import "reactah/styles/reactah.css";
import "@reactah/utah-design/styles/utah-design.css";
import { UtahCard } from "@reactah/utah-design";
import {
  CommandBar,
  ReactahApp,
  TabPages,
  createStore,
  useReactah,
  useStore,
  useUndo,
} from "reactah/core";
import {
  AICanvas,
  AIChatBox,
  AutoFillForm,
  HardwareMonitor,
  SmartSearchTable,
  VideoStudioList,
  VoiceRecorder,
  WorkflowBuilder,
} from "reactah/components";
import { ReactahDevTools } from "reactah/devtools";

type StudioTab = "video" | "chat" | "table" | "form" | "workflow" | "voice" | "canvas" | "hardware";

const studioStore = createStore("akashic-horizon-studio", {
  activeTab: "video" as StudioTab,
  projectTitle: "Akashic Horizon Studio",
});

function StudioWorkspace(): React.JSX.Element {
  const { theme, toggleTheme, notify } = useReactah();
  const activeTab = useStore(studioStore, (s) => s.activeTab);
  const title = useStore(studioStore, (s) => s.projectTitle);
  const history = useUndo(studioStore);

  return (
    <>
      <header
        className="rt-card"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "1.4rem" }}>Reactah — {title}</h1>
          <small style={{ color: "var(--rt-muted)" }}>
            Trivialize Everything — Bury the Complexity. Promote the Simplicity. Press Ctrl+K for Command Bar.
          </small>
        </div>

        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <span className="rt-badge">
            <span className="rt-dot-live" />
            Local Zero-Cloud
          </span>
          <button type="button" className="rt-btn" disabled={!history.canUndo} onClick={() => history.undo()}>
            Undo
          </button>
          <button type="button" className="rt-btn" disabled={!history.canRedo} onClick={() => history.redo()}>
            Redo
          </button>
          <button type="button" className="rt-btn" onClick={toggleTheme}>
            {theme === "dark" ? "Daylight Mode" : "OLED Dark"}
          </button>
        </div>
      </header>

      <CommandBar
        commands={[
          { id: "theme", label: "Toggle OLED Dark / Daylight Theme", run: toggleTheme },
          { id: "vid", label: "Jump to AI Video Studio", run: () => history.saveStep({ activeTab: "video" }) },
          { id: "chat", label: "Jump to Local AI Chat", run: () => history.saveStep({ activeTab: "chat" }) },
          { id: "canvas", label: "Open AI Sketch Canvas", run: () => history.saveStep({ activeTab: "canvas" }) },
          {
            id: "hw",
            label: "Open Bench Hardware Monitor (COM5 + NESDR)",
            run: () => history.saveStep({ activeTab: "hardware" }),
          },
        ]}
      />

      <UtahCard
        title="Utah Design — Akashic Horizon Optical Card"
        subtitle="Move your pointer across this card for directional gold/cyan specular edge-light & 3D elevation."
        modelTag="Reactah + utahML Local"
        confidence={0.964}
        vramUsage="1.4 GB / 12 GB"
        layout="split"
      >
        <p style={{ margin: 0, color: "var(--utah-muted)" }}>
          Companion design system to Reactah inspired by utahcreates.com — pure OKLCH perceptual tokens,
          container-query slots, and zero-cloud conformal telemetry.
        </p>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "flex-end" }}>
          <button type="button" className="rt-btn" onClick={() => history.saveStep({ activeTab: "video" })}>
            Open Video Studio
          </button>
          <button type="button" className="rt-btn" onClick={() => history.saveStep({ activeTab: "canvas" })}>
            Open AI Canvas
          </button>
        </div>
      </UtahCard>

      <TabPages
        activeTab={activeTab}
        onSelect={(tab) => history.saveStep({ activeTab: tab })}
        tabs={[
          { id: "video", label: "Video Studio", view: <VideoStudioList maxGpuMb={8192} qualityLock={0.95} /> },
          { id: "chat", label: "AI Chat", view: <AIChatBox /> },
          { id: "table", label: "Smart Table", view: <SmartSearchTable /> },
          {
            id: "form",
            label: "Auto-Fill Form",
            view: (
              <AutoFillForm
                fields={["projectName", "budget", "targetHardware"]}
                onDone={() => notify("Form extracted and verified locally!", "ok")}
              />
            ),
          },
          { id: "workflow", label: "Workflow Builder", view: <WorkflowBuilder /> },
          { id: "voice", label: "Voice Studio", view: <VoiceRecorder /> },
          { id: "canvas", label: "AI Canvas", view: <AICanvas /> },
          { id: "hardware", label: "Hardware Monitor", view: <HardwareMonitor pollMs={2000} /> },
        ]}
      />

      <ReactahDevTools stores={{ studio: studioStore }} />
    </>
  );
}

export default function App(): React.JSX.Element {
  return (
    <ReactahApp
      bridge={{
        url: "http://127.0.0.1:8723/mcp",
        token: import.meta.env.VITE_REACTAH_TOKEN ?? "dev-local-reactah-token",
      }}
    >
      <StudioWorkspace />
    </ReactahApp>
  );
}
