import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { UnitGraph2D } from "./scenes3d";

const LazyUnitGraph3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.UnitGraph3D }))
);

export function Chapter6HeroScenes() {
  return (
    <SceneViewport
      title="UnitGraph3D — systemd Target & Dependency Hierarchy"
      descriptionMy="sysinit.target မှ sockets.target, basic.target, multi-user.target နှင့် default.target အထိ systemd dependency graph"
      render3D={() => <LazyUnitGraph3D />}
      render2DFallback={() => <UnitGraph2D />}
    />
  );
}
