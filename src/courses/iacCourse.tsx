import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const TF_FLOW_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Init & Validate",
    tag: "SAFE START",
    tagTone: "accent",
    heading: "terraform init → fmt -check → validate → Checkov / tfsec Security Scan",
    bodyMy: "Provider plugins နှင့် remote backend ကို `init` လုပ်ပြီး syntax/formatting နှင့် IaC security misconfigurations များကို plan မဆွဲမီ စစ်ဆေးသည်။",
    kpis: [{ label: "Model", value: "Declarative HCL" }, { label: "Scan", value: "Checkov / tfsec", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Plan review မလုပ်ဘဲ blind `terraform apply -auto-approve` ဘယ်တော့မှ မrun ပါနှင့်" }],
  },
  {
    shortLabel: "2. Plan & Locked Apply",
    tag: "REMOTE STATE",
    tagTone: "ok",
    heading: "terraform plan -out=tfplan → PR Review → Apply with S3 KMS + State Locking",
    bodyMy: "Remote S3 bucket (SSE-KMS + Versioning + Object Lock) နှင့် State Locking ဖြင့် concurrent write corruption ကို ကာကွယ်ပြီး reviewed plan ကိုသာ apply လုပ်သည်။",
    kpis: [{ label: "State", value: "S3 KMS + Locked", tone: "ok" }, { label: "Secrets", value: "Zero in .tf / logs" }],
    diffs: [{ kind: "err", symbol: "!", text: "State ဖိုင်ထဲ sensitive metadata ပါနိုင်၍ local state ကို Git ထဲ ဘယ်တော့မှ commit မလုပ်ရ!" }],
  },
];

