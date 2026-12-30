import React, { useState } from "react";
import { UtahBadge, UtahCard } from "./UtahCard";

export type UtahVariant = "obsidian" | "gold" | "cyan" | "daylight" | "wireframe" | "conformal";

/**
 * Multi-variant Utah Design button (gold bullion primary, cyan telemetry, optical glass, ghost, or danger).
 */
export function UtahButton({
  variant = "glass",
  loading = false,
  children,
  style,
  disabled,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "gold" | "cyan" | "glass" | "ghost" | "danger";
  loading?: boolean;
}): React.JSX.Element {
  const variantStyles: Record<string, React.CSSProperties> = {
    gold: {
      background: "linear-gradient(135deg, oklch(0.80 0.14 85), oklch(0.68 0.15 72))",
      color: "oklch(0.12 0.02 260)",
      border: "0",
    },
    cyan: {
      background: "color-mix(in oklch, var(--utah-cyan) 16%, transparent)",
      color: "var(--utah-cyan)",
      border: "1px solid oklch(from var(--utah-cyan) l c h / 0.55)",
    },
    glass: {
      background: "oklch(from var(--utah-surface-base) l c h / 0.72)",
      color: "var(--utah-text)",
      border: "1px solid oklch(from var(--utah-surface-border) l c h / 0.55)",
    },
    ghost: {
      background: "transparent",
      color: "var(--utah-muted)",
      border: "1px solid transparent",
    },
    danger: {
      background: "oklch(0.58 0.21 25 / 0.2)",
      color: "oklch(0.75 0.19 25)",
      border: "1px solid oklch(0.62 0.21 25 / 0.55)",
    },
  };

  return (
    <button
      type="button"
      disabled={disabled || loading}
      style={{
        padding: "10px 16px",
        borderRadius: "12px",
        fontWeight: 700,
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled || loading ? 0.55 : 1,
        transition: "transform 140ms ease, box-shadow 200ms ease, border-color 180ms ease",
        ...variantStyles[variant],
        ...style,
      }}
      {...rest}
    >
      {loading ? "Working..." : children}
    </button>
  );
}

/**
 * Optical glass text input with optional label and monospace telemetry styling.
 */
export function UtahInput({
  label,
  mono = false,
  style,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  mono?: boolean;
}): React.JSX.Element {
  return (
    <label style={{ display: "grid", gap: "6px", width: "100%" }}>
      {label && (
        <small style={{ color: "var(--utah-muted)", fontWeight: 600, letterSpacing: "0.02em" }}>
          {label}
        </small>
      )}
      <input
        style={{
          width: "100%",
          padding: "11px 14px",
          borderRadius: "12px",
          border: "1px solid oklch(from var(--utah-surface-border) l c h / 0.55)",
          background: "oklch(from var(--utah-obsidian) l c h / 0.72)",
          color: "var(--utah-text)",
          fontFamily: mono ? "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" : "inherit",
          fontSize: "0.95rem",
          outline: "none",
          ...style,
        }}
        {...rest}
      />
    </label>
  );
}

/**
 * Semantic callout banner for World-A verified states, warnings, and info notices.
 */
