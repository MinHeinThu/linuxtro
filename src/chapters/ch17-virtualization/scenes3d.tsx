import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import type * as THREE from "three";

const VM_LAYERS = [
  { label: "VM: App -> Guest OS + Guest Kernel -> Hypervisor", y: 1.35, color: "#b45309" },
  { label: "Container: App + Bins -> Namespaces + cgroups", y: 0.25, color: "#0b57d0" },
  { label: "Shared Host Linux Kernel (1 Kernel Only!)", y: -0.85, color: "#0f766e" },
  { label: "Physical Hardware (CPU VT-x/AMD-V · RAM · Disk)", y: -1.85, color: "#7c3aed" },
] as const;

const OVERLAY_LAYERS = [
  { label: "Merged View (Container / Root FS)", y: 1.5, color: "#0b57d0" },
  { label: "upperdir (Writable Ephemeral Runtime Changes)", y: 0.5, color: "#dc2626" },
  { label: "lowerdir[1] (RUN apk add bash — Read-Only)", y: -0.5, color: "#0f766e" },
  { label: "lowerdir[0] (FROM alpine:latest — Read-Only Base)", y: -1.5, color: "#475569" },
] as const;

function StackMesh({ items }: { items: readonly { label: string; y: number; color: string }[] }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.14;
  });

  return (
    <group ref={groupRef}>
      {items.map((layer) => (
        <group key={layer.label} position={[0, layer.y, 0]}>
          <RoundedBox args={[5.2, 0.58, 1.4]} radius={0.08} smoothness={4}>
            <meshStandardMaterial color={layer.color} roughness={0.35} metalness={0.12} />
          </RoundedBox>
          <Text position={[0, 0, 0.72]} fontSize={0.175} color="#ffffff" anchorX="center" anchorY="middle">
            {layer.label}
          </Text>
        </group>
      ))}
    </group>
  );
}

export function VmVsContainer3D() {
  return (
    <div style={{ width: "100%", height: 320 }}>
      <SafeCanvas camera={{ position: [0, 0.1, 7.0], fov: 42 }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 5]} intensity={0.95} />
        <StackMesh items={VM_LAYERS} />
        <OrbitControls target={[0, 0, 0]} enablePan={false} />
      </SafeCanvas>
    </div>
  );
}

export function VmVsContainer2D() {
  return (
    <svg viewBox="0 0 720 230" role="img" aria-label="Virtual Machine versus Container architecture">
      {VM_LAYERS.map((layer, i) => (
        <g key={layer.label} transform={`translate(70, ${18 + i * 52})`}>
          <rect width="580" height="38" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
          <rect width="10" height="38" rx="4" fill={layer.color} />
          <text x="24" y="24" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600" fill="var(--fg)">
            {layer.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function OverlayLayers3D() {
  return (
    <div style={{ width: "100%", height: 320 }}>
      <SafeCanvas camera={{ position: [0, 0.1, 7.0], fov: 42 }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 5]} intensity={0.95} />
        <StackMesh items={OVERLAY_LAYERS} />
        <OrbitControls target={[0, 0, 0]} enablePan={false} />
      </SafeCanvas>
    </div>
  );
}

export function OverlayLayers2D() {
  return (
    <svg viewBox="0 0 720 230" role="img" aria-label="Container OverlayFS lowerdir upperdir merged stack">
      {OVERLAY_LAYERS.map((layer, i) => (
        <g key={layer.label} transform={`translate(70, ${18 + i * 52})`}>
          <rect width="580" height="38" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
          <rect width="10" height="38" rx="4" fill={layer.color} />
          <text x="24" y="24" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600" fill="var(--fg)">
            {layer.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
