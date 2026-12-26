import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
import { StepPlayer } from "../../engine/StepPlayer";

const NET_LAYERS = [
  {
    id: "app",
    label: "4. Application Layer (HTTP · SSH · DNS · DHCP)",
    color: "#0b57d0",
    y: 1.35,
    descMy: "User-space programs (browsers, ssh, curl, host) များက application protocol payload ကို ဖန်တီး/ဖတ်ရှုသော အပေါ်ဆုံးအလွှာ။",
  },
  {
    id: "transport",
    label: "3. Transport Layer (TCP Ports · UDP Datagrams)",
    color: "#6b3fa0",
    y: 0.45,
    descMy: "Port numbers (1–1023 privileged, ephemeral client ports) ဖြင့် process-to-process delivery နှင့် TCP reliability ကို စီမံသည်။",
  },
  {
    id: "internet",
    label: "2. Internet Layer (IPv4 / IPv6 · Routing · NAT · Firewall)",
    color: "#137333",
    y: -0.45,
    descMy: "IP addresses, CIDR subnets, kernel routing table (`ip route`), default gateway, နှင့် netfilter firewall ကို ကိုင်တွယ်သည်။",
  },
  {
    id: "physical",
    label: "1. Physical / Link Layer (Ethernet · Wi-Fi · MAC · ARP/NDP)",
    color: "#b06000",
    y: -1.35,
    descMy: "48-bit MAC addresses, Ethernet/802.11 frames နှင့် local subnet ARP/NDP ဖြင့် hardware NIC ပေါ်သို့ bits များ ပို့လွှတ်သည်။",
  },
] as const;

export function NetworkStack2D() {
  return (
    <div className="scene-2d-wrap" data-testid="network-stack-2d">
      <StepPlayer totalSteps={NET_LAYERS.length} label="TCP/IP 4-layer stack 2D">
        {({ currentStep }) => {
          const st = NET_LAYERS[currentStep];
          return (
            <div>
              <div style={{ display: "grid", gap: 6 }}>
                {NET_LAYERS.map((layer, idx) => {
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

export function NetworkStack3D() {
  return (
    <div data-testid="network-stack-3d">
      <StepPlayer totalSteps={NET_LAYERS.length} label="TCP/IP 4-layer stack 3D">
        {({ currentStep }) => {
          const st = NET_LAYERS[currentStep];
          return (
            <div>
              <div className="scene-3d-canvas">
                <SafeCanvas camera={{ position: [0, 0.1, 7.0], fov: 42 }}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={0.95} />
                  {NET_LAYERS.map((layer, idx) => {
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
                          fontSize={0.175}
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
