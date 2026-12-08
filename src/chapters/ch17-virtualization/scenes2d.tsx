import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const TRAP_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Trap & Emulate",
    tag: "SOFTWARE VMM",
    tagTone: "accent",
    heading: "Legacy x86 VMs: Restricted Guest Kernel Instructions ကို Hypervisor က Trap & Emulate လုပ်သည်",
    bodyMy: "Guest OS kernel သည် user mode (privilege ring) တွင် run နေချိန် restricted hardware instruction ခေါ်လိုက်လျှင် hypervisor က trap ဖမ်း၍ emulate လုပ်ပေးရသည်။",
    kpis: [{ label: "Mode", value: "Trap & Emulate" }, { label: "I/O Speed", value: "Paravirt (/dev/xvd)", tone: "accent" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Paravirtualization သည် virtual hardware emulation ကို ကျော်၍ hypervisor နှင့် တိုက်ရိုက်စကားပြောသည်" }],
  },
  {
    shortLabel: "2. VT-x / AMD-V",
    tag: "HW ASSIST",
    tagTone: "ok",
    heading: "Intel VT-x / AMD-V: CPU Hardware ကိုယ်တိုင်က Hypervisor ကို ကူညီပေးသည်",
    bodyMy: "ခေတ်မီ CPUs များတွင် VT-x (Intel) နှင့် AMD-V (AMD) hardware virtualization extensions များ ပါဝင်၍ trap-and-emulate overhead ကို ဖယ်ရှားပေးသည်။",
    kpis: [{ label: "CPU Ext", value: "Intel VT-x / AMD-V", tone: "ok" }, { label: "Hypervisors", value: "Type 1 (Xen/KVM) · Type 2 (VBox)" }],
    diffs: [{ kind: "add", symbol: "+", text: "lscpu | grep -i virt ဖြင့် CPU virtualization support ကို စစ်နိုင်သည်" }],
  },
];

