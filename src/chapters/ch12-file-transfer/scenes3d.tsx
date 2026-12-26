import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import type * as THREE from "three";

const LAYERS = [
  { label: "User App / Shell (ls, cp, rsync)", y: 1.5, color: "#0b57d0" },
  { label: "Kernel VFS (/mnt/share)", y: 0.5, color: "#0f766e" },
  { label: "Protocol Bridge (/dev/fuse | CIFS | NFS)", y: -0.5, color: "#b45309" },
  { label: "Network Wire (SSH/TLS | SMB | TCP/UDP)", y: -1.5, color: "#7c3aed" },
] as const;

function WireStackMesh() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.14;
  });

  return (
    <group ref={groupRef}>
      {LAYERS.map((layer) => (
        <group key={layer.label} position={[0, layer.y, 0]}>
          <RoundedBox args={[4.6, 0.58, 1.4]} radius={0.08} smoothness={4}>
            <meshStandardMaterial color={layer.color} roughness={0.35} metalness={0.12} />
          </RoundedBox>
          <Text
            position={[0, 0, 0.72]}
            fontSize={0.2}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
          >
            {layer.label}
          </Text>
        </group>
      ))}
    </group>
  );
}

export function FsOverWire3D() {
  return (
    <div style={{ width: "100%", height: 320 }}>
      <SafeCanvas camera={{ position: [0, 0.1, 7.0], fov: 42 }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 5]} intensity={0.95} />
        <WireStackMesh />
        <OrbitControls target={[0, 0, 0]} enablePan={false} />
      </SafeCanvas>
    </div>
  );
}

export function FsOverWire2D() {
  return (
    <svg viewBox="0 0 720 230" role="img" aria-label="Network filesystem layers over the wire">
      {LAYERS.map((layer, i) => (
        <g key={layer.label} transform={`translate(70, ${18 + i * 52})`}>
          <rect width="580" height="38" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
          <rect width="10" height="38" rx="4" fill={layer.color} />
          <text x="24" y="24" fontFamily="var(--mono)" fontSize="12.5" fontWeight="600" fill="var(--fg)">
            {layer.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
