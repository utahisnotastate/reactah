import React from "react";
import "reactah/styles/reactah.css";
import "@reactah/utah-design/styles/utah-design.css";
import {
  CommandBar,
  ReactahApp,
  TabPages,
  createStore,
  useReactah,
  useStore,
  useUndo,
} from "reactah/core";
import { AutoFillForm, SmartSearchTable } from "reactah/components";
import { ReactahDevTools } from "reactah/devtools";
import {
  UtahBadge,
  UtahBentoCard,
  UtahButton,
  UtahCard,
  UtahMetricCard,
  UtahPricingCard,
} from "@reactah/utah-design";

type StudioSection = "showcase" | "vault" | "catalog" | "contact";

const creatorStore = createStore("creator-studio-template", {
  section: "showcase" as StudioSection,
  studioName: "Utah Design Creator Studio",
});

function CreatorWorkspace(): React.JSX.Element {
  const { theme, toggleTheme, notify } = useReactah();
  const section = useStore(creatorStore, (s) => s.section);
  const studioName = useStore(creatorStore, (s) => s.studioName);
  const history = useUndo(creatorStore);

  return (
    <>
      <header
        className="rt-card"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "1.35rem" }}>{studioName}</h1>
          <small style={{ color: "var(--rt-muted)" }}>
            Trivialize Everything — Bury the Complexity. Promote the Simplicity.
          </small>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <UtahButton variant="glass" disabled={!history.canUndo} onClick={() => history.undo()}>
            Undo
          </UtahButton>
          <UtahButton variant="cyan" onClick={toggleTheme}>
            {theme === "light" ? "Obsidian Mode" : "Daylight Mode"}
          </UtahButton>
          <UtahButton variant="gold" onClick={() => history.saveStep({ section: "vault" })}>
            Open Digital Vault
          </UtahButton>
        </div>
      </header>

      <CommandBar
        commands={[
          { id: "sh", label: "Jump to Editorial Showcase", run: () => history.saveStep({ section: "showcase" }) },
          { id: "va", label: "Jump to Direct-Checkout Vault", run: () => history.saveStep({ section: "vault" }) },
          { id: "ca", label: "Jump to Searchable Archive", run: () => history.saveStep({ section: "catalog" }) },
          { id: "co", label: "Jump to Custom Build Intake", run: () => history.saveStep({ section: "contact" }) },
          { id: "th", label: "Toggle Daylight / Obsidian Theme", run: toggleTheme },
        ]}
      />

      <TabPages
        activeTab={section}
        onSelect={(next) => history.saveStep({ section: next })}
        tabs={[
          {
            id: "showcase",
            label: "Editorial Showcase",
            view: (
              <div style={{ display: "grid", gap: "16px" }}>
                <UtahCard
                  title="Independent AI Software, Hardware & Design Foundry"
                  subtitle="Built on Reactah + Utah Design — Daylight Light Mode default"
                  modelTag="Creator Studio v1.2"
                  confidence={0.98}
                  vramUsage="Zero-Cloud"
                  layout="split"
                >
                  <p style={{ margin: 0, color: "var(--utah-muted)" }}>
                    Showcase flagship software releases, embed interactive browser playgrounds, and sell
                    digital kits directly with zero middleman subscription lock-in.
                  </p>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                    <UtahBadge tone="gold">CLS = 0</UtahBadge>
                    <UtahBadge tone="cyan">Direct PayPal Ready</UtahBadge>
                  </div>
                </UtahCard>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
                  <UtahMetricCard label="Shipped Products" value="24" delta="+4 Q4" confidence={0.98} />
                  <UtahMetricCard label="Gross Margin" value="95%" delta="Direct" confidence={0.96} />
                  <UtahMetricCard label="Lighthouse Score" value="100" delta="Daylight" confidence={0.99} />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "14px" }}>
                  <UtahBentoCard title="Reactah v1.2 Framework" kicker="Open-Core MIT">
                    <p style={{ margin: 0, color: "var(--utah-muted)" }}>
                      Drop-in local AI components, zero-unsafe Rust kernel, and exact closed-form spring motion.
                    </p>
                    <UtahButton
                      variant="cyan"
                      onClick={() => window.open("https://utahisnotastate.github.io/reactah/", "_blank")}
                    >
                      Open Live Docs
                    </UtahButton>
                  </UtahBentoCard>
                  <UtahBentoCard title="Utah Design Pro Vault" kicker="Commercial Templates">
                    <p style={{ margin: 0, color: "var(--utah-muted)" }}>
                      Turnkey SaaS, Creator Studio, Video Foundry, and Hardware Mission Control starter kits.
                    </p>
                    <UtahButton
                      variant="gold"
                      onClick={() => window.open("https://utahcreates.com/store/reactah/", "_blank")}
                    >
                      Buy on utahcreates.com
                    </UtahButton>
                  </UtahBentoCard>
                </div>
              </div>
            ),
          },
          {
            id: "vault",
            label: "Digital Vault",
            view: (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
                <UtahPricingCard
                  tier="Creator Studio Single"
                  price="$59"
                  cadence="one-time"
                  features={["Full React 19 + Utah Design source", "Direct PayPal checkout hooks", "Daylight + 4 OKLCH modes"]}
                  ctaLabel="Buy Creator Studio"
                  onSelect={() => window.open("https://utahcreates.com/store/reactah/", "_blank")}
                />
                <UtahPricingCard
                  tier="All-Access Pass"
                  price="$199"
                  cadence="/ 12 months"
                  highlighted
                  features={["All 12+ Pro Templates", "10-Variant UtahCard Pro Suite", "Monthly template drops"]}
                  ctaLabel="Unlock All-Access"
                  onSelect={() => window.open("https://utahcreates.com/store/reactah/", "_blank")}
                />
                <UtahPricingCard
                  tier="Lifetime Founder Vault"
                  price="$499"
                  cadence="lifetime"
                  features={["Every current & future kit forever", "Zero recurring fees", "Priority GitHub releases"]}
                  ctaLabel="Get Lifetime Vault"
                  onSelect={() => window.open("https://utahcreates.com/store/reactah/", "_blank")}
                />
              </div>
            ),
          },
          {
            id: "catalog",
            label: "Project Archive",
            view: <SmartSearchTable />,
          },
          {
            id: "contact",
            label: "Custom Build Intake",
            view: (
              <AutoFillForm
                fields={["clientName", "projectGoal", "budget", "timeline"]}
                onDone={() => notify("Custom project brief verified locally!", "ok")}
              />
            ),
          },
        ]}
      />

      <ReactahDevTools stores={{ creator: creatorStore }} />
    </>
  );
}

export default function App(): React.JSX.Element {
  return (
    <ReactahApp
      defaultTheme="light"
      bridge={{
        url: "http://127.0.0.1:8723/mcp",
        token: import.meta.env.VITE_REACTAH_TOKEN ?? "dev-local-reactah-token",
      }}
    >
      <CreatorWorkspace />
    </ReactahApp>
  );
}
