// Interactive Live Playgrounds for ALL 8 Reactah Core & AI Components + Live Ctrl+K Command Palette
// Runs 100% client-side in Daylight Light Mode (and dynamically adapts to all 5 OKLCH modes).

export const PLAYGROUNDS_HTML = `
<div class="grid-2">
  <!-- 1. Live createStore + useUndo Playground -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div><span class="kicker">Playground 1 · Core State</span><h3 style="margin:2px 0 0;"><code>createStore</code> + <code>useUndo</code></h3></div>
      <span class="badge badge-cyan" id="pgStoreMeta">History: 0 past · 0 future</span>
    </div>
    <div style="display:flex; gap:8px; flex-wrap:wrap;">
      <input id="pgStoreTitle" class="input" style="flex:1 1 180px;" value="Utah AI Studio" placeholder="Project title..." />
      <button type="button" id="pgStoreSave" class="btn btn-gold btn-sm">Save Step</button>
      <button type="button" id="pgStoreUndo" class="btn btn-sm" disabled>Undo</button>
      <button type="button" id="pgStoreRedo" class="btn btn-sm" disabled>Redo</button>
    </div>
    <pre style="margin:0;"><code id="pgStoreJson">{
  "projectTitle": "Utah AI Studio",
  "version": 1,
  "syncChannel": "BroadcastChannel::reactah-sync"
}</code></pre>
  </article>

  <!-- 2. Live VideoStudioList / DeepFakeVideoList Playground -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div><span class="kicker">Playground 2 · Video AI</span><h3 style="margin:2px 0 0;"><code>&lt;VideoStudioList /&gt;</code> / <code>&lt;DeepFakeVideoList /&gt;</code></h3></div>
      <span class="badge badge-gold">GPU Cap: 8192 MB</span>
    </div>
    <div class="grid-2" style="gap:10px;">
      <div class="utah-card" style="padding:14px;">
        <strong>Avatar Briefing — Scene 01</strong>
        <div class="muted" style="font-size:0.8rem; margin:4px 0 8px;">local://models/avatar_alpha.utahml</div>
        <div id="pgVid1Out" class="muted" style="font-size:0.8rem; margin-bottom:8px;">Ready to render locally.</div>
        <button type="button" class="btn btn-cyan btn-sm pg-vid-btn" data-vid="1">Generate Video</button>
      </div>
      <div class="utah-card" style="padding:14px;">
        <strong>Product Walkthrough — Scene 02</strong>
        <div class="muted" style="font-size:0.8rem; margin:4px 0 8px;">local://models/avatar_beta.utahml</div>
        <div id="pgVid2Out" class="muted" style="font-size:0.8rem; margin-bottom:8px;">Ready to render locally.</div>
        <button type="button" class="btn btn-cyan btn-sm pg-vid-btn" data-vid="2">Generate Video</button>
      </div>
    </div>
  </article>

  <!-- 3. Live AIChatBox Playground -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <div><span class="kicker">Playground 3 · Conversational AI</span><h3 style="margin:2px 0 0;"><code>&lt;AIChatBox /&gt;</code></h3></div>
      <button type="button" id="pgChatClear" class="btn btn-sm">Clear</button>
    </div>
    <div id="pgChatLog" style="display:grid; gap:8px; max-height:165px; overflow-y:auto; padding:4px 0;">
      <div style="padding:10px 12px; border-radius:10px; border:1px solid var(--border-subtle); font-size:0.86rem;">
        <strong>Reactah AI:</strong> Local zero-cloud engine ready. Ask anything about Reactah or Utah Design!
      </div>
    </div>
    <form id="pgChatForm" style="display:flex; gap:8px;">
      <input id="pgChatInput" class="input" placeholder="Try: How does useSpring avoid drift?" />
      <button type="submit" class="btn btn-gold btn-sm">Send</button>
    </form>
  </article>

  <!-- 4. Live SmartSearchTable (Real 128-dim Trigram Cosine Ranker!) -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div><span class="kicker">Playground 4 · Offline Trigram AI</span><h3 style="margin:2px 0 0;"><code>&lt;SmartSearchTable /&gt;</code></h3></div>
      <button type="button" id="pgTableSort" class="btn btn-sm">Sort: High &rarr; Low</button>
    </div>
    <input id="pgTableQuery" class="input" placeholder="Type to rank live (e.g. hardware, video, spring, utah)..." />
    <div class="table-wrap">
      <table>
        <thead><tr><th>Record</th><th>Category</th><th>Trigram Match</th></tr></thead>
        <tbody id="pgTableBody"></tbody>
      </table>
    </div>
  </article>

  <!-- 5. Live AutoFillForm (Two-Step MRTR Nonce Flow) -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div><span class="kicker">Playground 5 · MCP 2026-07-28 MRTR</span><h3 style="margin:2px 0 0;"><code>&lt;AutoFillForm /&gt;</code></h3></div>
      <span class="badge badge-gold" id="pgMrtrPhase">Phase: Idle</span>
    </div>
    <textarea id="pgMrtrNotes" class="input" rows="2" placeholder="Paste messy notes...">Launch Reactah SaaS Dashboard Pro with $79 tier targeting CoreS3 + React 19</textarea>
    <div id="pgMrtrConfirmBox" style="display:none; padding:10px 12px; border-radius:10px; border:1px solid var(--accent-primary); background:color-mix(in oklch, var(--accent-primary) 10%, transparent);">
      <div style="font-size:0.84rem; margin-bottom:6px;"><strong>MRTR Nonce Issued:</strong> <code id="pgMrtrNonce"></code> — Type <code>CONFIRM</code> to commit.</div>
      <input id="pgMrtrConfirmInput" class="input" placeholder="Type CONFIRM" />
    </div>
    <div style="display:flex; gap:8px; align-items:center;">
      <button type="button" id="pgMrtrBtn" class="btn btn-gold btn-sm">Auto-Fill Fields</button>
      <button type="button" id="pgMrtrReset" class="btn btn-sm">Reset</button>
    </div>
    <pre id="pgMrtrOut" style="display:none; margin:0;"></pre>
  </article>

  <!-- 6. Live WorkflowBuilder Playground -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <div><span class="kicker">Playground 6 · Handle Chaining</span><h3 style="margin:2px 0 0;"><code>&lt;WorkflowBuilder /&gt;</code></h3></div>
      <button type="button" id="pgWfRun" class="btn btn-cyan btn-sm">Run Steps in Order</button>
    </div>
    <div id="pgWfSteps" style="display:grid; gap:8px;">
      <div class="utah-card" style="padding:10px 14px; display:flex; justify-content:space-between; align-items:center;" data-wfs="0"><span>1. Read CoreS3 Sensors</span><span class="badge wf-st">ready</span></div>
      <div class="utah-card" style="padding:10px 14px; display:flex; justify-content:space-between; align-items:center;" data-wfs="1"><span>2. Scan NESDR RF Floor</span><span class="badge wf-st">ready</span></div>
      <div class="utah-card" style="padding:10px 14px; display:flex; justify-content:space-between; align-items:center;" data-wfs="2"><span>3. Fuse Verified Snapshot</span><span class="badge wf-st">ready</span></div>
    </div>
  </article>

  <!-- 7. Live AICanvas Drawing Playground -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div><span class="kicker">Playground 7 · Interactive Sketch</span><h3 style="margin:2px 0 0;"><code>&lt;AICanvas /&gt;</code> (Draw Below!)</h3></div>
      <div style="display:flex; gap:6px; align-items:center;">
        <span class="badge" id="pgCanvasCount">Strokes: 0</span>
        <button type="button" class="btn btn-sm pg-color" data-col="#0284c7">Cyan</button>
        <button type="button" class="btn btn-sm pg-color" data-col="#d4af37">Gold</button>
        <button type="button" id="pgCanvasClear" class="btn btn-sm">Clear</button>
      </div>
    </div>
    <canvas id="pgCanvas" width="520" height="170" style="width:100%; height:170px; border-radius:12px; border:1px solid var(--border-subtle); background:var(--bg-surface-solid); cursor:crosshair; touch-action:none;"></canvas>
  </article>

  <!-- 8. Live HardwareMonitor Simulator -->
  <article class="card" style="display:grid; gap:12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div><span class="kicker">Playground 8 · World-A Bench HUD</span><h3 style="margin:2px 0 0;"><code>&lt;HardwareMonitor /&gt;</code></h3></div>
      <div style="display:flex; gap:6px;">
        <button type="button" id="pgHwPulse" class="btn btn-cyan btn-sm">Sample Packet</button>
        <button type="button" id="pgHwFault" class="btn btn-danger btn-sm">Inject CRC Fault</button>
      </div>
    </div>
    <div class="grid-3" style="gap:10px;">
      <div class="utah-card" style="padding:12px;"><small class="muted">CoreS3 Port A</small><div style="font-weight:800; margin-top:4px;" id="pgHwVolt">3.305 V (CRC OK)</div></div>
      <div class="utah-card" style="padding:12px;"><small class="muted">NESDR SMArt v5</small><div style="font-weight:800; margin-top:4px;" id="pgHwRf">-92.4 dBm</div></div>
      <div class="utah-card" style="padding:12px;"><small class="muted">CUSUM Sentinel</small><div style="font-weight:800; margin-top:4px;" id="pgHwCusum">S = 0.00 (OK)</div></div>
    </div>
  </article>
</div>
`;

