import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ReactahStore } from "../core/reactahCore";
import { useSpring } from "../motion/useSpring";
import {
  getMountedIslands,
  SpringPhaseLens,
  subscribeMountedIslands,
  type MountedIslandInfo,
} from "../islands/mountIslands";

/**
 * Drop-in floating OLED inspector overlay toggled with Ctrl+Shift+U.
 * Set `allowInProd` to true for live showcase sites (e.g. utahcreates.com).
 * Complexity: Time O(S + I) where S = stores, I = mounted islands.
 */
export function ReactahDevTools({
  stores,
  allowInProd = false,
  buttonLabel = "Reactah DevTools (Ctrl+Shift+U)",
}: {
  stores: Record<string, ReactahStore<Record<string, unknown>>>;
  allowInProd?: boolean;
  buttonLabel?: string;
}): React.JSX.Element | null {
  const [open, setOpen] = useState(false);
  const [, tick] = useState(0);
  const [islands, setIslands] = useState<MountedIslandInfo[]>(() => getMountedIslands());
  const [longTasks, setLongTasks] = useState(0);
  const ySlide = useSpring(open ? 0 : 28, "snappy");

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "u") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onCustomToggle = (): void => setOpen((v) => !v);
    window.addEventListener("keydown", onKey);
    window.addEventListener("reactah:toggle-devtools", onCustomToggle);
    const unsubs = Object.values(stores).map((st) => st.subscribe(() => tick((n) => n + 1)));
    const unsubIslands = subscribeMountedIslands(() => setIslands(getMountedIslands()));

    let perfObs: PerformanceObserver | null = null;
    if (typeof PerformanceObserver !== "undefined") {
      try {
        perfObs = new PerformanceObserver((list) => {
          setLongTasks((n) => n + list.getEntries().length);
        });
        perfObs.observe({ entryTypes: ["longtask"] });
      } catch {
        // longtask unsupported in some browsers
      }
    }

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("reactah:toggle-devtools", onCustomToggle);
      unsubs.forEach((u) => u());
      unsubIslands();
      perfObs?.disconnect();
    };
  }, [stores]);

  const isProd =
    typeof import.meta !== "undefined" &&
    Boolean((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD);
  if (isProd && !allowInProd) {
    return null;
  }

  const activeCount = islands.filter((i) => i.visible).length;

  const ui = (
    <>
      <button
        type="button"
        className="utah-devtools-pill"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        title="Reactah v1.2 Live Inspector (Ctrl+Shift+U)"
      >
        <span className="utah-devtools-dot" aria-hidden="true" />
        <span>{open ? "Close Inspector" : "Reactah"}</span>
      </button>

      {open && (
        <aside
          aria-label="Reactah Live State & Islands Inspector"
          className="utah-devtools-panel"
          style={{ transform: `translateY(${ySlide.toFixed(1)}px)` }}
        >
          <header className="utah-devtools-head">
            <strong>Reactah v1.2 DevTools</strong>
            <span className="utah-devtools-badge">0ms Cloud Egress</span>
          </header>

          <div className="utah-devtools-grid">
            <div className="utah-devtools-box">
              <small>Mounted Islands ({activeCount}/{islands.length} visible)</small>
              <ul>
                {islands.map((isl) => (
                  <li key={isl.id}>
                    <span className={isl.visible ? "is-on" : "is-idle"} />
                    <code>{isl.name}</code>
                  </li>
                ))}
              </ul>
            </div>
            <div className="utah-devtools-box">
              <small>120Hz Analytical Spring · LongTasks: {longTasks}</small>
              <SpringPhaseLens preset="snappy" width={190} height={64} />
            </div>
          </div>

          {Object.entries(stores).map(([name, store]) => (
            <div key={name} className="utah-devtools-store">
              <small>Store: {name}</small>
              <pre>{JSON.stringify(store.get(), null, 2)}</pre>
            </div>
          ))}
        </aside>
      )}
    </>
  );

  return typeof document !== "undefined" ? createPortal(ui, document.body) : ui;
}
