#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const COMPONENT_RECIPES = {
  "video-studio": `import { VideoStudioList } from "reactah/components";\nexport const MyVideoPage = () => <VideoStudioList maxGpuMb={8192} qualityLock={0.95} />;\n`,
  "ai-chat": `import { AIChatBox } from "reactah/components";\nexport const MyChatPage = () => <AIChatBox />;\n`,
  "smart-table": `import { SmartSearchTable } from "reactah/components";\nexport const MyTablePage = () => <SmartSearchTable />;\n`,
  "autofill-form": `import { AutoFillForm } from "reactah/components";\nexport const MyFormPage = () => <AutoFillForm fields={["name", "goal", "deadline"]} />;\n`,
  "hardware-hud": `import { HardwareMonitor } from "reactah/components";\nexport const MyBenchPage = () => <HardwareMonitor pollMs={2000} />;\n`,
  "ai-canvas": `import { AICanvas } from "reactah/components";\nexport const MyCanvasPage = () => <AICanvas />;\n`,
};

async function runDoctor() {
  const checks = [];
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  checks.push({ name: "Node.js >= 20", ok: nodeMajor >= 20, detail: process.version });

  const manifestPath = path.resolve(process.cwd(), "sku_manifest.json");
  let cloudFree = false;
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    cloudFree = manifest.cloud_required === false;
  }
  checks.push({ name: "Zero-Cloud Manifest (cloud_required: false)", ok: cloudFree, detail: manifestPath });

  let mcp405Ok = false;
  let mcpDetail = "Gateway not running on 127.0.0.1:8723";
  try {
    const res = await fetch("http://127.0.0.1:8723/mcp", { method: "GET" });
    mcp405Ok = res.status === 405;
    mcpDetail = `GET /mcp -> HTTP ${res.status} (expected 405 stateless POST-only)`;
  } catch {
    // Offline gateway reported cleanly
  }
  checks.push({ name: "Path B Stateless MCP 2026-07-28 (405 Guard)", ok: mcp405Ok, detail: mcpDetail });

  let failed = 0;
  for (const c of checks) {
    console.log(`[${c.ok ? "PASS" : "WARN"}] ${c.name} — ${c.detail}`);
    if (!c.ok) failed += 1;
  }
  process.exit(failed === 0 ? 0 : 1);
}

function runDevStack() {
  const children = [
    spawn("npx", ["vite", "--host", "127.0.0.1", "--port", "5173"], { stdio: "inherit", shell: true }),
    spawn("uvicorn", ["server.reactah_gateway:app", "--host", "127.0.0.1", "--port", "8723"], {
      stdio: "inherit",
      shell: true,
    }),
  ];

  const shutdown = () => {
    for (const child of children) {
      if (!child.killed) child.kill("SIGTERM");
    }
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

function runAddComponent(slug) {
  const recipe = COMPONENT_RECIPES[slug];
  if (!recipe) {
    console.error(`Unknown component "${slug}". Available: ${Object.keys(COMPONENT_RECIPES).join(", ")}`);
    process.exit(1);
  }
  const destDir = path.resolve(process.cwd(), "src", "pages");
  fs.mkdirSync(destDir, { recursive: true });
  const filePath = path.join(destDir, `${slug}.tsx`);
  fs.writeFileSync(filePath, recipe, "utf8");
  console.log(`Added Reactah component page -> ${filePath}`);
}

function runDocs() {
  const script = path.resolve(process.cwd(), "scripts", "gen_docs_from_source.mjs");
  if (!fs.existsSync(script)) {
    console.error("scripts/gen_docs_from_source.mjs not found in current directory.");
    process.exit(1);
  }
  const res = spawnSync(process.execPath, [script], { stdio: "inherit" });
  process.exit(res.status ?? 0);
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "doctor") await runDoctor();
else if (cmd === "dev") runDevStack();
else if (cmd === "add") runAddComponent(arg ?? "");
else if (cmd === "docs") runDocs();
else {
  console.log(
    "Reactah CLI — Commands:\n" +
      "  reactah dev               Start Vite studio + local Path B MCP gateway\n" +
      "  reactah add <component>   Inject a pre-wired Reactah page (" +
      Object.keys(COMPONENT_RECIPES).join(", ") +
      ")\n" +
      "  reactah doctor            Verify Node, zero-cloud manifest, and MCP 405 compliance\n" +
      "  reactah docs              Regenerate Merkle-verified docs & tutorial site"
  );
}
