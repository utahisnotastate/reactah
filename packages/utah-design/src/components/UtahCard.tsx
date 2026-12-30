import React, { useRef, useState } from "react";

export interface UtahBadgeProps {
  tone?: "gold" | "cyan";
  children: React.ReactNode;
}

/**
 * Cyber-editorial bullion-gold or telemetry-cyan badge from Utah Design.
 */
export function UtahBadge({ tone = "gold", children }: UtahBadgeProps): React.JSX.Element {
  return (
    <span className={tone === "cyan" ? "utah-badge utah-badge--cyan" : "utah-badge"}>
      {children}
    </span>
  );
}

export interface UtahCardProps {
  title?: string;
  subtitle?: string;
  modelTag?: string;
  confidence?: number;
  vramUsage?: string;
  layout?: "stack" | "split";
  defaultTelemetryOpen?: boolean;
  children: React.ReactNode;
}

/**
 * Flagship Utah Design multi-layer optical glass card with directional gold/cyan specular edge-light,
 * conformal confidence aura, pointer-reactive 3D elevation, container-query slots, and collapsible telemetry strip.
 */
export function UtahCard({
  title,
  subtitle,
  modelTag = "Reactah Local Engine",
  confidence = 0.95,
  vramUsage = "0.8 GB VRAM",
  layout = "stack",
  defaultTelemetryOpen = true,
  children,
}: UtahCardProps): React.JSX.Element {
  const cardRef = useRef<HTMLDivElement>(null);
  const [telemetryOpen, setTelemetryOpen] = useState(defaultTelemetryOpen);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, y: 0, mx: 50, my: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setTilt({
      rx: (0.5 - py) * 5,
      ry: (px - 0.5) * 6,
      y: -3,
      mx: Math.round(px * 100),
      my: Math.round(py * 100),
    });
  };

  const handleMouseLeave = (): void => {
    setTilt({ rx: 0, ry: 0, y: 0, mx: 50, my: 0 });
  };

  return (
    <article
      ref={cardRef}
      className="utah-card"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        {
          "--confidence-level": confidence,
          "--card-tilt-x": `${tilt.rx.toFixed(2)}deg`,
          "--card-tilt-y": `${tilt.ry.toFixed(2)}deg`,
          "--card-elevation-y": `${tilt.y}px`,
          "--mouse-x": `${tilt.mx}%`,
          "--mouse-y": `${tilt.my}%`,
        } as React.CSSProperties
      }
    >
      {(title || subtitle) && (
        <header className="utah-card__header">
          <div>
            {title && <h2 style={{ margin: 0, fontSize: "1.18rem" }}>{title}</h2>}
            {subtitle && (
              <small style={{ color: "var(--utah-muted)", display: "block", marginTop: "2px" }}>
                {subtitle}
              </small>
            )}
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <UtahBadge tone="gold">UTAH DESIGN</UtahBadge>
            <UtahBadge tone="cyan">CONF {(confidence * 100).toFixed(1)}%</UtahBadge>
          </div>
        </header>
      )}

      <div className="utah-card__content" data-layout={layout}>
        {children}
      </div>

      <div
        className="utah-card__telemetry"
        role="button"
        tabIndex={0}
        onClick={() => setTelemetryOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setTelemetryOpen((v) => !v);
          }
        }}
      >
        <div className="utah-card__telemetry-inner">
          {telemetryOpen ? (
            <>
              <span>MODEL: {modelTag}</span>
              <span>CONFORMAL: {confidence.toFixed(3)}</span>
              <span>VRAM: {vramUsage}</span>
              <span>[ ▲ HIDE TELEMETRY ]</span>
            </>
          ) : (
            <span>[ ▼ SHOW UTAH DESIGN TELEMETRY ]</span>
          )}
        </div>
      </div>
    </article>
  );
}
