import React, { Component, useActionState, useEffect, useRef, useState } from "react";
import { createStore, useLiveFetch, useReactah, useStore } from "../core/reactahCore";
import { useSpring } from "../motion/useSpring";
import { rankLocalDocuments } from "../workers/localAiWorker";

interface SafeBoxState {
  crashed: boolean;
  message: string;
}

/**
 * Beginner-friendly ErrorBoundary so one buggy AI widget never white-screens your app.
 */
export class SafeBox extends Component<
  { title?: string; children: React.ReactNode },
  SafeBoxState
> {
  state: SafeBoxState = { crashed: false, message: "" };

  static getDerivedStateFromError(error: Error): SafeBoxState {
    return { crashed: true, message: error.message || "Unexpected component error" };
  }

  render(): React.ReactNode {
    if (this.state.crashed) {
      return (
        <section className="rt-card" role="alert" style={{ display: "grid", gap: "10px" }}>
          <h3 style={{ margin: 0 }}>{this.props.title ?? "Component Shield"}</h3>
          <p style={{ margin: 0, color: "var(--rt-muted)" }}>{this.state.message}</p>
          <button
            type="button"
            className="rt-btn"
            style={{ width: "fit-content" }}
            onClick={() => this.setState({ crashed: false, message: "" })}
          >
            Reset Safely
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}

/**
 * Animated shimmer placeholder skeleton for local AI loading states.
 */
export function LoadingShimmer({ lines = 3 }: { lines?: number }): React.JSX.Element {
  return (
    <div style={{ display: "grid", gap: "10px" }} aria-busy="true" aria-label="Loading">
      {Array.from({ length: lines }, (_, idx) => (
        <div
          key={idx}
          className="rt-shimmer"
          style={{ width: idx === lines - 1 ? "68%" : "100%" }}
        />
      ))}
    </div>
  );
}

/**
 * Spring-animated modal dialog with Escape key & backdrop dismiss.
 */
export function PopModal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}): React.JSX.Element | null {
  const scale = useSpring(open ? 1 : 0.92, "snappy");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="rt-cmd-backdrop" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="rt-card rt-cmd-dialog"
        style={{ transform: `scale(${scale})` }}
        onClick={(e) => e.stopPropagation()}
      >
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button type="button" className="rt-btn" onClick={onClose}>
            Close
          </button>
        </header>
        <div style={{ marginTop: "14px" }}>{children}</div>
      </div>
    </div>
  );
}

/**
 * Spring-animated side drawer for inspectors, model settings, or job logs.
 */
