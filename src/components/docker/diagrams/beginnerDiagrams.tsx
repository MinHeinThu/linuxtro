import {
  AreaBox,
  CommitNode,
  FileChip,
  FlowArrow,
  RefTag,
  SvgArrowDefs,
} from "../../git/svgPrimitives";
import type { GitDiagramSpec } from "../../git/types";

export const BEGINNER_DOCKER_DIAGRAMS: Record<string, GitDiagramSpec> = {
  "d0-runtime-stack": {
    id: "d0-runtime-stack",
    title: "Container Runtime Stack — Docker Engine vs Rootless Podman",
    sectionRef: "D.0.2",
    ariaLabel: "Comparison of Docker client-daemon architecture versus daemonless rootless Podman architecture",
    legend: ["Red = Host root daemon socket", "Green = Daemonless rootless (Rocky 9/10 default)"],
    steps: [
      {
        shortLabel: "1. Docker Engine (Daemon)",
        command: "docker run → /var/run/docker.sock → dockerd (root) → containerd → runc",
        captionMy: "Docker CLI သည် /var/run/docker.sock မှတစ်ဆင့် root-owned dockerd daemon ထံ REST API ပို့ပြီး containerd → runc အဆင့်ဆင့်ဖြင့် container စတင်သည်။",
        takeawayMy: "docker group (သို့ docker.sock access) ရသူမည်သူမဆို host root အာဏာနှင့် ညီမျှသွားကြောင်း အမြဲသတိပြုပါ။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={70} y={92} label="docker CLI" sub="thin client" tone="accent" w={108} h={48} />
            <FlowArrow prefix={p} x1={124} y1={92} x2={184} y2={92} tone="danger" label="socket" />
            <CommitNode x={250} y={92} label="dockerd" sub="ROOT daemon!" tone="danger" w={128} h={52} />
            <FlowArrow prefix={p} x1={314} y1={92} x2={364} y2={92} tone="accent" label="gRPC" />
            <CommitNode x={432} y={92} label="containerd" sub="image/lifecycle" tone="accent" w={132} h={48} />
            <FlowArrow prefix={p} x1={498} y1={92} x2={538} y2={92} tone="ok" />
            <CommitNode x={598} y={92} label="runc" sub="OCI spawn" tone="ok" w={114} h={48} />
            <FlowArrow prefix={p} x1={655} y1={92} x2={682} y2={92} tone="ok" />
            <RefTag x={718} y={92} label="PID 1" tone="ok" solid w={64} />
            <text x={380} y={162} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--danger)">
              Attack surface: /var/run/docker.sock (srw-rw---- root:docker)
            </text>
          </svg>
        ),
      },
      {
        shortLabel: "2. Rootless Podman (Rocky Default)",
        command: "podman run → direct fork/exec → conmon → crun/runc (NO root daemon!)",
        captionMy: "Rocky Linux 9/10 default ဖြစ်သော Rootless Podman တွင် always-on root daemon လုံးဝမရှိဘဲ သာမန် unprivileged user အဖြစ် conmon + crun ကို တိုက်ရိုက် fork/exec လုပ်သည်။",
        takeawayMy: "Central /var/run/docker.sock မရှိဘဲ /etc/subuid user namespace အတွင်း run သဖြင့် blast radius သိသိသာသာ သေးငယ်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={18} w={720} h={154} title="Unprivileged User Session (UID 1000 · NO Root Daemon · /etc/subuid)" tone="ok" active>
              <CommitNode x={102} y={96} label="podman CLI" sub="UID 1000" tone="ok" w={128} h={48} />
              <FlowArrow prefix={p} x1={166} y1={96} x2={248} y2={96} tone="ok" label="fork/exec" />
              <CommitNode x={320} y={96} label="conmon" sub="tiny C monitor" tone="accent" w={140} h={48} />
              <FlowArrow prefix={p} x1={392} y1={96} x2={444} y2={96} tone="ok" />
              <CommitNode x={516} y={96} label="crun / runc" sub="userns + cgroup2" tone="ok" w={136} h={48} />
              <FlowArrow prefix={p} x1={584} y1={96} x2={624} y2={96} tone="ok" />
              <RefTag x={668} y={96} label="App PID 1" tone="ok" solid w={84} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d0-container-lifecycle": {
    id: "d0-container-lifecycle",
    title: "Day-1 Container Lifecycle — Pull → Run → Observe → Stop & Remove",
    sectionRef: "D.0.3",
    ariaLabel: "Step-by-step lifecycle from pulling an immutable image to running, inspecting, and removing a container",
    steps: [
      {
        shortLabel: "1. Pull Pinned Image",
        command: "podman pull docker.io/library/nginx:1.27-alpine",
        captionMy: "Registry မှ read-only immutable image ကို pull ယူသည်။ Production တွင် :latest မသုံးဘဲ pinned version tag (သို့ @sha256 digest) ကို အမြဲသုံးပါ။",
        render: (p) => (
          <svg viewBox="0 0 760 175">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={40} y={28} w={230} h={118} title="OCI Registry" subtitle="docker.io / quay.io / ghcr.io" tone="accent">
              <FileChip x={14} y={56} w={202} name="nginx:1.27-alpine" badge="RO" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={270} y1={88} x2={430} y2={88} tone="accent" label="podman/docker pull" />
            <AreaBox x={434} y={28} w={286} h={118} title="Local Image Store" subtitle="Immutable read-only layers" tone="ok" active>
              <FileChip x={14} y={56} w={258} name="nginx:1.27-alpine" badge="READ-ONLY" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Run Hardened (-d)",
        command: "podman run -d --name web-lab -p 127.0.0.1:8080:80 --read-only --tmpfs /var/cache/nginx ... nginx:1.27-alpine",
        captionMy: "run -d လုပ်လိုက်လျှင် read-only image အပေါ် container process (PID 1) စတင်ပြီး host loopback 127.0.0.1:8080 ကိုသာ port forward ချိတ်ပေးသည်။",
        takeawayMy: "0.0.0.0 အစား 127.0.0.1:8080:80 သတ်မှတ်ထား၍ LAN/Internet သို့ မတော်တဆ မပွင့်တော့ပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={36} w={188} h={118} title="Host Loopback ONLY" tone="ok">
              <FileChip x={10} y={52} w={168} name="127.0.0.1:8080" badge="safe" tone="ok" />
            </AreaBox>
            <FlowArrow prefix={p} x1={208} y1={96} x2={302} y2={96} tone="ok" label="-p port map" />
            <AreaBox x={306} y={18} w={432} h={154} title="Running Container: web-lab (Up)" subtitle="--read-only rootfs · --tmpfs RAM scratch dirs" tone="accent" active>
              <FileChip x={14} y={52} w={404} h={26} name="RAM tmpfs: /var/cache/nginx, /var/run (noexec,nosuid)" tone="warn" />
              <FileChip x={14} y={86} w={404} h={26} name="Image Layers (nginx:1.27-alpine) — READ-ONLY ✓" tone="ok" />
              <FileChip x={14} y={120} w={404} h={24} name="PID 1: nginx master → worker listening :80" tone="accent" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "3. Observe (No SSH!)",
        command: "podman logs --tail 10 web-lab && podman inspect web-lab && podman stats --no-stream",
        captionMy: "Application container ထဲ SSH မသွင်းရ! logs, exec, inspect, stats, နှင့် top ၅ ခုဖြင့် live health, config, CPU/RAM နှင့် exit code အားလုံးကို စစ်ဆေးနိုင်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 180">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={96} y={90} label="logs" sub="stdout/stderr" tone="accent" w={128} h={48} />
            <CommitNode x={242} y={90} label="exec" sub="run check cmd" tone="accent" w={128} h={48} />
            <CommitNode x={388} y={90} label="inspect" sub="JSON truth" tone="ok" w={128} h={48} />
            <CommitNode x={534} y={90} label="stats" sub="CPU/RAM/PIDs" tone="warn" w={128} h={48} />
            <CommitNode x={672} y={90} label="top" sub="host vs ct PID" tone="beyond" w={116} h={48} />
          </svg>
        ),
      },
      {
        shortLabel: "4. Stop & Teardown",
        command: "podman stop -t 5 web-lab && podman rm web-lab",
        captionMy: "stop သည် PID 1 ဆီ SIGTERM (graceful shutdown) အရင်ပို့ပြီး 5s ကျော်မှ SIGKILL ပို့သည်။ rm ဖျက်လိုက်လျှင် ephemeral writable layer ပျောက်ပြီး named volume သာ ကျန်ခဲ့သည်။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 180">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={102} y={90} label="Running" sub="PID 1 Up" tone="ok" w={128} h={48} />
            <FlowArrow prefix={p} x1={166} y1={90} x2={274} y2={90} tone="warn" label="SIGTERM → 5s" />
            <CommitNode x={352} y={90} label="Exited" sub="Stopped" tone="warn" w={148} h={48} />
            <FlowArrow prefix={p} x1={422} y1={90} x2={514} y2={90} tone="danger" label="podman rm" />
            <CommitNode x={622} y={90} label="Removed" sub="Writable layer wiped" tone="muted" dashed w={196} h={48} />
          </svg>
        ),
      },
    ],
  },

  "d1-vm-vs-container": {
    id: "d1-vm-vs-container",
    title: "Virtual Machines (Separate Kernels) vs Containers (Shared Host Kernel)",
    sectionRef: "D.1.1",
    ariaLabel: "Architectural comparison of Virtual Machines with separate guest kernels versus Containers sharing one host Linux kernel",
    steps: [
      {
        shortLabel: "VM vs Container",
        captionMy: "VM တစ်လုံးချင်းစီတွင် ကိုယ်ပိုင် Guest OS Kernel ပါဝင်ပြီး Container များသည် Host Linux Kernel တစ်ခုတည်းကို Namespaces + cgroups ဖြင့် မျှဝေသုံးကြသည်။",
        takeawayMy: "Shared Host Kernel ကြောင့် container သည် VM ထက် ပိုမြန်ပေါ့ပါးသော်လည်း misconfiguration သို့ kernel CVE သည် host တစ်ခုလုံးကို ထိခိုက်စေနိုင်သည်။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 232">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={14} w={348} h={204} title="Virtual Machines (Stronger Boundary)" tone="ok">
              <AreaBox x={16} y={40} w={150} h={84} title="VM 1 (App A)" tone="ok">
                <FileChip x={10} y={36} w={130} h={20} name="Guest Kernel 1" tone="ok" />
                <FileChip x={10} y={60} w={130} h={18} name="Bins + App A" />
              </AreaBox>
              <AreaBox x={182} y={40} w={150} h={84} title="VM 2 (App B)" tone="ok">
                <FileChip x={10} y={36} w={130} h={20} name="Guest Kernel 2" tone="ok" />
                <FileChip x={10} y={60} w={130} h={18} name="Bins + App B" />
              </AreaBox>
              <FileChip x={16} y={136} w={316} h={26} name="Hypervisor (KVM / ESXi / Xen)" tone="accent" />
              <FileChip x={16} y={168} w={316} h={24} name="Physical Server Hardware (VT-x / AMD-V)" />
            </AreaBox>

            <AreaBox x={392} y={14} w={348} h={204} title="Containers (Fast · Shared Kernel)" tone="accent" active>
              <AreaBox x={16} y={40} w={150} h={66} title="Container A" tone="accent">
                <FileChip x={10} y={34} w={130} h={22} name="App A + libs" tone="accent" />
              </AreaBox>
              <AreaBox x={182} y={40} w={150} h={66} title="Container B" tone="accent">
                <FileChip x={10} y={34} w={130} h={22} name="App B + libs" tone="accent" />
              </AreaBox>
              <FileChip x={16} y={116} w={316} h={24} name="OCI Runtime (Podman/crun · runc)" tone="accent" />
              <FileChip x={16} y={146} w={316} h={26} name="HOST LINUX KERNEL (NS + cgroups)" badge="SHARED" tone="warn" />
              <FileChip x={16} y={176} w={316} h={20} name="Physical / VM Hardware" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d1-attack-chain": {
    id: "d1-attack-chain",
    title: "Chained Container Escape Path vs Defense-in-Depth",
    sectionRef: "D.1.4",
    ariaLabel: "How attackers chain app RCE, container escape, and root UID versus how defense-in-depth stops the chain",
    steps: [
      {
        shortLabel: "1. Unhardened Escape Chain",
        captionMy: "တိုက်ခိုက်သူများသည် App CVE (RCE) → Misconfiguration (--privileged / docker.sock / root UID 0) → Host Root → Sibling Containers အထိ ကွင်းဆက်အဖြစ် ဖောက်ထွက်တတ်ကြသည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 185">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={88} y={88} label="1. App CVE" sub="RCE foothold" tone="warn" w={128} h={50} />
            <FlowArrow prefix={p} x1={152} y1={88} x2={196} y2={88} tone="danger" />
            <CommitNode x={274} y={88} label="2. Escape" sub="sock / --priv" tone="danger" w={148} h={50} />
            <FlowArrow prefix={p} x1={348} y1={88} x2={392} y2={88} tone="danger" />
            <CommitNode x={470} y={88} label="3. Host Root" sub="UID 0 = root!" tone="danger" w={148} h={50} />
            <FlowArrow prefix={p} x1={544} y1={88} x2={588} y2={88} tone="danger" />
            <CommitNode x={668} y={88} label="4. All Pods" sub="DB &amp; Secrets!" tone="danger" w={148} h={50} />
            <text x={380} y={156} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--danger)">
              Note: Kubernetes Namespace RBAC CANNOT stop a host-level escape between pods on the same node!
            </text>
          </svg>
        ),
      },
      {
        shortLabel: "2. Defense-in-Depth Stops It",
        command: "--user 10001:10001 --cap-drop=ALL --read-only --security-opt=no-new-privileges:true",
        captionMy: "Non-root UID + --cap-drop=ALL + --read-only rootfs + Seccomp/SELinux + Rootless UserNS အလွှာများ ထပ်ဆင့်ခံထားပါက App CVE ဖြစ်လျှင်ပင် escape ကွင်းဆက် ချက်ချင်းပြတ်တောက်သွားသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={82} y={96} label="App CVE" sub="contained" tone="warn" w={116} h={48} />
            <FlowArrow prefix={p} x1={140} y1={96} x2={176} y2={96} tone="danger" dashed />
            <AreaBox x={176} y={18} w={406} h={154} title="Defense-in-Depth Security Walls" tone="ok" active>
              <FileChip x={12} y={42} w={382} h={24} name="L1: Non-root USER 10001 + Rootless UserNS" badge="BLOCK" tone="ok" />
              <FileChip x={12} y={72} w={382} h={24} name="L2: --read-only rootfs + --cap-drop=ALL" badge="BLOCK" tone="ok" />
              <FileChip x={12} y={102} w={382} h={24} name="L3: Seccomp + SELinux (:Z) + NoNewPrivs" badge="BLOCK" tone="ok" />
              <FileChip x={12} y={132} w={382} h={24} name="L4: --internal network + Egress Policy" badge="BLOCK" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={582} y1={96} x2={616} y2={96} tone="muted" dashed />
            <CommitNode x={678} y={96} label="Host Safe" sub="Zero escape ✓" tone="ok" w={124} h={50} />
          </svg>
        ),
      },
    ],
  },

  "d2-syscall-gate": {
    id: "d2-syscall-gate",
    title: "User Space → System Call Gate → Shared Host Linux Kernel",
    sectionRef: "D.2.1",
    ariaLabel: "How container processes in User Space request disk, network, and process operations from the Kernel via syscalls",
    steps: [
      {
        shortLabel: "Syscall Interface",
        command: "strace -e trace=execve,openat,read,write cat /etc/hostname",
        captionMy: "Container process များအားလုံးသည် User Space (Ring 3) တွင် run ပြီး Hardware ကို တိုက်ရိုက်မထိနိုင်ဘဲ Kernel Space ဆီ openat, read, write, execve, clone3 စသော System Calls များဖြင့်သာ တောင်းခံရသည်။",
        takeawayMy: "400+ Linux syscalls များထဲမှ app မလိုအပ်သော syscalls များကို Seccomp ဖြင့် ပိတ်ထားခြင်းသည် kernel exploit surface ကို လျှော့ချပေးသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={16} w={200} h={178} title="User Space (Ring 3)" subtitle="Low priv · no direct HW" tone="accent">
              <FileChip x={10} y={54} w={180} h={26} name="nginx / Go / Python" tone="accent" />
              <FileChip x={10} y={88} w={180} h={26} name="cat /etc/hostname" />
              <FileChip x={10} y={122} w={180} h={26} name="glibc / musl syscall()" />
            </AreaBox>
            <FlowArrow prefix={p} x1={216} y1={82} x2={352} y2={82} tone="warn" label="openat/read/clone" />
            <FlowArrow prefix={p} x1={352} y1={134} x2={216} y2={134} tone="ok" dashed label="return fd / bytes" labelDy={16} />
            <AreaBox x={356} y={16} w={218} h={178} title="Kernel Space (Ring 0)" subtitle="Checks DAC + Caps + Seccomp" tone="warn" active>
              <FileChip x={12} y={54} w={194} h={26} name="1. Seccomp filter" tone="ok" />
              <FileChip x={12} y={88} w={194} h={26} name="2. UID/DAC + Caps" tone="warn" />
              <FileChip x={12} y={122} w={194} h={26} name="3. SELinux / LSM check" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={574} y1={105} x2={612} y2={105} tone="default" />
            <AreaBox x={616} y={32} w={128} h={146} title="Hardware">
              <FileChip x={12} y={40} w={104} h={24} name="Disk / FS" />
              <FileChip x={12} y={72} w={104} h={24} name="NIC / Net" />
              <FileChip x={12} y={104} w={104} h={24} name="CPU / RAM" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d2-capabilities-escalation": {
    id: "d2-capabilities-escalation",
    title: "Linux Capabilities, SUID Escalation & NoNewPrivs Defense",
    sectionRef: "D.2.3",
    ariaLabel: "How Linux splits root into 40+ capabilities and how cap-drop=ALL plus no-new-privileges blocks privilege escalation",
    steps: [
      {
        shortLabel: "1. Root Split into 40+ Caps",
        captionMy: "Linux သည် root master key ကြီးကို သီးခြား capability 40+ ခုအဖြစ် ခွဲထားသည်။ Docker default တွင် 11–14 caps ပါလာတတ်ပြီး CAP_SYS_ADMIN သည် host root နီးပါး အန္တရာယ်ကြီးသည်။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 195">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={96} y={96} label="UID 0 (root)" sub="All-or-nothing" tone="danger" w={132} h={52} />
            <FlowArrow prefix={p} x1={162} y1={96} x2={218} y2={48} tone="ok" />
            <FlowArrow prefix={p} x1={162} y1={96} x2={218} y2={96} tone="warn" />
            <FlowArrow prefix={p} x1={162} y1={96} x2={218} y2={144} tone="danger" />
            <FileChip x={222} y={28} w={514} h={32} name="CAP_NET_BIND_SERVICE (bind port <1024)" badge="LOW RISK · ONLY IF NEEDED" tone="ok" />
            <FileChip x={222} y={80} w={514} h={32} name="CAP_NET_RAW / CAP_CHOWN / CAP_DAC_OVERRIDE" badge="DROP BY DEFAULT!" tone="warn" />
            <FileChip x={222} y={132} w={514} h={32} name="CAP_SYS_ADMIN / CAP_SYS_MODULE / CAP_SYS_PTRACE" badge="CRITICAL (BREAKOUT!)" tone="danger" />
          </svg>
        ),
      },
      {
        shortLabel: "2. Hardened Zero-Cap + NoNewPrivs",
        command: "podman run --rm --user 10001:10001 --cap-drop=ALL --security-opt=no-new-privileges:true alpine:3.21 ...",
        captionMy: "--cap-drop=ALL က CapEff နှင့် CapBnd (Bounding Ceiling) ကို 0000000000000000 ချပစ်ပြီး no-new-privileges က SUID/SGID binary run လျှင်ပင် EUID 0 တက်မရအောင် kernel အဆင့်မှ ပိတ်ဆို့သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={18} y={20} w={322} h={150} title="Hardened Container Flags" tone="ok" active>
              <FileChip x={12} y={44} w={298} h={26} name="--user 10001:10001 (non-root)" tone="ok" />
              <FileChip x={12} y={78} w={298} h={26} name="--cap-drop=ALL (zero CapEff/Bnd)" tone="ok" />
              <FileChip x={12} y={112} w={298} h={26} name="--security-opt=no-new-privileges" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={340} y1={95} x2={444} y2={95} tone="ok" label="/proc/status" />
            <AreaBox x={448} y={20} w={294} h={150} title="Kernel Enforced State ✓" tone="ok">
              <FileChip x={12} y={44} w={270} h={24} name="Uid:        10001" tone="ok" />
              <FileChip x={12} y={74} w={270} h={24} name="CapEff/Bnd: 0000000000000000" tone="ok" />
              <FileChip x={12} y={104} w={270} h={26} name="NoNewPrivs: 1 (SUID blocked)" tone="accent" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d3-cgroups-v2": {
    id: "d3-cgroups-v2",
    title: "cgroups v2 Unified Hierarchy & OOM Killer (Exit Code 137)",
    sectionRef: "D.3.3",
    ariaLabel: "How cgroups v2 limits CPU, memory, and PIDs per container and isolates OOM kills with exit code 137",
    steps: [
      {
        shortLabel: "1. Unified cgroups v2 Tree",
        command: "podman run --memory=256m --memory-swap=256m --cpus=1 --pids-limit=64 ...",
        captionMy: "Rocky Linux 9/10 cgroups v2 တွင် controller အားလုံး (/sys/fs/cgroup/<scope>/) တစ်နေရာတည်း၌ ရှိပြီး CLI flags များကို memory.max, memory.swap.max, cpu.max, pids.max ဖိုင်များထဲ တိုက်ရိုက်ရေးပေးသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={18} y={18} w={272} h={168} title="Container Run Flags" tone="accent">
              <FileChip x={12} y={44} w={248} h={24} name="--memory=256m" tone="accent" />
              <FileChip x={12} y={74} w={248} h={24} name="--memory-swap=256m (no swap)" tone="ok" />
              <FileChip x={12} y={104} w={248} h={24} name="--cpus=1" tone="warn" />
              <FileChip x={12} y={134} w={248} h={24} name="--pids-limit=64 (fork-bomb)" tone="danger" />
            </AreaBox>
            <FlowArrow prefix={p} x1={290} y1={102} x2={398} y2={102} tone="accent" label="systemd driver" />
            <AreaBox x={402} y={18} w={340} h={168} title="/sys/fs/cgroup/.../libpod-<id>.scope/" subtitle="Unified cgroups v2 control files" tone="ok" active>
              <FileChip x={12} y={50} w={316} h={24} name="memory.max      = 268435456" tone="accent" />
              <FileChip x={12} y={80} w={316} h={24} name="memory.swap.max = 0" tone="ok" />
              <FileChip x={12} y={110} w={316} h={24} name="cpu.max         = 100000 100000" tone="warn" />
              <FileChip x={12} y={140} w={316} h={24} name="pids.max        = 64" tone="danger" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. OOMKilled = Exit 137",
        command: "podman inspect oom-test --format 'OOMKilled={{.State.OOMKilled}} ExitCode={{.State.ExitCode}}'",
        captionMy: "Container A က memory.max ကို ကျော်သွားလျှင် Kernel cgroup OOM Killer က Container A တစ်ခုတည်းကိုသာ SIGKILL (9) ဖြင့် ဖြတ်သတ် (Exit 128+9 = 137) ပြီး ကျန် Container B နှင့် Host ကို မထိခိုက်အောင် ကာကွယ်ပေးသည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={18} y={24} w={228} h={140} title="Container A (Memory Leak)" subtitle="memory.max = 256 MiB" tone="danger" active>
              <FileChip x={12} y={56} w={204} h={26} name="Allocates 270 MiB → LIMIT!" tone="danger" />
              <FileChip x={12} y={92} w={204} h={26} name="SIGKILL (9) → Exit 137" tone="danger" />
            </AreaBox>
            <FlowArrow prefix={p} x1={246} y1={94} x2={346} y2={94} tone="danger" label="isolated kill" />
            <AreaBox x={350} y={24} w={184} h={140} title="memory.events" tone="warn">
              <FileChip x={12} y={56} w={160} h={26} name="oom: 1" tone="warn" />
              <FileChip x={12} y={92} w={160} h={26} name="oom_kill: 1" tone="danger" />
            </AreaBox>
            <AreaBox x={552} y={24} w={190} h={140} title="Container B & Host" subtitle="100% Unaffected ✓" tone="ok" active>
              <FileChip x={12} y={56} w={166} h={26} name="DB / sshd UP ✓" tone="ok" />
              <FileChip x={12} y={92} w={166} h={26} name="Zero crash!" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d4-namespaces-map": {
    id: "d4-namespaces-map",
    title: "The 8 Linux Namespaces (What a Container Can SEE) & pivot_root",
    sectionRef: "D.4.1",
    ariaLabel: "Overview of all 8 Linux namespaces and how pivot_root detaches the host root filesystem",
    steps: [
      {
        shortLabel: "8 Namespaces + pivot_root",
        command: "lsns -p $$   # inspect all 8 namespace inode IDs",
        captionMy: "cgroups သည် 'ဘယ်လောက်သုံးခွင့်ရှိလဲ (USE)' ကို ထိန်းပြီး Namespaces ၈ မျိုးသည် 'ဘာတွေမြင်ခွင့်ရှိလဲ (SEE)' ကို ခွဲထုတ်ပေးသည်။ OCI runtime သည် chroot အစား pivot_root ဖြင့် host old root ကို လုံးဝဖြုတ်ချသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={14} w={720} h={184} title="Container Isolation Bubble — 8 Linux Namespaces + pivot_root" tone="accent" active>
              <FileChip x={16} y={44} w={164} h={28} name="1. UTS (hostname)" tone="accent" />
              <FileChip x={192} y={44} w={164} h={28} name="2. PID (PID 1 view)" tone="ok" />
              <FileChip x={368} y={44} w={164} h={28} name="3. Mount (rootfs)" tone="ok" />
              <FileChip x={544} y={44} w={160} h={28} name="4. Net (veth/IP)" tone="accent" />
              <FileChip x={16} y={84} w={164} h={28} name="5. User (UID remap)" tone="warn" />
              <FileChip x={192} y={84} w={164} h={28} name="6. IPC (shm/mq)" tone="default" />
              <FileChip x={368} y={84} w={164} h={28} name="7. Cgroup (root)" tone="default" />
              <FileChip x={544} y={84} w={160} h={28} name="8. Time (opt-in)" tone="muted" />
              <FileChip x={16} y={128} w={688} h={34} name="Mount NS + pivot_root → swaps / to container rootfs &amp; detaches old_root (unlike chroot!)" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d4-pid-user-ns": {
    id: "d4-pid-user-ns",
    title: "Inside PID, Network (veth), and User Namespace Translation",
    sectionRef: "D.4.2",
    ariaLabel: "Step-by-step diagrams of PID namespace mapping, veth network pair, and User namespace UID remapping",
    steps: [
      {
        shortLabel: "1. PID NS + --mount-proc",
        command: "unshare --user --map-root-user --pid --fork --mount-proc sh -c 'ps -eo pid,ppid,comm'",
        captionMy: "Container အတွင်းမှ ကြည့်လျှင် sh သည် PID 1 ဖြစ်သော်လည်း Host Kernel တွင် PID 30591 ဖြစ်သည်။ --mount-proc ဖြင့် /proc အသစ်မတင်ပါက ps သည် host /proc ကို မှားဖတ်နေမည်!",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={20} w={308} h={150} title="Inside Container PID NS" subtitle="Mounted private /proc ✓" tone="ok" active>
              <FileChip x={14} y={54} w={280} h={28} name="PID 1: sh" badge="init" tone="ok" />
              <FileChip x={14} y={92} w={280} h={28} name="PID 2: ps" badge="child" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={332} y1={95} x2={420} y2={95} tone="accent" label="kernel map" />
            <AreaBox x={424} y={20} w={312} h={150} title="Host Root PID NS" subtitle="Sees ALL host + container PIDs">
              <FileChip x={14} y={48} w={284} h={24} name="PID 1: /usr/lib/systemd/systemd" />
              <FileChip x={14} y={78} w={284} h={24} name="PID 30591: sh  (container PID 1)" tone="ok" />
              <FileChip x={14} y={108} w={284} h={24} name="PID 30592: ps  (container PID 2)" tone="accent" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Net NS + veth Pair",
        command: "ip link add ve1 netns <CT_PID> type veth peer name ve2 netns 1",
        captionMy: "Network namespace အသစ်တွင် lo တစ်ခုတည်းသာ ရှိသည်။ veth pair (ve1 ↔ ve2) ဖြင့် container netns ကို host bridge သို့မဟုတ် rootless pasta/slirp4netns နှင့် ချိတ်ဆက်ပေးသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 185">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={24} w={270} h={136} title="Container Network NS" tone="accent" active>
              <FileChip x={14} y={50} w={242} h={26} name="lo (127.0.0.1)" />
              <FileChip x={14} y={86} w={242} h={26} name="ve1: 192.168.1.100/24" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={294} y1={110} x2={462} y2={110} tone="ok" label="veth virtual cable" />
            <AreaBox x={466} y={24} w={270} h={136} title="Host Root Network NS" tone="ok">
              <FileChip x={14} y={50} w={242} h={26} name="eth0 (host NIC)" />
              <FileChip x={14} y={86} w={242} h={26} name="ve2: 192.168.1.200/24" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "3. User NS UID Remap",
        command: "podman unshare cat /proc/self/uid_map",
        captionMy: "User Namespace သည် Container အတွင်း UID 0 (root) ကို Host ပေါ်ရှိ သာမန် unprivileged UID 1000 သို့ map လုပ်ပေးသည်။ Escape ဖြစ်လျှင်ပင် Host ပေါ်တွင် root အာဏာ လုံးဝမရ!",
        takeawayMy: "Rootless Podman တွင် /etc/subuid (100000:65536) ဖြင့် container UID 1..65535 ကိုပါ unprivileged host UIDs ဆီ remap လုပ်ပေးသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={22} w={264} h={146} title="Inside Container (User NS)" tone="warn">
              <FileChip x={14} y={54} w={236} h={28} name="UID 0 (root inside)" tone="warn" />
              <FileChip x={14} y={92} w={236} h={28} name="UID 101 (nginx)" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={288} y1={88} x2={468} y2={88} tone="ok" label="uid_map: 0 → 1000" />
            <FlowArrow prefix={p} x1={288} y1={126} x2={468} y2={126} tone="accent" label="subuid: 101 → 100100" />
            <AreaBox x={472} y={22} w={264} h={146} title="Host Kernel View (Safe!)" tone="ok" active>
              <FileChip x={14} y={54} w={236} h={28} name="Host UID 1000" badge="NO ROOT ✓" tone="ok" />
              <FileChip x={14} y={92} w={236} h={28} name="Host UID 100100" badge="unpriv ✓" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d5-rings-and-vmm": {
    id: "d5-rings-and-vmm",
    title: "CPU Privilege Rings, Hardware Virtualization (VT-x/AMD-V) & MicroVMs",
    sectionRef: "D.5.3",
    ariaLabel: "CPU privilege rings, VMX root mode Ring -1, and comparison of containers, microVMs, and full VMs",
    steps: [
      {
        shortLabel: "1. CPU Privilege Rings",
        captionMy: "Modern Intel VT-x / AMD-V သည် Hypervisor အတွက် Ring -1 (VMX root mode) ထည့်ပေးထား၍ Guest OS kernel များကို ပြင်စရာမလိုဘဲ Ring 0 တွင် တိုက်ရိုက် run နိုင်စေသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={40} y={14} w={680} h={176} title="x86 Hardware-Assisted Virtualization Privilege Layers" tone="accent">
              <FileChip x={24} y={42} w={632} h={32} name="Ring 3 (User Mode)  —  Applications, Container Processes, Shells" badge="LEAST PRIVILEGED" tone="ok" />
              <FileChip x={24} y={82} w={632} h={32} name="Ring 0 (VMX Non-Root)  —  Guest OS Kernel (unmodified Linux/Windows)" badge="VM EXIT →" tone="accent" />
              <FileChip x={24} y={122} w={632} h={34} name="Ring -1 (VMX Root · VT-x/AMD-V) — Hypervisor (KVM / Firecracker)" badge="HARDWARE" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Container vs MicroVM vs VM",
        captionMy: "Attack surface (ကုဒ်လိုင်း) သေးလေ isolation ခိုင်မာလေဖြစ်သည်။ Firecracker / Kata MicroVM များသည် KVM hardware boundary နှင့် milliseconds boot ကို ပေါင်းစပ်ပေးသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 198">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={18} w={228} h={162} title="Standard Container" subtitle="Shared Kernel (>20M LOC)" tone="warn">
              <FileChip x={12} y={54} w={204} h={24} name="Startup: milliseconds" tone="ok" />
              <FileChip x={12} y={86} w={204} h={24} name="Boundary: NS + cgroups" tone="warn" />
              <FileChip x={12} y={118} w={204} h={26} name="Use: Trusted team apps" />
            </AreaBox>
            <AreaBox x={266} y={18} w={228} h={162} title="MicroVM (Firecracker/Kata)" subtitle="Own Minimal Kernel + KVM" tone="ok" active>
              <FileChip x={12} y={54} w={204} h={24} name="Startup: ~125 ms" tone="ok" />
              <FileChip x={12} y={86} w={204} h={24} name="Boundary: Hardware KVM" tone="ok" />
              <FileChip x={12} y={118} w={204} h={26} name="Use: Untrusted / Fargate" tone="ok" />
            </AreaBox>
            <AreaBox x={512} y={18} w={228} h={162} title="Full Virtual Machine" subtitle="Own Full Kernel + Hypervisor" tone="accent">
              <FileChip x={12} y={54} w={204} h={24} name="Startup: seconds–mins" tone="warn" />
              <FileChip x={12} y={86} w={204} h={24} name="Boundary: Hypervisor" tone="accent" />
              <FileChip x={12} y={118} w={204} h={26} name="Use: Any OS / Compliance" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },
};
