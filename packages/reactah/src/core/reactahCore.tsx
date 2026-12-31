import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useSpring } from "../motion/useSpring";

export type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

export interface LocalBridgeConfig {
  /** Local Path B MCP 2026-07-28 URL (default: http://127.0.0.1:8723/mcp) */
  url: string;
  token: string;
}

export interface ReactahStore<T extends Record<string, unknown>> {
  get: () => T;
  set: (patch: Partial<T> | ((prev: T) => Partial<T>)) => void;
  /** Runs an async AI action with instant optimistic preview + automatic rollback on failure */
  runOptimistic: <R>(
    previewPatch: Partial<T>,
    task: (signal: AbortSignal) => Promise<Result<R>>,
    onSuccess: (before: T, result: R) => Partial<T>
  ) => Promise<Result<R>>;
  subscribe: (fn: () => void) => () => void;
  dispose: () => void;
}

/**
 * Creates a zero-boilerplate store with auto-save (localStorage) and live cross-tab sync.
 * Complexity: Time O(1) read, O(L) notify where L = active listeners; Space O(|T| + L).
 */
export function createStore<T extends Record<string, unknown>>(
  name: string,
  initial: T,
  opts: { saveLocally?: boolean; syncTabs?: boolean } = { saveLocally: true, syncTabs: true }
): ReactahStore<T> {
  let state: T = { ...initial };
  let version = 0;

  if (opts.saveLocally && typeof window !== "undefined") {
    try {
      const saved = window.localStorage.getItem(`reactah::${name}`);
      if (saved) state = { ...state, ...(JSON.parse(saved) as Partial<T>) };
    } catch {
      // Corrupted local cache falls back safely to initial state
    }
  }

  const listeners = new Set<() => void>();
  const channel =
    opts.syncTabs && typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel(`reactah-sync::${name}`)
      : null;
  let broadcastTimer: ReturnType<typeof setTimeout> | null = null;

  const commit = (next: T, broadcast: boolean): void => {
    state = next;
    version += 1;
    if (opts.saveLocally && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(`reactah::${name}`, JSON.stringify(state));
      } catch {
        // Ignore storage quota errors gracefully
      }
    }
    if (broadcast && channel) {
      if (broadcastTimer) clearTimeout(broadcastTimer);
      const snap = state;
      const ver = version;
      broadcastTimer = setTimeout(() => {
        try {
          channel.postMessage({ state: snap, version: ver });
        } catch {
          // Ignore closed channel
        }
      }, 50);
    }
    for (const fn of listeners) fn();
  };

  if (channel) {
    channel.onmessage = (ev: MessageEvent<{ state?: T; version?: number }>): void => {
      if (ev.data?.state && typeof ev.data.version === "number" && ev.data.version >= version) {
        commit(ev.data.state, false);
      }
    };
  }

  return {
    get: () => state,
    set: (patch) => {
      const delta = typeof patch === "function" ? patch(state) : patch;
      commit({ ...state, ...delta }, true);
    },
    runOptimistic: async (previewPatch, task, onSuccess) => {
      const before = state;
      const ctrl = new AbortController();
      commit({ ...state, ...previewPatch }, false);
      try {
        const res = await task(ctrl.signal);
        if (!res.ok) {
          commit(before, false);
          return res;
        }
        commit({ ...before, ...onSuccess(before, res.value) }, true);
        return res;
      } catch (err: unknown) {
        commit(before, false);
        return { ok: false, error: err instanceof Error ? err.message : "Action failed" };
      }
    },
    subscribe: (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    dispose: () => {
      channel?.close();
      listeners.clear();
    },
  };
}

/**
 * Reads a reactive slice from any ReactahStore without unnecessary re-renders.
 * Complexity: Time O(1), Space O(1).
 */
export function useStore<T extends Record<string, unknown>, S>(
  store: ReactahStore<T>,
  pick: (state: T) => S
): S {
  return useSyncExternalStore(
    store.subscribe,
    () => pick(store.get()),
    () => pick(store.get())
  );
}

