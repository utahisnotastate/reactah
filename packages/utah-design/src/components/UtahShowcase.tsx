import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CopyIslandSnippet, SpringPhaseLens, useSpring } from "reactah";

export interface WorkbenchTab {
  id: string;
  label: string;
  badge?: string;
  render: () => React.ReactNode;
}

/**
 * Tabbed multi-simulator shell with exact closed-form useSpring() indicator,
 * URL hash deep-linking (#toy=...), optional Spring Phase-Plane Lens, and 1-click Island HTML copy.
 */
export function UtahWorkbenchShell({
  title = "The Live Machine Workbench",
  kicker = "Zero Signup · Client-Side Simulators",
  tabs,
  defaultTab,
  islandName = "MachineWorkbench",
}: {
  title?: string;
  kicker?: string;
  tabs: WorkbenchTab[];
  defaultTab?: string;
  islandName?: string;
}): React.JSX.Element {
  const [activeId, setActiveId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const m = window.location.hash.match(/toy=([a-z0-9-]+)/i);
      if (m && tabs.some((t) => t.id === m[1])) return m[1];
    }
    return defaultTab || (tabs[0]?.id ?? "");
  });
  const [showLens, setShowLens] = useState(false);

  const activeIdx = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeId)
  );
  const springIdx = useSpring(activeIdx, "snappy");

  useEffect(() => {
    const onHash = (): void => {
      const m = window.location.hash.match(/toy=([a-z0-9-]+)/i);
      if (m && tabs.some((t) => t.id === m[1])) setActiveId(m[1]);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [tabs]);

  const selectTab = (id: string): void => {
    setActiveId(id);
    if (typeof window !== "undefined" && window.history?.replaceState) {
      window.history.replaceState(null, "", `#toy=${id}`);
    }
  };

  const activeTab = tabs[activeIdx] || tabs[0];

  return (
    <section className="utah-workbench" aria-label={title}>
      <header className="utah-workbench-head">
        <div>
          <p className="utah-kicker">{kicker}</p>
          <h2 className="utah-workbench-title">{title}</h2>
        </div>
        <div className="utah-workbench-tools">
          <button
            type="button"
            className="utah-chip-btn"
            aria-pressed={showLens}
            onClick={() => setShowLens((v) => !v)}
          >
            {showLens ? "Hide Spring Lens" : "Inspect-a-Spring"}
          </button>
          <CopyIslandSnippet island={islandName} props={{ defaultTab: activeId }} />
        </div>
      </header>

      {showLens && (
        <div className="utah-spring-lens-bar">
          <div>
            <strong>Analytical Closed-Form Oscillator</strong>
            <small>Exact damping ($\omega_0 = 22, \zeta = 0.82$) · Tab index: {springIdx.toFixed(2)}</small>
          </div>
          <div style={{ width: "220px" }}>
            <SpringPhaseLens preset="snappy" width={220} height={60} />
          </div>
        </div>
      )}

      <div className="utah-wb-tabs" role="tablist" aria-label={title}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === activeId}
            className={tab.id === activeId ? "utah-wb-tab is-active" : "utah-wb-tab"}
            onClick={() => selectTab(tab.id)}
          >
            <span>{tab.label}</span>
            {tab.badge && <small className="utah-wb-badge">{tab.badge}</small>}
          </button>
        ))}
      </div>

      <div className="utah-wb-stage" role="tabpanel">
        {activeTab ? activeTab.render() : null}
      </div>
    </section>
  );
}

export interface DocChapter {
  id: string;
  title: string;
  readMins?: number;
  html: string;
  headings?: Array<{ id: string; text: string }>;
  sourceUrl?: string;
}

/**
 * 3-Rail Multi-Chapter Documentation Reader (Left sticky chapter tree with j/k keys,
 * Center WCAG AAA prose + 1-click Copy code blocks, Right live IntersectionObserver TOC).
 */
