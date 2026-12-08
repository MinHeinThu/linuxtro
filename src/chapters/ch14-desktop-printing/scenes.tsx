import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { CompositorLayers2D } from "./scenes3d";

const LazyCompositorLayers3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.CompositorLayers3D }))
);

export function Chapter14HeroScenes() {
  return (
    <SceneViewport
      title="CompositorLayers3D — Linux Desktop Wayland Compositor Stack"
      descriptionMy="Desktop Apps (GTK+/Qt/Xwayland) -> Wayland Compositor (Mutter/KWin) + D-Bus -> libinput -> Kernel DRM Framebuffer 3D Hero scene"
      render3D={() => <LazyCompositorLayers3D />}
      render2DFallback={() => <CompositorLayers2D />}
    />
  );
}
