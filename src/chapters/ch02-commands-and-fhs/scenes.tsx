import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { DirectoryTree2D } from "./scenes3d";

const LazyDirectoryTree3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.DirectoryTree3D }))
);

export function Chapter2HeroScenes() {
  return (
    <SceneViewport
      title="DirectoryTree3D — FHS Root Hierarchy (Hero-lite)"
      descriptionMy="/ (root) အောက်ရှိ FHS directory များနှင့် /usr ချိတ်ဆက်ပုံ"
      render3D={() => <LazyDirectoryTree3D />}
      render2DFallback={() => <DirectoryTree2D />}
    />
  );
}
