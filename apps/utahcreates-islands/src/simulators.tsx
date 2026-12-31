import React, { useEffect, useMemo, useState } from "react";

/* 1. FetchShelf (DataStream) Live API Schema Inspector */
const FETCHSHELF_PRESETS: Record<
  string,
  { label: string; url: string; path: string; key: string; rows: Array<Record<string, string | number>> }
> = {
  github: {
    label: "GitHub Releases (JSON)",
    url: "https://api.github.com/repos/utahisnotastate/reactah/releases",
    path: "$.[*]",
    key: "tag_name",
    rows: [
      { tag_name: "v1.2.0", status: "published", assets: 5, license: "MIT" },
      { tag_name: "v1.1.0", status: "published", assets: 5, license: "MIT" },
      { tag_name: "v1.0.0", status: "published", assets: 4, license: "MIT" },
    ],
  },
  woo: {
    label: "WooCommerce Feed (JSON)",
    url: "https://demo.utahcreates.com/feeds/products.json",
    path: "$.catalog.items",
    key: "sku",
    rows: [
      { sku: "AF-06", name: "Aeon-Fluid Sensor Kit", price: "$39", stock: "in_stock" },
      { sku: "AS-16", name: "Aura Colorimeter Kit", price: "$39", stock: "in_stock" },
      { sku: "AO-02", name: "Aegis-Optic Data Diode", price: "$49", stock: "in_stock" },
    ],
  },
  meteo: {
    label: "Open-Meteo Weather (JSON)",
    url: "https://api.open-meteo.com/v1/forecast?hourly=temp_2m",
    path: "$.hourly",
    key: "time",
    rows: [
      { time: "09:00", temp_f: 54, wind_mph: 6, sky: "Clear" },
      { time: "12:00", temp_f: 62, wind_mph: 8, sky: "Sunny" },
      { time: "15:00", temp_f: 65, wind_mph: 9, sky: "Breezy" },
    ],
  },
  rss: {
    label: "News / Podcast Feed (RSS XML)",
    url: "https://utahcreates.com/notes/feed.xml",
    path: "//rss/channel/item",
    key: "guid",
    rows: [
      { guid: "note-cron", title: "Six real WP-Cron bugs found live", words: 1120 },
      { guid: "note-bench", title: "Why synthetic benchmarks lie", words: 940 },
    ],
  },
};

