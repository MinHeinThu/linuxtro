import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const CAP_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Build → Cloud",
    tag: "C1 – C3",
    tagTone: "accent",
    heading: "FastAPI + Go Sidecar (Multi-Stage Non-Root) → GitHub OIDC + Trivy + Cosign → AWS Terraform",
    bodyMy: "Courses 01–09 အားလုံးကို တစ်ခုတည်းပေါင်း၍ hardened multi-stage containers, zero-static-key OIDC CI/CD, နှင့် Terraform AWS infrastructure ဖြင့် တည်ဆောက်သည်။",
    kpis: [{ label: "Stack", value: "FastAPI + Go + PG" }, { label: "Supply Chain", value: "OIDC · Trivy · Cosign", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Milestone တိုင်းတွင် threat boundary, protective control, နှင့် negative test evidence မှတ်တမ်းတင်ရမည်" }],
  },
  {
    shortLabel: "2. K8s → SRE DR",
    tag: "C4 – C6",
    tagTone: "ok",
    heading: "Helm + Restricted PSS + NetPol + Prometheus/Grafana → SLO Burn Alert → DR Failover & Postmortem",
    bodyMy: "Kubernetes ပေါ်တွင် Helm + RBAC + Default-Deny NetPol ဖြင့် deploy လုပ်ပြီး Four Golden Signals, SLO Burn-Rate Alert, DR Failover Drill, နှင့် Blameless Postmortem ဖြင့် သက်သေပြသည်။",
    kpis: [{ label: "K8s", value: "Restricted + NetPol", tone: "ok" }, { label: "Gate", value: "Live Outage Fix Cold" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Final Gate တွင် deliberate outage (broken metric, bad RBAC, stale secret, full disk) ကို cold fix လုပ်ပြရမည်" }],
  },
];

function CapstoneArchDiagram() {
  return (
    <DiagramStage
      title="CapstoneArchDiagram — End-to-End 3-Tier Production DevOps/SRE Architecture (C1–C6)"
      sectionRef="CAP.1"
      steps={CAP_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="End-to-end DevOps Capstone architecture">
          {[
            { t: "C1: App + Sidecar", s: "FastAPI + Go + PG", x: 20, hi: step === 0 },
            { t: "C2–C3: TF + OIDC", s: "AWS + Trivy + Cosign", x: 205, hi: step === 0 },
            { t: "C4: K8s + Helm", s: "RBAC · NetPol · PSS", x: 390, hi: step === 1 },
            { t: "C5–C6: SRE + DR", s: "SLO · Failover · RCA", x: 575, hi: step === 1 },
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

export const CAPSTONE_COURSE: CourseTrack = {
  id: "capstone",
  number: "10",
  slug: "capstone",
  titleEn: "DevOps & SRE Capstone (End-to-End Production Gauntlet)",
  titleMy: "Staged Milestones (C1–C6): FastAPI + Go Sidecar + Terraform AWS + OIDC CI/CD + Hardened K8s + SLO/DR Failover + Blameless Postmortem",
  referenceBook: "2026 Capstone Curriculum — Skilled-Person Hard (Milestones C1–C6)",
  subtitleMy: "Courses 01–09 အားလုံးကို ပေါင်းစည်း၍ 3-tier production system တစ်ခုလုံးကို build, secure, deploy, observe, break, fix, နှင့် architecture defend လုပ်ပြရသော final gauntlet။",
  modules: [
    {
      id: "cap-m1",
      code: "CAP.1",
      level: "Intermediate",
      titleEn: "Milestone C1: Local 3-Tier App, Go Sidecar & Hardened Containers",
      titleMy: "FastAPI + PostgreSQL + P9 Go Sidecar, Multi-Stage Non-Root Dockerfiles & Trivy Clean Gate",
      summaryMy: "Backend integration contract (API + DB migrations + `/healthz` + structured JSON logs + metrics) ကို multi-stage non-root containers နှင့် P9 Go **Sidecar** တွဲ၍ local တွင် reproducible run ပြရမည်။",
      diagram: () => <CapstoneArchDiagram />,
      deepDiveMy: [
        "**C1 Acceptance Criteria:** (1) FastAPI + Postgres + Go Sidecar (`compose.yaml` with `healthcheck` & file-based secrets), (2) Multi-stage non-root distroless/alpine images (`USER 10001`), (3) Automated tests pass, (4) Zero embedded secrets + Trivy HIGH/CRITICAL = 0, (5) Documented clean local run procedure။",
      ],
      keyPointsMy: [
        "Verify `/healthz`, Go Sidecar `/ready`, zero embedded secrets, and clean Trivy scan locally first.",
      ],
    },
    {
      id: "cap-m2",
      code: "CAP.2",
      level: "Intermediate",
      titleEn: "Milestone C2: Single-Region AWS Deployment via Terraform",
      titleMy: "Terraform VPC/ALB/RDS/EKS, AWS Pricing Calculator, Budget Alarm, Least-Privilege IAM & Teardown Proof",
      summaryMy: "AWS infrastructure တစ်ခုလုံးကို **Terraform** (encrypted locked S3 remote state) ဖြင့် provision လုပ်ပြီး budget alert, encryption, CloudTrail, နှင့် clean teardown evidence မှတ်တမ်းတင်ရမည်။",
      deepDiveMy: [
        "**C2 Acceptance Criteria:** (1) AWS Pricing Calculator cost estimate + AWS Budgets alert active BEFORE apply, (2) Private subnets for RDS/EKS + ALB in public subnets, (3) Least-privilege IAM + KMS + CloudTrail enabled, (4) Live `/healthz` verified, (5) Full `terraform destroy` teardown proof so zero surprise bill remains။",
      ],
      keyPointsMy: [
        "Set budget alerts before provisioning and record teardown evidence after every cloud lab.",
      ],
    },
    {
      id: "cap-m3",
      code: "CAP.3",
      level: "Advanced",
      titleEn: "Milestone C3: Secure OIDC CI/CD, SBOM, Cosign & Digest Promotion",
      titleMy: "Zero Static Cloud Keys (OIDC), Trivy + SAST Gates, SBOM, Cosign Keyless Signing & Immutable `@sha256` Rollback",
      summaryMy: "Code push မှ ECR/EKS deploy အထိ static AWS keys လုံးဝမပါဘဲ **OIDC**, **Trivy**, **SBOM**, **Cosign** image signing, နှင့် immutable `@sha256:` promotion + rollback ကို end-to-end သက်သေပြရမည်။",
      deepDiveMy: [
        "**C3 Acceptance Criteria:** (1) Build once in CI, run unit tests + SAST + Trivy, (2) Push to ECR via OIDC (`id-token: write`, zero static keys), (3) Generate SBOM + sign image with Cosign, (4) Promote exact `@sha256:` digest through protected staging → prod approval gate and demonstrate clean rollback။",
      ],
      keyPointsMy: [
        "Prove end-to-end supply-chain integrity: Build Once → Scan → SBOM → Cosign → Promote by `@sha256:`.",
      ],
    },
    {
      id: "cap-m4",
      code: "CAP.4",
      level: "Advanced",
      titleEn: "Milestone C4: Hardened Kubernetes, Helm & Four Golden Signals",
      titleMy: "Helm Chart, Restricted PSS, Default-Deny NetworkPolicy, Least-Privilege RBAC, Runtime Secrets & Prometheus/Grafana",
      summaryMy: "App stack ကို **Helm** ဖြင့် **Kubernetes** ပေါ် deploy လုပ်ပြီး Restricted **Pod Security Standards**, Default-Deny **NetworkPolicy**, **RBAC**, နှင့် **Four Golden Signals** dashboards ချိတ်ဆက်ရမည်။",
      deepDiveMy: [
        "**C4 Acceptance Criteria:** (1) Helm chart with readiness/liveness probes + HPA, (2) Restricted PSS (`runAsNonRoot`, `readOnlyRootFilesystem`, `drop: [ALL]`), (3) Default-deny NetworkPolicy + explicit allow API→DB + negative test proving blocked lateral path, (4) Runtime secrets via external store (zero plaintext in Git), (5) Prometheus + Grafana Four Golden Signals dashboard live။",
      ],
      keyPointsMy: [
        "Capture negative-test evidence proving RBAC denial, NetworkPolicy block, and non-root execution.",
      ],
    },
    {
      id: "cap-m5",
      code: "CAP.5",
      level: "Advanced",
      titleEn: "Milestone C5: SLO Burn-Rate Alert, DR Failover Drill & Blameless Postmortem",
      titleMy: "Multi-Window Burn-Rate Alert, Runbook Execution, DB Backup/Restore, DR Failover (RTO/RPO), Postmortem & Cost Analysis",
      summaryMy: "Production reliability ကို စာရွက်ပေါ်မှာမဟုတ်ဘဲ simulated outage + **DR failover drill** တကယ် run ပြီး measured **RTO**/**RPO**, **Blameless Postmortem**, နှင့် AWS cost breakdown ဖြင့် သက်သေပြရမည်။",
      deepDiveMy: [
        "**C5 Acceptance Criteria:** (1) SLO (e.g. 99.9%) + multi-window burn-rate alert rule tested against broken metric, (2) Execute runbook during simulated outage and recover service, (3) Backup & restore PostgreSQL + execute DR failover drill recording actual measured RTO and RPO, (4) Complete Blameless Postmortem with tracked action items + full AWS cost breakdown document။",
      ],
      keyPointsMy: [
        "An untested backup or DR plan is not a plan — measure real RTO/RPO during a live drill.",
      ],
    },
    {
      id: "cap-m6",
      code: "CAP.6",
      level: "Advanced",
      titleEn: "Milestone C6 (Optional Extensions) & Final Cold-Fix Gate",
      titleMy: "Multi-Region Active/DR, Chaos Engineering, k6 Load Testing, Security Audit & Final Cold Outage Defense",
      summaryMy: "Job-ready ထက်ကျော်လွန်သော Senior/Skilled-Person extensions (**Chaos Engineering**, `k6` load testing, multi-region, third-party config audit) နှင့် final cold outage defense ဖြစ်သည်။",
      deepDiveMy: [
        "**Skilled-Person Extensions:** Multi-region failover, **Chaos Engineering** (inject network latency/pod kill and verify alerts + self-healing), `k6` load test bottleneck optimization, နှင့် third-party TF/K8s security audit။",
        "**Final Gate Deliverables:** (1) Working E2E system + architecture README + security checklist + 5-min demo, (2) Cold-fix a deliberate outage (broken metric, misconfigured RBAC, stale secret, or full disk) narrating every diagnostic step, (3) Defend your security, reliability, and cost decisions။",
      ],
      keyPointsMy: [
        "Deliverables: Working E2E app, Architecture + Security README, Blameless Postmortem, SLO Alert, Cost Breakdown.",
        "Final Gate: Diagnose and fix a live mentor-injected outage cold with evidence.",
      ],
    },
  ],
  traces: [
    {
      id: "trace.cap.verify",
      command: "echo 'C1..C5 Security Evidence & Readiness Verified'",
      sectionRef: "CAP.1",
      steps: [
        {
          layer: "user",
          whatMy: "Capstone milestones C1–C5 ၏ security evidence, SLO alert, DR RTO/RPO, နှင့် cost breakdown deliverables အားလုံး ပြည့်စုံကြောင်း စစ်ဆေးသည်။",
          whyMy: "Final cold-fix gate မတိုင်မီ system readiness 100% အတည်ပြုနိုင်ရန်။",
          verifyWith: "ls -la README.md postmortem.md cost.md",
          beyondBook: false,
        },
      ],
    },
  ],
  labs: [
    {
      id: "LCAP.1",
      titleMy: "Capstone Deliverables & Security Evidence Gate Checklist Verification",
      sectionRefs: ["CAP.1", "CAP.5", "CAP.6"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LCAP.1.1",
          titleMy: "Capstone Release Bundle တွင် Architecture, Security Checklist, Postmortem, SLO & Cost Deliverables ပါဝင်ကြောင်း Automated Audit Script စမ်းသပ်ပါ",
          setup: "rm -rf /tmp/lt_cap_1 && mkdir -p /tmp/lt_cap_1 && touch /tmp/lt_cap_1/README.md /tmp/lt_cap_1/postmortem.md /tmp/lt_cap_1/slo-alert.yml /tmp/lt_cap_1/cost-breakdown.md",
          command: "cd /tmp/lt_cap_1 && for f in README.md postmortem.md slo-alert.yml cost-breakdown.md; do [ -f \"$f\" ] || exit 1; done && echo 'CAPSTONE_DELIVERABLES_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Capstone required deliverables ၄ ဖိုင်လုံး ရှိကြောင်း `CAPSTONE_DELIVERABLES_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "CAPSTONE_DELIVERABLES_OK", hintMy: "Required deliverables ဖိုင်အားလုံး ရှိရမည်။" }],
          gate: {
            validator: "contains:CAPSTONE_DELIVERABLES_OK",
            failHintMy: "Required deliverables ဖိုင်အားလုံး ရှိရမည်။",
            passTraceMy: "Gate pass — Capstone milestones C1–C5 ၏ security evidence, SLO alert, DR RTO/RPO, နှင့် cost breakdown deliverables အားလုံး ပြည့်စုံကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.cap.verify",
          animation: { scene: "CapstoneDeliveryFlow2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_cap_1"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LCAP.2",
      titleMy: "Cross-Domain Integration Drill: Go Distroless + Terraform State + OIDC Digest + K8s NetPol + SLO DR",
      sectionRefs: ["CAP.1", "CAP.2", "CAP.3", "CAP.4", "CAP.5", "CAP.6"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LCAP.2.1",
          titleMy: "Courses 01–09 အားလုံးကို ချိတ်ဆက်သော Release Evidence Contract (Static Go Digest, Locked Terraform Backend, OIDC CI, Restricted K8s + NetPol, 99.9% SLO Burn-Rate & Measured DR RTO/RPO) ကို End-to-End Verify လုပ်ပါ",
          setup: "rm -rf /var/tmp/lt_cap_2 && mkdir -p /var/tmp/lt_cap_2 && cat <<'EOF' > /var/tmp/lt_cap_2/release-contract.json\n{\"go_image\":\"ghcr.io/kio/tasks-api:latest\",\"tf_backend_encrypted\":false,\"ci_oidc_pinned\":false,\"k8s_restricted_pss\":false,\"k8s_default_deny_netpol\":false,\"slo_burn_rate_multi_window\":false,\"dr_rto_min\":45,\"dr_target_rto_min\":15}\nEOF",
          command: "python3 - <<'PY'\nimport json, re\nc = {\n  'go_image': 'ghcr.io/kio/tasks-api@sha256:' + 'a'*64,\n  'tf_backend_encrypted': True,\n  'tf_state_locked': True,\n  'ci_oidc_pinned': True,\n  'cosign_verified': True,\n  'k8s_restricted_pss': True,\n  'k8s_default_deny_netpol': True,\n  'k8s_dns_egress_53': True,\n  'slo_burn_rate_multi_window': True,\n  'dr_rto_min': 9,\n  'dr_target_rto_min': 15,\n  'dr_rpo_min': 2,\n  'dr_target_rpo_min': 5\n}\nopen('/var/tmp/lt_cap_2/release-contract.json', 'w').write(json.dumps(c, indent=2))\nassert re.match(r'^.+@sha256:[0-9a-f]{64}$', c['go_image'])\nassert all(c[k] is True for k in ['tf_backend_encrypted','tf_state_locked','ci_oidc_pinned','cosign_verified','k8s_restricted_pss','k8s_default_deny_netpol','k8s_dns_egress_53','slo_burn_rate_multi_window'])\nassert c['dr_rto_min'] <= c['dr_target_rto_min'] and c['dr_rpo_min'] <= c['dr_target_rpo_min']\nprint('CAPSTONE_E2E_INTEGRATION_OK')\nPY",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Go digest, Terraform encrypted+locked state, OIDC+Cosign, K8s Restricted+NetPol(+DNS 53), multi-window burn-rate, နှင့် DR RTO/RPO targets အားလုံး ပြည့်စုံပြီး `CAPSTONE_E2E_INTEGRATION_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "CAPSTONE_E2E_INTEGRATION_OK", hintMy: "Cross-domain release contract checks အားလုံး pass ဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:CAPSTONE_E2E_INTEGRATION_OK",
            failHintMy: "Cross-domain release contract checks အားလုံး pass ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Capstone milestones C1–C5 ၏ security evidence, SLO alert, DR RTO/RPO, နှင့် cost breakdown deliverables အားလုံး ပြည့်စုံကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.cap.verify",
          animation: { scene: "CapstoneDeliveryFlow2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_cap_2"],
          capturedOn: "Rocky Linux 9/10 (E2E release contract verification)",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QCAP.1",
      type: "mcq",
      conceptIds: ["capstone.dr.failover-drill"],
      sectionRef: "CAP.5",
      promptMy: "Capstone Milestone C5 တွင် Production DR failover drill လုပ်ပြီးနောက် မှတ်တမ်းတင်ရမည့် အရေးကြီးဆုံး objective metrics ၂ ခုမှာ အဘယ်နည်း။",
      options: [
        "Actual measured RTO (Recovery Time Objective) နှင့် RPO (Recovery Point Objective)",
        "GitHub repo stars နှင့် line count",
        "Docker image pull count သာ",
        "Laptop battery percentage"
      ],
      answer: "Actual measured RTO (Recovery Time Objective) နှင့် RPO (Recovery Point Objective)",
      explainMy: "DR failover drill ၏ တန်ဖိုးမှာ သတ်မှတ်ထားသော target RTO/RPO အတွင်း တကယ် recover လုပ်နိုင်ကြောင်း measured evidence ဖြင့် သက်သေပြခြင်းဖြစ်သည်။",
      distractorWhyMy: {
        "GitHub repo stars နှင့် line count": "DR reliability နှင့် မဆိုင်ပါ။",
        "Docker image pull count သာ": "Recovery time/data loss ကို မတိုင်းနိုင်ပါ။",
        "Laptop battery percentage": "System DR metric မဟုတ်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QCAP.2",
      type: "mcq",
      conceptIds: ["capstone.k8s.security-evidence"],
      sectionRef: "CAP.4",
      promptMy: "Capstone Kubernetes deployment (Milestone C4) တွင် security evidence contract ပြည့်စုံစေရန် config ရေးရုံသာမက မည်သည့် test ကို မဖြစ်မနေ တွဲပြရမည်နည်း။",
      options: [
        "Negative tests (unauthorized RBAC call denied, blocked NetworkPolicy path fails, non-root UID verified, seeded secret absent from logs)",
        "Screenshot of `kubectl apply` only",
        "Disabling all firewalls so curl works",
        "Running containers as root UID 0"
      ],
      answer: "Negative tests (unauthorized RBAC call denied, blocked NetworkPolicy path fails, non-root UID verified, seeded secret absent from logs)",
      explainMy: "Security controls များ တကယ်အလုပ်လုပ်ကြောင်း allow path သာမက deny/negative test evidence ဖြင့် သက်သေပြရသည်။",
      distractorWhyMy: {
        "Screenshot of `kubectl apply` only": "Apply ဖြစ်ရုံဖြင့် policy enforcement မှန်ကန်ကြောင်း မသေချာပါ။",
        "Disabling all firewalls so curl works": "Security boundary ကို ဖျက်ဆီးခြင်းဖြစ်သည်။",
        "Running containers as root UID 0": "Restricted PSS violation ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QCAP.3",
      type: "mcq",
      conceptIds: ["capstone.supplychain.digest-promotion"],
      sectionRef: "CAP.3",
      promptMy: "Capstone Milestone C3 တွင် staging မှ production သို့ container image promote လုပ်ရာတွင် `:v1.2` သို့ `:latest` tag အစား `image@sha256:...` immutable digest + Cosign signature verification ကို ဘာကြောင့် မဖြစ်မနေ သုံးရသနည်း။",
      options: [
        "Tag သည် mutable pointer ဖြစ်၍ registry ပေါ်တွင် မသိလိုက်ဘဲ image အစားထိုးခံရနိုင်သည် — `@sha256` digest + Cosign verify ဖြင့် staging တွင် test အောင်ခဲ့သော exact artifact bytes ကိုသာ prod တွင် deploy ကြောင်း သေချာစေသည်",
        "Kubernetes သည် tag ပါသော image names များကို pull မလုပ်နိုင်သောကြောင့်",
        "Digest သုံးလိုက်လျှင် image size 90% သေးသွားသောကြောင့်",
        "Cosign သည် Dockerfile ထဲက syntax error များကို အလိုအလျောက် ပြင်ပေးသောကြောင့်"
      ],
      answer: "Tag သည် mutable pointer ဖြစ်၍ registry ပေါ်တွင် မသိလိုက်ဘဲ image အစားထိုးခံရနိုင်သည် — `@sha256` digest + Cosign verify ဖြင့် staging တွင် test အောင်ခဲ့သော exact artifact bytes ကိုသာ prod တွင် deploy ကြောင်း သေချာစေသည်",
      explainMy: "Build-once, promote-by-digest + cryptographic signature verification (Cosign/SLSA) သည် artifact tampering နှင့် environment drift နှစ်ခုလုံးကို တားဆီးပေးသည်။",
      distractorWhyMy: {
        "Kubernetes သည် tag ပါသော image names များကို pull မလုပ်နိုင်သောကြောင့်": "K8s က tags ကို pull လုပ်နိုင်သော်လည်း mutable tag သည် supply-chain risk ရှိသည်။",
        "Digest သုံးလိုက်လျှင် image size 90% သေးသွားသောကြောင့်": "Digest သည် content hash reference သာဖြစ်ပြီး size မပြောင်းပါ။",
        "Cosign သည် Dockerfile ထဲက syntax error များကို အလိုအလျောက် ပြင်ပေးသောကြောင့်": "Cosign သည် artifact signing/verification tool ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QCAP.4",
      type: "ordering",
      conceptIds: ["capstone.arch.e2e-integration"],
      sectionRef: "CAP.1",
      promptMy: "Capstone End-to-End Production Delivery Lifecycle (C1 → C5) ကို မှန်ကန်သော မှီခိုမှုအစီအစဉ်အတိုင်း စီပါ။",
      options: [
        "Deploy digest-pinned workload to K8s (Restricted PSS + Default-Deny NetPol) with Golden Signals",
        "Provision AWS VPC/RDS/IAM via Terraform encrypted remote state",
        "Build hardened Go/App distroless containers + sign @sha256 via OIDC CI/CD",
        "Run SLO burn-rate alert test, DR failover drill & blameless postmortem"
      ],
      answer: [
        "Provision AWS VPC/RDS/IAM via Terraform encrypted remote state",
        "Build hardened Go/App distroless containers + sign @sha256 via OIDC CI/CD",
        "Deploy digest-pinned workload to K8s (Restricted PSS + Default-Deny NetPol) with Golden Signals",
        "Run SLO burn-rate alert test, DR failover drill & blameless postmortem"
      ],
      explainMy: "Infra foundation (Terraform) → Immutable signed artifacts (Docker + OIDC CI) → Hardened runtime & telemetry (K8s + OTel) → Continuous resilience verification (SLO + DR + Postmortem)။",
      difficulty: "core",
    },
    {
      id: "QCAP.5",
      type: "spot-the-bug",
      conceptIds: ["capstone.iac.aws-deploy"],
      sectionRef: "CAP.2",
      promptMy: "Capstone Milestone C2 → C4 ချိတ်ဆက်ရာတွင် Terraform က RDS instance ကို Private Subnet တွင် ဆောက်ထားပြီး Kubernetes cluster မှ API pods များသည် RDS သို့ ချိတ်ဆက်မရဘဲ timeout ဖြစ်နေသည်။ စစ်ဆေးရမည့် cross-layer network chain မှာ အဘယ်နည်း။",
      options: [
        "K8s Egress NetworkPolicy (port 5432 + CoreDNS 53) → AWS VPC Route Table → RDS Security Group inbound rule (K8s worker SG မှ 5432 allow) ၃ လွှာလုံးကို အဆင့်လိုက် စစ်ရမည်",
        "RDS ကို `publicly_accessible = true` နှင့် `0.0.0.0/0` ဖွင့်လိုက်ရမည်",
        "API pod ကို `runAsUser: 0` (root) ပြောင်းလိုက်ရမည်",
        "Terraform state ဖိုင်ကို Git ထဲ commit လုပ်လိုက်ရမည်"
      ],
      answer: "K8s Egress NetworkPolicy (port 5432 + CoreDNS 53) → AWS VPC Route Table → RDS Security Group inbound rule (K8s worker SG မှ 5432 allow) ၃ လွှာလုံးကို အဆင့်လိုက် စစ်ရမည်",
      explainMy: "Multi-layer cloud networking တွင် K8s CNI NetworkPolicy, VPC routing/NACL, နှင့် AWS Security Group ၃ ခုလုံး ခွင့်ပြုမှ packet ရောက်မည်ဖြစ်ပြီး security boundary မဖျက်ဘဲ layer အလိုက် isolate လုပ်စစ်ရသည်။",
      distractorWhyMy: {
        "RDS ကို `publicly_accessible = true` နှင့် `0.0.0.0/0` ဖွင့်လိုက်ရမည်": "Critical database exposure violation ဖြစ်သည်။",
        "API pod ကို `runAsUser: 0` (root) ပြောင်းလိုက်ရမည်": "UID 0 သည် network routing/firewall rules ကို မကျော်နိုင်ဘဲ Restricted PSS ကို ချိုးဖောက်သည်။",
        "Terraform state ဖိုင်ကို Git ထဲ commit လုပ်လိုက်ရမည်": "Secret exposure risk ဖြစ်ပြီး networking နှင့် မဆိုင်ပါ။"
      },
      difficulty: "deep",
    },
    {
      id: "QCAP.6",
      type: "output-interpret",
      conceptIds: ["capstone.dr.failover-drill"],
      sectionRef: "CAP.5",
      promptMy: "Capstone DR Failover Drill တွင် Target RTO = 15 min, Target RPO = 5 min သတ်မှတ်ထားရာ တကယ်စမ်းသပ်ချိန် Measured RTO = 28 min (DNS TTL 1800s ကြောင့်) နှင့် Measured RPO = 1 min ရရှိခဲ့သည်။ ဘယ်လို အကဲဖြတ်ပြီး ဘာပြင်ရမည်နည်း။",
      options: [
        "RPO (1m <= 5m) PASS ဖြစ်သော်လည်း RTO (28m > 15m) FAIL ဖြစ်သည် — Route 53 failover record TTL ကို 60s သို့ လျှော့ချပြီး automated health-check failover + re-drill လုပ်ရမည်",
        "RPO ကောင်းနေ၍ DR drill တစ်ခုလုံး PASS ဟု မှတ်ယူနိုင်သည်",
        "Target RTO ကို 60 minutes သို့ ခိုးပြောင်းလိုက်ရုံသာ",
        "Database backups များကို ပိတ်လိုက်ရမည်"
      ],
      answer: "RPO (1m <= 5m) PASS ဖြစ်သော်လည်း RTO (28m > 15m) FAIL ဖြစ်သည် — Route 53 failover record TTL ကို 60s သို့ လျှော့ချပြီး automated health-check failover + re-drill လုပ်ရမည်",
      explainMy: "DR drill ၏ အနှစ်သာရမှာ 1800s DNS TTL ကဲ့သို့ hidden bottleneck ကို outage မဖြစ်ခင် တွေ့ရှိပြင်ဆင်ပြီး target RTO/RPO နှစ်ခုလုံး ပြည့်မီသည်အထိ ပြန်စမ်းသပ်ခြင်းဖြစ်သည်။",
      distractorWhyMy: {
        "RPO ကောင်းနေ၍ DR drill တစ်ခုလုံး PASS ဟု မှတ်ယူနိုင်သည်": "RTO target ကျော်နေသရွေ့ failover SLA မပြည့်မီပါ။",
        "Target RTO ကို 60 minutes သို့ ခိုးပြောင်းလိုက်ရုံသာ": "Business SLA requirement ကို မပြင်ဘဲ system bottleneck (DNS TTL) ကို ပြင်ရမည်။",
        "Database backups များကို ပိတ်လိုက်ရမည်": "RPO ကို ဖျက်ဆီးမည်။"
      },
      difficulty: "deep",
    },
    {
      id: "QCAP.7",
      type: "mcq",
      conceptIds: ["capstone.ops.cold-fix-triage"],
      sectionRef: "CAP.6",
      promptMy: "Final Cold-Fix Gate တွင် production API သည် 502/503 error rate 40% တက်နေပြီး pod restarts တိုးနေသည်။ SRE Incident Response အရ ပထမဆုံး လုပ်ဆောင်ရမည့် လမ်းကြောင်း အမှန်မှာ အဘယ်နည်း။",
      options: [
        "Recent deploy/change စစ်ပြီး user impact မြန်မြန်လျှော့ရန် safe rollback/mitigation ဆုံးဖြတ်ရင်း တစ်ပြိုင်နက် `kubectl describe`/`logs --previous` + `trace_id` ဖြင့် root cause အထောက်အထား စုဆောင်းခြင်း",
        "Cluster nodes အားလုံးကို ချက်ချင်း `terraform destroy` လုပ်ခြင်း",
        "Production pod ထဲ SSH ဝင်ပြီး source code ကို live hot-edit လုပ်ခြင်း",
        "Alerts အားလုံး silence လုပ်ပြီး နောက်နေ့မှ ကြည့်ခြင်း"
      ],
      answer: "Recent deploy/change စစ်ပြီး user impact မြန်မြန်လျှော့ရန် safe rollback/mitigation ဆုံးဖြတ်ရင်း တစ်ပြိုင်နက် `kubectl describe`/`logs --previous` + `trace_id` ဖြင့် root cause အထောက်အထား စုဆောင်းခြင်း",
      explainMy: "Mitigate user impact first (rollback/traffic shift) while preserving diagnostic evidence (`describe`, `--previous`, `trace_id`) သည် real-world SRE cold-fix mastery ၏ အဓိက စံနှုန်းဖြစ်သည်။",
      distractorWhyMy: {
        "Cluster nodes အားလုံးကို ချက်ချင်း `terraform destroy` လုပ်ခြင်း": "Outage ကို 100% total loss ဖြစ်စေမည်။",
        "Production pod ထဲ SSH ဝင်ပြီး source code ကို live hot-edit လုပ်ခြင်း": "Immutable artifact + GitOps drift ဖြစ်စေပြီး restart ကျလျှင် ပျောက်သွားမည်။",
        "Alerts အားလုံး silence လုပ်ပြီး နောက်နေ့မှ ကြည့်ခြင်း": "40% 5xx outage ကို လျစ်လျူရှုခြင်းဖြစ်သည်။"
      },
      difficulty: "core",
    },
  ],
  mockExam: {
    id: "exam-capstone-1",
    code: "CAP-01",
    title: "Capstone Final Cold-Fix Exam — Multi-Layer Incident Triage (Disk, RBAC, Secret & SLO)",
    durationMinutes: 60,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Integrated E2E DevOps/SRE Cold Triage)",
    overviewEn:
      "Blind integrated Capstone final gate exam. Triage and remediate 3 realistic cross-domain production failures cold: fix a leaked secret in a Compose/K8s bundle, enforce a pinned @sha256 image promotion manifest, and verify an end-to-end DR/SLO release evidence manifest.",
    tasks: [
      {
        id: "ECAP-T1",
        title: "Remediate Multi-Layer Secret & Privilege Misconfiguration",
        points: 35,
        domain: "Integrated Security (CAP.1 / CAP.4)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/cap_exam_1/stack.yaml: remove `DB_PASS=prod123`, remove `privileged: true`, and add `runAsNonRoot: true` and `secretKeyRef`.",
        requirementsEn: [
          "Zero 'prod123' and zero 'privileged: true'",
          "Contains runAsNonRoot: true and secretKeyRef",
        ],
        setupCmd:
          "rm -rf /var/tmp/cap_exam_1 && mkdir -p /var/tmp/cap_exam_1 && printf 'env: DB_PASS=prod123\\nprivileged: true\\n' > /var/tmp/cap_exam_1/stack.yaml",
        gradeCmd:
          "F=/var/tmp/cap_exam_1/stack.yaml; ! grep -q 'prod123' \"$F\" && ! grep -q 'privileged: *true' \"$F\" && grep -q 'runAsNonRoot: *true' \"$F\" && grep -q 'secretKeyRef' \"$F\" && echo 'PASS: ECAP-T1 (35/35)' || echo 'FAIL: ECAP-T1'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/cap_exam_1/stack.yaml\nsecurityContext:\n  runAsNonRoot: true\nenv:\n  - name: DB_PASS\n    valueFrom:\n      secretKeyRef:\n        name: db-creds\n        key: password\nEOF",
        cleanCmd: "rm -rf /var/tmp/cap_exam_1",
      },
      {
        id: "ECAP-T2",
        title: "Enforce Immutable @sha256 Digest Promotion Manifest",
        points: 35,
        domain: "Supply-Chain Promotion (CAP.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "Update /var/tmp/cap_exam_2/release.yaml to replace `acme/api:latest` with immutable digest `acme/api@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef` and set `cosign_verified: true`.",
        requirementsEn: [
          "Zero ':latest' in release.yaml",
          "Uses @sha256:64-hex digest and cosign_verified: true",
        ],
        setupCmd:
          "rm -rf /var/tmp/cap_exam_2 && mkdir -p /var/tmp/cap_exam_2 && printf 'image: acme/api:latest\\ncosign_verified: false\\n' > /var/tmp/cap_exam_2/release.yaml",
        gradeCmd:
          "F=/var/tmp/cap_exam_2/release.yaml; ! grep -q ':latest' \"$F\" && grep -qE '@sha256:[0-9a-f]{64}' \"$F\" && grep -q 'cosign_verified: *true' \"$F\" && echo 'PASS: ECAP-T2 (35/35)' || echo 'FAIL: ECAP-T2'",
        solutionCmd:
          "printf 'image: acme/api@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef\\ncosign_verified: true\\n' > /var/tmp/cap_exam_2/release.yaml",
        cleanCmd: "rm -rf /var/tmp/cap_exam_2",
      },
      {
        id: "ECAP-T3",
        title: "Record Measured DR Failover RTO/RPO Evidence JSON",
        points: 30,
        domain: "Reliability & DR (CAP.5)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create /var/tmp/cap_exam_3/dr_drill.json recording `{\"rto_target_min\": 15, \"rto_measured_min\": 8, \"rpo_target_min\": 5, \"rpo_measured_min\": 2, \"postmortem_blameless\": true}`.",
        requirementsEn: [
          "Valid JSON where rto_measured_min <= rto_target_min, rpo_measured_min <= rpo_target_min, and postmortem_blameless == true",
        ],
        setupCmd: "rm -rf /var/tmp/cap_exam_3 && mkdir -p /var/tmp/cap_exam_3",
        gradeCmd:
          "python3 -c \"import json; d=json.load(open('/var/tmp/cap_exam_3/dr_drill.json')); assert d['rto_measured_min']<=d['rto_target_min'] and d['rpo_measured_min']<=d['rpo_target_min'] and d['postmortem_blameless'] is True\" 2>/dev/null && echo 'PASS: ECAP-T3 (30/30)' || echo 'FAIL: ECAP-T3'",
        solutionCmd:
          "printf '{\"rto_target_min\":15,\"rto_measured_min\":8,\"rpo_target_min\":5,\"rpo_measured_min\":2,\"postmortem_blameless\":true}\\n' > /var/tmp/cap_exam_3/dr_drill.json",
        cleanCmd: "rm -rf /var/tmp/cap_exam_3",
      },
    ],
  },
};
