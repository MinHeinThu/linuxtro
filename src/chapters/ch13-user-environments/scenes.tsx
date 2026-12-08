import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { StartupMaze2D } from "./scenes3d";

const LazyStartupMaze3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.StartupMaze3D }))
);

export function Chapter13HeroScenes() {
  return (
    <SceneViewport
      title="StartupMaze3D — Bash Startup File Loading Chain"
      descriptionMy="/etc/profile မှ ~/.bash_profile -> ~/.bashrc နှင့် PATH/PS1/EDITOR/PAGER/umask တို့ Interactive Shell ထဲသို့ ဝင်ရောက်ပုံ 3D stack"
      render3D={() => <LazyStartupMaze3D />}
      render2DFallback={() => <StartupMaze2D />}
    />
  );
}
