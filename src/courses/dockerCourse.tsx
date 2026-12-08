import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const MULTISTAGE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Single-Stage Bloat",
    tag: "850 MB",
    tagTone: "danger",
    heading: "Single-Stage Build: Compiler, SDK နှင့် Source Code များ Production Image ထဲ ပါသွားသည်",
    bodyMy: "Builder image (`golang:1.23` သို့ `node:22`) ထဲတွင် တိုက်ရိုက် run ပါက compiler/shell/dev packages များအားလုံး production container ထဲ ကျန်နေ၍ image size ကြီးပြီး attack surface ကျယ်သွားသည်။",
    kpis: [{ label: "Image Size", value: "~850 MB", tone: "danger" }, { label: "Attack Surface", value: "Compiler + Shell" }],
    diffs: [{ kind: "err", symbol: "!", text: "Layer cache ပျက်မသွားစေရန် package.json/go.mod ကို source code ထက် အရင် COPY လုပ်ပါ" }],
  },
  {
    shortLabel: "2. Multi-Stage Build",
    tag: "15 MB",
    tagTone: "ok",
    heading: "Multi-Stage Build: Stage 1 (Builder) မှ Compiled Binary ကိုသာ Stage 2 (Distroless/Alpine) သို့ ကူးသည်",
    bodyMy: "`FROM golang:1.23 AS builder` တွင် compile လုပ်ပြီး `FROM gcr.io/distroless/static-debian12` (သို့ `scratch`/`alpine:3.20`) ထဲသို့ `COPY --from=builder /app/srv /srv` ဖြင့် binary တစ်ခုတည်းသာ ထည့်သည်။",
    kpis: [{ label: "Image Size", value: "~15 MB", tone: "ok" }, { label: "Security", value: "Minimal CVEs" }],
    diffs: [{ kind: "add", symbol: "+", text: "Build cache ထိန်းရန် dependencies install step ကို source COPY အထက်တွင် ထားပါ" }],
  },
];

function DockerMultiStageDiagram() {
  return (
    <DiagramStage
      title="DockerMultiStageDiagram — Single-Stage Bloat vs Multi-Stage Production Image"
      sectionRef="D.1"
      steps={MULTISTAGE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Docker multi-stage build comparison">
          <g transform="translate(24, 34)">
            <rect width="340" height="126" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "#dc2626" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Stage 1: Builder (850 MB)</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--fg-2)">gcc / go / npm + source -&gt; /out/app</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill={step === 0 ? "#dc2626" : "var(--fg-2)"}>Discarded after COPY --from=builder</text>
          </g>
          <g transform="translate(396, 34)">
            <rect width="340" height="126" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Stage 2: Runtime (15 MB)</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--accent)">FROM distroless · COPY --from=builder</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">Only binary + CA certs · Non-root USER</text>
          </g>
        </svg>
      )}
    />
  );
}

