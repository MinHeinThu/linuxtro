import {
  AreaBox,
  CommitNode,
  FileChip,
  FlowArrow,
  RefTag,
  SvgArrowDefs,
} from "../../git/svgPrimitives";
import type { GitDiagramSpec } from "../../git/types";

export const ADVANCED_DOCKER_DIAGRAMS: Record<string, GitDiagramSpec> = {
  "d12-network-segmentation": {
    id: "d12-network-segmentation",
    title: "Container Microsegmentation — Tier Bridges & eBPF L3/L4/L7 Policies",
    sectionRef: "D.12.1–D.12.4",
    ariaLabel: "Comparing flat default bridge risk against microsegmented internal networks and Kubernetes eBPF L3/L4/L7 NetworkPolicies",
    legend: ["Red = Flat lateral movement", "Green = --internal / eBPF allow-list", "Purple = Envoy L7 HTTP filter"],
    steps: [
      {
        shortLabel: "1. Flat Bridge vs Tier Isolation",
        command: "podman network create dmz_tier && podman network create --internal db_tier",
        captionMy: "Flat network တစ်ခုတည်းပေါ်တွင် container အားလုံးထားလျှင် compromised search-api မှ payment-db ဆီ တိုက်ရိုက် ခုန်ကူးနိုင်သည်။ dmz_tier နှင့် --internal db_tier (no internet route) ခွဲထားမှ blast radius ကို ကန့်သတ်နိုင်သည်။",
        takeawayMy: "--internal network သည် default internet gateway မထည့်ပေးသဖြင့် DB tier မှ data exfiltration egress ကိုပါ ပိတ်ဆို့သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={16} w={728} h={74} title="✕ Flat Default Bridge (No Microsegmentation)" tone="danger">
              <CommitNode x={118} y={55} label="product-search" sub="RCE compromised!" tone="danger" w={162} h={34} />
              <FlowArrow prefix={p} x1={199} y1={55} x2={316} y2={55} tone="danger" label="lateral move!" />
              <CommitNode x={402} y={55} label="payment-gateway" sub="exposed!" tone="danger" w={164} h={34} />
              <FlowArrow prefix={p} x1={484} y1={55} x2={558} y2={55} tone="danger" />
              <CommitNode x={640} y={55} label="payment-db" sub="data stolen!" tone="danger" w={154} h={34} />
            </AreaBox>

            <AreaBox x={16} y={102} w={236} h={104} title="dmz_tier (isolate=true)" subtitle="Podman netavark + nftables" tone="accent">
              <CommitNode x={118} y={70} label="product-search" sub="10.89.1.2 (veth)" tone="warn" w={196} h={42} />
            </AreaBox>

            <FlowArrow prefix={p} x1={252} y1={154} x2={316} y2={154} tone="danger" label="BLOCKED" dashed />

            <AreaBox x={320} y={102} w={424} h={104} title="db_tier (--internal · NO Internet Egress)" subtitle="Only payments-api allowed on TCP 5432" tone="ok" active>
              <CommitNode x={108} y={70} label="payments-api" sub="dual-homed gateway" tone="ok" w={172} h={42} />
              <FlowArrow prefix={p} x1={194} y1={70} x2={252} y2={70} tone="ok" label="5432" />
              <CommitNode x={334} y={70} label="payments-db" sub="internal=true" tone="ok" w={152} h={42} />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. eBPF L3/L4 + Envoy L7 Policy",
        command: "cilium-dbg bpf lb list  # O(1) eBPF Identity Map (no 20k iptables rules)",
        captionMy: "Kubernetes တွင် Pod IP များ အမြဲပြောင်းသဖြင့် Label-based Security Identity + eBPF O(1) Hash Map ဖြင့် L3/L4 (port 3000) ကို စစ်ပြီး Envoy proxy က L7 HTTP method/path (GET /headers vs DELETE /admin) ကို စစ်ဆေးပိတ်ဆို့သည်။",
        takeawayMy: "Network filtering အားလုံးသည် shared host kernel အတွင်း အလုပ်လုပ်သဖြင့် container process က အတွင်းမှ ဖြုတ်ချ၍မရပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={74} y={110} label="pod-worker" sub="ID: 45 (label)" tone="accent" w={122} h={52} />
            <FlowArrow prefix={p} x1={135} y1={110} x2={205} y2={110} tone="accent" label="TCP 3000" />

            <AreaBox x={209} y={24} w={178} h={172} title="Host Kernel eBPF" subtitle="Cilium L3/L4 Identity" tone="ok" active>
              <FileChip x={10} y={52} w={158} name="ID 45 → ID 123" badge="O(1)" tone="ok" />
              <FileChip x={10} y={88} w={158} name="Port 3000/TCP" badge="ALLOW" tone="ok" />
              <FileChip x={10} y={124} w={158} name="Other Pods" badge="DROP" tone="danger" />
            </AreaBox>

            <FlowArrow prefix={p} x1={387} y1={110} x2={458} y2={110} tone="beyond" label="L7 proxy" />

            <AreaBox x={462} y={24} w={176} h={172} title="Envoy L7 Policy" subtitle="HTTP / DNS / gRPC" tone="beyond" active>
              <FileChip x={10} y={52} w={156} name="GET /headers" badge="200" tone="ok" />
              <FileChip x={10} y={88} w={156} name="DELETE /admin" badge="403" tone="danger" />
              <FileChip x={10} y={124} w={156} name="mTLS auth: req" badge="ID" tone="beyond" />
            </AreaBox>

            <FlowArrow prefix={p} x1={638} y1={110} x2={668} y2={110} tone="ok" />
            <CommitNode x={708} y={110} label="echo" sub="ID: 123" tone="ok" w={76} h={52} />
          </svg>
        ),
      },
    ],
  },

  "d13-mtls-spiffe": {
    id: "d13-mtls-spiffe",
    title: "Zero-Trust Connections — Mutual TLS (mTLS) & SPIFFE/SPIRE Workload Identity",
    sectionRef: "D.13.1–D.13.5",
    ariaLabel: "How Mutual TLS authenticates both client and server against a Private CA, and how SPIRE attests workloads to issue short-lived X.509-SVIDs",
    legend: ["Red = Skip-verify MITM trap", "Green = Verified mTLS 1.3", "Purple = SPIFFE / SPIRE auto-rotation"],
    steps: [
      {
        shortLabel: "1. mTLS vs Skip-Verify Trap",
        command: "openssl s_client -connect 127.0.0.1:8443 -CAfile ca.crt -cert client.crt -key client.key -verify_return_error -tls1_3",
        captionMy: "curl -k (InsecureSkipVerify) သည် encryption ရှိသော်လည်း CA/SAN စစ်ဆေးမှုကို ကျော်ပစ်၍ MITM တိုက်ခိုက်ခံရနိုင်သည်။ Mutual TLS (mTLS) တွင် Client ရော Server ပါ Private Root CA လက်မှတ်ထိုးထားသော X.509 SAN certs ဖြင့် နှစ်ဖက်အပြန်အလှန် စစ်ဆေးသည်။",
        takeawayMy: "Kubernetes API Server သည် CRL/OCSP မထောက်ပံ့သဖြင့် cert သက်တမ်းတို (hours) + automated rotation ကို အမြဲသုံးပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={18} y={14} w={724} h={64} title="✕ Skip-Verify Trap (curl -k / InsecureSkipVerify: true)" tone="danger">
              <text x={362} y={52} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--danger)">
                Encrypted channel to Attacker MITM! (Self-signed fake cert accepted → tokens & payloads stolen)
              </text>
            </AreaBox>

            <AreaBox x={18} y={90} w={724} h={118} title="✓ Mutual TLS 1.3 (Both Sides Authenticated by Private Root CA)" tone="ok" active>
              <CommitNode x={108} y={76} label="checkout-api" sub="client.crt (clientAuth)" tone="ok" w={164} h={48} />
              <FlowArrow prefix={p} x1={190} y1={66} x2={304} y2={66} tone="accent" label="1. Client cert" />
              <FlowArrow prefix={p} x1={304} y1={86} x2={190} y2={86} tone="ok" label="2. Server SAN" labelDy={14} />

              <CommitNode x={362} y={76} label="Private CA" sub="Verify + AES-GCM" tone="accent" w={116} h={48} />

              <FlowArrow prefix={p} x1={420} y1={66} x2={528} y2={66} tone="ok" label="TLS 1.3" />
              <FlowArrow prefix={p} x1={528} y1={86} x2={420} y2={86} tone="accent" label="0 (ok)" labelDy={14} />

              <CommitNode x={614} y={76} label="payments.internal" sub="server.crt (SAN match)" tone="ok" w={164} h={48} />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. SPIFFE/SPIRE Auto-Identity",
        command: "openssl x509 -in client.crt -noout -ext subjectAltName  # URI:spiffe://...",
        captionMy: "Static cert များကို manual rotate မလုပ်ဘဲ Node ပေါ်ရှိ SPIRE Agent က kernel PID/cgroup + K8s ServiceAccount metadata ကို attest လုပ်ကာ SPIRE Server CA ထံမှ ၁ နာရီသက်တမ်းရှိ X.509-SVID ကို memory ထဲ အလိုအလျောက် ထုတ်ပေးသည်။",
        takeawayMy: "Sidecarless Service Mesh (Cilium / Istio Ambient ztunnel) နှင့် တွဲသုံးပါက app pod restart မလိုဘဲ cluster-wide mTLS ရရှိသည်။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={24} w={204} h={172} title="Workload Pod" subtitle="No baked static key!" tone="accent">
              <FileChip x={10} y={54} w={184} name="checkout-api" badge="REQ" tone="accent" />
              <FileChip x={10} y={96} w={184} name="X.509-SVID (1h)" badge="RAM" tone="ok" />
              <FileChip x={10} y={134} w={184} name="spiffe://prod/sa" badge="URI" tone="beyond" />
            </AreaBox>

            <FlowArrow prefix={p} x1={218} y1={82} x2={302} y2={82} tone="accent" label="1. socket" />
            <FlowArrow prefix={p} x1={302} y1={134} x2={218} y2={134} tone="ok" label="4. SVID" labelDy={14} />

            <AreaBox x={306} y={24} w={204} h={172} title="SPIRE Agent (Node)" subtitle="Kernel + K8s Attestation" tone="beyond" active>
              <FileChip x={10} y={54} w={184} name="PID + cgroup" badge="ATTEST" tone="beyond" />
              <FileChip x={10} y={94} w={184} name="K8s SA + Digest" badge="OK" tone="ok" />
              <FileChip x={10} y={134} w={184} name="Auto-rotate < 1h" badge="LOOP" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={510} y1={82} x2={572} y2={82} tone="beyond" label="2. CSR" />
            <FlowArrow prefix={p} x1={572} y1={134} x2={510} y2={134} tone="ok" label="3. Sign" labelDy={14} />

            <AreaBox x={576} y={38} w={170} h={144} title="SPIRE Server" subtitle="Trust Domain CA" tone="ok">
              <CommitNode x={85} y={94} label="Sign X.509-SVID" sub="URI SAN issued" tone="ok" w={144} h={52} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d14-secrets-delivery": {
    id: "d14-secrets-delivery",
    title: "Container Secrets Lifecycle — Anti-Patterns, RAM tmpfs & KMS / CSI",
    sectionRef: "D.14.1–D.14.5",
    ariaLabel: "Comparing insecure image-baked and environment-variable secrets against BuildKit ephemeral secret mounts, tmpfs /run/secrets files, and Kubernetes etcd encryption or CSI",
    legend: ["Red = Layer/ENV leak", "Green = Ephemeral RAM tmpfs", "Purple = KMS / Vault CSI"],
    steps: [
      {
        shortLabel: "1. Image & ENV Leak Traps",
        command: "podman history --no-trunc <img > && tr '\\0' '\\n' < /proc/$PID/environ",
        captionMy: "Dockerfile ထဲ COPY/ARG/ENV ထည့်ပြီး RUN rm လုပ်လျှင် OverlayFS whiteout သာ ထည့်ပြီး အောက် layer blob ထဲ secret ကျန်နေသည်။ Runtime -e env var သည်လည်း podman inspect, crash logs နှင့် /proc/<pid>/environ မှ ပေါက်ကြားသည်။",
        takeawayMy: "Production secret တန်ဖိုးကို image layer သို့မဟုတ် ENV variable ထဲ ဘယ်တော့မှ မထည့်ပါနှင့်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={20} w={352} h={178} title="✕ Anti-Pattern 1: Baked in Image (COPY / ARG)" subtitle="OverlayFS layers are immutable!" tone="danger">
              <FileChip x={10} y={50} w={332} name="Layer 2: COPY .npmrc (saved!)" badge="BLOB" tone="danger" />
              <FileChip x={10} y={88} w={332} name="Layer 3: RUN rm (whiteout only)" badge="REMAINS" tone="warn" />
              <FileChip x={10} y={126} w={332} name="Leaked in Git, Registry, history" badge="BREACH" tone="danger" />
            </AreaBox>

            <AreaBox x={390} y={20} w={354} h={178} title="✕ Anti-Pattern 2: Runtime -e ENV Var" subtitle="Visible to inspect, logs & child procs" tone="danger" active>
              <FileChip x={10} y={50} w={334} name="podman inspect {{.Config.Env}}" badge="PLAIN" tone="danger" />
              <FileChip x={10} y={88} w={334} name="/proc/<pid>/environ + crash logs" badge="EXPOSED" tone="danger" />
              <FileChip x={10} y={126} w={334} name="No live rotation (must restart)" badge="STALE" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. BuildKit + RAM tmpfs /run/secrets",
        command: "podman run --secret db_password,type=mount,target=/run/secrets/db_password,mode=0400 ...",
        captionMy: "Build ချိန်တွင် --mount=type=secret သည် layer commit မတိုင်မီ unmount ဖြစ်သွားသည်။ Runtime တွင် podman secret / Compose secrets: ဖြင့် mode 0400 read-only ဖိုင်ကို RAM-only tmpfs (/run/secrets/*) ပေါ် mount ပေးပြီး inotify ဖြင့် live rotate လုပ်နိုင်သည်။",
        takeawayMy: "ENV ထဲတွင် password အစား pointer path (DB_PASSWORD_FILE=/run/secrets/db_password) ကိုသာ ထည့်ပေးပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={22} w={332} h={174} title="Build Time: BuildKit Secret Mount" subtitle="RUN --mount=type=secret,id=npm_token" tone="accent">
              <FileChip x={10} y={52} w={312} name="Mounted ONLY during RUN step" badge="RAM" tone="accent" />
              <FileChip x={10} y={90} w={312} name="Unmounted before layer commit" badge="CLEAN" tone="ok" />
              <FileChip x={10} y={128} w={312} name="trivy --scanners secret → 0" badge="PASS" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={348} y1={109} x2={410} y2={109} tone="ok" label="deploy" />

            <AreaBox x={414} y={22} w={330} h={174} title="Runtime: RAM tmpfs (/run/secrets/*)" subtitle="Zero disk writes · Zero ENV leak" tone="ok" active>
              <FileChip x={10} y={52} w={310} name="/run/secrets/db_password (0400)" badge="TMPFS" tone="ok" />
              <FileChip x={10} y={90} w={310} name="ENV: DB_PASSWORD_FILE=path" badge="SAFE" tone="ok" />
              <FileChip x={10} y={128} w={310} name="inotify reload → live rotate" badge="LIVE" tone="beyond" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "3. K8s etcd KMS & Vault CSI",
        command: "EncryptionConfiguration: [kms-v2, identity]  |  Secrets Store CSI Driver",
        captionMy: "Kubernetes Secret ၏ Base64 သည် encryption မဟုတ်ဘဲ default etcd ထဲ plaintext ကျနေသည်။ EncryptionConfiguration တွင် KMS v2 ကို ပထမဆုံးထားရမည် (သို့မဟုတ် Secrets Store CSI Driver ဖြင့် Vault မှ Pod tmpfs ထဲ တိုက်ရိုက် mount ၍ etcd ကို လုံးဝရှောင်ပါ)။",
        takeawayMy: "K8s Secret Zero ပြဿနာကို OIDC Workload Identity / SPIFFE ဖြင့် ဖြတ်တောက်ပြီး static key မထားပါနှင့်။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={22} w={210} h={174} title="External Secret Store" subtitle="Vault / AWS KMS / GCP SM" tone="beyond">
              <FileChip x={10} y={56} w={190} name="Dynamic creds" badge="1h TTL" tone="beyond" />
              <FileChip x={10} y={96} w={190} name="OIDC / SPIFFE" badge="NO KEY0" tone="ok" />
              <FileChip x={10} y={136} w={190} name="Central audit" badge="AUDIT" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={224} y1={72} x2={312} y2={62} tone="ok" label="CSI mount" />
            <FlowArrow prefix={p} x1={224} y1={148} x2={312} y2={156} tone="accent" label="ESO sync" labelDy={16} />

            <AreaBox x={316} y={18} w={428} h={84} title="Path A: Secrets Store CSI Driver (Never Touches etcd!)" tone="ok" active>
              <CommitNode x={114} y={58} label="CSI Driver" sub="Mount at Pod start" tone="ok" w={160} h={36} />
              <FlowArrow prefix={p} x1={194} y1={58} x2={246} y2={58} tone="ok" />
              <CommitNode x={332} y={58} label="Pod tmpfs" sub="/mnt/secrets-store" tone="ok" w={160} h={36} />
            </AreaBox>

            <AreaBox x={316} y={114} w={428} h={86} title="Path B: Native K8s Secret + KMS Encryption at Rest" tone="accent">
              <CommitNode x={114} y={60} label="API Server" sub="KMS v2 FIRST!" tone="accent" w={160} h={38} />
              <FlowArrow prefix={p} x1={194} y1={60} x2={244} y2={60} tone="accent" />
              <CommitNode x={332} y={60} label="etcd (Encrypted)" sub="6-step key rotation" tone="beyond" w={166} h={38} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d15-ebpf-runtime-response": {
    id: "d15-ebpf-runtime-response",
    title: "Runtime Protection — eBPF CO-RE Sensors & Forensic Quarantine Order",
    sectionRef: "D.15.3–D.15.6",
    ariaLabel: "How kernel eBPF CO-RE monitors and blocks container threats synchronously in-kernel, followed by the four-step forensic quarantine sequence",
    legend: ["Purple = In-kernel eBPF CO-RE", "Red = Synchronous Sigkill / Quarantine", "Green = Preserved forensic evidence"],
    steps: [
      {
        shortLabel: "1. Kernel eBPF CO-RE (Falco/Tetragon)",
        command: "ls /sys/kernel/btf/vmlinux && falco -o engine.kind=modern_ebpf",
        captionMy: "Static Go binary နှင့် fileless memfd_create ကိုပင် မလွတ်တမ်းမြင်နိုင်သော kernel eBPF CO-RE သည် cgroup/Pod identity ဖြင့် enrich လုပ်ကာ Tetragon ဖြင့် in-kernel Sigkill / Virtual Patching သို့မဟုတ် Falco ဖြင့် SIEM alert ထုတ်ပေးသည်။",
        takeawayMy: "Zero-day CVE (ဥပမာ xz CVE-2024-3094) ထွက်ချိန် image rebuild မပြီးမီ Tetragon TracingPolicy ဖြင့် ချက်ချင်း Virtual Patch လုပ်နိုင်သည်။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={24} w={190} h={172} title="Running Containers" subtitle="Shared Host Kernel" tone="default">
              <FileChip x={10} y={54} w={170} name="execve / memfd" badge="PROC" tone="warn" />
              <FileChip x={10} y={94} w={170} name="write /shadow" badge="FILE!" tone="danger" />
              <FileChip x={10} y={134} w={170} name="mmap liblzma" badge="CVE!" tone="danger" />
            </AreaBox>

            <FlowArrow prefix={p} x1={204} y1={110} x2={270} y2={110} tone="beyond" label="eBPF" />

            <AreaBox x={274} y={24} w={204} h={172} title="Kernel eBPF CO-RE" subtitle="Verifier-safe · BTF vmlinux" tone="beyond" active>
              <FileChip x={10} y={54} w={184} name="In-kernel filter" badge="FAST" tone="beyond" />
              <FileChip x={10} y={94} w={184} name="Tetragon Policy" badge="KILL" tone="danger" />
              <FileChip x={10} y={134} w={184} name="Falco modern" badge="ALERT" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={478} y1={72} x2={548} y2={62} tone="danger" label="sync kill" />
            <FlowArrow prefix={p} x1={478} y1={144} x2={548} y2={152} tone="accent" label="async log" labelDy={16} />

            <AreaBox x={552} y={20} w={194} h={82} title="In-Kernel Prevention" tone="danger">
              <CommitNode x={97} y={56} label="Sigkill / Override" sub="Before data leaves!" tone="danger" w={168} h={36} />
            </AreaBox>

            <AreaBox x={552} y={114} w={194} h={84} title="Security Observability" tone="accent">
              <CommitNode x={97} y={58} label="SIEM / Prometheus" sub="Pod + Ancestry trace" tone="accent" w={168} h={38} />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. 4-Step Forensic Quarantine",
        command: "docker network disconnect → docker pause → diff/logs/export + sha256sum → replace",
        captionMy: "Alert တက်သည်နှင့် docker rm -f ကို ဘယ်တော့မှ ပထမဆုံး မလုပ်ပါနှင့်! (1) Network ဖြတ် → (2) cgroup freezer ဖြင့် pause → (3) diff, logs, inspect, export + volume snapshot + sha256sum (0400) ယူ → (4) ထို့နောက်မှ patched image ဖြင့် အစားထိုးပါ။",
        takeawayMy: "docker export နှင့် docker commit ထဲတွင် mounted volumes မပါဝင်သဖြင့် volume snapshot ကိုပါ သီးခြားသိမ်းရမည်။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={96} y={84} label="1. Disconnect" sub="network disconnect" tone="danger" w={152} h={56} />
            <FlowArrow prefix={p} x1={172} y1={84} x2={208} y2={84} tone="warn" />
            <CommitNode x={286} y={84} label="2. Freeze" sub="docker pause (RAM)" tone="warn" w={150} h={56} />
            <FlowArrow prefix={p} x1={361} y1={84} x2={396} y2={84} tone="accent" />
            <CommitNode x={480} y={84} label="3. Capture" sub="diff+logs+export+hash" tone="accent" w={162} h={56} />
            <FlowArrow prefix={p} x1={561} y1={84} x2={596} y2={84} tone="ok" />
            <CommitNode x={672} y={84} label="4. Replace" sub="Patched rollout" tone="ok" w={146} h={56} />

            <AreaBox x={24} y={142} w={712} h={60} title="Chain-of-Custody Rule (NEVER docker rm -f First!)" tone="danger">
              <text x={356} y={48} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--danger)">
                rm -f destroys overlay diff + fileless RAM payload + sockets  |  Always 0700 dir + sha256sum + chmod 0400 + volume snapshot
              </text>
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d16-owasp-container-map": {
    id: "d16-owasp-container-map",
    title: "OWASP Top 10 Defense-in-Depth & Cloud Metadata (SSRF / IMDSv2) Shield",
    sectionRef: "D.16.1–D.16.6",
    ariaLabel: "Mapping OWASP Top 10 A01 through A10 onto five layered container security controls and illustrating IMDSv2 plus NetworkPolicy SSRF protection",
    legend: ["Blue = App vs Infra boundary", "Red = A10 SSRF metadata theft", "Green = Dual-layer IMDSv2 + egress drop"],
    steps: [
      {
        shortLabel: "1. 5-Layer OWASP Control Map",
        command: "D.0–D.15 Capstone Defense-in-Depth Checklist (A01–A10)",
        captionMy: "Container သည် app code ထဲရှိ SQLi (A03) သို့ IDOR (A01) bug ကို အလိုအလျောက် ပြင်မပေးနိုင်သော်လည်း ၅ လွှာ container defenses များဖြင့် blast radius ကို အထပ်ထပ် ဝိုင်းပိတ်ကန့်သတ်ပေးသည်။",
        takeawayMy: "App code တွင် parameterized queries + auth checks ရေးပြီး container ၅ လွှာဖြင့် defense in depth တွဲဖက်ပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 228">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={14} w={458} h={200} title="5 Container Security Layers → OWASP Top 10 Coverage" tone="accent" active>
              <FileChip x={10} y={38} w={438} name="L1 Host/Kernel: cgroups, Seccomp, SELinux :Z" badge="A01/A03" tone="ok" />
              <FileChip x={10} y={72} w={438} name="L2 Supply Chain: Distroless, Trivy, Cosign" badge="A06/A08" tone="accent" />
              <FileChip x={10} y={106} w={438} name="L3 Config: --cap-drop=ALL, NNP, --read-only" badge="A01/A05" tone="ok" />
              <FileChip x={10} y={140} w={438} name="L4 Net/Secrets: --internal, mTLS, tmpfs 0400" badge="A02/A07" tone="beyond" />
              <FileChip x={10} y={174} w={438} name="L5 Runtime/SIEM: eBPF, 7 events, IMDSv2" badge="A09/A10" tone="warn" />
            </AreaBox>

            <FlowArrow prefix={p} x1={472} y1={114} x2={548} y2={114} tone="warn" label="pair with" />

            <AreaBox x={552} y={36} w={194} h={156} title="App Code Responsibility" subtitle="Containers CANNOT fix!" tone="warn">
              <FileChip x={10} y={50} w={174} name="A01: IDOR check" badge="APP" tone="warn" />
              <FileChip x={10} y={84} w={174} name="A03: SQL params" badge="APP" tone="warn" />
              <FileChip x={10} y={118} w={174} name="A08: Deserialize" badge="APP" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. A10 SSRF & IMDSv2 Shield",
        command: "NetworkPolicy except: 169.254.169.254/32 + IMDSv2 --http-tokens required --hop-limit 1",
        captionMy: "SSRF bug ရှိသော container မှ cloud metadata IP (169.254.169.254) ကို ခေါ်၍ IAM role credentials ခိုးယူမှုကို (1) Egress NetworkPolicy except 169.254.169.254/32 နှင့် (2) AWS IMDSv2 + hop-limit=1 နှစ်ထပ်ဖြင့် အပြီးပိတ်ဆို့သည်။",
        takeawayMy: "Hop limit 1 ထားပါက host VM မှ container bridge ကို ဖြတ်ချိန် IP TTL 1 ကျသွား၍ IMDSv2 token သည် container ထဲ မရောက်နိုင်တော့ပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 228">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={32} w={198} h={164} title="Compromised Container" subtitle="SSRF in img-proxy pod" tone="danger">
              <CommitNode x={99} y={88} label="GET 169.254.169.254" sub="/iam/security-creds" tone="danger" w={174} h={46} />
              <RefTag x={99} y={142} label="TTL drops by 1!" tone="warn" w={132} />
            </AreaBox>

            <FlowArrow prefix={p} x1={212} y1={114} x2={266} y2={114} tone="danger" label="SSRF" />

            <AreaBox x={270} y={24} w={238} h={180} title="Dual-Layer SSRF Defense" subtitle="Block at CNI + Cloud Host" tone="ok" active>
              <FileChip x={10} y={54} w={218} name="1. NetPolicy except IMDS" badge="DROP" tone="ok" />
              <FileChip x={10} y={94} w={218} name="2. IMDSv2 Tokens=req" badge="NO GET" tone="ok" />
              <FileChip x={10} y={134} w={218} name="3. HopLimit = 1 (veth)" badge="BLOCK" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={508} y1={114} x2={568} y2={114} tone="danger" label="DENIED" dashed />

            <AreaBox x={572} y={38} w={174} h={152} title="Cloud Metadata" subtitle="169.254.169.254" tone="accent">
              <CommitNode x={87} y={96} label="AWS IAM Creds" sub="Protected!" tone="ok" w={146} h={50} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },
};
