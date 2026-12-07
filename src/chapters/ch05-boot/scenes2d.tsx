import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

/* ---------- 1. KernelInitSteps (§5.2) ---------- */
const KERNEL_INIT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 CPU & RAM",
    tag: "HARDWARE",
    heading: "1–2. CPU & Main Memory Inspection",
    bodyMy:
      "Kernel သည် RAM ထဲ ရောက်လာပြီးသည်နှင့် CPU features/cores နှင့် physical RAM layout ကို စတင်စစ်ဆေးပြီး memory allocator ကို အသင့်ပြင်သည်။",
    kpis: [
      { label: "Stage", value: "1–2 / 7", tone: "accent" },
      { label: "PID 1", value: "not started" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "CPU microcode & supported features probed" },
      { kind: "add", symbol: "+", text: "Physical memory map initialized" },
    ],
  },
  {
    shortLabel: "2 Bus & Devs",
    tag: "DRIVERS",
    heading: "3–4. Device Bus & Device Discovery",
    bodyMy:
      "PCI, USB, SATA/SCSI buses များကို စကင်န်ဖတ်ပြီး ချိတ်ဆက်ထားသော disks နှင့် devices များကို driver dependency အစဉ်လိုက် ရှာဖွေသည်။ (လိုအပ်သော module များအတွက် initrd ကို သုံးနိုင်သည်။)",
    kpis: [
      { label: "Stage", value: "3–4 / 7", tone: "accent" },
      { label: "Disks", value: "sda / nvme0n1", tone: "accent" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "Bus drivers -> SCSI/NVMe block devices" },
      { kind: "mod", symbol: "~", text: "initrd supplies disk modules if needed" },
    ],
  },
  {
    shortLabel: "3 Subsystems",
    tag: "KERNEL",
    heading: "5. Auxiliary Subsystems & Memory Cleanup",
    bodyMy:
      "Networking stack စသော auxiliary kernel subsystems များကို စတင်ပြီး unused init memory ကို ရှင်းထုတ်ကာ kernel read-only data ကို write-protect လုပ်သည်။",
    kpis: [
      { label: "Stage", value: "5 / 7", tone: "accent" },
      { label: "Security", value: "RO protected", tone: "ok" },
    ],
    diffs: [
      { kind: "mod", symbol: "~", text: "Freeing unused kernel memory..." },
      { kind: "add", symbol: "+", text: "Write protecting kernel read-only data" },
    ],
  },
  {
    shortLabel: "4 Mount Root",
    tag: "ROOT FS",
    heading: "6. Mount Root Filesystem (`ro`)",
    bodyMy:
      "Kernel parameters မှ `root=UUID=...` နှင့် `ro` အတိုင်း root filesystem `/` ကို read-only အဖြစ် စတင် mount လုပ်သည်။ (fsck ဘေးကင်းစွာ စစ်နိုင်ရန် `ro` ဖြင့် အရင် mount ခြင်းဖြစ်သည်။)",
    kpis: [
      { label: "Stage", value: "6 / 7", tone: "accent" },
      { label: "Mount", value: "/ (ro)", tone: "accent" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "EXT4/XFS mounted root filesystem (ro)" }],
  },
  {
    shortLabel: "5 Start init",
    tag: "USER SPACE",
    tagTone: "ok",
    heading: "7. Start PID 1 (`init` / `systemd`)",
    bodyMy:
      "Kernel သည် ပထမဆုံး user-space process ဖြစ်သော `init` (`systemd[1]`, PID 1) ကို စတင်လိုက်သည်။ ဤအမှတ်သည် user space စတင်သည့် အမှတ်ဖြစ်သည်။",
    kpis: [
      { label: "Stage", value: "7 / 7", tone: "ok" },
      { label: "PID 1", value: "systemd[1]", tone: "ok" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "Run /sbin/init -> systemd[1] started" },
      { kind: "mod", symbol: "~", text: "User space takes over remaining services" },
    ],
  },
];

