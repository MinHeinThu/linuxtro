import { OrbitControls } from "@react-three/drei";
import type { Layer } from "../../schema";
import { usePrefersReducedMotion } from "../StepPlayer";
import { DataPacket, LayerSlab } from "./LayerHighlight";
import { SafeCanvas } from "./SafeCanvas";

export interface KernelStackLayerConfig {
  id: Layer;
  label: string;
}

export const DEFAULT_KERNEL_LAYERS: KernelStackLayerConfig[] = [
  { id: "shell", label: "Shell" },
  { id: "user", label: "User Space" },
  { id: "syscall", label: "Syscall Boundary" },
  { id: "vfs", label: "VFS / Subsystems" },
  { id: "kernel", label: "Kernel Core" },
  { id: "driver", label: "Device Drivers" },
  { id: "hardware", label: "Hardware" },
];

export interface KernelStackSceneProps {
  activeLayer?: Layer;
  layers?: KernelStackLayerConfig[];
  onSelectLayer?: (layer: Layer) => void;
}

/**
 * Reusable 3D Hardware -> Kernel -> User space stack (§6, §9 Reuse tier).
 */
export function KernelStackScene({
  activeLayer = "syscall",
  layers = DEFAULT_KERNEL_LAYERS,
  onSelectLayer,
}: KernelStackSceneProps) {
  const reducedMotion = usePrefersReducedMotion();
  const normalizedActive = activeLayer === "network" ? "vfs" : activeLayer;
  const activeIdx = Math.max(
    0,
    layers.findIndex((l) => l.id === normalizedActive)
  );
  const topY = ((layers.length - 1) * 0.65) / 2;
  const targetY = topY - activeIdx * 0.65;

  return (
    <div className="scene-3d-canvas" data-testid="kernel-stack-3d">
      <SafeCanvas camera={{ position: [0, 0.1, 6.8], fov: 42 }}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[5, 8, 5]} intensity={0.9} />
        {layers.map((layer, i) => {
          const y = topY - i * 0.65;
          return (
            <LayerSlab
              key={layer.id}
              layer={layer.id}
              label={layer.label}
              y={y}
              active={layer.id === normalizedActive}
              onSelect={onSelectLayer}
            />
          );
        })}
        <DataPacket targetY={targetY} reducedMotion={reducedMotion} />
        <OrbitControls target={[0, 0, 0]} enablePan={false} minDistance={4} maxDistance={11} />
      </SafeCanvas>
    </div>
  );
}
