// Interactive Developer-Trivializing Tools for Reactah + Utah Design Docs Site
// Philosophy: Trivialize Everything — Bury the Complexity, Promote the Simplicity.

export const DEVTOOLS_HTML = `
<div class="grid-2">
  <!-- Tool 1: Instant Project & App.tsx Scaffolder Generator -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div><span class="kicker">Tool 1 · Zero-Setup Scaffolder</span><h3 style="margin:2px 0 0;">CLI &amp; <code>App.tsx</code> Generator</h3></div>
      <button type="button" id="dtCopyCli" class="btn btn-gold btn-sm">Copy CLI</button>
    </div>
    <div class="grid-2" style="gap:10px;">
      <label style="display:grid; gap:4px; font-size:0.84rem;">
        <span>App Name</span>
        <input id="dtAppName" class="input" value="my-ai-studio" />
      </label>
      <label style="display:grid; gap:4px; font-size:0.84rem;">
        <span>Template</span>
        <select id="dtTpl" class="input">
          <option value="ai-studio">ai-studio (Full Suite)</option>
          <option value="video-app">video-app (Video Studio)</option>
          <option value="chat-bot">chat-bot (Local AI Chat)</option>
          <option value="hardware-hud">hardware-hud (CoreS3 + NESDR)</option>
          <option value="minimal">minimal (Clean Store)</option>
        </select>
      </label>
    </div>
    <pre style="margin:0;"><code id="dtCliOut">npx create-reactah-app my-ai-studio --template ai-studio
cd my-ai-studio && npm install && npm run dev:all</code></pre>
  </article>

  <!-- Tool 2: OKLCH Daylight Token & UtahCard Palette Generator -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div><span class="kicker">Tool 2 · Utah Design Tokens</span><h3 style="margin:2px 0 0;">OKLCH Daylight Palette Builder</h3></div>
      <button type="button" id="dtCopyCss" class="btn btn-cyan btn-sm">Copy CSS Tokens</button>
    </div>
    <div style="display:grid; gap:10px;">
      <label style="display:grid; gap:4px; font-size:0.84rem;">
        <span>Primary Accent Hue: <strong id="dtHueLbl">212°</strong></span>
        <input id="dtHue" type="range" min="0" max="360" value="212" />
      </label>
      <label style="display:grid; gap:4px; font-size:0.84rem;">
        <span>Chroma Intensity: <strong id="dtChrLbl">0.17</strong></span>
        <input id="dtChr" type="range" min="0.06" max="0.24" step="0.01" value="0.17" />
      </label>
      <div id="dtSwatch" style="padding:12px 14px; border-radius:12px; color:#fff; font-weight:700; display:flex; justify-content:space-between; align-items:center; background:oklch(0.52 0.17 212);">
        <span>Live Daylight Accent Preview</span>
        <code style="font-size:0.78rem; color:#fff;" id="dtSwatchVal">oklch(0.52 0.17 212)</code>
      </div>
    </div>
    <pre style="margin:0;"><code id="dtCssOut">:root, [data-theme="light"] {
  --utah-cyan: oklch(0.52 0.17 212);
  --utah-gold: oklch(0.60 0.15 80);
  --utah-surface-base: oklch(0.995 0.004 250);
}</code></pre>
  </article>

  <!-- Tool 3: JSON -> Reactah AutoFillForm & SmartSearchTable Synthesizer -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div><span class="kicker">Tool 3 · Code Synthesizer</span><h3 style="margin:2px 0 0;">JSON &rarr; <code>&lt;AutoFillForm /&gt;</code> JSX</h3></div>
      <button type="button" id="dtCopyJsonJsx" class="btn btn-gold btn-sm">Copy TSX</button>
    </div>
    <textarea id="dtJsonIn" class="input" rows="3" style="font-family:var(--font-mono); font-size:0.82rem;">{"customerName": "Ada", "plan": "All-Access", "budgetUsd": 199, "targetHardware": "CoreS3"}</textarea>
    <pre style="margin:0;"><code id="dtJsonOut"></code></pre>
  </article>

  <!-- Tool 4: MCP 2026-07-28 Allowlist & settings.json Generator -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div><span class="kicker">Tool 4 · Path B MCP Security</span><h3 style="margin:2px 0 0;"><code>settings.json</code> Allowlist Builder</h3></div>
      <button type="button" id="dtCopyMcp" class="btn btn-cyan btn-sm">Copy JSON</button>
    </div>
    <div style="display:flex; gap:10px; flex-wrap:wrap; font-size:0.84rem;" id="dtMcpChecks">
      <label><input type="checkbox" value="chat_local" checked /> chat_local</label>
      <label><input type="checkbox" value="video_generate" checked /> video_generate</label>
      <label><input type="checkbox" value="table_search" checked /> table_search</label>
      <label><input type="checkbox" value="form_autofill" checked /> form_autofill</label>
      <label><input type="checkbox" value="hardware_status" checked /> hardware_status</label>
      <label><input type="checkbox" value="sdr_scan" /> sdr_scan</label>
    </div>
    <pre style="margin:0;"><code id="dtMcpOut"></code></pre>
  </article>
</div>
`;

