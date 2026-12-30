# Utah Design (`@reactah/utah-design`) — Companion Design System for Reactah

**Utah Design** is the Future Disclosure Akashic Horizon evolution of Material Design built as the flagship companion design system for **Reactah**, drawing its dark-obsidian (`#08090C`), bullion gold (`#D4AF37`), and hyper-vivid telemetry cyan (`#00F2FE`) cyber-editorial aesthetic from `utahcreates.com`.

## Flagship Component: `<UtahCard />`

- **Directional Specular Edge-Light**: Pointer-reactive gold → cyan border glint using CSS `@property` and `mask-composite: exclude`.
- **Conformal Confidence Aura**: Subtle outer luminance coupled to Reactah's Split Conformal coverage (`--confidence-level`).
- **3D Spring-Ready Tilt & Elevation**: `perspective(1000px)` with automatic `prefers-reduced-motion` safety.
- **Container-Query Responsive Slots**: Automatically adapts between `stack` and `split` layouts at `min-width: 520px`.
- **Collapsible Telemetry Strip**: Displays live `MODEL`, `CONFORMAL`, and `VRAM` metrics with zero layout shift.

```tsx
import "@reactah/utah-design/styles/utah-design.css";
import { UtahCard } from "@reactah/utah-design";

export function Showcase() {
  return (
    <UtahCard title="Reactah Local Studio" modelTag="utahML + NATURA" confidence={0.96} vramUsage="4.2 GB">
      <p>Multi-layer optical glass built for local-first React 19 AI apps.</p>
    </UtahCard>
  );
}
```
