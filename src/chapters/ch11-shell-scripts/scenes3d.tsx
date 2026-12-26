import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { StepPlayer } from "../../engine/StepPlayer";

const EXPANSION_LAYERS = [
  {
    id: "shebang",
    label: "1. Shebang (#!) & Script Launch (chmod +x)",
    color: "#0b57d0",
    y: 1.35,
    descMy: "Kernel က script ၏ ပထမဆုံးလိုင်း #!/bin/sh သို့ #!/usr/bin/env bash ကို ဖတ်၍ interpreter ကို စတင်ပေးသည်။",
  },
  {
    id: "quoting",
    label: "2. Quoting & Variable Expansion (\"$VAR\" · $(cmd))",
    color: "#6b3fa0",
    y: 0.45,
    descMy: "Single quotes ('...') က expansion ပိတ်ပြီး Double quotes (\"...\") က $VAR နှင့် $(cmd) ချဲ့၍ word splitting ကို ကာကွယ်ပေးသည်။",
  },
  {
    id: "control",
    label: "3. Conditionals, Loops & Subshells (if · case · for · ( ))",
    color: "#137333",
    y: -0.45,
    descMy: "Exit codes ($? == 0) အပေါ်အခြေခံ၍ if/elif/case/&&/|| နှင့် for/while loops, subshells များကို လုပ်ဆောင်သည်။",
  },
  {
    id: "exit",
    label: "4. Exit Code ($?) & trap Cleanup (mktemp · INT/EXIT)",
    color: "#b06000",
    y: -1.35,
    descMy: "Script ပြီးဆုံးချိန် (သို့ Ctrl+C) တွင် trap handler က mktemp ဖိုင်များကို ဖျက်ပြီး 0 (success) သို့ non-zero exit code ပြန်ပေးသည်။",
  },
] as const;

export function ExpansionMachine2D() {
  return (
    <div className="scene-2d-wrap" data-testid="expansion-machine-2d">
      <StepPlayer totalSteps={EXPANSION_LAYERS.length} label="Shell expansion machine 2D">
        {({ currentStep }) => {
          const st = EXPANSION_LAYERS[currentStep];
          return (
            <div>
              <div style={{ display: "grid", gap: 6 }}>
                {EXPANSION_LAYERS.map((layer, idx) => {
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

export function ExpansionMachine3D() {
  return (
    <div data-testid="expansion-machine-3d">
      <StepPlayer totalSteps={EXPANSION_LAYERS.length} label="Shell expansion machine 3D">
        {({ currentStep }) => {
          const st = EXPANSION_LAYERS[currentStep];
          return (
            <div>
              <div className="scene-3d-canvas">
                <SafeCanvas camera={{ position: [0, 0.1, 7.0], fov: 42 }}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={0.95} />
                  {EXPANSION_LAYERS.map((layer, idx) => {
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
                          fontSize={0.17}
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
