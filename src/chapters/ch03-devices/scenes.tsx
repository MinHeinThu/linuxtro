import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { DriverStack2D } from "./scenes3d";

const LazyDriverStack3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.DriverStack3D }))
);

export function Chapter3HeroScenes() {
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <SceneViewport
        title="DriverStack3D — Device to /dev Node Path"
        descriptionMy="Hardware device တစ်ခုက transport/SCSI/top layer များကို ဖြတ်ပြီး user-space device node ဖြစ်လာပုံ"
        render3D={() => <LazyDriverStack3D />}
        render2DFallback={() => <DriverStack2D />}
      />
    </div>
  );
}
