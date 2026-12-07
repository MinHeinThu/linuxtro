import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import { StepPlayer } from "../../engine/StepPlayer";

const DISK_LAYERS = [
  { id: "partition", label: "Partition Table (GPT/MBR)", color: "#b06000", y: -1.35, descMy: "Disk sector range များကို partition များအဖြစ် သတ်မှတ်ပေးသော boundary map။", focus: "Boundary first: filesystem မတည်ခင် partition range လိုအပ်သည်။" },
  { id: "superblock", label: "Superblock (+ backups)", color: "#6b3fa0", y: -0.45, descMy: "Filesystem type, size, UUID, layout state စသည့် overall metadata။", focus: "Superblock ပျက်/မတွေ့ရင် filesystem ကို mount/identify လုပ်ရာတွင် ပြဿနာတက်နိုင်သည်။" },
  { id: "inode", label: "Inode Table & Bitmaps", color: "#0b57d0", y: 0.45, descMy: "File metadata (mode, owner, size, timestamps, pointers) နှင့် allocation bitmaps။", focus: "Filename မဟုတ် — inode က file object metadata ကို ကိုင်သည်။" },
  { id: "data", label: "Data Pool (Files & Dirs)", color: "#137333", y: 1.35, descMy: "Directory entries နှင့် file content blocks သိမ်းဆည်းရာ။", focus: "Directory entry က filename -> inode number mapping ပေးသည်။" },
] as const;

const DISK_STEPS = [
  { title: "1. Whole disk/block device", desc: "Kernel က disk ကို block device အဖြစ် မြင်သည်။ အတွင်းမှာ partition/filesystem structures မဖော်ပြရသေး။", active: -1 },
  { title: "2. Partition table defines ranges", desc: "Partition table က disk ကို range များခွဲပေးသည်။ ဒီအဆင့်က boundary သတ်မှတ်ခြင်းသာ ဖြစ်သည်။", active: 0 },
  { title: "3. Filesystem superblock", desc: "Partition အတွင်း filesystem ဖန်တီးလိုက်လျှင် superblock က filesystem identity/layout metadata ကို ကိုင်သည်။", active: 1 },
  { title: "4. Inode table + bitmaps", desc: "inode table က file metadata ကို သိမ်းပြီး bitmaps က blocks/inodes အသုံးပြုမှုကို tracking လုပ်သည်။", active: 2 },
  { title: "5. Data blocks / directory entries", desc: "Directory entries နှင့် file content blocks တွေက data pool ထဲတွင်ရှိသည်။ Path resolution က inode မှတစ်ဆင့် data ကို ရောက်စေသည်။", active: 3 },
];