export function KernelInitSteps() {
  return (
    <div data-testid="scene-kernel-init">
      <DiagramStage
        title="Linux Kernel Initialization (7-Step Sequence)"
        sectionRef="5.2"
        steps={KERNEL_INIT_STEPS}
        legend={["● Blue: active kernel boot phase", "● Green: completed / user space started"]}
        renderDiagram={(stepIdx) => {
          const nodes = [
            { top: "1–2", title: "CPU & RAM" },
            { top: "3–4", title: "Bus & Devs" },
            { top: "5", title: "Subsystems" },
            { top: "6", title: "Mount / (ro)" },
            { top: "7", title: "PID 1 init" },
          ];
          return (
            <svg viewBox="0 0 660 175" role="img" aria-label="Linux kernel 7-step initialization sequence">
              {nodes.map((n, i) => {
                const x = 14 + i * 128;
                const active = i === stepIdx;
                const done = i < stepIdx;
                const stroke = active ? (i === 4 ? "var(--ok)" : "var(--accent)") : done ? "var(--ok)" : "var(--line)";
                const fill = active ? (i === 4 ? "var(--ok-soft)" : "var(--accent-soft)") : done ? "var(--ok-soft)" : "var(--bg)";
                return (
                  <g key={n.title}>
                    <rect x={x + 5} y="44" width="114" height="86" rx="10" fill="var(--bg-3)" />
                    <rect x={x} y="38" width="114" height="86" rx="10" fill={fill} stroke={stroke} strokeWidth={active ? 2 : 1.4} />
                    <text x={x + 57} y="64" textAnchor="middle" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">
                      STEP {n.top}
                    </text>
                    <text x={x + 57} y="88" textAnchor="middle" fill={active ? stroke : "var(--fg)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">
                      {n.title}
                    </text>
                    <text x={x + 57} y="110" textAnchor="middle" fill={done ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10">
                      {done ? "✓ done" : active ? "active" : "next"}
                    </text>
                    {i < 4 ? (
                      <line x1={x + 114} y1="81" x2={x + 128} y2="81" stroke={done ? "var(--ok)" : "var(--line)"} strokeWidth="2" />
                    ) : null}
                  </g>
                );
              })}
            </svg>
          );
        }}
      />
    </div>
  );
}

/* ---------- 2. CmdlineDecoder (§5.3) ---------- */
const CMDLINE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 BOOT_IMAGE",
    tag: "KERNEL",
    heading: "1. `BOOT_IMAGE=/boot/vmlinuz-...`",
    bodyMy:
      "GRUB က load လုပ်ပေးလိုက်သော Linux kernel binary image ဖိုင်၏ တည်နေရာကို ဖော်ပြသည်။",
    kpis: [
      { label: "Token", value: "BOOT_IMAGE=", tone: "accent" },
      { label: "Read via", value: "/proc/cmdline" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Key=value pair passed by GRUB linux line" }],
  },
  {
    shortLabel: "2 root=UUID",
    tag: "CRITICAL",
    tagTone: "ok",
    heading: "2. `root=UUID=...` (or `/dev/mapper/...`)",
    bodyMy:
      "အရေးအကြီးဆုံး parameter ဖြစ်သည် — Kernel အား `/` root filesystem ဘယ် partition/LV မှာ ရှိသလဲ ညွှန်ပြသည်။ Raw `/dev/sda1` ထက် UUID သို့မဟုတ် LVM path က disk order ပြောင်းလည်း မပျက်စီးပါ။",
    kpis: [
      { label: "Token", value: "root=UUID=...", tone: "ok" },
      { label: "Required?", value: "YES (critical)", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Without root=, kernel cannot start user space" }],
  },
  {
    shortLabel: "3 ro flag",
    tag: "SAFETY",
    heading: "3. `ro` (Read-Only Initial Mount)",
    bodyMy:
      "Root filesystem ကို စတင်ချိန် read-only (`ro`) အဖြစ် mount ခိုင်းသည်။ ထို့ကြောင့် `fsck` က ဘေးကင်းစွာ စစ်ဆေးနိုင်ပြီး စစ်ပြီးမှ user space က read-write (`rw`) ပြန် remount လုပ်သည်။",
    kpis: [
      { label: "Token", value: "ro (flag)", tone: "accent" },
      { label: "Why?", value: "Safe fsck check" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Later remounted rw after fsck succeeds" }],
  },
  {
    shortLabel: "4 Unknown -> init",
    tag: "PASS-THROUGH",
    heading: "4. Unknown Parameters Forwarded to `init`",
    bodyMy:
      "Kernel နားမလည်သော parameter များ (ဥပမာ `-s` single-user mode သို့မဟုတ် `systemd.unit=rescue.target`) ကို kernel က သိမ်းထားပြီး PID 1 (`init`) စတင်ချိန်တွင် လွှဲပေးလိုက်သည်။",
    kpis: [
      { label: "Example", value: "-s / quiet", tone: "accent" },
      { label: "Target", value: "PID 1 (init)", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Unrecognized args passed straight to init" }],
  },
];

export function CmdlineDecoder() {
  return (
    <div data-testid="scene-cmdline-decoder">
      <DiagramStage
        title="Decoding `/proc/cmdline` Kernel Parameters"
        sectionRef="5.3"
        steps={CMDLINE_STEPS}
        legend={["● Blue: active parameter token", "● Green: critical root= / init handoff"]}
        renderDiagram={(stepIdx) => {
          const items = [
            { label: "BOOT_IMAGE=/vmlinuz", sub: "kernel binary", x: 16, w: 162 },
            { label: "root=UUID=17f1...", sub: "root FS (critical)", x: 188, w: 166 },
            { label: "ro quiet", sub: "RO mount + flags", x: 364, w: 132 },
            { label: "-s / extra", sub: "passed to init", x: 506, w: 138 },
          ];
          return (
            <svg viewBox="0 0 660 185" role="img" aria-label="Kernel command line parameter decoder diagram">
              <text x="18" y="28" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">
                $ cat /proc/cmdline
              </text>
              {items.map((it, i) => {
                const on = i === stepIdx;
                const stroke = on ? (i === 1 ? "var(--ok)" : "var(--accent)") : "var(--line)";
                const fill = on ? (i === 1 ? "var(--ok-soft)" : "var(--accent-soft)") : "var(--bg)";
                return (
                  <g key={it.label}>
                    <rect x={it.x + 4} y="54" width={it.w} height="86" rx="10" fill="var(--bg-3)" />
                    <rect x={it.x} y="48" width={it.w} height="86" rx="10" fill={fill} stroke={stroke} strokeWidth={on ? 2 : 1.4} />
                    <text x={it.x + it.w / 2} y="82" textAnchor="middle" fill={on ? stroke : "var(--fg)"} fontFamily="var(--mono)" fontSize="10.5" fontWeight="600">
                      {it.label}
                    </text>
                    <text x={it.x + it.w / 2} y="110" textAnchor="middle" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">
                      {it.sub}
                    </text>
                  </g>
                );
              })}
              <text x="330" y="166" textAnchor="middle" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">
                GRUB passes this line → Linux kernel parses known tokens → forwards rest to PID 1
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

/* ---------- 3. GrubCliSimulator (§5.5.1) ---------- */
const GRUB_CLI_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 grub> ls",
    tag: "DEVICES",
    heading: "1. `grub> ls` — List GRUB Disks & Partitions",
    bodyMy:
      "GRUB menu တွင် `c` နှိပ်၍ `grub>` prompt ဝင်ပြီး `ls` run လျှင် `(hd0) (hd0,gpt1) (hd0,gpt2)` (သို့မဟုတ် MBR တွင် `msdos1`) ဟု GRUB ၏ device addressing scheme ကို မြင်ရသည်။",
    kpis: [
      { label: "Command", value: "ls", tone: "accent" },
      { label: "Output", value: "(hd0,gpt2)" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "msdos = MBR table · gpt = UEFI GPT table" }],
  },
  {
    shortLabel: "2 ls -l",
    tag: "UUID",
    heading: "2. `grub> ls -l` — Inspect Filesystem & UUID",
    bodyMy:
      "`ls -l` သည် partition တစ်ခုချင်းစီ၏ filesystem type (`ext*`, `xfs`, `fat`) နှင့် UUID ကို ပြပေးသည်။ GRUB သည် `search --fs-uuid` ဖြင့် kernel ရှိရာ partition ကို အလိုအလျောက် ရှာနိုင်သည်။",
    kpis: [
      { label: "Command", value: "ls -l", tone: "accent" },
      { label: "UUID", value: "8b92610e-...", tone: "ok" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "GRUB reads filesystems read-only before Linux starts" }],
  },
  {
    shortLabel: "3 ls ($root)/",
    tag: "FILES",
    heading: "3. `grub> ls ($root)/boot` — Navigate Files",
    bodyMy:
      "Partition နောက်တွင် `/` ထည့်လိုက်သည်နှင့် `ls` သည် device စာရင်းမဟုတ်ဘဲ filesystem အတွင်းရှိ `/boot/vmlinuz-*` နှင့် `/boot/initramfs-*` ဖိုင်များကို ဖတ်ပြပေးသည်။",
    kpis: [
      { label: "$root", value: "hd0,gpt2", tone: "accent" },
      { label: "$prefix", value: "($root)/boot/grub2" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "GRUB $root = partition holding kernel & grub.cfg" },
      { kind: "mod", symbol: "~", text: "Do NOT confuse GRUB $root with Linux root=" },
    ],
    callout: {
      tone: "watch-out",
      label: "Critical Distinction · §5.5",
      textMy: "GRUB ၏ `set root='hd0,gpt2'` သည် kernel ဖိုင်ရှာရန်သာဖြစ်ပြီး Linux ၏ `root=UUID=...` သည် OS `/` filesystem ကို ညွှန်ပြခြင်းဖြစ်သည်။",
    },
  },
  {
    shortLabel: "4 boot",
    tag: "LAUNCH",
    tagTone: "ok",
    heading: "4. `linux` + `initrd` + `boot`",
    bodyMy:
      "`linux /vmlinuz-... root=UUID=... ro` နှင့် `initrd /initramfs-...` သတ်မှတ်ပြီး `boot` ရိုက်လိုက်လျှင် GRUB က kernel ကို RAM ထဲ load ပြီး စတင် run ပေးသည်။",
    kpis: [
      { label: "Command", value: "boot", tone: "ok" },
      { label: "State", value: "Kernel handoff", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Control transferred from GRUB -> Linux Kernel" }],
  },
];

export function GrubCliSimulator() {
  return (
    <div data-testid="scene-grub-cli">
      <DiagramStage
        title="GRUB 2 Command Line (`grub>`) Interactive Walk"
        sectionRef="5.5.1"
        steps={GRUB_CLI_STEPS}
        legend={["● Blue: GRUB CLI inspection", "● Green: kernel & initrd handoff"]}
        renderDiagram={(stepIdx) => {
          const lines = [
            ["grub> ls", "(hd0) (hd0,gpt1) (hd0,gpt2)"],
            ["grub> ls -l (hd0,gpt2)", "Filesystem ext* · UUID 8b92610e-1db7-..."],
            ["grub> ls ($root)/boot", "vmlinuz-5.14.0  initramfs-5.14.0.img  grub2/"],
            ["grub> boot", "Loading Linux kernel & initrd into RAM..."],
          ];
          const [cmd, out] = lines[stepIdx];
          return (
            <svg viewBox="0 0 660 195" role="img" aria-label="GRUB command line simulator terminal block">
              <rect x="24" y="22" width="616" height="154" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="16" width="616" height="154" rx="10" fill="var(--bg)" stroke={stepIdx === 3 ? "var(--ok)" : "var(--accent)"} strokeWidth="1.8" />
              <rect x="18" y="16" width="616" height="30" rx="10" fill="var(--bg-2)" stroke="var(--line)" />
              <text x="34" y="36" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11" fontWeight="600">
                GNU GRUB version 2.06 — Interactive Shell (press ESC to return to menu)
              </text>
              <text x="36" y="78" fill="var(--accent)" fontFamily="var(--mono)" fontSize="13" fontWeight="600">
                {cmd}
              </text>
              <text x="36" y="108" fill={stepIdx === 3 ? "var(--ok)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="12">
                {out}
              </text>
              <text x="36" y="144" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">
                {stepIdx < 2
                  ? "Variables: $root=hd0,gpt2   $prefix=(hd0,gpt2)/boot/grub2"
                  : stepIdx === 2
                    ? "Note: GRUB $root (for /boot) != Linux kernel parameter root="
                    : "Executing linux + initrd -> jumping to kernel entry point"}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

/* ---------- 4. MbrVsUefi (§5.8.1 & §5.8.2) ---------- */
const MBR_UEFI_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 BIOS / MBR",
    tag: "LEGACY MBR",
    heading: "1. Legacy BIOS / MBR Boot (441-Byte Multistage)",
    bodyMy:
      "POST ပြီးနောက် BIOS သည် disk ပထမ sector (MBR) ထဲရှိ 441 bytes (`boot.img`) ကိုသာ ဖတ်နိုင်သည်။ နေရာသေးလွန်း၍ GRUB core ကို MBR နှင့် partition 1 ကြား gap (သို့မဟုတ် GPT ပေါ်တွင် BIOS boot partition) ထဲ ထည့်ကာ multistage load လုပ်ရသည်။",
    kpis: [
      { label: "Firmware", value: "Legacy BIOS", tone: "accent" },
      { label: "MBR Code", value: "441 bytes" },
    ],
    diffs: [
      { kind: "mod", symbol: "~", text: "Code sits outside any filesystem (fragile)" },
      { kind: "add", symbol: "+", text: "GPT+BIOS needs special BIOS Boot Partition UUID" },
    ],
  },
  {
    shortLabel: "2 UEFI / ESP",
    tag: "MODERN UEFI",
    tagTone: "ok",
    heading: "2. Modern UEFI Boot & EFI System Partition (ESP)",
    bodyMy:
      "UEFI firmware သည် GPT partition table နှင့် VFAT filesystem ကို ကိုယ်တိုင်ဖတ်နိုင်သည်။ Boot loader သည် raw sector မဟုတ်ဘဲ ESP (`/boot/efi/EFI/<vendor>/grubx64.efi`) ထဲရှိ ပုံမှန် `.efi` ဖိုင်ဖြစ်ပြီး firmware NVRAM (`efibootmgr`) တွင် မှတ်ပုံတင်ထားသည်။",
    kpis: [
      { label: "Firmware", value: "UEFI + GPT", tone: "ok" },
      { label: "ESP Mount", value: "/boot/efi (VFAT)", tone: "ok" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "Multiple OS loaders coexist cleanly in /boot/efi/EFI/" },
      { kind: "add", symbol: "+", text: "Check mode: ls /sys/firmware/efi or efibootmgr" },
    ],
  },
  {
    shortLabel: "3 Secure Boot",
    tag: "SIGNED SHIM",
    tagTone: "ok",
    heading: "3. UEFI Secure Boot Chain (`shimx64.efi` → `grubx64.efi`)",
    bodyMy:
      "Secure Boot ဖွင့်ထားလျှင် UEFI သည် digital signature စစ်ဆေးပြီး trusted key ဖြင့် လက်မှတ်ထိုးထားသော `shimx64.efi` ကို အရင် run သည်။ ထို့နောက် shim က distribution ၏ signed `grubx64.efi` နှင့် kernel ကို ဆက်လက် verify ၍ run ပေးသည်။",
    kpis: [
      { label: "1st Stage", value: "shimx64.efi", tone: "ok" },
      { label: "2nd Stage", value: "grubx64.efi", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Unsigned custom boot loaders are rejected unless disabled" }],
  },
];

export function MbrVsUefi() {
  return (
    <div data-testid="scene-mbr-vs-uefi">
      <DiagramStage
        title="MBR (Legacy BIOS) vs UEFI + ESP Architecture"
        sectionRef="5.8"
        steps={MBR_UEFI_STEPS}
        legend={["● Blue: legacy MBR multistage path", "● Green: modern UEFI ESP + Secure Boot"]}
        renderDiagram={(stepIdx) => {
          const mbrOn = stepIdx === 0;
          const uefiOn = stepIdx >= 1;
          const sbOn = stepIdx === 2;
          return (
            <svg viewBox="0 0 660 210" role="img" aria-label="Comparison of MBR BIOS boot vs UEFI ESP boot">
              {/* Left: Legacy BIOS/MBR */}
              <rect x="24" y="24" width="290" height="164" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="18" width="290" height="164" rx="10" fill={mbrOn ? "var(--accent-soft)" : "var(--bg)"} stroke={mbrOn ? "var(--accent)" : "var(--line)"} strokeWidth={mbrOn ? 2 : 1.3} />
              <text x="34" y="44" fill={mbrOn ? "var(--accent)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="12" fontWeight="600">LEGACY BIOS / MBR</text>
              <rect x="34" y="58" width="258" height="30" rx="6" fill="var(--bg)" stroke="var(--line)" />
              <text x="46" y="77" fill="var(--fg)" fontFamily="var(--mono)" fontSize="10.5">1. POST → MBR (441B boot.img)</text>
              <rect x="34" y="96" width="258" height="30" rx="6" fill="var(--bg)" stroke="var(--line)" />
              <text x="46" y="115" fill="var(--fg)" fontFamily="var(--mono)" fontSize="10.5">2. Gap / BIOS Boot Part → core</text>
              <rect x="34" y="134" width="258" height="30" rx="6" fill="var(--bg)" stroke="var(--line)" />
              <text x="46" y="153" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">3. /boot/grub2/grub.cfg → kernel</text>

              {/* Right: Modern UEFI/ESP */}
              <rect x="352" y="24" width="290" height="164" rx="10" fill="var(--bg-3)" />
              <rect x="346" y="18" width="290" height="164" rx="10" fill={uefiOn ? "var(--ok-soft)" : "var(--bg)"} stroke={uefiOn ? "var(--ok)" : "var(--line)"} strokeWidth={uefiOn ? 2 : 1.3} />
              <text x="362" y="44" fill={uefiOn ? "var(--ok)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="12" fontWeight="600">MODERN UEFI / GPT / ESP</text>
              <rect x="362" y="58" width="258" height="30" rx="6" fill="var(--bg)" stroke="var(--line)" />
              <text x="374" y="77" fill="var(--fg)" fontFamily="var(--mono)" fontSize="10.5">1. UEFI reads VFAT ESP (/boot/efi)</text>
              <rect x="362" y="96" width="258" height="30" rx="6" fill={sbOn ? "var(--ok-soft)" : "var(--bg)"} stroke={sbOn ? "var(--ok)" : "var(--line)"} />
              <text x="374" y="115" fill={sbOn ? "var(--ok)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="10.5">
                {sbOn ? "2. Verify shimx64.efi → grubx64.efi" : "2. Run /EFI/<distro>/grubx64.efi"}
              </text>
              <rect x="362" y="134" width="258" height="30" rx="6" fill="var(--bg)" stroke="var(--line)" />
              <text x="374" y="153" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">3. Load vmlinuz + initramfs</text>
            </svg>
          );
        }}
      />
    </div>
  );
}
