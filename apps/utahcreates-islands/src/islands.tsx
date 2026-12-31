import React, { useEffect, useMemo, useState } from "react";
import {
  CopyIslandSnippet,
  createStore,
  ReactahDevTools,
  SpringPhaseLens,
  useSpring,
  useStore,
  type SpringPreset,
} from "reactah";
import {
  UtahBadge,
  UtahCard,
  UtahCommandMatrix,
  UtahDocDrawer,
  UtahDocReader,
  UtahMachineForge,
  UtahWorkbenchShell,
  type CommandItem,
  type DocChapter,
  type WorkbenchTab,
} from "@reactah/utah-design";
import {
  ApexSuiteSim,
  FetchShelfSim,
  General23Sim,
  M5CoreS3Sim,
  QuantAiSim,
  QuietCronSim,
  UtahCompilerSim,
  UThwartSim,
} from "./simulators";

declare global {
  interface Window {
    UtahMachines?: {
      machine: (name: string, opts?: { hue?: string; label?: string }) => string;
    };
  }
}

export const workshopStore = createStore(
  "utahcreates-workshop-v12",
  {
    activeToy: "utahcompiler",
    springPreset: "snappy" as SpringPreset,
    selectedBundle: "wp-bundle",
  },
  { saveLocally: true, syncTabs: true }
);

function fallbackMachineSvg(name: string, opts?: { hue?: string; label?: string }): string {
  if (typeof window !== "undefined" && window.UtahMachines?.machine) {
    return window.UtahMachines.machine(name, opts);
  }
  const hue = opts?.hue || "#0d9488";
  const label = (opts?.label || name.slice(0, 2)).toUpperCase();
  return `<svg viewBox="0 0 320 175" xmlns="http://www.w3.org/2000/svg"><rect x="76" y="64" width="168" height="86" rx="10" fill="#ccd3de" stroke="#141a22" stroke-width="3"/><rect x="92" y="78" width="84" height="42" rx="6" fill="#fff" stroke="#141a22" stroke-width="2"/><circle cx="208" cy="96" r="14" fill="${hue}"/><text x="208" y="100" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace">${label}</text></svg>`;
}

export function MachineForgeIsland(props: { defaultName?: string }): React.JSX.Element {
  return (
    <UtahMachineForge
      defaultName={props.defaultName || "AeroSpindle v4.2"}
      renderMachineSvg={(n, o) => fallbackMachineSvg(n, o)}
    />
  );
}

export function MachineWorkbenchIsland(props: { defaultTab?: string }): React.JSX.Element {
  const tabs: WorkbenchTab[] = useMemo(
    () => [
      { id: "utahcompiler", label: "utahcompiler", badge: "AST→Z3", render: () => <UtahCompilerSim /> },
      { id: "fetchshelf", label: "FetchShelf", badge: "342 ✓", render: () => <FetchShelfSim /> },
      { id: "quietcron", label: "QuietCron", badge: "296 ✓", render: () => <QuietCronSim /> },
      { id: "apexsuite", label: "ApexSuite-23", badge: "6 Rust", render: () => <ApexSuiteSim /> },
      { id: "u-thwart", label: "U-THWART", badge: "Honeypot", render: () => <UThwartSim /> },
      { id: "general23", label: "General 23", badge: "8 Themes", render: () => <General23Sim /> },
      { id: "m5-cores3", label: "M5Stack CoreS3", badge: "GPIO 2/1", render: () => <M5CoreS3Sim /> },
      { id: "quant-ai", label: "Quant & AI", badge: "MIT", render: () => <QuantAiSim /> },
    ],
    []
  );

  return (
    <UtahWorkbenchShell
      title="The Live Machine Workbench"
      kicker="Powered by Reactah v1.2 · 8 Zero-Signup Client-Side Simulators"
      tabs={tabs}
      defaultTab={props.defaultTab || "utahcompiler"}
      islandName="MachineWorkbench"
    />
  );
}

interface CatalogProject extends CommandItem {
  hue?: string;
  label?: string;
  machineName?: string;
  stats?: Array<{ text: string; measured?: boolean }>;
  demo?: { href: string; label: string } | null;
  commerce?: { state: string; label: string; href?: string };
  chapters?: DocChapter[];
}