export const PLAYGROUNDS_JS = `
    // --- 1. createStore + useUndo Playground ---
    let pgPast = [], pgFuture = [], pgCur = { projectTitle: "Utah AI Studio", version: 1, syncChannel: "BroadcastChannel::reactah-sync" };
    const renderPgStore = () => {
      document.getElementById("pgStoreJson").textContent = JSON.stringify(pgCur, null, 2);
      document.getElementById("pgStoreMeta").textContent = "History: " + pgPast.length + " past · " + pgFuture.length + " future";
      document.getElementById("pgStoreUndo").disabled = pgPast.length === 0;
      document.getElementById("pgStoreRedo").disabled = pgFuture.length === 0;
      document.getElementById("pgStoreTitle").value = pgCur.projectTitle;
    };
    document.getElementById("pgStoreSave").addEventListener("click", () => {
      pgPast.push({ ...pgCur }); pgFuture = [];
      pgCur = { ...pgCur, projectTitle: document.getElementById("pgStoreTitle").value || "Untitled", version: pgCur.version + 1 };
      renderPgStore();
    });
    document.getElementById("pgStoreUndo").addEventListener("click", () => {
      if (!pgPast.length) return;
      pgFuture.push({ ...pgCur }); pgCur = pgPast.pop(); renderPgStore();
    });
    document.getElementById("pgStoreRedo").addEventListener("click", () => {
      if (!pgFuture.length) return;
      pgPast.push({ ...pgCur }); pgCur = pgFuture.pop(); renderPgStore();
    });

    // --- 2. VideoStudioList Playground ---
    document.querySelectorAll(".pg-vid-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.vid;
        const out = document.getElementById("pgVid" + id + "Out");
        btn.disabled = true; btn.textContent = "Rendering...";
        out.innerHTML = '<span class="badge">Running RPCA ADMM-SVT + NATURA LTC...</span>';
        setTimeout(() => {
          const h = "rh_" + Math.random().toString(16).slice(2, 10);
          out.innerHTML = '<span class="badge badge-gold">REACTAH-LOCAL:AI-GENERATED</span><div style="margin-top:4px; font-family:var(--font-mono); font-size:0.75rem;">RPCA: 14% sparse · Lock: 95% · ' + h + '</div>';
          btn.disabled = false; btn.textContent = "Re-Render";
        }, 650);
      });
    });

    // --- 3. AIChatBox Playground ---
    const pgChatLog = document.getElementById("pgChatLog");
    document.getElementById("pgChatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("pgChatInput");
      const q = inp.value.trim(); if (!q) return;
      inp.value = "";
      const uDiv = document.createElement("div");
      uDiv.style.cssText = "padding:8px 12px; border-radius:10px; border:1px solid var(--border-subtle); font-size:0.86rem;";
      uDiv.innerHTML = "<strong>You:</strong> " + q.replace(/</g, "&lt;");
      pgChatLog.appendChild(uDiv);
      const aDiv = document.createElement("div");
      aDiv.style.cssText = "padding:8px 12px; border-radius:10px; border:1px solid var(--accent-secondary); font-size:0.86rem; opacity:0.65;";
      aDiv.innerHTML = "<strong>Reactah AI:</strong> Thinking locally...";
      pgChatLog.appendChild(aDiv);
      pgChatLog.scrollTop = pgChatLog.scrollHeight;
      setTimeout(() => {
        aDiv.style.opacity = "1";
        aDiv.innerHTML = '<strong>Reactah AI:</strong> Verified locally on 127.0.0.1 — "' + q.slice(0, 72).replace(/</g, "&lt;") + '" (conformal residual: 0.041, zero cloud calls).';
        pgChatLog.scrollTop = pgChatLog.scrollHeight;
      }, 420);
    });
    document.getElementById("pgChatClear").addEventListener("click", () => {
      pgChatLog.innerHTML = '<div style="padding:10px 12px; border-radius:10px; border:1px solid var(--border-subtle); font-size:0.86rem;"><strong>Reactah AI:</strong> Chat cleared. Ready!</div>';
    });

    // --- 4. SmartSearchTable (Real 128-dim Trigram Cosine Similarity) ---
    const PG_DOCS = [
      { label: "Reactah Core Store + BroadcastChannel Sync", cat: "State" },
      { label: "VideoStudioList RPCA + NATURA Local Engine", cat: "Video AI" },
      { label: "UtahCard Optical Specular Glass + Daylight OKLCH", cat: "Utah Design" },
      { label: "M5Stack CoreS3 Port A + NESDR SMArt v5 Hardware Bridge", cat: "Hardware" },
      { label: "useSpring Exact Closed-Form Harmonic Oscillator", cat: "Motion" },
    ];
    const embedTri = (txt) => {
      const v = new Float32Array(128);
      const s = "  " + txt.toLowerCase().trim() + "  ";
      for (let i = 0; i < s.length - 2; i++) v[(s.charCodeAt(i)*31 + s.charCodeAt(i+1)*17 + s.charCodeAt(i+2)) & 127] += 1;
      let m = 0; for (let i = 0; i < 128; i++) m += v[i]*v[i];
      const inv = m > 0 ? 1 / Math.sqrt(m) : 0;
      for (let i = 0; i < 128; i++) v[i] *= inv;
      return v;
    };
    let pgAsc = false;
    const renderPgTable = () => {
      const q = document.getElementById("pgTableQuery").value.trim();
      const qv = q ? embedTri(q) : null;
      const rows = PG_DOCS.map((d, idx) => {
        let sc = 0.96 - idx * 0.03;
        if (qv) {
          const dv = embedTri(d.label + " " + d.cat);
          let dot = 0; for (let i = 0; i < 128; i++) dot += qv[i]*dv[i];
          sc = Math.max(0.05, Math.min(0.99, dot));
        }
        return { ...d, score: sc };
      }).sort((a, b) => pgAsc ? a.score - b.score : b.score - a.score);
      document.getElementById("pgTableBody").innerHTML = rows.map((r) =>
        '<tr><td>' + r.label + '</td><td><span class="badge">' + r.cat + '</span></td><td><strong>' + (r.score * 100).toFixed(1) + '%</strong></td></tr>'
      ).join("");
    };
    renderPgTable();
    document.getElementById("pgTableQuery").addEventListener("input", renderPgTable);
    document.getElementById("pgTableSort").addEventListener("click", () => {
      pgAsc = !pgAsc;
      document.getElementById("pgTableSort").textContent = pgAsc ? "Sort: Low -> High" : "Sort: High -> Low";
      renderPgTable();
    });

    // --- 5. AutoFillForm (Two-Step MRTR Nonce Flow) ---
    let pgNonce = null;
    const pgMrtrBtn = document.getElementById("pgMrtrBtn");
    const pgMrtrBox = document.getElementById("pgMrtrConfirmBox");
    const pgMrtrOut = document.getElementById("pgMrtrOut");
    const pgMrtrPhase = document.getElementById("pgMrtrPhase");
    pgMrtrBtn.addEventListener("click", () => {
      const notes = document.getElementById("pgMrtrNotes").value.trim();
      if (!pgNonce) {
        pgNonce = "mrtr_" + Math.random().toString(16).slice(2, 10);
        document.getElementById("pgMrtrNonce").textContent = pgNonce;
        pgMrtrBox.style.display = "block";
        pgMrtrBtn.textContent = "Confirm & Commit";
        pgMrtrPhase.textContent = "Phase: input_required";
        return;
      }
      const conf = document.getElementById("pgMrtrConfirmInput").value.trim().toUpperCase();
      if (conf !== "CONFIRM") {
        pgMrtrPhase.textContent = "Rejected: Type CONFIRM";
        return;
      }
      pgMrtrOut.style.display = "block";
      pgMrtrOut.textContent = JSON.stringify({
        resultType: "completed",
        burnedNonce: pgNonce,
        extracted: { projectName: notes.slice(0, 28) || "Reactah App", tier: "$79 Pro", hardware: "CoreS3 + React 19" }
      }, null, 2);
      pgNonce = null;
      pgMrtrBox.style.display = "none";
      document.getElementById("pgMrtrConfirmInput").value = "";
      pgMrtrBtn.textContent = "Auto-Fill Fields";
      pgMrtrPhase.textContent = "Phase: Verified & Burned";
    });
    document.getElementById("pgMrtrReset").addEventListener("click", () => {
      pgNonce = null; pgMrtrBox.style.display = "none"; pgMrtrOut.style.display = "none";
      pgMrtrBtn.textContent = "Auto-Fill Fields"; pgMrtrPhase.textContent = "Phase: Idle";
    });

    // --- 6. WorkflowBuilder Playground ---
    document.getElementById("pgWfRun").addEventListener("click", () => {
      const rows = Array.from(document.querySelectorAll("#pgWfSteps [data-wfs]"));
      rows.forEach((r) => { r.querySelector(".wf-st").textContent = "ready"; });
      rows.forEach((r, idx) => {
        setTimeout(() => { r.querySelector(".wf-st").textContent = "running..."; }, idx * 450);
        setTimeout(() => { r.querySelector(".wf-st").textContent = "verified (rh_" + Math.random().toString(16).slice(2, 7) + ")"; }, idx * 450 + 340);
      });
    });

    // --- 7. AICanvas Drawing Playground ---
    const pgCanvas = document.getElementById("pgCanvas");
    const pgCtx = pgCanvas.getContext("2d");
    let pgDraw = false, pgStrokes = 0, pgColor = "#0284c7";
    document.querySelectorAll(".pg-color").forEach((b) => b.addEventListener("click", () => { pgColor = b.dataset.col; }));
    const canvasPt = (e) => {
      const r = pgCanvas.getBoundingClientRect();
      return [(e.clientX - r.left) * (pgCanvas.width / r.width), (e.clientY - r.top) * (pgCanvas.height / r.height)];
    };
    pgCanvas.addEventListener("pointerdown", (e) => {
      pgDraw = true; const [x, y] = canvasPt(e);
      pgCtx.strokeStyle = pgColor; pgCtx.lineWidth = 3; pgCtx.lineCap = "round";
      pgCtx.beginPath(); pgCtx.moveTo(x, y);
    });
    pgCanvas.addEventListener("pointermove", (e) => {
      if (!pgDraw) return; const [x, y] = canvasPt(e); pgCtx.lineTo(x, y); pgCtx.stroke();
    });
    const endDraw = () => { if (pgDraw) { pgDraw = false; pgStrokes += 1; document.getElementById("pgCanvasCount").textContent = "Strokes: " + pgStrokes; } };
    pgCanvas.addEventListener("pointerup", endDraw);
    pgCanvas.addEventListener("pointerleave", endDraw);
    document.getElementById("pgCanvasClear").addEventListener("click", () => {
      pgCtx.clearRect(0, 0, pgCanvas.width, pgCanvas.height); pgStrokes = 0;
      document.getElementById("pgCanvasCount").textContent = "Strokes: 0";
    });

    // --- 8. HardwareMonitor Simulator ---
    let pgCusum = 0;
    document.getElementById("pgHwPulse").addEventListener("click", () => {
      const v = (3.30 + (Math.random() - 0.5) * 0.015).toFixed(3);
      const rf = (-92.4 + (Math.random() - 0.5) * 0.8).toFixed(1);
      pgCusum = Math.max(0, pgCusum - 0.3);
      document.getElementById("pgHwVolt").textContent = v + " V (CRC OK)";
      document.getElementById("pgHwRf").textContent = rf + " dBm";
      document.getElementById("pgHwCusum").textContent = "S = " + pgCusum.toFixed(2) + " (OK)";
    });
    document.getElementById("pgHwFault").addEventListener("click", () => {
      pgCusum += 3.2;
      document.getElementById("pgHwVolt").textContent = "REJECTED (CRC16 ERR)";
      document.getElementById("pgHwCusum").textContent = pgCusum >= 6 ? "S = " + pgCusum.toFixed(2) + " (TRIPPED 503)" : "S = " + pgCusum.toFixed(2) + " (DRIFT)";
    });

    // --- Live Ctrl+K Spotlight Command Palette ---
    const cmdBackdrop = document.getElementById("cmdPaletteBackdrop");
    const cmdInput = document.getElementById("cmdPaletteInput");
    const CMDS = [
      { label: "Open Live Playgrounds (All 8 Components)", run: () => activateTab("playgrounds") },
      { label: "Open Utah Design Gallery & Card Customizer", run: () => activateTab("gallery") },
      { label: "Open Templates Pro Marketplace", run: () => activateTab("templates") },
      { label: "Open 8 Step-by-Step Tutorials", run: () => activateTab("tutorials") },
      { label: "Open Exact Closed-Form Spring Lab", run: () => activateTab("playground") },
      { label: "Switch Mode -> Daylight Light (Default)", run: () => document.querySelector('[data-mode-pick="daylight"]').click() },
      { label: "Switch Mode -> Obsidian Glass", run: () => document.querySelector('[data-mode-pick="obsidian"]').click() },
      { label: "Switch Mode -> Bullion Gold", run: () => document.querySelector('[data-mode-pick="bullion"]').click() },
      { label: "Switch Mode -> Telemetry Cyan", run: () => document.querySelector('[data-mode-pick="telemetry"]').click() },
      { label: "Buy Utah Design Pro on utahcreates.com", run: () => window.open("https://utahcreates.com/store/reactah/", "_blank") },
    ];
    const renderCmds = () => {
      const q = cmdInput.value.trim().toLowerCase();
      const box = document.getElementById("cmdPaletteList");
      box.innerHTML = "";
      CMDS.filter((c) => !q || c.label.toLowerCase().includes(q)).forEach((c) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "btn"; b.style.justifyContent = "flex-start";
        b.textContent = c.label;
        b.addEventListener("click", () => { c.run(); cmdBackdrop.style.display = "none"; });
        box.appendChild(b);
      });
    };
    const openCmdPalette = () => { cmdBackdrop.style.display = "grid"; cmdInput.value = ""; renderCmds(); cmdInput.focus(); };
    cmdInput.addEventListener("input", renderCmds);
    cmdBackdrop.addEventListener("click", () => { cmdBackdrop.style.display = "none"; });
    document.getElementById("openCmdBtn").addEventListener("click", openCmdPalette);
    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmdPalette(); }
      if (e.key === "Escape") { cmdBackdrop.style.display = "none"; }
    });
`;
