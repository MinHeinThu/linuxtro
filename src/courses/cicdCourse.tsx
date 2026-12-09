import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const CicdCh01 = lazy(() => import("./cicd-book/c01.mdx"));
const CicdCh02 = lazy(() => import("./cicd-book/c02.mdx"));
const CicdCh03 = lazy(() => import("./cicd-book/c03.mdx"));
const CicdCh04 = lazy(() => import("./cicd-book/c04.mdx"));
const CicdCh05 = lazy(() => import("./cicd-book/c05.mdx"));
const CicdCh06 = lazy(() => import("./cicd-book/c06.mdx"));

const PIPE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. CI (Verify & Build)",
    tag: "FAST FEEDBACK",
    tagTone: "accent",
    heading: "Continuous Integration: Push/PR → Lint → Unit Tests → Build Artifact → Security Scan",
    bodyMy: "Code push/PR တိုင်းတွင် automated linter, unit tests, static analysis (SAST), နှင့် container vulnerability scan (Trivy) တို့ 100% pass မှသာ merge ခွင့်ပြုသည်။",
    kpis: [{ label: "Goal", value: "Fail Fast on PR" }, { label: "Artifact", value: "Build Once, Promote", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Build-once principle: Staging တွင် test ပြီးသား exact image digest ကိုသာ Prod သို့ promote လုပ်ပါ" }],
  },
  {
    shortLabel: "2. CD (Deliver & Rollback)",
    tag: "SAFE DEPLOY",
    tagTone: "ok",
    heading: "Continuous Delivery/Deployment: Staging → Approval/Smoke → Prod Canary → Auto-Rollback",
    bodyMy: "Staging deploy ပြီး smoke tests အောင်မှ production သို့ Blue-Green သို့ Canary ဖြင့် ဖြည်းဖြည်းချင်း traffic လွှဲပြီး error rate တက်ပါက ချက်ချင်း rollback လုပ်သည်။",
    kpis: [{ label: "Delivery", value: "Manual Prod Gate" }, { label: "Deployment", value: "Full Auto + Rollback", tone: "ok" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Database schema migrations များသည် expand-and-contract (backward-compatible) ဖြစ်ရမည်" }],
  },
];

function CicdPipelineDiagram() {
  return (
    <DiagramStage
      title="CicdPipelineDiagram — End-to-End CI/CD Pipeline Stages"
      sectionRef="CI.1"
      steps={PIPE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="CI/CD pipeline stages">
          {[
            { t: "1. Lint & Test", s: "Unit + SAST", x: 20, hi: step === 0 },
            { t: "2. Build & Scan", s: "OCI + Trivy", x: 205, hi: step === 0 },
            { t: "3. Stage & Smoke", s: "Exact Digest", x: 390, hi: step === 1 },
            { t: "4. Prod Canary", s: "5% -> 100%", x: 575, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="46" x2="185" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const GHA_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Workflow Structure",
    tag: "YAML",
    tagTone: "ok",
    heading: ".github/workflows/*.yml: on: -> permissions: -> jobs: -> steps:",
    bodyMy: "Job တိုင်းသည် fresh ephemeral runner VM (`ubuntu-latest`) ပေါ်တွင် parallel run ပြီး `needs: [test]` ဖြင့် dependency order သတ်မှတ်ကာ `concurrency:` ဖြင့် stale runs များ cancel လုပ်နိုင်သည်။",
    kpis: [{ label: "Isolation", value: "Fresh Runner per Job", tone: "ok" }, { label: "Deps", value: "needs: [lint, test]" }],
    diffs: [{ kind: "add", symbol: "+", text: "Least privilege အတွက် top-level `permissions: contents: read` အမြဲသတ်မှတ်ပါ" }],
  },
];

function GhaWorkflowDiagram() {
  return (
    <DiagramStage
      title="GhaWorkflowDiagram — GitHub Actions Jobs, Matrix & Concurrency"
      sectionRef="CI.2"
      steps={GHA_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="GitHub Actions workflow execution">
          {[
            { t: "on: [push, PR]", s: "permissions: read", x: 24 },
            { t: "jobs: test (matrix)", s: "Parallel Runners", x: 274 },
            { t: "jobs: deploy", s: "needs: [test] + env", x: 524 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="92" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="106" y="34" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">{b.s}</text>
              {i < 2 ? <line x1="212" y1="46" x2="250" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const CISEC_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. OIDC & Pinning",
    tag: "ZERO STATIC KEYS",
    tagTone: "ok",
    heading: "OIDC Short-Lived Tokens + SHA-Pinned Actions + Zero Script Injection",
    bodyMy: "AWS long-lived access keys များ GitHub Secrets ထဲ မသိမ်းဘဲ **OIDC (`id-token: write`)** ဖြင့် temporary STS credentials ယူပါ; third-party actions များကို full 40-char commit SHA ဖြင့် pin လုပ်ပါ။",
    kpis: [{ label: "Cloud Auth", value: "OIDC (No Static Keys)", tone: "ok" }, { label: "Injection", value: "Env Var, Not ${{ }}" }],
    diffs: [{ kind: "err", symbol: "!", text: "run: ထဲတွင် ${{ github.event.pull_request.title }} တိုက်ရိုက်မထည့်ပါနှင့် (command injection!) — env: မှတစ်ဆင့် ဖတ်ပါ" }],
  },
];

function CicdSecurityDiagram() {
  return (
    <DiagramStage
      title="CicdSecurityDiagram — CI/CD Supply-Chain Security (OIDC & Injection Prevention)"
      sectionRef="CI.3"
      steps={CISEC_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="CI/CD OIDC and supply chain security">
          {[
            { t: "GitHub Runner", s: "OIDC JWT (id-token)", x: 24 },
            { t: "AWS STS", s: "AssumeRoleWithWebId", x: 274 },
            { t: "15-Min Temp Creds", s: "Zero Static Keys!", x: 524 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="92" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="106" y="34" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">{b.s}</text>
              {i < 2 ? <line x1="212" y1="46" x2="250" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const DEPLOY_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Blue-Green",
    tag: "INSTANT SWITCH",
    tagTone: "accent",
    heading: "Blue-Green: Green (v2) အပြည့်အစုံ Test ပြီးမှ Load Balancer ကို 100% ကူးပြောင်းသည်",
    bodyMy: "Rollback လုပ်လိုလျှင် LB target ကို Blue (v1) သို့ စက္ကန့်ပိုင်းအတွင်း ပြန်လှည့်ရုံသာဖြစ်သော်လည်း deploy ချိန်တွင် compute capacity ၂ ဆ လိုအပ်သည်။",
    kpis: [{ label: "Rollback", value: "Instant LB Switch", tone: "accent" }, { label: "Cost", value: "2x Compute During Cutover" }],
    diffs: [{ kind: "add", symbol: "+", text: "Zero-downtime deploy နှင့် instant rollback အတွက် အကောင်းဆုံးဖြစ်သည်" }],
  },
  {
    shortLabel: "2. Canary Release",
    tag: "GRADUAL RISK",
    tagTone: "ok",
    heading: "Canary: 5% -> 25% -> 100% Traffic ဖြည်းဖြည်းချင်း လွှဲ၍ Error Rate စောင့်ကြည့်သည်",
    bodyMy: "Production traffic 5% ကိုသာ v2 သို့ အရင်ပို့၍ 5xx error rate နှင့် p99 latency ပုံမှန်ဖြစ်မှ 25% → 100% တိုးသွားသဖြင့် blast radius အနည်းဆုံးဖြစ်သည်။",
    kpis: [{ label: "Blast Radius", value: "5% Only", tone: "ok" }, { label: "Gate", value: "5xx & p99 Metrics" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Metrics threshold ကျော်လျှင် automated rollback trigger လုပ်နိုင်သည်" }],
  },
];

function DeployStrategyDiagram() {
  return (
    <DiagramStage
      title="DeployStrategyDiagram — Blue-Green vs Canary Progressive Delivery"
      sectionRef="CI.4"
      steps={DEPLOY_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Blue-green versus canary deployment">
          <g transform="translate(24, 34)">
            <rect width="340" height="122" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Blue-Green Deployment</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--accent)">LB ──▶ Green v2 (100%) | Blue v1 Standby</text>
            <text x="170" y="100" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">Instant cutover &amp; instant rollback</text>
          </g>
          <g transform="translate(396, 34)">
            <rect width="340" height="122" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Canary Deployment</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--accent)">LB ──▶ v1 (95%) + v2 (5% -&gt; 100%)</text>
            <text x="170" y="100" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">Minimal blast radius · Metric-gated</text>
          </g>
        </svg>
      )}
    />
  );
}

const CI_HARDEN_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Hardened Runner & Pinning",
    tag: "SUPPLY CHAIN",
    tagTone: "danger",
    heading: "Zero Static Keys (OIDC) + 40-char Commit SHA Pinning + Protected Prod Environments",
    bodyMy: "Third-party Action များကို `@v4` (mutable tag) အစား 40-character full commit SHA (`@b4ffde65...`) ဖြင့် pin လုပ်ပါ။ `pull_request_target` ဖြင့် fork PR code ကို checkout လုပ် run ခြင်းကို လုံးဝရှောင်ပါ။",
    kpis: [{ label: "Actions", value: "Pin 40-char SHA", tone: "danger" }, { label: "Prod Gate", value: "Required Reviewers" }],
    diffs: [{ kind: "err", symbol: "!", text: "pull_request_target + checkout(pr.head.sha) သည် repository secrets အားလုံးကို fork attacker ထံ ပေါက်ကြားစေသည်!" }],
  },
  {
    shortLabel: "2. Automated Security Gates",
    tag: "DEVSECOPS",
    tagTone: "ok",
    heading: "Secret Scan (Gitleaks) → SAST (Semgrep/CodeQL) → SCA/Trivy → SLSA Provenance Attestation",
    bodyMy: "Pipeline တိုင်းတွင် leaked secrets, vulnerable dependencies (CVE), နှင့် container misconfigurations များကို merge မဖြစ်မီ block လုပ်ပြီး production artifact ကို SLSA provenance signature ဖြင့် sign လုပ်သည်။",
    kpis: [{ label: "Scanners", value: "Gitleaks + CodeQL + Trivy", tone: "ok" }, { label: "Integrity", value: "SLSA / Cosign" }],
    diffs: [{ kind: "add", symbol: "+", text: "GitHub Environments တွင် production deploy မတိုင်မီ 2 reviewers + branch policy (`main` only) ကန့်သတ်ထားပါ" }],
  },
];

function CicdHardeningDiagram() {
  return (
    <DiagramStage
      title="CicdHardeningDiagram — End-to-End CI/CD Supply-Chain Security Hardening"
      sectionRef="CI.6"
      steps={CI_HARDEN_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="CI/CD supply chain security hardening gates">
          {[
            { t: "1. Pin & Isolate", s: "40-char SHA · OIDC", x: 20, hi: step === 0 },
            { t: "2. Secret & SAST", s: "Gitleaks + CodeQL", x: 205, hi: step === 1 },
            { t: "3. Image & SBOM", s: "Trivy + Cosign", x: 390, hi: step === 1 },
            { t: "4. Prod Gate", s: "Env Approval + main", x: 575, hi: step === 0 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="46" x2="185" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

export const CICD_COURSE: CourseTrack = {
  id: "cicd",
  number: "04",
  slug: "cicd",
  titleEn: "CI/CD Pipelines (Beginner to Advanced)",
  titleMy: "CI/CD Foundations (Tracks A–E): Pipeline-as-Code, DORA, Test/Scan/SBOM, OIDC Supply-Chain Security, Canary & Observability",
  referenceBook: "Continuous Delivery (Humble & Farley) · DORA · SLSA v1.2 · GitHub Actions Security Hardening · 2026 Curriculum (Tracks A–E)",
  subtitleMy: "CI/CD အခြေခံနှင့် DORA Metrics မှစ၍ Test Pyramid, Build-Once Artifacts, SAST/Trivy/SBOM, GitLab CI Translation, OIDC + 40-char SHA Pinning + Injection Defense, Feature Flags/Canary နှင့် 12-Factor Observability အထိ Tracks A–E အပြည့်အစုံ။",
  modules: [
    {
      id: "ci-m1",
      code: "CI.1",
      contentMdx: CicdCh01,
      level: "Beginner",
      titleEn: "Track A: CI/CD Foundations, Pipeline-as-Code & DORA Metrics",
      titleMy: "CI vs Delivery vs Deployment, Pipeline-as-Code, First GitHub Action & DORA 4 Elite Metrics",
      summaryMy: "Code ကို manual SSH ဝင် deploy လုပ်ခြင်း၏ human errors များကို **Pipeline-as-Code** (`.github/workflows/*.yml` ကို repo ထဲတွင် code ကဲ့သို့ PR review လုပ်၍ ထိန်းသိမ်းခြင်း) ဖြင့် ဖယ်ရှားပြီး **DORA** metrics ဖြင့် pipeline ထိရောက်မှုကို တိုင်းတာသည်။",
      diagram: () => <CicdPipelineDiagram />,
      deepDiveMy: [
        "**Deployment Pipeline as Falsification (*Continuous Delivery Pipelines* Ch 2–3):** Deployment pipeline ၏ ရည်ရွယ်ချက်မှာ Release Candidate တစ်ခု production အတွက် မသင့်တော်ကြောင်း အမြန်ဆုံး/အသက်သာဆုံး သက်သေပြ (fail fast) ရန်ဖြစ်သည်။ Stage အားလုံး pass ဖြစ်သွားသော artifact သည် releasable ဖြစ်ကြောင်း သက်သေရသည်။",
        "**CI vs Continuous Delivery vs Continuous Deployment:** **Continuous Integration** = push/PR တိုင်းတွင် automated lint + test + build; **Continuous Delivery** = staging အထိ auto-deploy ပြီး human approval တစ်ချက်ဖြင့် prod တင်နိုင်; **Continuous Deployment** = gates အားလုံး pass လျှင် auto prod deploy။",
        "**Pipeline-as-Code Trust Boundary:** Workflow YAML သည် application code ကဲ့သို့ Git repo ထဲတွင် ရှိပြီး Branch Protection + PR Review ဖြင့်သာ ပြင်ခွင့်ပေးရမည် (unreviewed workflow edit သည် arbitrary code execution on CI runner ဖြစ်စေသည်)။",
        "**Exit Codes Drive Pipelines:** Step command က exit code `0` ပြန်လျှင် PASS ဖြစ်ပြီး non-zero (`1`) ပြန်လျှင် pipeline ချက်ချင်း ရပ်တန့်၍ merge ကို ပိတ်ဆို့သည်။",
        "**DORA 4 Elite Metrics (Scoreboard):** (1) Deployment Frequency (on-demand), (2) Lead Time for Changes (< 1 day), (3) Change Failure Rate (< 5%), (4) Mean Time to Recovery / MTTR (< 1 hour)။",
      ],
      commands: [
        { cmd: "mkdir -p .github/workflows && cat <<'EOF' > .github/workflows/ci.yml\nname: CI\non: [push, pull_request]\npermissions: {}\njobs:\n  test:\n    runs-on: ubuntu-latest\n    permissions:\n      contents: read\n    steps:\n      - uses: actions/checkout@v4\n      - run: echo 'Running unit tests...'\nEOF", noteMy: "Least-privilege top-level `permissions: {}` ပါသော ပထမဆုံး GitHub Actions workflow" },
      ],
      keyPointsMy: [
        "Pipeline-as-code lives in Git and must be protected by PR reviews and branch protection.",
        "Measure real delivery health with the 4 DORA metrics (Frequency, Lead Time, CFR, MTTR).",
      ],
    },
    {
      id: "ci-m2",
      code: "CI.2",
      contentMdx: CicdCh02,
      level: "Intermediate",
      titleEn: "Track B: Test Pyramid, Caching, Immutable Artifacts, SAST, Trivy & SBOM",
      titleMy: "Test Pyramid, Parallelization/Caching, Build-Once Artifacts, SAST, Trivy CVE Gates & SBOM Generation",
      summaryMy: "Fast feedback ရစေရန် **Test Pyramid** (Unit → Integration → E2E) ကို parallel/cache ဖြင့် စီထားပြီး **Build-Once Immutable Artifact** ကို SAST + Trivy + SBOM gates အားလုံး pass မှသာ promote လုပ်ရမည်။",
      diagram: () => <GhaWorkflowDiagram />,
      deepDiveMy: [
        "**Commit Stage → Artifact Repository → Acceptance Stage (*Continuous Delivery Pipelines* Ch 8–10 & 13):** Fast **Commit Stage** (< 5 min) အဆုံးတွင် production တင်မည့် exact bytes (**Release Candidate** / `@sha256:` image) ကို တစ်ကြိမ်တည်း build ၍ **Artifact Repository** တွင် သိမ်းပါ။ **Acceptance Stage** သည် commit တိုင်းအတွက် queue စုမနေဘဲ နောက်ဆုံး passing Release Candidate ကို production-like env တွင် functional + **NFR** (performance, scalability, resilience, security) tests စစ်ဆေးသည်။",
        "**Test Pyramid & Speed:** Fast Unit Tests (seconds, 70%) → Integration/Acceptance Tests (minutes, 20%) → E2E Smoke Tests (10%)။ `actions/cache` နှင့် `matrix:` parallel jobs ဖြင့် feedback time ကို 5 မိနစ်အောက် ထိန်းပါ။",
        "**Automated Security Gates (SAST + Trivy + SBOM):** **SAST** (CodeQL/Semgrep) ဖြင့် source code flaws စစ်၊ **Trivy** (`--severity HIGH,CRITICAL --exit-code 1`) ဖြင့် container/dependency CVEs ပိတ်ဆို့၊ **Syft/Trivy** ဖြင့် **SBOM** (SPDX/CycloneDX) ထုတ်၍ artifact နှင့် တွဲသိမ်းပါ။",
        "**GitHub Actions Concurrency & GitLab CI Translation:** GitHub Actions တွင် `concurrency: { group: ..., cancel-in-progress: true }` ဖြင့် stale PR runs များ cancel လုပ်နိုင်သည်။ GitLab CI (`.gitlab-ci.yml`) တွင် `stages:`, `script:`, `needs:`, `artifacts:`, နှင့် `rules:` ဖြင့် တူညီသော DAG pipeline တည်ဆောက်နိုင်သည်။",
      ],
      keyPointsMy: [
        "Build once, scan once (SAST + Trivy + SBOM), and promote the exact immutable `@sha256:` artifact.",
        "Run fast unit/lint checks first and parallelize heavy test suites with caching.",
      ],
    },
    {
      id: "ci-m3",
      code: "CI.3",
      contentMdx: CicdCh03,
      level: "Advanced",
      titleEn: "Track C: Secrets & Supply-Chain Security (OIDC, SHA Pinning & Injection Defense)",
      titleMy: "OIDC Zero-Static-Key Auth, `permissions: {}`, 40-Char Action SHA Pinning, Script Injection & SLSA v1.2",
      summaryMy: "Pipeline works နှင့် Pipeline is safe ကြား ကွာခြားချက်မှာ Track C ဖြစ်သည်။ Static cloud keys ဖယ်ရှားခြင်း (**OIDC**), Action SHA pinning, script-injection defense, နှင့် **SLSA** provenance တို့သည် non-negotiable ဖြစ်သည်။",
      diagram: () => <CicdSecurityDiagram />,
      deepDiveMy: [
        "**OIDC Federation (Zero Static Cloud Keys):** `AWS_ACCESS_KEY_ID` ကို GitHub Secrets ထဲ မသိမ်းဘဲ job တစ်ခုတည်းတွင် `permissions: { id-token: write }` ဖွင့်၍ CI runner JWT ကို AWS STS (`AssumeRoleWithWebIdentity`) ဖြင့် 15-minute temporary token လဲယူပါ။",
        "**Least-Privilege Tokens:** Workflow top-level တွင် `permissions: {}` (zero default access) ထားပြီး job တစ်ခုချင်းစီတွင်သာ လိုအပ်သော minimum scope (`contents: read`, `packages: write`) ကို ဖွင့်ပေးပါ။",
        "**40-Char Commit SHA Pinning:** Third-party Actions များကို mutable tag (`@v4` — maintainer account hack ခံရလျှင် hijack လုပ်နိုင်) အစား immutable 40-char commit SHA (`uses: actions/checkout@b4ffde65...`) ဖြင့် pin လုပ်ပြီး Dependabot ဖြင့် auto-update လုပ်ပါ။",
        "**Script Injection & `pull_request_target` Defense:** `run: echo \"${{ github.event.pull_request.title }}\"` ဟု တိုက်ရိုက်မရေးရ (RCE command injection!) — `env: PR_TITLE: ${{ ... }}` မှတစ်ဆင့် `\"$PR_TITLE\"` ဟု ဖတ်ပါ။ `pull_request_target` ဖြင့် fork PR code ကို checkout လုပ် run ခြင်း လုံးဝရှောင်ပါ။",
        "**Secret Scanning, Cosign & SLSA v1.2 Tracks (`source/slsa/spec/`):** `gitleaks`/`trufflehog` ဖြင့် repo scan စစ်ပြီး **Cosign** (Sigstore keyless signing) ဖြင့် artifact sign လုပ်ပါ။ **SLSA v1.2** တွင် **Build Track** (build platform + inputs + process ကို tamper-resistant provenance attestations ဖြင့် သက်သေပြခြင်း, L1–L3) အပြင် **Source Track** (source revision ကို reviewed & controlled process ဖြင့် ဖန်တီးကြောင်း attest လုပ်ခြင်း) နှင့် **Verified Properties** တို့ ပါဝင်လာသည်။",
      ],
      warningMy: "NEVER interpolate untrusted `${{ github.event.* }}` strings inside `run:` blocks, and NEVER combine `pull_request_target` with checking out untrusted PR head code!",
      keyPointsMy: [
        "Set top-level `permissions: {}` and use OIDC (`id-token: write`) with zero static AWS keys.",
        "Pin third-party actions to full 40-char commit SHAs and pass untrusted inputs only through `env:`.",
      ],
    },
    {
      id: "ci-m4",
      code: "CI.4",
      contentMdx: CicdCh04,
      level: "Advanced",
      titleEn: "Track D: Deployment Strategies, Feature Flags, Approvals & Rollbacks",
      titleMy: "Rolling vs Blue-Green vs Canary, Feature Flags, Protected Environments & Automated Rollback",
      summaryMy: "Production deploy တိုင်းသည် zero-downtime ဖြစ်ရမည်ဖြစ်ပြီး **Feature Flag** ဖြင့် deploy နှင့် release ကို ခွဲထုတ်ကာ failed health checks တွင် အလိုအလျောက် rollback လုပ်နိုင်ရမည်။",
      diagram: () => <DeployStrategyDiagram />,
      deepDiveMy: [
        "**Rolling vs Blue-Green vs Canary:** **Rolling** = cost သက်သာသော်လည်း v1/v2 ခေတ္တရော run; **Blue-Green** = Green v2 test ပြီးမှ LB 100% switch (instant rollback, 2x compute); **Canary** = traffic 5% → 25% → 100% ဖြည်းဖြည်းလွှဲ၍ 5xx/p99 latency စောင့်ကြည့် (blast radius အနည်းဆုံး)။",
        "**Feature Flags (Decouple Deploy from Release):** Code ကို production သို့ dark-launched deploy တင်ထားပြီး config flag ဖြင့် internal staff 1% → beta 10% → all users 100% ဖွင့်ပေးနိုင်သည် (bug တွေ့လျှင် re-deploy မလုပ်ဘဲ စက္ကန့်ပိုင်းအတွင်း flag ပိတ်ရုံသာ)။",
        "**Protected Environment Promotion & Expand-and-Contract Data Migrations (*Continuous Delivery Pipelines* Ch 14):** `dev → staging → prod` promotion တွင် `production` environment ၌ Required Reviewers + `main`-only branch rule ခံထားပြီး immutable `@sha256:` digest ဖြင့် deploy လုပ်ပါ။ Database schema changes များကို pipeline ထဲတွင် ကြိုတင်စမ်းသပ်ပြီး **Expand-and-Contract** (backward-compatible schema so N & N+1 both run cleanly) ဖြစ်မှ zero-downtime rollback အလုပ်လုပ်မည်။",
        "**Push vs Pull (GitOps) Delivery:** Push CI/CD (GitHub Actions pushing to cloud) သည် CI runner ထံ prod write creds လိုအပ်ပြီး၊ Pull GitOps (ArgoCD inside Kubernetes — P7 Track I) သည် cluster အတွင်းမှ Git state ကို ဆွဲယူ reconcile လုပ်သည်။",
      ],
      keyPointsMy: [
        "Canary minimizes blast radius; Blue-Green gives instant rollback; Feature Flags decouple deploy from release.",
        "Gate production with Protected Environment approvals, immutable `@sha256:` digests, and automated health-check rollbacks.",
      ],
    },
    {
      id: "ci-m5",
      code: "CI.5",
      contentMdx: CicdCh05,
      level: "Advanced",
      titleEn: "Track E: Post-Deploy Observability, 12-Factor Logs & Telemetry Security",
      titleMy: "12-Factor XI Event-Stream Logs, OpenTelemetry, Smoke Tests, Synthetic Monitors & PII Redaction",
      summaryMy: "Deployment သည် green checkmark နှင့် မပြီးပါ — post-deploy smoke tests, **OpenTelemetry** traces/metrics, နှင့် secret/PII redaction ဖြင့် production ကျန်းမာရေးကို ချက်ချင်း အတည်ပြုရမည်။",
      deepDiveMy: [
        "**Logs as Event Streams (12-Factor XI):** App သည် log files များ disk ပေါ် manage မလုပ်ဘဲ structured JSON logs များကို `stdout`/`stderr` သို့သာ ထုတ်ပေးပြီး platform/collector (Fluent Bit / OTel Collector) က central backend သို့ ပို့ရသည်။",
        "**Post-Deploy Verification:** Deploy ပြီးသည်နှင့် automated smoke tests (`curl -f /healthz`), synthetic user journeys, နှင့် 5xx/p99 latency burn check များ run ၍ failure တွေ့ပါက auto-rollback trigger လုပ်ပါ။",
        "**Telemetry Security (PII & Secret Redaction):** Authorization headers, JWT tokens, API keys, နှင့် customer PII များ structured logs နှင့် **OpenTelemetry** spans ထဲ လုံးဝမပါဝင်စေရန် source + collector ingest stage တွင် redact/drop လုပ်ပြီး seeded sensitive-data negative test ဖြင့် verify လုပ်ပါ။",
      ],
      keyPointsMy: [
        "Emit structured JSON logs to `stdout` (12-Factor XI) and verify every deploy with automated smoke tests.",
        "Redact secrets, auth headers, and PII from logs and OpenTelemetry traces before storage.",
      ],
    },
    {
      id: "ci-m6",
      code: "CI.6",
      contentMdx: CicdCh06,
      level: "Advanced",
      titleEn: "DevSecOps Supply-Chain Hardening Checklist & Cold Gate Prep",
      titleMy: "End-to-End CI/CD Security Evidence Contract: Gitleaks, Trivy, OIDC, SHA Pinning & Protected Envs",
      summaryMy: "Modern supply-chain attacks (SolarWinds, Codecov, tj-actions) များကို ကာကွယ်ရန် Production CI/CD pipeline တိုင်းတွင် အောက်ပါ Defense-in-Depth gates များ အပြည့်အစုံ စစ်ဆေးအတည်ပြုရမည်။",
      diagram: () => <CicdHardeningDiagram />,
      deepDiveMy: [
        "**Complete Security Evidence Contract:** (1) Repo contains ZERO static cloud credentials (`gitleaks` verified), (2) Top-level `permissions: {}` with per-job `id-token: write`, (3) All third-party actions pinned to 40-char commit SHAs, (4) Zero untrusted `${{ github.event.* }}` inside `run:`, (5) Trivy CVE gate fails on HIGH/CRITICAL, (6) Production deploy gated by Protected Environment + immutable `@sha256:` digest။",
        "**Self-Hosted Runner Hardening:** Self-hosted runners သုံးရပါက ephemeral (single-job auto-destroy VM/pod) ဖြစ်ရမည်ဖြစ်ပြီး public fork PRs များကို self-hosted runner ပေါ် ဘယ်တော့မှ မ run ပါနှင့်။",
      ],
      warningMy: "Never run untrusted public fork PRs on persistent self-hosted runners — attackers can pivot into your internal corporate VPC!",
      keyPointsMy: [
        "Cold Gate readiness: build → scan with Trivy → push via OIDC with zero static secrets in repo.",
        "Keep self-hosted runners ephemeral and isolated from untrusted public PRs.",
      ],
    },
  ],
  traces: [
    {
      id: "trace.cicd.audit",
      command: "grep -nE 'permissions:|id-token:|github\\.event\\.' .github/workflows/ci.yml",
      sectionRef: "CI.3",
      steps: [
        {
          layer: "user",
          whatMy: "Workflow security audit သည် least-privilege `permissions:`, OIDC `id-token: write`, နှင့် `run:` block ထဲ untrusted `${{ github.event.* }}` script injection မပါကြောင်း စစ်ဆေးသည်။",
          whyMy: "CI/CD supply-chain vulnerabilities များကို PR review အဆင့်ကတည်းက ဖမ်းနိုင်ရန်။",
          verifyWith: "grep -n 'permissions:' .github/workflows/*.yml",
          beyondBook: false,
        },
      ],
    },
  ],
  labs: [
    {
      id: "LC.1",
      titleMy: "Fix GitHub Actions Command Injection & Least-Privilege Permissions",
      sectionRefs: ["CI.2", "CI.3"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LC.1.1",
          titleMy: "Vulnerable Workflow YAML မှ Script Injection နှင့် Static AWS Keys ကို OIDC + env: ဖြင့် ပြင်ဆင်ပါ",
          setup: "rm -rf /tmp/lt_ci_1 && mkdir -p /tmp/lt_ci_1 && cat <<'EOF' > /tmp/lt_ci_1/ci.yml\nname: CI\non: [pull_request]\njobs:\n  check:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo \"${{ github.event.pull_request.title }}\"\nEOF",
          command: "cat <<'EOF' > /tmp/lt_ci_1/ci.yml\nname: CI\non: [pull_request]\npermissions:\n  contents: read\njobs:\n  check:\n    runs-on: ubuntu-latest\n    steps:\n      - env:\n          PR_TITLE: ${{ github.event.pull_request.title }}\n        run: printf '%s\\n' \"$PR_TITLE\"\nEOF\ngrep -E 'contents: read|PR_TITLE:' /tmp/lt_ci_1/ci.yml",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Workflow YAML တွင် `contents: read` နှင့် `env: PR_TITLE` မှတစ်ဆင့် safe quoting သုံးထားကြောင်း အတည်ပြုနိုင်မည်လား။",
          expect: [
            { kind: "contains", value: "contents: read", hintMy: "Least-privilege permissions ပါဝင်ရမည်။" },
            { kind: "contains", value: "PR_TITLE:", hintMy: "Untrusted input ကို env: မှတစ်ဆင့် ပို့ရမည်။" },
          ],
          gate: {
            validator: "contains:contents: read;contains:PR_TITLE:",
            failHintMy: "Least-privilege permissions ပါဝင်ရမည်။",
            passTraceMy: "Gate pass — Workflow security audit သည် least-privilege `permissions:`, OIDC `id-token: write`, နှင့် `run:` block ထဲ untrusted `${{ github.event.* }}` script injection မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.cicd.audit",
          animation: { scene: "CicdPipelineGate2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_ci_1"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LC.2",
      titleMy: "Build Automated CI Quality & Secret-Leak Gate Script (Exit Code Driven)",
      sectionRefs: ["CI.1", "CI.4"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LC.2.1",
          titleMy: "AWS Secret Pattern ပါနေလျှင် Pipeline ကို Fail (Exit 1) ဖြစ်စေသော CI Gate Script စမ်းသပ်ပါ",
          setup: "rm -rf /tmp/lt_ci_2 && mkdir -p /tmp/lt_ci_2 && printf 'AWS_KEY=AKIAIOSFODNN7EXAMPLE\\n' > /tmp/lt_ci_2/app.env",
          command: "if grep -qE 'AKIA[0-9A-Z]{16}' /tmp/lt_ci_2/app.env; then echo 'GATE_BLOCKED_SECRET'; fi && sed -i '/AKIA/d' /tmp/lt_ci_2/app.env && (! grep -qE 'AKIA[0-9A-Z]{16}' /tmp/lt_ci_2/app.env) && echo 'GATE_PASS'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Secret key ရှိနေချိန် `GATE_BLOCKED_SECRET` ထွက်ပြီး ဖယ်ရှားပြီးနောက် `GATE_PASS` ထွက်မည်လား။",
          expect: [
            { kind: "contains", value: "GATE_BLOCKED_SECRET", hintMy: "Secret scanner gate က AKIA pattern ကို ဖမ်းမိရမည်။" },
            { kind: "contains", value: "GATE_PASS", hintMy: "Secret ဖယ်ပြီးနောက် gate pass ဖြစ်ရမည်။" },
          ],
          gate: {
            validator: "contains:GATE_BLOCKED_SECRET;contains:GATE_PASS",
            failHintMy: "Secret scanner gate က AKIA pattern ကို ဖမ်းမိရမည်။",
            passTraceMy: "Gate pass — Workflow security audit သည် least-privilege `permissions:`, OIDC `id-token: write`, နှင့် `run:` block ထဲ untrusted `${{ github.event.* }}` script injection မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.cicd.audit",
          animation: { scene: "CicdPipelineGate2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_ci_2"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LC.3",
      titleMy: "SBOM Integrity, Trivy CRITICAL Gate & OIDC Least-Privilege Workflow Lab",
      sectionRefs: ["CI.2", "CI.3", "CI.6"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LC.3.1",
          titleMy: "SBOM artifact + Trivy CRITICAL fail-closed gate + OIDC `id-token: write` least-privilege workflow ကို ရေးသားစစ်ဆေးပါ",
          setup: "rm -rf /var/tmp/lt_ci_3 && mkdir -p /var/tmp/lt_ci_3 && printf '{\"critical\":1,\"high\":0}\\n' > /var/tmp/lt_ci_3/trivy-report.json",
          command: "cat <<'EOF' > /var/tmp/lt_ci_3/release.yml\npermissions: {}\njobs:\n  supply_chain:\n    runs-on: ubuntu-latest\n    permissions:\n      contents: read\n      id-token: write\n    steps:\n      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683\n      - name: Generate SBOM & Verify Digest\n        run: echo \"syft packages dir:. -o cyclonedx-json > sbom.json\"\n      - name: Trivy Gate\n        run: echo \"trivy image --exit-code 1 --severity CRITICAL $IMAGE_DIGEST\"\nEOF\npython3 -c \"import json; r=json.load(open('/var/tmp/lt_ci_3/trivy-report.json')); print('TRIVY_GATE_BLOCKED' if r['critical']>0 else 'TRIVY_PASS')\" && grep -q '^permissions: {}' /var/tmp/lt_ci_3/release.yml && grep -q 'id-token: write' /var/tmp/lt_ci_3/release.yml && grep -qE '@[0-9a-f]{40}' /var/tmp/lt_ci_3/release.yml && echo 'CICD_SUPPLY_CHAIN_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Trivy CRITICAL=1 ကို gate က block (`TRIVY_GATE_BLOCKED`) ပြီး 40-char SHA pinned OIDC workflow ဖြစ်ကြောင်း `CICD_SUPPLY_CHAIN_OK` ထွက်မည်လား။",
          expect: [
            { kind: "contains", value: "TRIVY_GATE_BLOCKED", hintMy: "CRITICAL CVE ရှိလျှင် fail-closed block ဖြစ်ရမည်။" },
            { kind: "contains", value: "CICD_SUPPLY_CHAIN_OK", hintMy: "OIDC permissions နှင့် 40-char SHA pin ပါဝင်ရမည်။" },
          ],
          gate: {
            validator: "contains:TRIVY_GATE_BLOCKED;contains:CICD_SUPPLY_CHAIN_OK",
            failHintMy: "CRITICAL CVE ရှိလျှင် fail-closed block ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Workflow security audit သည် least-privilege `permissions:`, OIDC `id-token: write`, နှင့် `run:` block ထဲ untrusted `${{ github.event.* }}` script injection မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.cicd.audit",
          animation: { scene: "CicdPipelineGate2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_ci_3"],
          capturedOn: "Rocky Linux 9/10 (offline workflow & gate test)",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LC.4",
      titleMy: "Canary Rollout Approval & Automated Metric Rollback Simulation Lab",
      sectionRefs: ["CI.4", "CI.5"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LC.4.1",
          titleMy: "5% Canary error rate (`2.4% > 1.0%` threshold) တက်လာချိန် automated rollback trigger လုပ်ပြီး post-deploy smoke log စစ်ဆေးပါ",
          setup: "rm -rf /var/tmp/lt_ci_4 && mkdir -p /var/tmp/lt_ci_4 && printf '{\"version\":\"v2.1\",\"canary_5xx_pct\":2.4,\"threshold_pct\":1.0,\"approved\":true}\\n' > /var/tmp/lt_ci_4/canary.json",
          command: "python3 - <<'PY'\nimport json\nc = json.load(open('/var/tmp/lt_ci_4/canary.json'))\nassert c['approved'] is True\naction = 'AUTO_ROLLBACK_TO_V2_0' if c['canary_5xx_pct'] > c['threshold_pct'] else 'PROMOTE_100_PCT'\nassert action == 'AUTO_ROLLBACK_TO_V2_0'\nprint('CANARY_DECISION=' + action)\nPY",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Canary 5xx error rate သည် threshold 1.0% ထက် ကျော်လွန်နေသဖြင့် `CANARY_DECISION=AUTO_ROLLBACK_TO_V2_0` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "CANARY_DECISION=AUTO_ROLLBACK_TO_V2_0", hintMy: "Error threshold ကျော်လျှင် auto-rollback ဆုံးဖြတ်ရမည်။" }],
          gate: {
            validator: "contains:CANARY_DECISION=AUTO_ROLLBACK_TO_V2_0",
            failHintMy: "Error threshold ကျော်လျှင် auto-rollback ဆုံးဖြတ်ရမည်။",
            passTraceMy: "Gate pass — Workflow security audit သည် least-privilege `permissions:`, OIDC `id-token: write`, နှင့် `run:` block ထဲ untrusted `${{ github.event.* }}` script injection မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.cicd.audit",
          animation: { scene: "CicdPipelineGate2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_ci_4"],
          capturedOn: "Rocky Linux 9/10 (canary rollback simulation)",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LC.5",
      titleMy: "Post-Deploy Telemetry PII Redaction & Immutable `@sha256:` Promotion Gate Lab",
      sectionRefs: ["CI.5", "CI.6"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LC.5.1",
          titleMy: "Structured JSON log မှ Bearer token နှင့် email PII ကို redact စစ်ဆေးပြီး mutable `:latest` deploy ကို reject ၍ `@sha256:` digest ကိုသာ လက်ခံသော promotion gate စမ်းသပ်ပါ",
          setup: "rm -rf /var/tmp/lt_ci_5 && mkdir -p /var/tmp/lt_ci_5 && printf '{\"service\":\"api\",\"auth\":\"Bearer SECRET_JWT_99\",\"email\":\"user@example.com\",\"status\":200}\\n' > /var/tmp/lt_ci_5/raw-log.json",
          command: "python3 - <<'PY'\nimport json, re\nlog = json.load(open('/var/tmp/lt_ci_5/raw-log.json'))\nfor k in ('auth', 'email'):\n    if k in log: log[k] = '[REDACTED]'\nout = json.dumps(log)\nassert 'SECRET_JWT_99' not in out and 'user@example.com' not in out\nbad_img = 'ghcr.io/myorg/api:latest'\ngood_img = 'ghcr.io/myorg/api@sha256:' + 'a'*64\npat = re.compile(r'@sha256:[0-9a-f]{64}$')\nassert not pat.search(bad_img) and pat.search(good_img)\nprint('TELEMETRY_REDACTED_AND_DIGEST_ENFORCED')\nPY",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "JWT/email များ `[REDACTED]` ဖြစ်သွားပြီး `:latest` ကို reject ကာ 64-hex `@sha256:` digest ကိုသာ လက်ခံ၍ `TELEMETRY_REDACTED_AND_DIGEST_ENFORCED` ထွက်မည်လား။",
          expect: [
            { kind: "contains", value: "TELEMETRY_REDACTED_AND_DIGEST_ENFORCED", hintMy: "Telemetry PII redaction နှင့် immutable digest gate နှစ်ခုလုံး အောင်မြင်ရမည်။" },
          ],
          gate: {
            validator: "contains:TELEMETRY_REDACTED_AND_DIGEST_ENFORCED",
            failHintMy: "Telemetry PII redaction နှင့် immutable digest gate နှစ်ခုလုံး အောင်မြင်ရမည်။",
            passTraceMy: "Gate pass — Workflow security audit သည် least-privilege `permissions:`, OIDC `id-token: write`, နှင့် `run:` block ထဲ untrusted `${{ github.event.* }}` script injection မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.cicd.audit",
          animation: { scene: "CicdPipelineGate2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_ci_5"],
          capturedOn: "Rocky Linux 9/10 (offline telemetry & digest gate)",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QCI.1",
      type: "spot-the-bug",
      conceptIds: ["cicd.security.script-injection"],
      sectionRef: "CI.3",
      promptMy: "GitHub Actions workflow တွင် `run: echo \"${{ github.event.pull_request.title }}\"` ဟု ရေးထားခြင်းသည် မည်သည့် critical vulnerability ဖြစ်သနည်း။",
      options: [
        "Shell Command Injection (attacker က PR title ထဲ malicious shell commands ထည့်၍ runner ပေါ် RCE လုပ်နိုင်သည် — env: မှတစ်ဆင့် ဖတ်ရမည်)",
        "YAML indentation warning သာဖြစ်သည်",
        "Runner disk full ဖြစ်စေသည်",
        "Git merge conflict ဖြစ်စေသည်"
      ],
      answer: "Shell Command Injection (attacker က PR title ထဲ malicious shell commands ထည့်၍ runner ပေါ် RCE လုပ်နိုင်သည် — env: မှတစ်ဆင့် ဖတ်ရမည်)",
      explainMy: "`${{ ... }}` expression သည် shell script မ run မီ raw text substitution ဖြစ်သွားသဖြင့် untrusted inputs များကို `env:` မှတစ်ဆင့် `\"$VAR\"` ဖြင့်သာ ဖတ်ရသည်။",
      distractorWhyMy: {
        "YAML indentation warning သာဖြစ်သည်": "High-severity Remote Code Execution (RCE) vulnerability ဖြစ်သည်။",
        "Runner disk full ဖြစ်စေသည်": "Disk usage နှင့် မဆိုင်ပါ။",
        "Git merge conflict ဖြစ်စေသည်": "Security injection bug ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QCI.2",
      type: "mcq",
      conceptIds: ["cicd.security.oidc"],
      sectionRef: "CI.3",
      promptMy: "GitHub Actions မှ AWS သို့ deploy လုပ်ရာတွင် long-lived static `AWS_ACCESS_KEY_ID` များ မသိမ်းဘဲ အလုံခြုံဆုံး authenticate လုပ်နည်းမှာ အဘယ်နည်း။",
      options: [
        "OIDC Federation (id-token: write) ဖြင့် AWS STS မှ short-lived temporary credentials ရယူခြင်း",
        "AWS keys များကို Dockerfile ထဲ ENV ဖြင့် ထည့်ထားခြင်း",
        "Root account password ကို GitHub Secrets ထဲ သိမ်းခြင်း",
        "Public S3 bucket ထဲ keys တင်ထားခြင်း"
      ],
      answer: "OIDC Federation (id-token: write) ဖြင့် AWS STS မှ short-lived temporary credentials ရယူခြင်း",
      explainMy: "OIDC သည် static secrets လုံးဝမလိုဘဲ job တစ်ခုချင်းစီအတွက် သက်တမ်းတို STS token ကိုသာ ထုတ်ပေးသည်။",
      distractorWhyMy: {
        "AWS keys များကို Dockerfile ထဲ ENV ဖြင့် ထည့်ထားခြင်း": "Image layers ထဲ credentials leak ဖြစ်သွားမည်။",
        "Root account password ကို GitHub Secrets ထဲ သိမ်းခြင်း": "Root account ကို automation တွင် ဘယ်တော့မှ မသုံးရ။",
        "Public S3 bucket ထဲ keys တင်ထားခြင်း": "ချက်ချင်း account hijack ခံရမည်။"
      },
      difficulty: "core",
    },
    {
      id: "QCI.3",
      type: "mcq",
      conceptIds: ["cicd.deploy.canary"],
      sectionRef: "CI.4",
      promptMy: "Production traffic 5% ကိုသာ version အသစ်သို့ အရင်လွှဲပြီး error rate နှင့် latency စောင့်ကြည့်ကာ အဆင်ပြေမှ 100% တိုးသွားသော deployment strategy မှာ အဘယ်နည်း။",
      options: [
        "Canary Deployment",
        "Recreate (Downtime) Deployment",
        "Manual FTP Upload",
        "Single-Stage Build"
      ],
      answer: "Canary Deployment",
      explainMy: "Canary release သည် blast radius ကို 5% အထိ လျှော့ချပေးပြီး metrics ကောင်းမှ progressive rollout လုပ်သည်။",
      distractorWhyMy: {
        "Recreate (Downtime) Deployment": "Old version အားလုံးပိတ်ပြီးမှ new version ဖွင့်၍ downtime ဖြစ်သည်။",
        "Manual FTP Upload": "Unautomated, error-prone deploy နည်းဟောင်းဖြစ်သည်။",
        "Single-Stage Build": "Container build technique ဖြစ်ပြီး deployment strategy မဟုတ်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QCI.4",
      type: "spot-the-bug",
      conceptIds: ["cicd.security.pr-target"],
      sectionRef: "CI.6",
      promptMy: "Public repository ၏ workflow တစ်ခုတွင် `on: pull_request_target` ဖြင့် `actions/checkout` ကို `ref: ${{ github.event.pull_request.head.sha }}` ဟု ချိန်၍ `npm test` run ထားသည်။ ၎င်းသည် အဘယ်ကြောင့် critical security vulnerability ဖြစ်သနည်း။",
      options: [
        "pull_request_target သည် repo secrets နှင့် write token ပါရှိနေသဖြင့် fork attacker က PR ထဲ malicious test script ထည့်၍ secrets ခိုးယူနိုင်သည်",
        "npm test သည် Linux runner ပေါ်တွင် မ run နိုင်သောကြောင့်",
        "YAML syntax error ဖြစ်သောကြောင့်",
        "GitHub Actions cache မအလုပ်လုပ်တော့သောကြောင့်"
      ],
      answer: "pull_request_target သည် repo secrets နှင့် write token ပါရှိနေသဖြင့် fork attacker က PR ထဲ malicious test script ထည့်၍ secrets ခိုးယူနိုင်သည်",
      explainMy: "Untrusted fork code ကို run ရန် secrets မပါသော `on: pull_request` (read-only token) ကိုသာ အမြဲသုံးရမည်။",
      distractorWhyMy: {
        "npm test သည် Linux runner ပေါ်တွင် မ run နိုင်သောကြောင့်": "Runner capability ပြဿနာမဟုတ်ဘဲ privilege escalation / secret exfiltration bug ဖြစ်သည်။",
        "YAML syntax error ဖြစ်သောကြောင့်": "Valid YAML ဖြစ်သော်လည်း အလွန်အန္တရာယ်များသော security flaw ဖြစ်သည်။",
        "GitHub Actions cache မအလုပ်လုပ်တော့သောကြောင့်": "Cache နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QCI.5",
      type: "mcq",
      conceptIds: ["cicd.security.sha-pinning"],
      sectionRef: "CI.6",
      promptMy: "Third-party GitHub Action တစ်ခုကို supply-chain tag-hijacking attack မှ ကာကွယ်ရန် အလုံခြုံဆုံး pin လုပ်နည်းမှာ အဘယ်နည်း။",
      options: [
        "uses: org/action@<full-40-char-commit-sha> (immutable commit SHA ဖြင့် pin လုပ်ခြင်း)",
        "uses: org/action@main",
        "uses: org/action@v1 (mutable major tag)",
        "uses: org/action@latest"
      ],
      answer: "uses: org/action@<full-40-char-commit-sha> (immutable commit SHA ဖြင့် pin လုပ်ခြင်း)",
      explainMy: "Git tags (`@v1`) နှင့် branches (`@main`) များကို maintainer account compromised ဖြစ်လျှင် force-push ပြောင်းနိုင်သော်လည်း 40-char Git commit SHA သည် immutable ဖြစ်သည်။",
      distractorWhyMy: {
        "uses: org/action@main": "Branch tip သည် အချိန်မရွေး ပြောင်းနိုင်၍ အန္တရာယ်အများဆုံးဖြစ်သည်။",
        "uses: org/action@v1 (mutable major tag)": "Tag hijacking (e.g. tj-actions incident) တွင် mutable tags များကို attacker က ပြန်ရွှေ့ခဲ့သည်။",
        "uses: org/action@latest": "Unpinned mutable reference ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QCI.6",
      type: "mcq",
      conceptIds: ["cicd.dora.metrics"],
      sectionRef: "CI.1",
      promptMy: "Engineering delivery performance ကို တိုင်းတာသော **DORA Metrics 4 ခု** တွင် ပါဝင်သော metrics များမှာ အဘယ်နည်း။",
      options: [
        "Deployment Frequency, Lead Time for Changes, Change Failure Rate (CFR), နှင့် Mean Time to Recovery (MTTR)",
        "Lines of Code, Hours Worked, Number of Commits, နှင့် CPU Clock Speed",
        "Disk IOPS, RAM Usage, Fan Speed, နှင့် Screen Resolution",
        "Number of Branches, Tag Count, File Size, နှင့် Repo Stars"
      ],
      answer: "Deployment Frequency, Lead Time for Changes, Change Failure Rate (CFR), နှင့် Mean Time to Recovery (MTTR)",
      explainMy: "DORA 4 metrics သည် speed (Deployment Frequency, Lead Time) နှင့် stability (CFR, MTTR) နှစ်ဖက်လုံးကို မျှတစွာ တိုင်းတာပေးသည်။",
      distractorWhyMy: {
        "Lines of Code, Hours Worked, Number of Commits, နှင့် CPU Clock Speed": "Vanity metrics များဖြစ်ပြီး delivery quality ကို မတိုင်းနိုင်ပါ။",
        "Disk IOPS, RAM Usage, Fan Speed, နှင့် Screen Resolution": "Hardware metrics များသာ ဖြစ်သည်။",
        "Number of Branches, Tag Count, File Size, နှင့် Repo Stars": "Git metadata များသာ ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QCI.7",
      type: "mcq",
      conceptIds: ["cicd.deploy.feature-flags"],
      sectionRef: "CI.4",
      promptMy: "Code ကို production သို့ deploy တင်ပြီးသားဖြစ်သော်လည်း users များထံ ဖွင့်/ပိတ် (release) ကို re-deploy မလုပ်ဘဲ စက္ကန့်ပိုင်းအတွင်း ထိန်းချုပ်နိုင်စေသော technique မှာ အဘယ်နည်း။",
      options: [
        "Feature Flags (decouple deploy from release)",
        "Manual SSH git pull",
        "Deleting the database",
        "Disabling HTTPS"
      ],
      answer: "Feature Flags (decouple deploy from release)",
      explainMy: "Feature Flags သည် trunk-based development နှင့် progressive rollout တွင် deploy နှင့် release ကို ခွဲထုတ်ပေးသည်။",
      distractorWhyMy: {
        "Manual SSH git pull": "Unautomated, risky deployment method ဖြစ်သည်။",
        "Deleting the database": "Data loss ဖြစ်စေမည်။",
        "Disabling HTTPS": "Security vulnerability ဖြစ်စေမည်။"
      },
      difficulty: "core",
    },
    {
      id: "QCI.8",
      type: "ordering",
      conceptIds: ["cicd.deploy.rollback-approval"],
      sectionRef: "CI.4",
      promptMy: "SLSA / DevSecOps secure release pipeline ၏ မှန်ကန်သော အဆင့်အစီအစဉ်အတိုင်း စီပါ။",
      options: [
        "Canary 5% rollout & automated rollback gate",
        "Build immutable artifact (@sha256) + SBOM & Trivy scan",
        "Sign digest (Cosign) + Production environment approval"
      ],
      answer: [
        "Build immutable artifact (@sha256) + SBOM & Trivy scan",
        "Sign digest (Cosign) + Production environment approval",
        "Canary 5% rollout & automated rollback gate"
      ],
      explainMy: "Build-once artifact + vulnerability gate → cryptographic signing + approval → progressive canary rollout & rollback သည် production delivery risk ကို အနည်းဆုံးဖြစ်စေသည်။",
      difficulty: "core",
    },
    {
      id: "QCI.9",
      type: "spot-the-bug",
      conceptIds: ["cicd.security.oidc"],
      sectionRef: "CI.3",
      promptMy: "AWS IAM OIDC Trust Policy တွင် `\"StringLike\": { \"token.actions.githubusercontent.com:sub\": \"repo:myorg/*\" }` ဟု wildcard ပေးထားခြင်း၏ security flaw မှာ အဘယ်နည်း။",
      options: [
        "Org ထဲရှိ မည်သည့် repo နှင့် မည်သည့် feature/PR branch ကမဆို production deploy IAM role ကို assume လုပ်နိုင်သွားမည် — `repo:myorg/app:ref:refs/heads/main` (သို့ `environment:prod`) ဟု တိတိကျကျ scope ကန့်သတ်ရမည်",
        "OIDC tokens များသည် wildcard ပါလျှင် ဘယ်တော့မှ expire မဖြစ်တော့ပါ",
        "GitHub Actions သည် `StringLike` ကို မပံ့ပိုးပါ",
        "AWS IAM တွင် `sub` claim မရှိပါ"
      ],
      answer: "Org ထဲရှိ မည်သည့် repo နှင့် မည်သည့် feature/PR branch ကမဆို production deploy IAM role ကို assume လုပ်နိုင်သွားမည် — `repo:myorg/app:ref:refs/heads/main` (သို့ `environment:prod`) ဟု တိတိကျကျ scope ကန့်သတ်ရမည်",
      explainMy: "Over-broad OIDC `sub` claim wildcards များသည် untrusted repo/branch မှ production cloud takeover ဖြစ်နိုင်သည့် အဓိက OIDC misconfiguration ဖြစ်သည်။",
      distractorWhyMy: {
        "OIDC tokens များသည် wildcard ပါလျှင် ဘယ်တော့မှ expire မဖြစ်တော့ပါ": "Token TTL သည် short-lived ပဲဖြစ်သော်လည်း unauthorized callers များ assume ခွင့်ရသွားမည်။",
        "GitHub Actions သည် `StringLike` ကို မပံ့ပိုးပါ": "AWS IAM trust policy condition operator ဖြစ်သည်။",
        "AWS IAM တွင် `sub` claim မရှိပါ": "`sub` claim သည် GitHub OIDC subject identity အဓိက field ဖြစ်သည်။"
      },
      difficulty: "deep",
    },
    {
      id: "QCI.10",
      type: "mcq",
      conceptIds: ["cicd.supplychain.sbom-trivy"],
      sectionRef: "CI.2",
      promptMy: "CI pipeline တွင် Trivy vulnerability scanner က CRITICAL CVE တွေ့သော်လည်း step ပေါ်တွင် `continue-on-error: true` ထည့်ထားပါက ဘာပြဿနာဖြစ်မည်နည်း။",
      options: [
        "Security gate သည် fail-open ဖြစ်သွားပြီး CRITICAL vulnerability ပါသော artifact သည် production သို့ အတားအဆီးမရှိ ဆက်တက်သွားမည်",
        "Build speed 5 ဆ မြန်သွားမည်",
        "Trivy သည် CVE များကို အလိုအလျောက် patch လုပ်ပေးမည်",
        "SBOM ဖိုင် size သေးသွားမည်"
      ],
      answer: "Security gate သည် fail-open ဖြစ်သွားပြီး CRITICAL vulnerability ပါသော artifact သည် production သို့ အတားအဆီးမရှိ ဆက်တက်သွားမည်",
      explainMy: "Release security gates များသည် fail-closed (`--exit-code 1`, no `continue-on-error`) ဖြစ်ရမည်ဖြစ်ပြီး exception လိုအပ်ပါက time-bound VEX/ignore entry ဖြင့် auditable ခွင့်ပြုရသည်။",
      distractorWhyMy: {
        "Build speed 5 ဆ မြန်သွားမည်": "Speed နှင့် မဆိုင်ပါ။",
        "Trivy သည် CVE များကို အလိုအလျောက် patch လုပ်ပေးမည်": "Scanner သာဖြစ်ပြီး auto-patcher မဟုတ်ပါ။",
        "SBOM ဖိုင် size သေးသွားမည်": "SBOM size နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QCI.11",
      type: "mcq",
      conceptIds: ["cicd.ops.telemetry-logs"],
      sectionRef: "CI.5",
      promptMy: "CI/CD deployment ပြီးပြီးချင်း post-deploy verification တွင် HTTP `200 OK` smoke check အပြင် 12-factor structured logs များကို ဘာကြောင့် စစ်ဆေးသင့်သနည်း။",
      options: [
        "Background workers/DB migrations/secret-redaction errors များသည် `/health` 200 ပြနေချိန်တွင်ပင် structured `stdout` error logs များတွင် ချက်ချင်းပေါ်တတ်သောကြောင့်",
        "12-factor apps များသည် local disk `/var/log/app.log` ထဲတွင်သာ ရေးရမည်ဖြစ်သောကြောင့်",
        "Logs ထဲတွင် user passwords များ ပါ/မပါ စစ်ပြီး plaintext သိမ်းရန်",
        "HTTP 200 သည် အမြဲတမ်း error code ဖြစ်သောကြောင့်"
      ],
      answer: "Background workers/DB migrations/secret-redaction errors များသည် `/health` 200 ပြနေချိန်တွင်ပင် structured `stdout` error logs များတွင် ချက်ချင်းပေါ်တတ်သောကြောင့်",
      explainMy: "Post-deploy verification သည် health endpoint + error-rate/latency metrics + structured `stdout` error logs ၃ ခုလုံးကို တွဲဖက်စစ်ဆေးမှ silent regression များကို ဖမ်းနိုင်သည်။",
      distractorWhyMy: {
        "12-factor apps များသည် local disk `/var/log/app.log` ထဲတွင်သာ ရေးရမည်ဖြစ်သောကြောင့်": "12-factor apps များသည် logs ကို event stream အဖြစ် `stdout`/`stderr` သို့ ထုတ်ရသည်။",
        "Logs ထဲတွင် user passwords များ ပါ/မပါ စစ်ပြီး plaintext သိမ်းရန်": "Passwords များကို log ထဲ လုံးဝ မထည့်ရပါ။",
        "HTTP 200 သည် အမြဲတမ်း error code ဖြစ်သောကြောင့်": "200 OK သည် success status ဖြစ်သည်။"
      },
      difficulty: "core",
    },
  ],
  mockExam: {
    id: "exam-cicd-1",
    code: "CICD-01",
    title: "CI/CD Mock Exam — Workflow Hardening, OIDC, Quality Gates & Rollback Logic",
    durationMinutes: 60,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (YAML / Shell / CI Gates)",
    overviewEn:
      "Blind performance-based CI/CD Engineering exam. Remediate a vulnerable GitHub Actions workflow, configure OIDC least-privilege permissions and job dependencies, build a secret-scanning quality gate, and implement an automated canary rollback check.",
    tasks: [
      {
        id: "EC-T1",
        title: "Harden GitHub Actions Workflow (Least Privilege + OIDC + No Injection)",
        points: 35,
        domain: "Workflow Security (CI.2 / CI.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/ci_exam_1/deploy.yml so that: (1) top-level permissions set `contents: read`, (2) job 'deploy' depends on `needs: [test]` and grants `id-token: write`, and (3) PR title is passed via `env:` instead of inline `${{ github.event.pull_request.title }}` inside `run:`.",
        requirementsEn: [
          "Top-level `contents: read`",
          "deploy job has `needs: [test]` and `id-token: write`",
          "Zero inline `${{ github.event.pull_request.title }}` on any `run:` line",
        ],
        setupCmd:
          "rm -rf /var/tmp/ci_exam_1 && mkdir -p /var/tmp/ci_exam_1 && cat <<'EOF' > /var/tmp/ci_exam_1/deploy.yml\nname: Deploy\non: [pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo \"${{ github.event.pull_request.title }}\"\n  deploy:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo deploying\nEOF",
        gradeCmd:
          "F=/var/tmp/ci_exam_1/deploy.yml; grep -q 'contents: read' \"$F\" && grep -q 'id-token: write' \"$F\" && grep -q 'needs: \\[test\\]' \"$F\" && ! grep -q 'run:.*github\\.event\\.' \"$F\" && echo 'PASS: EC-T1 (35/35)' || echo 'FAIL: EC-T1'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/ci_exam_1/deploy.yml\nname: Deploy\non: [pull_request]\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - env:\n          PR_TITLE: ${{ github.event.pull_request.title }}\n        run: printf '%s\\n' \"$PR_TITLE\"\n  deploy:\n    needs: [test]\n    permissions:\n      contents: read\n      id-token: write\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo deploying\nEOF",
        cleanCmd: "rm -rf /var/tmp/ci_exam_1",
      },
      {
        id: "EC-T2",
        title: "Implement Automated Secret-Leak CI Gate Script",
        points: 30,
        domain: "CI Security Gates (CI.1 / CI.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create an executable script /var/tmp/ci_exam_2/scan.sh that scans a target file passed as \"$1\" for AWS access keys matching `AKIA[0-9A-Z]{16}`. It must exit 1 if found and exit 0 if clean.",
        requirementsEn: [
          "/var/tmp/ci_exam_2/scan.sh is executable",
          "Exits 1 on /var/tmp/ci_exam_2/leaked.txt and exits 0 on /var/tmp/ci_exam_2/clean.txt",
        ],
        setupCmd:
          "rm -rf /var/tmp/ci_exam_2 && mkdir -p /var/tmp/ci_exam_2 && echo 'KEY=AKIAIOSFODNN7EXAMPLE' > /var/tmp/ci_exam_2/leaked.txt && echo 'KEY=safe_placeholder' > /var/tmp/ci_exam_2/clean.txt",
        gradeCmd:
          "S=/var/tmp/ci_exam_2/scan.sh; [ -x \"$S\" ] && ! \"$S\" /var/tmp/ci_exam_2/leaked.txt >/dev/null 2>&1 && \"$S\" /var/tmp/ci_exam_2/clean.txt >/dev/null 2>&1 && echo 'PASS: EC-T2 (30/30)' || echo 'FAIL: EC-T2'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/ci_exam_2/scan.sh\n#!/bin/sh\nif grep -qE 'AKIA[0-9A-Z]{16}' \"$1\"; then\n  echo 'SECRET_LEAK_DETECTED' >&2\n  exit 1\nfi\nexit 0\nEOF\nchmod +x /var/tmp/ci_exam_2/scan.sh",
        cleanCmd: "rm -rf /var/tmp/ci_exam_2",
      },
      {
        id: "EC-T3",
        title: "Build Automated Canary Metric Decision Gate",
        points: 35,
        domain: "Progressive Delivery (CI.4)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create an executable script /var/tmp/ci_exam_3/canary_gate.sh that accepts an integer 5xx error count as \"$1\". If \"$1\" is greater than 2, print 'ROLLBACK' and exit 1; otherwise print 'PROMOTE' and exit 0.",
        requirementsEn: [
          "canary_gate.sh 0 -> prints 'PROMOTE' and exits 0",
          "canary_gate.sh 5 -> prints 'ROLLBACK' and exits 1",
        ],
        setupCmd: "rm -rf /var/tmp/ci_exam_3 && mkdir -p /var/tmp/ci_exam_3",
        gradeCmd:
          "S=/var/tmp/ci_exam_3/canary_gate.sh; [ -x \"$S\" ] && [ \"$(\"$S\" 0)\" = 'PROMOTE' ] && [ \"$(\"$S\" 5 || true)\" = 'ROLLBACK' ] && ! \"$S\" 5 >/dev/null 2>&1 && echo 'PASS: EC-T3 (35/35)' || echo 'FAIL: EC-T3'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/ci_exam_3/canary_gate.sh\n#!/bin/sh\nif [ \"$1\" -gt 2 ]; then\n  echo 'ROLLBACK'\n  exit 1\nfi\necho 'PROMOTE'\nexit 0\nEOF\nchmod +x /var/tmp/ci_exam_3/canary_gate.sh",
        cleanCmd: "rm -rf /var/tmp/ci_exam_3",
      },
    ],
  },
};