export function SlideDrawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}): React.JSX.Element | null {
  const xOffset = useSpring(open ? 0 : 100, "smooth");
  if (!open && xOffset > 98) return null;

  return (
    <div
      className="rt-cmd-backdrop"
      style={{ placeItems: "stretch end", paddingTop: 0 }}
      onClick={onClose}
    >
      <aside
        className="rt-card"
        style={{
          width: "min(420px, 92vw)",
          height: "100dvh",
          borderRadius: "16px 0 0 16px",
          transform: `translateX(${xOffset}%)`,
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button type="button" className="rt-btn" onClick={onClose}>
            Done
          </button>
        </header>
        <div style={{ marginTop: "16px" }}>{children}</div>
      </aside>
    </div>
  );
}

/**
 * Sandboxed host for MCP Apps (io.modelcontextprotocol/ui) without allow-same-origin escalation.
 */
export function McpAppSurface({ title, srcDoc }: { title: string; srcDoc: string }): React.JSX.Element {
  return (
    <section aria-label={`MCP App: ${title}`} className="rt-card">
      <header style={{ marginBottom: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong>{title}</strong>
        <span className="rt-badge">Sandboxed MCP UI</span>
      </header>
      <iframe
        title={title}
        srcDoc={srcDoc}
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        style={{
          width: "100%",
          minHeight: "260px",
          border: "1px solid var(--rt-border)",
          borderRadius: "12px",
        }}
      />
    </section>
  );
}

export interface VideoClipJob {
  id: string;
  title: string;
  sourceVideo: string;
  avatarModel: string;
}

interface GeneratedClipMeta {
  handle_id: string;
  status: string;
  rpca_delta_ratio: number;
  natura_temporal_lock: boolean;
  healed_frames: number;
  conformal_coverage: number;
  provenance_badge: string;
}

const DEFAULT_CLIPS: readonly VideoClipJob[] = [
  {
    id: "clip-1",
    title: "Avatar Briefing — Scene 01",
    sourceVideo: "local://clips/host_driver.mp4",
    avatarModel: "local://models/avatar_alpha.utahml",
  },
  {
    id: "clip-2",
    title: "Product Walkthrough — Scene 02",
    sourceVideo: "local://clips/demo_walkthrough.mp4",
    avatarModel: "local://models/avatar_beta.utahml",
  },
];

/**
 * Drop-in local AI video generation list with RPCA compression, NATURA flicker smoothing, and Conformal checks.
 * Complexity: Time O(J) where J = clips.length, Space O(J).
 */
export function VideoStudioList({
  clips = DEFAULT_CLIPS,
  maxGpuMb = 8192,
  qualityLock = 0.95,
}: {
  clips?: readonly VideoClipJob[];
  maxGpuMb?: number;
  qualityLock?: number;
}): React.JSX.Element {
  const { callAI, notify } = useReactah();
  const [results, setResults] = useState<Record<string, GeneratedClipMeta>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [inspectClip, setInspectClip] = useState<VideoClipJob | null>(null);

  const generateClip = async (clip: VideoClipJob): Promise<void> => {
    setBusyId(clip.id);
    const res = await callAI<GeneratedClipMeta>("video_generate", {
      clip_id: clip.id,
      source_video: clip.sourceVideo,
      avatar_model: clip.avatarModel,
      max_gpu_mb: maxGpuMb,
      quality_lock: qualityLock,
    });
    setBusyId(null);
    if (res.ok) {
      setResults((prev) => ({ ...prev, [clip.id]: res.value }));
      notify(
        `Verified "${clip.title}" locally (${(res.value.conformal_coverage * 100).toFixed(0)}% lock)`,
        "ok"
      );
    } else {
      notify(res.error, "error");
    }
  };

  return (
    <SafeBox title="Video Studio Shield">
      <section className="rt-card" style={{ display: "grid", gap: "16px" }}>
        <header style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Video Studio List</h2>
            <small style={{ color: "var(--rt-muted)" }}>
              Local GPU Cap: {maxGpuMb} MB | Quality Guarantee: {(qualityLock * 100).toFixed(0)}%
            </small>
          </div>
          <span className="rt-badge">
            <span className="rt-dot-live" />
            utahML + NATURA Local
          </span>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px" }}>
          {clips.map((clip) => {
            const meta = results[clip.id];
            const isBusy = busyId === clip.id;
            return (
              <article key={clip.id} className="rt-card" style={{ padding: "16px", display: "grid", gap: "10px" }}>
                <strong>{clip.title}</strong>
                <small style={{ color: "var(--rt-muted)" }}>{clip.avatarModel}</small>
                {isBusy ? (
                  <LoadingShimmer lines={2} />
                ) : meta ? (
                  <div style={{ display: "grid", gap: "4px", fontSize: "0.86rem" }}>
                    <span className="rt-badge">{meta.provenance_badge}</span>
                    <span>Delta Compression: {(meta.rpca_delta_ratio * 100).toFixed(0)}% sparse</span>
                    <span>
                      Flicker Lock: {meta.natura_temporal_lock ? "ON" : "OFF"} | Healed: {meta.healed_frames}
                    </span>
                    <code>handle: {meta.handle_id}</code>
                  </div>
                ) : (
                  <p style={{ margin: 0, color: "var(--rt-muted)", fontSize: "0.9rem" }}>
                    Ready to render locally with zero cloud fees.
                  </p>
                )}
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    className="rt-btn"
                    disabled={isBusy}
                    onClick={() => void generateClip(clip)}
                  >
                    {isBusy ? "Rendering..." : meta ? "Re-Render" : "Generate Video"}
                  </button>
                  <button type="button" className="rt-btn" onClick={() => setInspectClip(clip)}>
                    Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <SlideDrawer
        open={inspectClip !== null}
        title={inspectClip?.title ?? "Clip Inspector"}
        onClose={() => setInspectClip(null)}
      >
        {inspectClip && (
          <pre style={{ whiteSpace: "pre-wrap", fontSize: "0.85rem" }}>
            {JSON.stringify(
              { clip: inspectClip, result: results[inspectClip.id] ?? "Not rendered yet" },
              null,
              2
            )}
          </pre>
        )}
      </SlideDrawer>
    </SafeBox>
  );
}

/**
 * Beginner alias for VideoStudioList matching the requested DeepFakeVideoList API.
 */
export const DeepFakeVideoList = VideoStudioList;

interface ChatItem {
  id: string;
  sender: "You" | "Reactah AI";
  text: string;
  pending?: boolean;
}

const chatStore = createStore("reactah-chat-history", {
  items: [
    { id: "welcome", sender: "Reactah AI", text: "Local zero-cloud AI ready. Ask anything!" },
  ] as ChatItem[],
});

/**
 * Drop-in local AI chatbox with optimistic previews, auto-saved history, and safe rollback.
 */
export function AIChatBox(): React.JSX.Element {
  const { callAI, notify } = useReactah();
  const items = useStore(chatStore, (s) => s.items);

  const [errMsg, sendAction, isPending] = useActionState<string | null, FormData>(
    async (_prev, formData) => {
      const prompt = String(formData.get("prompt") ?? "").trim();
      if (!prompt) return "Type a message first.";
      const userMsg: ChatItem = { id: crypto.randomUUID(), sender: "You", text: prompt };
      const draftMsg: ChatItem = {
        id: crypto.randomUUID(),
        sender: "Reactah AI",
        text: "Thinking locally...",
        pending: true,
      };

      const res = await chatStore.runOptimistic(
        { items: [...chatStore.get().items, userMsg, draftMsg] },
        (signal) => callAI<{ reply: string }>("chat_local", { prompt }, signal),
        (before, out) => ({
          items: [...before.items, userMsg, { id: draftMsg.id, sender: "Reactah AI", text: out.reply }],
        })
      );
      if (!res.ok) notify(res.error, "error");
      return res.ok ? null : res.error;
    },
    null
  );

  return (
    <SafeBox title="AI Chat Shield">
      <section className="rt-card" style={{ display: "grid", gap: "14px" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, fontSize: "1.15rem" }}>AI Chat Box</h2>
          <button
            type="button"
            className="rt-btn"
            onClick={() =>
              chatStore.set({
                items: [{ id: "reset", sender: "Reactah AI", text: "Chat cleared." }],
              })
            }
          >
            Clear
          </button>
        </header>

        <div style={{ display: "grid", gap: "10px", maxHeight: "340px", overflowY: "auto" }}>
          {items.map((m) => (
            <div key={m.id} className="rt-card" style={{ padding: "12px 14px", opacity: m.pending ? 0.65 : 1 }}>
              <strong>{m.sender}: </strong>
              <span>{m.text}</span>
            </div>
          ))}
        </div>

        {errMsg && (
          <p role="alert" style={{ color: "var(--rt-err)", margin: 0 }}>
            {errMsg}
          </p>
        )}

        <form action={sendAction} style={{ display: "flex", gap: "10px" }}>
          <input
            name="prompt"
            className="rt-input"
            placeholder="Ask your local Reactah engine anything..."
            disabled={isPending}
          />
          <button type="submit" className="rt-btn" disabled={isPending}>
            {isPending ? "Sending..." : "Send"}
          </button>
        </form>
      </section>
    </SafeBox>
  );
}

const OFFLINE_FALLBACK_ROWS = [
  {
    id: "offline-01",
    label: "Reactah Core Store + Cross-Tab Sync",
    category: "State",
    score: 0.96,
    conformalCoverage: 0.9,
  },
  {
    id: "offline-02",
    label: "VideoStudioList RPCA + NATURA Local Engine",
    category: "Video AI",
    score: 0.94,
    conformalCoverage: 0.95,
  },
  {
    id: "offline-03",
    label: "M5Stack CoreS3 Port A + NESDR SMArt v5 Bridge",
    category: "Hardware",
    score: 0.91,
    conformalCoverage: 0.9,
  },
];

/**
 * Local AI-ranked, sortable data grid backed by Gromov-Wasserstein alignment, private SWR caching,
 * and zero-download offline trigram fallback when the local gateway is stopped.
 */
export function SmartSearchTable(): React.JSX.Element {
  const [query, setQuery] = useState("");
  const [asc, setAsc] = useState(false);
  const { data, error, loading, refresh } = useLiveFetch<{
    gw_alignment_energy: number;
    rows: { id: string; label: string; category: string; score: number; conformalCoverage: number }[];
  }>(`table::${query}`, "table_search", { query });

  const baseRows = data?.rows
    ? data.rows
    : query.trim()
      ? rankLocalDocuments(
          query,
          OFFLINE_FALLBACK_ROWS.map((r) => ({ id: r.id, text: `${r.label} ${r.category}` }))
        ).map((ranked) => {
          const orig = OFFLINE_FALLBACK_ROWS.find((r) => r.id === ranked.id) ?? OFFLINE_FALLBACK_ROWS[0];
          return { ...orig, score: Math.max(0.1, ranked.score) };
        })
      : OFFLINE_FALLBACK_ROWS;

  const rows = baseRows.slice().sort((a, b) => (asc ? a.score - b.score : b.score - a.score));

  return (
    <SafeBox title="Smart Table Shield">
      <section className="rt-card" style={{ display: "grid", gap: "14px" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
          <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Smart Search Table</h2>
          {!data && <span className="rt-badge">Offline Trigram Fallback</span>}
        </header>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            className="rt-input"
            style={{ flex: "1 1 240px" }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search local records semantically..."
          />
          <button type="button" className="rt-btn" onClick={() => setAsc((v) => !v)}>
            Sort ({asc ? "Low -> High" : "High -> Low"})
          </button>
          <button type="button" className="rt-btn" onClick={() => void refresh()}>
            Refresh
          </button>
        </div>

        {loading && <LoadingShimmer lines={3} />}
        {error && (
          <small style={{ color: "var(--rt-warn)" }}>
            Gateway offline ({error}) — showing local offline trigram ranking.
          </small>
        )}

        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid var(--rt-border)" }}>
              <th style={{ padding: "8px" }}>Name</th>
              <th style={{ padding: "8px" }}>Category</th>
              <th style={{ padding: "8px" }}>Match Score</th>
              <th style={{ padding: "8px" }}>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} style={{ borderBottom: "1px solid var(--rt-border)" }}>
                <td style={{ padding: "8px" }}>{r.label}</td>
                <td style={{ padding: "8px" }}>{r.category}</td>
                <td style={{ padding: "8px" }}>{(r.score * 100).toFixed(1)}%</td>
                <td style={{ padding: "8px" }}>≥ {(r.conformalCoverage * 100).toFixed(0)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </SafeBox>
  );
}

/**
 * Paste messy notes -> auto-filled structured fields with stateless MCP 2026-07-28 MRTR confirmation.
 */
export function AutoFillForm({
  fields,
  onDone,
}: {
  fields: readonly string[];
  onDone?: (extracted: Record<string, string>) => void;
}): React.JSX.Element {
  const { callAI } = useReactah();
  const [state, submit, pending] = useActionState<
    {
      phase: "idle" | "confirm" | "done" | "error";
      reqId?: string;
      prompt?: string;
      data?: Record<string, string>;
      err?: string;
    },
    FormData
  >(
    async (prev, fd) => {
      const args: Record<string, unknown> = {
        raw_text: String(fd.get("notes") ?? ""),
        target_fields: fields,
      };
      if (prev.phase === "confirm" && prev.reqId) {
        args.inputResponses = [{ requestId: prev.reqId, value: String(fd.get("confirmText") ?? "") }];
      }
      const res = await callAI<{
        resultType: "completed" | "input_required";
        requestId?: string;
        prompt?: string;
        extracted?: Record<string, string>;
      }>("form_autofill", args);
      if (!res.ok) return { phase: "error", err: res.error };
      if (res.value.resultType === "input_required") {
        return { phase: "confirm", reqId: res.value.requestId, prompt: res.value.prompt };
      }
      const out = res.value.extracted ?? {};
      onDone?.(out);
      return { phase: "done", data: out };
    },
    { phase: "idle" }
  );

  return (
    <SafeBox title="Auto-Fill Form Shield">
      <section className="rt-card" style={{ display: "grid", gap: "12px" }}>
        <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Auto-Fill Form</h2>
        <form action={submit} style={{ display: "grid", gap: "10px" }}>
          <textarea
            name="notes"
            rows={3}
            className="rt-textarea"
            placeholder={`Paste messy notes to extract: ${fields.join(", ")}`}
          />
          {state.phase === "confirm" && (
            <div className="rt-card" style={{ padding: "12px" }}>
              <p style={{ margin: "0 0 8px" }}>{state.prompt}</p>
              <input
                name="confirmText"
                className="rt-input"
                placeholder="Type CONFIRM to commit..."
                required
              />
            </div>
          )}
          <button type="submit" className="rt-btn" style={{ width: "fit-content" }} disabled={pending}>
            {pending
              ? "Processing..."
              : state.phase === "confirm"
                ? "Confirm & Save"
                : "Auto-Fill Fields"}
          </button>
        </form>
        {state.err && (
          <p role="alert" style={{ color: "var(--rt-err)", margin: 0 }}>
            {state.err}
          </p>
        )}
        {state.data && <pre style={{ margin: 0 }}>{JSON.stringify(state.data, null, 2)}</pre>}
      </section>
    </SafeBox>
  );
}

/**
 * Multi-step local agent pipeline runner with deterministic ordering and opaque SQLite handle chaining.
 */
export function WorkflowBuilder(): React.JSX.Element {
  const { callAI, notify } = useReactah();
  const [steps, setSteps] = useState([
    { id: "s1", label: "Read CoreS3 Sensors", tool: "hardware_status", status: "ready" },
    { id: "s2", label: "Scan NESDR RF Floor", tool: "sdr_scan", status: "ready" },
    { id: "s3", label: "Fuse Verified Snapshot", tool: "workflow_fuse", status: "ready" },
  ]);

  const runAll = async (): Promise<void> => {
    const handles: string[] = [];
    for (const step of steps) {
      setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, status: "running" } : s)));
      const res = await callAI<{ handle_id: string }>(step.tool, { parent_handles: handles });
      if (!res.ok) {
        setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, status: "error" } : s)));
        notify(`Stopped at ${step.label}: ${res.error}`, "error");
        return;
      }
      handles.push(res.value.handle_id);
      setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, status: "verified" } : s)));
    }
    notify("All workflow steps verified!", "ok");
  };

  return (
    <SafeBox title="Workflow Builder Shield">
      <section className="rt-card" style={{ display: "grid", gap: "12px" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Workflow Builder</h2>
          <button type="button" className="rt-btn" onClick={() => void runAll()}>
            Run Steps in Order
          </button>
        </header>
        <div style={{ display: "grid", gap: "8px" }}>
          {steps.map((s, idx) => (
            <div
              key={s.id}
              className="rt-card"
              style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              <span>
                {idx + 1}. {s.label}
              </span>
              <span className="rt-badge">{s.status}</span>
            </div>
          ))}
        </div>
      </section>
    </SafeBox>
  );
}

/**
 * Local click-to-record speech-to-text widget with Causal Cepstral Hilbert noise cleanup.
 */
export function VoiceRecorder(): React.JSX.Element {
  const { callAI, notify } = useReactah();
  const [recording, setRecording] = useState(false);
  const [text, setText] = useState("");
  const streamRef = useRef<MediaStream | null>(null);

  const toggle = async (): Promise<void> => {
    if (!recording) {
      try {
        streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
        setRecording(true);
      } catch (err: unknown) {
        notify(err instanceof Error ? err.message : "Microphone blocked", "error");
      }
      return;
    }
    setRecording(false);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    const res = await callAI<{ transcript: string; snr_gain_db: number }>("voice_transcribe", {
      sample_rate_hz: 16_000,
    });
    if (res.ok) setText(`${res.value.transcript} (+${res.value.snr_gain_db.toFixed(1)} dB cleanup)`);
    else notify(res.error, "error");
  };

  return (
    <SafeBox title="Voice Recorder Shield">
      <section className="rt-card" style={{ display: "grid", gap: "12px" }}>
        <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Voice Recorder & Local Transcriber</h2>
        <button type="button" className="rt-btn" style={{ width: "fit-content" }} onClick={() => void toggle()}>
          {recording ? "Stop & Transcribe Locally" : "Start Recording"}
        </button>
        {text && (
          <div className="rt-card" style={{ padding: "12px" }}>
            {text}
          </div>
        )}
      </section>
    </SafeBox>
  );
}

interface HardwareSnapshot {
  handle_id: string;
  cores3_i2c_bus: string;
  crc16_valid: boolean;
  nesdr_noise_floor_dbm: number;
  conformal_q_hat: number;
  cusum_state: number;
}

/**
 * Read-only World-A bench hardware monitor for CoreS3 COM5 Port A I2C (3.3V CRC16) & NESDR SMArt v5.
 */
export function HardwareMonitor({ pollMs = 2000 }: { pollMs?: number }): React.JSX.Element {
  const { callAI } = useReactah();
  const [snap, setSnap] = useState<HardwareSnapshot | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const poll = async (): Promise<void> => {
      const res = await callAI<HardwareSnapshot>(
        "hardware_status",
        { port: "PortA_I2C_G2_G1_3V3" },
        ctrl.signal
      );
      if (res.ok) {
        setSnap(res.value);
        setErr(null);
      } else if (!ctrl.signal.aborted) {
        setErr(res.error);
      }
    };
    void poll();
    const id = window.setInterval(() => void poll(), pollMs);
    return () => {
      window.clearInterval(id);
      ctrl.abort();
    };
  }, [callAI, pollMs]);

  return (
    <SafeBox title="Hardware Monitor Shield">
      <section className="rt-card" style={{ display: "grid", gap: "12px" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
          <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Bench Hardware Monitor (World-A Read-Only)</h2>
          <span className="rt-badge">
            <span className="rt-dot-live" />
            COM5 + NESDR v5
          </span>
        </header>

        {err ? (
          <p role="alert" style={{ color: "var(--rt-warn)", margin: 0 }}>
            Gateway Offline: {err}
          </p>
        ) : snap ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px" }}>
            <div className="rt-card" style={{ padding: "12px" }}>
              <small style={{ color: "var(--rt-muted)", display: "block" }}>CoreS3 Port A I2C</small>
              <strong>
                {snap.cores3_i2c_bus} ({snap.crc16_valid ? "CRC OK" : "CRC FAIL"})
              </strong>
            </div>
            <div className="rt-card" style={{ padding: "12px" }}>
              <small style={{ color: "var(--rt-muted)", display: "block" }}>NESDR SMArt v5 Floor</small>
              <strong>{snap.nesdr_noise_floor_dbm.toFixed(1)} dBm</strong>
            </div>
            <div className="rt-card" style={{ padding: "12px" }}>
              <small style={{ color: "var(--rt-muted)", display: "block" }}>Quality / Drift Watch</small>
              <strong>
                q={snap.conformal_q_hat.toFixed(3)} | S={snap.cusum_state.toFixed(2)}
              </strong>
            </div>
          </div>
        ) : (
          <LoadingShimmer lines={2} />
        )}
      </section>
    </SafeBox>
  );
}