export function UtahAlert({
  tone = "cyan",
  title,
  children,
}: {
  tone?: "gold" | "cyan" | "ok" | "warn";
  title: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const borderMap = {
    gold: "oklch(0.79 0.14 85 / 0.6)",
    cyan: "oklch(0.87 0.16 200 / 0.55)",
    ok: "oklch(0.76 0.17 152 / 0.55)",
    warn: "oklch(0.82 0.16 82 / 0.6)",
  };
  return (
    <div
      role="status"
      style={{
        padding: "14px 16px",
        borderRadius: "14px",
        border: `1px solid ${borderMap[tone]}`,
        background: "oklch(from var(--utah-surface-base) l c h / 0.7)",
        display: "grid",
        gap: "4px",
      }}
    >
      <strong style={{ fontSize: "0.92rem" }}>{title}</strong>
      <div style={{ color: "var(--utah-muted)", fontSize: "0.88rem" }}>{children}</div>
    </div>
  );
}

/**
 * High-density KPI metric card with delta pill and conformal confidence readout.
 */
export function UtahMetricCard({
  label,
  value,
  delta,
  confidence = 0.95,
}: {
  label: string;
  value: string;
  delta?: string;
  confidence?: number;
}): React.JSX.Element {
  return (
    <UtahCard modelTag="Metric Tile" confidence={confidence} vramUsage="0 MB" defaultTelemetryOpen={false}>
      <small style={{ color: "var(--utah-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {label}
      </small>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "10px" }}>
        <strong style={{ fontSize: "1.9rem", letterSpacing: "-0.02em" }}>{value}</strong>
        {delta && <UtahBadge tone="cyan">{delta}</UtahBadge>}
      </div>
    </UtahCard>
  );
}

/**
 * High-conversion SaaS / template storefront pricing card with bullion-gold recommended bevel.
 */
export function UtahPricingCard({
  tier,
  price,
  cadence,
  features,
  highlighted = false,
  ctaLabel = "Get Started",
  onSelect,
}: {
  tier: string;
  price: string;
  cadence: string;
  features: readonly string[];
  highlighted?: boolean;
  ctaLabel?: string;
  onSelect?: () => void;
}): React.JSX.Element {
  return (
    <UtahCard
      title={tier}
      subtitle={highlighted ? "Most Popular · Utah Design Pro" : "Commercial License"}
      modelTag={tier}
      confidence={highlighted ? 0.99 : 0.92}
      vramUsage="Zero-Cloud"
      defaultTelemetryOpen={false}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
        <strong style={{ fontSize: "2.1rem" }}>{price}</strong>
        <small style={{ color: "var(--utah-muted)" }}>{cadence}</small>
      </div>
      <ul style={{ margin: 0, paddingLeft: "18px", display: "grid", gap: "6px", color: "var(--utah-muted)" }}>
        {features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <UtahButton variant={highlighted ? "gold" : "cyan"} onClick={onSelect}>
        {ctaLabel}
      </UtahButton>
    </UtahCard>
  );
}

/**
 * Container-query responsive Bento Grid card that automatically adapts between stack and split layouts.
 */
export function UtahBentoCard({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <UtahCard title={title} subtitle={kicker} layout="split" defaultTelemetryOpen={false}>
      {children}
    </UtahCard>
  );
}

/**
 * Interactive quick-action command launcher card with keyboard shortcut keycap.
 */
export function UtahCommandCard({
  title,
  description,
  shortcut,
  onRun,
}: {
  title: string;
  description: string;
  shortcut: string;
  onRun: () => void;
}): React.JSX.Element {
  return (
    <UtahCard modelTag="Command Action" defaultTelemetryOpen={false}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
        <div>
          <strong style={{ display: "block" }}>{title}</strong>
          <small style={{ color: "var(--utah-muted)" }}>{description}</small>
        </div>
        <UtahButton variant="cyan" onClick={onRun}>
          <kbd style={{ fontFamily: "monospace" }}>{shortcut}</kbd>
        </UtahButton>
      </div>
    </UtahCard>
  );
}

/**
 * Expandable optical glass accordion card with smooth disclosure state and zero layout jump.
 */
export function UtahAccordionCard({
  title,
  summary,
  children,
}: {
  title: string;
  summary: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <UtahCard modelTag="Accordion" defaultTelemetryOpen={false}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
        <div>
          <strong style={{ display: "block" }}>{title}</strong>
          <small style={{ color: "var(--utah-muted)" }}>{summary}</small>
        </div>
        <UtahButton variant="glass" onClick={() => setOpen((v) => !v)}>
          {open ? "Collapse" : "Expand"}
        </UtahButton>
      </div>
      {open && (
        <div style={{ paddingTop: "10px", borderTop: "1px solid oklch(from var(--utah-surface-border) l c h / 0.35)" }}>
          {children}
        </div>
      )}
    </UtahCard>
  );
}
