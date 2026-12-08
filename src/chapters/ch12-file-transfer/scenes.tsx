import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { FsOverWire2D } from "./scenes3d";

const LazyFsOverWire3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.FsOverWire3D }))
);

export function Chapter12HeroScenes() {
  return (
    <SceneViewport
      title="FsOverWire3D — Network File Transfer & Filesystem Stack"
      descriptionMy="User App မှ Kernel VFS, Protocol Bridge (/dev/fuse, CIFS, NFS) နှင့် Network Wire (SSH/TLS, SMB, TCP/UDP) တစ်လျှောက် ဖိုင်လွှဲပြောင်း/မျှဝေပုံ 3D stack"
      render3D={() => <LazyFsOverWire3D />}
      render2DFallback={() => <FsOverWire2D />}
    />
  );
}
