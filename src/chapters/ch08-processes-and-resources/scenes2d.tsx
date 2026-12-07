import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const STRACE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. execve & brk",
    tag: "START",
    tagTone: "accent",
    heading: "fork() ပြီးနောက် execve() နှင့် Memory Init (brk)",
    bodyMy: "strace သည် fork() ပြီးစ process အသစ်တွင် စတင်ဖမ်းယူပြီး execve(\"/bin/cat\", ...) ဖြင့် program ကို load ကာ brk() နှင့် shared library (libc.so.6) များကို mmap() လုပ်သည်။",
    kpis: [{ label: "First Call", value: "execve()", tone: "accent" }, { label: "Output", value: "stderr (-o file)" }],
    diffs: [{ kind: "add", symbol: "+", text: "Shared library loading (ld.so.cache, libc.so.6) ကို ကျော်၍ အောက်ပိုင်းကို အဓိကဖတ်သည်" }],
  },
  {
    shortLabel: "2. openat = 3",
    tag: "SUCCESS",
    tagTone: "ok",
    heading: "အောင်မြင်သော Syscall: openat(\"/dev/null\") = 3",
    bodyMy: "openat(AT_FDCWD, \"/dev/null\", O_RDONLY) = 3 တွင် 3 သည် kernel ပြန်ပေးသော file descriptor ဖြစ်ပြီး ဆက်လက်၍ read(3, \"\", 131072) = 0 (EOF) နှင့် close(3) ခေါ်ကာ exit_group(0) ဖြင့် ထွက်သည်။",
    kpis: [{ label: "Return FD", value: "3 (>= 0 OK)", tone: "ok" }, { label: "Exit", value: "exit_group(0)" }],
    diffs: [{ kind: "add", symbol: "+", text: "read(3, ...) = 0 သည် ဖတ်စရာကုန်ပြီ (EOF) ဟု ဆိုလိုသည်" }],
  },
  {
    shortLabel: "3. -1 ENOENT",
    tag: "ERROR",
    tagTone: "danger",
    heading: "Missing File Error: openat(\"not_a_file\") = -1 ENOENT",
    bodyMy: "ဖိုင်မရှိသည့်အခါ kernel က -1 ပြန်ပြီး ENOENT (No such file or directory) ဟု ဖော်ပြသည်။ Fork လုပ်သော daemons အတွက် strace -o out -ff daemon ဖြင့် PID အလိုက် ဖိုင်ခွဲဖမ်းနိုင်သည်။",
    kpis: [{ label: "Return", value: "-1 ENOENT", tone: "danger" }, { label: "Fork Flag", value: "-ff -o prefix" }],
    diffs: [{ kind: "err", symbol: "!", text: "Return value -1 သည် error ဖြစ်ပြီး errno အမည်ကို ဘေးတွင် ရှင်းပြပေးသည်" }],
  },
];