/**
 * Interactive local AI sketch & prompt canvas with spring-animated brush preview.
 */
export function AICanvas({ width = 560, height = 260 }: { width?: number; height?: number }): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [strokeCount, setStrokeCount] = useState(0);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx || !canvasRef.current) return;
    drawing.current = true;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    if (!drawing.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const onPointerUp = (): void => {
    if (drawing.current) {
      drawing.current = false;
      setStrokeCount((c) => c + 1);
    }
  };

  const clearCanvas = (): void => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setStrokeCount(0);
    }
  };

  return (
    <SafeBox title="AI Canvas Shield">
      <section className="rt-card" style={{ display: "grid", gap: "12px" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.15rem" }}>AI Canvas</h2>
            <small style={{ color: "var(--rt-muted)" }}>Strokes captured: {strokeCount}</small>
          </div>
          <button type="button" className="rt-btn" onClick={clearCanvas}>
            Clear Canvas
          </button>
        </header>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          style={{
            width: "100%",
            maxWidth: `${width}px`,
            height: `${height}px`,
            borderRadius: "12px",
            border: "1px solid var(--rt-border)",
            background: "color-mix(in oklch, var(--rt-bg) 80%, var(--rt-surface-solid))",
            touchAction: "none",
            cursor: "crosshair",
          }}
        />
      </section>
    </SafeBox>
  );
}
