import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { StepPlayer } from "../../engine/StepPlayer";

const SOCKET_LAYERS = [
  {
    id: "apps",
    label: "1. User-Space Servers & Clients (sshd · nginx · curl · nc)",
    color: "#0b57d0",
    y: 1.35,
    descMy: "User-space programs များသည် network protocol များကို တိုက်ရိုက် wire ပေါ်မပို့ဘဲ socket API (send/recv/accept) မှတစ်ဆင့်သာ ဆက်သွယ်သည်။",
  },
  {
    id: "socket",
    label: "2. Socket Boundary (SOCK_STREAM · SOCK_DGRAM · AF_UNIX)",
    color: "#6b3fa0",
    y: 0.45,
    descMy: "User space နှင့် kernel ကြား ပေါင်းကူးတံတား။ TCP (SOCK_STREAM), UDP (SOCK_DGRAM), နှင့် local IPC Unix Domain Sockets (lsof -U) ကို ပံ့ပိုးသည်။",
  },
  {
    id: "kernel-net",
    label: "3. Kernel Transport & Netfilter (TCP/UDP · BPF · Firewall)",
    color: "#137333",
    y: -0.45,
    descMy: "Network sockets များသည် kernel TCP/UDP + IP + netfilter stack ကို ဖြတ်သန်းပြီး Unix domain sockets များကမူ ဤအလွှာကို ကျော်၍ ပိုမြန်သည်။",
  },
  {
    id: "nic",
    label: "4. Physical NIC / Loopback (tcpdump Promiscuous Capture)",
    color: "#b06000",
    y: -1.35,
    descMy: "Hardware NIC (သို့ lo) မှတစ်ဆင့် wire/Wi-Fi ပေါ်သို့ frames ပို့လွှတ်ပြီး tcpdump က BPF filter ဖြင့် ဖမ်းယူစစ်ဆေးနိုင်သည်။",
  },
] as const;

export function SocketGateway2D() {
  return (
    <div className="scene-2d-wrap" data-testid="socket-gateway-2d">
      <StepPlayer totalSteps={SOCKET_LAYERS.length} label="Socket gateway 2D">
        {({ currentStep }) => {
          const st = SOCKET_LAYERS[currentStep];
          return (
            <div>
              <div style={{ display: "grid", gap: 6 }}>
                {SOCKET_LAYERS.map((layer, idx) => {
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

export function SocketGateway3D() {
  return (
    <div data-testid="socket-gateway-3d">
      <StepPlayer totalSteps={SOCKET_LAYERS.length} label="Socket gateway 3D">
        {({ currentStep }) => {
          const st = SOCKET_LAYERS[currentStep];
          return (
            <div>
              <div className="scene-3d-canvas">
                <SafeCanvas camera={{ position: [0, 0.1, 7.0], fov: 42 }}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={0.95} />
                  {SOCKET_LAYERS.map((layer, idx) => {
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
