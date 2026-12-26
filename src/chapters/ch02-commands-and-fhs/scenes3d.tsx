import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { useState } from "react";

const FHS_DIRS = [
  { path: "/bin -> /usr/bin", descMy: "အခြေခံ user commands များ (ls, cp, cat)", pos: [-2.1, 0.8, 0] as const, color: "#0b57d0" },
  { path: "/etc", descMy: "Host-specific system configuration files များ", pos: [0, 0.8, 0] as const, color: "#137333" },
  { path: "/dev", descMy: "Device nodes (/dev/sda, /dev/loop0, /dev/null)", pos: [2.1, 0.8, 0] as const, color: "#6b3fa0" },
  { path: "/var", descMy: "Variable runtime data (/var/log, spool, cache)", pos: [-2.1, -0.6, 0] as const, color: "#b06000" },
  { path: "/usr", descMy: "Userland binaries, libraries, docs (/usr/bin, /usr/lib)", pos: [0, -0.6, 0] as const, color: "#0b57d0" },
  { path: "/proc & /sys", descMy: "Kernel virtual interfaces (disk space မယူ)", pos: [2.1, -0.6, 0] as const, color: "#5b5750" },
];

export function DirectoryTree2D() {
  const [selected, setSelected] = useState(0);
  return (
    <div className="scene-2d-wrap" data-testid="directory-tree-2d">
      <div style={{ display: "grid", gap: 6 }}>
        {FHS_DIRS.map((d, i) => (
          <button
            key={d.path}
            type="button"
            className={`quiz-option${selected === i ? " selected-ok" : ""}`}
            onClick={() => setSelected(i)}
          >
            <code>{d.path}</code> — {d.descMy}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DirectoryTree3D() {
  const [selected, setSelected] = useState(0);
  return (
    <div>
      <div className="scene-3d-canvas" data-testid="directory-tree-3d">
        <SafeCanvas camera={{ position: [0, 0.1, 6.6], fov: 42 }}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[4, 6, 5]} intensity={0.9} />
          <RoundedBox args={[1.4, 0.45, 1.0]} position={[0, 1.9, 0]} radius={0.06}>
            <meshStandardMaterial color="#191816" />
          </RoundedBox>
          <Text position={[0, 1.9, 0.55]} fontSize={0.26} color="#ffffff">
            / (root)
          </Text>
          {FHS_DIRS.map((d, idx) => (
            <group key={d.path} position={[d.pos[0], d.pos[1], d.pos[2]]} onClick={() => setSelected(idx)}>
              <RoundedBox args={[1.75, 0.55, 1.0]} radius={0.06}>
                <meshStandardMaterial color={selected === idx ? d.color : "#25282d"} />
              </RoundedBox>
              <Text position={[0, 0, 0.55]} fontSize={0.17} color="#ffffff">
                {d.path.split(" ")[0]}
              </Text>
            </group>
          ))}
          <OrbitControls target={[0, 0, 0]} enablePan={false} minDistance={4} maxDistance={11} />
        </SafeCanvas>
      </div>
      <div className="trace-panel">
        <code>{FHS_DIRS[selected].path}</code> — {FHS_DIRS[selected].descMy}
      </div>
    </div>
  );
}
