import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";

const DISK_LAYERS = [
  {
    id: "data",
    label: "Data Pool (Files & Dirs)",
    color: "#137333",
    y: 1.35,
    descMy: "File data blocks နှင့် directory entries များ သိမ်းဆည်းရာ အပိုင်း",
  },
  {
    id: "inode",
    label: "Inode Table & Bitmaps",
    color: "#0b57d0",
    y: 0.45,
    descMy: "File metadata (permissions, size, extents, link count) များ",
  },
  {
    id: "superblock",
    label: "Superblock (+ Backups)",
    color: "#6b3fa0",
    y: -0.45,
    descMy: "Filesystem type, UUID, block count နှင့် mount state များ",
  },
  {
    id: "partition",
    label: "Partition Table (GPT/MBR)",
    color: "#b06000",
    y: -1.35,
    descMy: "Disk sector range များကို partition များအဖြစ် ခွဲခြားထားမှု",
  },
] as const;

export function DiskAnatomy2D() {
  const [selected, setSelected] = useState(0);
  return (
    <div className="scene-2d-wrap" data-testid="disk-anatomy-2d">
      <div style={{ display: "grid", gap: 6 }}>
        {DISK_LAYERS.map((layer, idx) => (
          <button
            key={layer.id}
            type="button"
            className={`quiz-option${selected === idx ? " selected-ok" : ""}`}
            onClick={() => setSelected(idx)}
          >
            <strong>{layer.label}</strong> — {layer.descMy}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DiskAnatomy3D() {
  const [selected, setSelected] = useState(0);
  return (
    <div>
      <div className="scene-3d-canvas" data-testid="disk-anatomy-3d">
        <Canvas camera={{ position: [4.2, 2.2, 5.2], fov: 44 }}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 8, 5]} intensity={0.9} />
          {DISK_LAYERS.map((layer, idx) => (
            <group
              key={layer.id}
              position={[0, layer.y, 0]}
              onClick={() => setSelected(idx)}
            >
              <RoundedBox args={[4.2, 0.56, 2.4]} radius={0.07} smoothness={2}>
                <meshStandardMaterial
                  color={selected === idx ? layer.color : "#25282d"}
                  roughness={0.45}
                />
              </RoundedBox>
              <Text
                position={[0, 0, 1.25]}
                fontSize={0.21}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
              >
                {layer.label}
              </Text>
            </group>
          ))}
          <OrbitControls enablePan={false} minDistance={4} maxDistance={10} />
        </Canvas>
      </div>
      <div className="trace-panel">
        <strong>{DISK_LAYERS[selected].label}</strong>
        <div style={{ color: "var(--fg-2)", marginTop: 4 }}>
          {DISK_LAYERS[selected].descMy}
        </div>
      </div>
    </div>
  );
}

export function LvmPool2D() {
  return (
    <div className="scene-2d-wrap" data-testid="lvm-pool-2d">
      <div className="theater-grid">
        <div className="tree-box">
          <div className="box-title">PVs -&gt; VG Pool -&gt; LV</div>
          <div>PV1: /dev/loop0 (500M) + PV2: /dev/loop1 (500M)</div>
          <div className="node highlight">VG: myvg (1000M Total PE Pool)</div>
          <div className="node attached">LV: /dev/mapper/myvg-mylv (200M)</div>
        </div>
        <div className="tree-box">
          <div className="box-title">dmsetup table (device-mapper)</div>
          <div>0 409600 linear 7:0 2048</div>
          <div className="muted">Logical sectors -&gt; Physical Extent on PV1</div>
        </div>
      </div>
    </div>
  );
}

export function LvmPool3D() {
  const [resizeExpanded, setResizeExpanded] = useState(false);

  return (
    <div>
      <div style={{ marginBottom: 10 }}>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setResizeExpanded((r) => !r)}
        >
          {resizeExpanded
            ? "lvresize -r +200M (Expanded across PV2)"
            : "Simulate lvresize -r +200M"}
        </button>
      </div>
      <div className="scene-3d-canvas" data-testid="lvm-pool-3d">
        <Canvas camera={{ position: [4.5, 2.5, 5.5], fov: 44 }}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 8, 5]} intensity={0.9} />
          {/* PV1 & PV2 */}
          <RoundedBox args={[2.1, 0.5, 2.0]} position={[-1.3, -1.1, 0]} radius={0.05}>
            <meshStandardMaterial color="#5b5750" />
          </RoundedBox>
          <Text position={[-1.3, -1.1, 1.05]} fontSize={0.2} color="#ffffff">
            PV1: /dev/loop0
          </Text>

          <RoundedBox args={[2.1, 0.5, 2.0]} position={[1.3, -1.1, 0]} radius={0.05}>
            <meshStandardMaterial color="#5b5750" />
          </RoundedBox>
          <Text position={[1.3, -1.1, 1.05]} fontSize={0.2} color="#ffffff">
            PV2: /dev/loop1
          </Text>

          {/* VG Pool */}
          <RoundedBox args={[4.8, 0.55, 2.1]} position={[0, 0, 0]} radius={0.06}>
            <meshStandardMaterial color="#0b57d0" />
          </RoundedBox>
          <Text position={[0, 0, 1.1]} fontSize={0.22} color="#ffffff">
            VG Pool: myvg (PEs)
          </Text>

          {/* LV Segment */}
          <RoundedBox
            args={[resizeExpanded ? 4.2 : 2.2, 0.55, 1.8]}
            position={[resizeExpanded ? 0 : -1.0, 1.1, 0]}
            radius={0.06}
          >
            <meshStandardMaterial color="#137333" />
          </RoundedBox>
          <Text
            position={[resizeExpanded ? 0 : -1.0, 1.1, 0.95]}
            fontSize={0.2}
            color="#ffffff"
          >
            {resizeExpanded ? "LV: mylv (400M)" : "LV: mylv (200M)"}
          </Text>

          <OrbitControls enablePan={false} minDistance={4} maxDistance={10} />
        </Canvas>
      </div>
      <div className="trace-panel">
        <code>dmsetup table myvg-mylv</code>:{" "}
        {resizeExpanded
          ? "0 409600 linear 7:0 2048 | 409600 409600 linear 7:1 2048"
          : "0 409600 linear 7:0 2048"}
      </div>
    </div>
  );
}
