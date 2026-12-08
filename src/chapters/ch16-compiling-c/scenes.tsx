import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { ConfigureTransform2D } from "./scenes3d";

const LazyConfigureTransform3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.ConfigureTransform3D }))
);

export function Chapter16HeroScenes() {
  return (
    <SceneViewport
      title="ConfigureTransform3D — Compiling & Installing C Source Packages"
      descriptionMy="tar tvf Unpack -> ./configure (Makefile.in -> Makefile) -> make & make check -> make -n install -> --prefix target 3D build pipeline"
      render3D={() => <LazyConfigureTransform3D />}
      render2DFallback={() => <ConfigureTransform2D />}
    />
  );
}
