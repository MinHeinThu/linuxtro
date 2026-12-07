import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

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
    bodyMy: "systemd-udevd daemon သည် /lib/udev/rules.d နှင့် /etc/udev/rules.d rules များကို ဖတ်၍ vendor/model/serial နှင့် ကိုက်ညီမှု စစ်သည်။",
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
              <rect x="24" y="34" width="175" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="28" width="175" height="122" rx="10" fill={kActive ? "var(--accent-soft)" : "var(--bg)"} stroke={kActive ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="32" y="54" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Kernel + /sys</text>
              <text x="32" y="82" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">driver detects hw</text>
              <text x="32" y="106" fill={kActive ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {stepIdx === 0 ? "probing..." : "uevent → netlink"}
              </text>

              <line x1="193" y1="89" x2="240" y2="89" stroke={kActive ? "var(--accent)" : "var(--line)"} strokeWidth="2.2" strokeDasharray="5 4" />

              <rect x="246" y="34" width="175" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="240" y="28" width="175" height="122" rx="10" fill={uActive ? "var(--accent-soft)" : "var(--bg)"} stroke={uActive ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="254" y="54" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">udevd (User)</text>
              <text x="254" y="82" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">/etc/udev/rules.d</text>
              <text x="254" y="106" fill={uActive ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {uActive ? "matching rules..." : "listening"}
              </text>

              <line x1="415" y1="89" x2="462" y2="89" stroke={dReady ? "var(--ok)" : "var(--line)"} strokeWidth="2.2" strokeDasharray="5 4" />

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

const MAJOR_MINOR_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 /dev Node",
    tag: "NODE",
    heading: "1. Device Node in `/dev` (`ls -l /dev/sda`)",
    bodyMy:
      "`ls -l /dev/sda` တွင် file type (`b` block သို့မဟုတ် `c` char) နှင့် size နေရာ၌ **major, minor numbers** (`8, 0`) ကို မြင်ရသည်။ Device node သည် data ကိုယ်တိုင်မဟုတ်ဘဲ kernel interface ဖြစ်သည်။",
    kpis: [
      { label: "Type", value: "b (block)", tone: "accent" },
      { label: "Major:Minor", value: "8:0", tone: "accent" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "brw-rw---- 1 root disk 8, 0 /dev/sda" }],
  },
  {
    shortLabel: "2 Major -> Driver",
    tag: "DRIVER",
    heading: "2. Major Number Selects Kernel Driver",
    bodyMy:
      "Kernel သည် filename ကို မကြည့်ဘဲ **major number (`8`)** ဖြင့် သက်ဆိုင်ရာ driver class (`sd` SCSI/SATA block driver) ကို ရွေးချယ်သည်။",
    kpis: [
      { label: "Major", value: "8", tone: "accent" },
      { label: "Driver", value: "sd block", tone: "accent" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Major 8 -> kernel SCSI disk driver table" }],
  },
  {
    shortLabel: "3 Minor -> Unit",
    tag: "INSTANCE",
    heading: "3. Minor Number Selects Specific Disk/Partition",
    bodyMy:
      "တူညီသော driver အောက်တွင် **minor number** (`0`, `1`, `2`) က disk တစ်ခုလုံး (`sda`) လား၊ partition 1 (`sda1`) လား၊ partition 2 (`sda2`) လား တိတိကျကျ ခွဲခြားပေးသည်။",
    kpis: [
      { label: "8:0", value: "sda (whole)" },
      { label: "8:1 / 8:2", value: "sda1 / sda2", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Minor selects exact device instance" }],
  },
  {
    shortLabel: "4 VFS Route",
    tag: "DISPATCH",
    tagTone: "ok",
    heading: "4. Kernel Routes `read()`/`write()` to Hardware",
    bodyMy:
      "User process က `/dev/sda1` ကို `open()`/`read()` လုပ်လိုက်လျှင် VFS သည် inode ထဲရှိ `b 8:1` ကို ကြည့်၍ `sd` driver မှတစ်ဆင့် physical partition 1 သို့ ပို့ပေးသည်။",
    kpis: [
      { label: "Syscall", value: "read(/dev/sda1)", tone: "ok" },
      { label: "Target", value: "sd driver (8:1)", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Filename is for humans; major:minor drives routing" }],
  },
];

export function MajorMinorMap() {
  return (
    <div data-testid="scene-major-minor">
      <DiagramStage
        title="Major & Minor Number Routing"
        sectionRef="3.1"
        steps={MAJOR_MINOR_STEPS}
        legend={["● Blue: major/minor lookup", "● Green: dispatched to exact hardware unit"]}
        renderDiagram={(stepIdx) => {
          const drvOn = stepIdx >= 1;
          const unitOn = stepIdx >= 2;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="Device major and minor number routing diagram">
              <rect x="24" y="38" width="176" height="114" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="32" width="176" height="114" rx="10" fill="var(--bg)" stroke="var(--accent)" strokeWidth="1.6" />
              <text x="34" y="58" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">/dev/sda1</text>
              <text x="34" y="84" fill="var(--accent)" fontFamily="var(--mono)" fontSize="12">type: b (block)</text>
              <text x="34" y="108" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11.5">major 8 · minor 1</text>

              <line x1="194" y1="89" x2="244" y2="89" stroke={drvOn ? "var(--accent)" : "var(--line)"} strokeWidth="2.2" />
              <polygon points="237,84 237,94 244,89" fill={drvOn ? "var(--accent)" : "var(--line)"} />

              <rect x="250" y="38" width="176" height="114" rx="10" fill="var(--bg-3)" />
              <rect x="244" y="32" width="176" height="114" rx="10" fill={drvOn ? "var(--accent-soft)" : "var(--bg)"} stroke={drvOn ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="260" y="58" fill="var(--accent)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Kernel Driver</text>
              <text x="260" y="84" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11.5">major 8 → sd</text>
              <text x="260" y="108" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">SCSI/SATA block class</text>

              <line x1="420" y1="89" x2="470" y2="89" stroke={unitOn ? "var(--ok)" : "var(--line)"} strokeWidth="2.2" />
              <polygon points="463,84 463,94 470,89" fill={unitOn ? "var(--ok)" : "var(--line)"} />

              <rect x="476" y="38" width="166" height="114" rx="10" fill="var(--bg-3)" />
              <rect x="470" y="32" width="166" height="114" rx="10" fill={unitOn ? "var(--ok-soft)" : "var(--bg)"} stroke={unitOn ? "var(--ok)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="486" y="58" fill={unitOn ? "var(--ok)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="12" fontWeight="600">Minor Instances</text>
              <text x="486" y="82" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">0 → whole disk</text>
              <text x="486" y="102" fill={unitOn ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11" fontWeight="600">1 → partition 1</text>
              <text x="486" y="122" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">2 → partition 2</text>
            </svg>
          );
        }}
      />
    </div>
  );
}

const SYSFS_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 /dev Name",
    tag: "ACCESS",
    heading: "1. Start from `/dev/sda`",
    bodyMy:
      "`/dev/sda` သည် user programs များအတွက် access point ဖြစ်သော်လည်း boot order ပြောင်းလျှင် `sda` နှင့် `sdb` လဲသွားနိုင်ပြီး hardware vendor/serial အချက်အလက် မပါဝင်ပါ။",
    kpis: [
      { label: "Path", value: "/dev/sda" },
      { label: "Stable?", value: "No (boot order)", tone: "danger" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "/dev tells you HOW to access, not WHAT it is" }],
  },
  {
    shortLabel: "2 /sys/block",
    tag: "SYSFS",
    heading: "2. Inspect Kernel Object in `/sys/block/sda`",
    bodyMy:
      "Kernel သည် memory-based virtual filesystem ဖြစ်သော `/sys` (sysfs) တွင် device ၏ bus path, PCI/USB topology နှင့် attributes အားလုံးကို ဖိုင်များအဖြစ် ဖော်ပြပေးသည်။",
    kpis: [
      { label: "Sysfs", value: "/sys/block/sda", tone: "accent" },
      { label: "Backed by", value: "RAM (virtual)" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Symlink points to /sys/devices/pci.../block/sda" }],
  },
  {
    shortLabel: "3 Attributes",
    tag: "METADATA",
    heading: "3. Read Attributes (`dev`, `size`, `model`)",
    bodyMy:
      "`/sys/block/sda/dev` တွင် `8:0` (major:minor) ပါဝင်ပြီး `size`, `device/model`, `queue/rotational` တို့ကို `lsblk` နှင့် `udevadm` က ဖတ်ယူအသုံးပြုကြသည်။",
    kpis: [
      { label: "dev", value: "8:0", tone: "accent" },
      { label: "Tools", value: "lsblk / udevadm" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Kernel exposes hardware metadata cleanly" }],
  },
  {
    shortLabel: "4 by-id Link",
    tag: "STABLE",
    tagTone: "ok",
    heading: "4. udev Creates Stable `/dev/disk/by-id/...`",
    bodyMy:
      "`udevd` သည် sysfs attributes များကို ဖတ်၍ ဘယ် port ပြောင်းတပ်တပ် မပြောင်းလဲသော `/dev/disk/by-id/...` နှင့် `/dev/disk/by-uuid/...` symlinks များကို ဖန်တီးပေးသည်။",
    kpis: [
      { label: "Symlink", value: "/dev/disk/by-id/...", tone: "ok" },
      { label: "Stable?", value: "Yes (hardware ID)", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Use UUID or by-id in /etc/fstab and scripts" }],
  },
];

export function SysfsPathDecode() {
  return (
    <div data-testid="scene-sysfs-path-decode">
      <DiagramStage
        title="Decoding `/dev` ↔ `/sys` (sysfs) Metadata"
        sectionRef="3.2"
        steps={SYSFS_STEPS}
        legend={["● Blue: sysfs kernel metadata", "● Green: stable by-id symlink"]}
        renderDiagram={(stepIdx) => {
          const sysOn = stepIdx >= 1;
          const attrOn = stepIdx >= 2;
          const idOn = stepIdx === 3;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="sysfs path to stable by-id symlink diagram">
              <rect x="24" y="42" width="168" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="36" width="168" height="106" rx="10" fill="var(--bg)" stroke="var(--fg)" strokeWidth="1.5" />
              <text x="34" y="64" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">/dev/sda</text>
              <text x="34" y="90" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">access node</text>
              <text x="34" y="114" fill="var(--danger)" fontFamily="var(--mono)" fontSize="10.5">order can change</text>

              <line x1="186" y1="89" x2="236" y2="89" stroke={sysOn ? "var(--accent)" : "var(--line)"} strokeWidth="2" />

              <rect x="242" y="28" width="194" height="134" rx="10" fill="var(--bg-3)" />
              <rect x="236" y="22" width="194" height="134" rx="10" fill={sysOn ? "var(--accent-soft)" : "var(--bg)"} stroke={sysOn ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="252" y="48" fill="var(--accent)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">/sys/block/sda/</text>
              <text x="252" y="74" fill={attrOn ? "var(--fg)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10.5">dev = 8:0</text>
              <text x="252" y="96" fill={attrOn ? "var(--fg)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10.5">device/model = SSD</text>
              <text x="252" y="118" fill={attrOn ? "var(--fg)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10.5">size = 20971520</text>
              <text x="252" y="140" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="9.5">virtual RAM view</text>

              <line x1="430" y1="89" x2="478" y2="89" stroke={idOn ? "var(--ok)" : "var(--line)"} strokeWidth="2" />

              <rect x="484" y="42" width="158" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="478" y="36" width="158" height="106" rx="10" fill={idOn ? "var(--ok-soft)" : "var(--bg)"} stroke={idOn ? "var(--ok)" : "var(--line)"} strokeWidth="1.6" />
              <text x="492" y="64" fill={idOn ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">Stable Symlink</text>
              <text x="492" y="90" fill="var(--fg)" fontFamily="var(--mono)" fontSize="10">/dev/disk/by-id/</text>
              <text x="492" y="112" fill={idOn ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10">
                {idOn ? "ata-SSD_SN123 → sda" : "pending udev"}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

const UDEV_RULE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Event In",
    tag: "UEVENT",
    heading: "1. Incoming Uevent Attributes Loaded",
    bodyMy:
      "`udevd` သည် kernel မှ ပို့လိုက်သော uevent (`ACTION=add`, `SUBSYSTEM=block`, `KERNEL=sda`) attributes များကို ဖတ်ယူသည်။",
    kpis: [
      { label: "ACTION", value: "add", tone: "accent" },
      { label: "SUBSYSTEM", value: "block" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Rule evaluation begins in lexical file order" }],
  },
  {
    shortLabel: "2 Match (==)",
    tag: "FILTER",
    heading: "2. Match Conditions Evaluated (`==`, `!=`)",
    bodyMy:
      "`KERNEL==\"sd*[!0-9]\"` နှင့် `SUBSYSTEMS==\"scsi\"` ကဲ့သို့ match conditions အားလုံး ကိုက်ညီမှသာ ဤ rule ၏ action ကို ဆက်လုပ်သည်။",
    kpis: [
      { label: "Operators", value: "== / !=", tone: "accent" },
      { label: "Match", value: "TRUE", tone: "ok" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "All match keys satisfied -> run assignments" }],
  },
  {
    shortLabel: "3 Assign (+=)",
    tag: "ACTION",
    tagTone: "ok",
    heading: "3. Assignments Create Symlink & Permissions (`=`, `+=`, `:=`)",
    bodyMy:
      "`SYMLINK+=\"disk/by-id/...\"` နှင့် `GROUP=\"disk\"`, `MODE=\"0660\"` assignments များက `/dev` node permissions နှင့် persistent symlinks များကို တည်ဆောက်ပေးသည်။",
    kpis: [
      { label: "Operators", value: "= / += / :=", tone: "ok" },
      { label: "Result", value: "by-id + 0660", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "SYMLINK+='disk/by-id/...' applied cleanly" }],
    callout: {
      tone: "good-to-know",
      label: "Local Overrides",
      textMy: "System default rules များသည် `/lib/udev/rules.d/` တွင် ရှိပြီး admin ကိုယ်တိုင် ပြင်လိုလျှင် `/etc/udev/rules.d/` တွင် ရေးရသည်။",
    },
  },
];

export function UdevRuleSimulator() {
  return (
    <div data-testid="scene-udev-rule-sim">
      <DiagramStage
        title="udev Rule Evaluation (Match → Assignment)"
        sectionRef="3.5.2"
        steps={UDEV_RULE_STEPS}
        legend={["● Blue: match evaluation (==)", "● Green: assignment applied (=, +=)"]}
        renderDiagram={(stepIdx) => {
          const matched = stepIdx >= 1;
          const applied = stepIdx === 2;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="udev rule match and assignment diagram">
              <rect x="24" y="34" width="276" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="28" width="276" height="122" rx="10" fill={matched ? "var(--accent-soft)" : "var(--bg)"} stroke={matched ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="34" y="54" fill="var(--accent)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">MATCH CONDITIONS (== / !=)</text>
              <text x="34" y="84" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11">ACTION=="add"</text>
              <text x="34" y="106" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11">SUBSYSTEM=="block"</text>
              <text x="34" y="128" fill={matched ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {matched ? "✓ All keys matched" : "evaluating..."}
              </text>

              <line x1="294" y1="89" x2="356" y2="89" stroke={applied ? "var(--ok)" : "var(--line)"} strokeWidth="2.2" />
              <polygon points="349,84 349,94 356,89" fill={applied ? "var(--ok)" : "var(--line)"} />

              <rect x="362" y="34" width="280" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="356" y="28" width="280" height="122" rx="10" fill={applied ? "var(--ok-soft)" : "var(--bg)"} stroke={applied ? "var(--ok)" : "var(--line)"} strokeWidth="1.6" />
              <text x="372" y="54" fill={applied ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">ASSIGNMENTS (= / += / :=)</text>
              <text x="372" y="84" fill={applied ? "var(--fg)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">GROUP="disk", MODE="0660"</text>
              <text x="372" y="106" fill={applied ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">SYMLINK+="disk/by-id/..."</text>
              <text x="372" y="128" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">
                {applied ? "node & symlink ready" : "waiting for match"}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}
