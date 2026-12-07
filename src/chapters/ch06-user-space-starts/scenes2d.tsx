import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

/* ---------- 1. ServiceTypeCompare (§6.3.5) ---------- */
const SERVICE_TYPE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 simple",
    tag: "DEFAULT",
    heading: "1. `Type=simple` (Default Foreground Process)",
    bodyMy:
      "`ExecStart` ဖြင့် စတင်လိုက်သည်နှင့် systemd က service ကို ချက်ချင်း started ဟု မှတ်ယူသည်။ Process သည် fork မလုပ်ဘဲ foreground တွင် ဆက် run နေရသည်။",
    kpis: [
      { label: "Type", value: "simple", tone: "accent" },
      { label: "Ready Signal", value: "Immediate" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Simple, but systemd doesn't wait for slow init" }],
  },
  {
    shortLabel: "2 forking",
    tag: "DAEMON",
    heading: "2. `Type=forking` (Traditional Unix Daemon)",
    bodyMy:
      "Process က background child တစ်ခု `fork()` လုပ်ပြီး parent ထွက်သွားမှ systemd က service ready ဖြစ်ပြီဟု သတ်မှတ်သည်။ Kernel cgroups ကြောင့် child PIDs အားလုံးကို မလွတ်တမ်း ခြေရာခံနိုင်သည်။",
    kpis: [
      { label: "Type", value: "forking", tone: "accent" },
      { label: "Tracking", value: "cgroups", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Parent exits -> systemd tracks child via cgroup" }],
  },
  {
    shortLabel: "3 oneshot",
    tag: "SHORT TASK",
    heading: "3. `Type=oneshot` (Runs & Exits)",
    bodyMy:
      "Process အလုပ်ပြီး၍ exit ဖြစ်သွားမှသာ dependent units များ ဆက်စတင်သည်။ `RemainAfterExit=yes` ကြောင့် process မရှိတော့သော်လည်း unit ကို active ဟု ဆက်မှတ်ထားနိုင်သည်။",
    kpis: [
      { label: "Type", value: "oneshot", tone: "accent" },
      { label: "RemainAfterExit", value: "yes (common)" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Blocks strict dependents until script exits" }],
  },
  {
    shortLabel: "4 notify / dbus",
    tag: "SYNCHRONIZED",
    tagTone: "ok",
    heading: "4. `Type=notify` & `Type=dbus` (Exact Readiness)",
    bodyMy:
      "`Type=notify` တွင် daemon ကိုယ်တိုင်က `sd_notify()` ဖြင့် ready ဖြစ်ကြောင်း systemd ထံ အကြောင်းကြားပြီး `Type=dbus` တွင် D-Bus ပေါ် နာမည် register လုပ်ပြီးမှ ready ဟု သတ်မှတ်သည်။ (`Type=idle` သည် အခြား jobs အားလုံးပြီးမှ စသည်။)",
    kpis: [
      { label: "Type", value: "notify / dbus", tone: "ok" },
      { label: "Sync", value: "Exact ready", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Eliminates race conditions for dependent services" }],
  },
];

export function ServiceTypeCompare() {
  return (
    <div data-testid="scene-service-types">
      <DiagramStage
        title="systemd Service Types & cgroups Tracking"
        sectionRef="6.3.5"
        steps={SERVICE_TYPE_STEPS}
        legend={["● Blue: active service startup model", "● Green: exact readiness notification"]}
        renderDiagram={(stepIdx) => {
          const cards = [
            { title: "Type=simple", sub: "starts immediately", note: "no fork()", x: 18 },
            { title: "Type=forking", sub: "parent forks & exits", note: "cgroup tracks child", x: 178 },
            { title: "Type=oneshot", sub: "waits until exit", note: "RemainAfterExit", x: 338 },
            { title: "notify / dbus", sub: "explicit ready signal", note: "zero race condition", x: 498 },
          ];
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="Comparison of systemd service types">
              {cards.map((c, i) => {
                const on = i === stepIdx;
                const stroke = on ? (i === 3 ? "var(--ok)" : "var(--accent)") : "var(--line)";
                const fill = on ? (i === 3 ? "var(--ok-soft)" : "var(--accent-soft)") : "var(--bg)";
                return (
                  <g key={c.title}>
                    <rect x={c.x + 5} y="34" width="146" height="114" rx="10" fill="var(--bg-3)" />
                    <rect x={c.x} y="28" width="146" height="114" rx="10" fill={fill} stroke={stroke} strokeWidth={on ? 2 : 1.3} />
                    <text x={c.x + 73} y="58" textAnchor="middle" fill={on ? stroke : "var(--fg)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">
                      {c.title}
                    </text>
                    <text x={c.x + 73} y="88" textAnchor="middle" fill="var(--fg)" fontFamily="var(--mono)" fontSize="10">
                      {c.sub}
                    </text>
                    <text x={c.x + 73} y="116" textAnchor="middle" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="9.5">
                      {c.note}
                    </text>
                  </g>
                );
              })}
              <text x="330" y="170" textAnchor="middle" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">
                All spawned child PIDs stay inside the service&apos;s kernel cgroup (verify: systemd-cgls)
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

/* ---------- 2. SocketActivationTimeline (§6.3.7) ---------- */
const SOCKET_ACT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Open Socket",
    tag: "PRE-BIND",
    heading: "1. systemd Pre-Opens Resource Socket (`echo.socket`)",
    bodyMy:
      "Daemon (`Unit E`) မစတင်ရသေးမီကပင် systemd သည် listening socket (`Unit R`, ဥပမာ TCP 22222 သို့မဟုတ် `/run/systemd/journal/socket`) ကို ကြိုတင်ဖွင့်ထားပေးသည်။",
    kpis: [
      { label: "Socket", value: "LISTENING", tone: "accent" },
      { label: "Daemon", value: "Not started yet" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "systemd binds port/socket immediately at boot" }],
  },
  {
    shortLabel: "2 Parallel Boot",
    tag: "PARALLEL",
    heading: "2. Dependent Units A, B, C Start in Parallel",
    bodyMy:
      "Socket အသင့်ရှိနေပြီဖြစ်၍ Unit A, B, C နှင့် Unit E အားလုံးကို တစ်ခုပြီးမှတစ်ခု မစောင့်ဘဲ **တစ်ပြိုင်နက် parallel** စတင်နိုင်သည်။ ဝင်လာသော requests များကို kernel socket buffer ထဲ ခဏသိမ်းထားပေးသည်။",
    kpis: [
      { label: "Boot Mode", value: "Parallel", tone: "ok" },
      { label: "Buffer", value: "Kernel socket queue" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Units A, B, C don't wait for Unit E init" }],
  },
  {
    shortLabel: "3 Handoff",
    tag: "HANDOFF",
    tagTone: "ok",
    heading: "3. Connection Arrives → Daemon Takes Over Socket",
    bodyMy:
      "Client ချိတ်ဆက်လာသောအခါ (သို့မဟုတ် Unit E စတင်ပြီးချိန်တွင်) systemd က open socket file descriptor ကို service ထံ လွှဲပေးသည် (`Accept=true` ဖြစ်လျှင် connection တိုင်းအတွက် `echo@.service` instance တစ်ခုစီ ဖန်တီးပေးသည်)။",
    kpis: [
      { label: "Status", value: "Active Handoff", tone: "ok" },
      { label: "Examples", value: "journald · D-Bus" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Zero dropped packets during boot or on-demand start" }],
  },
];

export function SocketActivationTimeline() {
  return (
    <div data-testid="scene-socket-activation">
      <DiagramStage
        title="Socket Activation & Parallel Boot"
        sectionRef="6.3.7"
        steps={SOCKET_ACT_STEPS}
        legend={["● Blue: systemd listening socket", "● Green: parallel units / daemon handoff"]}
        renderDiagram={(stepIdx) => {
          const par = stepIdx >= 1;
          const handoff = stepIdx === 2;
          return (
            <svg viewBox="0 0 660 200" role="img" aria-label="systemd socket activation parallel boot diagram">
              {/* systemd Socket */}
              <rect x="24" y="34" width="184" height="132" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="28" width="184" height="132" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="34" y="54" fill="var(--accent)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">systemd (PID 1)</text>
              <rect x="34" y="70" width="152" height="34" rx="6" fill="var(--bg)" stroke="var(--accent)" />
              <text x="110" y="91" textAnchor="middle" fill="var(--fg)" fontFamily="var(--mono)" fontSize="10.5">Unit R: .socket</text>
              <text x="34" y="132" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">
                {handoff ? "fd handed to service" : "buffering requests..."}
              </text>

              {/* Parallel arrows */}
              <line x1="202" y1="74" x2="264" y2="54" stroke={par ? "var(--ok)" : "var(--line)"} strokeWidth="2" />
              <line x1="202" y1="94" x2="264" y2="94" stroke={par ? "var(--ok)" : "var(--line)"} strokeWidth="2" />
              <line x1="202" y1="114" x2="264" y2="144" stroke={handoff ? "var(--ok)" : "var(--accent)"} strokeWidth="2" />

              {/* Consumer Units */}
              <rect x="270" y="26" width="176" height="44" rx="8" fill="var(--bg-3)" />
              <rect x="264" y="20" width="176" height="44" rx="8" fill={par ? "var(--ok-soft)" : "var(--bg)"} stroke={par ? "var(--ok)" : "var(--line)"} strokeWidth="1.5" />
              <text x="352" y="47" textAnchor="middle" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11">Unit A &amp; Unit B (parallel)</text>

              <rect x="270" y="80" width="176" height="44" rx="8" fill="var(--bg-3)" />
              <rect x="264" y="74" width="176" height="44" rx="8" fill={par ? "var(--ok-soft)" : "var(--bg)"} stroke={par ? "var(--ok)" : "var(--line)"} strokeWidth="1.5" />
              <text x="352" y="101" textAnchor="middle" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11">Unit C (no blocking)</text>

              {/* Provider Service */}
              <rect x="270" y="134" width="368" height="48" rx="8" fill="var(--bg-3)" />
              <rect x="264" y="128" width="368" height="48" rx="8" fill={handoff ? "var(--ok-soft)" : "var(--bg)"} stroke={handoff ? "var(--ok)" : "var(--accent)"} strokeWidth="1.8" />
              <text x="448" y="150" textAnchor="middle" fill={handoff ? "var(--ok)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">
                Unit E (.service / echo@.service)
              </text>
              <text x="448" y="168" textAnchor="middle" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">
                {handoff ? "Takes over open socket fd & serves clients" : "Starting in parallel / waiting for first connect"}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

/* ---------- 3. ShutdownEightSteps (§6.6) ---------- */
const SHUTDOWN_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Notify",
    tag: "PREPARE",
    heading: "1–2. `shutdown` Notifies Users & Blocks New Logins",
    bodyMy:
      "`shutdown -h now` (သို့မဟုတ် `-r +10`) သည် login ဝင်ထားသူများထံ အသိပေးပြီး အချိန်ဆိုင်းထားပါက `/etc/nologin` ဖိုင်ဖန်တီး၍ `root` မှလွဲပြီး login အသစ်များကို တားဆီးသည်။",
    kpis: [
      { label: "Step", value: "1–2 / 8", tone: "accent" },
      { label: "Lockout", value: "/etc/nologin" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "shutdown instructs PID 1 to begin poweroff/reboot" }],
  },
  {
    shortLabel: "2 SIGTERM",
    tag: "GRACEFUL",
    heading: "3–4. Stop Services & Send `SIGTERM`",
    bodyMy:
      "`init` / `systemd` သည် running services များကို စနစ်တကျ stop လုပ်ပြီး ကျန် processes အားလုံးထံ `SIGTERM` ပို့၍ ဖိုင်များသိမ်းကာ ယဉ်ကျေးစွာ ထွက်ခိုင်းသည်။",
    kpis: [
      { label: "Step", value: "3–4 / 8", tone: "accent" },
      { label: "Signal", value: "SIGTERM (15)" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Processes flush buffers & close open files" }],
  },
  {
    shortLabel: "3 SIGKILL",
    tag: "FORCE",
    tagTone: "danger",
    heading: "5. Send `SIGKILL` to Remaining Stubborn Processes",
    bodyMy:
      "သတ်မှတ်ချိန်အတွင်း မထွက်သေးသော processes များကို `SIGKILL (-9)` ပို့၍ အပြီးသတ် ရပ်တန့်လိုက်သည်။",
    kpis: [
      { label: "Step", value: "5 / 8", tone: "danger" },
      { label: "Signal", value: "SIGKILL (9)", tone: "danger" },
    ],
    diffs: [{ kind: "err", symbol: "!", text: "Ensures no process holds filesystems busy" }],
  },
  {
    shortLabel: "4 Sync & Umount",
    tag: "STORAGE",
    heading: "6–7. `sync` Buffers & Unmount / Remount `/` Read-Only",
    bodyMy:
      "Kernel RAM cache ထဲက dirty data များကို disk ပေါ် `sync` လုပ်ပြီး filesystems များကို unmount (သို့မဟုတ် `/` ကို read-only remount) လုပ်၍ data corruption မဖြစ်အောင် ကာကွယ်သည်။",
    kpis: [
      { label: "Step", value: "6–7 / 8", tone: "accent" },
      { label: "Root FS", value: "synced & ro", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "All dirty RAM pages flushed safely to disk" }],
  },
  {
    shortLabel: "5 reboot(2)",
    tag: "HALT",
    tagTone: "ok",
    heading: "8. `reboot(2)` Syscall Cuts Power or Reboots",
    bodyMy:
      "နောက်ဆုံးအဆင့်တွင် `init` က kernel ထံ `reboot(2)` system call ခေါ်၍ စက်ကို ပါဝါပိတ်ခြင်း သို့မဟုတ် reboot ချခြင်း အပြီးသတ်လုပ်ဆောင်သည်။",
    kpis: [
      { label: "Step", value: "8 / 8", tone: "ok" },
      { label: "Syscall", value: "reboot(2)", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Clean shutdown complete — zero FS corruption" }],
  },
];

export function ShutdownEightSteps() {
  return (
    <div data-testid="scene-shutdown-steps">
      <DiagramStage
        title="Clean Linux Shutdown Sequence (8 Steps)"
        sectionRef="6.6"
        steps={SHUTDOWN_STEPS}
        legend={["● Blue: active shutdown phase", "● Red: SIGKILL cleanup", "● Green: clean halt"]}
        renderDiagram={(stepIdx) => {
          const nodes = ["Notify", "SIGTERM", "SIGKILL", "Sync/RO", "reboot(2)"];
          return (
            <svg viewBox="0 0 660 170" role="img" aria-label="Linux clean shutdown 8-step sequence diagram">
              {nodes.map((lbl, i) => {
                const x = 14 + i * 128;
                const on = i === stepIdx;
                const done = i < stepIdx;
                const stroke = on ? (i === 2 ? "var(--danger)" : i === 4 ? "var(--ok)" : "var(--accent)") : done ? "var(--ok)" : "var(--line)";
                const fill = on ? (i === 2 ? "var(--danger-soft)" : i === 4 ? "var(--ok-soft)" : "var(--accent-soft)") : done ? "var(--ok-soft)" : "var(--bg)";
                return (
                  <g key={lbl}>
                    <rect x={x + 5} y="44" width="114" height="82" rx="10" fill="var(--bg-3)" />
                    <rect x={x} y="38" width="114" height="82" rx="10" fill={fill} stroke={stroke} strokeWidth={on ? 2 : 1.3} />
                    <text x={x + 57} y="74" textAnchor="middle" fill={on ? stroke : "var(--fg)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">
                      {lbl}
                    </text>
                    <text x={x + 57} y="100" textAnchor="middle" fill={done ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10">
                      {done ? "✓ done" : on ? "active" : "next"}
                    </text>
                    {i < 4 ? <line x1={x + 114} y1="79" x2={x + 128} y2="79" stroke={done ? "var(--ok)" : "var(--line)"} strokeWidth="2" /> : null}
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

/* ---------- 4. InitramfsPivot (§6.7) ---------- */
const INITRAMFS_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Load cpio",
    tag: "RAM FS",
    heading: "1. GRUB Loads `initramfs` cpio Archive into RAM",
    bodyMy:
      "Kernel သည် LVM, RAID, LUKS encryption သို့မဟုတ် အထူး storage controller drivers များကို ကိုယ်တိုင် built-in မပါသဖြင့် GRUB က compressed cpio archive ဖြစ်သော `initramfs` ကို RAM ထဲ ယာယီ root အဖြစ် ဖြည်ချပေးသည်။",
    kpis: [
      { label: "Root Now", value: "RAM (initramfs)", tone: "accent" },
      { label: "Rocky Tool", value: "dracut" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Temporary user-space wedge starts in RAM" }],
  },
  {
    shortLabel: "2 Load Modules",
    tag: "DRIVERS",
    heading: "2. Load Storage / LVM / UUID Modules",
    bodyMy:
      "`initramfs` ထဲရှိ early `systemd` / `udev` က လိုအပ်သော disk/LVM kernel modules များကို load လုပ်ပြီး `root=UUID=...` သို့မဟုတ် `/dev/mapper/rl-root` block device ကို ရှာဖွေ mount လုပ်သည်။",
    kpis: [
      { label: "Action", value: "modprobe + mount", tone: "accent" },
      { label: "Real Root", value: "/sysroot (ro)", tone: "accent" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Real disk root filesystem mounted cleanly" }],
  },
  {
    shortLabel: "3 Pivot Root",
    tag: "SWITCH ROOT",
    tagTone: "ok",
    heading: "3. Pivot to Real `/` & Free RAM (`switch_root`)",
    bodyMy:
      "နောက်ဆုံးတွင် `initramfs` က ယာယီ RAM ဖိုင်များကို ရှင်းထုတ် (RAM ပြန်လွှတ်) ပြီး တကယ့် disk root filesystem `/` သို့ အပြီးပြောင်း (pivot) ကာ တကယ့် `/sbin/init` (`systemd`) ကို စတင်လိုက်သည်။",
    kpis: [
      { label: "Root Now", value: "Real Disk /", tone: "ok" },
      { label: "initramfs", value: "Freed from RAM", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Permanent handoff to real /sbin/init (systemd)" }],
  },
];

export function InitramfsPivot() {
  return (
    <div data-testid="scene-initramfs-pivot">
      <DiagramStage
        title="Initial RAM Filesystem (`initramfs`) & Pivot to Real Root"
        sectionRef="6.7"
        steps={INITRAMFS_STEPS}
        legend={["● Blue: temporary RAM initramfs", "● Green: real disk root / active"]}
        renderDiagram={(stepIdx) => {
          const modOn = stepIdx >= 1;
          const pivOn = stepIdx === 2;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="initramfs temporary RAM root pivoting to real disk root">
              <rect x="24" y="34" width="182" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="28" width="182" height="122" rx="10" fill={!pivOn ? "var(--accent-soft)" : "var(--bg-2)"} stroke={!pivOn ? "var(--accent)" : "var(--line)"} strokeWidth="1.6" />
              <text x="34" y="54" fill={!pivOn ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">RAM: initramfs</text>
              <text x="34" y="82" fill="var(--fg)" fontFamily="var(--mono)" fontSize="10.5">cpio archive (dracut)</text>
              <text x="34" y="108" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">
                {pivOn ? "freed from RAM" : "temporary /"}
              </text>

              <line x1="200" y1="89" x2="244" y2="89" stroke={modOn ? "var(--accent)" : "var(--line)"} strokeWidth="2" />

              <rect x="250" y="34" width="174" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="244" y="28" width="174" height="122" rx="10" fill={stepIdx === 1 ? "var(--accent-soft)" : "var(--bg)"} stroke={modOn ? "var(--accent)" : "var(--line)"} strokeWidth="1.6" />
              <text x="260" y="54" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">Early Drivers</text>
              <text x="260" y="82" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">LVM / RAID / NVMe</text>
              <text x="260" y="108" fill={modOn ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10">
                {modOn ? "mount real root" : "waiting..."}
              </text>

              <line x1="418" y1="89" x2="462" y2="89" stroke={pivOn ? "var(--ok)" : "var(--line)"} strokeWidth="2.2" />

              <rect x="468" y="34" width="174" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="462" y="28" width="174" height="122" rx="10" fill={pivOn ? "var(--ok-soft)" : "var(--bg)"} stroke={pivOn ? "var(--ok)" : "var(--line)"} strokeWidth="1.8" />
              <text x="478" y="54" fill={pivOn ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">Real Disk /</text>
              <text x="478" y="82" fill="var(--fg)" fontFamily="var(--mono)" fontSize="10.5">/sbin/init (systemd)</text>
              <text x="478" y="108" fill={pivOn ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10">
                {pivOn ? "✓ pivot complete" : "not mounted yet"}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}
