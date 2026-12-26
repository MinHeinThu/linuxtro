import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { StepPlayer } from "../../engine/StepPlayer";

const TARGET_LAYERS = [
  {
    id: "sysinit",
    label: "1. sysinit.target (udev · mounts · swap)",
    color: "#5b5750",
    y: -1.5,
    descMy: "အခြေခံ filesystems, swap, udev နှင့် kernel virtual filesystems များကို စတင်ပြင်ဆင်သည်။",
  },
  {
    id: "sockets",
    label: "2. sockets.target (journald · D-Bus)",
    color: "#b06000",
    y: -0.75,
    descMy: "Socket activation အတွက် listening sockets များကို ကြိုဖွင့်ပေးပြီး parallel boot ဖြစ်စေသည်။",
  },
  {
    id: "basic",
    label: "3. basic.target (timers · paths · slices)",
    color: "#0b57d0",
    y: 0,
    descMy: "Normal services များ မစတင်မီ အခြေခံ system environment တစ်ခုလုံး အသင့်ဖြစ်ကြောင်း synchronization point။",
  },
  {
    id: "multiuser",
    label: "4. multi-user.target (sshd · cron · servers)",
    color: "#6b3fa0",
    y: 0.75,
    descMy: "Multi-user text console နှင့် network server daemons (sshd, web, DB) အားလုံး run နေသော target (SysV runlevel 3)။",
  },
  {
    id: "default",
    label: "5. default.target → graphical.target",
    color: "#137333",
    y: 1.5,
    descMy: "Systemd ၏ အပေါ်ဆုံး goal target (Server တွင် multi-user.target, Desktop တွင် graphical.target ဆီ symlink ချိတ်ထားသည်)။",
  },
] as const;

export function UnitGraph2D() {
  return (
    <div className="scene-2d-wrap" data-testid="unit-graph-2d">
      <StepPlayer totalSteps={TARGET_LAYERS.length} label="systemd target graph 2D">
        {({ currentStep }) => {
          const st = TARGET_LAYERS[currentStep];
          return (
            <div>
              <div style={{ display: "grid", gap: 6 }}>
                {[...TARGET_LAYERS].reverse().map((layer) => {
                  const idx = TARGET_LAYERS.indexOf(layer);
                  const active = idx === currentStep;
                  const reached = idx <= currentStep;
                  return (
                    <div
                      key={layer.id}
                      className={`quiz-option${active ? " selected-ok" : ""}`}
                      style={{ opacity: reached ? 1 : 0.4 }}
                    >
                      <strong>{layer.label}</strong> — {layer.descMy}
                    </div>
                  );
                })}
              </div>
              <div className="trace-panel" style={{ marginTop: 10 }}>
                <strong>{st.label}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{st.descMy}</div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

export function UnitGraph3D() {
  return (
    <div data-testid="unit-graph-3d">
      <StepPlayer totalSteps={TARGET_LAYERS.length} label="systemd target graph 3D">
        {({ currentStep }) => {
          const st = TARGET_LAYERS[currentStep];
          return (
            <div>
              <div className="scene-3d-canvas">
                <SafeCanvas camera={{ position: [0, 0.1, 7.0], fov: 42 }}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={0.95} />
                  {TARGET_LAYERS.map((layer, idx) => {
                    const active = idx === currentStep;
                    const reached = idx <= currentStep;
                    return (
                      <group key={layer.id} position={[0, layer.y, 0]}>
                        <RoundedBox args={[4.8, 0.52, 2.2]} radius={0.07} smoothness={2}>
                          <meshStandardMaterial
                            color={active ? layer.color : reached ? "#3a3f46" : "#202327"}
                            transparent
                            opacity={reached ? 1 : 0.32}
                            roughness={0.45}
                          />
                        </RoundedBox>
                        <Text
                          position={[0, 0, 1.16]}
                          fontSize={0.185}
                          color={reached ? "#ffffff" : "#888888"}
                          anchorX="center"
                          anchorY="middle"
                          maxWidth={4.4}
                        >
                          {layer.label}
                        </Text>
                      </group>
                    );
                  })}
                  <OrbitControls target={[0, 0, 0]} enablePan={false} minDistance={4.5} maxDistance={11} />
                </SafeCanvas>
              </div>
              <div className="trace-panel">
                <strong>{st.label}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{st.descMy}</div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}