export function UtahDocReader({
  projectName,
  chapters,
  initialChapterId,
  repoUrl,
  onLaunchToy,
}: {
  projectName: string;
  chapters: DocChapter[];
  initialChapterId?: string;
  repoUrl?: string;
  onLaunchToy?: () => void;
}): React.JSX.Element {
  const [chapterId, setChapterId] = useState(initialChapterId || chapters[0]?.id || "");
  const [filter, setFilter] = useState("");
  const [activeHeading, setActiveHeading] = useState<string>("");
  const bodyRef = useRef<HTMLDivElement>(null);

  const visibleChapters = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (c) => c.title.toLowerCase().includes(q) || c.html.toLowerCase().includes(q)
    );
  }, [chapters, filter]);

  const currentIdx = Math.max(
    0,
    chapters.findIndex((c) => c.id === chapterId)
  );
  const current = chapters[currentIdx] || chapters[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "j" && currentIdx < chapters.length - 1) {
        setChapterId(chapters[currentIdx + 1].id);
      } else if (e.key === "k" && currentIdx > 0) {
        setChapterId(chapters[currentIdx - 1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chapters, currentIdx]);

  useEffect(() => {
    const root = bodyRef.current;
    if (!root) return;
    // Enhance every <pre> block with a 1-click Copy button
    root.querySelectorAll("pre").forEach((pre) => {
      if (pre.querySelector(".utah-code-copy")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "utah-code-copy";
      btn.textContent = "Copy";
      btn.onclick = () => {
        const code = pre.querySelector("code")?.textContent || pre.textContent || "";
        if (navigator.clipboard) {
          void navigator.clipboard.writeText(code);
          btn.textContent = "Copied!";
          setTimeout(() => {
            btn.textContent = "Copy";
          }, 1400);
        }
      };
      pre.style.position = "relative";
      pre.appendChild(btn);
    });

    if (typeof IntersectionObserver === "undefined") return;
    const hs = Array.from(root.querySelectorAll<HTMLElement>("h2[id], h3[id]"));
    if (!hs.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveHeading(e.target.id);
        }
      },
      { rootMargin: "-15% 0px -70% 0px" }
    );
    hs.forEach((h) => obs.observe(h));
    return () => obs.disconnect();
  }, [current]);

  if (!current) {
    return <p>No documentation chapters available for {projectName}.</p>;
  }

  return (
    <div className="utah-doc-reader">
      <aside className="utah-doc-rail" aria-label="Documentation chapters">
        <div className="utah-doc-rail-head">
          <strong>Chapters ({chapters.length})</strong>
          <kbd>j / k</kbd>
        </div>
        <input
          type="search"
          className="utah-doc-search"
          placeholder="Filter chapters..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter documentation chapters"
        />
        <nav className="utah-doc-tree">
          {visibleChapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={ch.id === current.id ? "utah-doc-item is-active" : "utah-doc-item"}
              onClick={() => setChapterId(ch.id)}
            >
              <span>{ch.title}</span>
              {ch.readMins ? <small>{ch.readMins}m</small> : null}
            </button>
          ))}
        </nav>
      </aside>

      <article className="utah-doc-body" ref={bodyRef}>
        <header className="utah-doc-body-head">
          <h2>{current.title}</h2>
          {current.readMins ? <span className="utah-doc-pill">~{current.readMins} min read</span> : null}
        </header>
        <div
          className="utah-doc-prose"
          dangerouslySetInnerHTML={{ __html: current.html }}
        />
        <footer className="utah-doc-pager">
          {currentIdx > 0 ? (
            <button type="button" className="utah-chip-btn" onClick={() => setChapterId(chapters[currentIdx - 1].id)}>
              ← {chapters[currentIdx - 1].title}
            </button>
          ) : (
            <span />
          )}
          {currentIdx < chapters.length - 1 ? (
            <button type="button" className="utah-chip-btn" onClick={() => setChapterId(chapters[currentIdx + 1].id)}>
              {chapters[currentIdx + 1].title} →
            </button>
          ) : null}
        </footer>
      </article>

      <aside className="utah-doc-toc" aria-label="On this page">
        <div className="utah-doc-toc-box">
          <strong>On This Page</strong>
          <ul>
            {(current.headings || []).slice(0, 14).map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  className={activeHeading === h.id ? "is-active" : ""}
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="utah-doc-toc-box">
          <strong>Quick Actions</strong>
          <div className="utah-doc-actions">
            {repoUrl && (
              <a href={repoUrl} target="_blank" rel="noopener" className="utah-chip-btn">
                View MIT / Source ↗
              </a>
            )}
            {onLaunchToy && (
              <button type="button" className="utah-chip-btn" onClick={onLaunchToy}>
                Launch Live Toy
              </button>
            )}
            <small style={{ opacity: 0.72 }}>Powered by Reactah v1.2</small>
          </div>
        </div>
      </aside>
    </div>
  );
}

