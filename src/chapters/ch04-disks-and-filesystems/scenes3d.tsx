import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { SafeCanvas } from "../../engine/scenes3d/SafeCanvas";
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
                <SafeCanvas camera={{ position: [0, 0.1, 6.6], fov: 42 }}>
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
                  <OrbitControls target={[0, 0, 0]} enablePan={false} minDistance={4} maxDistance={11} />
                </SafeCanvas>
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

const LVM_STEPS = [
  {
    title: "1. pvcreate — Physical Volumes (PV1 & PV2) ကို အရင်ဖန်တီးခြင်း",
    cmd: "sudo pvcreate /dev/loop0 /dev/loop1",
    desc: "အဆင့် (၁) တွင် raw disk/partition များပေါ်သို့ `pvcreate` ဖြင့် LVM header နှင့် Physical Extents (PEs) များ စတင်ဖန်တီးသည်။ VG နှင့် LV မရှိသေးပါ။",
    dm: "(none yet — PVs not grouped into a VG)",
  },
  {
    title: "2. vgcreate — Volume Group (VG) Pool အဖြစ် ပေါင်းစည်းခြင်း",
    cmd: "sudo vgcreate myvg /dev/loop0 /dev/loop1",
    desc: "အဆင့် (၂) တွင် PV1 နှင့် PV2 နှစ်ခုကို `myvg` ဟူသော Volume Group (PE pool) တစ်ခုတည်းအဖြစ် ပေါင်းစည်းလိုက်သည်။",
    dm: "(none yet — VG pool ready for LV carving)",
  },
  {
    title: "3. lvcreate — Logical Volume (LV) & Kernel device-mapper",
    cmd: "sudo lvcreate -L 200M -n mylv myvg",
    desc: "အဆင့် (၃) တွင် `myvg` pool ထဲမှ 200M ခွဲယူ၍ `mylv` ကို ဖန်တီးသည်။ Kernel `device-mapper` က `/dev/mapper/myvg-mylv` block device အဖြစ် map လုပ်ပေးသည်။",
    dm: "0 409600 linear /dev/loop0 2048",
  },
  {
    title: "4. lvextend — PV2 ဆီသို့ ချဲ့ထွင်ခြင်း (Stable Device Name)",
    cmd: "sudo lvextend -r -L +200M myvg/mylv",
    desc: "အဆင့် (၄) တွင် `mylv` ကို 400M အထိ ချဲ့လိုက်သောအခါ device-mapper က PV1 + PV2 နှစ်ခုလုံးပေါ် span လုပ်ပေးပြီး `/dev/mapper/myvg-mylv` နာမည် မပြောင်းလဲပါ။",
    dm: "0 409600 linear /dev/loop0 + 409600 409600 linear /dev/loop1",
  },
] as const;