export function StraceLineAnatomy() {
  return (
    <DiagramStage
      title="StraceLineAnatomy — Reading strace System Call Lines"
      sectionRef="8.3.1"
      steps={STRACE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="strace system call line anatomy">
          <g transform="translate(24, 38)">
            <rect width="712" height="58" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="356" y="35" textAnchor="middle" fontFamily="var(--mono)" fontSize="13.5" fontWeight="600" fill="var(--fg)">
              {step === 0
                ? 'execve("/bin/cat", ["cat", "/dev/null"], envp) = 0'
                : step === 1
                ? 'openat(AT_FDCWD, "/dev/null", O_RDONLY) = 3'
                : 'openat(AT_FDCWD, "not_a_file", O_RDONLY) = -1 ENOENT'}
            </text>
          </g>
          {[
            {
              title: "1. Syscall Name",
              val: step === 0 ? "execve()" : "openat()",
              x: 24,
              w: 196,
              hi: step === 0,
            },
            {
              title: "2. Arguments",
              val: step === 0 ? '"/bin/cat", argv' : step === 1 ? '"/dev/null", O_RDONLY' : '"not_a_file", O_RDONLY',
              x: 238,
              w: 274,
              hi: step === 1,
            },
            {
              title: "3. Return Value",
              val: step === 0 ? "= 0 (OK)" : step === 1 ? "= 3 (FD)" : "= -1 ENOENT",
              x: 530,
              w: 206,
              hi: step === 2,
            },
          ].map((b) => (
            <g key={b.title} transform={`translate(${b.x}, 118)`}>
              <rect width={b.w} height="76" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x={b.w / 2} y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">{b.title}</text>
              <text x={b.w / 2} y="54" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.val}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const PAGEFAULT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Page Hit (MMU)",
    tag: "HIT",
    tagTone: "ok",
    heading: "Virtual Page သည် MMU Table ထဲတွင် ရှိပြီးသားဖြစ်သည်",
    bodyMy: "Process က virtual memory address ကို ဖတ်သည့်အခါ MMU က 4 KiB page (getconf PAGE_SIZE = 4096) ကို physical RAM address သို့ ချက်ချင်း translate လုပ်ပေးသည်။",
    kpis: [{ label: "Page Size", value: "4096 B (4 KiB)" }, { label: "Fault", value: "None (Fast)", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Kernel trap မလိုဘဲ hardware MMU က ချက်ချင်း translate လုပ်သည်" }],
  },
  {
    shortLabel: "2. Minor Fault",
    tag: "MINOR",
    tagTone: "accent",
    heading: "Minor Page Fault: Page သည် RAM ထဲတွင် ရှိပြီး MMU သာ မသိသေးခြင်း",
    bodyMy: "လိုချင်သော page သည် RAM ထဲတွင် ရှိနေပြီးသား (သို့မဟုတ် working memory အသစ်တောင်း) ဖြစ်သော်လည်း MMU table ထဲ မထည့်ရသေး၍ kernel က pointer update လုပ်ပေးရုံဖြင့် ပြီးသည် — စိတ်ပူစရာမရှိပါ။",
    kpis: [{ label: "Disk I/O", value: "0 (In RAM)", tone: "ok" }, { label: "Tool", value: "ps -o min_flt" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Kernel က MMU page table entry ကို update လုပ်ပြီး process ပြန် run စေသည်" }],
  },
  {
    shortLabel: "3. Major Fault",
    tag: "MAJOR",
    tagTone: "danger",
    heading: "Major Page Fault: Page သည် RAM ထဲမရှိ၍ Slow Disk မှ Load ရခြင်း",
    bodyMy: "Program ကို ပထမဆုံး run ချိန် သို့မဟုတ် RAM မလောက်၍ swap out ဖြစ်ထားသော page ကို ပြန်လိုချိန်တွင် disk မှ ဖတ်ရသည်။ Major page faults များလွန်းလျှင် thrashing ဖြစ်ပြီး စနစ်အလွန်နှေးသွားသည်။",
    kpis: [{ label: "Source", value: "Disk / Swap", tone: "danger" }, { label: "Tool", value: "ps -o maj_flt" }],
    diffs: [{ kind: "err", symbol: "!", text: "Disk မှ page load ပြီးမှ resume နိုင်၍ CPU/process များ ကြာမြင့်စွာ စောင့်ရသည်" }],
    callout: { tone: "watch-out", label: "Thrashing", textMy: "RAM ကုန်၍ kernel က swap in/out (vmstat si/so) အဆက်မပြတ် လုပ်နေရခြင်းကို thrashing ဟုခေါ်သည်။" },
  },
];

export function PageFaultDecision() {
  return (
    <DiagramStage
      title="PageFaultDecision — MMU Translation, Minor vs Major Page Fault"
      sectionRef="8.5.4"
      steps={PAGEFAULT_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Minor vs Major page fault decision flow">
          <g transform="translate(22, 62)">
            <rect width="160" height="86" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="80" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Process Access</text>
            <text x="80" y="58" textAnchor="middle" fontSize="11" fill="var(--fg-2)">Virtual Addr (4 KiB)</text>
          </g>
          <path d="M185 105 L230 105" stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch08-arr)" />
          <g transform="translate(234, 62)">
            <rect width="170" height="86" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--ok)" : "var(--accent)"} strokeWidth="2" />
            <text x="85" y="32" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">MMU + Page Table</text>
            <text x="85" y="56" textAnchor="middle" fontSize="11" fill="var(--fg-2)">{step === 0 ? "Mapped → RAM Hit" : "Not in MMU → Trap"}</text>
          </g>
          <path d="M407 84 L468 58" stroke={step === 1 ? "var(--accent)" : "var(--line)"} strokeWidth="2" markerEnd="url(#ch08-arr)" />
          <path d="M407 126 L468 156" stroke={step === 2 ? "var(--danger)" : "var(--line)"} strokeWidth="2" markerEnd="url(#ch08-arr)" />
          <g transform="translate(474, 22)">
            <rect width="264" height="74" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="132" y="28" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">Minor Page Fault (In RAM)</text>
            <text x="132" y="52" textAnchor="middle" fontSize="11" fill="var(--fg-2)">Kernel updates MMU table · Fast</text>
          </g>
          <g transform="translate(474, 122)">
            <rect width="264" height="74" rx="8" fill="var(--bg-2)" stroke={step === 2 ? "var(--danger)" : "var(--line)"} strokeWidth={step === 2 ? 2 : 1} />
            <text x="132" y="28" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">Major Page Fault (Disk/Swap)</text>
            <text x="132" y="52" textAnchor="middle" fontSize="11" fill="var(--fg-2)">Slow disk I/O · Thrashing risk</text>
          </g>
          <defs>
            <marker id="ch08-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--fg-2)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

const LOAD_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Idle (0.08)",
    tag: "IDLE",
    tagTone: "ok",
    heading: "Idle System: Processes အများစု Input စောင့်နေ (Sleeping)",
    bodyMy: "Keyboard/network စောင့်နေသော sleeping processes များသည် load average ထဲ မပါဝင်ပါ။ load average 0.08, 0.03, 0.01 ဆိုသည်မှာ CPU အေးဆေးအနားယူနေပြီး ပါဝါချွေတာနေခြင်းဖြစ်သည်။",
    kpis: [{ label: "Load (1/5/15m)", value: "0.08, 0.03, 0.01", tone: "ok" }, { label: "Cores", value: "2 CPU Cores" }],
    diffs: [{ kind: "add", symbol: "+", text: "Ready-to-run queue ထဲ process မရှိသလောက် နည်းသည်" }],
  },
  {
    shortLabel: "2. Balanced (2.0)",
    tag: "BUSY",
    tagTone: "accent",
    heading: "2-Core CPU တွင် Load 2.0 = Core ၂ ခုလုံး အပြည့်အဝ အလုပ်လုပ်နေ",
    bodyMy: "Core ၂ ခုရှိသော စက်တွင် load average 1.0 သည် 1 core, 2.0 သည် 2 cores လုံး အပြည့်အလုပ်လုပ်နေခြင်းဖြစ်သည်။ Load မြင့်သော်လည်း စက်တုံ့ပြန်မှု ကောင်းနေလျှင် စိတ်ပူစရာမရှိပါ။",
    kpis: [{ label: "Load", value: "2.00 (2 Cores)", tone: "accent" }, { label: "Response", value: "Smooth" }],
    diffs: [{ kind: "mod", symbol: "~", text: "High load average != trouble (RAM & I/O လုံလောက်နေသမျှ)" }],
  },
  {
    shortLabel: "3. Thrashing (8.5)",
    tag: "SWAP",
    tagTone: "danger",
    heading: "High Load + Slow System = Memory Thrashing ဖြစ်နိုင်သည်",
    bodyMy: "RAM မလောက်၍ swap in/out (vmstat si/so) ဖြစ်နေချိန်တွင် processes များ ready-to-run ဖြစ်နေသော်လည်း memory page မရဘဲ queue ထဲ တန်းစီနေသဖြင့် load average တက်ပြီး စက်လေးသွားသည်။",
    kpis: [{ label: "Load", value: "8.50 (Queue)", tone: "danger" }, { label: "Check", value: "vmstat 2 (si/so)" }],
    diffs: [{ kind: "err", symbol: "!", text: "free memory နှင့် vmstat si/so ကို ချက်ချင်း စစ်ဆေးရမည်" }],
  },
];

export function LoadAverageRunQueue() {
  return (
    <DiagramStage
      title="LoadAverageRunQueue — Ready-to-Run Queue vs CPU Cores"
      sectionRef="8.5.3"
      steps={LOAD_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="CPU load average run queue vs sleeping processes">
          <g transform="translate(24, 42)">
            <rect width="200" height="132" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
            <text x="100" y="28" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">Sleeping / Waiting</text>
            <text x="100" y="54" textAnchor="middle" fontSize="11" fill="var(--fg-2)">240 processes waiting</text>
            <text x="100" y="74" textAnchor="middle" fontSize="11" fill="var(--fg-2)">for keyboard / net I/O</text>
            <rect x="24" y="92" width="152" height="26" rx="4" fill="var(--bg)" stroke="var(--line)" />
            <text x="100" y="109" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">0% load contribution</text>
          </g>
          <g transform="translate(256, 42)">
            <rect width="232" height="132" rx="8" fill="var(--bg-2)" stroke={step === 2 ? "var(--danger)" : "var(--accent)"} strokeWidth="2" />
            <text x="116" y="28" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">Ready-to-Run Queue</text>
            <text x="116" y="56" textAnchor="middle" fontFamily="var(--mono)" fontSize="14" fontWeight="700" fill={step === 2 ? "var(--danger)" : "var(--accent)"}>
              {step === 0 ? "load: 0.08, 0.03, 0.01" : step === 1 ? "load: 2.00, 1.85, 1.40" : "load: 8.50, 7.20, 5.10"}
            </text>
            <text x="116" y="84" textAnchor="middle" fontSize="11" fill="var(--fg-2)">
              {step === 0 ? "0–1 runnable process" : step === 1 ? "2 runnable (1 per core)" : "8+ queued / blocked on swap"}
            </text>
            <text x="116" y="110" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">1 min · 5 min · 15 min</text>
          </g>
          <path d="M492 108 L534 108" stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch08-arr2)" />
          <g transform="translate(538, 42)">
            <rect width="198" height="132" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
            <text x="99" y="28" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">2 CPU Cores</text>
            <rect x="20" y="46" width="158" height="30" rx="5" fill="var(--bg)" stroke={step >= 1 ? "var(--accent)" : "var(--line)"} />
            <text x="99" y="65" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg)">Core 0: {step === 0 ? "idle" : "running"}</text>
            <rect x="20" y="86" width="158" height="30" rx="5" fill="var(--bg)" stroke={step >= 1 ? "var(--accent)" : "var(--line)"} />
            <text x="99" y="105" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg)">Core 1: {step === 0 ? "idle" : "running"}</text>
          </g>
          <defs>
            <marker id="ch08-arr2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--fg-2)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

const CGROUP_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. cgroups v1",
    tag: "V1 (LEGACY)",
    tagTone: "danger",
    heading: "cgroups v1: Controller တစ်ခုလျှင် သီးခြား Tree တစ်ခုစီ",
    bodyMy: "v1 တွင် CPU အတွက် cgroup A1, Memory အတွက် cgroup A2 စသဖြင့် controller တိုင်းတွင် ကိုယ်ပိုင် tree ရှိသဖြင့် process တစ်ခုသည် cgroups များစွာထဲ တစ်ပြိုင်နက် ပါနေပြီး စီမံရရှုပ်ထွေးသည်။",
    kpis: [{ label: "Groups Needed", value: "6 (for 3 sets × 2)" }, { label: "/proc/self/cgroup", value: "lines 1..12" }],
    diffs: [{ kind: "err", symbol: "!", text: "Controller တစ်ခုကို v1 မှာသုံးနေလျှင် v2 မှာ တစ်ပြိုင်နက် မသုံးနိုင်ပါ" }],
  },
  {
    shortLabel: "2. cgroups v2",
    tag: "V2 (UNIFIED)",
    tagTone: "ok",
    heading: "cgroups v2: Process တစ်ခုလျှင် Unified cgroup တစ်ခုတည်း",
    bodyMy: "v2 (/sys/fs/cgroup) တွင် process တစ်ခုသည် cgroup တစ်ခုတည်းတွင်သာ ရှိပြီး ထို cgroup ပေါ်တွင် cpu, memory, pids controllers များစွာကို တစ်ပြိုင်နက် ဖွင့်ထားနိုင်သည်။",
    kpis: [{ label: "Groups Needed", value: "3 (Unified)", tone: "ok" }, { label: "/proc/self/cgroup", value: "0::/user.slice/..." }],
    diffs: [{ kind: "add", symbol: "+", text: "Rocky Linux 9/10 သည် pure cgroups v2 unified hierarchy ကို default သုံးသည်" }],
  },
  {
    shortLabel: "3. Leaf Rule",
    tag: "LEAF RULE",
    tagTone: "accent",
    heading: "cgroups v2 Leaf Rule & cgroup.subtree_control",
    bodyMy: "Controller ဖွင့်ထားသော parent cgroup ထဲတွင် process မထည့်နိုင်ဘဲ အပြင်ဆုံး leaf cgroup ထဲတွင်သာ ထည့်ရမည်။ Child cgroups များအတွက် controllers ကို parent ၏ cgroup.subtree_control (+cpu +pids) ဖြင့် ဖွင့်ပေးရသည်။",
    kpis: [{ label: "Rule", value: "Leaf-Only Procs", tone: "accent" }, { label: "Delegate", value: "subtree_control" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Root cgroup တစ်ခုတည်းသာ leaf rule ၏ ခြွင်းချက်ဖြစ်သည်" }],
  },
];

export function CgroupV1VsV2() {
  return (
    <DiagramStage
      title="CgroupV1VsV2 — Unified cgroups v2 & Leaf-Only Rule"
      sectionRef="8.6.1"
      steps={CGROUP_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Comparison of cgroups v1 vs cgroups v2 unified hierarchy">
          {step === 0 ? (
            <>
              <g transform="translate(26, 34)">
                <rect width="330" height="150" rx="8" fill="var(--bg-2)" stroke="var(--danger)" strokeWidth="1.5" />
                <text x="165" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">v1 CPU Controller Tree</text>
                <rect x="20" y="48" width="90" height="74" rx="6" fill="var(--bg)" stroke="var(--line)" />
                <text x="65" y="90" textAnchor="middle" fontSize="11.5" fill="var(--fg)">cgroup A1</text>
                <rect x="120" y="48" width="90" height="74" rx="6" fill="var(--bg)" stroke="var(--line)" />
                <text x="165" y="90" textAnchor="middle" fontSize="11.5" fill="var(--fg)">cgroup B1</text>
                <rect x="220" y="48" width="90" height="74" rx="6" fill="var(--bg)" stroke="var(--line)" />
                <text x="265" y="90" textAnchor="middle" fontSize="11.5" fill="var(--fg)">cgroup C1</text>
              </g>
              <g transform="translate(404, 34)">
                <rect width="330" height="150" rx="8" fill="var(--bg-2)" stroke="var(--danger)" strokeWidth="1.5" />
                <text x="165" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">v1 Memory Controller Tree</text>
                <rect x="20" y="48" width="90" height="74" rx="6" fill="var(--bg)" stroke="var(--line)" />
                <text x="65" y="90" textAnchor="middle" fontSize="11.5" fill="var(--fg)">cgroup A2</text>
                <rect x="120" y="48" width="90" height="74" rx="6" fill="var(--bg)" stroke="var(--line)" />
                <text x="165" y="90" textAnchor="middle" fontSize="11.5" fill="var(--fg)">cgroup B2</text>
                <rect x="220" y="48" width="90" height="74" rx="6" fill="var(--bg)" stroke="var(--line)" />
                <text x="265" y="90" textAnchor="middle" fontSize="11.5" fill="var(--fg)">cgroup C2</text>
              </g>
            </>
          ) : step === 1 ? (
            <>
              {[
                { name: "cgroup A", x: 34 },
                { name: "cgroup B", x: 274 },
                { name: "cgroup C", x: 514 },
              ].map((g) => (
                <g key={g.name} transform={`translate(${g.x}, 40)`}>
                  <rect width="212" height="140" rx="8" fill="var(--bg-2)" stroke="var(--ok)" strokeWidth="1.8" />
                  <text x="106" y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">{g.name} (v2 Unified)</text>
                  <rect x="22" y="48" width="168" height="32" rx="5" fill="var(--bg)" stroke="var(--line)" />
                  <text x="106" y="68" textAnchor="middle" fontSize="11" fill="var(--accent)">CPU controller</text>
                  <rect x="22" y="90" width="168" height="32" rx="5" fill="var(--bg)" stroke="var(--line)" />
                  <text x="106" y="110" textAnchor="middle" fontSize="11" fill="var(--ok)">Memory + PIDs controller</text>
                </g>
              ))}
            </>
          ) : (
            <>
              <g transform="translate(46, 36)">
                <rect width="290" height="142" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
                <text x="145" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">/my-cgroup (Parent)</text>
                <text x="145" y="56" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">cgroup.subtree_control</text>
                <text x="145" y="76" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">+cpu +memory +pids</text>
                <rect x="26" y="96" width="238" height="30" rx="5" fill="var(--bg)" stroke="var(--danger)" />
                <text x="145" y="115" textAnchor="middle" fontSize="11" fill="var(--danger)">No processes allowed here</text>
              </g>
              <path d="M342 107 L414 107" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#ch08-arr3)" />
              <g transform="translate(420, 36)">
                <rect width="294" height="142" rx="8" fill="var(--bg-2)" stroke="var(--ok)" strokeWidth="2" />
                <text x="147" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">/my-cgroup/my-subgroup (Leaf)</text>
                <text x="147" y="56" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--ok)">echo PID &gt; cgroup.procs ✓</text>
                <text x="147" y="80" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">echo 3000 &gt; pids.max</text>
                <text x="147" y="106" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">cat cpu.stat · memory.current</text>
              </g>
              <defs>
                <marker id="ch08-arr3" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="var(--accent)" />
                </marker>
              </defs>
            </>
          )}
        </svg>
      )}
    />
  );
}
