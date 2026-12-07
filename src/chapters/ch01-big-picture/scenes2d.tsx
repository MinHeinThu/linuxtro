import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const KERNEL_STACK_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 User Req",
    tag: "USER MODE",
    tagTone: "ok",
    heading: "1. User Process Makes a Request",
    bodyMy:
      "User-space process (shell / app) သည် hardware ကို တိုက်ရိုက်မထိနိုင်ပါ။ ဖိုင်ဖတ်ခြင်း၊ network ပို့ခြင်း၊ process အသစ်ဖန်တီးခြင်းတို့အတွက် system call (syscall) ဖြင့် kernel ထံ တောင်းဆိုရသည်။",
    kpis: [
      { label: "Active Layer", value: "User Space", tone: "ok" },
      { label: "CPU Mode", value: "User Mode", tone: "ok" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "App invokes syscall (e.g., read / open / fork)" },
      { kind: "mod", symbol: "~", text: "Request crosses User -> Kernel boundary" },
    ],
  },
  {
    shortLabel: "2 Kernel",
    tag: "KERNEL MODE",
    tagTone: "accent",
    heading: "2. Kernel Mediates & Checks Policy",
    bodyMy:
      "CPU သည် kernel mode သို့ ပြောင်းပြီး kernel က UID/permission နှင့် memory bounds ကို စစ်ဆေးသည်။ ထို့နောက် သက်ဆိုင်ရာ subsystem (process / memory / device driver) ကို ခေါ်ဆောင်သည်။",
    kpis: [
      { label: "Active Layer", value: "Linux Kernel", tone: "accent" },
      { label: "CPU Mode", value: "Kernel Mode", tone: "accent" },
    ],
    diffs: [
      { kind: "mod", symbol: "~", text: "Kernel validates UID & permissions" },
      { kind: "add", symbol: "+", text: "Dispatches to subsystem / device driver" },
    ],
  },
  {
    shortLabel: "3 Hardware",
    tag: "PHYSICAL I/O",
    tagTone: "accent",
    heading: "3. Hardware Executes Physical Work",
    bodyMy:
      "Kernel driver က hardware device (CPU, RAM, disk, NIC) အတွက် ဘေးကင်းသော hardware commands များ ပို့ပေးသည်။ Hardware မှ data များသည် main memory (RAM) မှတစ်ဆင့် ဖြတ်သန်းသည်။",
    kpis: [
      { label: "Active Layer", value: "Hardware", tone: "accent" },
      { label: "Data Path", value: "Via RAM", tone: "accent" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "Driver issues safe hardware command" },
      { kind: "mod", symbol: "~", text: "Bits flow between peripheral & RAM" },
    ],
  },
  {
    shortLabel: "4 Return",
    tag: "USER MODE",
    tagTone: "ok",
    heading: "4. Result Returns to User Space",
    bodyMy:
      "Kernel သည် ရလဒ် data ကို user process ၏ memory space သို့ ကူးပေးပြီး CPU ကို user mode ပြန်ပြောင်းကာ process ကို ဆက်လက် run စေသည်။",
    kpis: [
      { label: "Active Layer", value: "User Space", tone: "ok" },
      { label: "CPU Mode", value: "User Mode", tone: "ok" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "Syscall returns result to user process" },
      { kind: "mod", symbol: "~", text: "Process resumes in restricted user mode" },
    ],
    callout: {
      tone: "good-to-know",
      label: "Why This Boundary Matters",
      textMy:
        "User process တစ်ခု bug ကြောင့် crash ဖြစ်လျှင်လည်း kernel က ထို process ကိုသာ ရှင်းထုတ်နိုင်ပြီး ကျန် system တစ်ခုလုံး ဆက်လက်အလုပ်လုပ်နိုင်သည်။",
    },
  },
];

