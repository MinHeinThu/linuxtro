import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { StepPlayer } from "../../engine/StepPlayer";

const PAM_GATES = [
  {
    id: "rootok",
    label: "1. auth sufficient pam_rootok.so",
    color: "#137333",
    y: 1.35,
    descMy: "Root ဖြစ်နေပါက sufficient ကြောင့် ချက်ချင်း အောင်မြင် (pass) ပြီး အောက်က rules များကို ဆက်မစစ်တော့ပါ။ Root မဟုတ်လျှင် အဆင့် ၂ သို့ ဆက်သွားသည်။",
  },
  {
    id: "shells",
    label: "2. auth requisite pam_shells.so",
    color: "#b06000",
    y: 0.45,
    descMy: "User ၏ shell သည် /etc/shells ထဲတွင် ရှိမရှိ စစ်သည်။ မရှိပါက requisite ကြောင့် ချက်ချင်း fail ဖြစ်ပြီး stack ကို ရပ်လိုက်သည်။",
  },
  {
    id: "unix",
    label: "3. auth sufficient pam_unix.so",
    color: "#0b57d0",
    y: -0.45,
    descMy: "User password ကို /etc/shadow (libcrypt) ဖြင့် တိုက်စစ်သည်။ မှန်လျှင် sufficient ကြောင့် ချက်ချင်း အောင်မြင်ပြီး မှားလျှင် အဆင့် ၄ သို့ ဆက်သွားသည်။",
  },
  {
    id: "deny",
    label: "4. auth required pam_deny.so",
    color: "#b3261e",
    y: -1.35,
    descMy: "အပေါ် rules အားလုံး မအောင်မြင်ခဲ့လျှင် default catch-all အဖြစ် required ဖြင့် အမြဲ fail ပြန်ပေးသည် (required သည် ကျန် rules ရှိသေးလျှင် ဆက်စစ်ပြီးမှ fail ပြန်သည်)။",
  },
] as const;

export function PamGates2D() {
  return (
    <div className="scene-2d-wrap" data-testid="pam-gates-2d">
      <StepPlayer totalSteps={PAM_GATES.length} label="PAM stacked gates 2D">
        {({ currentStep }) => {
          const st = PAM_GATES[currentStep];
          return (
            <div>
              <div style={{ display: "grid", gap: 6 }}>
                {PAM_GATES.map((gate, idx) => {
                  const active = idx === currentStep;
                  const reached = idx <= currentStep;
                  return (
                    <div
                      key={gate.id}
                      className={`quiz-option${active ? " selected-ok" : ""}`}
                      style={{ opacity: reached ? 1 : 0.4 }}
                    >
                      <strong>{gate.label}</strong> — {gate.descMy}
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

export function PamGates3D() {
  return (
    <div data-testid="pam-gates-3d">
      <StepPlayer totalSteps={PAM_GATES.length} label="PAM stacked gates 3D">
        {({ currentStep }) => {
          const st = PAM_GATES[currentStep];
          return (
            <div>
              <div className="scene-3d-canvas">
                <SafeCanvas camera={{ position: [0, 0.1, 7.0], fov: 42 }}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={0.95} />
                  {PAM_GATES.map((gate, idx) => {
                    const active = idx === currentStep;
                    const reached = idx <= currentStep;
                    return (
                      <group key={gate.id} position={[0, gate.y, 0]}>
                        <RoundedBox args={[4.8, 0.56, 2.2]} radius={0.07} smoothness={2}>
                          <meshStandardMaterial
                            color={active ? gate.color : reached ? "#3a3f46" : "#202327"}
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
                          {gate.label}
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
