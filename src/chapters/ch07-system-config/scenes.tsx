import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { PamGates2D } from "./scenes3d";

const LazyPamGates3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.PamGates3D }))
);

export function Chapter7HeroScenes() {
  return (
    <SceneViewport
      title="PamGates3D — PAM Stacked Authentication Flow (chsh)"
      descriptionMy="pam_rootok.so (sufficient) မှ pam_shells.so (requisite), pam_unix.so (sufficient), နှင့် pam_deny.so (required) အထိ PAM stack စီးဆင်းပုံ"
      render3D={() => <LazyPamGates3D />}
      render2DFallback={() => <PamGates2D />}
    />
  );
}
