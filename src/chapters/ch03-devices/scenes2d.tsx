import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";
import { StepPlayer } from "../../engine/StepPlayer";

const UEVENT_FLOW_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Plug-in",
    tag: "HARDWARE",
    heading: "1. Device Appears or Changes",
    bodyMy: "USB drive တပ်လိုက်ခြင်း သို့မဟုတ် loop device attach လုပ်လိုက်ခြင်းကို kernel driver က ချက်ချင်း သိရှိသည်။",
    kpis: [
      { label: "Layer", value: "driver", tone: "accent" },
      { label: "/dev", value: "pending" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Driver detects new block device" }],
  },
  {
    shortLabel: "2 uevent",
    tag: "NETLINK",
    heading: "2. Kernel Emits uevent + sysfs",
    bodyMy: "Kernel က /sys/devices အောက်တွင် attribute များ ဖန်တီးပြီး netlink socket မှတစ်ဆင့် uevent ပို့သည်။",
    kpis: [
      { label: "Layer", value: "kernel", tone: "accent" },
      { label: "Channel", value: "netlink uevent", tone: "accent" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "/sys/block/sdX attributes exposed" },
      { kind: "mod", symbol: "~", text: "verifyWith: udevadm monitor --kernel" },
    ],
  },
  {
    shortLabel: "3 udevd",
    tag: "RULES",
    heading: "3. udevd Evaluates Rules",
    bodyMy: "udevd daemon သည် /lib/udev/rules.d နှင့် /etc/udev/rules.d rules များကို ဖတ်၍ vendor/model/serial နှင့် ကိုက်ညီမှု စစ်သည်။",
    kpis: [
      { label: "Layer", value: "user (udevd)", tone: "accent" },
      { label: "Action", value: "SYMLINK+=" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Rule matched -> permissions + stable ID" }],
  },
  {
    shortLabel: "4 /dev Ready",
    tag: "ACTIVE",
    tagTone: "ok",
    heading: "4. /dev Node & Stable Symlinks Created",
    bodyMy: "udevd က /dev/sdX node permissions နှင့် မပြောင်းလဲသော /dev/disk/by-id/... symlink များကို ဖန်တီးပေးသည်။",
    kpis: [
      { label: "Layer", value: "user", tone: "ok" },
      { label: "/dev", value: "ready", tone: "ok" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "/dev/disk/by-id/... -> ../../sdX" },
      { kind: "add", symbol: "+", text: "verifyWith: ls -l /dev/disk/by-id" },
    ],
  },
];

export function UeventFlow() {
  return (
    <div data-testid="scene-uevent-flow">
      <DiagramStage
        title="Uevent Flow — Hardware to /dev Symlinks"
        sectionRef="3.5"
        steps={UEVENT_FLOW_STEPS}
        legend={["● Blue: active event path", "● Green: /dev & by-id ready"]}
        renderDiagram={(stepIdx) => {
          const kActive = stepIdx >= 1;
          const uActive = stepIdx >= 2;
          const dReady = stepIdx === 3;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="Uevent flow architectural block diagram">
              {/* Kernel / sysfs block */}
              <rect x="24" y="34" width="175" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="28" width="175" height="122" rx="10" fill={kActive ? "var(--accent-soft)" : "var(--bg)"} stroke={kActive ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="32" y="54" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Kernel + /sys</text>
              <text x="32" y="82" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">driver detects hw</text>
              <text x="32" y="106" fill={kActive ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {stepIdx === 0 ? "probing..." : "uevent -> netlink"}
              </text>

              <line x1="193" y1="89" x2="240" y2="89" stroke={kActive ? "var(--accent)" : "var(--line)"} strokeWidth="2.2" strokeDasharray="5 4" />

              {/* udevd prism block */}
              <rect x="246" y="34" width="175" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="240" y="28" width="175" height="122" rx="10" fill={uActive ? "var(--accent-soft)" : "var(--bg)"} stroke={uActive ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="254" y="54" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">udevd (User)</text>
              <text x="254" y="82" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">/etc/udev/rules.d</text>
              <text x="254" y="106" fill={uActive ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {uActive ? "matching rules..." : "listening"}
              </text>

              <line x1="415" y1="89" x2="462" y2="89" stroke={dReady ? "var(--ok)" : "var(--line)"} strokeWidth="2.2" strokeDasharray="5 4" />

              {/* /dev output block */}
              <rect x="468" y="34" width="175" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="462" y="28" width="175" height="122" rx="10" fill={dReady ? "var(--ok-soft)" : "var(--bg)"} stroke={dReady ? "var(--ok)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="476" y="54" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">/dev &amp; by-id</text>
              <text x="476" y="82" fill={dReady ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {dReady ? "/dev/sdX ready" : "waiting..."}
              </text>
              <text x="476" y="106" fill={dReady ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10.5">
                {dReady ? "/dev/disk/by-id/..." : ""}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

export function UdevRuleSimulator() {
  const steps = [
    { title: "1. Event arrives", match: "SUBSYSTEM==\"block\", ACTION==\"add\"", action: "(no action yet)", out: "device detected", desc: "udev က incoming event ရဲ့ attributes ကို စစ်ရန် စတင်သည်။", result: "Rule evaluation starts." },
    { title: "2. Condition matches", match: "SUBSYSTEM==\"block\" ✓  ENV{ID_TYPE}==\"disk\" ✓", action: "candidate rule selected", out: "still temporary", desc: "`==`/`!=` conditions များ ကိုက်ညီမှ rule ကို ဆက်လုပ်သည်။ မကိုက်လျှင် ကျော်သွားမည်။", result: "Matching rule found." },
    { title: "3. Assignment runs", match: "matched", action: "SYMLINK+=\"disk/by-id/mydisk\"", out: "symlink queued", desc: "`=`, `+=`, `:=` assignments များက name/symlink/property ကို သတ်မှတ်သည်။", result: "Action applied to device state." },
    { title: "4. Final device view", match: "done", action: "permissions/symlink applied", out: "/dev/sda + /dev/disk/by-id/...", desc: "Result အနေနဲ့ user-space က ပိုတည်ငြိမ်သော path ဖြင့် device ကို သုံးနိုင်သည်။", result: "Stable symlink available." },
  ];
  return (
    <div className="card" data-testid="scene-udev-rule-sim">
      <h3 style={{ marginTop: 0 }}>Udev Rule Simulator (§3.5.2)</h3>
      <p className="scene-desc">udev rule တစ်ကြောင်းက event attributes ကို match လုပ်ပြီး symlink/action ထုတ်ပုံ</p>
      <StepPlayer totalSteps={steps.length} label="Udev rule simulator">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div>
              <div className="theater-grid">
                <div className="tree-box"><div className="box-title">Match (condition)</div><div className="muted" style={{ fontFamily: "var(--mono)", fontSize: 12 }}>{s.match}</div></div>
                <div className="tree-box"><div className="box-title">Action (assignment)</div><div className="muted" style={{ fontFamily: "var(--mono)", fontSize: 12 }}>{s.action}</div><div style={{ marginTop: 10 }}><span className="pill pill-accent">{s.out}</span></div></div>
              </div>
              <div className="trace-panel"><strong>{s.title}</strong><div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div><div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>What changed: </span>{s.result}</div></div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

export function MajorMinorMap() {
  const steps = [
    { title: "1. Device file in /dev", desc: "`ls -l /dev/sda` သို့မဟုတ် `/dev/null` တွင် file type နှင့် major, minor numbers ကို မြင်ရသည်။", left: "/dev/sda (b)", right: "major 8, minor 0", note: "Device node is an interface, not the data itself." },
    { title: "2. Major selects driver", desc: "major number က ဘယ် kernel driver/subsystem က device ကို ကိုင်တွယ်မလဲ သတ်မှတ်ရာတွင် အသုံးဝင်သည်။", left: "major 8", right: "sd block driver family", note: "Same major can map to same driver class." },
    { title: "3. Minor selects instance/partition", desc: "minor number က driver အတွင်းရှိ တိကျသော device instance (ဥပမာ sda1, sda2) ကို ခွဲခြားပေးသည်။", left: "minor 0 / 1 / 2", right: "sda / sda1 / sda2", note: "Same driver, different target device/partition." },
    { title: "4. Kernel routes operation", desc: "User process က read/write/open လုပ်လျှင် VFS က device file ကိုမြင်ပြီး major/minor အရ driver သို့ route လုပ်သည်။", left: "read(/dev/sda1)", right: "driver -> device", note: "Filename is convenient; major/minor+driver do the work." },
  ];
  return (
    <div className="card" data-testid="scene-major-minor">
      <h3 style={{ marginTop: 0 }}>Major/Minor Mapping (§3.1, §3.4.11)</h3>
      <p className="scene-desc">Device file name ကနေ kernel driver/instance သို့ ဘယ်လို ချိတ်သွားလဲ</p>
      <StepPlayer totalSteps={steps.length} label="Major minor map">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div>
              <div className="inode-walk-grid">
                <div className="iw-col"><div className="box-title">Device node</div><div className="mt-node active">{s.left}</div></div>
                <div className="iw-col"><div className="box-title">Kernel mapping</div><div className="mt-node active">{s.right}</div></div>
              </div>
              <div className="trace-panel"><strong>{s.title}</strong><div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div><div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>Why it matters: </span>{s.note}</div></div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

export function SysfsPathDecode() {
  const steps = [
    { title: "1. Start from /dev name", part: "/dev/sda", meaning: "User-facing device node name (convenient but sometimes not stable).", desc: "လူသုံးရလွယ်တဲ့ နာမည်ဖြစ်ပေမယ့် device ကို အတိအကျ ခွဲခြားဖို့ အခြား metadata လိုနိုင်သည်။" },
    { title: "2. Find sysfs block entry", part: "/sys/block/sda", meaning: "Kernel's block device object representation.", desc: "sysfs က device ကို kernel object အဖြစ် ဖော်ပြပေးသည်။" },
    { title: "3. Read attributes", part: "/sys/block/sda/dev = 8:0", meaning: "Major/minor and other attributes exposed by kernel.", desc: "attributes များက userspace tools (udevadm, lsblk) အတွက် အချက်အလက်ပေးသည်။" },
    { title: "4. Follow device path/symlinks", part: "/dev/disk/by-id/...", meaning: "Stable identifier symlink created by udev.", desc: "udev က sysfs attributes ကို အသုံးပြုပြီး ပိုတည်ငြိမ်သော by-id/by-uuid symlink များ ဖန်တီးပေးနိုင်သည်။" },
  ];
  return (
    <div className="card" data-testid="scene-sysfs-path-decode">
      <h3 style={{ marginTop: 0 }}>Sysfs Path Decode (§3.2, §3.5.3)</h3>
      <p className="scene-desc">`/dev` name မှ sysfs attributes သို့လိုက်ပြီး stable identity ကို နားလည်ခြင်း</p>
      <StepPlayer totalSteps={steps.length} label="Sysfs path decode">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div>
              <div className="trace-panel">
                <div style={{ fontFamily: "var(--mono)", fontSize: 13, color: "var(--accent)" }}>{s.part}</div>
                <div style={{ marginTop: 8 }}><strong>{s.title}</strong></div>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div>
                <div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>Meaning: </span>{s.meaning}</div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}