export function KernelStackBlocks() {
  return (
    <div data-testid="scene-kernel-stack-blocks">
      <DiagramStage
        title="Linux Three-Layer Request Flow"
        sectionRef="1.1"
        steps={KERNEL_STACK_STEPS}
        legend={[
          "● Green: user space (restricted)",
          "● Blue: kernel mode / hardware active",
        ]}
        renderDiagram={(stepIdx) => {
          const userActive = stepIdx === 0 || stepIdx === 3;
          const kernelActive = stepIdx === 1;
          const hwActive = stepIdx === 2;
          const down1 = stepIdx === 0;
          const down2 = stepIdx === 1;
          const up2 = stepIdx === 2;
          const up1 = stepIdx === 3;

          return (
            <svg viewBox="0 0 660 250" role="img" aria-label="Linux three-layer request flow diagram">
              {/* User Space Block */}
              <rect x="66" y="18" width="430" height="58" rx="10" fill="var(--bg-3)" />
              <rect
                x="60"
                y="12"
                width="430"
                height="58"
                rx="10"
                fill={userActive ? "var(--ok-soft)" : "var(--bg)"}
                stroke={userActive ? "var(--ok)" : "var(--fg)"}
                strokeWidth={userActive ? 2 : 1.4}
              />
              <text x="80" y="36" fill={userActive ? "var(--ok)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="13" fontWeight="600">
                USER SPACE (User Mode)
              </text>
              <text x="80" y="55" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">
                Shell · Web Server · GUI · Applications (restricted memory)
              </text>

              {/* Kernel Block */}
              <rect x="66" y="100" width="430" height="58" rx="10" fill="var(--bg-3)" />
              <rect
                x="60"
                y="94"
                width="430"
                height="58"
                rx="10"
                fill={kernelActive ? "var(--accent-soft)" : "var(--bg)"}
                stroke={kernelActive ? "var(--accent)" : "var(--fg)"}
                strokeWidth={kernelActive ? 2 : 1.4}
              />
              <text x="80" y="118" fill={kernelActive ? "var(--accent)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="13" fontWeight="600">
                LINUX KERNEL (Kernel Mode)
              </text>
              <text x="80" y="137" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">
                Process Mgmt · Memory Mgmt · Device Drivers · Syscalls
              </text>

              {/* Hardware Block */}
              <rect x="66" y="182" width="430" height="54" rx="10" fill="var(--bg-3)" />
              <rect
                x="60"
                y="176"
                width="430"
                height="54"
                rx="10"
                fill={hwActive ? "var(--accent-soft)" : "var(--bg)"}
                stroke={hwActive ? "var(--accent)" : "var(--fg)"}
                strokeWidth={hwActive ? 2 : 1.4}
              />
              <text x="80" y="200" fill={hwActive ? "var(--accent)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="13" fontWeight="600">
                HARDWARE (Physical Resources)
              </text>
              <text x="80" y="218" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">
                CPU · Main Memory (RAM) · Disks · Network Interfaces
              </text>

              {/* Syscall Boundary Callout Box */}
              <rect x="524" y="64" width="118" height="44" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
              <text x="583" y="83" textAnchor="middle" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">
                BOUNDARY
              </text>
              <text x="583" y="99" textAnchor="middle" fill="var(--accent)" fontFamily="var(--mono)" fontSize="11" fontWeight="600">
                syscall()
              </text>
              <line x1="490" y1="84" x2="524" y2="84" stroke="var(--line)" strokeDasharray="4 3" />

              {/* Down arrows */}
              <line x1="220" y1="70" x2="220" y2="94" stroke={down1 ? "var(--accent)" : "var(--line)"} strokeWidth={down1 ? 2.5 : 1.4} />
              <polygon points="215,87 225,87 220,94" fill={down1 ? "var(--accent)" : "var(--line)"} />
              <line x1="220" y1="152" x2="220" y2="176" stroke={down2 ? "var(--accent)" : "var(--line)"} strokeWidth={down2 ? 2.5 : 1.4} />
              <polygon points="215,169 225,169 220,176" fill={down2 ? "var(--accent)" : "var(--line)"} />

              {/* Up arrows */}
              <line x1="330" y1="176" x2="330" y2="152" stroke={up2 ? "var(--ok)" : "var(--line)"} strokeWidth={up2 ? 2.5 : 1.4} />
              <polygon points="325,159 335,159 330,152" fill={up2 ? "var(--ok)" : "var(--line)"} />
              <line x1="330" y1="94" x2="330" y2="70" stroke={up1 ? "var(--ok)" : "var(--line)"} strokeWidth={up1 ? 2.5 : 1.4} />
              <polygon points="325,77 335,77 330,70" fill={up1 ? "var(--ok)" : "var(--line)"} />
            </svg>
          );
        }}
      />
    </div>
  );
}

const CONTEXT_SWITCH_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Proc A",
    tag: "USER MODE",
    tagTone: "ok",
    heading: "1. Process A Running",
    bodyMy:
      "CPU သည် Process A ၏ user-space instruction များကို ၎င်း၏ time slice အတွင်း run နေသည်။ Single-core CPU တွင် တစ်ချိန်တည်း process တစ်ခုသာ အမှန်တကယ် run နိုင်သည်။",
    kpis: [
      { label: "CPU Mode", value: "User Mode", tone: "ok" },
      { label: "Active", value: "Process A", tone: "ok" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Process A owns CPU registers & MMU map" }],
  },
  {
    shortLabel: "2 Timer IRQ",
    tag: "TRAP",
    tagTone: "accent",
    heading: "2. Hardware Timer Interrupt",
    bodyMy:
      "Time slice ကုန်ဆုံးသဖြင့် CPU hardware ၏ internal timer က Process A ကို ကြားဖြတ် (interrupt) ပြီး kernel mode သို့ ပြောင်းကာ control ကို kernel လက်ထဲ ပြန်အပ်သည်။",
    kpis: [
      { label: "CPU Mode", value: "Kernel Mode", tone: "accent" },
      { label: "Active", value: "Timer IRQ", tone: "accent" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "CPU switches User Mode -> Kernel Mode" }],
  },
  {
    shortLabel: "3 Save & I/O",
    tag: "KERNEL",
    tagTone: "accent",
    heading: "3. Save Context A & Run Kernel Tasks",
    bodyMy:
      "Kernel သည် Process A ကို နောက်တစ်ကြိမ် ပြန်စနိုင်ရန် CPU/memory state ကို သိမ်းဆည်းပြီး ပြီးခဲ့သော time slice အတွင်း တက်လာသည့် pending I/O စသော kernel tasks များကို လုပ်ဆောင်သည်။",
    kpis: [
      { label: "CPU Mode", value: "Kernel Mode", tone: "accent" },
      { label: "Action", value: "save(A) + I/O" },
    ],
    diffs: [
      { kind: "mod", symbol: "~", text: "Process A registers & state saved" },
      { kind: "add", symbol: "+", text: "Pending kernel I/O tasks collected" },
    ],
  },
  {
    shortLabel: "4 Schedule",
    tag: "KERNEL",
    tagTone: "accent",
    heading: "4. Scheduler Picks Process B",
    bodyMy:
      "Kernel scheduler သည် run ရန် အသင့်ဖြစ်နေသော (ready) process စာရင်းကို စစ်ဆေးပြီး နောက်ထပ် CPU သုံးမည့် Process B ကို ရွေးချယ်သည်။",
    kpis: [
      { label: "CPU Mode", value: "Kernel Mode", tone: "accent" },
      { label: "Next", value: "Process B", tone: "accent" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Scheduler selects Process B from ready list" }],
  },
  {
    shortLabel: "5 Prep B",
    tag: "MMU SWAP",
    tagTone: "accent",
    heading: "5. Prepare Memory, CPU & Time Slice",
    bodyMy:
      "Kernel သည် Process B အတွက် MMU page table (memory map) နှင့် CPU registers ကို ပြင်ဆင်ပြီး CPU ကို Process B ၏ time slice ကြာချိန် သတ်မှတ်ပေးသည်။",
    kpis: [
      { label: "CPU Mode", value: "Kernel Mode", tone: "accent" },
      { label: "MMU", value: "B Page Table", tone: "accent" },
    ],
    diffs: [
      { kind: "mod", symbol: "~", text: "MMU page table switched A -> B" },
      { kind: "add", symbol: "+", text: "Timer armed with B's time slice" },
    ],
  },
  {
    shortLabel: "6 Proc B",
    tag: "USER MODE",
    tagTone: "ok",
    heading: "6. Return to User Mode (Process B)",
    bodyMy:
      "Kernel သည် CPU ကို user mode သို့ ပြန်ပြောင်းပြီး Process B ကို control လွှဲပေးသည်။ ဤလုပ်ငန်းစဉ် မြန်ဆန်လွန်း၍ လူမျက်စိတွင် multitasking အဖြစ် တစ်ပြိုင်နက် run နေသလို မြင်ရသည်။",
    kpis: [
      { label: "CPU Mode", value: "User Mode", tone: "ok" },
      { label: "Active", value: "Process B", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Context switch complete — Process B running" }],
    callout: {
      tone: "good-to-know",
      label: "When Does the Kernel Run?",
      textMy:
        "Kernel သည် အမြဲတမ်း သီးခြား CPU တစ်လုံးယူထားသည်မဟုတ် — process time slice တစ်ခုနှင့်တစ်ခုကြား context switch အချိန်တွင် run ခြင်းဖြစ်သည်။",
    },
  },
];

export function ContextSwitchTimeline() {
  return (
    <div data-testid="scene-context-switch">
      <DiagramStage
        title="Context Switch Timeline"
        sectionRef="1.3.1"
        steps={CONTEXT_SWITCH_STEPS}
        legend={[
          "● Green: running in user mode",
          "● Blue: kernel scheduler / MMU active",
        ]}
        renderDiagram={(stepIdx) => {
          const inKernel = stepIdx >= 1 && stepIdx <= 4;
          const aRunning = stepIdx === 0;
          const bRunning = stepIdx === 5;
          return (
            <svg viewBox="0 0 660 210" role="img" aria-label="Context switch architectural block diagram">
              {/* CPU Core Block */}
              <rect x="24" y="24" width="210" height="72" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="18" width="210" height="72" rx="10" fill="var(--bg)" stroke={inKernel ? "var(--accent)" : "var(--ok)"} strokeWidth="1.8" />
              <text x="34" y="42" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">CPU CORE</text>
              <text x="34" y="68" fill="var(--fg)" fontFamily="var(--mono)" fontSize="13" fontWeight="600">
                {aRunning ? "Process A (User)" : bRunning ? "Process B (User)" : "Kernel Mode"}
              </text>

              {/* Kernel Scheduler Block */}
              <rect x="24" y="122" width="210" height="68" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="116" width="210" height="68" rx="10" fill={inKernel ? "var(--accent-soft)" : "var(--bg)"} stroke={inKernel ? "var(--accent)" : "var(--line)"} strokeWidth="1.6" />
              <text x="34" y="140" fill="var(--accent)" fontFamily="var(--mono)" fontSize="10.5" fontWeight="600">KERNEL SCHEDULER</text>
              <text x="34" y="164" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12">
                {stepIdx === 0 || stepIdx === 5 ? "idle" : stepIdx === 1 ? "timer interrupt" : stepIdx === 2 ? "save A + pending I/O" : stepIdx === 3 ? "pick Process B" : "swap MMU + arm timer"}
              </text>

              {/* Process A Block */}
              <rect x="290" y="26" width="160" height="158" rx="10" fill="var(--bg-3)" />
              <rect x="284" y="20" width="160" height="158" rx="10" fill={aRunning ? "var(--ok-soft)" : "var(--bg)"} stroke={aRunning ? "var(--ok)" : stepIdx === 2 ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="300" y="46" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12.5" fontWeight="600">Process A</text>
              <rect x="300" y="64" width="128" height="30" rx="6" fill="var(--bg-2)" stroke="var(--line)" />
              <text x="312" y="83" fill={aRunning ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {aRunning ? "RUNNING" : stepIdx >= 2 ? "SAVED" : "PREEMPTED"}
              </text>
              <text x="300" y="126" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">regs + page table A</text>

              {/* Process B Block */}
              <rect x="484" y="26" width="160" height="158" rx="10" fill="var(--bg-3)" />
              <rect x="478" y="20" width="160" height="158" rx="10" fill={bRunning ? "var(--ok-soft)" : "var(--bg)"} stroke={bRunning ? "var(--ok)" : stepIdx >= 3 && stepIdx <= 4 ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="494" y="46" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12.5" fontWeight="600">Process B</text>
              <rect x="494" y="64" width="128" height="30" rx="6" fill="var(--bg-2)" stroke="var(--line)" />
              <text x="506" y="83" fill={bRunning ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {bRunning ? "RUNNING" : stepIdx === 4 ? "RESTORING" : "READY"}
              </text>
              <text x="494" y="126" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">regs + page table B</text>
            </svg>
          );
        }}
      />
    </div>
  );
}

const MMU_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Virtual Addr",
    tag: "PROCESS",
    tagTone: "accent",
    heading: "1. Process Accesses Virtual Address",
    bodyMy:
      "User process သည် physical RAM address ကို တိုက်ရိုက်မသိဘဲ ကိုယ်ပိုင်စက်တစ်လုံးလုံး ပိုင်ဆိုင်ထားသလို virtual address (`0x0040A0`) ကိုသာ အသုံးပြုသည်။",
    kpis: [
      { label: "Virtual Addr", value: "0x0040A0", tone: "accent" },
      { label: "Physical Addr", value: "hidden" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Process reads VA 0x0040A0" }],
  },
  {
    shortLabel: "2 MMU Intercept",
    tag: "CPU MMU",
    tagTone: "accent",
    heading: "2. Hardware MMU Intercepts Access",
    bodyMy:
      "CPU အတွင်းရှိ Memory Management Unit (MMU) က memory access ကို ကြားဖြတ်ဖမ်းယူပြီး kernel ပြင်ဆင်ထားသော လက်ရှိ process ၏ page table တွင် ရှာဖွေသည်။",
    kpis: [
      { label: "Virtual Addr", value: "0x0040A0", tone: "accent" },
      { label: "MMU", value: "Lookup", tone: "accent" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "MMU checks page table permissions (R/W/X)" }],
  },
  {
    shortLabel: "3 Page Table",
    tag: "TRANSLATE",
    tagTone: "ok",
    heading: "3. Page Table Maps Virtual -> Physical",
    bodyMy:
      "Page table entry က virtual page ကို physical RAM frame (`0x1F20A0`) သို့ ဘာသာပြန်ပေးသည်။ Read-only page သို့မဟုတ် အခြား process ၏ private memory ကို ကျော်ထိခွင့်မပြုပါ။",
    kpis: [
      { label: "Virtual", value: "0x0040A0" },
      { label: "Physical", value: "0x1F20A0", tone: "ok" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "PTE maps 0x0040A0 -> 0x1F20A0" },
      { kind: "mod", symbol: "~", text: "Isolation & read-only rules enforced" },
    ],
  },
  {
    shortLabel: "4 RAM Access",
    tag: "SAFE I/O",
    tagTone: "ok",
    heading: "4. Physical RAM Safely Accessed",
    bodyMy:
      "MMU သည် ဘာသာပြန်ပြီးသော physical RAM address မှ data ကို ဖတ်/ရေးပေးသည်။ Context switch လုပ်တိုင်း kernel က page table map ကို process အသစ်အတွက် ပြောင်းပေးရသည်။",
    kpis: [
      { label: "Physical", value: "0x1F20A0", tone: "ok" },
      { label: "Isolation", value: "Protected", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "RAM read/write completes safely" }],
  },
];

export function MMUTranslation() {
  return (
    <div data-testid="scene-mmu-translation">
      <DiagramStage
        title="MMU & Virtual Memory Translation"
        sectionRef="1.3.2"
        steps={MMU_STEPS}
        legend={[
          "● Blue: address lookup in flight",
          "● Green: verified physical RAM translation",
        ]}
        renderDiagram={(stepIdx) => {
          const hit = stepIdx >= 2;
          const ramHit = stepIdx === 3;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="MMU virtual to physical translation block diagram">
              {/* Process Block */}
              <rect x="24" y="42" width="166" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="36" width="166" height="106" rx="10" fill="var(--bg)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="34" y="62" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">USER PROCESS</text>
              <text x="34" y="88" fill="var(--accent)" fontFamily="var(--mono)" fontSize="14" fontWeight="600">0x0040A0</text>
              <text x="34" y="114" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">virtual address</text>

              {/* Arrow 1 */}
              <line x1="184" y1="89" x2="236" y2="89" stroke="var(--accent)" strokeWidth="2" />
              <polygon points="229,84 229,94 236,89" fill="var(--accent)" />

              {/* MMU + Page Table Block */}
              <rect x="242" y="32" width="188" height="126" rx="10" fill="var(--bg-3)" />
              <rect
                x="236"
                y="26"
                width="188"
                height="126"
                rx="10"
                fill={hit ? "var(--ok-soft)" : stepIdx === 1 ? "var(--accent-soft)" : "var(--bg)"}
                stroke={hit ? "var(--ok)" : "var(--accent)"}
                strokeWidth="1.8"
              />
              <text x="252" y="52" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">MMU + PAGE TABLE</text>
              <rect x="252" y="66" width="156" height="32" rx="6" fill="var(--bg)" stroke="var(--line)" />
              <text x="262" y="86" fill={hit ? "var(--ok)" : "var(--accent)"} fontFamily="var(--mono)" fontSize="11">
                {hit ? "0x0040 -> 0x1F20" : stepIdx === 1 ? "searching PTE..." : "kernel-managed"}
              </text>
              <text x="252" y="122" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">private / shared / RO</text>

              {/* Arrow 2 */}
              <line x1="424" y1="89" x2="476" y2="89" stroke={hit ? "var(--ok)" : "var(--line)"} strokeWidth={hit ? 2.2 : 1.5} />
              <polygon points="469,84 469,94 476,89" fill={hit ? "var(--ok)" : "var(--line)"} />

              {/* Physical RAM Block */}
              <rect x="482" y="42" width="160" height="106" rx="10" fill="var(--bg-3)" />
              <rect
                x="476"
                y="36"
                width="160"
                height="106"
                rx="10"
                fill={ramHit ? "var(--ok-soft)" : "var(--bg)"}
                stroke={hit ? "var(--ok)" : "var(--fg)"}
                strokeWidth={hit ? 1.8 : 1.4}
              />
              <text x="492" y="62" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">PHYSICAL RAM</text>
              <text x="492" y="88" fill={hit ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="14" fontWeight="600">
                {hit ? "0x1F20A0" : "?"}
              </text>
              <text x="492" y="114" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">
                {ramHit ? "bits read / written" : "hardware frame"}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

const FORK_EXEC_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Command",
    tag: "SHELL",
    tagTone: "accent",
    heading: "1. Shell Receives Command (`ls`)",
    bodyMy:
      "Terminal ထဲတွင် user က `ls` ဟု ရိုက်ထည့်လိုက်သောအခါ shell (parent process, PID 1200) က command ကို လက်ခံပြီး process အသစ် စတင်ရန် ပြင်ဆင်သည်။",
    kpis: [
      { label: "Parent", value: "bash (1200)", tone: "accent" },
      { label: "Child", value: "none" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "User enters `ls` at shell prompt" }],
  },
  {
    shortLabel: "2 fork()",
    tag: "SYSCALL",
    tagTone: "accent",
    heading: "2. Shell Calls `fork()`",
    bodyMy:
      "Shell သည် `fork()` system call ကို ခေါ်သည်။ Kernel က shell နှင့် အတူတူနီးပါး copy ဖြစ်သော child process (PID 1201) ကို ဖန်တီးပေးသည်။ (`init` မှလွဲ၍ user process အားလုံး `fork()` ဖြင့် စတင်သည်။)",
    kpis: [
      { label: "Syscall", value: "fork()", tone: "accent" },
      { label: "Child", value: "bash copy (1201)", tone: "accent" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Kernel clones shell -> PID 1201" }],
  },
  {
    shortLabel: "3 exec(ls)",
    tag: "SYSCALL",
    tagTone: "accent",
    heading: "3. Child Calls `exec(ls)`",
    bodyMy:
      "Child process သည် `exec()` (exec family syscall) ကို ခေါ်၍ မိမိ၏ process image ကို `/usr/bin/ls` program အသစ်ဖြင့် အစားထိုး run စေသည်။ Parent shell က စောင့်နေသည်။",
    kpis: [
      { label: "Syscall", value: "exec(ls)", tone: "accent" },
      { label: "PID 1201", value: "becomes ls", tone: "ok" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "PID 1201 image replaced with /usr/bin/ls" }],
  },
  {
    shortLabel: "4 ls Runs",
    tag: "USER MODE",
    tagTone: "ok",
    heading: "4. `ls` Executes & Exits",
    bodyMy:
      "`ls` process သည် directory ကို ဖတ်ရန် syscalls များသုံးပြီး output ပြသကာ exit ဖြစ်သွားသည်။ ထို့နောက် parent shell က control ပြန်ရပြီး prompt အသစ် ပြန်ပေါ်လာသည်။",
    kpis: [
      { label: "PID 1201", value: "exited (0)", tone: "ok" },
      { label: "Parent", value: "prompt ready", tone: "ok" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "ls prints directory listing & exits" },
      { kind: "mod", symbol: "~", text: "Shell resumes waiting for next command" },
    ],
  },
];

export function ForkExecFlow() {
  return (
    <div data-testid="scene-fork-exec">
      <DiagramStage
        title="How a New Process Starts: fork() + exec()"
        sectionRef="1.3.4"
        steps={FORK_EXEC_STEPS}
        legend={[
          "● Blue: syscall transition (fork / exec)",
          "● Green: running / completed program",
        ]}
        renderDiagram={(stepIdx) => {
          const forked = stepIdx >= 1;
          const execed = stepIdx >= 2;
          const done = stepIdx === 3;
          return (
            <svg viewBox="0 0 660 200" role="img" aria-label="fork and exec process creation block diagram">
              {/* Parent Shell */}
              <rect x="24" y="64" width="160" height="82" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="58" width="160" height="82" rx="10" fill={stepIdx === 0 || done ? "var(--ok-soft)" : "var(--bg)"} stroke={stepIdx === 0 || done ? "var(--ok)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="34" y="84" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12.5" fontWeight="600">shell (bash)</text>
              <text x="34" y="106" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">PID 1200</text>
              <text x="34" y="126" fill="var(--accent)" fontFamily="var(--mono)" fontSize="10.5">
                {stepIdx === 0 ? "reads `ls`" : done ? "prompt returns" : "waiting..."}
              </text>

              {/* Fork Arrow */}
              <line x1="178" y1="86" x2="246" y2="56" stroke={forked ? "var(--accent)" : "var(--line)"} strokeWidth={forked ? 2 : 1.4} />
              <text x="190" y="58" fill={forked ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10.5">fork()</text>

              {/* Child Copy */}
              <rect x="252" y="24" width="168" height="74" rx="10" fill="var(--bg-3)" />
              <rect x="246" y="18" width="168" height="74" rx="10" fill={stepIdx === 1 ? "var(--accent-soft)" : "var(--bg)"} stroke={forked ? "var(--accent)" : "var(--line)"} strokeWidth={forked ? 1.8 : 1.2} />
              <text x="262" y="44" fill={forked ? "var(--fg)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="12" fontWeight="600">copy of shell</text>
              <text x="262" y="64" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">PID 1201 (child)</text>
              <text x="262" y="80" fill="var(--accent)" fontFamily="var(--mono)" fontSize="10">
                {stepIdx === 1 ? "cloned state" : execed ? "replaced" : "—"}
              </text>

              {/* Exec Arrow */}
              <line x1="414" y1="55" x2="474" y2="55" stroke={execed ? "var(--accent)" : "var(--line)"} strokeWidth={execed ? 2 : 1.4} />
              <text x="420" y="44" fill={execed ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10.5">exec(ls)</text>

              {/* ls Process */}
              <rect x="480" y="24" width="160" height="74" rx="10" fill="var(--bg-3)" />
              <rect x="474" y="18" width="160" height="74" rx="10" fill={execed ? "var(--ok-soft)" : "var(--bg)"} stroke={execed ? "var(--ok)" : "var(--line)"} strokeWidth={execed ? 1.8 : 1.2} />
              <text x="490" y="44" fill={execed ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="12.5" fontWeight="600">/usr/bin/ls</text>
              <text x="490" y="64" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">same PID 1201</text>
              <text x="490" y="80" fill="var(--ok)" fontFamily="var(--mono)" fontSize="10">
                {stepIdx === 2 ? "loaded & running" : done ? "exited (0)" : "—"}
              </text>

              {/* Return arrow */}
              <path
                d="M 554 92 L 554 156 L 98 156 L 98 140"
                fill="none"
                stroke={done ? "var(--ok)" : "var(--line)"}
                strokeWidth={done ? 2 : 1.2}
                strokeDasharray={done ? undefined : "5 5"}
              />
              <text x="330" y="172" textAnchor="middle" fill={done ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10.5">
                {done ? "exit status returned -> shell prompt ready" : "child exit status -> parent"}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

const USER_SPACE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Basic Svcs",
    tag: "BOTTOM",
    tagTone: "accent",
    heading: "1. Basic Low-Level Services",
    bodyMy:
      "Kernel နှင့် အနီးဆုံး user-space အလွှာတွင် အလုပ်တစ်ခုတည်းကို တိတိကျကျလုပ်သော သေးငယ်သည့် services များ (ဥပမာ diagnostic logging / syslog, network configuration, communication bus) ရှိသည်။",
    kpis: [
      { label: "Tier", value: "Basic Services", tone: "accent" },
      { label: "Mode", value: "User Mode" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Logging, D-Bus, Network config closest to kernel" }],
  },
  {
    shortLabel: "2 Utility Svcs",
    tag: "MIDDLE",
    tagTone: "accent",
    heading: "2. Middle-Level Utility & Server Components",
    bodyMy:
      "အလယ်အလွှာတွင် mail, print, database, DNS name caching server ကဲ့သို့ ပိုကြီးသော service components များ ရှိသည်။ အပေါ်အလွှာ applications များက ဤ components များကို မှီခိုအသုံးပြုကြသည်။",
    kpis: [
      { label: "Tier", value: "Utility / Servers", tone: "accent" },
      { label: "Examples", value: "DNS / Mail / DB" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Higher components call same or lower tier" }],
  },
  {
    shortLabel: "3 User Apps",
    tag: "TOP",
    tagTone: "ok",
    heading: "3. Top-Level User Applications",
    bodyMy:
      "အပေါ်ဆုံးအလွှာတွင် user ကိုယ်တိုင် တိုက်ရိုက်ထိတွေ့သုံးစွဲသော GUI, Web Browser, Shell, Editor စသည့် complex applications များ ရှိသည်။",
    kpis: [
      { label: "Tier", value: "User Applications", tone: "ok" },
      { label: "Mode", value: "User Mode", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Web browser relies on DNS cache & network" }],
  },
  {
    shortLabel: "4 No Strict Rules",
    tag: "REALITY",
    tagTone: "accent",
    heading: "4. No Strict Rules in User Space",
    bodyMy:
      "Kernel အမြင်တွင် user processes အားလုံးသည် တန်းတူဖြစ်သည်။ User space တွင် တင်းကျပ်သော hierarchy rule မရှိ — ဥပမာ program အများစုက syslog ကို သုံးသော်လည်း အချို့က ကိုယ်တိုင် logfile ရေးကြသည်။",
    kpis: [
      { label: "Kernel View", value: "All Equal", tone: "accent" },
      { label: "root Mode", value: "Still User Mode", tone: "ok" },
    ],
    diffs: [
      { kind: "mod", symbol: "~", text: "Service tiers are a mental model, not a hard wall" },
      { kind: "add", symbol: "+", text: "Even root (UID 0) runs in user mode" },
    ],
  },
];

export function UserSpaceLayers() {
  return (
    <div data-testid="scene-user-space-layers">
      <DiagramStage
        title="User-Space Service Tiers & Interactions"
        sectionRef="1.4"
        steps={USER_SPACE_STEPS}
        legend={[
          "● Green: user-facing applications",
          "● Blue: supporting user-space services",
        ]}
        renderDiagram={(stepIdx) => {
          const topOn = stepIdx === 2 || stepIdx === 3;
          const midOn = stepIdx === 1 || stepIdx === 3;
          const botOn = stepIdx === 0 || stepIdx === 3;
          return (
            <svg viewBox="0 0 660 220" role="img" aria-label="User space service tiers diagram">
              {/* Top Tier */}
              <rect x="34" y="20" width="596" height="52" rx="10" fill="var(--bg-3)" />
              <rect x="28" y="14" width="596" height="52" rx="10" fill={topOn ? "var(--ok-soft)" : "var(--bg)"} stroke={topOn ? "var(--ok)" : "var(--fg)"} strokeWidth={topOn ? 1.8 : 1.3} />
              <text x="46" y="36" fill={topOn ? "var(--ok)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">TOP: USER APPLICATIONS</text>
              <text x="46" y="54" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">User Interface (GUI)  ·  Web Browser  ·  Shell</text>

              {/* Middle Tier */}
              <rect x="34" y="88" width="596" height="52" rx="10" fill="var(--bg-3)" />
              <rect x="28" y="82" width="596" height="52" rx="10" fill={midOn ? "var(--accent-soft)" : "var(--bg)"} stroke={midOn ? "var(--accent)" : "var(--fg)"} strokeWidth={midOn ? 1.8 : 1.3} />
              <text x="46" y="104" fill={midOn ? "var(--accent)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">MIDDLE: UTILITY & SERVER COMPONENTS</text>
              <text x="46" y="122" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">DNS Name Caching  ·  Mail / Print  ·  Web / DB Servers</text>

              {/* Bottom Tier */}
              <rect x="34" y="156" width="596" height="52" rx="10" fill="var(--bg-3)" />
              <rect x="28" y="150" width="596" height="52" rx="10" fill={botOn ? "var(--accent-soft)" : "var(--bg)"} stroke={botOn ? "var(--accent)" : "var(--fg)"} strokeWidth={botOn ? 1.8 : 1.3} />
              <text x="46" y="172" fill={botOn ? "var(--accent)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">BOTTOM: BASIC LOW-LEVEL SERVICES</text>
              <text x="46" y="190" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">Diagnostic Logging (syslog)  ·  Network Config  ·  Communication Bus</text>
            </svg>
          );
        }}
      />
    </div>
  );
}