/**
 * Slide-over Quick-Doc Drawer for reading a project's overview & chapters without leaving the grid.
 */
export function UtahDocDrawer({
  open,
  title,
  subtitle,
  fullUrl,
  chapters,
  onClose,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  fullUrl?: string;
  chapters: DocChapter[];
  onClose: () => void;
}): React.JSX.Element | null {
  const [selectedId, setSelectedId] = useState(chapters[0]?.id || "");
  useEffect(() => {
    setSelectedId(chapters[0]?.id || "");
  }, [title, chapters]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const active = chapters.find((c) => c.id === selectedId) || chapters[0];

  const drawerUi = (
    <div className="utah-drawer-backdrop" role="dialog" aria-modal="true" aria-label={`${title} quick documentation`} onClick={onClose}>
      <div className="utah-drawer-sheet" onClick={(e) => e.stopPropagation()}>
        <header className="utah-drawer-head">
          <div style={{ minWidth: 0 }}>
            <strong>{title}</strong>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexShrink: 0 }}>
            {fullUrl && (
              <a href={fullUrl} className="utah-chip-btn">
                Full Docs →
              </a>
            )}
            <button type="button" className="utah-chip-btn" onClick={onClose} aria-label="Close drawer">
              ✕
            </button>
          </div>
        </header>
        {chapters.length > 1 && (
          <div className="utah-drawer-tabs">
            {chapters.slice(0, 10).map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={ch.id === active?.id ? "utah-chip-btn is-active" : "utah-chip-btn"}
                onClick={() => setSelectedId(ch.id)}
              >
                {ch.title}
              </button>
            ))}
          </div>
        )}
        <div
          className="utah-doc-prose utah-drawer-body"
          dangerouslySetInnerHTML={{ __html: active?.html || "<p>No preview available.</p>" }}
        />
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(drawerUi, document.body) : drawerUi;
}

/**
 * Interactive Deterministic SVG Machine Forge — generates a repeatable FNV-1a apparatus
 * from any user-typed name, with spring-animated bench rev-up and 1-click SVG export.
 */
