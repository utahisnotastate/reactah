#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const TEMPLATES = {
  "ai-studio": {
    desc: "Full Akashic Horizon studio (Video, Chat, Smart Table, Form, Workflows, Voice, Hardware, Canvas)",
    imports:
      "AICanvas, AIChatBox, AutoFillForm, HardwareMonitor, SmartSearchTable, VideoStudioList, VoiceRecorder, WorkflowBuilder",
    defaultTab: "video",
  },
  "video-app": {
    desc: "Local AI video & avatar studio powered by utahML + NATURA",
    imports: "VideoStudioList",
    defaultTab: "video",
  },
  "chat-bot": {
    desc: "Fast local AI chat + Command Bar + auto-saved history",
    imports: "AIChatBox",
    defaultTab: "chat",
  },
  "hardware-hud": {
    desc: "World-A bench telemetry dashboard for M5Stack CoreS3 COM5 & NESDR SMArt v5",
    imports: "HardwareMonitor, WorkflowBuilder",
    defaultTab: "hardware",
  },
  minimal: {
    desc: "Clean starter with baked-in createStore, useUndo, and OKLCH OLED theme",
    imports: "AIChatBox",
    defaultTab: "chat",
  },
};

function parseArgs(argv) {
  let projectName = "";
  let template = "ai-studio";
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if ((arg === "--template" || arg === "-t") && argv[i + 1]) {
      template = argv[++i];
    } else if (arg === "--help" || arg === "-h") {
      return { help: true, projectName, template };
    } else if (!arg.startsWith("-") && !projectName) {
      projectName = arg;
    }
  }
  return { help: false, projectName: projectName || "my-reactah-app", template };
}

function scaffold(targetDir, projectName, templateKey) {
  const tpl = TEMPLATES[templateKey];
  if (!tpl) {
    console.error(`Unknown template "${templateKey}". Choose from: ${Object.keys(TEMPLATES).join(", ")}`);
    process.exit(1);
  }
  if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
    console.error(`Directory "${targetDir}" already exists and is not empty.`);
    process.exit(1);
  }

  const localToken = `rh_${crypto.randomBytes(24).toString("hex")}`;
  for (const d of ["src", "server", "public"]) {
    fs.mkdirSync(path.join(targetDir, d), { recursive: true });
  }
  const write = (rel, content) => fs.writeFileSync(path.join(targetDir, rel), content, "utf8");

  write(
    "package.json",
    JSON.stringify(
      {
        name: projectName,
        version: "0.1.0",
        private: true,
        type: "module",
        scripts: {
          dev: "vite --host 127.0.0.1 --port 5173",
          "dev:all": "reactah dev",
          build: "tsc -b && vite build",
          doctor: "reactah doctor",
        },
        dependencies: {
          react: "^19.0.0",
          "react-dom": "^19.0.0",
          reactah: "^1.0.0",
        },
        devDependencies: {
          "@types/react": "^19.0.0",
          "@types/react-dom": "^19.0.0",
          "@vitejs/plugin-react": "^4.4.0",
          "reactah-cli": "^1.0.0",
          typescript: "^5.8.0",
          vite: "^6.2.0",
        },
      },
      null,
      2
    ) + "\n"
  );

  write(
    "tsconfig.json",
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          module: "ESNext",
          moduleResolution: "Bundler",
          jsx: "react-jsx",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ["src"],
      },
      null,
      2
    ) + "\n"
  );

  write(
    "vite.config.ts",
    `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: "127.0.0.1", port: 5173 },
});
`
  );

  write(
    "index.html",
    `<!doctype html>
<html lang="en" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName} — Reactah</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`
  );

  write(
    "src/main.tsx",
    `import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Missing #root mount element.");
createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`
  );

  const primaryView =
    templateKey === "video-app"
      ? `<VideoStudioList maxGpuMb={8192} qualityLock={0.95} />`
      : templateKey === "hardware-hud"
        ? `<HardwareMonitor pollMs={2000} />`
        : `<AIChatBox />`;

  write(
    "src/App.tsx",
    `import React from "react";
import "reactah/styles/reactah.css";
import { ReactahApp, createStore, useReactah, useStore, useUndo } from "reactah/core";
import { ${tpl.imports} } from "reactah/components";
import { ReactahDevTools } from "reactah/devtools";

const appStore = createStore("${projectName}-store", {
  title: "${projectName}",
  activeView: "${tpl.defaultTab}",
});

function MainView(): React.JSX.Element {
  const { theme, toggleTheme } = useReactah();
  const title = useStore(appStore, (s) => s.title);
  const history = useUndo(appStore);

  return (
    <>
      <header className="rt-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "1.35rem" }}>{title}</h1>
          <small style={{ color: "var(--rt-muted)" }}>Built with Reactah — Zero-Cloud Local AI</small>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button type="button" className="rt-btn" disabled={!history.canUndo} onClick={() => history.undo()}>
            Undo
          </button>
          <button type="button" className="rt-btn" onClick={toggleTheme}>
            {theme === "dark" ? "Daylight" : "OLED Dark"}
          </button>
        </div>
      </header>
      ${primaryView}
      <ReactahDevTools stores={{ app: appStore }} />
    </>
  );
}

export default function App(): React.JSX.Element {
  return (
    <ReactahApp
      bridge={{
        url: "http://127.0.0.1:8723/mcp",
        token: import.meta.env.VITE_REACTAH_TOKEN ?? "",
      }}
    >
      <MainView />
    </ReactahApp>
  );
}
`
  );

  write(".env.local", `VITE_REACTAH_TOKEN=${localToken}\nREACTAH_MCP_TOKEN=${localToken}\n`);
  write(".gitignore", "node_modules/\ndist/\n.env.local\n*.sqlite3*\n");
  write(
    "sku_manifest.json",
    JSON.stringify(
      {
        project: projectName,
        template: templateKey,
        framework: "reactah",
        cloud_required: false,
        mcp_spec: "2026-07-28",
        loopback_gateway: "http://127.0.0.1:8723/mcp",
      },
      null,
      2
    ) + "\n"
  );

  console.log(`Created "${projectName}" using Reactah (${templateKey}) -> ${targetDir}`);
}

const parsed = parseArgs(process.argv.slice(2));
if (parsed.help) {
  console.log("Usage: npx create-reactah-app <project-name> [--template ai-studio|video-app|chat-bot|hardware-hud|minimal]");
  for (const [k, v] of Object.entries(TEMPLATES)) {
    console.log(`  ${k.padEnd(14)} ${v.desc}`);
  }
  process.exit(0);
}
scaffold(path.resolve(process.cwd(), parsed.projectName), parsed.projectName, parsed.template);
