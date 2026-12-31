import React, { useEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { advanceSpringExact, SPRING_PARAMS, type SpringPreset } from "../motion/useSpring";

export interface MountedIslandInfo {
  id: string;
  name: string;
  visible: boolean;
  mountedAt: number;
  propsKeys: string[];
}

export type IslandComponent<P = Record<string, unknown>> = React.ComponentType<
  P & { __islandId?: string; __hostEl?: HTMLElement }
>;

export type IslandLoader = () => Promise<{ default: IslandComponent } | IslandComponent>;

const registry = new Map<string, MountedIslandInfo>();
const registryListeners = new Set<() => void>();

function notifyRegistry(): void {
  for (const fn of registryListeners) fn();
}

export function getMountedIslands(): MountedIslandInfo[] {
  return Array.from(registry.values());
}

export function subscribeMountedIslands(fn: () => void): () => void {
  registryListeners.add(fn);
  return () => {
    registryListeners.delete(fn);
  };
}

/**
 * Observes document.documentElement.dataset.theme ("light" | "dark") so Reactah islands
 * stay 100% synchronized with host site theme toggles (Lights On <-> After Hours).
 * Complexity: Time O(1) per theme toggle, Space O(1).
 */
export function useHostTheme(): "light" | "dark" {
  const read = (): "light" | "dark" => {
    if (typeof document === "undefined") return "light";
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  };
  const [theme, setTheme] = useState<"light" | "dark">(read);

  useEffect(() => {
    if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
    const obs = new MutationObserver(() => setTheme(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  return theme;
}

/**
 * Tracks whether an island container is within the viewport via IntersectionObserver.
 * Enables zero-idle-compute teardown for off-screen Canvas/WebAudio simulators.
 */
export function useIslandVisible(
  ref: React.RefObject<HTMLElement | null>,
  threshold = 0.08
): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setVisible(entry.isIntersecting);
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, threshold]);
  return visible;
}

/**
 * Progressively hydrates all `[data-reactah-island]` elements under `root`.
 * Pre-rendered static SEO HTML stays intact until the island enters the viewport (or immediately when eager).
 * Complexity: Time O(I) where I = islands on page; Space O(I).
 */
export function mountIslands(
  manifest: Record<string, IslandComponent | IslandLoader>,
  root: ParentNode = document
): () => void {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-reactah-island]"));
  const roots: Root[] = [];
  const observers: IntersectionObserver[] = [];

  const hydrateNode = async (el: HTMLElement, idx: number): Promise<void> => {
    if (el.dataset.reactahMounted === "1") return;
    const name = el.dataset.reactahIsland || "";
    const entry = manifest[name];
    if (!entry) return;
    el.dataset.reactahMounted = "1";

    let props: Record<string, unknown> = {};
    const rawProps = el.dataset.props;
    if (rawProps) {
      try {
        props = JSON.parse(rawProps) as Record<string, unknown>;
      } catch {
        props = {};
      }
    }
    const scriptId = el.dataset.propsId;
    if (scriptId) {
      const scriptEl = document.getElementById(scriptId);
      if (scriptEl?.textContent) {
        try {
          props = { ...props, ...(JSON.parse(scriptEl.textContent) as Record<string, unknown>) };
        } catch {
          // ignore malformed script JSON
        }
      }
    }

    let Comp: IslandComponent;
    if (entry.length === 0 && typeof entry === "function" && !("prototype" in entry && (entry as { prototype?: { isReactComponent?: unknown } }).prototype?.isReactComponent)) {
      try {
        const maybePromise = (entry as IslandLoader)();
        if (maybePromise && typeof (maybePromise as Promise<unknown>).then === "function") {
          const loaded = await maybePromise;
          Comp = "default" in loaded ? loaded.default : loaded;
        } else {
          Comp = entry as IslandComponent;
        }
      } catch {
        Comp = entry as IslandComponent;
      }
    } else {
      Comp = entry as IslandComponent;
    }

    const islandId = `${name}#${idx}`;
    registry.set(islandId, {
      id: islandId,
      name,
      visible: true,
      mountedAt: Date.now(),
      propsKeys: Object.keys(props),
    });
    notifyRegistry();

    const r = createRoot(el);
    roots.push(r);
    r.render(React.createElement(Comp, { ...props, __islandId: islandId, __hostEl: el }));
  };

  nodes.forEach((el, idx) => {
    const eager = el.dataset.eager === "true" || typeof IntersectionObserver === "undefined";
    if (eager) {
      void hydrateNode(el, idx);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const islandId = `${el.dataset.reactahIsland || ""}#${idx}`;
          const info = registry.get(islandId);
          if (info && info.visible !== entry.isIntersecting) {
            info.visible = entry.isIntersecting;
            notifyRegistry();
          }
          if (entry.isIntersecting) {
            void hydrateNode(el, idx);
          }
        }
      },
      { rootMargin: "220px 0px", threshold: 0.01 }
    );
    obs.observe(el);
    observers.push(obs);
  });

  return () => {
    observers.forEach((o) => o.disconnect());
    roots.forEach((r) => r.unmount());
    registry.clear();
    notifyRegistry();
  };
}

/**
 * Analytical Physics Visualizer ("Inspect-a-Spring" Phase-Plane Lens):
 * Renders the exact closed-form damped harmonic oscillator trajectory (position & phase-plane x vs dx/dt).
 */
export function SpringPhaseLens({
  preset = "snappy",
  width = 240,
  height = 84,
}: {
  preset?: SpringPreset;
  width?: number;
  height?: number;
}): React.JSX.Element {
  const { omega0, zeta } = SPRING_PARAMS[preset];
  const pts: string[] = [];
  let u = -1;
  let v = 0;
  const steps = 64;
  const dt = 0.014;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * (width - 16) + 8;
    const pos = 1 + u;
    const y = height - 12 - Math.max(-0.2, Math.min(1.35, pos)) * (height - 26);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    [u, v] = advanceSpringExact(u, v, dt, omega0, zeta);
  }
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Closed-form spring curve for ${preset} preset`}
      style={{ display: "block", width: "100%", height: "auto" }}
    >
      <line
        x1="8"
        y1={height - 12 - (height - 26)}
        x2={width - 8}
        y2={height - 12 - (height - 26)}
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeDasharray="3 3"
      />
      <polyline
        fill="none"
        stroke="var(--utah-cyan, #0d9488)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts.join(" ")}
      />
    </svg>
  );
}

/**
 * 1-Click "Copy Raw Island HTML" button for showcasing drop-in static-site Reactah embeds.
 */
export function CopyIslandSnippet({
  island,
  props = {},
  label = "Copy Island HTML",
}: {
  island: string;
  props?: Record<string, unknown>;
  label?: string;
}): React.JSX.Element {
  const [copied, setCopied] = useState(false);
  const snippet = `<div data-reactah-island="${island}" data-props='${JSON.stringify(props)}'></div>\n<script type="module" src="/assets/reactah/reactah-islands.js"></script>`;
  return (
    <button
      type="button"
      className="utah-island-copy"
      onClick={() => {
        if (navigator.clipboard) {
          void navigator.clipboard.writeText(snippet);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }
      }}
    >
      {copied ? "✓ Copied Island HTML" : `</> ${label}`}
    </button>
  );
}
