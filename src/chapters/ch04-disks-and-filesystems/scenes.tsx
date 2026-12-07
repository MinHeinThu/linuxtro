import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { DiskAnatomy2D, LvmPool2D } from "./scenes3d";

const LazyDiskAnatomy3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.DiskAnatomy3D }))
);

const LazyLvmPool3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.LvmPool3D }))
);

export function Chapter4HeroScenes() {
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <SceneViewport
        title="DiskAnatomy3D — Disk & Filesystem Layers"
        descriptionMy="Block device → Partition table → Superblock → Inode table → Data pool အထပ်များ"
        render3D={() => <LazyDiskAnatomy3D />}
        render2DFallback={() => <DiskAnatomy2D />}
      />
      <SceneViewport
        title="LvmPool3D — PV / VG / LV & device-mapper"
        descriptionMy="Physical Volume ၂ ခုကို Volume Group pool အဖြစ်ပေါင်းပြီး Logical Volume ခွဲယူပုံ"
        render3D={() => <LazyLvmPool3D />}
        render2DFallback={() => <LvmPool2D />}
      />
    </div>
  );
}