export function LvmPool2D() {
  return (
    <div className="scene-2d-wrap" data-testid="lvm-pool-2d">
      <StepPlayer totalSteps={LVM_STEPS.length} label="LVM pool 2D">
        {({ currentStep }) => {
          const st = LVM_STEPS[currentStep];
          const showVg = currentStep >= 1;
          const showLv = currentStep >= 2;
          const expanded = currentStep >= 3;
          return (
            <div>
              <div style={{ display: "grid", gap: 6 }}>
                <div className={`quiz-option${currentStep === 3 ? " selected-ok" : ""}`} style={{ opacity: showLv ? 1 : 0.35 }}>
                  <strong>4. Kernel device-mapper:</strong> {showLv ? "/dev/mapper/myvg-mylv (stable block device)" : "(not mapped yet)"}
                </div>
                <div className={`quiz-option${currentStep === 2 ? " selected-ok" : ""}`} style={{ opacity: showLv ? 1 : 0.35 }}>
                  <strong>3. Logical Volume (LV):</strong> {expanded ? "mylv (400M — spans PV1 + PV2)" : showLv ? "mylv (200M — on PV1)" : "(run lvcreate)"}
                </div>
                <div className={`quiz-option${currentStep === 1 ? " selected-ok" : ""}`} style={{ opacity: showVg ? 1 : 0.35 }}>
                  <strong>2. Volume Group (VG):</strong> {showVg ? "myvg (combined PE pool)" : "(run vgcreate)"}
                </div>
                <div className={`quiz-option${currentStep === 0 ? " selected-ok" : ""}`}>
                  <strong>1. Physical Volumes (PVs):</strong> PV1: /dev/loop0 (500M) + PV2: /dev/loop1 (500M)
                </div>
              </div>
              <div className="trace-panel" style={{ marginTop: 10 }}>
                <strong>{st.title}</strong>
                <div style={{ fontFamily: "var(--mono)", fontSize: "0.8rem", color: "var(--accent)", marginTop: 4 }}>$ {st.cmd}</div>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{st.desc}</div>
                <div style={{ marginTop: 6, fontSize: "0.82rem" }}><code>dmsetup table</code>: {st.dm}</div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

export function LvmPool3D() {
  return (
    <div data-testid="lvm-pool-3d">
      <StepPlayer totalSteps={LVM_STEPS.length} label="LVM pool">
        {({ currentStep }) => {
          const st = LVM_STEPS[currentStep];
          const showVg = currentStep >= 1;
          const showLv = currentStep >= 2;
          const expanded = currentStep >= 3;
          return (
            <div>
              <div className="scene-3d-canvas">
                <SafeCanvas camera={{ position: [0, 0.1, 7.2], fov: 42 }}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={0.95} />

                  {/* Layer 1: Physical Volumes (always first — pvcreate) */}
                  <RoundedBox args={[2.1, 0.5, 2.0]} position={[-1.3, -1.5, 0]} radius={0.05}>
                    <meshStandardMaterial color={currentStep === 0 ? "#b06000" : "#5b5750"} />
                  </RoundedBox>
                  <Text position={[-1.3, -1.5, 1.05]} fontSize={0.19} color="#ffffff">PV1: /dev/loop0</Text>

                  <RoundedBox args={[2.1, 0.5, 2.0]} position={[1.3, -1.5, 0]} radius={0.05}>
                    <meshStandardMaterial color={currentStep === 0 || expanded ? "#b06000" : "#4a4744"} />
                  </RoundedBox>
                  <Text position={[1.3, -1.5, 1.05]} fontSize={0.19} color="#ffffff">PV2: /dev/loop1</Text>

                  {/* Layer 2: Volume Group Pool (appears at step 2 — vgcreate) */}
                  {showVg && (
                    <>
                      <RoundedBox args={[4.8, 0.52, 2.1]} position={[0, -0.5, 0]} radius={0.06}>
                        <meshStandardMaterial color={currentStep === 1 ? "#0b57d0" : "#334155"} />
                      </RoundedBox>
                      <Text position={[0, -0.5, 1.1]} fontSize={0.21} color="#ffffff">VG: myvg (PE Pool)</Text>
                    </>
                  )}

                  {/* Layer 3: Logical Volume (appears at step 3 — lvcreate) */}
                  {showLv && (
                    <>
                      <RoundedBox args={[expanded ? 4.4 : 2.3, 0.52, 1.85]} position={[expanded ? 0 : -1.05, 0.5, 0]} radius={0.06}>
                        <meshStandardMaterial color="#137333" />
                      </RoundedBox>
                      <Text position={[expanded ? 0 : -1.05, 0.5, 0.98]} fontSize={0.19} color="#ffffff">
                        {expanded ? "LV: mylv (400M · PV1+PV2)" : "LV: mylv (200M · PV1)"}
                      </Text>

                      {/* Layer 4: Kernel device-mapper interface */}
                      <RoundedBox args={[4.2, 0.42, 1.6]} position={[0, 1.45, 0]} radius={0.06}>
                        <meshStandardMaterial color="#6b3fa0" />
                      </RoundedBox>
                      <Text position={[0, 1.45, 0.86]} fontSize={0.18} color="#ffffff">/dev/mapper/myvg-mylv (dm)</Text>
                    </>
                  )}

                  <OrbitControls target={[0, 0, 0]} enablePan={false} minDistance={4.5} maxDistance={11} />
                </SafeCanvas>
              </div>
              <div className="trace-panel">
                <strong>{st.title}</strong>
                <div style={{ fontFamily: "var(--mono)", fontSize: "0.82rem", color: "var(--accent)", marginTop: 4 }}>$ {st.cmd}</div>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{st.desc}</div>
                <div style={{ marginTop: 8, fontSize: "0.84rem" }}><code>dmsetup table</code>: {st.dm}</div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}