export function MachineCatalogIsland(props: {
  projects?: CatalogProject[];
  categories?: string[];
}): React.JSX.Element {
  const projects = props.projects || [];
  const categories = props.categories || Array.from(new Set(projects.map((p) => p.category)));
  const [drawerProj, setDrawerProj] = useState<CatalogProject | null>(null);
  const [docIndex, setDocIndex] = useState<Record<string, DocChapter[]> | null>(null);

  useEffect(() => {
    if (!drawerProj || docIndex) return;
    fetch("/assets/machine-docs-index.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.bySlug) setDocIndex(data.bySlug as Record<string, DocChapter[]>);
      })
      .catch(() => {});
  }, [drawerProj, docIndex]);

  return (
    <>
      <UtahCommandMatrix
        items={projects}
        categories={categories}
        searchPlaceholder={`Search ${projects.length} sovereign machines & harvested docs (press '/')...`}
        renderCard={(raw) => {
          const p = raw as CatalogProject;
          const svg = fallbackMachineSvg(p.machineName || p.title, {
            hue: `var(--${p.hue || "teal"})`,
            label: p.label || p.title.slice(0, 2),
          });
          return (
            <article key={p.id} className="mcard" style={{ ["--mhue" as string]: `var(--${p.hue || "teal"})` }}>
              <div className="mcard-art">
                <span className="mcard-status" data-status={p.status === "Shipping" ? "shipping" : undefined}>
                  {p.status}
                </span>
                <div dangerouslySetInnerHTML={{ __html: svg }} />
              </div>
              <div className="mcard-body">
                <h2 className="mcard-name">
                  <a href={p.href}>{p.title}</a>
                </h2>
                <p className="mcard-job">{p.subtitle}</p>
                {p.demo && (
                  <p className="mcard-demo">
                    <a href={p.demo.href} rel={p.demo.href.startsWith("http") ? "noopener" : undefined}>
                      ▸ {p.demo.label}
                    </a>
                  </p>
                )}
                <p className="mcard-stats">
                  {(p.stats || []).map((s, idx) => (
                    <span key={idx} className={s.measured ? undefined : "plain"}>
                      {s.text}
                    </span>
                  ))}
                  {p.docCount ? <span className="plain">{p.docCount} docs</span> : null}
                </p>
                <p className="mcard-actions">
                  <a className="mbtn" href={p.href}>Full Docs</a>
                  <button
                    type="button"
                    className="mbtn"
                    onClick={() => setDrawerProj(p)}
                  >
                    Quick Docs
                  </button>
                  {p.commerce && (p.commerce.state === "paid" || p.commerce.state === "free") && p.commerce.href ? (
                    <a className="mbtn is-buy" href={p.commerce.href}>
                      {p.commerce.label}
                    </a>
                  ) : null}
                </p>
              </div>
            </article>
          );
        }}
      />

      <UtahDocDrawer
        open={Boolean(drawerProj)}
        title={drawerProj?.title || ""}
        subtitle={drawerProj?.subtitle}
        fullUrl={drawerProj?.href}
        chapters={
          (drawerProj && docIndex?.[drawerProj.id]) ||
          drawerProj?.chapters || [
            {
              id: "overview",
              title: "Overview",
              html: `<p>${drawerProj?.subtitle || ""}</p><p><a href="${drawerProj?.href || "#"}">Open full multi-chapter documentation page →</a></p>`,
            },
          ]
        }
        onClose={() => setDrawerProj(null)}
      />
    </>
  );
}

export function MachineDocReaderIsland(props: {
  projectName?: string;
  chapters?: DocChapter[];
  initialChapterId?: string;
  repoUrl?: string;
  toyHref?: string;
}): React.JSX.Element {
  return (
    <UtahDocReader
      projectName={props.projectName || "Project"}
      chapters={props.chapters || []}
      initialChapterId={props.initialChapterId}
      repoUrl={props.repoUrl}
      onLaunchToy={
        props.toyHref
          ? () => {
              window.location.href = props.toyHref!;
            }
          : undefined
      }
    />
  );
}

