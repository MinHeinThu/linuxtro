import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";

const LazyKernelStack = lazy(() =>
  import("../../engine/scenes3d/KernelStackScene").then((m) => ({
    default: m.KernelStackScene,
  }))
);

function KernelStack2D() {
  const layers = ["User apps (user mode)", "System calls / boundary", "Linux kernel (kernel mode)", "Device drivers", "Hardware (CPU, RAM, disk, NIC)"];
  return (
    <div className="scene-2d-wrap" data-testid="kernel-stack-2d">
      <div style={{ display: "grid", gap: 8 }}>
        {layers.map((l, i) => (
          <div key={l} className={`quiz-option ${i === 2 ? "selected-ok" : ""}`}><strong>{i === 2 ? "● " : ""}{l}</strong></div>
        ))}
      </div>
      <p className="scene-desc" style={{ marginTop: 10 }}>User mode သည် ကန့်သတ်ထားပြီး kernel mode သည် hardware/resources ကို အပြည့်ထိန်းချုပ်နိုင်သည်။</p>
    </div>
  );
}

export function Chapter1HeroScenes() {
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <SceneViewport
        title="KernelStackScene — Hardware / Kernel / User Space"
        descriptionMy="Hardware, Linux kernel, user-space processes အလွှာများနှင့် boundary ကို 3D ဖြင့်ကြည့်ရန်"
        render3D={() => <LazyKernelStack />}
        render2DFallback={() => <KernelStack2D />}
      />
    </div>
  );
}
