import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { BuildFactory2D } from "./scenes3d";

const LazyBuildFactory3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.BuildFactory3D }))
);

export function Chapter15HeroScenes() {
  return (
    <SceneViewport
      title="BuildFactory3D — C Compilation, Linking & ld.so Dynamic Loading"
      descriptionMy="C Source (.c/.h) -> Preprocessor (cpp) -> Compiler (cc -c -> .o) -> Linker (ld -L -l -Wl,-rpath) -> Runtime ld.so Shared Libraries 3D Hero scene"
      render3D={() => <LazyBuildFactory3D />}
      render2DFallback={() => <BuildFactory2D />}
    />
  );
}