export const DEVTOOLS_JS = `
    // --- Dev Tool 1: CLI Scaffolder Generator ---
    const syncCliTool = () => {
      const name = (document.getElementById("dtAppName").value || "my-ai-studio").replace(/[^a-zA-Z0-9-_]/g, "-");
      const tpl = document.getElementById("dtTpl").value;
      document.getElementById("dtCliOut").textContent =
        "npx create-reactah-app " + name + " --template " + tpl + "\\ncd " + name + " && npm install && npm run dev:all";
    };
    document.getElementById("dtAppName").addEventListener("input", syncCliTool);
    document.getElementById("dtTpl").addEventListener("change", syncCliTool);
    document.getElementById("dtCopyCli").addEventListener("click", async () => {
      await navigator.clipboard.writeText(document.getElementById("dtCliOut").textContent);
      const b = document.getElementById("dtCopyCli"); b.textContent = "Copied!"; setTimeout(() => { b.textContent = "Copy CLI"; }, 1200);
    });

    // --- Dev Tool 2: OKLCH Daylight Palette Builder ---
    const syncOklchTool = () => {
      const h = document.getElementById("dtHue").value;
      const c = Number(document.getElementById("dtChr").value).toFixed(2);
      const col = "oklch(0.52 " + c + " " + h + ")";
      document.getElementById("dtHueLbl").textContent = h + "°";
      document.getElementById("dtChrLbl").textContent = c;
      document.getElementById("dtSwatch").style.background = col;
      document.getElementById("dtSwatchVal").textContent = col;
      document.getElementById("dtCssOut").textContent =
        ':root, [data-theme="light"] {\\n  --utah-cyan: ' + col + ';\\n  --utah-gold: oklch(0.60 0.15 80);\\n  --utah-surface-base: oklch(0.995 0.004 250);\\n}';
    };
    document.getElementById("dtHue").addEventListener("input", syncOklchTool);
    document.getElementById("dtChr").addEventListener("input", syncOklchTool);
    document.getElementById("dtCopyCss").addEventListener("click", async () => {
      await navigator.clipboard.writeText(document.getElementById("dtCssOut").textContent);
      const b = document.getElementById("dtCopyCss"); b.textContent = "Copied!"; setTimeout(() => { b.textContent = "Copy CSS Tokens"; }, 1200);
    });

    // --- Dev Tool 3: JSON -> Reactah AutoFillForm TSX Synthesizer ---
    const syncJsonTool = () => {
      const out = document.getElementById("dtJsonOut");
      try {
        const obj = JSON.parse(document.getElementById("dtJsonIn").value);
        const keys = Object.keys(obj);
        out.textContent =
          'import { AutoFillForm } from "reactah/components";\\n\\n' +
          'export const GeneratedForm = () => (\\n  <AutoFillForm\\n    fields={' + JSON.stringify(keys) + '}\\n    onDone={(data) => console.log("Verified:", data)}\\n  />\\n);';
      } catch {
        out.textContent = "// Enter valid JSON object to generate Reactah TSX...";
      }
    };
    syncJsonTool();
    document.getElementById("dtJsonIn").addEventListener("input", syncJsonTool);
    document.getElementById("dtCopyJsonJsx").addEventListener("click", async () => {
      await navigator.clipboard.writeText(document.getElementById("dtJsonOut").textContent);
      const b = document.getElementById("dtCopyJsonJsx"); b.textContent = "Copied!"; setTimeout(() => { b.textContent = "Copy TSX"; }, 1200);
    });

    // --- Dev Tool 4: MCP 2026-07-28 Allowlist Builder ---
    const syncMcpTool = () => {
      const tools = Array.from(document.querySelectorAll("#dtMcpChecks input:checked")).map((i) => i.value);
      const cfg = {
        mcpServers: {
          "reactah-local": {
            url: "http://127.0.0.1:8723/mcp",
            headers: { Authorization: "Bearer \${REACTAH_MCP_TOKEN}" },
            includeTools: tools,
          },
        },
      };
      document.getElementById("dtMcpOut").textContent = JSON.stringify(cfg, null, 2);
    };
    syncMcpTool();
    document.querySelectorAll("#dtMcpChecks input").forEach((el) => el.addEventListener("change", syncMcpTool));
    document.getElementById("dtCopyMcp").addEventListener("click", async () => {
      await navigator.clipboard.writeText(document.getElementById("dtMcpOut").textContent);
      const b = document.getElementById("dtCopyMcp"); b.textContent = "Copied!"; setTimeout(() => { b.textContent = "Copy JSON"; }, 1200);
    });
`;
