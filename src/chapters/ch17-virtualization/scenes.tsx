import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { VmVsContainer2D, OverlayLayers2D } from "./scenes3d";

const LazyVmVsContainer3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.VmVsContainer3D }))
);

const LazyOverlayLayers3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.OverlayLayers3D }))
);

export function Chapter17VmHeroScene() {
  return (
    <SceneViewport
      title="VmVsContainer3D — Virtual Machine (Guest Kernel) vs Container (Shared Host Kernel)"
      descriptionMy="Hypervisor VM (Guest Kernel) နှင့် Container (Shared Host Linux Kernel + Namespaces + cgroups) ဗိသုကာ နှိုင်းယှဉ်ချက် 3D Hero scene"
      render3D={() => <LazyVmVsContainer3D />}
      render2DFallback={() => <VmVsContainer2D />}
    />
  );
}

export function Chapter17OverlayHeroScene() {
  return (
    <SceneViewport
      title="OverlayLayers3D — Container OverlayFS (lowerdir / upperdir / merged)"
      descriptionMy="Read-only lowerdir base image layers ပေါ်တွင် writable ephemeral upperdir ထပ်၍ Merged Container Root FS ဖြစ်ပေါ်ပုံ 3D Hero scene"
      render3D={() => <LazyOverlayLayers3D />}
      render2DFallback={() => <OverlayLayers2D />}
    />
  );
}
