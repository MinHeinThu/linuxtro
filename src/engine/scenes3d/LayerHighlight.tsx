import { RoundedBox, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";
import type { Layer } from "../../schema";

export interface LayerSlabProps {
  layer: Layer;
  label: string;
  y: number;
  active: boolean;
  onSelect?: (layer: Layer) => void;
}

export function LayerSlab({
  layer,
  label,
  y,
  active,
  onSelect,
}: LayerSlabProps) {
  return (
    <group position={[0, y, 0]} onClick={() => onSelect?.(layer)}>
      <RoundedBox args={[4.4, 0.42, 2.2]} radius={0.06} smoothness={2}>
        <meshStandardMaterial
          color={active ? "#0b57d0" : "#25282d"}
          emissive={active ? "#58a6ff" : "#000000"}
          emissiveIntensity={active ? 0.35 : 0}
          roughness={0.5}
        />
      </RoundedBox>
      <Text
        position={[0, 0, 1.15]}
        fontSize={0.22}
        color={active ? "#ffffff" : "#f2f2f3"}
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

export interface DataPacketProps {
  targetY: number;
  reducedMotion?: boolean;
}

/**
 * Animated sphere representing a syscall/data packet moving between layers (§6).
 */
export function DataPacket({ targetY, reducedMotion = false }: DataPacketProps) {
  const meshRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    if (reducedMotion) {
      meshRef.current.position.y = targetY;
      return;
    }
    const cur = meshRef.current.position.y;
    meshRef.current.position.y += (targetY - cur) * Math.min(1, delta * 8);
  });

  return (
    <mesh ref={meshRef} position={[2.6, targetY, 0]}>
      <sphereGeometry args={[0.16, 16, 16]} />
      <meshStandardMaterial
        color="#58a6ff"
        emissive="#58a6ff"
        emissiveIntensity={0.6}
      />
    </mesh>
  );
}