export function DiskAnatomy2D() {
  return (
    <div className="scene-2d-wrap" data-testid="disk-anatomy-2d">
      <StepPlayer totalSteps={DISK_STEPS.length} label="Disk anatomy layers">
        {({ currentStep }) => {
          const st = DISK_STEPS[currentStep];
          return (
            <div>
              <div style={{ display: "grid", gap: 6 }}>
                {DISK_LAYERS.map((layer, idx) => (
                  <div key={layer.id} className={`quiz-option${st.active === idx ? " selected-ok" : ""}`}>
                    <strong>{layer.label}</strong> — {layer.descMy}
                  </div>
                ))}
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

export function DiskAnatomy3D() {
  return (
    <div data-testid="disk-anatomy-3d">
      <StepPlayer totalSteps={DISK_STEPS.length} label="Disk anatomy 3D">
        {({ currentStep }) => {
          const st = DISK_STEPS[currentStep];
          return (
            <div>
              <div className="scene-3d-canvas">
                <Canvas camera={{ position: [4.4, 2.2, 5.3], fov: 44 }}>
                  <ambientLight intensity={0.8} />
                  <directionalLight position={[5, 8, 5]} intensity={0.9} />
                  {DISK_LAYERS.map((layer, idx) => {
                    const active = st.active === idx;
                    const visible = st.active >= idx;
                    return (
                      <group key={layer.id} position={[0, layer.y, 0]}>
                        <RoundedBox args={[4.2, 0.56, 2.4]} radius={0.07} smoothness={2}>
                          <meshStandardMaterial color={active ? layer.color : visible ? "#3a3f46" : "#202327"} transparent opacity={visible ? 1 : 0.35} roughness={0.45} />
                        </RoundedBox>
                        <Text position={[0, 0, 1.25]} fontSize={0.21} color={visible ? "#ffffff" : "#888888"} anchorX="center" anchorY="middle">{layer.label}</Text>
                      </group>
                    );
                  })}
                  <OrbitControls enablePan={false} minDistance={4} maxDistance={10} />
                </Canvas>
              </div>
              <div className="trace-panel">
                <strong>{st.title}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{st.desc}</div>
                {st.active >= 0 ? <div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>Focus: </span>{DISK_LAYERS[st.active].focus}</div> : null}
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

export function LvmPool2D() {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="scene-2d-wrap" data-testid="lvm-pool-2d">
      <div className="theater-grid">
        <div className="tree-box">
          <div className="box-title">PVs -&gt; VG Pool -&gt; LV</div>
          <div>PV1: /dev/loop0 (500M) + PV2: /dev/loop1 (500M)</div>
          <div className="node highlight">VG: myvg (PE pool)</div>
          <div className="node attached">{expanded ? "LV: mylv (400M, spans PV1+PV2)" : "LV: mylv (200M, on PV1)"}</div>
        </div>
        <div className="tree-box">
          <div className="box-title">Mapping result</div>
          <div>{expanded ? "2 linear segments (PV1 + PV2)" : "1 linear segment (PV1)"}</div>
          <div className="muted">LV name stays stable; mapping changes underneath.</div>
        </div>
      </div>
      <div style={{ marginTop: 10 }}>
        <button type="button" className="btn btn-ghost" onClick={() => setExpanded(v=>!v)}>{expanded ? "Show before resize" : "Simulate lvextend/lvresize"}</button>
      </div>
    </div>
  );
}

export function LvmPool3D() {
  return (
    <div data-testid="lvm-pool-3d">
      <StepPlayer totalSteps={3} label="LVM pool">
        {({ currentStep }) => {
          const expanded = currentStep >= 2;
          const showLv = currentStep >= 1;
          return (
            <div>
              <div className="scene-3d-canvas">
                <Canvas camera={{ position: [4.5, 2.5, 5.5], fov: 44 }}>
                  <ambientLight intensity={0.8} />
                  <directionalLight position={[5, 8, 5]} intensity={0.9} />
                  <RoundedBox args={[2.1, 0.5, 2.0]} position={[-1.3, -1.1, 0]} radius={0.05}><meshStandardMaterial color="#5b5750" /></RoundedBox>
                  <Text position={[-1.3, -1.1, 1.05]} fontSize={0.2} color="#ffffff">PV1: /dev/loop0</Text>
                  <RoundedBox args={[2.1, 0.5, 2.0]} position={[1.3, -1.1, 0]} radius={0.05}><meshStandardMaterial color={currentStep >= 1 ? "#6a6660" : "#4a4744"} /></RoundedBox>
                  <Text position={[1.3, -1.1, 1.05]} fontSize={0.2} color="#ffffff">PV2: /dev/loop1</Text>

                  <RoundedBox args={[4.8, 0.55, 2.1]} position={[0, 0, 0]} radius={0.06}><meshStandardMaterial color={showLv ? "#0b57d0" : "#334155"} /></RoundedBox>
                  <Text position={[0, 0, 1.1]} fontSize={0.22} color="#ffffff">VG: myvg (PE pool)</Text>

                  {showLv && (
                    <>
                      <RoundedBox args={[expanded ? 4.2 : 2.2, 0.55, 1.8]} position={[expanded ? 0 : -1.0, 1.1, 0]} radius={0.06}><meshStandardMaterial color="#137333" /></RoundedBox>
                      <Text position={[expanded ? 0 : -1.0, 1.1, 0.95]} fontSize={0.2} color="#ffffff">{expanded ? "LV: mylv (400M)" : "LV: mylv (200M)"}</Text>
                    </>
                  )}
                  <OrbitControls enablePan={false} minDistance={4} maxDistance={10} />
                </Canvas>
              </div>
              <div className="trace-panel">
                <strong>{["1. PVs provide physical extents", "2. LV carved from VG pool", "3. LV extended across PVs"][currentStep]}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>
                  {[
                    "PV1/PV2 ကို LVM က physical storage sources အဖြစ် မြင်သည်။",
                    "VG pool ထဲမှ PE များကို ယူပြီး mylv ကို ဖန်တီးသည် (LV name stable).",
                    "lvextend/lvresize လုပ်သော် mapping က PV2 ဆီပါ တိုးသွားနိုင်သည် — filesystem resize ကိုလည်း လိုအပ်နိုင်သည်။",
                  ][currentStep]}
                </div>
                <div style={{ marginTop: 8 }}><code>dmsetup table</code>: {expanded ? "0 409600 linear PV1 + 409600 409600 linear PV2" : "0 409600 linear PV1"}</div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}
