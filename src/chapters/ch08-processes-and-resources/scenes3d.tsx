import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { StepPlayer } from "../../engine/StepPlayer";

const VM_LAYERS = [
  {
    id: "vaddr",
    label: "1. Process Virtual Address Space (4 KiB Pages)",
    color: "#0b57d0",
    y: 1.35,
    descMy: "User process သည် ဆက်တိုက်ဖြစ်နေသော ကိုယ်ပိုင် virtual memory pages များကိုသာ မြင်ရပြီး physical RAM layout ကို မသိပါ။",
  },
  {
    id: "mmu",
    label: "2. CPU MMU + Kernel Page Table",
    color: "#6b3fa0",
    y: 0.45,
    descMy: "MMU သည် kernel page table ကို ကြည့်၍ virtual page address ကို physical RAM page frame သို့ translate လုပ်ပေးသည် (မရှိသေးလျှင် page fault ဖြစ်)။",
  },
  {
    id: "ram",
    label: "3. Physical RAM (Active Pages · Page Cache)",
    color: "#137333",
    y: -0.45,
    descMy: "Demand paging ဖြင့် လိုအပ်သော pages များကိုသာ RAM ထဲ တင်ထားသည်။ RAM ထဲရှိပြီး page ကို MMU map လုပ်ခြင်းသည် Minor Page Fault ဖြစ်သည်။",
  },
  {
    id: "swap",
    label: "4. Disk / Swap Space (Major Fault & Thrashing)",
    color: "#b3261e",
    y: -1.35,
    descMy: "Page သည် RAM ထဲမရှိဘဲ disk/swap မှ ဖတ်ရလျှင် Major Page Fault ဖြစ်သည်။ RAM မလောက်၍ si/so ဆက်တိုက်ဖြစ်လျှင် thrashing ဖြစ်သည်။",
  },
] as const;

export function VirtualMemory2D() {
  return (
    <div className="scene-2d-wrap" data-testid="virtual-memory-2d">
      <StepPlayer totalSteps={VM_LAYERS.length} label="Virtual memory layers 2D">
        {({ currentStep }) => {
          const st = VM_LAYERS[currentStep];
          return (
            <div>
              <div style={{ display: "grid", gap: 6 }}>
                {VM_LAYERS.map((layer, idx) => {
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

export function VirtualMemory3D() {
  return (
    <div data-testid="virtual-memory-3d">
      <StepPlayer totalSteps={VM_LAYERS.length} label="Virtual memory layers 3D">
        {({ currentStep }) => {
          const st = VM_LAYERS[currentStep];
          return (
            <div>
              <div className="scene-3d-canvas">
                <SafeCanvas camera={{ position: [0, 0.1, 7.0], fov: 42 }}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={0.95} />
                  {VM_LAYERS.map((layer, idx) => {
                    const active = idx === currentStep;
                    const reached = idx <= currentStep;
                    return (
                      <group key={layer.id} position={[0, layer.y, 0]}>
                        <RoundedBox args={[4.8, 0.56, 2.2]} radius={0.07} smoothness={2}>
                          <meshStandardMaterial
                            color={active ? layer.color : reached ? "#3a3f46" : "#202327"}
                            transparent
                            opacity={reached ? 1 : 0.32}
                            roughness={0.45}
                          />
                        </RoundedBox>
                        <Text
                          position={[0, 0, 1.16]}
                          fontSize={0.18}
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
