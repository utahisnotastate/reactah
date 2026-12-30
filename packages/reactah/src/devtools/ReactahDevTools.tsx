import React, { useEffect, useState } from "react";
import type { ReactahStore } from "../core/reactahCore";
import { useSpring } from "../motion/useSpring";

/**
 * Drop-in floating OLED inspector overlay toggled with Ctrl+Shift+U.
 * Automatically renders null in production builds.
 * Complexity: Time O(S) where S = registered stores, Space O(|snapshots|).
 */
export function ReactahDevTools({
  stores,
}: {
  stores: Record<string, ReactahStore<Record<string, unknown>>>;
}): React.JSX.Element | null {
  const [open, setOpen] = useState(false);
  const [, tick] = useState(0);
  const ySlide = useSpring(open ? 0 : 120, "snappy");

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "u") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    const unsubs = Object.values(stores).map((st) => st.subscribe(() => tick((n) => n + 1)));
    return () => {
      window.removeEventListener("keydown", onKey);
      unsubs.forEach((u) => u());
    };
  }, [stores]);

  const isProd =
    typeof import.meta !== "undefined" &&
    Boolean((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD);
  if (isProd) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className="rt-btn"
        style={{ position: "fixed", left: "18px", bottom: "18px", zIndex: 95 }}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Hide Reactah DevTools" : "Reactah DevTools (Ctrl+Shift+U)"}
      </button>

      {open && (
        <aside
          aria-label="Reactah Live State Inspector"
          className="rt-card"
          style={{
            position: "fixed",
            left: "18px",
            bottom: "68px",
            width: "min(460px, 92vw)",
            maxHeight: "56dvh",
            overflowY: "auto",
            zIndex: 95,
            transform: `translateY(${ySlide}px)`,
          }}
        >
          <header style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
            <strong>Reactah DevTools</strong>
            <span className="rt-badge">Path B: 127.0.0.1:8723</span>
          </header>
          {Object.entries(stores).map(([name, store]) => (
            <div key={name} style={{ marginBottom: "12px" }}>
              <small style={{ color: "var(--rt-accent)", fontWeight: 700 }}>Store: {name}</small>
              <pre style={{ margin: "6px 0 0", fontSize: "0.78rem", whiteSpace: "pre-wrap" }}>
                {JSON.stringify(store.get(), null, 2)}
              </pre>
            </div>
          ))}
        </aside>
      )}
    </>
  );
}