export function UtahMachineForge({
  renderMachineSvg,
  defaultName = "AeroSpindle v4.2",
}: {
  renderMachineSvg: (name: string, opts: { hue: string; label: string }) => string;
  defaultName?: string;
}): React.JSX.Element {
  const [name, setName] = useState(defaultName);
  const [hue, setHue] = useState("#0d9488");
  const [revCount, setRevCount] = useState(0);
  const revSpring = useSpring(revCount % 2 === 0 ? 0 : 1, "bouncy");

  const hues = [
    { id: "teal", value: "#0d9488", label: "Teal" },
    { id: "amber", value: "#d97706", label: "Amber" },
    { id: "crimson", value: "#dc2626", label: "Crimson" },
    { id: "violet", value: "#7c3aed", label: "Violet" },
    { id: "pine", value: "#15803d", label: "Pine" },
    { id: "cobalt", value: "#2545d3", label: "Cobalt" },
  ];

  const plate = (name.trim().replace(/[^a-zA-Z0-9]/g, "").slice(0, 2) || "UC").toUpperCase();
  const svgHtml = useMemo(
    () => renderMachineSvg(name.trim() || "UtahMachine", { hue, label: plate }),
    [name, hue, plate, renderMachineSvg]
  );

  const downloadSvg = (): void => {
    const blob = new Blob([svgHtml], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(name.trim() || "machine").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="utah-forge-card">
      <header className="utah-forge-head">
        <strong>Forge Your Own Machine</strong>
        <span className="utah-forge-tag">FNV-1a Deterministic SVG</span>
      </header>
      <div
        className="utah-forge-stage"
        style={{
          transform: `translateY(${(-revSpring * 4).toFixed(1)}px) scale(${(1 + revSpring * 0.025).toFixed(3)})`,
        }}
        dangerouslySetInnerHTML={{ __html: svgHtml }}
      />
      <div className="utah-forge-controls">
        <label className="utah-forge-label">
          <span>Machine Name</span>
          <input
            type="text"
            value={name}
            maxLength={36}
            onChange={(e) => setName(e.target.value)}
            placeholder="Type your name or repo..."
          />
        </label>
        <div className="utah-forge-row">
          <div className="utah-forge-swatches" role="radiogroup" aria-label="Accent hue">
            {hues.map((h) => (
              <button
                key={h.id}
                type="button"
                aria-label={h.label}
                aria-checked={hue === h.value}
                role="radio"
                className={hue === h.value ? "utah-swatch is-active" : "utah-swatch"}
                style={{ background: h.value }}
                onClick={() => setHue(h.value)}
              />
            ))}
          </div>
          <div className="utah-forge-btns">
            <button type="button" className="utah-chip-btn" onClick={() => setRevCount((n) => n + 1)}>
              ⚡ Rev Bench
            </button>
            <button type="button" className="utah-chip-btn is-primary" onClick={downloadSvg}>
              Download SVG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  status: string;
  href: string;
  tags?: string[];
  hasToy?: boolean;
  isFree?: boolean;
  docCount?: number;
}

/**
 * Filterable, keyboard-accessible Command Matrix with instant `/` search, category pills,
 * facet toggles, and Grid/Table view switcher.
 */
export function UtahCommandMatrix({
  items,
  categories,
  renderCard,
  searchPlaceholder = "Search 27 machines & 250+ doc chapters (press '/')...",
}: {
  items: CommandItem[];
  categories: string[];
  renderCard: (item: CommandItem) => React.ReactNode;
  searchPlaceholder?: string;
}): React.JSX.Element {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [onlyToys, setOnlyToys] = useState(false);
  const [onlyFree, setOnlyFree] = useState(false);
  const [view, setView] = useState<"grid" | "table">("grid");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (onlyToys && !item.hasToy) return false;
      if (onlyFree && !item.isFree) return false;
      if (!q) return true;
      const hay = `${item.title} ${item.subtitle} ${item.category} ${item.status} ${(item.tags || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, query, category, onlyToys, onlyFree]);

  return (
    <div className="utah-matrix">
      <div className="utah-matrix-bar">
        <input
          ref={inputRef}
          type="search"
          className="utah-matrix-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label="Search machines and documentation"
        />
        <div className="utah-matrix-toggles">
          <button
            type="button"
            className={onlyToys ? "utah-chip-btn is-active" : "utah-chip-btn"}
            onClick={() => setOnlyToys((v) => !v)}
          >
            Live Toys Only
          </button>
          <button
            type="button"
            className={onlyFree ? "utah-chip-btn is-active" : "utah-chip-btn"}
            onClick={() => setOnlyFree((v) => !v)}
          >
            MIT / Free
          </button>
          <button
            type="button"
            className="utah-chip-btn"
            onClick={() => setView((v) => (v === "grid" ? "table" : "grid"))}
          >
            {view === "grid" ? "Table View" : "Card Grid"}
          </button>
        </div>
      </div>

      <div className="utah-matrix-cats" role="tablist" aria-label="Filter by category">
        {["All", ...categories].map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            className={category === cat ? "utah-cat-pill is-active" : "utah-cat-pill"}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
        <span className="utah-matrix-count">{filtered.length} shown</span>
      </div>

      {view === "grid" ? (
        <div className="utah-matrix-grid">{filtered.map((it) => renderCard(it))}</div>
      ) : (
        <div className="utah-matrix-table-wrap">
          <table className="utah-matrix-table">
            <thead>
              <tr>
                <th>Machine</th>
                <th>Category</th>
                <th>Status</th>
                <th>Docs</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((it) => (
                <tr key={it.id}>
                  <td>
                    <a href={it.href}><strong>{it.title}</strong></a>
                    <div className="utah-table-sub">{it.subtitle}</div>
                  </td>
                  <td>{it.category}</td>
                  <td>{it.status}</td>
                  <td>{it.docCount ? `${it.docCount} ch.` : "Overview"}</td>
                  <td><a href={it.href} className="utah-chip-btn">Open →</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