/**
 * Adds 1-line bounded Undo / Redo history to any ReactahStore.
 * Complexity: Time O(1) per undo/redo, Space O(limit * |T|).
 */
export function useUndo<T extends Record<string, unknown>>(store: ReactahStore<T>, limit = 40) {
  const past = useRef<T[]>([]);
  const future = useRef<T[]>([]);
  const [, redraw] = useState(0);

  return {
    saveStep: (patch: Partial<T>) => {
      past.current.push(store.get());
      if (past.current.length > limit) past.current.shift();
      future.current = [];
      store.set(patch);
      redraw((n) => n + 1);
    },
    undo: () => {
      const prev = past.current.pop();
      if (!prev) return false;
      future.current.push(store.get());
      store.set(prev);
      redraw((n) => n + 1);
      return true;
    },
    redo: () => {
      const next = future.current.pop();
      if (!next) return false;
      past.current.push(store.get());
      store.set(next);
      redraw((n) => n + 1);
      return true;
    },
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
  };
}

interface ToastItem {
  id: string;
  text: string;
  kind: "info" | "ok" | "error";
}

export interface ReactahContextValue {
  bridge: LocalBridgeConfig;
  theme: "dark" | "light";
  toggleTheme: () => void;
  notify: (text: string, kind?: ToastItem["kind"]) => void;
  callAI: <TOut>(
    tool: string,
    args: Record<string, unknown>,
    signal?: AbortSignal
  ) => Promise<Result<TOut>>;
}

const ReactahCtx = createContext<ReactahContextValue | null>(null);

/**
 * Accesses Reactah theme controls, toast notifications, and the local Path B MCP bridge.
 * Complexity: Time O(1), Space O(1).
 */
export function useReactah(): ReactahContextValue {
  const ctx = useContext(ReactahCtx);
  if (!ctx) throw new Error("Wrap your app in <ReactahApp> to use Reactah hooks.");
  return ctx;
}

/**
 * One-tag root wrapper for every Reactah app.
 * Sets up OKLCH dark/light theme, local Path B MCP 2026-07-28 bridge, and animated ToastStack.
 */
export function ReactahApp({
  bridge = { url: "http://127.0.0.1:8723/mcp", token: "dev-local-reactah-token" },
  defaultTheme = "light",
  children,
}: {
  bridge?: LocalBridgeConfig;
  defaultTheme?: "dark" | "light";
  children: React.ReactNode;
}): React.JSX.Element {
  const [theme, setTheme] = useState<"dark" | "light">(defaultTheme);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const notify = useCallback((text: string, kind: ToastItem["kind"] = "info"): void => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev.slice(-3), { id, text, kind }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const callAI = useCallback(
    async <TOut,>(
      tool: string,
      args: Record<string, unknown>,
      signal?: AbortSignal
    ): Promise<Result<TOut>> => {
      try {
        const res = await fetch(bridge.url, {
          method: "POST",
          signal,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json, text/event-stream",
            Authorization: `Bearer ${bridge.token}`,
            "Mcp-Method": "tools/call",
            "X-MCP-Method": "tools/call",
            "Mcp-Name": tool,
          },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: crypto.randomUUID(),
            method: "tools/call",
            params: { name: tool, arguments: args },
          }),
        });
        if (!res.ok) return { ok: false, error: `Local AI bridge returned HTTP ${res.status}` };
        const body = (await res.json()) as { result?: TOut; error?: { message?: string } };
        if (body.error) return { ok: false, error: body.error.message ?? "Tool error" };
        if (body.result === undefined) return { ok: false, error: "Empty local AI response" };
        return { ok: true, value: body.result };
      } catch (err: unknown) {
        return { ok: false, error: err instanceof Error ? err.message : "Local bridge offline" };
      }
    },
    [bridge.token, bridge.url]
  );

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  return (
    <ReactahCtx.Provider value={{ bridge, theme, toggleTheme, notify, callAI }}>
      <main className="rt-shell">{children}</main>
      <div className="rt-toast-stack" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="rt-card"
            style={{
              padding: "12px 16px",
              borderColor:
                t.kind === "ok"
                  ? "var(--rt-ok)"
                  : t.kind === "error"
                    ? "var(--rt-err)"
                    : "var(--rt-border)",
            }}
          >
            {t.text}
          </div>
        ))}
      </div>
    </ReactahCtx.Provider>
  );
}

