import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { BootTower2D } from "./scenes3d";

const LazyBootTower3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.BootTower3D }))
);

export function Chapter5HeroScenes() {
  return (
    <SceneViewport
      title="BootTower3D — Firmware → GRUB → Kernel → Root FS → PID 1"
      descriptionMy="ပါဝါဖွင့်ချိန်မှစ၍ Firmware, GRUB, Linux Kernel, Root Filesystem mount နှင့် PID 1 (systemd) အထိ အဆင့် ၅ ဆင့် တက်လာပုံ"
      render3D={() => <LazyBootTower3D />}
      render2DFallback={() => <BootTower2D />}
    />
  );
}