function TerraformFlowDiagram() {
  return (
    <DiagramStage
      title="TerraformFlowDiagram — Declarative Workflow & Encrypted Locked Remote State"
      sectionRef="TF.1"
      steps={TF_FLOW_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Terraform init plan apply and remote state locking">
          {[
            { t: "1. HCL (.tf)", s: "fmt + validate + Checkov", x: 20, hi: step === 0 },
            { t: "2. Plan Diff", s: "Review + PR Approve", x: 205, hi: step === 0 },
            { t: "3. State Lock", s: "S3 KMS + DynamoDB", x: 390, hi: step === 1 },
            { t: "4. Apply / Drift", s: "AWS Live Infra", x: 575, hi: step === 1 },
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

const TF_LIFECYCLE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. State Backup & moved {}",
    tag: "REFACTOR",
    tagTone: "accent",
    heading: "terraform state pull > backup.tfstate → Declarative moved {} Block",
    bodyMy: "Resource ကို module အသစ်သို့ ရွှေ့ရာတွင် `moved { from = ... to = ... }` ထည့်ထားပါက Terraform plan သည် `0 to add, 0 to destroy` ဖြင့် state address ကိုသာ ပြောင်းပေးသည်။",
    kpis: [{ label: "Downtime", value: "0s (Zero Destroy)", tone: "ok" }, { label: "Guard", value: "state pull backup" }],
    diffs: [{ kind: "add", symbol: "+", text: "Git PR review ဖြင့် state address move ကို auditable ဖြစ်စေသည်" }],
  },
  {
    shortLabel: "2. Drift Detection (-detailed-exitcode)",
    tag: "DRIFT",
    tagTone: "danger",
    heading: "Scheduled plan → Exit 0 (Clean) · Exit 1 (Error) · Exit 2 (Drift Detected)",
    bodyMy: "Console မှ manual SG/IAM ပြင်ဆင်မှု ဖြစ်ပါက `terraform plan -detailed-exitcode` က exit code `2` ပြန်ပေး၍ CI alert ချက်ချင်း ထုတ်ပေးသည်။",
    kpis: [{ label: "Drift Code", value: "Exit 2", tone: "danger" }, { label: "Action", value: "Reconcile via PR" }],
    diffs: [{ kind: "err", symbol: "!", text: "Manual hotfix ကို code ထဲ ပြန်ထည့်မလား သို့မဟုတ် plan apply ဖြင့် revert လုပ်မလား team review ဆုံးဖြတ်ရသည်" }],
  },
];

function TerraformStateLifecycleDiagram() {
  return (
    <DiagramStage
      title="TerraformStateLifecycleDiagram — Safe State Refactor (moved {}) & Drift Reconciliation"
      sectionRef="TF.5"
      steps={TF_LIFECYCLE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Terraform state backup, moved refactor, and drift reconciliation">
          {[
            { t: "1. State Pull", s: "backup.tfstate", x: 20, hi: step === 0 },
            { t: "2. moved {} Block", s: "0 destroy · in-place", x: 205, hi: step === 0 },
            { t: "3. Plan Exit Code", s: "0=ok · 2=drift", x: 390, hi: step === 1 },
            { t: "4. Reconcile", s: "PR + saved tfplan", x: 575, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="165" height="90" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="62" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="45" x2="185" y2="45" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

export const IAC_COURSE: CourseTrack = {
  id: "iac",
  number: "06",
  slug: "iac",
  titleEn: "Infrastructure as Code — Terraform (Beginner to Advanced)",
  titleMy: "Terraform Foundation (Tracks A–H): Declarative HCL, Remote Encrypted State Locking, Modules, Drift Detection & IaC Security",
  referenceBook: "HashiCorp Terraform Associate 004 · HashiCorp State Security Docs · 2026 Curriculum (Tracks A–H)",
  subtitleMy: "Declarative IaC အခြေခံနှင့် core workflow မှစ၍ HCL, Remote Encrypted/Locked State (S3+KMS+DynamoDB), Pinned Modules, Import/State Maintenance, Workspaces နှင့် Checkov/Drift Governance အထိ Tracks A–H အပြည့်အစုံ။",
  modules: [
    {
      id: "tf-m1",
      code: "TF.1",
      level: "Beginner",
      titleEn: "Tracks A & B: Declarative IaC Concepts & Core Workflow",
      titleMy: "Declarative vs Imperative, Providers, State နှင့် `init / fmt / validate / plan / apply / destroy`",
      summaryMy: "**Terraform** သည် infrastructure ကို step-by-step script (imperative) အစား desired end-state (declarative **HCL**) ဖြင့် ရေးသား၍ version-controlled plan/apply လုပ်ပေးသော IaC tool ဖြစ်သည်။",
      diagram: () => <TerraformFlowDiagram />,
      deepDiveMy: [
        "**Declarative vs Imperative:** Imperative script ကို ၂ ခါ run လျှင် duplicate servers ဖြစ်နိုင်သော်လည်း Declarative Terraform သည် live state နှင့် code ကို နှိုင်းယှဉ်၍ လိုအပ်သော diff ကိုသာ idempotent ဖြစ်အောင် ပြင်ပေးသည်။",
        "**Providers & Dependency Graph:** `required_providers` ဖြင့် AWS/GCP/K8s plugin version ကို constraint (`~> 5.0`) pin လုပ်ပြီး Terraform က resources ကြား implicit dependencies ကို DAG graph အဖြစ် အလိုအလျောက် စီပေးသည်။",
        "**Core 6-Command Workflow:** `terraform fmt -check` (formatting) → `terraform init` (plugins/backend) → `terraform validate` (syntax) → `terraform plan -out=tfplan` (diff review!) → `terraform apply tfplan` → `terraform destroy` (lab cleanup)။",
      ],
      commands: [
        { cmd: "terraform fmt -check -recursive && terraform validate && terraform plan -out=tfplan", noteMy: "Formatting, syntax validation နှင့် reviewable plan file ထုတ်ခြင်း" },
      ],
      warningMy: "NEVER run blind `terraform apply -auto-approve` in production — always inspect the exact plan diff (`+ create`, `~ update`, `- destroy`) first!",
      keyPointsMy: [
        "Terraform is declarative: declare the desired end state, review the plan diff, then apply.",
        "Always pin provider versions (`~> 5.x`) and commit `.terraform.lock.hcl` to Git.",
      ],
    },
    {
      id: "tf-m2",
      code: "TF.2",
      level: "Beginner",
      titleEn: "Track C: HCL Configuration & Secret Hygiene",
      titleMy: "Resources, Data Sources, Variables/Outputs/Locals, `sensitive = true` & Zero Plaintext Secrets",
      summaryMy: "**HCL** တွင် `resource`, `data`, `variable`, `locals`, နှင့် `output` blocks များကို စနစ်တကျ ဖွဲ့စည်းပြီး plaintext credentials များ `.tf` ဖိုင်နှင့် logs ထဲ လုံးဝမပါဝင်အောင် ထိန်းသိမ်းရမည်။",
      deepDiveMy: [
        "**`resource` vs `data`:** `resource` သည် Terraform က အသစ်ဖန်တီး/စီမံသော infra ဖြစ်ပြီး `data` source သည် ရှိပြီးသား AWS AMI ID သို့ VPC ID ကို read-only လှမ်းဖတ်ခြင်းဖြစ်သည်။",
        "**Variables, Validation, Locals & `for_each` vs `count` (*Terraform: Up & Running* Ch 5):** Input variables များတွင် `type` + `validation` block ထည့်၍ invalid CIDR/env names များကို တားဆီးပြီး `locals` ဖြင့် tags များ DRY ထားပါ။ Resource list များအတွက် **`count` အစား `for_each`** ကို ဦးစားပေးသုံးပါ — `count` index (`[0]`, `[1]`, `[2]`) တွင် အလယ် element ဖျက်လိုက်လျှင် နောက် resources များအားလုံး index ရွေ့ပြီး **destroy & recreate** ဖြစ်သွားတတ်သည်။",
        "**Secret Hygiene (Load-Bearing Security Item #2):** `sensitive = true` သည် CLI plan/output တွင် value ကို `(sensitive value)` ဟု ဖုံးပေးသော်လည်း **state ဖိုင်ထဲတွင် plaintext ကျန်နေနိုင်သည်!** ထို့ကြောင့် `.tf` ဖိုင်ထဲ secrets လုံးဝမရေးဘဲ AWS Secrets Manager / ephemeral values ကိုသာ သုံးပါ။",
      ],
      warningMy: "`sensitive = true` hides values from terminal output ONLY — it does NOT encrypt them inside `terraform.tfstate`. Never hardcode passwords in `.tf` or `terraform.tfvars`!",
      keyPointsMy: [
        "Use `data` sources to read existing infra and `locals` to keep tags/names DRY.",
        "Never store plaintext secrets in `.tf`, `.tfvars`, plans, or CI logs — use Secrets Manager.",
      ],
    },
    {
      id: "tf-m3",
      code: "TF.3",
      level: "Intermediate",
      titleEn: "Track D: Remote State Management, Locking & Recovery",
      titleMy: "Local vs Remote Backend (S3 + KMS + State Locking), Per-Env Isolation & State Recovery",
      summaryMy: "Terraform State (`terraform.tfstate`) သည် load-bearing security item #1 ဖြစ်သည်။ Production တွင် local state ဘယ်တော့မှ မသုံးဘဲ encrypted, versioned, locked remote backend ကိုသာ သုံးရမည်။",
      deepDiveMy: [
        "**Why Remote State Is Mandatory:** Local state သည် team collaboration မရဘဲ Git ထဲ commit မိပါက sensitive attributes အားလုံး leak ဖြစ်မည်။",
        "**Hardened S3 Backend Architecture:** (1) `encrypt = true` + SSE-KMS encryption at rest, (2) **State Locking** (DynamoDB table သို့ S3 native `use_lockfile = true`) ဖြင့် concurrent `apply` corruption ကာကွယ်, (3) S3 Bucket **Versioning** + Object Lock + IAM deny `s3:DeleteObject` (state recovery အတွက်), (4) CloudTrail audit logging။",
        "**Per-Environment State Isolation: Folder Layout vs Workspaces (*Terraform: Up & Running* Ch 3):** `terraform workspace` သည် backend တစ်ခုတည်း + IAM credentials တစ်ခုတည်း မျှဝေသုံး၍ dev/prod မှား apply မိနိုင်ခြေ ရှိသည်။ Production တွင် `envs/dev/`, `envs/prod/` ဟူ၍ **separate directory + separate S3 backend/AWS account** ခွဲထားပြီး stack များကြား read-only outputs မျှဝေရန် `terraform_remote_state` (သို့ SSM Parameter Store) သုံးပါ။ (`backend \"s3\" {}` block ထဲတွင် variables/locals သုံးမရ၍ `-backend-config` ဖြင့် ခွဲထည့်နိုင်သည်။)",
      ],
      commands: [
        { cmd: "terraform state list && terraform state show aws_s3_bucket.app", noteMy: "Remote state ထဲရှိ tracked resources စာရင်းနှင့် attributes များ စစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Never commit `terraform.tfstate` to Git — store it in an encrypted, versioned, locked S3 backend.",
        "Deny `s3:DeleteObject` on the state bucket and isolate state strictly per environment.",
      ],
    },
    {
      id: "tf-m4",
      code: "TF.4",
      level: "Intermediate",
      titleEn: "Track E: Reusable Modules & Supply-Chain Pinning",
      titleMy: "Module Structure (`main.tf`/`variables.tf`/`outputs.tf`), Exact Version Pinning & Third-Party Audit",
      summaryMy: "Reusable Terraform modules များဖြင့် VPC, EKS, RDS standards များကို အဖွဲ့လိုက် မျှဝေသုံးနိုင်သော်လည်း third-party modules များကို unpinned မသုံးဘဲ code audit + version pin လုပ်ရမည်။",
      deepDiveMy: [
        "**Standard Module Layout:** `main.tf` (resources), `variables.tf` (inputs + validation), `outputs.tf` (exported IDs/ARNs), `versions.tf` (provider constraints)။",
        "**Module Gotchas (*Terraform: Up & Running* Ch 4):** Reusable module ထဲတွင် `aws_security_group` inline `ingress {}` block နှင့် သီးခြား `aws_security_group_rule` resource ကို **မရောသုံးပါနှင့်** (apply လုပ်တိုင်း တစ်ခုနှင့်တစ်ခု overwrite ဖြစ်သည် — သီးခြား rule resources သာ သုံးပါ)။ Module အတွင်း ဖိုင်လမ်းကြောင်းများကို bare path အစား `${path.module}/...` ဖြင့်သာ ညွှန်းပါ။",
        "**Supply-Chain Pinning:** Registry modules ကို exact `version = \"5.13.0\"` ဖြင့် pin လုပ်ပြီး Git modules ကို mutable `?ref=main` အစား immutable 40-char commit SHA (`?ref=<sha>`) ဖြင့် pin လုပ်ပါ။",
        "**Security Review:** Third-party module မသုံးမီ ၎င်းဖန်တီးမည့် IAM roles, Security Groups, နှင့် public exposure defaults များကို source code ဖတ်စစ်ပြီးမှ သုံးပါ။",
      ],
      keyPointsMy: [
        "Pin Registry modules to exact versions and Git modules to immutable commit SHAs.",
        "Always inspect third-party module source code before running `terraform apply`.",
      ],
    },
    {
      id: "tf-m5",
      code: "TF.5",
      level: "Advanced",
      titleEn: "Tracks F & F.5: State Maintenance, Import, Workspaces & Debugging",
      titleMy: "`terraform import`, `state mv/rm`, `terraform workspace`, `terraform console` & `TF_LOG`",
      summaryMy: "Existing cloud resources များကို Terraform ထဲ သွင်းယူခြင်း (`import`), refactor လုပ်ချိန် downtime မရှိစေဘဲ `state mv` / `moved {}` သုံးခြင်း, နှင့် safe troubleshooting။",
      diagram: () => <TerraformStateLifecycleDiagram />,
      deepDiveMy: [
        "**`terraform import` / `import {}` block:** Console မှ လက်ဖြင့် ဖန်တီးထားပြီးသား resource ကို recreate မလုပ်ဘဲ Terraform state အောက်သို့ သွင်းယူနိုင်သည်။",
        "**State Operations (`state list/show/mv/rm`):** Resource rename/module refactor လုပ်ချိန် `moved {}` block သို့ `terraform state mv` သုံးမှ live resource destroy & recreate မဖြစ်မည်။ State edit မလုပ်မီ အမြဲ `terraform state pull > backup.tfstate` ယူပါ။",
        "**Zero-Downtime `lifecycle` & Multi-Provider Aliases (*Terraform: Up & Running* Ch 5 & 7):** ASG/Launch Template replacement တွင် downtime မဖြစ်စေရန် `lifecycle { create_before_destroy = true }` + `name_prefix` သုံးပြီး၊ production RDS/S3 မတော်တဆ မဖျက်မိစေရန် `prevent_destroy = true` ထည့်ပါ။ Multi-region/multi-account deployments တွင် `provider \"aws\" { alias = \"dr\" }` ဖြင့် modules ဆီ `providers = { aws = aws.dr }` ပေးပို့နိုင်သည်။",
        "**Workspaces & Console (Track F.5):** `terraform workspace new/select/list` ဖြင့် dev/staging state isolation လုပ်နိုင်ပြီး (prod တွင် separate backend/folder ပိုလုံခြုံသည်) `terraform console` ဖြင့် HCL expressions (`cidrsubnet(...)`) ကို interactive စမ်းသပ်နိုင်သည်။ `TF_LOG=DEBUG` ဖွင့် debug လုပ်လျှင် logs ထဲ sensitive tokens ပါနိုင်၍ redact/delete လုပ်ပါ။",
      ],
      commands: [
        { cmd: "terraform workspace list && echo 'cidrsubnet(\"10.0.0.0/16\", 8, 2)' | terraform console", noteMy: "Active workspace စစ်ခြင်းနှင့် terraform console ဖြင့် VPC subnet expression စမ်းသပ်ခြင်း" },
      ],
      keyPointsMy: [
        "Always back up state before manual `state mv`/`rm`, and prefer declarative `moved {}` blocks.",
        "Restrict and purge `TF_LOG=DEBUG` artifacts because verbose logs may capture sensitive responses.",
      ],
    },
    {
      id: "tf-m6",
      code: "TF.6",
      level: "Advanced",
      titleEn: "Tracks G & H: Static Security Analysis, Testing, Drift & Ecosystem",
      titleMy: "`Checkov`/`tfsec`, `terraform test`, Scheduled Drift Detection, Terragrunt & PR Workflows (Atlantis/TFC)",
      summaryMy: "Production IaC ကို CI/CD pipeline ထဲ ထည့်၍ **Checkov** security scanning, `terraform test`, နှင့် scheduled **Drift** detection ဖြင့် continuous compliance ထိန်းသိမ်းရမည်။",
      deepDiveMy: [
        "**Static IaC Security Scanning:** PR တိုင်းတွင် `terraform fmt -check`, `terraform validate`, နှင့် **Checkov** / `trivy config .` run ၍ unencrypted S3, public RDS, သို့ open SG `0.0.0.0/0` များကို apply မဖြစ်မီ block လုပ်ပါ။",
        "**IaC Testing Pyramid & Drift Detection (*Terraform: Up & Running* Ch 9):** Static checks (`fmt`, `validate`, Checkov) → Terraform 1.6+ native `terraform test` (unit/mock assertions) → **Terratest** (ephemeral sandbox တွင် `apply` → HTTP/AWS assert → `defer terraform.Destroy()`), နှင့် scheduled CI job (`terraform plan -detailed-exitcode`) ဖြင့် manual AWS Console **Drift** ဖြစ်တိုင်း alert ပို့ပါ။",
        "**Ecosystem (Track H — Conceptual):** **Terragrunt** သည် multi-env repos တွင် backend/provider config DRY ဖြစ်စေပြီး **Atlantis / HCP Terraform** သည် GitHub PR comments မှတစ်ဆင့် auditable plan/apply workflow ပေးသည်။ Small teams အတွက် raw Terraform + GitHub Actions OIDC သည် လုံလောက်ပြီး ရိုးရှင်းသည်။",
      ],
      keyPointsMy: [
        "Gate every IaC PR with `fmt -check`, `validate`, and Checkov/Trivy IaC security scans.",
        "Detect manual console Drift automatically with scheduled `terraform plan -detailed-exitcode`.",
      ],
    },
  ],
  traces: [
    {
      id: "trace.iac.audit",
      command: "grep -nE 'encrypt|sensitive|0\\.0\\.0\\.0/0' *.tf",
      sectionRef: "TF.3",
      steps: [
        {
          layer: "user",
          whatMy: "Terraform HCL files များတွင် remote backend encryption, sensitive variable marking, နှင့် open `0.0.0.0/0` SSH exposure မပါကြောင်း static audit စစ်ဆေးသည်။",
          whyMy: "Cloud သို့ apply မလုပ်မီ IaC security violations များကို PR အဆင့်ကတည်းက ဖမ်းနိုင်ရန်။",
          verifyWith: "grep -n 'encrypt' backend.tf",
          beyondBook: false,
        },
      ],
    },
  ],
  labs: [
    {
      id: "LTF.1",
      titleMy: "Harden Terraform S3 Remote Backend & Security Group HCL (Offline Audit)",
      sectionRefs: ["TF.3", "TF.6"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LTF.1.1",
          titleMy: "Unencrypted Local State နှင့် Open Port 22 (0.0.0.0/0) HCL ကို Encrypted Locked S3 Backend + Scoped CIDR သို့ ပြင်ဆင်ပါ",
          setup: "rm -rf /tmp/lt_tf_1 && mkdir -p /tmp/lt_tf_1 && cat <<'EOF' > /tmp/lt_tf_1/main.tf\nterraform {\n  backend \"local\" {}\n}\nresource \"aws_security_group\" \"web\" {\n  ingress { from_port = 22 to_port = 22 protocol = \"tcp\" cidr_blocks = [\"0.0.0.0/0\"] }\n}\nEOF",
          command: "cat <<'EOF' > /tmp/lt_tf_1/main.tf\nterraform {\n  backend \"s3\" {\n    bucket       = \"acme-prod-tfstate\"\n    key          = \"prod/app/terraform.tfstate\"\n    region       = \"ap-southeast-1\"\n    encrypt      = true\n    use_lockfile = true\n  }\n}\nresource \"aws_security_group\" \"web\" {\n  ingress { from_port = 443 to_port = 443 protocol = \"tcp\" cidr_blocks = [\"10.0.0.0/16\"] }\n}\nEOF\ngrep -q 'encrypt *= true' /tmp/lt_tf_1/main.tf && grep -q 'use_lockfile *= true' /tmp/lt_tf_1/main.tf && ! grep -q '0\\.0\\.0\\.0/0' /tmp/lt_tf_1/main.tf && echo 'TF_HARDENED_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "S3 remote backend တွင် `encrypt = true`, `use_lockfile = true` ပါပြီး `0.0.0.0/0` SSH exposure မရှိတော့ကြောင်း `TF_HARDENED_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "TF_HARDENED_OK", hintMy: "Encrypted S3 backend နှင့် scoped ingress ဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:TF_HARDENED_OK",
            failHintMy: "Encrypted S3 backend နှင့် scoped ingress ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Terraform HCL files များတွင် remote backend encryption, sensitive variable marking, နှင့် open `0.0.0.0/0` SSH exposure မပါကြောင်း static audit စစ်ဆေးသည်။",
          },
          traceId: "trace.iac.audit",
          animation: { scene: "TerraformStateFlow2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_tf_1"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LTF.2",
      titleMy: "State Inspection (Plaintext Secret Audit) & Declarative `moved {}` Refactor Lab",
      sectionRefs: ["TF.2", "TF.5"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LTF.2.1",
          titleMy: "Simulated `terraform.tfstate` ထဲတွင် `sensitive = true` secret plaintext ကျန်နေမှုကို စစ်ဆေးပြီး production RDS module refactor အတွက် `moved {}` block ရေးသားအတည်ပြုပါ",
          setup: "rm -rf /var/tmp/lt_tf_2 && mkdir -p /var/tmp/lt_tf_2 && cat <<'EOF' > /var/tmp/lt_tf_2/terraform.tfstate\n{\"version\":4,\"resources\":[{\"type\":\"aws_db_instance\",\"name\":\"orders\",\"instances\":[{\"attributes\":{\"identifier\":\"prod-orders\",\"password\":\"PLAIN_DB_SECRET_42\"}}]}]}\nEOF\ncat <<'EOF' > /var/tmp/lt_tf_2/refactor.tf\n# TODO: add moved block from aws_db_instance.orders to module.database.aws_db_instance.orders\nEOF",
          command: "python3 -c \"import json; s=json.load(open('/var/tmp/lt_tf_2/terraform.tfstate')); attrs=s['resources'][0]['instances'][0]['attributes']; assert 'PLAIN_DB_SECRET_42' in attrs.values(); print('STATE_SECRET_EXPOSED_VERIFIED')\" && cat <<'EOF' > /var/tmp/lt_tf_2/refactor.tf\nmoved {\n  from = aws_db_instance.orders\n  to   = module.database.aws_db_instance.orders\n}\nEOF\ngrep -q 'from = aws_db_instance.orders' /var/tmp/lt_tf_2/refactor.tf && grep -q 'to   = module.database.aws_db_instance.orders' /var/tmp/lt_tf_2/refactor.tf && echo 'TF_MOVED_REFACTOR_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "`terraform.tfstate` ထဲ plaintext password ရှိနေကြောင်း တွေ့ရှိပြီး `moved {}` block ဖြင့် zero-destroy refactor ပြင်ဆင်ပြီးလျှင် `TF_MOVED_REFACTOR_OK` ထွက်မည်လား။",
          expect: [
            { kind: "contains", value: "STATE_SECRET_EXPOSED_VERIFIED", hintMy: "State JSON ထဲ plaintext password ကျန်နေကြောင်း စစ်ဆေးတွေ့ရှိရမည်။" },
            { kind: "contains", value: "TF_MOVED_REFACTOR_OK", hintMy: "`moved { from = ... to = ... }` block မှန်ကန်စွာ ပါဝင်ရမည်။" },
          ],
          gate: {
            validator: "contains:STATE_SECRET_EXPOSED_VERIFIED;contains:TF_MOVED_REFACTOR_OK",
            failHintMy: "State JSON ထဲ plaintext password ကျန်နေကြောင်း စစ်ဆေးတွေ့ရှိရမည်။",
            passTraceMy: "Gate pass — Terraform HCL files များတွင် remote backend encryption, sensitive variable marking, နှင့် open `0.0.0.0/0` SSH exposure မပါကြောင်း static audit စစ်ဆေးသည်။",
          },
          traceId: "trace.iac.audit",
          animation: { scene: "TerraformStateFlow2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_tf_2"],
          capturedOn: "Rocky Linux 9/10 (offline state & HCL audit)",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LTF.3",
      titleMy: "Drift Detection (`-detailed-exitcode`) & Module Version Pinning Gate Lab",
      sectionRefs: ["TF.4", "TF.6"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LTF.3.1",
          titleMy: "Unpinned `?ref=main` module source ကို exact commit SHA/version ဖြင့် pin ပြီး simulated drift diff (exit code 2) CI gate script ကို စစ်ဆေးပါ",
          setup: "rm -rf /var/tmp/lt_tf_3 && mkdir -p /var/tmp/lt_tf_3 && printf 'module \"vpc\" {\\n  source = \"git::https://github.com/org/vpc.git?ref=main\"\\n}\\n' > /var/tmp/lt_tf_3/modules.tf && printf '{\"desired_cidr\":\"10.0.0.0/16\",\"live_cidr\":\"0.0.0.0/0\"}\\n' > /var/tmp/lt_tf_3/drift.json",
          command: "cat <<'EOF' > /var/tmp/lt_tf_3/modules.tf\nmodule \"vpc\" {\n  source  = \"terraform-aws-modules/vpc/aws\"\n  version = \"5.8.1\"\n}\nEOF\n! grep -q 'ref=main' /var/tmp/lt_tf_3/modules.tf && grep -q 'version = \"5.8.1\"' /var/tmp/lt_tf_3/modules.tf && python3 -c \"import json,sys; d=json.load(open('/var/tmp/lt_tf_3/drift.json')); sys.exit(2 if d['desired_cidr']!=d['live_cidr'] else 0)\"; EC=$?; [ \"$EC\" -eq 2 ] && echo \"DRIFT_EXIT_CODE=$EC TF_PIN_OK\"",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Module version pin ပြီး drift check script run လျှင် `terraform plan -detailed-exitcode` convention အတိုင်း `DRIFT_EXIT_CODE=2 TF_PIN_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "DRIFT_EXIT_CODE=2 TF_PIN_OK", hintMy: "Mutable ref=main ဖယ်ပြီး drift exit code 2 ကို ဖမ်းမိရမည်။" }],
          gate: {
            validator: "contains:DRIFT_EXIT_CODE=2 TF_PIN_OK",
            failHintMy: "Mutable ref=main ဖယ်ပြီး drift exit code 2 ကို ဖမ်းမိရမည်။",
            passTraceMy: "Gate pass — Terraform HCL files များတွင် remote backend encryption, sensitive variable marking, နှင့် open `0.0.0.0/0` SSH exposure မပါကြောင်း static audit စစ်ဆေးသည်။",
          },
          traceId: "trace.iac.audit",
          animation: { scene: "TerraformStateFlow2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_tf_3"],
          capturedOn: "Rocky Linux 9/10 (offline CI gate simulation)",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QTF.1",
      type: "mcq",
      conceptIds: ["iac.hcl.sensitive-state"],
      sectionRef: "TF.2",
      promptMy: "Terraform variable တစ်ခုတွင် `sensitive = true` ထည့်ထားပါက မည်သည့်အရာကိုသာ ကာကွယ်ပေးပြီး မည်သည့်နေရာတွင် သတိထားရမည်နည်း။",
      options: [
        "CLI plan/apply output တွင် value ကို ဖုံးပေးသော်လည်း `terraform.tfstate` ဖိုင်ထဲတွင် plaintext ကျန်နေနိုင်၍ remote state ကို KMS encrypt + least-privilege ထားရမည်",
        "State ဖိုင်ကို အလိုအလျောက် hardware encrypt လုပ်ပေးသည်",
        "Variable ကို Git ထဲ commit ခွင့်ပိတ်ပေးသည်",
        "AWS Secrets Manager ထဲ အလိုအလျောက် rotate လုပ်ပေးသည်"
      ],
      answer: "CLI plan/apply output တွင် value ကို ဖုံးပေးသော်လည်း `terraform.tfstate` ဖိုင်ထဲတွင် plaintext ကျန်နေနိုင်၍ remote state ကို KMS encrypt + least-privilege ထားရမည်",
      explainMy: "`sensitive = true` သည် terminal output redaction သက်သက်သာဖြစ်ပြီး secret store အစားထိုးမဟုတ်ပါ။",
      distractorWhyMy: {
        "State ဖိုင်ကို အလိုအလျောက် hardware encrypt လုပ်ပေးသည်": "State encryption ကို backend level (SSE-KMS) တွင် သီးခြားဖွင့်ရသည်။",
        "Variable ကို Git ထဲ commit ခွင့်ပိတ်ပေးသည်": "Git commit ကို မတားပါ။",
        "AWS Secrets Manager ထဲ အလိုအလျောက် rotate လုပ်ပေးသည်": "Secrets Manager ကို သီးခြား configure လုပ်ရသည်။"
      },
      difficulty: "core",
    },
    {
      id: "QTF.2",
      type: "mcq",
      conceptIds: ["iac.state.locking"],
      sectionRef: "TF.3",
      promptMy: "Production team တစ်ခုတွင် Terraform remote state backend ၌ **State Locking** မဖွင့်ထားပါက မည်သည့် critical failure ဖြစ်နိုင်သနည်း။",
      options: [
        "Team member ၂ ဦး တစ်ပြိုင်နက် `terraform apply` run မိပါက state file race condition ဖြစ်ပြီး state corruption / duplicate resources ဖြစ်နိုင်သည်",
        "Terraform CLI syntax error တက်မည်",
        "AWS CLI login မရတော့ပါ",
        "HCL formatting ပျက်သွားမည်"
      ],
      answer: "Team member ၂ ဦး တစ်ပြိုင်နက် `terraform apply` run မိပါက state file race condition ဖြစ်ပြီး state corruption / duplicate resources ဖြစ်နိုင်သည်",
      explainMy: "State locking (DynamoDB သို့ S3 lockfile) သည် တစ်ချိန်လျှင် apply တစ်ခုတည်းသာ state ကို write ခွင့်ပြု၍ corruption ကို ကာကွယ်ပေးသည်။",
      distractorWhyMy: {
        "Terraform CLI syntax error တက်မည်": "Syntax error မတက်သော်လည်း concurrent apply အန္တရာယ်ရှိသည်။",
        "AWS CLI login မရတော့ပါ": "Auth နှင့် မဆိုင်ပါ။",
        "HCL formatting ပျက်သွားမည်": "Formatting နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QTF.3",
      type: "mcq",
      conceptIds: ["iac.state.moved-block"],
      sectionRef: "TF.5",
      promptMy: "Production RDS resource တစ်ခုကို Terraform module အသစ်ထဲသို့ refactor ရွှေ့ပြောင်းရာတွင် database destroy & recreate မဖြစ်စေရန် မည်သည့် Terraform feature ကို သုံးရမည်နည်း။",
      options: [
        "`moved {}` block (သို့ `terraform state mv`)",
        "`terraform destroy && terraform apply`",
        "`.tfstate` ဖိုင်ကို ဖျက်ပစ်ခြင်း",
        "`terraform fmt`"
      ],
      answer: "`moved {}` block (သို့ `terraform state mv`)",
      explainMy: "`moved {}` block သည် resource address ပြောင်းသွားကြောင်း Terraform ကို အသိပေး၍ live database ကို မထိခိုက်ဘဲ state mapping သာ ပြောင်းပေးသည်။",
      distractorWhyMy: {
        "`terraform destroy && terraform apply`": "Production database data အားလုံး ဖျက်ခံရမည်!",
        "`.tfstate` ဖိုင်ကို ဖျက်ပစ်ခြင်း": "Orphaned cloud resources ဖြစ်ကုန်မည်။",
        "`terraform fmt`": "Code formatting သာ လုပ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QTF.4",
      type: "mcq",
      conceptIds: ["iac.ops.drift-detection"],
      sectionRef: "TF.6",
      promptMy: "Engineer တစ်ဦးက AWS Console ထဲ ဝင်ပြီး Security Group rule တစ်ခုကို လက်ဖြင့် ပြောင်းလိုက်သဖြင့် live infra နှင့် Terraform code မကိုက်တော့သည့် အခြေအနေကို မည်သို့ခေါ်ပြီး မည်သို့ ဖမ်းယူသနည်း။",
      options: [
        "Infrastructure Drift — scheduled `terraform plan -detailed-exitcode` (exit code 2 = drift detected) ဖြင့် ဖမ်းယူသည်",
        "Git Merge Conflict — `git stash` ဖြင့် ဖမ်းယူသည်",
        "OOMKilled — `docker stats` ဖြင့် ဖမ်းယူသည်",
        "DNS Spoofing — `dig` ဖြင့် ဖမ်းယူသည်"
      ],
      answer: "Infrastructure Drift — scheduled `terraform plan -detailed-exitcode` (exit code 2 = drift detected) ဖြင့် ဖမ်းယူသည်",
      explainMy: "`terraform plan -detailed-exitcode` သည် changes မရှိလျှင် `0`, error ဆိုလျှင် `1`, နှင့် drift တွေ့လျှင် `2` ပြန်ပေး၍ automated alerting ချိတ်နိုင်သည်။",
      distractorWhyMy: {
        "Git Merge Conflict — `git stash` ဖြင့် ဖမ်းယူသည်": "Git branch conflict နှင့် မဆိုင်ပါ။",
        "OOMKilled — `docker stats` ဖြင့် ဖမ်းယူသည်": "Container memory limit နှင့် မဆိုင်ပါ။",
        "DNS Spoofing — `dig` ဖြင့် ဖမ်းယူသည်": "DNS attack နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QTF.5",
      type: "mcq",
      conceptIds: ["iac.workflow.saved-plan"],
      sectionRef: "TF.1",
      promptMy: "Production CI/CD pipeline တွင် `terraform apply -auto-approve` တိုက်ရိုက်မrun ဘဲ `terraform plan -out=tfplan` ဖြင့် saved plan ကို review ပြီးမှ `terraform apply tfplan` run ရခြင်း၏ အဓိကအကြောင်းရင်းမှာ အဘယ်နည်း။",
      options: [
        "Reviewer ခွင့်ပြုထားသော အတိအကျ changes များကိုသာ apply လုပ်စေရန်နှင့် plan နှင့် apply ကြား unexpected infra/state ပြောင်းလဲမှုကြောင့် မရည်ရွယ်သော destroy မဖြစ်စေရန်",
        "`terraform apply` သည် `-out` file မပါလျှင် လုံးဝ အလုပ်မလုပ်သောကြောင့်",
        "Saved plan ဖိုင်သည် AWS costs ကို 50% လျှော့ချပေးသောကြောင့်",
        "State file ကို ဖျက်ပစ်နိုင်ရန်"
      ],
      answer: "Reviewer ခွင့်ပြုထားသော အတိအကျ changes များကိုသာ apply လုပ်စေရန်နှင့် plan နှင့် apply ကြား unexpected infra/state ပြောင်းလဲမှုကြောင့် မရည်ရွယ်သော destroy မဖြစ်စေရန်",
      explainMy: "Saved plan binary သည် review ပြီးသား exact action graph ကို lock လုပ်ထားသဖြင့် plan နှင့် apply ကြား live drift သို့ concurrent PR ကြောင့် မမျှော်လင့်သော resource replacement ဖြစ်ခြင်းကို ကာကွယ်သည်။",
      distractorWhyMy: {
        "`terraform apply` သည် `-out` file မပါလျှင် လုံးဝ အလုပ်မလုပ်သောကြောင့်": "Interactive apply လုပ်နိုင်သော်လည်း CI တွင် plan-to-apply mismatch ဖြစ်နိုင်သည်။",
        "Saved plan ဖိုင်သည် AWS costs ကို 50% လျှော့ချပေးသောကြောင့်": "Cloud pricing နှင့် မဆိုင်ပါ။",
        "State file ကို ဖျက်ပစ်နိုင်ရန်": "State file ကို မဖျက်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QTF.6",
      type: "mcq",
      conceptIds: ["iac.modules.version-pinning"],
      sectionRef: "TF.4",
      promptMy: "Third-party Terraform module တစ်ခုကို `source = \"git::https://github.com/org/vpc.git?ref=main\"` ဟု ရေးထားခြင်းသည် production supply-chain အတွက် ဘာကြောင့် အန္တရာယ်ရှိပြီး မည်သို့ ပြင်ဆင်သင့်သနည်း။",
      options: [
        "`main` branch သည် mutable ဖြစ်၍ upstream breaking change သို့ malicious commit ဝင်လျှင် နောက် `terraform init -upgrade` တွင် အလိုအလျောက် ပါလာနိုင်သည် — immutable commit SHA သို့ registry exact version (`version = \"5.8.1\"`) ဖြင့် pin ရမည်",
        "Git HTTPS URL များကို Terraform က မပံ့ပိုးသောကြောင့်",
        "Module တိုင်းကို local folder ထဲ copy-paste လုပ်မှသာ compile ဖြစ်သောကြောင့်",
        "`?ref=main` သည် state locking ကို ပိတ်ပစ်သောကြောင့်"
      ],
      answer: "`main` branch သည် mutable ဖြစ်၍ upstream breaking change သို့ malicious commit ဝင်လျှင် နောက် `terraform init -upgrade` တွင် အလိုအလျောက် ပါလာနိုင်သည် — immutable commit SHA သို့ registry exact version (`version = \"5.8.1\"`) ဖြင့် pin ရမည်",
      explainMy: "Mutable branch/tag refs များသည် supply-chain tamper သို့ breaking release risk ရှိ၍ immutable commit SHA သို့ exact registry version + `.terraform.lock.hcl` ဖြင့် ထိန်းချုပ်ရသည်။",
      distractorWhyMy: {
        "Git HTTPS URL များကို Terraform က မပံ့ပိုးသောကြောင့်": "Terraform သည် Git HTTPS/SSH module sources ကို ပံ့ပိုးသည်။",
        "Module တိုင်းကို local folder ထဲ copy-paste လုပ်မှသာ compile ဖြစ်သောကြောင့်": "Remote registry/Git modules ကို version-pinned ဖြင့် သုံးနိုင်သည်။",
        "`?ref=main` သည် state locking ကို ပိတ်ပစ်သောကြောင့်": "State locking နှင့် မဆိုင်ပါ။"
      },
      difficulty: "deep",
    },
    {
      id: "QTF.7",
      type: "output-interpret",
      conceptIds: ["iac.state.plan-replacement"],
      sectionRef: "TF.1",
      promptMy: "Production `terraform plan` output တွင် `# aws_db_instance.orders must be replaced` နှင့် `-/+ resource \"aws_db_instance\" \"orders\" { ~ identifier = \"prod-db-1\" -> \"prod-db-2\" # forces replacement }` ဟု ပေါ်လာပါက မည်သည့်အန္တရာယ်ရှိသနည်း။",
      options: [
        "Terraform သည် live production database ကို destroy လုပ်ပြီး အသစ်ပြန်ဆောက်မည် (data loss/downtime risk) — apply မလုပ်ဘဲ change ကို ချက်ချင်း ရပ်တန့်စစ်ဆေးရမည်",
        "Zero-downtime in-place rename သာ ဖြစ်၍ ချက်ချင်း apply လုပ်နိုင်သည်",
        "Plan output သည် warning သာဖြစ်ပြီး apply တွင် database ကို မထိပါ",
        "State lock ပျက်သွားခြင်းကိုသာ ဖော်ပြသည်"
      ],
      answer: "Terraform သည် live production database ကို destroy လုပ်ပြီး အသစ်ပြန်ဆောက်မည် (data loss/downtime risk) — apply မလုပ်ဘဲ change ကို ချက်ချင်း ရပ်တန့်စစ်ဆေးရမည်",
      explainMy: "`-/+` နှင့် `# forces replacement` သည် immutable attribute ပြောင်းလဲမှုကြောင့် destroy-then-recreate ဖြစ်မည်ကို သတိပေးခြင်းဖြစ်ပြီး `prevent_destroy = true` lifecycle rule ဖြင့် ကာကွယ်ထားသင့်သည်။",
      distractorWhyMy: {
        "Zero-downtime in-place rename သာ ဖြစ်၍ ချက်ချင်း apply လုပ်နိုင်သည်": "In-place update သည် `~` သာပြပြီး `-/+` (`# forces replacement`) မပြပါ။",
        "Plan output သည် warning သာဖြစ်ပြီး apply တွင် database ကို မထိပါ": "Saved plan apply လုပ်လိုက်လျှင် တကယ် destroy လုပ်မည်။",
        "State lock ပျက်သွားခြင်းကိုသာ ဖော်ပြသည်": "State lock error မဟုတ်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QTF.8",
      type: "ordering",
      conceptIds: ["iac.state.inspection-recovery"],
      sectionRef: "TF.5",
      promptMy: "Production Terraform state ကို manually inspect/refactor လုပ်ရာတွင် အန္တရာယ်အကင်းဆုံး လုပ်ဆောင်ရမည့် အစဉ်အတိုင်း စီပါ။",
      options: [
        "Verify `terraform plan` shows 0 destroy before applying",
        "Pull a state backup (`terraform state pull > backup.tfstate`)",
        "Add declarative `moved {}` block in HCL"
      ],
      answer: [
        "Pull a state backup (`terraform state pull > backup.tfstate`)",
        "Add declarative `moved {}` block in HCL",
        "Verify `terraform plan` shows 0 destroy before applying"
      ],
      explainMy: "State operation မစမီ အမြဲ backup အရင်ယူ → `moved {}` block ရေး → `terraform plan` တွင် 0 destroy ဖြစ်ကြောင်း သေချာစစ်ပြီးမှ apply လုပ်ရသည်။",
      difficulty: "core",
    },
    {
      id: "QTF.9",
      type: "spot-the-bug",
      conceptIds: ["iac.state.inspection-recovery"],
      sectionRef: "TF.3",
      promptMy: "CI job တစ်ခု run နေစဉ် teammate တစ်ဦးက `Error acquiring the state lock` မြင်လိုက်သည်နှင့် ချက်ချင်း `terraform force-unlock -force <LOCK_ID>` run လိုက်ခြင်း၏ အဓိက bug/risk မှာ အဘယ်နည်း။",
      options: [
        "အခြား active CI/engineer apply တစ်ခု တကယ် run နေဆဲဖြစ်ပါက lock ကို အတင်းဖြုတ်လိုက်ခြင်းကြောင့် concurrent state write corruption နှင့် duplicate/broken cloud resources ဖြစ်သွားနိုင်သည်",
        "`force-unlock` သည် AWS account တစ်ခုလုံးကို delete လုပ်ပစ်သည်",
        "Terraform တွင် `force-unlock` command မရှိပါ",
        "Lock ID ကို ဖျက်လိုက်လျှင် Terraform version downgrade ဖြစ်သွားသည်"
      ],
      answer: "အခြား active CI/engineer apply တစ်ခု တကယ် run နေဆဲဖြစ်ပါက lock ကို အတင်းဖြုတ်လိုက်ခြင်းကြောင့် concurrent state write corruption နှင့် duplicate/broken cloud resources ဖြစ်သွားနိုင်သည်",
      explainMy: "`terraform force-unlock` ကို stale/crashed process ကြောင့် lock ကျန်ခဲ့ကြောင်း active CI pipelines နှင့် team ကို 100% အတည်ပြုပြီးမှသာ သုံးရသည်။",
      distractorWhyMy: {
        "`force-unlock` သည် AWS account တစ်ခုလုံးကို delete လုပ်ပစ်သည်": "Account delete မလုပ်သော်လည်း concurrent write ကြောင့် state corrupt ဖြစ်နိုင်သည်။",
        "Terraform တွင် `force-unlock` command မရှိပါ": "ရှိပါသည် — crashed lock recovery အတွက်သာ သုံးရသည်။",
        "Lock ID ကို ဖျက်လိုက်လျှင် Terraform version downgrade ဖြစ်သွားသည်": "Version နှင့် မဆိုင်ပါ။"
      },
      difficulty: "deep",
    },
    {
      id: "QTF.10",
      type: "command-fill",
      conceptIds: ["iac.ops.drift-detection"],
      sectionRef: "TF.6",
      promptMy: "CI scheduled drift detection တွင် changes မရှိလျှင် exit 0, drift ရှိလျှင် exit 2 ပြန်ပေးစေရန် `terraform plan` နောက်တွင် ထည့်ရမည့် flag အတိအကျကို ရေးပါ- `terraform plan ______`",
      answer: "-detailed-exitcode",
      acceptableAnswers: ["terraform plan -detailed-exitcode", "--detailed-exitcode"],
      explainMy: "`terraform plan -detailed-exitcode` သည် automated drift alerting pipelines များအတွက် standard exit-code contract (`0=clean`, `1=error`, `2=drift`) ဖြစ်သည်။",
      difficulty: "core",
    },
  ],
  mockExam: {
    id: "exam-iac-1",
    code: "TF-01",
    title: "Terraform IaC Mock Exam — Remote State Security, Module Pinning & Drift Remediation",
    durationMinutes: 60,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Offline HCL Security & State Audit)",
    overviewEn:
      "Blind performance-based Terraform IaC exam. Remediate an insecure local backend to encrypted/locked S3 remote state, remove hardcoded secrets from variables.tf, and pin an unpinned Git module source to an exact version.",
    tasks: [
      {
        id: "ETF-T1",
        title: "Harden Terraform Backend (Encrypted + Locked S3 Remote State)",
        points: 35,
        domain: "State Security (TF.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/tf_exam_1/backend.tf to use an `s3` backend with `bucket = \"prod-tf-state\"`, `encrypt = true`, and `use_lockfile = true` (or `dynamodb_table`). Remove `backend \"local\"`.",
        requirementsEn: [
          "Uses backend \"s3\" (no backend \"local\")",
          "Enables encrypt = true and locking (use_lockfile = true or dynamodb_table)",
        ],
        setupCmd:
          "rm -rf /var/tmp/tf_exam_1 && mkdir -p /var/tmp/tf_exam_1 && printf 'terraform {\\n  backend \"local\" {}\\n}\\n' > /var/tmp/tf_exam_1/backend.tf",
        gradeCmd:
          "F=/var/tmp/tf_exam_1/backend.tf; grep -q 'backend \"s3\"' \"$F\" && ! grep -q 'backend \"local\"' \"$F\" && grep -q 'encrypt *= *true' \"$F\" && grep -qE '(use_lockfile *= *true|dynamodb_table)' \"$F\" && echo 'PASS: ETF-T1 (35/35)' || echo 'FAIL: ETF-T1'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/tf_exam_1/backend.tf\nterraform {\n  backend \"s3\" {\n    bucket       = \"prod-tf-state\"\n    key          = \"prod/terraform.tfstate\"\n    region       = \"ap-southeast-1\"\n    encrypt      = true\n    use_lockfile = true\n  }\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/tf_exam_1",
      },
      {
        id: "ETF-T2",
        title: "Remove Hardcoded DB Password & Mark Variable Sensitive",
        points: 35,
        domain: "Secret Hygiene (TF.2)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/tf_exam_2/variables.tf: remove the hardcoded `default = \"SuperSecret123!\"` from variable `db_password` and add `sensitive = true`.",
        requirementsEn: [
          "Zero hardcoded 'SuperSecret123!' in variables.tf",
          "variable \"db_password\" has sensitive = true",
        ],
        setupCmd:
          "rm -rf /var/tmp/tf_exam_2 && mkdir -p /var/tmp/tf_exam_2 && printf 'variable \"db_password\" {\\n  type    = string\\n  default = \"SuperSecret123!\"\\n}\\n' > /var/tmp/tf_exam_2/variables.tf",
        gradeCmd:
          "F=/var/tmp/tf_exam_2/variables.tf; ! grep -q 'SuperSecret123!' \"$F\" && grep -q 'sensitive *= *true' \"$F\" && echo 'PASS: ETF-T2 (35/35)' || echo 'FAIL: ETF-T2'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/tf_exam_2/variables.tf\nvariable \"db_password\" {\n  type      = string\n  sensitive = true\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/tf_exam_2",
      },
      {
        id: "ETF-T3",
        title: "Pin Third-Party Terraform Registry Module Version",
        points: 30,
        domain: "Supply-Chain Pinning (TF.4)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/tf_exam_3/vpc.tf so module `vpc` (source `terraform-aws-modules/vpc/aws`) pins an explicit `version = \"5.13.0\"` constraint.",
        requirementsEn: [
          "module \"vpc\" specifies version = \"5.13.0\"",
        ],
        setupCmd:
          "rm -rf /var/tmp/tf_exam_3 && mkdir -p /var/tmp/tf_exam_3 && printf 'module \"vpc\" {\\n  source = \"terraform-aws-modules/vpc/aws\"\\n}\\n' > /var/tmp/tf_exam_3/vpc.tf",
        gradeCmd:
          "F=/var/tmp/tf_exam_3/vpc.tf; grep -q 'terraform-aws-modules/vpc/aws' \"$F\" && grep -q 'version *= *\"5\\.13\\.0\"' \"$F\" && echo 'PASS: ETF-T3 (30/30)' || echo 'FAIL: ETF-T3'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/tf_exam_3/vpc.tf\nmodule \"vpc\" {\n  source  = \"terraform-aws-modules/vpc/aws\"\n  version = \"5.13.0\"\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/tf_exam_3",
      },
    ],
  },
};