/* Live Dogfood Showcase for /reactah/ */
export function ReactahLiveShowcaseIsland(): React.JSX.Element {
  const preset = useStore(workshopStore, (s) => s.springPreset);
  const [target, setTarget] = useState(0);
  const val = useSpring(target, preset);

  return (
    <div className="ms-reactah-live">
      <div className="ms-sim-bar">
        <div>
          <p className="utah-kicker">Live Mounted Reactah v1.2 Island (Not a Mockup)</p>
          <h3 style={{ margin: 0 }}>Interactive <code>&lt;UtahCard /&gt;</code> + Analytical <code>useSpring()</code> Physics</h3>
        </div>
        <div className="ms-sim-pills">
          <CopyIslandSnippet island="ReactahLiveShowcase" props={{}} />
          <button
            type="button"
            className="utah-chip-btn is-primary"
            onClick={() => window.dispatchEvent(new CustomEvent("reactah:toggle-devtools"))}
          >
            Open DevTools (Ctrl+Shift+U)
          </button>
        </div>
      </div>

      <div className="ms-sim-cols">
        <UtahCard
          title="Flagship <UtahCard /> (Live v1.2)"
          subtitle="Pointer-reactive 3D optical glass · Daylight OKLCH default"
          modelTag="Reactah v1.2 Islands"
          confidence={0.964}
          vramUsage="0 Cloud · 120Hz"
        >
          <p style={{ margin: "0 0 10px" }}>
            Move your cursor across this card to feel the live specular light and exact spring elevation. Everything here is mounted directly by <code>@reactah/islands</code>.
          </p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <UtahBadge tone="gold">WCAG AAA Daylight</UtahBadge>
            <UtahBadge tone="cyan">0ms Cloud Egress</UtahBadge>
          </div>
        </UtahCard>

        <div className="ms-pane">
          <strong>Inspect-a-Spring Closed-Form Oscillator</strong>
          <div className="ms-sim-pills" style={{ margin: "8px 0" }}>
            {(["snappy", "smooth", "bouncy", "gentle"] as SpringPreset[]).map((p) => (
              <button
                key={p}
                type="button"
                className={preset === p ? "utah-chip-btn is-active" : "utah-chip-btn"}
                onClick={() => {
                  workshopStore.set({ springPreset: p });
                  setTarget((t) => (t === 0 ? 100 : 0));
                }}
              >
                {p}
              </button>
            ))}
          </div>
          <SpringPhaseLens preset={preset} width={280} height={82} />
          <div className="ms-spring-track">
            <div className="ms-spring-knob" style={{ left: `${Math.max(0, Math.min(100, val))}%` }} />
          </div>
          <button
            type="button"
            className="utah-chip-btn"
            style={{ marginTop: "8px" }}
            onClick={() => setTarget((t) => (t === 0 ? 100 : 0))}
          >
            Trigger Spring Impulse ({val.toFixed(1)}%)
          </button>
        </div>
      </div>
    </div>
  );
}

/* Store Interactive Bundle Savings Calculator for /store/ */
export function StoreSavingsCalcIsland(): React.JSX.Element {
  const [bundle, setBundle] = useState<"wp" | "apex" | "reactah">("wp");
  const info = {
    wp: {
      title: "WordPress Reliability Bundle (FetchShelf Pro + QuietCron Pro)",
      solo: "$88/yr separately → $69/yr bundled (Save $19/yr)",
      agency: "$348/yr separately → $279/yr bundled (Save $69/yr)",
      href: "/store/wp-bundle/",
      cta: "View WP Reliability Bundle →",
    },
    apex: {
      title: "ApexSuite-23 Complete Enterprise Suite (All 6 Zero-Cloud Rust Apps)",
      solo: "$604 standalone → $299 Complete Suite (Save $305 · 50% off)",
      agency: "Firm 5-Seat License $899 · Enterprise Unlimited $2,490",
      href: "/store/apexsuite/",
      cta: "Explore ApexSuite-23 →",
    },
    reactah: {
      title: "Reactah + Utah Design Pro (All 12+ Turnkey Templates)",
      solo: "Single Template $79 · All-Access 12-Month Pass $199 (Save $749+)",
      agency: "Lifetime Founder Vault $499 · 10-Seat Agency License $499",
      href: "/store/reactah/",
      cta: "Compare Utah Design Pro →",
    },
  }[bundle];

  return (
    <div className="ms-sim">
      <div className="ms-sim-bar">
        <div className="ms-sim-pills">
          <button type="button" className={bundle === "wp" ? "utah-chip-btn is-active" : "utah-chip-btn"} onClick={() => setBundle("wp")}>WP Reliability Bundle</button>
          <button type="button" className={bundle === "apex" ? "utah-chip-btn is-active" : "utah-chip-btn"} onClick={() => setBundle("apex")}>ApexSuite-23 (6 Apps)</button>
          <button type="button" className={bundle === "reactah" ? "utah-chip-btn is-active" : "utah-chip-btn"} onClick={() => setBundle("reactah")}>Utah Design Pro</button>
        </div>
        <span className="ms-pass-chip">Live Reactah v1.2 Calculator</span>
      </div>
      <div className="ms-pane">
        <strong>{info.title}</strong>
        <p style={{ margin: "6px 0 4px" }}>{info.solo}</p>
        <p className="ms-muted" style={{ margin: 0 }}>{info.agency}</p>
      </div>
      <div className="ms-sim-foot">
        <span>Instant Direct PayPal / Card Checkout · 30-day guarantee</span>
        <a href={info.href} className="utah-chip-btn is-primary">{info.cta}</a>
      </div>
    </div>
  );
}

/* Floating DevTools Island */
export function DevToolsIsland(): React.JSX.Element {
  return (
    <ReactahDevTools
      stores={{ workshop: workshopStore as unknown as never }}
      allowInProd={true}
      buttonLabel="Reactah v1.2 Inspector (Ctrl+Shift+U)"
    />
  );
}