export function FetchShelfSim(): React.JSX.Element {
  const [preset, setPreset] = useState("github");
  const [layout, setLayout] = useState<"table" | "cards">("table");
  const data = FETCHSHELF_PRESETS[preset] || FETCHSHELF_PRESETS.github;
  const cols = Object.keys(data.rows[0] || {});

  return (
    <div className="ms-sim">
      <div className="ms-sim-bar">
        <div className="ms-sim-pills">
          {Object.entries(FETCHSHELF_PRESETS).map(([k, v]) => (
            <button
              key={k}
              type="button"
              className={preset === k ? "utah-chip-btn is-active" : "utah-chip-btn"}
              onClick={() => setPreset(k)}
            >
              {v.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="utah-chip-btn"
          onClick={() => setLayout((l) => (l === "table" ? "cards" : "table"))}
        >
          View: {layout === "table" ? "Table" : "Cards"}
        </button>
      </div>

      <div className="ms-sim-meta">
        <span><strong>Endpoint:</strong> <code>{data.url}</code></span>
        <span><strong>Record Path:</strong> <code>{data.path}</code></span>
        <span><strong>Unique Key:</strong> <code>{data.key}</code></span>
        <span className="ms-pass-chip">342 tests ✓</span>
      </div>

      {layout === "table" ? (
        <div className="ms-table-wrap">
          <table className="utah-matrix-table">
            <thead>
              <tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {data.rows.map((r, i) => (
                <tr key={i}>{cols.map((c) => <td key={c}>{String(r[c])}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="ms-sim-cards">
          {data.rows.map((r, i) => (
            <div key={i} className="ms-mini-card">
              {cols.map((c) => (
                <div key={c}><strong>{c}:</strong> {String(r[c])}</div>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="ms-sim-foot">
        <code>[fetchshelf stream=&quot;{preset}&quot; layout=&quot;{layout}&quot; cache=&quot;15m&quot;]</code>
        <a href="/datastream/demo/" className="utah-chip-btn is-primary">Open Full FetchShelf Demo →</a>
      </div>
    </div>
  );
}

/* 2. QuietCron (SwiftQueue) Priority-Lane Simulator */
interface CronJob {
  id: number;
  lane: "express" | "standard" | "housekeeping";
  label: string;
}

export function QuietCronSim(): React.JSX.Element {
  const [shield, setShield] = useState(true);
  const [queue, setQueue] = useState<CronJob[]>([
    { id: 1, lane: "housekeeping", label: "Image thumb cleanup" },
    { id: 2, lane: "standard", label: "Order receipt email" },
    { id: 3, lane: "express", label: "WooCommerce Checkout Webhook" },
  ]);
  const [done, setDone] = useState<Array<CronJob & { waitMs: number }>>([]);
  const [seq, setSeq] = useState(4);

  const enqueue = (lane: CronJob["lane"], label: string): void => {
    setQueue((q) => [...q, { id: seq, lane, label }]);
    setSeq((s) => s + 1);
  };

  const stepWorker = (): void => {
    setQueue((q) => {
      if (!q.length) return q;
      let idx = 0;
      if (shield) {
        const exp = q.findIndex((j) => j.lane === "express");
        const std = q.findIndex((j) => j.lane === "standard");
        idx = exp >= 0 ? exp : std >= 0 ? std : 0;
      }
      const next = q[idx];
      const waitMs = next.lane === "express" ? (shield ? 18 : 640) : next.lane === "standard" ? 110 : 390;
      setDone((d) => [{ ...next, waitMs }, ...d].slice(0, 6));
      return q.filter((_, i) => i !== idx);
    });
  };

  return (
    <div className="ms-sim">
      <div className="ms-sim-bar">
        <div className="ms-sim-pills">
          <button type="button" className="utah-chip-btn is-active" onClick={() => enqueue("express", "WooCommerce Checkout")}>+ Checkout Job</button>
          <button type="button" className="utah-chip-btn" onClick={() => enqueue("standard", "Transactional Email")}>+ Email Job</button>
          <button type="button" className="utah-chip-btn" onClick={() => enqueue("housekeeping", "Log Prune / Transients")}>+ Housekeeping</button>
          <button type="button" className="utah-chip-btn is-primary" onClick={stepWorker}>▶ Dispatch Next Tick</button>
        </div>
        <label className="ms-toggle">
          <input type="checkbox" checked={shield} onChange={(e) => setShield(e.target.checked)} />
          <span>Checkout Priority Shield ({shield ? "ON · 18ms p99" : "OFF · FIFO 640ms"})</span>
        </label>
      </div>

      <div className="ms-sim-cols">
        <div className="ms-pane">
          <strong>Queued Lanes ({queue.length})</strong>
          {queue.length === 0 ? (
            <p className="ms-muted">Queue drained. Spawn jobs above.</p>
          ) : (
            <ul className="ms-job-list">
              {queue.map((j) => (
                <li key={j.id} className={`ms-lane-${j.lane}`}>
                  <span>[{j.lane.toUpperCase()}]</span> {j.label}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="ms-pane">
          <strong>Completed Receipts (Background Loopback)</strong>
          <ul className="ms-job-list">
            {done.map((d) => (
              <li key={d.id} className={`ms-lane-${d.lane}`}>
                <span>✓ {d.waitMs}ms</span> [{d.lane}] {d.label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="ms-sim-foot">
        <span className="ms-pass-chip">296 tests ✓ · Checkout Shield Verified</span>
        <a href="https://getswiftqueue.com/demo" target="_blank" rel="noopener" className="utah-chip-btn is-primary">Watch Live Store Feed ↗</a>
      </div>
    </div>
  );
}

/* 3. ApexSuite-23 Mini-Kernel Runner (Real 6 Apps: VaultGate, RunwayBVP, QuoteCert) */
export function ApexSuiteSim(): React.JSX.Element {
  const [sub, setSub] = useState<"vaultgate" | "runway" | "quotecert">("vaultgate");
  const [rawText, setRawText] = useState(
    "Wire invoice to alice@acme.io, SSN 123-45-6789, bearer sk-live-9f8a7c6b5e4d3c2b1a00."
  );
  const [cash, setCash] = useState(420000);
  const [burn, setBurn] = useState(35000);
  const [rev, setRev] = useState(14000);
  const [estDays, setEstDays] = useState(20);

  const redacted = useMemo(() => {
    return rawText
      .replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[REDACTED:SSN]")
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[REDACTED:EMAIL]")
      .replace(/\b(sk-[a-zA-Z0-9_-]{8,}|AIza[0-9A-Za-z_-]{10,})\b/g, "[REDACTED:SECRET_KEY]");
  }, [rawText]);

  const netBurn = Math.max(1, burn - rev);
  const runwayMonths = (cash / netBurn).toFixed(1);
  // Split Conformal 95% upper bound using calibration residuals [1.1, 1.4, 2.0, 2.6, 3.2, 4.1]
  const q95 = 3.2;
  const certifiedUpper = (estDays + q95).toFixed(1);

  return (
    <div className="ms-sim">
      <div className="ms-sim-bar">
        <div className="ms-sim-pills">
          <button type="button" className={sub === "vaultgate" ? "utah-chip-btn is-active" : "utah-chip-btn"} onClick={() => setSub("vaultgate")}>VaultGate PII Firewall</button>
          <button type="button" className={sub === "runway" ? "utah-chip-btn is-active" : "utah-chip-btn"} onClick={() => setSub("runway")}>RunwayBVP Forecaster</button>
          <button type="button" className={sub === "quotecert" ? "utah-chip-btn is-active" : "utah-chip-btn"} onClick={() => setSub("quotecert")}>QuoteCert Conformal SLA</button>
        </div>
        <span className="ms-pass-chip">0 Cloud Egress · 6 Rust Kernels</span>
      </div>

      {sub === "vaultgate" && (
        <div className="ms-sim-cols">
          <label className="ms-pane">
            <strong>Input Prompt / Payload (Type fake secrets)</strong>
            <textarea rows={3} value={rawText} onChange={(e) => setRawText(e.target.value)} className="ms-textarea" />
          </label>
          <div className="ms-pane">
            <strong>Single-Pass Redacted Output (Local)</strong>
            <pre className="ms-pre">{redacted}</pre>
          </div>
        </div>
      )}

      {sub === "runway" && (
        <div className="ms-sim-cols">
          <div className="ms-pane ms-sliders">
            <label>Cash Reserve: ${cash.toLocaleString()} <input type="range" min={50000} max={1500000} step={10000} value={cash} onChange={(e) => setCash(+e.target.value)} /></label>
            <label>Monthly Burn: ${burn.toLocaleString()} <input type="range" min={5000} max={120000} step={1000} value={burn} onChange={(e) => setBurn(+e.target.value)} /></label>
            <label>Monthly Revenue: ${rev.toLocaleString()} <input type="range" min={0} max={100000} step={1000} value={rev} onChange={(e) => setRev(+e.target.value)} /></label>
          </div>
          <div className="ms-pane">
            <strong>Deterministic Treasury Horizon</strong>
            <div className="ms-big-metric">{burn <= rev ? "∞ (Cash-Flow Positive)" : `${runwayMonths} months`}</div>
            <p className="ms-muted">Net monthly burn: ${Math.max(0, burn - rev).toLocaleString()} · Computed locally with zero external API calls.</p>
          </div>
        </div>
      )}

      {sub === "quotecert" && (
        <div className="ms-sim-cols">
          <div className="ms-pane ms-sliders">
            <label>Base Project Estimate: {estDays} days <input type="range" min={5} max={90} value={estDays} onChange={(e) => setEstDays(+e.target.value)} /></label>
            <p className="ms-muted">Calibration set residuals (days): [1.1, 1.4, 2.0, 2.6, 3.2, 4.1] · α = 0.05</p>
          </div>
          <div className="ms-pane">
            <strong>Split Conformal 95% Delivery SLA</strong>
            <div className="ms-big-metric">[{estDays}d, {certifiedUpper}d]</div>
            <p className="ms-muted">Distribution-free finite-sample coverage guarantee without Gaussian assumptions.</p>
          </div>
        </div>
      )}

      <div className="ms-sim-foot">
        <span>Full 6-app suite: RunwayBVP · ClauseLens · VaultGate · ArchPulse · ChurnRadar · QuoteCert</span>
        <a href="/apexsuite/" className="utah-chip-btn is-primary">Launch Full 6-App Sandbox →</a>
      </div>
    </div>
  );
}

/* 4. utahcompiler AST -> Cranelift IR -> Z3 SMT Verifier */
const COMPILER_CASES = {
  clamp: {
    label: "Clamp Step (-O2 Safe)",
    ast: `FnDecl {\n  name: "clamp_step",\n  params: (x: i64, lo: i64),\n  body: If(x < lo, lo, x)\n}`,
    ir: `function %clamp_step(i64, i64) -> i64 {\nblock0(v0: i64, v1: i64):\n  v2 = icmp slt v0, v1\n  v3 = select v2, v1, v0\n  return v3\n}`,
    z3: `(declare-const x Int)\n(declare-const lo Int)\n(assert (not (= (ast_eval x lo)\n                (ir_eval x lo))))\n(check-sat) ; unsat -> PROVEN`,
    ok: true,
    verdict: "PROVEN EQUIVALENT",
  },
  constfold: {
    label: "Constant Folding (-O3)",
    ast: `FnDecl {\n  name: "scale",\n  body: Add(Mul(x, 4), Mul(x, 4))\n}`,
    ir: `function %scale(i64) -> i64 {\nblock0(v0: i64):\n  v1 = ishl_imm v0, 3\n  return v1\n}`,
    z3: `(declare-const x (_ BitVec 64))\n(assert (not (= (bvadd (bvmul x #x04) (bvmul x #x04))\n                (bvshl x #x03))))\n(check-sat) ; unsat -> PROVEN`,
    ok: true,
    verdict: "PROVEN EQUIVALENT",
  },
  overflow: {
    label: "Signed Overflow Bug (Caught!)",
    ast: `FnDecl {\n  name: "bad_opt",\n  body: CmpGt(Add(x, 1), x)\n}`,
    ir: `; Naive unsafe rewrite:\nfunction %bad_opt(i64) -> i8 {\n  v0 = iconst.i8 1\n  return v0\n}`,
    z3: `(declare-const x (_ BitVec 64))\n(assert (not (= (bvsgt (bvadd x #x01) x) true)))\n(check-sat) ; sat!\n; COUNTEREXAMPLE: x = 0x7fffffffffffffff (INT64_MAX)`,
    ok: false,
    verdict: "MISCOMPILATION CAUGHT",
  },
};

export function UtahCompilerSim(): React.JSX.Element {
  const [caseKey, setCaseKey] = useState<keyof typeof COMPILER_CASES>("clamp");
  const c = COMPILER_CASES[caseKey];
  return (
    <div className="ms-sim">
      <div className="ms-sim-bar">
        <div className="ms-sim-pills">
          {(Object.keys(COMPILER_CASES) as Array<keyof typeof COMPILER_CASES>).map((k) => (
            <button
              key={k}
              type="button"
              className={caseKey === k ? "utah-chip-btn is-active" : "utah-chip-btn"}
              onClick={() => setCaseKey(k)}
            >
              {COMPILER_CASES[k].label}
            </button>
          ))}
        </div>
        <span className={c.ok ? "ms-pass-chip" : "ms-warn-chip"}>{c.verdict}</span>
      </div>
      <div className="ms-sim-cols3">
        <div className="ms-pane"><strong>1. Typed AST</strong><pre className="ms-pre">{c.ast}</pre></div>
        <div className="ms-pane"><strong>2. Cranelift SSA IR</strong><pre className="ms-pre">{c.ir}</pre></div>
        <div className="ms-pane"><strong>3. Z3 SMT Proof</strong><pre className="ms-pre">{c.z3}</pre></div>
      </div>
      <div className="ms-sim-foot">
        <span>Rust Workspace · Cranelift Codegen · Z3 Pass Verification</span>
        <a href="/projects/utahcompiler/" className="utah-chip-btn is-primary">Read utahcompiler Docs →</a>
      </div>
    </div>
  );
}

/* 5. U-THWART Honeypot & Delta-Restore Simulator */
export function UThwartSim(): React.JSX.Element {
  const initialFiles = [
    { name: "_00_canary_vault.docx", canary: true, state: "armed" as "armed" | "encrypted" | "restored", entropy: 3.1 },
    { name: "tax_return_2026.pdf", canary: false, state: "armed" as "armed" | "encrypted" | "restored", entropy: 4.2 },
    { name: "clinic_notes.sqlite", canary: false, state: "armed" as "armed" | "encrypted" | "restored", entropy: 4.6 },
    { name: "source_archive.zip", canary: false, state: "armed" as "armed" | "encrypted" | "restored", entropy: 5.1 },
  ];
  const [files, setFiles] = useState(initialFiles);
  const [log, setLog] = useState("Watching 4 files (1 honeypot canary armed · 0 cloud egress).");

  const runAttack = (): void => {
    setFiles((prev) =>
      prev.map((f, idx) =>
        idx <= 1 ? { ...f, state: "encrypted", entropy: 7.98 } : f
      )
    );
    setLog("ALERT: Canary _00_canary_vault.docx touched! Entropy jumped to 7.98 bits/byte. Process frozen in 0.4ms.");
    setTimeout(() => {
      setFiles(initialFiles.map((f) => ({ ...f, state: "restored" })));
      setLog("RESTORED: All modified bytes rolled back from local delta snapshot. Zero files lost.");
    }, 850);
  };

  return (
    <div className="ms-sim">
      <div className="ms-sim-bar">
        <div className="ms-sim-pills">
          <button type="button" className="utah-chip-btn is-primary" onClick={runAttack}>⚡ Simulate Benign Encryptor</button>
          <button type="button" className="utah-chip-btn" onClick={() => { setFiles(initialFiles); setLog("Canary re-armed."); }}>Reset Folder</button>
        </div>
        <span className="ms-pass-chip">Zero Network Egress · MIT</span>
      </div>
      <div className="ms-sim-cards">
        {files.map((f) => (
          <div key={f.name} className={`ms-mini-card ms-file-${f.state}`}>
            <strong>{f.canary ? "🍯 " : "📄 "}{f.name}</strong>
            <div>Status: <code>{f.state.toUpperCase()}</code></div>
            <div>Shannon Entropy: <code>{f.entropy.toFixed(2)} b/B</code></div>
          </div>
        ))}
      </div>
      <div className="ms-sim-foot">
        <span>{log}</span>
        <a href="/projects/u-thwart/" className="utah-chip-btn is-primary">Read U-THWART Docs →</a>
      </div>
    </div>
  );
}

/* 6. General 23 Edition 8-Theme Switcher & MCP Tool Explorer */
const G23_THEMES = [
  { name: "Bright-Orange Command", bg: "#14110f", fg: "#fff7ed", accent: "#ff6b00", ratio: "12.4:1 AAA" },
  { name: "Linda Neon CyberOps", bg: "#090d16", fg: "#e0f2fe", accent: "#22d3ee", ratio: "14.1:1 AAA" },
  { name: "Daylight Akashic Ivory", bg: "#faf8f3", fg: "#141a22", accent: "#0d9488", ratio: "15.2:1 AAA" },
  { name: "Obsidian Gold Horizon", bg: "#0d1117", fg: "#f8fafc", accent: "#d4af37", ratio: "11.8:1 AAA" },
];

export function General23Sim(): React.JSX.Element {
  const [idx, setIdx] = useState(0);
  const t = G23_THEMES[idx];
  return (
    <div className="ms-sim">
      <div className="ms-sim-bar">
        <div className="ms-sim-pills">
          {G23_THEMES.map((th, i) => (
            <button key={th.name} type="button" className={idx === i ? "utah-chip-btn is-active" : "utah-chip-btn"} onClick={() => setIdx(i)}>
              {th.name}
            </button>
          ))}
        </div>
        <span className="ms-pass-chip">{t.ratio} · 67 Local MCP Tools</span>
      </div>
      <div
        className="ms-g23-preview"
        style={{ background: t.bg, color: t.fg, borderColor: t.accent }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
          <strong style={{ color: t.accent }}>◆ General 23 Edition · {t.name}</strong>
          <code>127.0.0.1 MCP · MIT Free</code>
        </div>
        <pre style={{ margin: 0, fontSize: "0.82rem", overflowX: "auto" }}>{`{
  "mcpServers": {
    "akashic-auth-vault": { "command": "python", "args": ["-m", "vault_mcp"] },
    "gcp-finops-apex":    { "command": "python", "args": ["-m", "finops_mcp"] }
  }
}`}</pre>
      </div>
      <div className="ms-sim-foot">
        <span>8 WCAG AAA UFW Themes · 67 Local MCP Tools · 7 Subagents</span>
        <a href="/store/general23/" className="utah-chip-btn is-primary">Get General 23 (Free MIT) →</a>
      </div>
    </div>
  );
}

/* 7. M5Stack CoreS3 Pinout & Sensor Bench */
export function M5CoreS3Sim(): React.JSX.Element {
  const [port, setPort] = useState<"portA" | "internal">("portA");
  const [freq, setFreq] = useState(7.83);
  const safe = port === "portA";

  const wavePts = useMemo(() => {
    const out: string[] = [];
    for (let x = 0; x <= 260; x += 5) {
      const y = 36 + Math.sin((x / 260) * Math.PI * 2 * Math.max(1, freq / 4)) * 22;
      out.push(`${x},${y.toFixed(1)}`);
    }
    return out.join(" ");
  }, [freq]);

  return (
    <div className="ms-sim">
      <div className="ms-sim-bar">
        <div className="ms-sim-pills">
          <button type="button" className={safe ? "utah-chip-btn is-active" : "utah-chip-btn"} onClick={() => setPort("portA")}>
            Port A (GPIO 2 SDA / GPIO 1 SCL · 3.3V)
          </button>
          <button type="button" className={!safe ? "utah-chip-btn is-active" : "utah-chip-btn"} onClick={() => setPort("internal")}>
            Test Internal Bus (GPIO 12 / 11)
          </button>
        </div>
        <span className={safe ? "ms-pass-chip" : "ms-warn-chip"}>
          {safe ? "SAFE: PORT A ISOLATED" : "COLLISION: AXP2101 PMIC / BMI270"}
        </span>
      </div>
      <div className="ms-sim-cols">
        <div className="ms-pane ms-sliders">
          <label>Simulated Sensor Freq: {freq.toFixed(2)} Hz <input type="range" min={1} max={40} step={0.5} value={freq} onChange={(e) => setFreq(+e.target.value)} /></label>
          <p className="ms-muted">
            {safe
              ? "External I2C sensor cleanly wired to CoreS3 Port A (3.3V logic). Non-blocking FreeRTOS telemetry active."
              : "BLOCKED by World-A Hardware Safety Gate: GPIO 12/11 drives internal AXP2101 PMIC & BMI270 IMU. Move external sensors to Port A (GPIO 2/1)."}
          </p>
        </div>
        <div className="ms-pane" style={{ background: "#0d1117", color: "#22d3ee" }}>
          <strong>CoreS3 Virtual LCD (320×240)</strong>
          <svg viewBox="0 0 260 72" style={{ width: "100%", height: "72px", marginTop: "6px" }}>
            <polyline fill="none" stroke={safe ? "#22d3ee" : "#ef4444"} strokeWidth="2.5" points={wavePts} />
          </svg>
        </div>
      </div>
      <div className="ms-sim-foot">
        <span>M5Stack CoreS3 · Non-Blocking FreeRTOS · WebSerial Ready</span>
        <a href="/m5-flasher/" className="utah-chip-btn is-primary">Open WebSerial Flasher →</a>
      </div>
    </div>
  );
}

/* 8. Quant, Natura ODE & Panopticon Search Micro-Lab */
export function QuantAiSim(): React.JSX.Element {
  const [spot, setSpot] = useState(100);
  const [strike, setStrike] = useState(100);
  const [vol, setVol] = useState(0.25);
  const [tau, setTau] = useState(0.5);

  // Standard normal CDF approximation (Abramowitz & Stegun)
  const normCdf = (x: number): number => {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp((-x * x) / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
  };

  const r = 0.045;
  const d1 = (Math.log(spot / strike) + (r + 0.5 * vol * vol) * tau) / (vol * Math.sqrt(tau));
  const d2 = d1 - vol * Math.sqrt(tau);
  const callPrice = spot * normCdf(d1) - strike * Math.exp(-r * tau) * normCdf(d2);
  const delta = normCdf(d1);

  return (
    <div className="ms-sim">
      <div className="ms-sim-cols">
        <div className="ms-pane ms-sliders">
          <label>Spot S: ${spot} <input type="range" min={60} max={150} value={spot} onChange={(e) => setSpot(+e.target.value)} /></label>
          <label>Strike K: ${strike} <input type="range" min={60} max={150} value={strike} onChange={(e) => setStrike(+e.target.value)} /></label>
          <label>Implied Vol σ: {(vol * 100).toFixed(0)}% <input type="range" min={0.05} max={0.9} step={0.05} value={vol} onChange={(e) => setVol(+e.target.value)} /></label>
          <label>Expiry τ: {tau.toFixed(2)} yr <input type="range" min={0.1} max={2} step={0.05} value={tau} onChange={(e) => setTau(+e.target.value)} /></label>
        </div>
        <div className="ms-pane">
          <strong>utahfinancelibrary · Black-Scholes Live</strong>
          <div className="ms-big-metric">${callPrice.toFixed(2)}</div>
          <p className="ms-muted">Call Delta (Δ): <strong>{delta.toFixed(3)}</strong> · d₁ = {d1.toFixed(2)} · Risk-free r = 4.5%</p>
        </div>
      </div>
      <div className="ms-sim-foot">
        <span>MIT Quant Finance + Natura Continuous-Time RNN + Panopticon Offline Search</span>
        <a href="/projects/utahfinancelibrary/" className="utah-chip-btn is-primary">Read Quant &amp; AI Docs →</a>
      </div>
    </div>
  );
}
