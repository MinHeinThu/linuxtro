import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { ExpansionMachine2D } from "./scenes3d";

const LazyExpansionMachine3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.ExpansionMachine3D }))
);

export function Chapter11HeroScenes() {
  return (
    <SceneViewport
      title="ExpansionMachine3D — Shell Script Evaluation Pipeline"
      descriptionMy="Shebang launch မှ Quoting/Expansion, Conditionals/Loops/Subshells, နှင့် Exit Code/trap Cleanup အထိ အလွှာ ၄ ထပ်"
      render3D={() => <LazyExpansionMachine3D />}
      render2DFallback={() => <ExpansionMachine2D />}
    />
  );
}
