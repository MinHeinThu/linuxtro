import {
  AreaBox,
  CommitNode,
  CurvedArrow,
  FileChip,
  FlowArrow,
  RefTag,
  SvgArrowDefs,
} from "../../git/svgPrimitives";
import type { GitDiagramSpec } from "../../git/types";

export const INTERMEDIATE_DOCKER_DIAGRAMS: Record<string, GitDiagramSpec> = {
  "d6-image-oci-layers": {
    id: "d6-image-oci-layers",
    title: "Container Image Anatomy — RootFS Layers vs Config & OCI Bundle",
    sectionRef: "D.6.1–D.6.2",
    ariaLabel: "How Dockerfile instructions split into RootFS layers and Config JSON, and how OCI image layout unpacks into a runtime bundle",
    legend: ["Blue = Filesystem layers (blobs)", "Green = Runtime config / rootless bundle", "Amber = Overridable defaults"],
    steps: [
      {
        shortLabel: "1. RootFS vs Config JSON",
        command: "podman image inspect --format '{{json .Config}}' alpine:3.21 | jq",
        captionMy: "Dockerfile instructions များသည် အပိုင်း ၂ ခုခွဲသွားသည် — FROM/COPY/RUN က immutable RootFS layers (tar blobs) ထပ်တိုးပြီး USER/ENV/CMD က Config JSON metadata ကိုသာ ပြင်သည်။",
        takeawayMy: "Config JSON သည် default သာဖြစ်၍ runtime တွင် --user 10001 သို့မဟုတ် K8s securityContext ဖြင့် အမြဲ override လုပ်နိုင်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={18} w={200} h={184} title="Dockerfile Recipe" subtitle="2 instruction groups" tone="default">
              <FileChip x={10} y={54} w={180} name="FROM / COPY / RUN" badge="FS" tone="accent" />
              <FileChip x={10} y={92} w={180} name="USER / ENV / CMD" badge="CFG" tone="warn" />
              <FileChip x={10} y={130} w={180} name="WORKDIR / EXPOSE" badge="CFG" tone="warn" />
            </AreaBox>

            <FlowArrow prefix={p} x1={216} y1={84} x2={304} y2={70} tone="accent" label="new layer" />
            <FlowArrow prefix={p} x1={216} y1={132} x2={304} y2={156} tone="warn" label="empty_layer" labelDy={16} />

            <AreaBox x={308} y={16} w={436} h={92} title="RootFS — Immutable Read-Only Layers (No Kernel!)" tone="accent" active>
              <CommitNode x={80} y={60} label="Base OS" sub="alpine rootfs" tone="accent" w={126} h={42} />
              <FlowArrow prefix={p} x1={143} y1={60} x2={170} y2={60} tone="accent" />
              <CommitNode x={232} y={60} label="Deps Layer" sub="shared libs" tone="accent" w={118} h={42} />
              <FlowArrow prefix={p} x1={291} y1={60} x2={316} y2={60} tone="accent" />
              <CommitNode x={374} y={60} label="App Binary" sub="/app/api" tone="ok" w={110} h={42} />
            </AreaBox>

            <AreaBox x={308} y={118} w={436} h={84} title="Image Config JSON (Runtime Defaults → Overridable)" tone="warn">
              <FileChip x={10} y={40} w={204} name='User: "" (root!)' badge="WARN" tone="danger" />
              <FileChip x={222} y={40} w={204} name="--user 10001" badge="SAFE" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. OCI Layout → Bundle",
        command: "skopeo copy docker://... oci:/var/tmp/lt_oci && umoci unpack --rootless ...",
        captionMy: "Registry မှ OCI Image Layout (oci-layout, index.json, sha256 blobs) ကို skopeo ဖြင့် ဆွဲယူပြီး umoci unpack --rootless ဖြင့် runc/crun တိုက်ရိုက် run နိုင်သော rootfs/ + config.json bundle အဖြစ် ဖြည်ချသည်။",
        takeawayMy: "config.json ထဲတွင် namespaces နှင့် /sys/fs/cgroup (ro,nosuid,noexec,nodev) mount စည်းမျဉ်းများ အတိအကျ ပါဝင်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={24} w={234} h={172} title="OCI Image Layout (skopeo)" subtitle="/var/tmp/lt_alpine_oci" tone="accent">
              <FileChip x={10} y={52} w={214} name="oci-layout" badge="v1.0.0" tone="default" />
              <FileChip x={10} y={88} w={214} name="index.json" badge="manifest" tone="accent" />
              <FileChip x={10} y={124} w={214} name="blobs/sha256/*" badge="tar.gz" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={248} y1={110} x2={346} y2={110} tone="ok" label="umoci unpack" />

            <AreaBox x={350} y={24} w={244} h={172} title="OCI Runtime Bundle" subtitle="--rootless unpacked" tone="ok" active>
              <FileChip x={10} y={52} w={224} name="rootfs/ (/bin,/etc)" badge="DIR" tone="ok" />
              <FileChip x={10} y={88} w={224} name="config.json (ns/caps)" badge="SPEC" tone="ok" />
              <FileChip x={10} y={124} w={224} name="/sys/fs/cgroup mount" badge="RO" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={594} y1={110} x2={638} y2={110} tone="ok" label="run" />
            <CommitNode x={694} y={110} label="crun / runc" sub="PID 1 spawn" tone="ok" w={104} h={56} />
          </svg>
        ),
      },
    ],
  },

  "d6-multistage-build": {
    id: "d6-multistage-build",
    title: "Multi-Stage Build & .dockerignore — Shrinking the Attack Surface",
    sectionRef: "D.6.3",
    ariaLabel: "Comparing a bloated single-stage image with compilers and secrets against a clean multi-stage non-root distroless image",
    legend: ["Red = Bloated attack surface", "Green = Minimal production runtime"],
    steps: [
      {
        shortLabel: "1. Single-Stage Bloat (Risk)",
        command: "FROM golang:1.23 + COPY . . (no .dockerignore, no USER)",
        captionMy: "Single-stage build တွင် compiler, bash, curl, package manager များသာမက .dockerignore မပါ၍ .git/ နှင့် .env ဖိုင်များပါ production image ထဲ ရောက်သွားပြီး UID 0 (root) ဖြင့် run နေသည်။",
        takeawayMy: "Attacker RCE ရသွားပါက image ထဲ အဆင်သင့်ပါနေသော shell/curl/compiler များဖြင့် ချက်ချင်း lateral attack လုပ်နိုင်သည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 215">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={20} w={250} h={175} title="Build Context (No .dockerignore)" subtitle="Everything sent to builder!" tone="danger">
              <FileChip x={12} y={50} w={226} name="cmd/api/main.go" badge="SRC" tone="default" />
              <FileChip x={12} y={86} w={226} name=".git/ + .env + *.pem" badge="LEAKED!" tone="danger" />
              <FileChip x={12} y={122} w={226} name="node_modules/ (huge)" badge="BLOAT" tone="warn" />
            </AreaBox>

            <FlowArrow prefix={p} x1={274} y1={108} x2={346} y2={108} tone="danger" label="COPY . ." />

            <AreaBox x={350} y={20} w={390} h={175} title="Production Image (~850 MB · UID 0 ROOT)" subtitle="golang:1.23 + full OS userland" tone="danger" active>
              <FileChip x={12} y={50} w={178} name="/app/payments-api" badge="APP" tone="accent" />
              <FileChip x={200} y={50} w={178} name="gcc + go + git" badge="EXTRA" tone="danger" />
              <FileChip x={12} y={88} w={178} name="/bin/bash + curl" badge="SHELL" tone="danger" />
              <FileChip x={200} y={88} w={178} name=".env / .git" badge="SECRET!" tone="danger" />
              <FileChip x={12} y={126} w={366} name="200+ OS CVEs + Living-off-the-Land tools" badge="UNSAFE" tone="danger" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Multi-Stage + .dockerignore",
        command: "COPY --from=builder --chown=10001:10001 /out/payments-api /app/",
        captionMy: ".dockerignore က .git/.env ကို ကြိုဖြတ်ချပြီး Stage 1 (builder) တွင် compile လုပ်ကာ Stage 2 (distroless:nonroot) ထဲသို့ static binary တစ်ခုတည်းကိုသာ UID 10001 ဖြင့် ကူးယူသည်။",
        takeawayMy: "Compiler, shell, package manager နှင့် secrets လုံးဝမပါသော ~15 MB immutable non-root runtime image ရရှိသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 215">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={20} w={196} h={175} title=".dockerignore Filter" subtitle="Drops .git, .env, *.key" tone="ok">
              <FileChip x={10} y={52} w={176} name="go.mod / go.sum" badge="CACHE" tone="ok" />
              <FileChip x={10} y={88} w={176} name="cmd/api/*.go" badge="PASS" tone="ok" />
              <FileChip x={10} y={124} w={176} name=".env / .git" badge="DROP" tone="muted" />
            </AreaBox>

            <FlowArrow prefix={p} x1={210} y1={108} x2={240} y2={108} tone="accent" />

            <AreaBox x={244} y={20} w={196} h={175} title="Stage 1: AS builder" subtitle="Discarded after build" tone="warn" dashed>
              <FileChip x={10} y={52} w={176} name="golang:1.23-alpine" badge="SDK" tone="warn" />
              <FileChip x={10} y={88} w={176} name="CGO_ENABLED=0" badge="STATIC" tone="accent" />
              <FileChip x={10} y={124} w={176} name="/out/payments-api" badge="BIN" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={440} y1={142} x2={528} y2={142} tone="ok" label="COPY --from" labelDy={-8} />

            <AreaBox x={532} y={20} w={214} h={175} title="Stage 2: Final (~15 MB)" subtitle="distroless/static:nonroot" tone="ok" active>
              <FileChip x={10} y={52} w={194} name="USER 10001" badge="NON-ROOT" tone="ok" />
              <FileChip x={10} y={88} w={194} name="No shell / No dnf" badge="MINIMAL" tone="ok" />
              <FileChip x={10} y={124} w={194} name="/app/payments-api" badge="BIN" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d7-supply-chain-slsa": {
    id: "d7-supply-chain-slsa",
    title: "Software Supply Chain — SLSA Build, Sigstore Keyless Sign & Admission Gate",
    sectionRef: "D.7.1–D.7.7",
    ariaLabel: "Three-stage supply chain pipeline from ephemeral SLSA L3 build and SBOM generation to Sigstore keyless signing and Kubernetes admission verification",
    legend: ["Blue = Build & OCI artifacts", "Purple = Keyless OIDC/Sigstore", "Green = Verified admission"],
    steps: [
      {
        shortLabel: "1. Ephemeral SLSA Build + SBOM",
        command: "hadolint Dockerfile && docker buildx build --secret ... --sbom=true --provenance=mode=max",
        captionMy: "Ephemeral rootless runner ပေါ်တွင် Hadolint lint → BuildKit secret mount → Image (@sha256 digest) + CycloneDX/SPDX SBOM + SLSA Provenance ကို တစ်ပါတည်း ထုတ်လုပ်သည်။",
        takeawayMy: "Job ပြီးသည်နှင့် runner VM ပျက်သွားသဖြင့် cross-build poisoning မဖြစ်နိုင်ဘဲ secret များလည်း layer ထဲ မကျန်ပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 215">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={22} w={432} h={172} title="Ephemeral Rootless CI Runner (SLSA Level 3 · No docker.sock)" tone="accent" active>
              <CommitNode x={66} y={96} label="Hadolint" sub="Lint gate" tone="warn" w={100} h={48} />
              <FlowArrow prefix={p} x1={116} y1={96} x2={146} y2={96} tone="accent" />
              <CommitNode x={222} y={96} label="BuildKit / Podman" sub="--mount=secret" tone="accent" w={148} h={48} />
              <FlowArrow prefix={p} x1={296} y1={96} x2={326} y2={96} tone="ok" />
              <CommitNode x={374} y={96} label="Trivy" sub="CVE gate" tone="ok" w={84} h={48} />
              <text x={216} y={156} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">
                Isolated per-job VM · destroyed immediately after push
              </text>
            </AreaBox>

            <FlowArrow prefix={p} x1={446} y1={108} x2={492} y2={108} tone="ok" label="push" />

            <AreaBox x={496} y={22} w={250} h={172} title="Private OCI Registry" subtitle="OCI v1.1 Referrers" tone="ok">
              <FileChip x={12} y={50} w={226} name="api@sha256:4a5b..." badge="IMAGE" tone="ok" />
              <FileChip x={12} y={88} w={226} name="image-sbom.cdx.json" badge="SBOM" tone="accent" />
              <FileChip x={12} y={126} w={226} name="slsa-provenance" badge="SLSA" tone="beyond" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Sigstore Keyless Signing",
        command: "cosign sign --yes ghcr.io/myorg/api@sha256:4a5b...",
        captionMy: "Long-lived private key မသိမ်းဘဲ CI OIDC token ကို Fulcio CA ဆီ ပြ၍ ၁၀ မိနစ်သက်တမ်းရှိ ယာယီ cert ဖြင့် @sha256 digest ကို sign လုပ်ပြီး Rekor immutable log တွင် မှတ်တမ်းတင်သည်။",
        takeawayMy: "Mutable tag (:1.4) အစား immutable @sha256 digest ကို sign လုပ်မှသာ registry tag overwrite attack ကို ကာကွယ်နိုင်သည်။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 215">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={96} y={108} label="Cosign CLI" sub="CI OIDC Token" tone="accent" w={138} h={52} />
            <FlowArrow prefix={p} x1={165} y1={90} x2={252} y2={62} tone="beyond" label="1. OIDC" />
            <CommitNode x={338} y={54} label="Fulcio CA" sub="10-min ephemeral cert" tone="beyond" w={164} h={50} />
            <FlowArrow prefix={p} x1={165} y1={126} x2={252} y2={156} tone="beyond" label="2. tlog entry" labelDy={14} />
            <CommitNode x={338} y={162} label="Rekor Log" sub="Append-only Merkle log" tone="beyond" w={164} h={50} />

            <FlowArrow prefix={p} x1={420} y1={54} x2={514} y2={92} tone="ok" label="3. attach" />
            <FlowArrow prefix={p} x1={420} y1={162} x2={514} y2={126} tone="ok" />

            <AreaBox x={518} y={32} w={224} h={150} title="Signed OCI Artifact" subtitle="Zero static signing keys!" tone="ok" active>
              <FileChip x={10} y={50} w={204} name="api@sha256:4a5b..." badge="PIN" tone="ok" />
              <FileChip x={10} y={88} w={204} name="cosign .sig + .att" badge="OK" tone="beyond" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "3. Admission Controller Gate",
        command: "cosign verify --certificate-oidc-issuer=... api@sha256:4a5b...",
        captionMy: "Deploy ဝင်ခါနီး cluster ဝင်ပေါက်တွင် Kyverno / OPA Admission Controller က trusted registry, Cosign signature, SBOM/SLSA provenance နှင့် non-root policy ကို အလိုအလျောက် စစ်ဆေးပိတ်ဆို့သည်။",
        takeawayMy: "Signature ကို cluster admission gate တွင် verify မလုပ်ပါက image sign လုပ်ထားခြင်းသည် အကျိုးမရှိပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 215">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={112} y={64} label="Unsigned :latest" sub="typosquatted / tampered" tone="danger" w={184} h={46} />
            <CommitNode x={112} y={152} label="Signed @sha256:" sub="OIDC + SBOM + non-root" tone="ok" w={184} h={46} />

            <FlowArrow prefix={p} x1={204} y1={64} x2={292} y2={88} tone="danger" />
            <FlowArrow prefix={p} x1={204} y1={152} x2={292} y2={126} tone="ok" />

            <AreaBox x={292} y={32} w={212} h={150} title="Admission Gate" subtitle="Kyverno / OPA Enforce" tone="accent" active>
              <FileChip x={10} y={50} w={192} name="1. Digest & Registry" badge="CHK" tone="accent" />
              <FileChip x={10} y={84} w={192} name="2. Cosign + Rekor" badge="CHK" tone="beyond" />
              <FileChip x={10} y={118} w={192} name="3. CVE=0 & Non-Root" badge="CHK" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={500} y1={72} x2={568} y2={62} tone="danger" label="DENY" />
            <RefTag x={652} y={62} label="403 REJECTED" tone="danger" solid w={132} />

            <FlowArrow prefix={p} x1={500} y1={144} x2={568} y2={152} tone="ok" label="ALLOW" />
            <CommitNode x={652} y={152} label="Production Pod" sub="Verified workload" tone="ok" w={144} h={48} />
          </svg>
        ),
      },
    ],
  },

  "d8-cve-backport-loop": {
    id: "d8-cve-backport-loop",
    title: "Vulnerability Triage — Distro Backports, VEX & Immutable Rebuild Loop",
    sectionRef: "D.8.1–D.8.5",
    ariaLabel: "How distro security backports and OpenVEX eliminate false positives, and how daily SBOM rescanning drives immutable image rebuilds",
    legend: ["Red = Naive NVD false positive / mutable hot-patch", "Green = Distro OVAL + VEX + immutable rebuild"],
    steps: [
      {
        shortLabel: "1. Backports & OpenVEX Triage",
        command: "rpm -q --changelog openssl-libs | grep CVE && trivy image --vex app.openvex.json ...",
        captionMy: "NVD version တစ်ခုတည်းကိုသာ ကြည့်လျှင် RHEL/Rocky security backport (-27.el9_4) ကို False Positive ပြတတ်သည်။ Distro OVAL feed + OpenVEX (unreachable code path) တွဲစစ်မှ တိကျသော risk triage ရမည်။",
        takeawayMy: "CVE တစ်ခု image ထဲ ရှိနေရုံဖြင့် exploitable မဟုတ်ပါ — distro advisory + VEX status ဖြင့် စစ်ထုတ်ပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={18} w={218} h={182} title="Image Package Metadata" subtitle="RPM / APK / go.mod" tone="default">
              <FileChip x={10} y={50} w={198} name="openssl-3.0.7-27.el9" badge="RPM" tone="accent" />
              <FileChip x={10} y={88} w={198} name="libfoo v1.2 (unused)" badge="GO" tone="warn" />
              <FileChip x={10} y={126} w={198} name="libbar v2.0 (called)" badge="CVE!" tone="danger" />
            </AreaBox>

            <FlowArrow prefix={p} x1={232} y1={72} x2={308} y2={62} tone="danger" label="NVD only" />
            <FlowArrow prefix={p} x1={232} y1={142} x2={308} y2={150} tone="ok" label="OVAL + VEX" />

            <AreaBox x={312} y={18} w={432} h={80} title="Naive NVD-Only Scanner (High Noise)" tone="danger">
              <FileChip x={10} y={38} w={202} name="openssl 3.0.7!" badge="FALSE POS" tone="danger" />
              <FileChip x={220} y={38} w={202} name="libfoo unused!" badge="NOISE" tone="warn" />
            </AreaBox>

            <AreaBox x={312} y={110} w={432} h={90} title="Distro Advisory (OVAL) + OpenVEX Filtering" tone="ok" active>
              <FileChip x={10} y={42} w={132} name="-27.el9" badge="FIXED" tone="ok" />
              <FileChip x={150} y={42} w={134} name="VEX: skip" badge="SAFE" tone="ok" />
              <FileChip x={292} y={42} w={130} name="libbar" badge="PATCH" tone="danger" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Daily SBOM Rescan → Rebuild",
        command: "grype sbom:sbom.cdx.json --only-fixed --fail-on high",
        captionMy: "Build ချိန် 0 CVEs ဖြစ်ခဲ့သော image သည် ၃ လအကြာတွင် Heartbleed ကဲ့သို့ CVE အသစ်ပေါ်နိုင်သည်။ ထို့ကြောင့် Stored SBOM ကို နေ့စဉ် rescan လုပ်ပြီး vulnerability တွေ့လျှင် immutable image အသစ် rebuild + rolling replace လုပ်ရမည်။",
        takeawayMy: "Running container ထဲ exec ဝင်ပြီး dnf/apt update ဘယ်တော့မှ မလုပ်ပါနှင့် — SBOM နှင့် signature ကို ဖျက်ဆီးပြီး drift ဖြစ်စေသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={86} y={76} label="CI Build Gate" sub="trivy --exit-code 1" tone="accent" w={144} h={50} />
            <FlowArrow prefix={p} x1={158} y1={76} x2={236} y2={76} tone="accent" label="save SBOM" />
            <CommitNode x={316} y={76} label="24h SBOM Rescan" sub="grype sbom:*.json" tone="warn" w={156} h={50} />
            <FlowArrow prefix={p} x1={394} y1={76} x2={466} y2={76} tone="danger" label="new CVE!" />
            <CommitNode x={548} y={76} label="CI Auto-Rebuild" sub="Patched base/deps" tone="ok" w={160} h={50} />
            <FlowArrow prefix={p} x1={624} y1={76} x2={668} y2={76} tone="ok" />
            <RefTag x={710} y={76} label="Rollout" tone="ok" solid w={74} />

            <CurvedArrow prefix={p} d="M 710 100 C 710 144, 312 144, 312 104" tone="ok" dashed />

            <AreaBox x={44} y={148} w={672} h={56} title="NEVER Patch Live Containers (Immutability Rule)" tone="danger">
              <text x={336} y={46} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--danger)">
                ✕ docker exec dnf update → breaks SBOM + Cosign + replica parity  |  ✓ Always rebuild + --read-only replace
              </text>
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d9-compose-gitops": {
    id: "d9-compose-gitops",
    title: "Declarative Workloads — Hardened Compose Stack & Pull-Based GitOps",
    sectionRef: "D.9.1–D.9.3",
    ariaLabel: "Hardened multi-tier Docker Compose and Quadlet topology compared with Pull-Based GitOps continuous reconciliation",
    legend: ["Blue = Frontend / Git desired state", "Green = Internal / Pull reconciler", "Red = Push CI / ClickOps risk"],
    steps: [
      {
        shortLabel: "1. Hardened Compose / Quadlet",
        command: "docker compose -f compose.yaml config --quiet && /usr/libexec/podman/quadlet -dryrun -user",
        captionMy: "payments-api ကို 127.0.0.1 loopback bind + UID 10001 + read_only + cap_drop: ALL ဖြင့် ထားပြီး payments-db ကို internet egress လုံးဝပိတ်ထားသော internal: true backend network ထဲ သီးသန့်ခွဲထားသည်။",
        takeawayMy: "DB password ကို ENV ထဲမထည့်ဘဲ /run/secrets/db_password (tmpfs) မှ ဖတ်စေပြီး service_healthy ဖြင့် startup order ထိန်းသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 222">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={70} y={108} label="127.0.0.1:8080" sub="Reverse proxy" tone="accent" w={124} h={48} />
            <FlowArrow prefix={p} x1={132} y1={108} x2={182} y2={108} tone="accent" label="dmz" />

            <AreaBox x={186} y={24} w={214} h={176} title="payments-api (Hardened)" subtitle="UID 10001 · read_only: true" tone="ok" active>
              <FileChip x={10} y={50} w={194} name="cap_drop: [ALL]" badge="LOCK" tone="ok" />
              <FileChip x={10} y={86} w={194} name="no-new-privileges" badge="LOCK" tone="ok" />
              <FileChip x={10} y={122} w={194} name="/run/secrets/db" badge="TMPFS" tone="beyond" />
            </AreaBox>

            <FlowArrow prefix={p} x1={400} y1={108} x2={508} y2={108} tone="ok" label="internal: true" />

            <AreaBox x={512} y={24} w={234} h={176} title="payments-db (Isolated)" subtitle="NO host port · NO egress" tone="accent">
              <FileChip x={10} y={50} w={214} name="user: 70:70" badge="NON-ROOT" tone="ok" />
              <FileChip x={10} y={86} w={214} name="pg_isready check" badge="READY" tone="accent" />
              <FileChip x={10} y={122} w={214} name="volume: db_data" badge="DATA" tone="default" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Push CI vs Pull-Based GitOps",
        command: "flux get kustomizations -A && argocd app diff payments-prod",
        captionMy: "Push CI တွင် ပြင်ပ runner က cluster admin key ကိုင်ထားရပြီး manual drift ကို မသိနိုင်ပါ။ Pull-Based GitOps (ArgoCD/Flux) တွင် cluster အတွင်းရှိ reconciler က Git repo ကို read-only ဆွဲဖတ်ကာ drift ကို အလိုအလျောက် ပြန်ညှိပေးသည်။",
        takeawayMy: "Git repository သည် Production Control Plane ဖြစ်လာ၍ PR approval, signed commits နှင့် trivy config / conftest policy gates မဖြစ်မနေ လိုအပ်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 222">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={18} y={14} w={724} h={84} title="✕ Traditional Push CI / ClickOps (High Risk)" tone="danger">
              <CommitNode x={96} y={58} label="External CI" sub="Holds admin keys!" tone="danger" w={144} h={38} />
              <FlowArrow prefix={p} x1={168} y1={58} x2={260} y2={58} tone="danger" label="Inbound push" />
              <CommitNode x={358} y={58} label="Prod Cluster" sub="Manual kubectl drift!" tone="warn" w={188} h={38} />
              <text x={594} y={62} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--danger)">
                No self-healing · wide blast radius
              </text>
            </AreaBox>

            <AreaBox x={18} y={110} w={724} h={100} title="✓ Pull-Based GitOps (ArgoCD / Flux · Continuous Reconciliation)" tone="ok" active>
              <CommitNode x={86} y={62} label="Signed Git PR" sub="trivy + conftest" tone="accent" w={136} h={46} />
              <FlowArrow prefix={p} x1={264} y1={62} x2={156} y2={62} tone="ok" label="Read-only pull" />
              <CommitNode x={354} y={62} label="GitOps Controller" sub="In-cluster reconciler" tone="ok" w={176} h={46} />
              <FlowArrow prefix={p} x1={442} y1={62} x2={528} y2={62} tone="ok" label="heal drift" />
              <CommitNode x={618} y={62} label="Prod Cluster" sub="Humans: Read-Only" tone="ok" w={174} h={46} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "d10-seccomp-mac-stack": {
    id: "d10-seccomp-mac-stack",
    title: "Strengthening Isolation — Seccomp-BPF, SELinux/AppArmor & gVisor Sandbox",
    sectionRef: "D.10.1–D.10.4",
    ariaLabel: "Multi-layer kernel sandboxing with Seccomp-BPF syscall filters, SELinux and AppArmor MAC policies, and gVisor user-space kernel",
    legend: ["Amber = Syscall gate (Seccomp)", "Blue = MAC LSM (SELinux/AppArmor)", "Purple = User-space sandbox (gVisor)"],
    steps: [
      {
        shortLabel: "1. Seccomp-BPF + MAC LSM",
        command: "grep Seccomp /proc/self/status && podman run -v /var/tmp/app:/data:Z ...",
        captionMy: "Container process ၏ syscall တိုင်းသည် (1) Seccomp-BPF filter (40+ dangerous syscalls ကို EPERM ပိတ်) နှင့် (2) MAC LSM (Rocky 9/10 SELinux container_t + MCS :Z သို့ Ubuntu AppArmor) နှစ်ထပ်လုံးကို ဖြတ်ကျော်ရသည်။",
        takeawayMy: "SELinux Enforcing host တွင် container UID 0 ဖြစ်နေလျှင်ပင် label မကိုက်သော host etc_t/user_home_t ဖိုင်များကို kernel က Permission denied ပိတ်ချသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={76} y={110} label="App Process" sub="container_t · c1,c2" tone="default" w={132} h={52} />
            <FlowArrow prefix={p} x1={142} y1={110} x2={204} y2={110} tone="warn" label="syscall" />

            <AreaBox x={208} y={24} w={184} h={172} title="1. Seccomp-BPF" subtitle="Seccomp: 2 (filter)" tone="warn" active>
              <FileChip x={10} y={52} w={164} name="read / write" badge="ALLOW" tone="ok" />
              <FileChip x={10} y={88} w={164} name="reboot / kmod" badge="EPERM" tone="danger" />
              <FileChip x={10} y={124} w={164} name="mount / clock" badge="EPERM" tone="danger" />
            </AreaBox>

            <FlowArrow prefix={p} x1={392} y1={110} x2={452} y2={110} tone="accent" label="pass" />

            <AreaBox x={456} y={24} w={196} h={172} title="2. MAC LSM Gate" subtitle="SELinux / AppArmor" tone="accent" active>
              <FileChip x={10} y={52} w={176} name="container_file_t" badge="OK" tone="ok" />
              <FileChip x={10} y={88} w={176} name="other MCS c3,c4" badge="DENY" tone="danger" />
              <FileChip x={10} y={124} w={176} name="etc_t / shadow" badge="DENY" tone="danger" />
            </AreaBox>

            <FlowArrow prefix={p} x1={652} y1={110} x2={680} y2={110} tone="ok" />
            <CommitNode x={718} y={110} label="Host" sub="Kernel" tone="ok" w={68} h={52} />
          </svg>
        ),
      },
      {
        shortLabel: "2. gVisor User-Space Kernel",
        command: "docker run --runtime=runsc ...  (K8s RuntimeClass: gvisor)",
        captionMy: "Shared host kernel CVE (ဥပမာ Dirty COW) ကိုပါ ကာကွယ်ရန် untrusted workloads များတွင် gVisor (runsc) ကို သုံးသည်။ Go ဖြင့် ရေးထားသော Sentry က syscalls ကို ကြားဖြတ်ကိုင်တွယ်ပြီး Gofer က ဖိုင် I/O ကို proxy လုပ်ပေးသည်။",
        takeawayMy: "Container process သည် host kernel ဆီ တိုက်ရိုက် syscall မခေါ်နိုင်တော့သဖြင့် kernel attack surface အလွန်ကျဉ်းသွားသည် (I/O latency tradeoff ရှိသည်)။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={80} y={110} label="Untrusted App" sub="Container code" tone="warn" w={132} h={52} />
            <FlowArrow prefix={p} x1={146} y1={110} x2={222} y2={110} tone="beyond" label="intercept" />

            <AreaBox x={226} y={22} w={294} h={176} title="gVisor Sandbox (runsc · User-Space Kernel)" subtitle="Memory-safe Go + strict seccomp" tone="beyond" active>
              <CommitNode x={98} y={84} label="Sentry" sub="User-space kernel" tone="beyond" w={152} h={48} />
              <FlowArrow prefix={p} x1={98} y1={108} x2={98} y2={132} tone="accent" />
              <CommitNode x={98} y={150} label="Gofer Proxy" sub="9P / LISAFS FS proxy" tone="accent" w={152} h={34} />
              <RefTag x={232} y={84} label="systrap/kvm" tone="beyond" w={98} />
              <text x={232} y={144} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--fg-2)">
                Narrow host
              </text>
              <text x={232} y={158} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--fg-2)">
                syscall subset
              </text>
            </AreaBox>

            <FlowArrow prefix={p} x1={520} y1={110} x2={590} y2={110} tone="ok" label="tiny API" />
            <CommitNode x={668} y={110} label="Host Linux Kernel" sub="Shielded from app" tone="ok" w={148} h={56} />
          </svg>
        ),
      },
    ],
  },

  "d11-escape-defenses": {
    id: "d11-escape-defenses",
    title: "Breaking vs Hardening Isolation — 4 Escape Vectors & Shrink-Wrap Stack",
    sectionRef: "D.11.1–D.11.5",
    ariaLabel: "Four common container misconfiguration escape paths contrasted against the five-layer hardened shrink-wrap defense stack",
    legend: ["Red = Instant host root takeover path", "Green = Hardened non-root defense stack"],
    steps: [
      {
        shortLabel: "1. Four Classic Escape Traps",
        command: "podman inspect --format '{{.HostConfig.Privileged}} {{.HostConfig.Binds}}' ...",
        captionMy: "Kernel zero-day မလိုဘဲ configuration အမှား ၁ ခုတည်းဖြင့် isolation ပြိုလဲနိုင်သည် — (1) UID 0 + SUID escalation, (2) --privileged (41+ caps + /dev/*), (3) /, /etc, /var/log bind mount, (4) /var/run/docker.sock သို့ --pid=host။",
        takeawayMy: "/var/run/docker.sock write access သို့မဟုတ် --privileged ပေးလိုက်ခြင်းသည် container isolation ကို ဖျက်၍ host root ပေးလိုက်ခြင်းနှင့် အတူတူဖြစ်သည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 222">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={18} y={18} w={454} h={186} title="4 Misconfiguration Escape Vectors (One Flag Breaks Isolation)" tone="danger">
              <FileChip x={12} y={40} w={430} name="1. Default UID 0 + SUID binary (NoNewPrivs=0)" badge="ROOT" tone="danger" />
              <FileChip x={12} y={76} w={430} name="2. --privileged (41+ caps, /dev/*, no Seccomp/LSM)" badge="ESCAPE" tone="danger" />
              <FileChip x={12} y={112} w={430} name="3. Host mounts: -v /:/host, /etc, writable /var/log" badge="FS OWN" tone="danger" />
              <FileChip x={12} y={148} w={430} name="4. -v /var/run/docker.sock or --pid=host" badge="HOST ROOT" tone="danger" />
            </AreaBox>

            <FlowArrow prefix={p} x1={472} y1={110} x2={548} y2={110} tone="danger" label="breakout!" />

            <AreaBox x={552} y={42} w={190} h={138} title="Host OS Compromised" subtitle="Full UID 0 Takeover" tone="danger" active>
              <CommitNode x={95} y={88} label="Host Root (UID 0)" sub="All containers exposed" tone="danger" w={162} h={52} />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. 5-Lock Hardened Shrink-Wrap",
        command: "podman run --user 10001:10001 --cap-drop=ALL --security-opt=no-new-privileges:true --read-only ...",
        captionMy: "Production container တိုင်းတွင် ခံတပ် ၅ ထပ် — Rootless Podman (userns) + Numeric Non-Root UID + NoNewPrivs=1 + CapBnd=0 (--cap-drop=ALL) + --read-only & scoped :ro,Z — ကို default တပ်ဆင်ထားရမည်။",
        takeawayMy: "Privilege တစ်ခု တကယ်လိုအပ်လျှင် --privileged လုံးဝမဖွင့်ဘဲ --cap-drop=ALL ပြီးမှ လိုအပ်သော capability ၁ ခုတည်းသာ --cap-add လုပ်ပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 222">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={18} w={464} h={186} title="5-Lock Shrink-Wrap Container Baseline (Rocky 9/10)" tone="ok" active>
              <FileChip x={12} y={40} w={440} name="Lock 1: Rootless Podman (/etc/subuid userns)" badge="USERNS" tone="ok" />
              <FileChip x={12} y={76} w={440} name="Lock 2: --user 10001:10001 + no-new-privileges" badge="NNP=1" tone="ok" />
              <FileChip x={12} y={112} w={440} name="Lock 3: --cap-drop=ALL (CapEff=0000000000000000)" badge="0 CAPS" tone="ok" />
              <FileChip x={12} y={148} w={440} name="Lock 4-5: --read-only + :ro,Z + NO sock/host ns" badge="ISOLATED" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={480} y1={110} x2={558} y2={110} tone="ok" label="contained" />

            <AreaBox x={562} y={42} w={180} h={138} title="Host OS Protected" subtitle="Blast Radius ≈ Zero" tone="ok">
              <CommitNode x={90} y={88} label="Host Kernel Safe" sub="SELinux + UserNS" tone="ok" w={154} h={52} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },
};
