import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { StepPlayer } from "../../engine/StepPlayer";

const BOOT_LAYERS = [
  {
    id: "firmware",
    label: "1. Firmware (BIOS / UEFI)",
    color: "#5b5750",
    y: -1.5,
    descMy: "POST စစ်ဆေးပြီး MBR (441B) သို့မဟုတ် UEFI ESP (/boot/efi) မှ boot loader ကို load သည်။",
  },
  {
    id: "grub",
    label: "2. Boot Loader (GRUB 2)",
    color: "#b06000",
    y: -0.75,
    descMy: "grub.cfg နှင့် .mod modules ဖတ်ပြီး vmlinuz kernel + initramfs ကို RAM ထဲ load ကာ kernel parameters ပေးသည်။",
  },
  {
    id: "kernel",
    label: "3. Linux Kernel + initrd",
    color: "#0b57d0",
    y: 0,
    descMy: "CPU/RAM/Buses/Devices နှင့် drivers များကို စတင် initialize လုပ်ပြီး root device ကို ရှာဖွေသည်။",
  },
  {
    id: "rootfs",
    label: "4. Root Filesystem (/ · ro)",
    color: "#6b3fa0",
    y: 0.75,
    descMy: "root=UUID=... ကို read-only (ro) အဖြစ် mount လုပ်၍ fsck စစ်ဆေးနိုင်အောင် ပြင်ဆင်သည်။",
  },
  {
    id: "init",
    label: "5. User Space (PID 1 systemd)",
    color: "#137333",
    y: 1.5,
    descMy: "Kernel က PID 1 (init / systemd) ကို စတင်လိုက်ပြီး ကျန် services နှင့် login prompt များ တက်လာသည်။",
  },
] as const;

export function BootTower2D() {
  return (
    <div className="scene-2d-wrap" data-testid="boot-tower-2d">
      <StepPlayer totalSteps={BOOT_LAYERS.length} label="Boot tower 2D">
        {({ currentStep }) => {
          const st = BOOT_LAYERS[currentStep];
          return (
            <div>
              <div style={{ display: "grid", gap: 6 }}>
                {[...BOOT_LAYERS].reverse().map((layer) => {
                  const idx = BOOT_LAYERS.indexOf(layer);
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

export function BootTower3D() {
  return (
    <div data-testid="boot-tower-3d">
      <StepPlayer totalSteps={BOOT_LAYERS.length} label="Boot tower 3D">
        {({ currentStep }) => {
          const st = BOOT_LAYERS[currentStep];
          return (
            <div>
              <div className="scene-3d-canvas">
                <SafeCanvas camera={{ position: [0, 0.1, 6.8], fov: 42 }}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={0.95} />
                  {BOOT_LAYERS.map((layer, idx) => {
                    const active = idx === currentStep;
                    const reached = idx <= currentStep;
                    return (
                      <group key={layer.id} position={[0, layer.y, 0]}>
                        <RoundedBox args={[4.6, 0.52, 2.2]} radius={0.07} smoothness={2}>
                          <meshStandardMaterial
                            color={active ? layer.color : reached ? "#3a3f46" : "#202327"}
                            transparent
                            opacity={reached ? 1 : 0.32}
                            roughness={0.45}
                          />
                        </RoundedBox>
                        <Text
                          position={[0, 0, 1.16]}
                          fontSize={0.2}
                          color={reached ? "#ffffff" : "#888888"}
                          anchorX="center"
                          anchorY="middle"
                          maxWidth={4.2}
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
