import "@reactah/utah-design/styles/utah-design.css";
import "./islands.css";
import { mountIslands } from "reactah";
import {
  DevToolsIsland,
  MachineCatalogIsland,
  MachineDocReaderIsland,
  MachineForgeIsland,
  MachineWorkbenchIsland,
  ReactahLiveShowcaseIsland,
  StoreSavingsCalcIsland,
} from "./islands";

const MANIFEST = {
  MachineForge: MachineForgeIsland,
  MachineWorkbench: MachineWorkbenchIsland,
  MachineCatalog: MachineCatalogIsland,
  MachineDocReader: MachineDocReaderIsland,
  ReactahLiveShowcase: ReactahLiveShowcaseIsland,
  StoreSavingsCalc: StoreSavingsCalcIsland,
  DevTools: DevToolsIsland,
};

function boot(): void {
  mountIslands(MANIFEST as never, document);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
