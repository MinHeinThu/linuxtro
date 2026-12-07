import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";
import { StepPlayer } from "../../engine/StepPlayer";

const CONTEXT_SWITCH_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Proc A",
    tag: "USER MODE",
    tagTone: "ok",
    heading: "1. Process A Running",
    bodyMy: "CPU သည် Process A ၏ user-space instruction များကို time slice အတွင်း run နေသည်။",
    kpis: [
      { label: "CPU Mode", value: "User Mode", tone: "ok" },
      { label: "Active", value: "Process A", tone: "ok" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Process A owns CPU registers & MMU" }],
  },
  {
    shortLabel: "2 Timer IRQ",
    tag: "TRAP",
    tagTone: "accent",
    heading: "2. Hardware Timer Interrupt",
    bodyMy: "Time slice ကုန်ဆုံးသဖြင့် hardware timer interrupt က CPU ကို kernel mode သို့ ပြောင်းပေးသည်။",
    kpis: [
      { label: "CPU Mode", value: "Kernel Mode", tone: "accent" },
      { label: "Active", value: "Trap Handler", tone: "accent" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "CPU switches Ring 3 -> Ring 0 (kernel)" }],
  },
  {
    shortLabel: "3 Save A",
    tag: "KERNEL",
    tagTone: "accent",
    heading: "3. Save Process A Context",
    bodyMy: "Kernel သည် Process A ၏ CPU registers နှင့် instruction pointer ကို memory ထဲ သိမ်းဆည်းသည်။",
    kpis: [
      { label: "CPU Mode", value: "Kernel Mode", tone: "accent" },
      { label: "Action", value: "save regs(A)" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Process A state -> saved / paused" }],
  },
  {
    shortLabel: "4 Schedule",
    tag: "KERNEL",
    tagTone: "accent",
    heading: "4. Scheduler Picks Process B",
    bodyMy: "Kernel scheduler သည် run queue မှ နောက်ထပ် run မည့် Process B ကို ရွေးချယ်သည်။",
    kpis: [
      { label: "CPU Mode", value: "Kernel Mode", tone: "accent" },
      { label: "Next", value: "Process B", tone: "accent" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Scheduler selects Process B" }],
  },
  {
    shortLabel: "5 Restore B",
    tag: "MMU SWAP",
    tagTone: "accent",
    heading: "5. Restore Context & Page Table",
    bodyMy: "Kernel သည် Process B ၏ registers ကို ပြန်ထည့်ပြီး MMU page table ကို B အတွက် ပြောင်းပေးသည်။",
    kpis: [
      { label: "CPU Mode", value: "Kernel Mode", tone: "accent" },
      { label: "MMU", value: "B Page Table", tone: "accent" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Virtual memory map switched to B" }],
  },
  {
    shortLabel: "6 Proc B",
    tag: "USER MODE",
    tagTone: "ok",
    heading: "6. Return to User Mode (Process B)",
    bodyMy: "Kernel သည် user mode သို့ ပြန်ပြောင်းပြီး Process B ကို ၎င်း၏ time slice အတွင်း run စေသည်။",
    kpis: [
      { label: "CPU Mode", value: "User Mode", tone: "ok" },
      { label: "Active", value: "Process B", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Context switch complete — Process B running" }],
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
                {aRunning ? "Process A (User)" : bRunning ? "Process B (User)" : "Kernel Mode (Ring 0)"}
              </text>

              {/* Kernel Scheduler Block */}
              <rect x="24" y="122" width="210" height="68" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="116" width="210" height="68" rx="10" fill={inKernel ? "var(--accent-soft)" : "var(--bg)"} stroke={inKernel ? "var(--accent)" : "var(--line)"} strokeWidth="1.6" />
              <text x="34" y="140" fill="var(--accent)" fontFamily="var(--mono)" fontSize="10.5" fontWeight="600">KERNEL SCHEDULER</text>
              <text x="34" y="164" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12">
                {stepIdx === 0 || stepIdx === 5 ? "idle" : stepIdx === 1 ? "timer interrupt" : stepIdx === 2 ? "save A regs" : stepIdx === 3 ? "pick Process B" : "restore B + MMU"}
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

export function ForkExecFlow() {
  const steps = [
    { title: "1. Shell waits for command", shell: "bash (PID 1200)", child: "none", ls: "not started", desc: "User က terminal တွင် `ls` ရိုက်လိုက်သောအခါ shell က command ကို လက်ခံသည်။", result: "Shell is parent process." },
    { title: "2. fork() syscall", shell: "bash (parent)", child: "bash copy (PID 1201)", ls: "not started", desc: "Shell က fork() ခေါ်၍ မိမိနှင့် ဆင်တူသော child process ကို ဖန်တီးစေသည်။", result: "Two processes exist briefly." },
    { title: "3. Child calls exec()", shell: "waiting", child: "execve(ls)", ls: "loading", desc: "Child process က execve() ဖြင့် `ls` program ကို load/run လုပ်ရန် kernel ကို တောင်းသည်။", result: "Child image replaced by ls." },
    { title: "4. ls runs in user space", shell: "waiting", child: "gone (replaced)", ls: "running", desc: "`ls` သည် user-space process အဖြစ် directory ကိုဖတ်ပြီး output ထုတ်သည် (syscalls အသုံးပြု).", result: "Command output produced." },
    { title: "5. ls exits, shell resumes", shell: "prompt returns", child: "-", ls: "exited", desc: "`ls` ပြီးဆုံးသော် shell က နောက် command ကို စောင့်သည်။", result: "Control returns to shell." },
  ];
  return (
    <div className="card" data-testid="scene-fork-exec">
      <h3 style={{ marginTop: 0 }}>fork() / exec() Flow (§1.3.4)</h3>
      <p className="scene-desc">Shell မှ command တစ်ခု run သည့်အခါ process အသစ်ကို မည်သို့ ဖန်တီးပြီး program အသစ်ဖြင့် အစားထိုးသလဲ</p>
      <StepPlayer totalSteps={steps.length} label="fork exec flow">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div>
              <div className="inode-walk-grid">
                <div className="iw-col"><div className="box-title">Shell</div><div className="mt-node active">{s.shell}</div></div>
                <div className="iw-col"><div className="box-title">Child process</div><div className={`mt-node ${s.child !== "none" && s.child !== "-" ? "active" : ""}`}>{s.child}</div></div>
                <div className="iw-col"><div className="box-title">Program: ls</div><div className={`mt-node ${s.ls.includes("run") || s.ls.includes("load") ? "active" : ""}`}>{s.ls}</div></div>
              </div>
              <div className="trace-panel"><strong>{s.title}</strong><div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div><div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>What changed: </span>{s.result}</div></div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}


export function MMUTranslation() {
  const steps = [
    { title: "1. Process uses virtual address", desc: "User process က memory ကို virtual address အဖြစ်သာ မြင်သည် (own private space လို ထင်ရ).", va: "0x0040A0", pa: "?", hit: false, result: "No direct physical access." },
    { title: "2. MMU intercepts access", desc: "CPU/MMU က virtual address access ကို ဖမ်းယူပြီး page table ကို ကြည့်ရန် ပြင်ဆင်သည်။", va: "0x0040A0", pa: "lookup...", hit: false, result: "Address translation required." },
    { title: "3. Page table maps VA -> PA", desc: "Kernel က ထိန်းထားသော page table entry က virtual page ကို physical frame သို့ mapping ပေးသည်။", va: "0x0040A0 (page)", pa: "0x1F20A0 (frame)", hit: true, result: "Mapping found." },
    { title: "4. Physical memory accessed", desc: "MMU က translated physical address ကိုသုံးပြီး RAM ကို ဖတ်/ရေးသည်။ Process က isolation ကို မချိုးဖောက်နိုင်။", va: "0x0040A0", pa: "0x1F20A0", hit: true, result: "Safe memory access completed." },
  ];
  return (
    <div className="card" data-testid="scene-mmu-translation">
      <h3 style={{ marginTop: 0 }}>MMU / Virtual Memory Translation (§1.3.2)</h3>
      <p className="scene-desc">Process ၏ virtual address ကို MMU + page table က physical RAM address သို့ ဘာကြောင့်/ဘယ်လို ပြောင်းပေးသလဲ</p>
      <StepPlayer totalSteps={steps.length} label="MMU translation">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div>
              <svg className="mount-svg" viewBox="0 0 760 170" role="img" aria-label="MMU translation">
                <rect x="30" y="45" width="170" height="80" rx="10" className="mt-box" style={{ stroke: "var(--accent)" }} />
                <text x="50" y="75" className="mt-title">Process (virtual)</text>
                <text x="50" y="102" className="mt-accent" style={{ fontSize: 13, fontFamily: "var(--mono)" }}>{s.va}</text>
                <line x1="200" y1="85" x2="290" y2="85" stroke="var(--line)" strokeWidth="2" />
                <rect x="290" y="35" width="180" height="100" rx="10" className="mt-box" style={{ stroke: s.hit ? "var(--ok)" : "var(--warn)" }} />
                <text x="315" y="65" className="mt-title">MMU + Page Table</text>
                <text x="315" y="92" className={s.hit ? "mt-ok" : "mt-muted"} style={{ fontSize: 12, fontFamily: "var(--mono)" }}>{s.hit ? "entry found" : "lookup / protect"}</text>
                <text x="315" y="114" className="mt-muted" style={{ fontSize: 11, fontFamily: "var(--mono)" }}>kernel-managed map</text>
                <line x1="470" y1="85" x2="560" y2="85" stroke={s.hit ? "var(--ok)" : "var(--line)"} strokeWidth="2" />
                <rect x="560" y="45" width="160" height="80" rx="10" className="mt-box" style={{ stroke: s.hit ? "var(--ok)" : "var(--line)" }} />
                <text x="585" y="75" className="mt-title">Physical RAM</text>
                <text x="585" y="102" className={s.hit ? "mt-ok" : "mt-muted"} style={{ fontSize: 13, fontFamily: "var(--mono)" }}>{s.pa}</text>
              </svg>
              <div className="trace-panel"><strong>{s.title}</strong><div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div><div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>What changed: </span>{s.result}</div></div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}
export function KernelStackBlocks() {
  const steps = [
    {
      title: "1. User process makes a request",
      desc: "User-space process (shell/app) က hardware ကို တိုက်ရိုက်မထိနိုင်။ ဖိုင်ဖတ်ခြင်း၊ process ဖန်တီးခြင်းလို လုပ်ဆောင်ချက်အတွက် kernel ကို syscall ဖြင့် တောင်းဆိုသည်။",
      active: "user",
      arrow: "down",
      note: "User mode -> kernel boundary",
    },
    {
      title: "2. Kernel handles the request",
      desc: "Kernel က request ကို စစ်ဆေးပြီး သက်ဆိုင်ရာ subsystem (process/memory/device driver) ကို သုံးကာ လိုအပ်သော resource ကို စီမံသည်။",
      active: "kernel",
      arrow: "down",
      note: "Kernel controls resources safely",
    },
    {
      title: "3. Hardware does the physical work",
      desc: "လိုအပ်ပါက kernel/driver က hardware (CPU/RAM/disk/NIC) ကို instruction ပေးသည်။ Hardware က physical operation ကို လုပ်ဆောင်ပေးသည်။",
      active: "hardware",
      arrow: "up",
      note: "Hardware performs real I/O/compute",
    },
    {
      title: "4. Result returns to user space",
      desc: "Kernel က ရလာဒ်ကို ပြန်စီစစ်ပြီး user process သို့ ပြန်ပို့သည်။ User process က ဆက်လက် run နိုင်သည်။",
      active: "user",
      arrow: "up",
      note: "Result back to user mode",
    },
  ];

  const block = (id: string, label: string, sub: string, y: number, active: string, tag: string) => {
    const isActive = active === id;
    return (
      <g>
        <rect x="120" y={y} width="470" height="82" rx="16" fill={isActive ? "#f2e3c8" : "#fcfaf6"} stroke={isActive ? "#8a5a2b" : "#cfc7ba"} strokeWidth={isActive ? 3 : 1.5} />
        <rect x="120" y={y} width="10" height="82" rx="6" fill={isActive ? "#8a5a2b" : "#d8d1c7"} />
        <text x="355" y={y + 34} textAnchor="middle" fontSize="24" fill="#1d1b18" fontFamily="Noto Sans Myanmar, sans-serif" fontWeight={isActive ? 700 : 500}>{label}</text>
        <text x="355" y={y + 60} textAnchor="middle" fontSize="13" fill="#5f5a53" fontFamily="Noto Sans Myanmar, sans-serif">{sub}</text>
        <rect x="610" y={y + 24} width="86" height="30" rx="999" fill={isActive ? "#fffaf2" : "#f3efe8"} stroke={isActive ? "#c89a67" : "#ddd5c8"} />
        <text x="653" y={y + 44} textAnchor="middle" fontSize="11" fill={isActive ? "#8a5a2b" : "#6a665f"} fontFamily="monospace">{tag}</text>
      </g>
    );
  };

  return (
    <div className="card" data-testid="scene-kernel-stack-blocks">
      <h3 style={{ marginTop: 0 }}>Kernel Stack Blocks (§1.1–1.4)</h3>
      <p className="scene-desc">Request တစ်ခုသည် User space → Kernel → Hardware သို့ ဘယ်လိုဖြတ်သန်းပြီး result ပြန်လာသလဲ (state change)</p>
      <StepPlayer totalSteps={steps.length} label="Kernel stack blocks">
        {({ currentStep }) => {
          const s = steps[currentStep];
          const yUser = 40;
          const yKernel = 145;
          const yHw = 250;
          const arrowDown = (x: number, y1: number, y2: number, active: boolean) => (
            <g opacity={active ? 1 : 0.25}>
              <line x1={x} y1={y1} x2={x} y2={y2} stroke={active ? "#8a5a2b" : "#9a948a"} strokeWidth={active ? 3 : 2} />
              <polygon points={`${x-6},${y2-8} ${x+6},${y2-8} ${x},${y2}`} fill={active ? "#8a5a2b" : "#9a948a"} />
            </g>
          );
          const arrowUp = (x: number, y1: number, y2: number, active: boolean) => (
            <g opacity={active ? 1 : 0.25}>
              <line x1={x} y1={y1} x2={x} y2={y2} stroke={active ? "#4f7a57" : "#9a948a"} strokeWidth={active ? 3 : 2} />
              <polygon points={`${x-6},${y2+8} ${x+6},${y2+8} ${x},${y2}`} fill={active ? "#4f7a57" : "#9a948a"} />
            </g>
          );
          return (
            <div>
              <svg className="mount-svg" viewBox="0 0 760 360" role="img" aria-label="Kernel stack block diagram" style={{ background: "#fffaf3" }}>
                <rect x="20" y="10" width="720" height="340" rx="16" fill="#fbf7f0" stroke="#ddd5c8" />
                {block("user", "User Space (user mode)", "apps / shell / tools / services", yUser, s.active, "USER")}
                {block("kernel", "Linux Kernel (kernel mode)", "process + memory + drivers + syscalls", yKernel, s.active, "KERNEL")}
                {block("hardware", "Hardware", "CPU • RAM • Disk • Network", yHw, s.active, "HW")}

                {arrowDown(320, yUser + 82, yKernel, s.active === "user" && s.arrow === "down")}
                {arrowDown(320, yKernel + 82, yHw, s.active === "kernel" && s.arrow === "down")}
                {arrowUp(390, yHw, yKernel + 82, s.active === "hardware" && s.arrow === "up")}
                {arrowUp(390, yKernel, yUser + 82, s.active === "user" && s.arrow === "up")}

                <text x="250" y="136" fontSize="12" fill={s.active==='user' && s.arrow==='down' ? '#8a5a2b' : '#8f8a82'} fontFamily="monospace">syscall/request</text>
                <text x="430" y="136" fontSize="12" fill={s.active==='user' && s.arrow==='up' ? '#4f7a57' : '#8f8a82'} fontFamily="monospace">return/result</text>

                <g>
                  <rect x="610" y="150" width="110" height="54" rx="10" fill="#f6efe3" stroke="#d8d1c7" />
                  <text x="665" y="172" textAnchor="middle" fontSize="11" fill="#6a665f" fontFamily="monospace">boundary</text>
                  <text x="665" y="190" textAnchor="middle" fontSize="11" fill="#8a5a2b" fontFamily="monospace">syscall</text>
                  <line x1="610" y1="177" x2="592" y2="177" stroke="#d8d1c7" />
                </g>
              </svg>
              <div className="trace-panel">
                <strong>{s.title}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div>
                <div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>State: </span>{s.note}</div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

export function UserSpaceLayers() {
  const steps = [
    { title: "1. Hardware base", desc: "CPU, RAM, disk, network devices သည် အောက်ခြေ physical resources ဖြစ်သည်။", active: "hardware" },
    { title: "2. Kernel in kernel mode", desc: "Kernel သည် hardware ကို စီမံပြီး process/memory/device/syscall interface ကို ပေးသည်။", active: "kernel" },
    { title: "3. Low-level services", desc: "Logging, udev, network config, small daemons စသည့် basic services များ run နိုင်သည်။", active: "services" },
    { title: "4. User applications", desc: "Shell, GUI, browser, editor စသည့် user-facing processes များသည် user space တွင် run သည်။", active: "apps" },
    { title: "5. Users and permissions", desc: "Process တိုင်းတွင် owner (UID) ရှိပြီး root က အခွင့်အရေးများသော်လည်း user mode တွင်ပဲ run သည်။", active: "users" },
  ];
  const item = (name: string, label: string, active: string) => <div className={`mt-node ${active===name?"active":""}`} style={{ marginTop: 8 }}>{label}</div>;
  return (
    <div className="card" data-testid="scene-user-space-layers">
      <h3 style={{ marginTop: 0 }}>Linux Layers & User Space (§1.1, §1.4, §1.5)</h3>
      <p className="scene-desc">Hardware → Kernel → Services/Applications အလွှာများနှင့် user/root boundary ကို မြင်ရန်</p>
      <StepPlayer totalSteps={steps.length} label="User space layers">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div>
              <div className="iw-col">
                {item("apps", "User applications (shell, GUI, browser)", s.active)}
                {item("services", "Basic services (logging, network, daemons)", s.active)}
                {item("kernel", "Linux Kernel (kernel mode, kernel space)", s.active)}
                {item("hardware", "Hardware (CPU, RAM, disk, NIC)", s.active)}
                {item("users", "Users: normal user / root (both in user mode)", s.active)}
              </div>
              <div className="trace-panel"><strong>{s.title}</strong><div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div></div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}
