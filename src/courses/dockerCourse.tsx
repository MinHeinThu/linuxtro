import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const DockerCh01 = lazy(() => import("./docker-book/d01.mdx"));
const DockerCh02 = lazy(() => import("./docker-book/d02.mdx"));
const DockerCh03 = lazy(() => import("./docker-book/d03.mdx"));
const DockerCh04 = lazy(() => import("./docker-book/d04.mdx"));
const DockerCh05 = lazy(() => import("./docker-book/d05.mdx"));
const DockerCh06 = lazy(() => import("./docker-book/d06.mdx"));
const DockerCh07 = lazy(() => import("./docker-book/d07.mdx"));
const DockerCh08 = lazy(() => import("./docker-book/d08.mdx"));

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
  titleMy: "Docker Fundamentals (Tracks A–H): Architecture, Dockerfiles, Networking, Volumes, Compose, CIS Hardening, Supply Chain & Podman",
  referenceBook: "Docker Docs · OCI Specs · CIS Docker Benchmark v1.8 · Container Security (Liz Rice) · 2026 Curriculum (Tracks A–H)",
  subtitleMy: "Container vs VM နှင့် dockerd/containerd/runc architecture မှစ၍ BuildKit/Multi-Stage, Custom Bridge DNS, Named Volumes, Compose Secrets, CIS Hardening, Trivy/SBOM/Cosign နှင့် Rocky Linux Rootless Podman (:Z SELinux) အထိ Tracks A–H အပြည့်အစုံ။",
  modules: [
    {
      id: "doc-m1",
      code: "D.1",
      contentMdx: DockerCh01,
      level: "Beginner",
      titleEn: "Track A: Docker Fundamentals, Engine Architecture & Lifecycle",
      titleMy: "Container vs VM, `dockerd → containerd → runc`, Core CLI (`run/ps/logs/exec/inspect/stats/top`)",
      summaryMy: "**Container** သည် host Linux kernel ကို မျှဝေသုံးပြီး Namespaces (isolation) + Cgroups (resource limits) + OverlayFS ဖြင့် run သော lightweight process ဖြစ်သည်။ VM ကဲ့သို့ guest OS အပြည့်မလို၍ milliseconds အတွင်း တက်သည်။",
      deepDiveMy: [
        "**Docker Engine & OCI Bundle (`oci-runtime-spec`):** `docker` CLI (Client) → `dockerd` (REST API daemon) → **containerd** (image pull/push & lifecycle manager) → **runc** (OCI bundle `config.json` + `rootfs/` ကို ဖတ်၍ Linux Namespaces, Cgroups, Seccomp, Capabilities ချိတ်ပြီး `pivot_root` ဖြင့် container process spawn လုပ်သော OCI runtime)။",
        "**8 Linux Namespaces & Cgroups (*Container Security* Ch 3–4):** Container isolation သည် kernel namespaces ၈ မျိုး (`PID`, `Mount/mnt`, `Network/net`, `UTS`, `IPC`, `User`, `Cgroup`, `Time`) နှင့် resource/fork-bomb ကာကွယ်သော **Cgroups** (`memory`, `cpu`, `pids`) အပေါ် အခြေခံသည်။ Container အတွင်း PID 1 သည် host ပေါ်တွင် ပုံမှန် process တစ်ခုသာ ဖြစ်သည်။",
        "**Image vs Container:** Image သည် read-only OCI template (manifest + JSON config + layer tarballs) ဖြစ်ပြီး Container သည် ထို image အပေါ် thin writable layer တစ်လွှာတင်၍ run နေသော live instance ဖြစ်သည်။",
        "**Core Lifecycle & Troubleshooting CLI:** `-d`, `-p 127.0.0.1:8080:80`, `-it`, `--rm`, `--name web` နှင့် `docker ps -a`, `docker logs -f --tail 50`, `docker exec -it <id> sh`, `docker inspect <id>` (JSON config/IP/OOMKilled), `docker stats`, `docker top <id>`။",
      ],
      commands: [
        { cmd: "docker version && docker info", noteMy: "Docker client/server version, storage driver (overlay2), cgroup v2 နှင့် security options စစ်ဆေးခြင်း" },
        { cmd: "docker run -d --name web -p 127.0.0.1:8080:80 nginx:1.27-alpine && docker ps && docker logs --tail 20 web", noteMy: "Nginx container ကို loopback port 8080 ဖြင့် run ပြီး logs စစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Architecture flow: `docker CLI → dockerd → containerd → runc` (OCI runtime).",
        "Containers share the host Linux kernel; VMs virtualize full hardware + guest OS.",
        "Always verify runtime behavior with `ps`, `logs`, `inspect`, `stats`, and `top`.",
      ],
    },
    {
      id: "doc-m2",
      code: "D.2",
      contentMdx: DockerCh02,
      level: "Beginner",
      titleEn: "Track B: OCI Images, Dockerfiles, Multi-Stage Builds & BuildKit",
      titleMy: "Dockerfile Instructions (`ENTRYPOINT` vs `CMD`, `ARG` vs `ENV`), Layer Caching, `.dockerignore`, `dive` & BuildKit Secret Mounts",
      summaryMy: "Dockerfile instruction တိုင်း (`FROM`, `RUN`, `COPY`) သည် immutable **OCI** layer ဖန်တီးသည်။ Layer order မှန်ကန်စွာ စီခြင်း၊ **Multi-Stage Build** နှင့် **BuildKit** secret mounts ဖြင့် image size နှင့် CVE ကို 95% အထိ လျှော့ချနိုင်သည်။",
      diagram: () => <DockerMultiStageDiagram />,
      deepDiveMy: [
        "**`ENTRYPOINT` vs `CMD` & `ARG` vs `ENV`:** `ENTRYPOINT` သည် container ၏ fixed executable ဖြစ်ပြီး `CMD` သည် override လုပ်နိုင်သော default arguments ဖြစ်သည်။ `ARG` သည် build-time variable သာဖြစ်ပြီး `ENV` သည် runtime environment variable အဖြစ် container ထဲ ကျန်နေမည် (နှစ်ခုလုံးထဲ secrets ဘယ်တော့မှ မထည့်ရ!)။",
        "**`COPY` vs `ADD` & `.dockerignore`:** Local ဖိုင်ကူးရန် transparent ဖြစ်သော `COPY` ကိုသာ အမြဲသုံးပါ (`ADD` သည် auto-extract tar/URL behavior ရှိ)။ `.dockerignore` ထဲ `.git`, `.env`, `node_modules`, `*.pem` ထည့်ပါ။",
        "**Layer Caching & Multi-Stage Builds:** Dependency manifest (`package.json`/`go.mod`) ကို အရင် `COPY` + `RUN install` လုပ်ပြီးမှ `COPY . .` လုပ်ပါ။ `FROM golang:1.23 AS builder` တွင် compile လုပ်ပြီး `FROM distroless` သို့ compiled binary တစ်ခုတည်းသာ `COPY --from=builder` လုပ်ပါ။",
        "**OCI Image Anatomy & Layer Immutability (*Container Security* Ch 6):** OCI image တစ်ခုတွင် **Image Manifest**, **Config JSON** (`Env`, `Cmd`, `User`, `diff_ids`), နှင့် immutable **layer tarballs** များ ပါဝင်သည်။ အရင် `RUN` layer တွင် secret ဖိုင်ကူးပြီး နောက် layer တွင် `RUN rm` လုပ်ရုံဖြင့် အရင် layer tarball ထဲမှ secret မပျောက်သွားပါ — ထို့ကြောင့် BuildKit secret mount ကိုသာ သုံးရမည်။",
        "**`docker history`, `dive` & BuildKit:** `docker history` နှင့် `dive <image>` ဖြင့် bloated layers များကို ရှာဖွေပါ။ **BuildKit** cache mount (`--mount=type=cache`) ဖြင့် build မြန်စေပြီး `--mount=type=secret,id=npmrc` ဖြင့် build-time credentials များ image layer ထဲ မကျန်စေဘဲ သုံးပါ။",
      ],
      commands: [
        { cmd: "docker build -t myapp:1.0.0 . && docker history myapp:1.0.0", noteMy: "Pinned semantic version tag ဖြင့် build လုပ်ပြီး layer sizes များ စစ်ဆေးခြင်း" },
        { cmd: "DOCKER_BUILDKIT=1 docker build --secret id=token,src=.token -t myapp:1.0.0 .", noteMy: "BuildKit secret mount ဖြင့် image layers ထဲ credential မကျန်စေဘဲ build လုပ်ခြင်း" },
      ],
      warningMy: "NEVER use `:latest` in production Dockerfiles, and NEVER pass secrets via `ARG` or `ENV` (they leak in `docker history` and `docker inspect`)!",
      keyPointsMy: [
        "Order layers from least-frequently changed (deps) to most-frequently changed (app code).",
        "Use Multi-Stage Builds + `.dockerignore` + BuildKit `--mount=type=secret`.",
        "Inspect layer bloat with `docker history` and `dive`, and scan with a dedicated secret scanner.",
      ],
    },
    {
      id: "doc-m3",
      code: "D.3",
      contentMdx: DockerCh03,
      level: "Intermediate",
      titleEn: "Track C: Container Networking, DNS & Tier Segmentation",
      titleMy: "Bridge/Host/None/User-Defined Bridge DNS, `-p` vs `EXPOSE`, `internal: true` & `--icc=false`",
      summaryMy: "Production container networking တွင် default bridge ကို မသုံးဘဲ **user-defined bridge** (built-in DNS) နှင့် data-tier `internal: true` segmentation ဖြင့် lateral movement ကို ပိတ်ဆို့ရမည်။",
      diagram: () => <DockerNetVolDiagram />,
      deepDiveMy: [
        "**4 Network Modes:** `bridge` (default, no container-name DNS), **user-defined bridge** (automatic container-name DNS & isolation), `host` (shares host network namespace — no port isolation), `none` (zero network — offline batch/crypto jobs)။",
        "**`EXPOSE` vs `-p` Publishing:** Dockerfile ထဲရှိ `EXPOSE 8080` သည် documentation metadata သက်သက်သာဖြစ်ပြီး port ကို host ပေါ် မဖွင့်ပေးပါ။ `-p 127.0.0.1:8080:8080` ဟု loopback bind လုပ်မှ host local-only ဖြစ်မည် (`-p 8080:8080` သည် `0.0.0.0` public ဖွင့်ပစ်သည်)။",
        "**Network Segmentation & CIS 2.1 (`--icc=false`):** Frontend, Backend, နှင့် Data tiers များကို သီးခြား networks ခွဲပြီး Database network တွင် `internal: true` ထား၍ outbound internet access ပိတ်ထားပါ။ Daemon တွင် `--icc=false` ထား၍ default bridge ပေါ် inter-container traffic ပိတ်ထားပါ။",
      ],
      commands: [
        { cmd: "docker network create appnet && docker network inspect appnet", noteMy: "Built-in DNS ပါသော user-defined bridge network ဖန်တီးစစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Always use user-defined bridge networks for container DNS and tier isolation.",
        "`EXPOSE` only documents a port; `-p` publishes it (prefer `127.0.0.1:host:container`).",
        "Keep databases/caches on `internal: true` networks with zero host port exposure.",
      ],
    },
    {
      id: "doc-m4",
      code: "D.4",
      contentMdx: DockerCh04,
      level: "Intermediate",
      titleEn: "Track D: Storage, Persistent Volumes & Backup/Restore",
      titleMy: "Named Volumes vs Bind Mounts vs `tmpfs`, Backup/Restore (`tar`) & Cleanup (`prune`)",
      summaryMy: "Container writable overlay layer သည် ephemeral ဖြစ်၍ container ဖျက်သည်နှင့် data ပျောက်သွားမည်။ Persistent databases အတွက် **Named Volume**, dev code sync အတွက် **Bind Mount**, sensitive temp data အတွက် **`tmpfs`** ခွဲသုံးရမည်။",
      deepDiveMy: [
        "**3 Storage Types:** **Named Volume** (Docker/Podman managed under `/var/lib/docker/volumes/`, portable & best for DBs), **Bind Mount** (direct host path `/srv/cfg:/app/cfg:ro` — read-only `:ro` ဦးစားပေး), **`tmpfs`** (RAM-only, disk ပေါ် ဘယ်တော့မှ မရေး၍ secrets/sessions အတွက် အလုံခြုံဆုံး)။",
        "**Volume Lifecycle & Tar Backup:** `docker volume create pgdata`, `docker volume inspect pgdata`, နှင့် helper alpine container ဖြင့် volume ကို `tar czf /backup/pgdata.tar.gz -C /data .` backup/restore လုပ်နိုင်သည်။",
        "**Safe Disk Cleanup:** `docker system df` ဖြင့် disk usage စစ်ပြီး `docker system prune` (unused containers/networks/dangling images) နှင့် `docker volume prune` (unused volumes — DB volume မမှားဖျက်မိစေရန် သတိထား!) ရှင်းလင်းပါ။",
      ],
      commands: [
        { cmd: "docker volume create pgdata && docker volume inspect pgdata", noteMy: "Persistent Named Volume ဖန်တီးပြီး mountpoint စစ်ဆေးခြင်း" },
        { cmd: "docker run --rm -v pgdata:/data:ro -v $(pwd):/backup alpine:3.20 tar czf /backup/pgdata.tar.gz -C /data .", noteMy: "Named volume data ကို read-only mount ဖြင့် tar.gz backup ထုတ်ခြင်း" },
      ],
      keyPointsMy: [
        "Use Named Volumes for stateful databases, `:ro` Bind Mounts for config, and `tmpfs` for sensitive ephemeral files.",
        "Always back up volumes before pruning or upgrading database major versions.",
      ],
    },
    {
      id: "doc-m5",
      code: "D.5",
      contentMdx: DockerCh05,
      level: "Intermediate",
      titleEn: "Track E: Docker Compose, Healthchecks & File-Based Secrets",
      titleMy: "`compose.yaml` (`services`/`networks`/`volumes`/`secrets`), `condition: service_healthy`, `SIGTERM` & Dev/Prod Overrides",
      summaryMy: "Multi-container application stack တစ်ခုလုံးကို `compose.yaml` ဖြင့် reproducible ဖွင့်/ပိတ်နိုင်ပြီး file-based secrets (`/run/secrets/`) နှင့် graceful `SIGTERM` shutdown ကို စနစ်တကျ configure လုပ်ရမည်။",
      diagram: () => <DockerComposeDiagram />,
      deepDiveMy: [
        "**`depends_on` + `healthcheck`:** `depends_on` သက်သက်သည် container စတင်ရုံသာ စောင့်၍ DB ready မဖြစ်သေးခင် API crash တတ်သည်။ `healthcheck:` + `condition: service_healthy` တွဲသုံးမှ reliable startup order ရမည်။",
        "**Exec-Form `CMD` & `SIGTERM`:** `CMD [\"/app/server\"]` ကိုသာ သုံးပါ — shell form (`CMD /app/server`) သည် `/bin/sh -c` ကို PID 1 ဖြစ်စေပြီး `SIGTERM` မရောက်ဘဲ 10s ကြာမှ `SIGKILL` (Exit 137) ခံရတတ်သည်။",
        "**Compose File-Based Secrets (*Container Security* Ch 14):** Environment variables များသည် child processes အားလုံးဆီ inherit ဖြစ်ပြီး crash dumps, `docker inspect`, နှင့် `/proc/<pid>/environ` တို့မှတစ်ဆင့် ပေါက်ကြားနိုင်သည်။ `secrets:` block ဖြင့် memory-backed (`tmpfs`) `/run/secrets/db_password` ကို mount ပြီး `POSTGRES_PASSWORD_FILE=/run/secrets/db_password` ဖြင့် ဖတ်ပါ။",
        "**Dev vs Prod Overrides:** Base `compose.yaml` + `compose.override.yaml` (dev hot-reload) နှင့် `docker compose -f compose.yaml -f compose.prod.yaml up -d` (production resource limits & restart policies) ခွဲထားပါ။",
      ],
      commands: [
        { cmd: "docker compose config && docker compose up -d && docker compose ps", noteMy: "Merged compose.yaml config စစ်ပြီး stack စတင်ကာ health status ကြည့်ခြင်း" },
      ],
      keyPointsMy: [
        "Never store passwords in plain env vars — use Compose `secrets:` (`/run/secrets/`) + `*_FILE` pattern.",
        "Use exec-form `CMD [...]` so PID 1 handles `SIGTERM` gracefully.",
        "Pair `healthcheck` with `depends_on: condition: service_healthy` and `restart: unless-stopped`.",
      ],
    },
    {
      id: "doc-m6",
      code: "D.6",
      contentMdx: DockerCh06,
      level: "Advanced",
      titleEn: "Track F: Runtime Isolation, Troubleshooting & CIS Hardening",
      titleMy: "Non-Root Numeric UID, Read-Only RootFS, `--cap-drop=ALL`, Seccomp, Resource Limits, Exit 137 & Docker Bench",
      summaryMy: "Containers များသည် host Linux kernel ကို မျှဝေသုံး၍ runtime hardening (OWASP Priority 1–5 + CIS Docker Benchmark Section 2–5) သည် production SRE/DevOps အတွက် non-negotiable ဖြစ်သည်။",
      diagram: () => <DockerSecDiagram />,
      deepDiveMy: [
        "**Capabilities, Seccomp & OWASP Hardening (*Container Security* Ch 2 & 10):** Linux သည် `root` အာဏာကို capabilities ~40 ခုခွဲထားသည် (`CAP_SYS_ADMIN` သည် container escape ဖြစ်နိုင်သော 'new root' ဖြစ်သည်)။ Priority order: (1) Non-root numeric `USER 10001:10001`, (2) `--cap-drop=ALL` (လိုမှသာ `--cap-add=NET_BIND_SERVICE`), (3) `--security-opt=no-new-privileges:true`, (4) `--read-only --tmpfs /tmp:rw,noexec,nosuid`, (5) Default **Seccomp** (~44 dangerous syscalls like `kexec_load`, `mount`, `ptrace` ပိတ်) + **AppArmor/SELinux**။",
        "**Breaking Isolation Anti-Patterns (*Container Security* Ch 11):** `--privileged`, `/var/run/docker.sock` mount, sensitive host mounts (`/etc`, `/proc`, `/`), နှင့် host namespace sharing (`--pid=host`, `--net=host`, `--ipc=host`) တို့သည် container isolation boundary ကို ချိုးဖျက်ပြီး host root takeover ဖြစ်စေသည်။",
        "**Sandboxed Runtimes & eBPF Runtime Detection (*Container Security* Ch 10 & 15):** Untrusted multi-tenant workloads များအတွက် shared kernel မသုံးဘဲ **gVisor** (user-space syscall interceptor) သို့ **Kata Containers / Firecracker MicroVMs** ဖြင့် isolation တိုးမြှင့်နိုင်ပြီး၊ runtime အတွင်း unexpected `sh`/`curl` execution များကို **Falco / Tetragon (eBPF)** ဖြင့် စောင့်ကြည့်နိုင်သည်။",
        "**Resource Quotas, Exit Code Triage & CIS Daemon Config:** `--memory=512m --cpus=1 --pids-limit=100` ဖြင့် fork-bomb/memory-leak DoS ကာကွယ်ပါ (`Exit 137` = **OOMKilled**/`SIGKILL`, `Exit 143` = clean `SIGTERM`)။ `/etc/docker/daemon.json` တွင် `max-size: 10m`, `max-file: 3`, `icc: false`, `no-new-privileges: true` သတ်မှတ်ပြီး `docker-bench-security` ဖြင့် CIS score ≥ 85% စစ်ပါ။",
      ],
      commands: [
        { cmd: "docker run --rm --read-only --tmpfs /tmp:rw,noexec,nosuid --cap-drop=ALL --security-opt=no-new-privileges:true --pids-limit=100 --memory=256m alpine:3.20 id", noteMy: "CIS/OWASP runtime hardening flags အပြည့်အစုံဖြင့် container run စမ်းသပ်ခြင်း" },
        { cmd: "docker inspect --format '{{.State.ExitCode}} OOM={{.State.OOMKilled}}' <container>", noteMy: "Container crash မှာ OOMKilled (Exit 137) ဟုတ်မဟုတ် စစ်ဆေးခြင်း" },
      ],
      warningMy: "NEVER run production containers with `--privileged` or mount `/var/run/docker.sock` — both grant immediate host root takeover!",
      keyPointsMy: [
        "Enforce non-root UID, `--cap-drop=ALL`, `no-new-privileges`, `--read-only`, `--pids-limit`, and Seccomp.",
        "Configure Docker daemon log rotation (`max-size`/`max-file`) so container logs never fill host `/` disk.",
        "Diagnose crashes with `docker inspect` (`ExitCode=137` + `OOMKilled=true`).",
      ],
    },
    {
      id: "doc-m7",
      code: "D.7",
      contentMdx: DockerCh07,
      level: "Advanced",
      titleEn: "Track G: Container Supply-Chain Security & Registries",
      titleMy: "Private Registries, `@sha256` Digest Pinning, Hadolint, Trivy CVE Gates, Syft SBOM & Cosign Signing",
      summaryMy: "Image promotion pipeline သည် `Build → Lint (Hadolint) → Scan (Trivy) → SBOM (Syft) → Sign (Cosign) → Promote by @sha256 digest` ဖြစ်ရမည်။",
      deepDiveMy: [
        "**Immutable `@sha256` Digest Pinning:** Tag (`alpine:3.20`) သည် mutable ဖြစ်၍ registry တွင် overwrite လုပ်နိုင်သည်။ Production deploy နှင့် base images များကို cryptographic `@sha256:...` digest ဖြင့် pin လုပ်ပြီး registry တွင် tag immutability ဖွင့်ပါ။",
        "**Supply-Chain Triad & Build Attestations (*Container Security* Ch 7–8):** **Hadolint** ဖြင့် Dockerfile lint စစ်၊ **Trivy** (`trivy image --severity HIGH,CRITICAL --exit-code 1`) ဖြင့် OS + application package CVEs နှစ်မျိုးလုံး block လုပ်၊ **Syft** ဖြင့် SPDX/CycloneDX **SBOM** ထုတ်၊ **Cosign** (Sigstore keyless + SLSA provenance build attestation) ဖြင့် image ကို sign လုပ်၍ admission controller (Kyverno/OPA) တွင် verify လုပ်ပါ။",
        "**Continuous Rescan & Weekly Rebuilds:** Code မပြောင်းသော်လည်း OS CVEs နေ့စဉ်ထွက်နေ၍ scheduled weekly base-image rebuilds + continuous registry rescan ထားရမည်။",
      ],
      commands: [
        { cmd: "trivy image --severity HIGH,CRITICAL --exit-code 1 myapp:1.0.0", noteMy: "HIGH/CRITICAL CVE တွေ့ပါက CI pipeline ကို exit 1 ဖြင့် ပိတ်ဆို့စစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Promote production images by immutable `@sha256:` digest, never mutable tags.",
        "Combine Hadolint + Trivy CVE gates + SBOM + Cosign signing + weekly base-image rebuilds.",
      ],
    },
    {
      id: "doc-m8",
      code: "D.8",
      contentMdx: DockerCh08,
      level: "Advanced",
      titleEn: "Track H: Podman & Rootless RHEL/Rocky Linux Workflows",
      titleMy: "Daemonless Podman vs Docker, Rootless Containers, SELinux `:Z` Bind Mounts & RHEL Preference",
      summaryMy: "Rocky Linux 9/10 နှင့် RHEL enterprise environments များတွင် Docker daemon မလိုဘဲ **Rootless** နှင့် **SELinux** native integration ပါဝင်သော **Podman** သည် standard container engine ဖြစ်သည်။",
      deepDiveMy: [
        "**Daemonless & User-Namespace Rootless Architecture (*Container Security* Ch 4):** Docker သည် root-privileged `dockerd` daemon တစ်ခုအောက်တွင် run သော်လည်း Podman သည် daemon မရှိဘဲ user process အောက်တွင် fork/exec လုပ်ကာ **User Namespace** (`/etc/subuid`, `/etc/subgid`) ဖြင့် container အတွင်း `uid=0` ကို host ပေါ်တွင် unprivileged UID (ဥပမာ `100000+`) အဖြစ် remap လုပ်၍ container escape ဖြစ်လျှင်ပင် host root မရနိုင်ပါ။",
        "**CLI Parity:** `podman pull`, `podman run`, `podman ps`, `podman build`, `podman logs`, `podman inspect` တို့သည် Docker CLI နှင့် 100% နီးပါးတူညီပြီး `podman-docker` package ဖြင့် `docker` alias သုံးနိုင်သည်။",
        "**Rocky Linux SELinux `:Z` Label:** SELinux `Enforcing` mode တွင် host directory ကို container ထဲ bind mount လုပ်လျှင် `-v ./data:/app/data:Z` (private MCS label) သို့ `:z` (shared across containers) ထည့်မှ `Permission denied` မဖြစ်ဘဲ container-to-container isolation ကို kernel အဆင့်မှ ထိန်းပေးမည်။",
        "**When Podman Is Preferred:** RHEL/Rocky production hosts, strict Rootless security compliance, နှင့် `systemd` Quadlet integration (containers ကို native systemd units အဖြစ် boot-time စီမံခြင်း)။",
      ],
      commands: [
        { cmd: "podman run --rm -v /tmp/demo:/data:Z alpine:3.20 ls -ldZ /data", noteMy: "Rocky Linux SELinux enforcing ပေါ်တွင် :Z private relabel ဖြင့် bind mount စမ်းသပ်ခြင်း" },
        { cmd: "podman info --format '{{.Host.Security.Rootless}} SELinux={{.Host.Security.SELinuxEnabled}}'", noteMy: "Podman သည် Rootless နှင့် SELinux enforcing ဖြစ်ကြောင်း တိုက်ရိုက် verify လုပ်ခြင်း" },
      ],
      beyondMy: "Security Evidence Contract (Track H): Rootless Podman container အတွင်း `id` သည် `uid=0(root)` ပြသော်လည်း host ပေါ်တွင် `ps -ef` စစ်ကြည့်ပါက သင်၏ non-root user UID အဖြစ်သာ run နေကြောင်း (User Namespace remapping) မြင်ရမည်။",
      keyPointsMy: [
        "Podman is daemonless and Rootless by default with drop-in Docker CLI compatibility.",
        "On SELinux-enforcing Rocky Linux, append `:Z` (private) or `:z` (shared) to bind mounts.",
        "Prefer Podman on RHEL/Rocky hosts and security-sensitive rootless workflows.",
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
      sectionRefs: ["D.2", "D.6"],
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
          gate: {
            validator: "contains:USER 10001;contains:COPY --from=builder",
            failHintMy: "Non-root USER ပါဝင်ရမည်။",
            passTraceMy: "Gate pass — Production Dockerfile audit သည် pinned base tag, multi-stage `COPY --from=`, non-root `USER`, နှင့် exec-form `CMD [...]` တို့ ပါဝင်ကြောင်း စစ်ဆေးသည်။",
          },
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
      sectionRefs: ["D.3", "D.4", "D.5"],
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
          gate: {
            validator: "contains:postgres:16-alpine;contains:healthcheck:",
            failHintMy: "Pinned image version ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Production Dockerfile audit သည် pinned base tag, multi-stage `COPY --from=`, non-root `USER`, နှင့် exec-form `CMD [...]` တို့ ပါဝင်ကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.docker.hardening",
          animation: { scene: "BridgeNetwork", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_doc_2"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LD.3",
      titleMy: "BuildKit Secret Mount (`--mount=type=secret`) & Zero-Leak Layer Verification Lab",
      sectionRefs: ["D.2", "D.7"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LD.3.1",
          titleMy: "`ARG NPM_TOKEN` ကြောင့် image history ထဲ secret ပေါက်ကြားသော Dockerfile ကို BuildKit `--mount=type=secret` + pinned digest ဖြင့် ပြင်ဆင်စစ်ဆေးပါ",
          setup: "rm -rf /var/tmp/lt_doc_3 && mkdir -p /var/tmp/lt_doc_3 && printf 'FROM node:22-alpine\\nARG NPM_TOKEN\\nRUN echo //registry/:_authToken=$NPM_TOKEN > .npmrc\\n' > /var/tmp/lt_doc_3/Dockerfile",
          command: "cat <<'EOF' > /var/tmp/lt_doc_3/Dockerfile\n# syntax=docker/dockerfile:1\nFROM node:22-alpine AS build\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci --omit=dev\nCOPY . .\nFROM gcr.io/distroless/nodejs22-debian12:nonroot\nWORKDIR /app\nCOPY --from=build /app /app\nCMD [\"server.js\"]\nEOF\ngrep -q -- '--mount=type=secret,id=npmrc' /var/tmp/lt_doc_3/Dockerfile && ! grep -q 'ARG NPM_TOKEN' /var/tmp/lt_doc_3/Dockerfile && echo 'BUILDKIT_SECRET_SAFE_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "`ARG NPM_TOKEN` မပါတော့ဘဲ BuildKit `--mount=type=secret` နှင့် distroless nonroot stage ပါဝင်ကြောင်း `BUILDKIT_SECRET_SAFE_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "BUILDKIT_SECRET_SAFE_OK", hintMy: "BuildKit secret mount နှင့် zero ARG secret ဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:BUILDKIT_SECRET_SAFE_OK",
            failHintMy: "BuildKit secret mount နှင့် zero ARG secret ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Production Dockerfile audit သည် pinned base tag, multi-stage `COPY --from=`, non-root `USER`, နှင့် exec-form `CMD [...]` တို့ ပါဝင်ကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.docker.hardening",
          animation: { scene: "DockerBuildSteps", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_doc_3"],
          capturedOn: "Rocky Linux 9/10 (offline Dockerfile audit)",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LD.4",
      titleMy: "Internal Tier Network Segmentation & Rootless Podman SELinux `:Z` Triage Lab",
      sectionRefs: ["D.3", "D.5", "D.6", "D.8"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LD.4.1",
          titleMy: "Compose `internal: true` backend network + `/run/secrets` file secret + Rocky Linux SELinux `:Z` bind mount config ကို ပြင်ဆင်အတည်ပြုပါ",
          setup: "rm -rf /var/tmp/lt_doc_4 && mkdir -p /var/tmp/lt_doc_4 && printf 'environment: [\"DB_PASS=secret\"]\\nvolumes: [\"./data:/data\"]\\n' > /var/tmp/lt_doc_4/compose.yaml",
          command: "cat <<'EOF' > /var/tmp/lt_doc_4/compose.yaml\nservices:\n  api:\n    image: ghcr.io/acme/api@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\n    read_only: true\n    cap_drop: [\"ALL\"]\n    volumes:\n      - ./config:/etc/app:ro,Z\n    secrets: [db_password]\n    networks: [frontend, backend]\n  db:\n    image: postgres:16-alpine\n    networks: [backend]\nnetworks:\n  frontend: {}\n  backend:\n    internal: true\nsecrets:\n  db_password:\n    file: ./db_password.txt\nEOF\ngrep -q 'internal: true' /var/tmp/lt_doc_4/compose.yaml && grep -q ':ro,Z' /var/tmp/lt_doc_4/compose.yaml && grep -q 'cap_drop:' /var/tmp/lt_doc_4/compose.yaml && echo 'DOCKER_TIER_SELINUX_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Backend `internal: true` network, `:ro,Z` SELinux label, `cap_drop: [ALL]`, နှင့် file secret အားလုံး ပါဝင်ပြီး `DOCKER_TIER_SELINUX_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "DOCKER_TIER_SELINUX_OK", hintMy: "Internal network, `:ro,Z` label နှင့် `cap_drop` ပါဝင်ရမည်။" }],
          gate: {
            validator: "contains:DOCKER_TIER_SELINUX_OK",
            failHintMy: "Internal network, `:ro,Z` label နှင့် `cap_drop` ပါဝင်ရမည်။",
            passTraceMy: "Gate pass — Production Dockerfile audit သည် pinned base tag, multi-stage `COPY --from=`, non-root `USER`, နှင့် exec-form `CMD [...]` တို့ ပါဝင်ကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.docker.hardening",
          animation: { scene: "BridgeNetwork", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_doc_4"],
          capturedOn: "Rocky Linux 9/10 (offline Compose/Podman audit)",
          beyondBook: true,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QD.1",
      type: "mcq",
      conceptIds: ["docker.build.layer-cache"],
      sectionRef: "D.2",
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
      conceptIds: ["docker.runtime.exec-form"],
      sectionRef: "D.2",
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
      conceptIds: ["docker.security.privileged-socket"],
      sectionRef: "D.6",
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
    {
      id: "QD.4",
      type: "mcq",
      conceptIds: ["docker.build.buildkit-secrets"],
      sectionRef: "D.2",
      promptMy: "Dockerfile build ချိန်တွင် private package registry token တစ်ခုကို image layer နှင့် `docker history` ထဲ လုံးဝမကျန်စေဘဲ အလုံခြုံဆုံး ထည့်သုံးနည်းမှာ အဘယ်နည်း။",
      options: [
        "BuildKit secret mount (`RUN --mount=type=secret,id=token ...`) သုံးခြင်း",
        "`ENV API_TOKEN=secret` ဟု ရေးခြင်း",
        "`ARG API_TOKEN=secret` ဟု ရေးခြင်း",
        "Token ကို `COPY` လုပ်ပြီး နောက် `RUN rm` ဖြင့် ဖျက်ခြင်း"
      ],
      answer: "BuildKit secret mount (`RUN --mount=type=secret,id=token ...`) သုံးခြင်း",
      explainMy: "BuildKit `--mount=type=secret` သည် build step အတွင်း `/run/secrets/` တွင် ယာယီသာ mount ပေးပြီး မည်သည့် image layer ထဲတွင်မျှ မသိမ်းပါ။",
      distractorWhyMy: {
        "`ENV API_TOKEN=secret` ဟု ရေးခြင်း": "`docker inspect` နှင့် runtime env ထဲ ထာဝရ ကျန်နေမည်။",
        "`ARG API_TOKEN=secret` ဟု ရေးခြင်း": "`docker history` layer metadata ထဲတွင် plaintext ပေါ်နေမည်။",
        "Token ကို `COPY` လုပ်ပြီး နောက် `RUN rm` ဖြင့် ဖျက်ခြင်း": "OCI layers များသည် immutable ဖြစ်၍ အရင် `COPY` layer ထဲတွင် token ဆက်ရှိနေမည်။"
      },
      difficulty: "core",
    },
    {
      id: "QD.5",
      type: "mcq",
      conceptIds: ["docker.ops.oom-exit137"],
      sectionRef: "D.6",
      promptMy: "Production container တစ်ခုသည် `Exit Code 137` ဖြင့် ရုတ်တရက် ရပ်သွားပြီး `docker inspect` တွင် `OOMKilled: true` ပြနေသည်။ အကြောင်းရင်းမှာ အဘယ်နည်း။",
      options: [
        "Container သည် သတ်မှတ်ထားသော cgroup memory limit ကျော်သွား၍ Linux kernel OOM killer က SIGKILL (128 + 9) ဖြင့် ရပ်လိုက်ခြင်း",
        "App က clean exit (0) ဖြင့် ရပ်လိုက်ခြင်း",
        "Container port 80 မအားသောကြောင့်",
        "SELinux က DNS ပိတ်လိုက်သောကြောင့်"
      ],
      answer: "Container သည် သတ်မှတ်ထားသော cgroup memory limit ကျော်သွား၍ Linux kernel OOM killer က SIGKILL (128 + 9) ဖြင့် ရပ်လိုက်ခြင်း",
      explainMy: "Linux exit code `128 + 9 (SIGKILL) = 137` ဖြစ်ပြီး `OOMKilled: true` သည် memory limit (`--memory`) ကျော်သွားကြောင်း သက်သေဖြစ်သည်။",
      distractorWhyMy: {
        "App က clean exit (0) ဖြင့် ရပ်လိုက်ခြင်း": "Clean exit သည် code 0 ဖြစ်သည်။",
        "Container port 80 မအားသောကြောင့်": "Port bind error သည် Exit 1 ဖြစ်တတ်သည်။",
        "SELinux က DNS ပိတ်လိုက်သောကြောင့်": "OOMKilled သည် memory cgroup နှင့်သာ ဆိုင်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QD.6",
      type: "mcq",
      conceptIds: ["docker.podman.selinux-relabel"],
      sectionRef: "D.8",
      promptMy: "SELinux `Enforcing` ဖွင့်ထားသော Rocky Linux host ပေါ်တွင် host directory တစ်ခုကို Podman container တစ်ခုတည်းသို့ private bind mount လုပ်ရာတွင် `Permission denied` မဖြစ်စေရန် မည်သည့် option ထည့်ရမည်နည်း။",
      options: [
        "`:Z` (private SELinux MCS relabel: `-v ./data:/app/data:Z`)",
        "`--privileged` ဖွင့်ပစ်ခြင်း",
        "`setenforce 0` ဖြင့် SELinux ပိတ်ပစ်ခြင်း",
        "`:latest` tag ထည့်ခြင်း"
      ],
      answer: "`:Z` (private SELinux MCS relabel: `-v ./data:/app/data:Z`)",
      explainMy: "`:Z` option သည် bind-mounted directory ကို ထို container တစ်ခုတည်းသာ ဖတ်/ရေးခွင့်ရှိသော private SELinux MCS label (`container_file_t`) တပ်ပေးသည်။",
      distractorWhyMy: {
        "`--privileged` ဖွင့်ပစ်ခြင်း": "Security isolation အားလုံးကို ဖျက်ဆီးပစ်သည်။",
        "`setenforce 0` ဖြင့် SELinux ပိတ်ပစ်ခြင်း": "Host security hardening ကို မပိတ်ရ။",
        "`:latest` tag ထည့်ခြင်း": "Image tag သည် bind mount permissions နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QD.7",
      type: "mcq",
      conceptIds: ["docker.compose.secrets"],
      sectionRef: "D.5",
      promptMy: "Docker Compose တွင် database password ကို `environment: POSTGRES_PASSWORD=secret` အစား `secrets:` block (`/run/secrets/db_password`) + `POSTGRES_PASSWORD_FILE` သုံးရခြင်း၏ အဓိကအကြောင်းရင်းမှာ အဘယ်နည်း။",
      options: [
        "Plain environment variables များသည် `docker inspect` နှင့် `/proc/*/environ` တွင် အလွယ်တကူ ပေါက်ကြားနိုင်သောကြောင့်",
        "Postgres သည် environment variables မဖတ်နိုင်သောကြောင့်",
        "Compose တွင် `environment:` key မရှိသောကြောင့်",
        "Secrets block သည် CPU speed ၂ ဆ မြန်စေသောကြောင့်"
      ],
      answer: "Plain environment variables များသည် `docker inspect` နှင့် `/proc/*/environ` တွင် အလွယ်တကူ ပေါက်ကြားနိုင်သောကြောင့်",
      explainMy: "File-based secrets (`/run/secrets/`) သည် tmpfs ပေါ်တွင်သာ mount ဖြစ်ပြီး container inspect metadata နှင့် child process env leaks များမှ ကာကွယ်ပေးသည်။",
      distractorWhyMy: {
        "Postgres သည် environment variables မဖတ်နိုင်သောကြောင့်": "ဖတ်နိုင်သော်လည်း security best practice မဟုတ်ပါ။",
        "Compose တွင် `environment:` key မရှိသောကြောင့်": "ရှိသော်လည်း non-secret config အတွက်သာ သုံးသင့်သည်။",
        "Secrets block သည် CPU speed ၂ ဆ မြန်စေသောကြောင့်": "Performance နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QD.8",
      type: "spot-the-bug",
      conceptIds: ["docker.network.bridge-internal"],
      sectionRef: "D.3",
      promptMy: "Containers နှစ်ခု (`api` နှင့် `db`) ကို default `docker0` bridge network ပေါ်တွင် run ထားရာ `api` မှ `ping db` ခေါ်သော်လည်း `bad address 'db'` ဖြစ်နေသည်။ Root cause မှာ အဘယ်နည်း။",
      options: [
        "Default `bridge` network တွင် automatic container-name DNS resolution မပါဝင်ပါ — user-defined bridge network (`docker network create appnet`) ဖန်တီးချိတ်ဆက်မှ embedded DNS (`127.0.0.11`) အလုပ်လုပ်သည်",
        "Docker containers များသည် TCP/IP networking မပံ့ပိုးပါ",
        "`db` container ကို `--privileged` မဖွင့်ခဲ့၍ဖြစ်သည်",
        "`docker.sock` ကို mount မလုပ်ခဲ့၍ဖြစ်သည်"
      ],
      answer: "Default `bridge` network တွင် automatic container-name DNS resolution မပါဝင်ပါ — user-defined bridge network (`docker network create appnet`) ဖန်တီးချိတ်ဆက်မှ embedded DNS (`127.0.0.11`) အလုပ်လုပ်သည်",
      explainMy: "User-defined bridge network များသည် automatic container-name DNS resolution နှင့် better isolation ကို ပေးစွမ်းသည်။",
      distractorWhyMy: {
        "Docker containers များသည် TCP/IP networking မပံ့ပိုးပါ": "Linux network namespaces + veth/bridge TCP/IP ကို အပြည့်ပံ့ပိုးသည်။",
        "`db` container ကို `--privileged` မဖွင့်ခဲ့၍ဖြစ်သည်": "DNS resolution အတွက် privileged မလိုပါ။",
        "`docker.sock` ကို mount မလုပ်ခဲ့၍ဖြစ်သည်": "Socket mount သည် host security risk ဖြစ်ပြီး networking နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QD.9",
      type: "output-interpret",
      conceptIds: ["docker.storage.volumes-backup"],
      sectionRef: "D.4",
      promptMy: "Developer တစ်ဦးသည် Postgres container ကို named volume မချိတ်ဘဲ run ထားပြီး `docker rm -f pg && docker run postgres:16-alpine` ပြန်run လိုက်ရာ database tables အားလုံး ပျောက်သွားသည်။ ဘာကြောင့်နည်း။",
      options: [
        "Container ၏ OverlayFS writable upper layer သည် ephemeral ဖြစ်ပြီး `docker rm` နှင့်အတူ ဖျက်ခံရသောကြောင့် — persistent data အတွက် named volume (`-v pgdata:/var/lib/postgresql/data`) နှင့် consistent `pg_dump` backup လိုအပ်သည်",
        "Postgres 16 သည် tables များကို RAM ထဲတွင်သာ သိမ်းသောကြောင့်",
        "Alpine Linux သည် disk write ခွင့်မပြုသောကြောင့်",
        "`docker run` သည် network namespace ကို ဖျက်ပစ်သောကြောင့်"
      ],
      answer: "Container ၏ OverlayFS writable upper layer သည် ephemeral ဖြစ်ပြီး `docker rm` နှင့်အတူ ဖျက်ခံရသောကြောင့် — persistent data အတွက် named volume (`-v pgdata:/var/lib/postgresql/data`) နှင့် consistent `pg_dump` backup လိုအပ်သည်",
      explainMy: "Container lifecycle နှင့် storage lifecycle ကို named volume ဖြင့် ခွဲထုတ်ထားမှ container recreate/upgrade လုပ်တိုင်း data မပျောက်မည်။",
      distractorWhyMy: {
        "Postgres 16 သည် tables များကို RAM ထဲတွင်သာ သိမ်းသောကြောင့်": "Disk (`/var/lib/postgresql/data`) ပေါ် သိမ်းသော်လည်း container writable layer ထဲရောက်နေလျှင် rm နှင့်အတူ ပျက်သည်။",
        "Alpine Linux သည် disk write ခွင့်မပြုသောကြောင့်": "Write ခွင့်ပြုသည်။",
        "`docker run` သည် network namespace ကို ဖျက်ပစ်သောကြောင့်": "Storage persistence နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QD.10",
      type: "mcq",
      conceptIds: ["docker.supplychain.sbom-cosign"],
      sectionRef: "D.7",
      promptMy: "Production container image supply-chain security တွင် `syft` (SBOM), `trivy` (scanner), နှင့် `cosign` တို့၏ တာဝန်ခွဲဝေမှု အမှန်မှာ အဘယ်နည်း။",
      options: [
        "`syft` = image ထဲရှိ packages/libraries စာရင်း (SBOM) ထုတ်သည် · `trivy` = CVEs & misconfigs စစ်သည် · `cosign` = image digest ကို cryptographically sign & verify လုပ်သည်",
        "၃ ခုလုံးသည် container logs ကြည့်ရန် tool များသာ ဖြစ်သည်",
        "`cosign` သည် Dockerfile ကို Go code သို့ compile လုပ်ပေးသည်",
        "`trivy` သည် container CPU scheduling ကို ထိန်းချုပ်သည်"
      ],
      answer: "`syft` = image ထဲရှိ packages/libraries စာရင်း (SBOM) ထုတ်သည် · `trivy` = CVEs & misconfigs စစ်သည် · `cosign` = image digest ကို cryptographically sign & verify လုပ်သည်",
      explainMy: "SBOM visibility (`syft`) + vulnerability gating (`trivy`) + cryptographic provenance (`cosign`) ၃ ခုပေါင်းစပ်မှ end-to-end container supply-chain integrity ရသည်။",
      distractorWhyMy: {
        "၃ ခုလုံးသည် container logs ကြည့်ရန် tool များသာ ဖြစ်သည်": "Supply-chain security tools များဖြစ်သည်။",
        "`cosign` သည် Dockerfile ကို Go code သို့ compile လုပ်ပေးသည်": "Sigstore signing/verification CLI ဖြစ်သည်။",
        "`trivy` သည် container CPU scheduling ကို ထိန်းချုပ်သည်": "Vulnerability/IaC/secret scanner ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QD.11",
      type: "command-fill",
      conceptIds: ["docker.podman.selinux-relabel"],
      sectionRef: "D.8",
      promptMy: "SELinux Enforcing ဖွင့်ထားသော Rocky Linux host ပေါ်တွင် rootless Podman container တစ်ခုတည်းသာ သီးသန့်သုံးမည့် host directory `./data` ကို bind mount လုပ်ရာ၌ suffix flag ဖြည့်ပါ- `-v ./data:/app/data:______`",
      answer: "Z",
      acceptableAnswers: [":Z", "ro,Z", "rw,Z"],
      explainMy: "`:Z` (capital Z) သည် container တစ်ခုတည်းအတွက် private unshared SELinux MCS label (`container_file_t`) ချပေးပြီး `:z` (lowercase) သည် containers အများကြား share လုပ်ရန်ဖြစ်သည်။",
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
