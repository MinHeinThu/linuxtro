import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { StepPlayer } from "../../engine/StepPlayer";

const STACK = [
  { id: "hw", label: "Hardware (disk / USB / optical)", color: "#6b7280", y: -1.35, descMy: "Physical သို့မဟုတ် virtual storage device ကိုယ်တိုင်။" },
  { id: "low", label: "Lower/transport (USB bridge, libata, ...)", color: "#b06000", y: -0.45, descMy: "Bus/transport specific driver layer (USB mass storage bridge, ATA/SATA bridge စသည်)။" },
  { id: "mid", label: "SCSI middle layer", color: "#6b3fa0", y: 0.45, descMy: "SCSI command routing/management ကို စီမံပေးသော common layer။" },
  { id: "top", label: "Top layer (/dev/sd*, /dev/sr*, sg)", color: "#0b57d0", y: 1.35, descMy: "User-space မှမြင်ရသော block/char device interface များကို ဖန်တီးပေးသော layer။" },
] as const;

const STEPS = [
  { title: "1. Hardware device exists", desc: "Storage hardware တစ်ခု (SATA disk, USB stick, optical drive) ရှိနေသော်လည်း user-space interface မပေါ်သေးခင် kernel stack က ကိုင်တွယ်ရမည်။", active: 0 },
  { title: "2. Transport/driver bridge", desc: "Device သည် bus အလိုက် driver bridge မှတစ်ဆင့် ချိတ်ဆက်သည် (ဥပမာ SATA->libata, USB storage->USB/SCSI bridge)။", active: 1 },
  { title: "3. SCSI middle layer coordinates", desc: "Linux ၏ SCSI middle layer က command/identity flow ကို common path အဖြစ် စီမံပေးသည်။", active: 2 },
  { title: "4. Top-level device nodes appear", desc: "Top layer က /dev/sdX, /dev/sr0, /dev/sgN စသည့် device files များကို user-space အတွက် expose လုပ်ပေးသည်။", active: 3 },
];

export function DriverStack2D() {
  return (
    <div className="scene-2d-wrap" data-testid="driver-stack-2d">
      <StepPlayer totalSteps={STEPS.length} label="Driver stack">
        {({ currentStep }) => {
          const st = STEPS[currentStep];
          return (
            <div>
              <div style={{ display: "grid", gap: 6 }}>
                {[...STACK].reverse().map((layer, revIdx) => {
                  const idx = STACK.length - 1 - revIdx;
                  return <div key={layer.id} className={`quiz-option${st.active === idx ? " selected-ok" : ""}`}><strong>{layer.label}</strong> — {layer.descMy}</div>;
                })}
              </div>
              <div className="trace-panel" style={{ marginTop: 10 }}>
                <strong>{st.title}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{st.desc}</div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

export function DriverStack3D() {
  return (
    <div data-testid="driver-stack-3d">
      <StepPlayer totalSteps={STEPS.length} label="Driver stack 3D">
        {({ currentStep }) => {
          const st = STEPS[currentStep];
          return (
            <div>
              <div className="scene-3d-canvas">
                <SafeCanvas camera={{ position: [0, 0.1, 6.8], fov: 42 }}>
                  <ambientLight intensity={0.8} />
                  <directionalLight position={[5, 8, 5]} intensity={0.9} />
                  {STACK.map((layer, idx) => {
                    const active = st.active === idx;
                    const visible = st.active >= idx;
                    return (
                      <group key={layer.id} position={[0, layer.y, 0]}>
                        <RoundedBox args={[4.6, 0.56, 2.4]} radius={0.07} smoothness={2}>
                          <meshStandardMaterial color={active ? layer.color : visible ? "#3a3f46" : "#202327"} transparent opacity={visible ? 1 : 0.35} roughness={0.45} />
                        </RoundedBox>
                        <Text position={[0, 0, 1.25]} fontSize={0.18} color={visible ? "#ffffff" : "#888888"} anchorX="center" anchorY="middle" maxWidth={4.2}>{layer.label}</Text>
                      </group>
                    );
                  })}
                  <OrbitControls target={[0, 0, 0]} enablePan={false} minDistance={4} maxDistance={11} />
                </SafeCanvas>
              </div>
              <div className="trace-panel">
                <strong>{st.title}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{st.desc}</div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}