export function TrapAndEmulate() {
  return (
    <DiagramStage
      title="TrapAndEmulate — Hypervisor CPU Modes, Paravirtualization & VT-x/AMD-V"
      sectionRef="17.1.2"
      steps={TRAP_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="VM trap and emulate versus VT-x hardware virtualization">
          {[
            { t: "Guest OS Kernel", s: "Privileged Instruction", x: 24, hi: true },
            { t: step === 0 ? "Hypervisor Trap" : "CPU VT-x / AMD-V", s: step === 0 ? "Software Emulation" : "Direct HW Assist", x: 274, hi: true },
            { t: "Physical Hardware", s: "CPU · RAM · Block I/O", x: 524, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="96" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="106" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--accent)">{b.s}</text>
              {i < 2 ? <line x1="212" y1="48" x2="250" y2="48" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const DOCKER_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. FROM & RUN (Build)",
    tag: "BUILD TIME",
    tagTone: "accent",
    heading: "Step 1–2: FROM alpine:latest → Intermediate Container တွင် RUN apk add bash",
    bodyMy: "`docker build` (သို့ `podman build`) သည် `RUN` step တိုင်းအတွက် temporary intermediate container ဖွင့်၍ command run ပြီး filesystem diff ကို intermediate image layer အဖြစ် သိမ်းကာ temp container ကို ဖျက်ပစ်သည်။",
    kpis: [{ label: "When", value: "Build Time (RUN)" }, { label: "Saved", value: "Read-Only Image Layers", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Intermediate images ကျန်ခဲ့ပြီး intermediate containers များ ပျက်သွားသည်" }],
  },
  {
    shortLabel: "2. CMD (Runtime)",
    tag: "RUN TIME",
    tagTone: "ok",
    heading: "Step 3: CMD [\"/bin/bash\"] သည် docker/podman run -it ခေါ်မှ Run သည်",
    bodyMy: "`CMD` သည် build time တွင် မ run ဘဲ container start (`run -it`) ချိန်မှ run မည့် default command ဖြစ်သည်။ `--rm` မထည့်လျှင် exited containers များ disk space ယူကျန်ခဲ့တတ်သည် (`ps -a`, `rm`, `rmi`)။",
    kpis: [{ label: "When", value: "Runtime (CMD)", tone: "ok" }, { label: "Zombie Fix", value: "--init / supervisord" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Production တွင် :latest tag အစား specific version tag ကို အမြဲသုံးသင့်သည်" }],
  },
];

export function DockerBuildSteps() {
  return (
    <DiagramStage
      title="DockerBuildSteps — Dockerfile Build Layers (FROM/RUN) vs Runtime (CMD)"
      sectionRef="17.2.2"
      steps={DOCKER_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="Dockerfile build steps and layers">
          {[
            { t: "1. FROM alpine", s: "Base Image Layer", x: 24, hi: step === 0 },
            { t: "2. RUN apk add bash", s: "Temp Container -> Layer", x: 274, hi: step === 0 },
            { t: "3. CMD [\"/bin/bash\"]", s: "Runtime Entrypoint", x: 524, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="96" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="106" y="34" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="68" textAnchor="middle" fontSize="11.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 2 ? <line x1="212" y1="48" x2="250" y2="48" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const BRIDGE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Root Bridge (veth)",
    tag: "DOCKER0 + NAT",
    tagTone: "accent",
    heading: "Root Container Networking: Container eth0 ⇄ veth Pair ⇄ docker0 (172.17.0.1) → NAT → Internet",
    bodyMy: "Container သည် သီးခြား network namespace (`netns`) ထဲတွင် ကိုယ်ပိုင် `lo` နှင့် `eth0` ရှိပြီး host ဘက်ရှိ `veth<id>` နှင့် `docker0` bridge (`172.17.0.0/16`) မှတစ်ဆင့် NAT လုပ်၍ ပြင်ပသို့ ထွက်သည်။",
    kpis: [{ label: "Bridge", value: "docker0 (172.17.0.1)" }, { label: "Link", value: "veth pair + NAT", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Host နှင့် Container နှစ်ခုလုံးတွင် eth0 အမည်တူ ရှိနိုင်သော်လည်း netns သီးခြားစီဖြစ်သည်" }],
  },
  {
    shortLabel: "2. Rootless Podman",
    tag: "SLIRP4NETNS",
    tagTone: "ok",
    heading: "Rootless Podman: User-Space TAP (tap0) + slirp4netns / pasta Forwarding",
    bodyMy: "Normal user သည် kernel `veth` bridge မဖန်တီးနိုင်သဖြင့် rootless Podman သည် user-space `tap0` နှင့် `slirp4netns` (သို့ ခေတ်မီ `pasta`) ဖြင့် outbound connectivity ပေးသည်။",
    kpis: [{ label: "Privilege", value: "No Root Needed", tone: "ok" }, { label: "Transport", value: "tap0 + slirp4netns" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Rocky Linux တွင် Podman သည် daemonless + rootless default ဖြစ်သည်" }],
  },
];

export function BridgeNetwork() {
  return (
    <DiagramStage
      title="BridgeNetwork — Container netns (docker0/veth/NAT vs Rootless slirp4netns)"
      sectionRef="17.2.2"
      steps={BRIDGE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="Container bridge network versus rootless slirp4netns">
          {[
            { t: "Container netns", s: step === 0 ? "lo · eth0 (172.17.0.2)" : "lo · tap0 (rootless)", x: 24, hi: true },
            { t: step === 0 ? "Host Bridge" : "User-Space Proxy", s: step === 0 ? "veth ⇄ docker0 (172.17.0.1)" : "slirp4netns / pasta", x: 274, hi: true },
            { t: "External Network", s: "Host NAT -> eth0 -> Internet", x: 524, hi: false },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="96" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="106" y="34" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 2 ? <line x1="212" y1="48" x2="250" y2="48" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const PID_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Inside vs Host PID",
    tag: "PID NAMESPACE",
    tagTone: "ok",
    heading: "Container အတွင်း PID 1 (/bin/bash) = Host ပေါ်တွင် ပုံမှန် Process (PID 20189)",
    bodyMy: "Linux PID namespace ကြောင့် container အတွင်း `ps aux` ကြည့်လျှင် မိမိ shell ကို PID 1 အဖြစ်သာ မြင်ရသော်လည်း host ဘက်မှ ကြည့်လျှင် ပုံမှန် host PID တစ်ခုသာ ဖြစ်သည်။",
    kpis: [{ label: "Container View", value: "PID 1 (/bin/bash)", tone: "ok" }, { label: "Host View", value: "PID 20189 (Normal Proc)" }],
    diffs: [{ kind: "add", symbol: "+", text: "Orphaned child zombies များ reap လုပ်ရန် --init (tiny init PID 1) သုံးနိုင်သည်" }],
  },
];

export function PidNamespace() {
  return (
    <DiagramStage
      title="PidNamespace — Same Process, Two Views (Container PID 1 vs Host PID)"
      sectionRef="17.2.2"
      steps={PID_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="PID namespace view inside container versus host">
          <g transform="translate(24, 34)">
            <rect width="340" height="122" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Inside Container (PID Namespace)</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--accent)">PID 1: /bin/bash  ·  PID 6: ps aux</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">Cannot see any host processes</text>
          </g>
          <g transform="translate(396, 34)">
            <rect width="340" height="122" rx="8" fill="var(--bg-2)" stroke="var(--line)" strokeWidth="1.5" />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Host OS View (Same Single Kernel)</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--fg)">PID 1: systemd  ·  PID 20189: /bin/bash</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">Host sees all container processes</text>
          </g>
        </svg>
      )}
    />
  );
}