const NET_VOL_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. User-Defined Bridge",
    tag: "DNS BY NAME",
    tagTone: "ok",
    heading: "User-Defined Bridge Network: Container အချင်းချင်း Service Name ဖြင့် DNS Resolve လုပ်နိုင်သည်",
    bodyMy: "Default `bridge` network တွင် IP ဖြင့်သာ ချိတ်နိုင်သော်လည်း custom `docker network create appnet` တွင် embedded DNS ပါ၍ `web` container က `postgres:5432` ဟု နာမည်ဖြင့် တိုက်ရိုက်ချိတ်နိုင်သည်။",
    kpis: [{ label: "DNS", value: "web -> db:5432", tone: "ok" }, { label: "Publish", value: "-p 127.0.0.1:8080:80" }],
    diffs: [{ kind: "add", symbol: "+", text: "Database ports ကို host ပြင်ပသို့ -p မဖွင့်ဘဲ internal bridge network ပေါ်တွင်သာ ထားပါ" }],
  },
  {
    shortLabel: "2. Named Volume vs Bind",
    tag: "PERSISTENCE",
    tagTone: "accent",
    heading: "Named Volumes (Production DB) vs Bind Mounts (Local Dev Code)",
    bodyMy: "Container overlay filesystem သည် ephemeral ဖြစ်၍ DB data အတွက် engine-managed **Named Volume** (`-v pgdata:/var/lib/postgresql/data`) သုံးပြီး local dev source code အတွက် **Bind Mount** (`-v ./src:/app:ro,Z`) သုံးရသည်။",
    kpis: [{ label: "DB Data", value: "Named Volume", tone: "accent" }, { label: "Rocky SELinux", value: ":Z / :z label" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Rocky Linux SELinux enforcing တွင် bind mount လုပ်လျှင် :Z (private) သို့ :z (shared) ထည့်ရမည်" }],
  },
];

function DockerNetVolDiagram() {
  return (
    <DiagramStage
      title="DockerNetVolDiagram — Custom Bridge DNS & Persistent Volumes"
      sectionRef="D.2"
      steps={NET_VOL_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Docker custom bridge network and volumes">
          {[
            { t: "Client -> Host", s: "127.0.0.1:8080 -> :80", x: 24, hi: step === 0 },
            { t: "appnet (Bridge DNS)", s: "web ──▶ db:5432", x: 274, hi: step === 0 },
            { t: "Named Volume", s: "pgdata:/var/lib/pg", x: 524, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="96" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="106" y="34" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 2 ? <line x1="212" y1="48" x2="250" y2="48" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const SEC_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Defense in Depth",
    tag: "HARDENED",
    tagTone: "ok",
    heading: "Non-Root USER + --read-only + --cap-drop=ALL + No --privileged",
    bodyMy: "Container breakout ကာကွယ်ရန် `USER 10001` (non-root), `--read-only` rootfs (+ `--tmpfs /tmp`), `--cap-drop=ALL` (လိုအပ်သော capability သာ `--cap-add` ပြန်ပေး), နှင့် `no-new-privileges` တို့ကို အမြဲသုံးရမည်။",
    kpis: [{ label: "User", value: "USER 10001 (Non-Root)", tone: "ok" }, { label: "Caps", value: "--cap-drop=ALL" }],
    diffs: [{ kind: "err", symbol: "!", text: "Production တွင် --privileged နှင့် /var/run/docker.sock mount ကို လုံးဝ ရှောင်ပါ" }],
  },
];

function DockerSecDiagram() {
  return (
    <DiagramStage
      title="DockerSecDiagram — Container Security Hardening Controls"
      sectionRef="D.3"
      steps={SEC_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Container security hardening layers">
          {[
            { t: "Non-Root USER", s: "UID 10001", x: 20 },
            { t: "Read-Only FS", s: "--read-only + tmpfs", x: 205 },
            { t: "Drop Caps", s: "--cap-drop=ALL", x: 390 },
            { t: "Seccomp / SELinux", s: "Block syscalls", x: 575 },
          ].map((b) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="82" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--accent)">{b.s}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const COMPOSE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Compose Stack",
    tag: "MULTI-CONTAINER",
    tagTone: "ok",
    heading: "compose.yaml: Web + API + DB + Healthchecks + Resource Limits",
    bodyMy: "`compose.yaml` တွင် `depends_on: { db: { condition: service_healthy } }`, `healthcheck`, `restart: unless-stopped`, နှင့် `deploy.resources.limits` တို့ဖြင့် reproducible local/staging stack တည်ဆောက်နိုင်သည်။",
    kpis: [{ label: "Start", value: "docker/podman compose up -d", tone: "ok" }, { label: "Health", value: "condition: service_healthy" }],
    diffs: [{ kind: "add", symbol: "+", text: "Secrets များကို compose.yaml ထဲ hardcode မလုပ်ဘဲ .env (gitignored) သို့ secrets: ဖြင့် ထည့်ပါ" }],
  },
];

function DockerComposeDiagram() {
  return (
    <DiagramStage
      title="DockerComposeDiagram — Multi-Service Stack with Healthchecks"
      sectionRef="D.4"
      steps={COMPOSE_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Docker Compose multi-service stack">
          {[
            { t: "nginx (proxy)", s: ":8080 -> api:3000", x: 24 },
            { t: "api (service)", s: "depends_on: healthy", x: 274 },
            { t: "postgres (db)", s: "healthcheck + volume", x: 524 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="92" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="106" y="34" textAnchor="middle" fontFamily="var(--mono)" fontSize="12.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">{b.s}</text>
              {i < 2 ? <line x1="212" y1="46" x2="250" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

export const DOCKER_COURSE: CourseTrack = {
  id: "docker",
  number: "03",
  slug: "docker",
  titleEn: "Docker & Podman (Beginner to Advanced)",
  titleMy: "Container အခြေခံ (run/ps/logs/exec) မှ Multi-Stage Builds, Networking, Compose & Security Hardening အထိ",
  referenceBook: "Docker Deep Dive (Nigel Poulton) & Container Security (Liz Rice)",
  subtitleMy: "Container vs VM အခြေခံမှစ၍ Dockerfile, Multi-Stage Build, Custom Bridge DNS, Named Volume, Docker Compose နှင့် Rootless/Seccomp/SELinux/Cosign security hardening အထိ အဆင့်ဆင့် သင်ယူရန်။",
  modules: [
    {
      id: "doc-m0",
      code: "D.0",
      level: "Beginner",
      titleEn: "Container Fundamentals: Containers vs VMs & Core CLI",
      titleMy: "Container ဆိုတာဘာလဲ (VM နှင့် ကွာခြားချက်)၊ Image vs Container နှင့် ပထမဆုံး CLI Commands",
      summaryMy: "**Container** သည် သင့် application နှင့် ၎င်းလိုအပ်သော libraries အားလုံးကို တစ်ထုပ်တည်း ထည့်ထားသော portable package ဖြစ်ပြီး၊ VM ကဲ့သို့ guest OS အပြည့် မတင်ဘဲ host Linux kernel ကို မျှဝေသုံးသဖြင့် စက္ကန့်ပိုင်းအတွင်း စတင်နိုင်သည်။",
      deepDiveMy: [
        "**Image vs Container:** **Image** သည် read-only blueprint/template (ဥပမာ `nginx:1.27-alpine`) ဖြစ်ပြီး၊ **Container** သည် ထို image မှ `docker run` / `podman run` ဖြင့် run နေသော live process instance ဖြစ်သည်။",
        "**Container vs Virtual Machine:** VM တိုင်းတွင် ကိုယ်ပိုင် guest kernel ပါ၍ RAM GB ချီစားပြီး boot ကြာသည်။ Container သည် host Linux kernel ကို မျှဝေသုံး၍ MB အနည်းငယ်သာ စားပြီး milliseconds အတွင်း တက်သည်။",
        "**Essential Beginner CLI:** `run` (စတင်), `ps -a` (run နေ/ရပ်နေသော containers စာရင်း), `logs -f` (stdout/stderr ကြည့်), `exec -it <id> sh` (container အတွင်း shell ဝင်), `stop` & `rm` (ရပ် & ဖျက်)။",
        "**Your First Dockerfile:** `FROM` (base image) → `WORKDIR` (working folder) → `COPY` (code ကူး) → `RUN` (install) → `CMD` (default start command) ဟူသော အဆင့် ၅ ဆင့်ဖြင့် image build လုပ်သည်။",
      ],
      commands: [
        { cmd: "podman run -d --name web -p 127.0.0.1:8080:80 nginx:1.27-alpine", noteMy: "Nginx container ကို background (-d) ဖြင့် run ပြီး localhost port 8080 သို့ ချိတ်ဆက်ခြင်း" },
        { cmd: "podman ps && podman logs --tail 20 web && podman exec -it web sh", noteMy: "Running container စစ်ခြင်း၊ logs ဖတ်ခြင်း၊ နှင့် container အတွင်း shell ဝင်ကြည့်ခြင်း" },
        { cmd: "podman stop web && podman rm web", noteMy: "Container ကို စနစ်တကျ ရပ်တန့်ပြီး ဖျက်သိမ်းခြင်း" },
      ],
      beyondMy: "Rocky Linux 9/10 တွင် Docker နှင့် CLI syntax 100% နီးပါးတူသော **Podman** (daemonless, Rootless by default) ကို built-in သုံးနိုင်ပြီး `alias docker=podman` ဟု ထားသုံးနိုင်သည်။",
      keyPointsMy: [
        "Image = read-only blueprint; Container = running isolated Linux process sharing the host kernel.",
        "Master the core lifecycle: `run`, `ps`, `logs`, `exec`, `stop`, `rm`, and `build`.",
        "Always bind local dev ports to `127.0.0.1:<port>:<container_port>` instead of exposing `0.0.0.0`.",
      ],
    },
    {
      id: "doc-m1",
      code: "D.1",
      level: "Intermediate",
      titleEn: "OCI Image Layers, Caching & Multi-Stage Builds",
      titleMy: "Layer Caching Order နှင့် Multi-Stage Minimal Production Images",
      summaryMy: "Dockerfile instruction တိုင်း (`FROM`, `RUN`, `COPY`) သည် immutable OCI layer ဖန်တီးသည်။ Layer order မှန်ကန်စွာ စီခြင်းနှင့် multi-stage builds ဖြင့် image size ကို 95% အထိ လျှော့ချနိုင်သည်။",
      diagram: () => <DockerMultiStageDiagram />,
      deepDiveMy: [
        "Build cache optimization: မကြာခဏ မပြောင်းသော dependency manifest (`package.json`/`go.mod`) ကို အရင် `COPY` + `RUN install` လုပ်ပြီးမှ source code `COPY . .` လုပ်ပါ။",
        "`.dockerignore` ဖိုင်ထဲတွင် `.git`, `node_modules`, `.env`, `*.log` များ ထည့်ထားခြင်းဖြင့် build context မြန်ဆန်ပြီး secrets မပါသွားအောင် ကာကွယ်ပေးသည်။",
        "Multi-stage builds (`AS builder` → `FROM distroless/alpine`) ဖြင့် compilers နှင့် build tools များကို production image မှ ဖယ်ရှားပါ။",
      ],
      commands: [
        { cmd: "podman build -t myapp:1.0 . && podman images myapp:1.0", noteMy: "Pinned tag ဖြင့် image build ပြီး size စစ်ဆေးခြင်း (Docker တွင် docker build)" },
        { cmd: "podman history myapp:1.0", noteMy: "Image layer တစ်ခုချင်းစီ၏ size နှင့် build command ကို စစ်ဆေးခြင်း" },
      ],
      warningMy: "Production Dockerfile တွင် `FROM alpine:latest` မသုံးဘဲ `FROM alpine:3.20` (သို့ SHA256 digest) ကို အမြဲ pin လုပ်ပါ။",
      keyPointsMy: [
        "Always use `.dockerignore` and multi-stage builds for small, low-CVE images.",
        "Order Dockerfile layers from least-frequently changed to most-frequently changed.",
      ],
    },
    {
      id: "doc-m2",
      code: "D.2",
      level: "Intermediate",
      titleEn: "Container Networking & Persistent Volumes",
      titleMy: "Custom Bridge DNS, Port Binding နှင့် Named Volumes vs Bind Mounts",
      summaryMy: "Production container networking တွင် service discovery အတွက် user-defined bridge network နှင့် data persistence အတွက် named volumes ကို စနစ်တကျ ခွဲခြားသုံးရမည်။",
      diagram: () => <DockerNetVolDiagram />,
      deepDiveMy: [
        "User-defined bridge network သည် built-in DNS resolver ပေး၍ container name ဖြင့် ဆက်သွယ်နိုင်သည် (default bridge တွင် မရပါ)။",
        "Local-only service ကို host ပေါ် expose လုပ်လျှင် `-p 127.0.0.1:8080:80` ဟု loopback bind လုပ်ပါ (`-p 8080:80` သည် `0.0.0.0` ပေါ် ပွင့်သွားသည်)။",
        "Rocky Linux (SELinux enforcing) တွင် host directory ကို bind mount လုပ်လျှင် `:Z` (private SELinux relabel) ထည့်မှ container အတွင်း Permission Denied မဖြစ်မည်။",
      ],
      commands: [
        { cmd: "podman network create appnet && podman volume create pgdata", noteMy: "Custom DNS bridge network နှင့် persistent named volume ဖန်တီးခြင်း" },
      ],
      keyPointsMy: [
        "Never store database data in the container writable overlay layer — use named volumes.",
        "On Rocky Linux with SELinux, append `:Z` to private bind mounts.",
      ],
    },
    {
      id: "doc-m3",
      code: "D.3",
      level: "Intermediate",
      titleEn: "Container Security Hardening",
      titleMy: "Non-Root USER, Read-Only RootFS, Capabilities Drop နှင့် Image Scanning",
      summaryMy: "Containers များသည် host kernel ကို မျှဝေသုံးသောကြောင့် least-privilege hardening သည် production SRE/Cloud Engineer တိုင်းအတွက် မဖြစ်မနေလိုအပ်သည်။",
      diagram: () => <DockerSecDiagram />,
      deepDiveMy: [
        "Dockerfile တွင် `USER 10001:10001` သတ်မှတ်၍ root (`UID 0`) အဖြစ် app မ run ပါနှင့်။",
        "`--read-only --tmpfs /tmp:rw,noexec,nosuid` ဖြင့် runtime file tampering ကို ပိတ်ထားပါ။",
        "`--cap-drop=ALL --security-opt=no-new-privileges:true` ဖြင့် Linux kernel capabilities များကို အနည်းဆုံးသို့ လျှော့ချပါ။",
        "Trivy (`trivy image myapp:1.0`) ဖြင့် OS နှင့် app library CVEs များကို deploy မလုပ်မီ scan စစ်ပါ။",
      ],
      commands: [
        { cmd: "podman run --rm --read-only --cap-drop=ALL --security-opt=no-new-privileges alpine:3.20 id", noteMy: "Hardened flags များဖြင့် container run စမ်းသပ်ခြင်း" },
      ],
      warningMy: "Production container တွင် `--privileged` ဖွင့်ခြင်း သို့ `/var/run/docker.sock` mount ပေးခြင်းသည် container အတွင်းမှ host root shell ချက်ချင်းရသွားနိုင်သော critical security risk ဖြစ်သည်။",
      keyPointsMy: [
        "Always run as non-root USER, drop all capabilities, and prefer read-only rootfs.",
        "Scan every image with Trivy in CI before pushing to production registries.",
      ],
    },
    {
      id: "doc-m4",
      code: "D.4",
      level: "Intermediate",
      titleEn: "Docker Compose & Healthcheck Orchestration",
      titleMy: "Multi-Container compose.yaml, Healthchecks နှင့် Signal Handling (SIGTERM)",
      summaryMy: "Microservices stack တစ်ခုလုံးကို `compose.yaml` ဖိုင်တစ်ခုတည်းဖြင့် reproducible ဖွင့်/ပိတ်နိုင်ပြီး graceful shutdown အတွက် exec-form `CMD` ကို သုံးရသည်။",
      diagram: () => <DockerComposeDiagram />,
      deepDiveMy: [
        "`CMD [\"/app/server\"]` (exec form) ကိုသာ သုံးပါ — shell form (`CMD /app/server`) သည် `/bin/sh -c` ကို PID 1 ဖြစ်စေပြီး `SIGTERM` graceful shutdown signal ကို app ထံ မပို့ဘဲ 10s ကြာမှ `SIGKILL` ခံရတတ်သည်။",
        "`depends_on` တွင် `condition: service_healthy` တွဲသုံးမှ DB တကယ် ready ဖြစ်ပြီးမှ API container စတင်မည်။",
      ],
      commands: [
        { cmd: "docker compose config && docker compose up -d", noteMy: "compose.yaml syntax စစ်ပြီး stack စတင်ခြင်း" },
      ],
      keyPointsMy: [
        "Use exec-form CMD/ENTRYPOINT so PID 1 receives SIGTERM directly.",
        "Use `healthcheck` + `condition: service_healthy` for reliable startup ordering.",
      ],
    },
    {
      id: "doc-m5",
      code: "D.5",
      level: "Advanced",
      titleEn: "Registries, Digest Pinning & Production Troubleshooting",
      titleMy: "OCI Registries, Immutable @sha256 Digest Pinning နှင့် Container Debugging",
      summaryMy: "Running container crash ဖြစ်ခြင်း၊ OOMKilled (Exit 137) ဖြစ်ခြင်း၊ နှင့် network connectivity ပြဿနာများကို production တွင် စနစ်တကျ debug လုပ်နည်း။",
      deepDiveMy: [
        "**Exit Code Triage:** `Exit 0` = clean exit; `Exit 1` = app error; `Exit 137` (`128 + 9 SIGKILL`) = OOMKilled (memory limit ကျော်) သို့ `docker kill`; `Exit 143` (`128 + 15 SIGTERM`) = graceful stop။",
        "**Immutable Digest Pinning:** Tag (`alpine:3.20`) သည် mutable ဖြစ်နိုင်သော်လည်း `alpine:3.20@sha256:...` digest သည် cryptographic content hash ဖြစ်၍ supply-chain tampering မဖြစ်နိုင်ပါ။",
        "**Live Debugging:** `podman logs --tail 100 -f <id>`, `podman inspect <id>` (OOMKilled/IP/Mounts စစ်), `podman stats` (CPU/RAM live), `podman exec -it <id> sh`။",
      ],
      commands: [
        { cmd: "podman inspect --format '{{.State.ExitCode}} OOM={{.State.OOMKilled}}' <container>", noteMy: "Container ရပ်သွားရခြင်းမှာ OOMKill ဟုတ်မဟုတ် တိုက်ရိုက်စစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Exit 137 usually means OOMKilled (`128 + SIGKILL`); check `inspect` and cgroup memory limits.",
        "Pin base images by `@sha256:...` digest for reproducible, tamper-proof builds.",
      ],
    },
    {
      id: "doc-m6",
      code: "D.6",
      level: "Advanced",
      titleEn: "Container Security Hardening (Rootless, Seccomp, SBOM & Cosign)",
      titleMy: "Defense-in-Depth Hardening: Rootless Podman, Seccomp, SELinux, Trivy CVE & Image Signing",
      summaryMy: "Container security သည် Dockerfile တစ်ခုတည်းမဟုတ်ဘဲ Host OS + Build + Registry + Runtime အလွှာ ၄ ခုလုံးကို ကာကွယ်ရသော defense-in-depth စနစ်ဖြစ်သည်။",
      deepDiveMy: [
        "**Runtime Isolation:** Rootless Podman + `USER 10001` + `--read-only` + `--cap-drop=ALL` + `--security-opt=no-new-privileges:true` + default Seccomp profile (blocks ~44 dangerous syscalls like `kexec_load`, `mount`, `ptrace`)။",
        "**Resource Quotas (DoS Prevention):** `--memory=512m --cpus=1 --pids-limit=100` သတ်မှတ်ထားခြင်းဖြင့် fork-bomb သို့ memory leak ကြောင့် host node တစ်ခုလုံး crash မဖြစ်အောင် ကာကွယ်ပေးသည်။",
        "**Supply-Chain Verification:** Build ပြီးတိုင်း `trivy image --severity HIGH,CRITICAL --exit-code 1` ဖြင့် CVE gate စစ်ပြီး **SBOM** (Syft/SPDX) ထုတ်ကာ **Cosign (Sigstore)** ဖြင့် image ကို sign လုပ်ပါ။",
      ],
      commands: [
        { cmd: "podman run --rm --read-only --tmpfs /tmp:rw,noexec,nosuid --cap-drop=ALL --pids-limit=100 --memory=256m alpine:3.20 id", noteMy: "Production hardened runtime flags အပြည့်အစုံဖြင့် container run ခြင်း" },
      ],
      warningMy: "Never pass secrets via `ARG` or `ENV` in a Dockerfile (visible in `docker history` and `inspect`). Use BuildKit `--mount=type=secret` at build time and runtime secret managers/tmpfs mounts.",
      beyondMy: "On Rocky Linux, keep SELinux in `Enforcing` mode (`container_t` MCS labels) — it prevents a compromised container from reading other containers' volumes even if a UID mapping bug occurs.",
      keyPointsMy: [
        "Combine non-root USER, `--cap-drop=ALL`, `--read-only`, `--pids-limit`, and SELinux enforcing.",
        "Scan images with Trivy, generate SBOMs, and sign images with Cosign before production.",
      ],
    },
  ],
  traces: [
    {
      id: "trace.docker.hardening",
      command: "grep -E '^(FROM|USER|HEALTHCHECK|CMD)' Dockerfile",
      sectionRef: "D.3",
      steps: [
        {
          layer: "user",
          whatMy: "Production Dockerfile audit သည် pinned base tag, multi-stage `COPY --from=`, non-root `USER`, နှင့် exec-form `CMD [...]` တို့ ပါဝင်ကြောင်း စစ်ဆေးသည်။",
          whyMy: "Image build မတိုင်မီ security နှင့် graceful shutdown defects များကို ကြိုတင်ဖမ်းနိုင်ရန်။",
          verifyWith: "grep -E '^(FROM|USER|CMD)' Dockerfile",
          beyondBook: false,
        },
      ],
    },
  ],
  labs: [
    {
      id: "LD.1",
      titleMy: "Convert Bloated Root Dockerfile to Hardened Multi-Stage Build + .dockerignore",
      sectionRefs: ["D.1", "D.3"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LD.1.1",
          titleMy: "Unpinned Root Dockerfile ကို Multi-Stage + Non-Root USER + Exec-Form CMD သို့ Hardening ပြင်ဆင်ပါ",
          setup: "rm -rf /tmp/lt_doc_1 && mkdir -p /tmp/lt_doc_1 && cat <<'EOF' > /tmp/lt_doc_1/Dockerfile\nFROM alpine:latest\nCOPY . /app\nCMD /app/run.sh\nEOF",
          command: "cat <<'EOF' > /tmp/lt_doc_1/.dockerignore\n.git\n.env\n*.log\nEOF\ncat <<'EOF' > /tmp/lt_doc_1/Dockerfile\nFROM alpine:3.20 AS builder\nWORKDIR /build\nCOPY . .\nFROM alpine:3.20\nRUN adduser -D -u 10001 appuser\nUSER 10001\nWORKDIR /app\nCOPY --from=builder /build/run.sh /app/run.sh\nCMD [\"/app/run.sh\"]\nEOF\ngrep -E '^(FROM|USER|COPY --from|CMD)' /tmp/lt_doc_1/Dockerfile",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Hardened Dockerfile တွင် `alpine:3.20`, `USER 10001`, `COPY --from=builder`, နှင့် exec-form `CMD [\"/app/run.sh\"]` အားလုံး ပါဝင်မည်လား။",
          expect: [
            { kind: "contains", value: "USER 10001", hintMy: "Non-root USER ပါဝင်ရမည်။" },
            { kind: "contains", value: "COPY --from=builder", hintMy: "Multi-stage artifact copy ပါဝင်ရမည်။" },
          ],
          traceId: "trace.docker.hardening",
          animation: { scene: "DockerBuildSteps", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_doc_1"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LD.2",
      titleMy: "Audit compose.yaml for Hardcoded Secrets, Missing Healthcheck & 0.0.0.0 DB Exposure",
      sectionRefs: ["D.2", "D.4"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LD.2.1",
          titleMy: "Insecure compose.yaml မှ DB Host Port Exposure ဖယ်ရှားပြီး Named Volume + Healthcheck ထည့်ပါ",
          setup: "rm -rf /tmp/lt_doc_2 && mkdir -p /tmp/lt_doc_2 && cat <<'EOF' > /tmp/lt_doc_2/compose.yaml\nservices:\n  db:\n    image: postgres:latest\n    ports:\n      - \"5432:5432\"\nEOF",
          command: "cat <<'EOF' > /tmp/lt_doc_2/compose.yaml\nservices:\n  db:\n    image: postgres:16-alpine\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U postgres\"]\n      interval: 10s\n      retries: 5\nvolumes:\n  pgdata:\nEOF\ngrep -E 'postgres:16-alpine|pgdata:|healthcheck:' /tmp/lt_doc_2/compose.yaml",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "DB host port exposure မပါတော့ဘဲ pinned `postgres:16-alpine`, named volume `pgdata`, နှင့် `healthcheck` ပါဝင်မည်လား။",
          expect: [
            { kind: "contains", value: "postgres:16-alpine", hintMy: "Pinned image version ဖြစ်ရမည်။" },
            { kind: "contains", value: "healthcheck:", hintMy: "Healthcheck ပါဝင်ရမည်။" },
          ],
          traceId: "trace.docker.hardening",
          animation: { scene: "BridgeNetwork", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_doc_2"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QD.1",
      type: "mcq",
      conceptIds: ["ch17.docker-deep"],
      sectionRef: "D.1",
      promptMy: "Dockerfile တွင် `COPY package.json . && RUN npm ci` ကို `COPY . .` ထက် ဘာကြောင့် အရင်ရေးသင့်သနည်း။",
      options: [
        "Source code ပြင်တိုင်း dependency install layer cache မပျက်စေဘဲ build အလွန်မြန်စေရန်",
        "npm ci သည် source code ကို ဖျက်ပစ်တတ်သောကြောင့်",
        "Docker သည် COPY ကို ၁ ကြိမ်သာ ခွင့်ပြုသောကြောင့်",
        "Multi-stage build မလိုတော့စေရန်"
      ],
      answer: "Source code ပြင်တိုင်း dependency install layer cache မပျက်စေဘဲ build အလွန်မြန်စေရန်",
      explainMy: "Layer တစ်ခုပြောင်းလဲသည်နှင့် ၎င်းအောက်က layers အားလုံး cache invalidate ဖြစ်သဖြင့် မကြာခဏ မပြောင်းသော dependency manifest ကို အပေါ်တွင် ထားရသည်။",
      distractorWhyMy: {
        "npm ci သည် source code ကို ဖျက်ပစ်တတ်သောကြောင့်": "`npm ci` သည် `node_modules` ကိုသာ clean install လုပ်သည်။",
        "Docker သည် COPY ကို ၁ ကြိမ်သာ ခွင့်ပြုသောကြောင့်": "`COPY` ကို လိုသလောက် သုံးနိုင်သည်။",
        "Multi-stage build မလိုတော့စေရန်": "Layer caching နှင့် multi-stage builds သည် တွဲသုံးရသော သီးခြား techniques ၂ ခုဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QD.2",
      type: "mcq",
      conceptIds: ["ch17.docker-deep"],
      sectionRef: "D.4",
      promptMy: "Production Dockerfile တွင် `CMD /app/server` (shell form) အစား `CMD [\"/app/server\"]` (exec form) ကို ဘာကြောင့် သုံးသင့်သနည်း။",
      options: [
        "Exec form သည် /app/server ကို PID 1 အဖြစ် တိုက်ရိုက် run စေ၍ SIGTERM graceful shutdown signal ကို ချက်ချင်းလက်ခံရရှိနိုင်သောကြောင့်",
        "Shell form သည် Alpine တွင် run ၍မရသောကြောင့်",
        "Exec form သည် image size ကို 50% လျှော့ပေးသောကြောင့်",
        "Shell form သည် environment variables မဖတ်နိုင်သောကြောင့်"
      ],
      answer: "Exec form သည် /app/server ကို PID 1 အဖြစ် တိုက်ရိုက် run စေ၍ SIGTERM graceful shutdown signal ကို ချက်ချင်းလက်ခံရရှိနိုင်သောကြောင့်",
      explainMy: "Shell form သည် `/bin/sh -c` ကို PID 1 ဖြစ်စေပြီး `SIGTERM` ကို child process ထံ forward မလုပ်သဖြင့် graceful shutdown မဖြစ်ဘဲ timeout ပြည့်မှ `SIGKILL` ခံရတတ်သည်။",
      distractorWhyMy: {
        "Shell form သည် Alpine တွင် run ၍မရသောကြောင့်": "Alpine တွင် `/bin/sh` ရှိ၍ run နိုင်သော်လည်း signal forwarding ပြဿနာရှိသည်။",
        "Exec form သည် image size ကို 50% လျှော့ပေးသောကြောင့်": "Image size နှင့် မဆိုင်ပါ။",
        "Shell form သည် environment variables မဖတ်နိုင်သောကြောင့်": "Shell form က env vars ဖတ်နိုင်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QD.3",
      type: "mcq",
      conceptIds: ["ch17.containers"],
      sectionRef: "D.3",
      promptMy: "Production container တွင် `--privileged` သို့ `/var/run/docker.sock` mount ကို ဘာကြောင့် လုံးဝ ရှောင်သင့်သနည်း။",
      options: [
        "Container အတွင်းမှ host Linux kernel/root filesystem ကို အပြည့်အဝ ထိန်းချုပ် (container breakout) နိုင်သွားသောကြောင့်",
        "Container networking ပိတ်သွားသောကြောင့်",
        "Named volumes အလုပ်မလုပ်တော့သောကြောင့်",
        "Image layers များ ဖျက်ခံရသောကြောင့်"
      ],
      answer: "Container အတွင်းမှ host Linux kernel/root filesystem ကို အပြည့်အဝ ထိန်းချုပ် (container breakout) နိုင်သွားသောကြောင့်",
      explainMy: "`docker.sock` access သည် host root privileges နှင့် တူညီပြီး `--privileged` သည် capabilities နှင့် device isolation အားလုံးကို ပိတ်ပစ်သည်။",
      distractorWhyMy: {
        "Container networking ပိတ်သွားသောကြောင့်": "Networking မပိတ်ပါ။",
        "Named volumes အလုပ်မလုပ်တော့သောကြောင့်": "Volumes ဆက်အလုပ်လုပ်သည်။",
        "Image layers များ ဖျက်ခံရသောကြောင့်": "Image layers ကို မဖျက်ပါ။"
      },
      difficulty: "core",
    },
  ],
  mockExam: {
    id: "exam-docker-1",
    code: "DOCKER-01",
    title: "Docker Mock Exam — Multi-Stage, Hardening, Compose & SELinux Volumes",
    durationMinutes: 60,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Podman / Docker CLI)",
    overviewEn:
      "Blind performance-based Docker & Container Security exam. Author a hardened multi-stage Dockerfile, create a strict .dockerignore, harden a multi-service compose.yaml with healthchecks and named volumes, and audit runtime security flags.",
    tasks: [
      {
        id: "ED-T1",
        title: "Author Hardened Multi-Stage Dockerfile (Non-Root + Exec CMD)",
        points: 30,
        domain: "Image Engineering (D.1 / D.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "Rewrite /var/tmp/doc_exam_1/Dockerfile as a 2-stage build using pinned 'alpine:3.20' (no :latest), copying /build/app from stage 'builder' into stage 2, running as non-root `USER 10001`, and launching `[\"/app/app\"]` using exec-form CMD.",
        requirementsEn: [
          "Uses pinned alpine:3.20 (zero ':latest')",
          "Has AS builder and COPY --from=builder",
          "Sets USER 10001 and exec-form CMD [\"/app/app\"]",
        ],
        setupCmd:
          "rm -rf /var/tmp/doc_exam_1 && mkdir -p /var/tmp/doc_exam_1 && printf 'FROM alpine:latest\\nCMD /app/app\\n' > /var/tmp/doc_exam_1/Dockerfile",
        gradeCmd:
          "F=/var/tmp/doc_exam_1/Dockerfile; ! grep -q ':latest' \"$F\" && grep -q 'AS builder' \"$F\" && grep -q 'COPY --from=builder' \"$F\" && grep -q '^USER 10001' \"$F\" && grep -q '^CMD \\[\"/app/app\"\\]' \"$F\" && echo 'PASS: ED-T1 (30/30)' || echo 'FAIL: ED-T1'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/doc_exam_1/Dockerfile\nFROM alpine:3.20 AS builder\nWORKDIR /build\nCOPY . .\nFROM alpine:3.20\nRUN adduser -D -u 10001 appuser\nUSER 10001\nWORKDIR /app\nCOPY --from=builder /build/app /app/app\nCMD [\"/app/app\"]\nEOF",
        cleanCmd: "rm -rf /var/tmp/doc_exam_1",
      },
      {
        id: "ED-T2",
        title: "Create Strict .dockerignore Blocking Secrets & Git Metadata",
        points: 20,
        domain: "Build Security (D.1)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create /var/tmp/doc_exam_2/.dockerignore that excludes .git, .env, *.pem, and node_modules from the build context.",
        requirementsEn: [
          "Contains entries for .git, .env, *.pem, and node_modules",
        ],
        setupCmd: "rm -rf /var/tmp/doc_exam_2 && mkdir -p /var/tmp/doc_exam_2",
        gradeCmd:
          "F=/var/tmp/doc_exam_2/.dockerignore; grep -qx '.git' \"$F\" && grep -qx '.env' \"$F\" && grep -qx '*.pem' \"$F\" && grep -qx 'node_modules' \"$F\" && echo 'PASS: ED-T2 (20/20)' || echo 'FAIL: ED-T2'",
        solutionCmd:
          "printf '.git\\n.env\\n*.pem\\nnode_modules\\n' > /var/tmp/doc_exam_2/.dockerignore",
        cleanCmd: "rm -rf /var/tmp/doc_exam_2",
      },
      {
        id: "ED-T3",
        title: "Harden compose.yaml (Internal DB, Named Volume & Healthcheck)",
        points: 25,
        domain: "Compose & Networking (D.2 / D.4)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/doc_exam_3/compose.yaml: remove public port mapping '5432:5432' from service 'db', pin image to 'postgres:16-alpine', attach named volume 'pgdata:/var/lib/postgresql/data', and define a healthcheck block.",
        requirementsEn: [
          "No 5432:5432 host exposure",
          "Pinned postgres:16-alpine + named volume pgdata + healthcheck",
        ],
        setupCmd:
          "rm -rf /var/tmp/doc_exam_3 && mkdir -p /var/tmp/doc_exam_3 && printf 'services:\\n  db:\\n    image: postgres:latest\\n    ports:\\n      - \"5432:5432\"\\n' > /var/tmp/doc_exam_3/compose.yaml",
        gradeCmd:
          "F=/var/tmp/doc_exam_3/compose.yaml; ! grep -q '5432:5432' \"$F\" && grep -q 'postgres:16-alpine' \"$F\" && grep -q 'pgdata:/var/lib/postgresql/data' \"$F\" && grep -q 'healthcheck:' \"$F\" && echo 'PASS: ED-T3 (25/25)' || echo 'FAIL: ED-T3'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/doc_exam_3/compose.yaml\nservices:\n  db:\n    image: postgres:16-alpine\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U postgres\"]\n      interval: 10s\n      retries: 5\nvolumes:\n  pgdata:\nEOF",
        cleanCmd: "rm -rf /var/tmp/doc_exam_3",
      },
      {
        id: "ED-T4",
        title: "Harden Container Launch Wrapper Script (Drop Caps & Read-Only)",
        points: 25,
        domain: "Runtime Security (D.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "Repair /var/tmp/doc_exam_4/launch.sh by removing '--privileged' and '/var/run/docker.sock', and adding '--read-only', '--cap-drop=ALL', and '--security-opt=no-new-privileges:true'.",
        requirementsEn: [
          "Zero --privileged and zero docker.sock",
          "Includes --read-only, --cap-drop=ALL, and --security-opt=no-new-privileges:true",
        ],
        setupCmd:
          "rm -rf /var/tmp/doc_exam_4 && mkdir -p /var/tmp/doc_exam_4 && printf '#!/bin/sh\\npodman run --privileged -v /var/run/docker.sock:/var/run/docker.sock alpine:3.20\\n' > /var/tmp/doc_exam_4/launch.sh && chmod +x /var/tmp/doc_exam_4/launch.sh",
        gradeCmd:
          "F=/var/tmp/doc_exam_4/launch.sh; ! grep -qE '(--privileged|docker\\.sock)' \"$F\" && grep -q -- '--read-only' \"$F\" && grep -q -- '--cap-drop=ALL' \"$F\" && grep -q -- 'no-new-privileges:true' \"$F\" && echo 'PASS: ED-T4 (25/25)' || echo 'FAIL: ED-T4'",
        solutionCmd:
          "printf '#!/bin/sh\\npodman run --rm --read-only --cap-drop=ALL --security-opt=no-new-privileges:true alpine:3.20\\n' > /var/tmp/doc_exam_4/launch.sh",
        cleanCmd: "rm -rf /var/tmp/doc_exam_4",
      },
    ],
  },
};