const LIVE_CACHE = new Map<string, { value: unknown; ts: number }>();

/**
 * Baked-in private Stale-While-Revalidate data loader (replaces TanStack Query).
 * Complexity: Time O(1) cache lookup, Space O(K) cached keys.
 */
export function useLiveFetch<T>(
  cacheKey: string,
  toolName: string,
  args: Record<string, unknown>,
  freshMs = 12_000
) {
  const { callAI } = useReactah();
  const cached = LIVE_CACHE.get(cacheKey);
  const [data, setData] = useState<T | null>(cached ? (cached.value as T) : null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!cached);

  const argsRef = useRef(args);
  argsRef.current = args;

  const load = useCallback(
    async (signal: AbortSignal, force: boolean) => {
      const hit = LIVE_CACHE.get(cacheKey);
      if (!force && hit && Date.now() - hit.ts < freshMs) {
        setData(hit.value as T);
        setLoading(false);
        return;
      }
      setLoading(true);
      const res = await callAI<T>(toolName, argsRef.current, signal);
      if (signal.aborted) return;
      if (res.ok) {
        LIVE_CACHE.set(cacheKey, { value: res.value, ts: Date.now() });
        setData(res.value);
        setError(null);
      } else {
        setError(res.error);
      }
      setLoading(false);
    },
    [cacheKey, callAI, freshMs, toolName]
  );

  useEffect(() => {
    const ctrl = new AbortController();
    void load(ctrl.signal, false);
    return () => ctrl.abort();
  }, [load]);

  return {
    data,
    error,
    loading,
    refresh: () => {
      const ctrl = new AbortController();
      return load(ctrl.signal, true);
    },
  };
}

/**
 * Keep-alive page switcher that preserves mounted AI state and buffers across tab changes.
 * Complexity: Time O(R) where R = tab count, Space O(R).
 */
export function TabPages<K extends string>({
  activeTab,
  onSelect,
  tabs,
}: {
  activeTab: K;
  onSelect: (tab: K) => void;
  tabs: readonly { id: K; label: string; view: React.ReactNode }[];
}): React.JSX.Element {
  return (
    <section style={{ display: "grid", gap: "16px" }}>
      <nav className="rt-tabs" aria-label="Workspace Tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className="rt-tab-btn"
            aria-current={activeTab === tab.id ? "page" : undefined}
            onClick={() => onSelect(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <div>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            style={{ display: activeTab === tab.id ? "block" : "none" }}
            aria-hidden={activeTab !== tab.id}
          >
            {tab.view}
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * Ctrl+K / Cmd+K Spotlight Command Palette powered by exact analytical spring motion.
 * Complexity: Time O(C) command filtering, Space O(C).
 */
export function CommandBar({
  commands,
}: {
  commands: readonly { id: string; label: string; run: () => void }[];
}): React.JSX.Element | null {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const scale = useSpring(open ? 1 : 0.92, "snappy");

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!open) return null;
  const matched = commands.filter((c) => c.label.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="rt-cmd-backdrop" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Reactah Command Bar"
        className="rt-card rt-cmd-dialog"
        style={{ transform: `scale(${scale})` }}
        onClick={(e) => e.stopPropagation()}
      >
        <input
          autoFocus
          className="rt-input"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Type a command (e.g. Toggle Theme, Open Video Studio)..."
        />
        <div style={{ display: "grid", gap: "8px", marginTop: "12px" }}>
          {matched.map((cmd) => (
            <button
              key={cmd.id}
              type="button"
              className="rt-btn"
              style={{ textAlign: "left" }}
              onClick={() => {
                cmd.run();
                setOpen(false);
              }}
            >
              {cmd.label}
            </button>
          ))}
          {matched.length === 0 && (
            <p style={{ margin: "6px 0 0", color: "var(--rt-muted)", fontSize: "0.9rem" }}>
              No matching commands.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
