import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { VirtualMemory2D } from "./scenes3d";

const LazyVirtualMemory3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.VirtualMemory3D }))
);

export function Chapter8HeroScenes() {
  return (
    <SceneViewport
      title="VirtualMemory3D — Demand Paging, MMU & Swap Stack"
      descriptionMy="Virtual Address Space မှ MMU/Page Table, Physical RAM (Minor Fault) နှင့် Disk/Swap (Major Fault) အထိ အလွှာ ၄ ထပ်"
      render3D={() => <LazyVirtualMemory3D />}
      render2DFallback={() => <VirtualMemory2D />}
    />
  );
}
