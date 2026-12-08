import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const IAM_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Policy Evaluation",
    tag: "EXPLICIT DENY WINS",
    tagTone: "danger",
    heading: "IAM Policy Evaluation: Default Deny → Explicit Allow → Explicit Deny (Always Wins!)",
    bodyMy: "AWS IAM တွင် action တိုင်းသည် default အားဖြင့် **Implicit Deny** ဖြစ်သည်။ Identity policy က Allow ပေးထားလျှင်ပင် SCP သို့ Resource Policy တွင် **Explicit Deny** တစ်ခု ပါနေပါက အမြဲ DENY ဖြစ်မည်။",
    kpis: [{ label: "Default", value: "Implicit Deny" }, { label: "Override", value: "Explicit Deny Wins!", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "EC2 / Lambda / CI များတွင် long-lived IAM User keys မသုံးဘဲ IAM Roles + STS temporary credentials ကိုသာ သုံးပါ" }],
  },
];

function AwsIamDiagram() {
  return (
    <DiagramStage
      title="AwsIamDiagram — IAM Evaluation Logic & STS Temporary Roles"
      sectionRef="A.1"
      steps={IAM_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="AWS IAM evaluation order">
          {[
            { t: "1. Explicit Deny?", s: "If YES -> DENY!", x: 24, c: "#dc2626" },
            { t: "2. Explicit Allow?", s: "If YES -> ALLOW", x: 274, c: "var(--ok)" },
            { t: "3. Default Fallback", s: "Implicit DENY", x: 524, c: "var(--accent)" },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="92" rx="8" fill="var(--bg-2)" stroke={b.c} strokeWidth="2" />
              <text x="106" y="34" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill={b.c}>{b.s}</text>
              {i < 2 ? <line x1="212" y1="46" x2="250" y2="46" stroke="var(--line)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const VPC_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Public vs Private",
    tag: "ROUTING",
    tagTone: "accent",
    heading: "Public Subnet (0.0.0.0/0 -> IGW) vs Private Subnet (0.0.0.0/0 -> NAT Gateway)",
    bodyMy: "Public Subnet တွင် ALB နှင့် NAT Gateway ကိုသာ ထားပြီး၊ App EC2/EKS နှင့် RDS Database များကို Private Subnet ထဲ ထည့်၍ outbound patches အတွက် NAT Gateway မှတစ်ဆင့်သာ ထွက်စေသည်။",
    kpis: [{ label: "Public", value: "ALB + NAT GW -> IGW" }, { label: "Private", value: "App + RDS -> NAT GW", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "S3/DynamoDB traffic အတွက် NAT GW data cost သက်သာစေရန် Gateway VPC Endpoint (Free!) သုံးပါ" }],
  },
  {
    shortLabel: "2. SG vs NACL",
    tag: "FIREWALL",
    tagTone: "ok",
    heading: "Security Group (Stateful · Instance/ENI · Allow Only) vs NACL (Stateless · Subnet · Allow+Deny)",
    bodyMy: "**Security Group** သည် stateful ဖြစ်၍ inbound 443 ခွင့်ပြုလျှင် return traffic အလိုအလျောက် ခွင့်ပြုသည်။ **NACL** သည် stateless ဖြစ်၍ inbound နှင့် outbound ephemeral ports (`1024-65535`) နှစ်ဖက်လုံး rule ထည့်ရသည်။",
    kpis: [{ label: "SG", value: "Stateful · Allow Only", tone: "ok" }, { label: "NACL", value: "Stateless · Allow + Deny" }],
    diffs: [{ kind: "mod", symbol: "~", text: "SG chaining: DB SG inbound 5432 ကို IP CIDR အစား App SG ID ကိုသာ ခွင့်ပြုပါ" }],
  },
];

function AwsVpcDiagram() {
  return (
    <DiagramStage
      title="AwsVpcDiagram — Multi-AZ VPC, Public/Private Subnets, IGW, NAT & SG vs NACL"
      sectionRef="A.2"
      steps={VPC_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="AWS VPC public and private subnet architecture">
          {[
            { t: "Internet -> IGW", s: "Route 53 + TLS", x: 20, hi: step === 0 },
            { t: "Public Subnet", s: "ALB + NAT GW", x: 205, hi: step === 0 },
            { t: "Private App Subnet", s: "EC2/EKS (SG: App)", x: 390, hi: step === 1 },
            { t: "Private DB Subnet", s: "RDS Multi-AZ (SG: DB)", x: 575, hi: step === 1 },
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

const ARCH_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. HA & Storage",
    tag: "MULTI-AZ",
    tagTone: "ok",
    heading: "ALB + Auto Scaling Group (Multi-AZ) + RDS Multi-AZ + S3 (11 Nines Durability)",
    bodyMy: "High Availability အတွက် stateless web/app nodes များကို AZ ၂ ခုကျော် Auto Scaling Group တွင် ထားပြီး၊ block storage (EBS = single AZ), shared NFS (EFS = multi-AZ), နှင့် object storage (S3 + Lifecycle rules) ခွဲခြားသုံးရသည်။",
    kpis: [{ label: "Object", value: "S3 (99.999999999%)" }, { label: "Block vs NFS", value: "EBS (1 AZ) · EFS (Multi-AZ)", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "RDS Multi-AZ သည် High Availability (auto-failover) အတွက်ဖြစ်ပြီး Read Replica သည် read scaling အတွက်ဖြစ်သည်" }],
  },
];

function AwsArchDiagram() {
  return (
    <DiagramStage
      title="AwsArchDiagram — Multi-AZ Compute, Load Balancing & Storage Selection"
      sectionRef="A.3"
      steps={ARCH_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="AWS Multi-AZ HA architecture">
          {[
            { t: "ALB (L7 HTTP/S)", s: "Multi-AZ Healthcheck", x: 24 },
            { t: "ASG (AZ-a + AZ-b)", s: "Stateless EC2 / ECS", x: 274 },
            { t: "RDS + S3", s: "Multi-AZ DB + Object", x: 524 },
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

const FINOPS_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Audit & FinOps",
    tag: "WELL-ARCHITECTED",
    tagTone: "accent",
    heading: "CloudTrail (Who did what?) + CloudWatch (Metrics/Alarms) + KMS + S3 Lifecycle FinOps",
    bodyMy: "Security incident ဖြစ်လျှင် **CloudTrail** (API audit log) ကို စစ်ရပြီး performance/CPU/5xx အတွက် **CloudWatch** ကို စစ်ရသည်။ Cost ထိန်းရန် S3 Lifecycle (`Standard -> Intelligent-Tiering / Glacier`), Billing Alarms, နှင့် S3 Gateway Endpoints သုံးပါ။",
    kpis: [{ label: "Audit", value: "CloudTrail (API Calls)" }, { label: "Metrics", value: "CloudWatch + Alarms", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Account ဖွင့်ပြီးသည်နှင့် Root MFA + AWS Budgets Billing Alarm ကို ပထမဆုံး ဖွင့်ပါ" }],
  },
];

function AwsFinOpsDiagram() {
  return (
    <DiagramStage
      title="AwsFinOpsDiagram — Security Governance, Observability & Cloud FinOps"
      sectionRef="A.4"
      steps={FINOPS_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="AWS security governance and FinOps">
          {[
            { t: "CloudTrail", s: "API Audit (Who/When)", x: 20 },
            { t: "CloudWatch", s: "Metrics · Logs · Alarms", x: 205 },
            { t: "KMS + Secrets", s: "Encrypt & Auto-Rotate", x: 390 },
            { t: "FinOps Budgets", s: "S3 Lifecycle · VPC EP", x: 575 },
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

const AWS_HARDEN_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Perimeter & Identity",
    tag: "GUARDRAILS",
    tagTone: "danger",
    heading: "Root Hardware MFA + Org SCPs + S3 Block Public Access + TLS-Only Explicit Deny",
    bodyMy: "AWS Organization SCP ဖြင့် account အားလုံးတွင် CloudTrail ပိတ်ခွင့်မပြုခြင်း၊ region ကန့်သတ်ခြင်းတို့ လုပ်ထားပြီး S3 Account-Level Block Public Access နှင့် `aws:SecureTransport=false` Explicit Deny ကို အမြဲဖွင့်ထားပါ။",
    kpis: [{ label: "Org Guardrail", value: "SCP Explicit Deny", tone: "danger" }, { label: "S3 Default", value: "Block Public + TLS Only" }],
    diffs: [{ kind: "err", symbol: "!", text: "EC2 IMDSv1 ကို ပိတ်၍ IMDSv2 (`HttpTokens=required`, `HopLimit=1`) ကို enforce လုပ်မှ SSRF credential theft မှ ကာကွယ်နိုင်မည်" }],
  },
  {
    shortLabel: "2. Encryption & Detection",
    tag: "DEFENSE IN DEPTH",
    tagTone: "ok",
    heading: "KMS Envelope Encryption + Secrets Manager Auto-Rotation + GuardDuty + Security Hub",
    bodyMy: "EBS, RDS, S3 အားလုံးတွင် KMS encryption at rest ဖွင့်ပြီး DB passwords များကို Secrets Manager ဖြင့် auto-rotate လုပ်ပါ။ GuardDuty (threat detection) နှင့် Security Hub (CIS AWS Benchmark) ဖြင့် continuous audit လုပ်သည်။",
    kpis: [{ label: "Data", value: "KMS + Auto-Rotate", tone: "ok" }, { label: "Threat Intel", value: "GuardDuty + SecHub" }],
    diffs: [{ kind: "add", symbol: "+", text: "SSH Port 22 (0.0.0.0/0) ကို လုံးဝမဖွင့်ဘဲ AWS Systems Manager (SSM Session Manager) ဖြင့် keyless private access သုံးပါ" }],
  },
];

function AwsHardeningDiagram() {
  return (
    <DiagramStage
      title="AwsHardeningDiagram — AWS Cloud Security Hardening Baseline (CIS Benchmark)"
      sectionRef="A.6"
      steps={AWS_HARDEN_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="AWS cloud security hardening layers">
          {[
            { t: "1. Org & IAM", s: "Root MFA · SCPs · STS", x: 20, hi: step === 0 },
            { t: "2. Compute/Net", s: "IMDSv2 · SSM (No :22)", x: 205, hi: step === 0 },
            { t: "3. Data Protect", s: "KMS · S3 TLS · Secrets", x: 390, hi: step === 1 },
            { t: "4. Detect/Audit", s: "CloudTrail · GuardDuty", x: 575, hi: step === 1 },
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

export const AWS_COURSE: CourseTrack = {
  id: "aws",
  number: "05",
  slug: "aws",
  titleEn: "AWS Cloud (Beginner to Advanced)",
  titleMy: "Cloud အခြေခံ (Regions, AZs, Shared Responsibility) မှ IAM, VPC, Multi-AZ HA, DR, FinOps & CIS Security Hardening အထိ",
  referenceBook: "AWS Well-Architected Framework & SAA-C03 / SysOps Official Docs",
  subtitleMy: "Cloud Computing အခြေခံမှစ၍ IAM least privilege, VPC subnets, SG vs NACL, ALB/ASG/RDS Multi-AZ, RTO/RPO DR, FinOps နှင့် CIS AWS Security Hardening အထိ။",
  modules: [
    {
      id: "aws-m0",
      code: "A.0",
      level: "Beginner",
      titleEn: "AWS Cloud Fundamentals: Regions, AZs, Shared Responsibility & Billing Safety",
      titleMy: "Cloud Computing အခြေခံ၊ Regions vs Availability Zones, Shared Responsibility နှင့် Billing Alarm",
      summaryMy: "AWS ကို စတင်သုံးသူတိုင်း service များ မဖွင့်ခင် **Region**, **Availability Zone**, **Shared Responsibility** Model, နှင့် Billing Alarm တို့ကို အရင်နားလည်ထားမှ surprise bill နှင့် security mistake များကို ရှောင်နိုင်မည်။",
      deepDiveMy: [
        "**Region vs Availability Zone (AZ):** **Region** (ဥပမာ `ap-southeast-1` Singapore) သည် geographical area ဖြစ်ပြီး Region တစ်ခုထဲတွင် သီးခြား power/network ရှိသော data centers (**Availability Zone** 3+ ခု) ပါဝင်သည်။ Data residency နှင့် user latency နည်းသော Region ကို ရွေးရသည်။",
        "**Shared Responsibility Model:** AWS သည် **Security OF the Cloud** (physical servers, cables, hypervisor) ကို တာဝန်ယူပြီး၊ သင် (Customer) သည် **Security IN the Cloud** (IAM users/roles, Security Group ports, OS patches, S3 public access, data encryption) ကို 100% တာဝန်ယူရသည်။",
        "**Day-1 Account Setup Checklist:** (1) Root account တွင် Hardware/App MFA ဖွင့်ပြီး daily work အတွက် လုံးဝမသုံးပါနှင့်, (2) **AWS Budgets** တွင် \$1 / \$5 Zero-Spend Billing Alarm ဖွင့်ပါ, (3) IAM Identity Center (သို့ admin IAM Role) ဖြင့်သာ ဝင်သုံးပါ။",
        "**Core Service Map:** Compute (`EC2`, `ECS/EKS`, `Lambda`), Storage (`S3`, `EBS`, `EFS`), Database (`RDS`, `DynamoDB`), Networking (`VPC`, `ALB`, `Route 53`), Security (`IAM`, `KMS`, `CloudTrail`, `GuardDuty`)။",
      ],
      commands: [
        { cmd: "aws sts get-caller-identity", noteMy: "AWS CLI တွင် လက်ရှိ မည်သည့် IAM Account / Role ဖြင့် ဝင်နေကြောင်း ချက်ချင်းစစ်ဆေးခြင်း" },
      ],
      warningMy: "Before launching your first EC2 or NAT Gateway (NAT GW is NOT Free Tier — ~$32/mo!), ALWAYS configure an AWS Budgets billing alert and delete unused lab resources immediately.",
      beyondMy: "AWS learning labs များကို AWS Free Tier တွင်သာမက local Rocky Linux VM ပေါ်တွင် JSON IAM/S3 policies, VPC CIDR subnetting (`python3 ipaddress`), နှင့် LocalStack တို့ဖြင့် \$0 cost ဖြင့် အပြည့်အဝ လေ့ကျင့်နိုင်သည်။",
      keyPointsMy: [
        "Regions contain multiple isolated Availability Zones for fault tolerance.",
        "AWS secures the physical Cloud; YOU are responsible for IAM, VPC firewalls, S3 permissions, and OS security.",
        "Enable Root MFA and AWS Budgets billing alarms on day one before creating any resources.",
      ],
    },
    {
      id: "aws-m1",
      code: "A.1",
      level: "Beginner",
      titleEn: "IAM Least Privilege, Roles & STS Federation",
      titleMy: "IAM Policy Evaluation (Explicit Deny Wins), Roles vs Users နှင့် STS",
      summaryMy: "AWS security ၏ အခြေခံအကျဆုံးမှာ IAM ဖြစ်သည်။ Root account ကို MFA ဖွင့်၍ သိမ်းထားပြီး workloads အားလုံးအတွက် temporary STS credentials ပေးသော IAM Roles ကိုသာ သုံးရမည်။",
      diagram: () => <AwsIamDiagram />,
      deepDiveMy: [
        "Evaluation order: Explicit Deny → Explicit Allow → Default Implicit Deny (Explicit Deny သည် အမြဲအနိုင်ရသည်)။",
        "Wildcard `\"Action\": \"*\"`, `\"Resource\": \"*\"` ကို ရှောင်ပြီး specific actions နှင့် exact ARN (`arn:aws:s3:::my-bucket/*`) ကိုသာ ခွင့်ပြုပါ။",
        "EC2 instance မှ S3/Secrets Manager ဖတ်ရန် Instance Profile (IAM Role) တပ်သုံးပါ — access keys ဖိုင်ထဲ မသိမ်းပါနှင့်။",
      ],
      warningMy: "Never create access keys for the AWS Root User, and never commit `AKIA...` keys to Git.",
      keyPointsMy: [
        "Explicit Deny always overrides Explicit Allow.",
        "Always use IAM Roles + STS temporary tokens for EC2, EKS, Lambda, and GitHub Actions OIDC.",
      ],
    },
    {
      id: "aws-m2",
      code: "A.2",
      level: "Intermediate",
      titleEn: "VPC Networking, Routing & Security Groups vs NACLs",
      titleMy: "Public/Private Subnets, IGW, NAT Gateway, VPC Endpoints နှင့် SG vs NACL",
      summaryMy: "Linux networking (Ch 09) ၏ CIDR, routing table, နှင့် stateful firewall concepts များသည် AWS VPC တွင် တိုက်ရိုက်အသုံးချရသည်။",
      diagram: () => <AwsVpcDiagram />,
      deepDiveMy: [
        "Subnet တစ်ခု Public ဖြစ်/မဖြစ်သည် ၎င်း၏ Route Table တွင် `0.0.0.0/0 -> igw-xxx` ပါ/မပါ ပေါ်တွင်သာ မူတည်သည်။",
        "Private Subnet မှ outbound internet (OS updates) ထွက်ရန် Public Subnet ထဲရှိ **NAT Gateway** သို့ route ပို့ရသည်။",
        "S3 နှင့် DynamoDB သို့ private traffic ပို့ရန် **Gateway VPC Endpoint (Free)** သုံးခြင်းဖြင့် NAT Gateway data-processing cost ကို လုံးဝ ချွေတာနိုင်သည်။",
        "**Security Group** = Stateful, ENI/Instance level, Allow-only; **NACL** = Stateless, Subnet level, Allow + Deny rules (ephemeral return ports လို)။",
      ],
      keyPointsMy: [
        "Place ALB/NAT GW in Public Subnets; place App servers and Databases in Private Subnets.",
        "Security Groups are stateful (allow-only); NACLs are stateless (allow + explicit deny).",
      ],
    },
    {
      id: "aws-m3",
      code: "A.3",
      level: "Intermediate",
      titleEn: "Multi-AZ Compute, Load Balancing & Storage Architecture",
      titleMy: "EC2, ALB vs NLB, Auto Scaling, EBS vs EFS vs S3 နှင့် RDS Multi-AZ",
      summaryMy: "Single point of failure မရှိစေရန် AZ ၂ ခုကျော် Multi-AZ architecture နှင့် workload အလိုက် မှန်ကန်သော storage tier ရွေးချယ်နည်း။",
      diagram: () => <AwsArchDiagram />,
      deepDiveMy: [
        "**ALB (Layer 7 HTTP/HTTPS):** Path/host routing, TLS termination, WAF integration; **NLB (Layer 4 TCP/UDP):** ultra-low latency & static IP။",
        "**EBS** (Single-AZ block disk for EC2), **EFS** (Multi-AZ managed NFS for Linux), **S3** (Regional object storage with 11-nines durability, Block Public Access ON by default)။",
        "**RDS Multi-AZ** = Synchronous standby for High Availability failover; **RDS Read Replica** = Asynchronous copy for read-heavy scaling။",
      ],
      keyPointsMy: [
        "RDS Multi-AZ is for High Availability (failover); Read Replicas are for read scaling.",
        "EBS is AZ-scoped block storage; EFS is Multi-AZ NFS; S3 is regional object storage.",
      ],
    },
    {
      id: "aws-m4",
      code: "A.4",
      level: "Intermediate",
      titleEn: "Governance, Observability & Cloud FinOps",
      titleMy: "CloudTrail vs CloudWatch, KMS Encryption, Secrets Manager နှင့် Cost Optimization",
      summaryMy: "Production Cloud Engineer သည် architecture ဆွဲရုံသာမက security audit trail, monitoring alerts, နှင့် monthly AWS bill optimization ကိုပါ တာဝန်ယူရသည်။",
      diagram: () => <AwsFinOpsDiagram />,
      deepDiveMy: [
        "**CloudTrail:** AWS API calls (ဘယ် user/role က ဘယ်အချိန် S3 bucket ဖျက်လိုက်သလဲ) မှတ်တမ်းတင်သည်။",
        "**CloudWatch:** Metrics (CPU, ALB 5xx, Disk), Logs, နှင့် Alarms (Auto Scaling / SNS alert trigger)။",
        "**FinOps:** S3 Lifecycle (`Standard` → `Standard-IA` 30d → `Glacier` 90d), unattached EBS volumes/EIPs ရှင်းလင်းခြင်း, AWS Budgets alarm သတ်မှတ်ခြင်း။",
      ],
      keyPointsMy: [
        "CloudTrail = API audit ('who did what'); CloudWatch = metrics, logs, and alarms.",
        "Always enable S3 Block Public Access, KMS encryption at rest, and AWS Billing Budgets.",
      ],
    },
    {
      id: "aws-m5",
      code: "A.5",
      level: "Advanced",
      titleEn: "Backup, Disaster Recovery (RTO/RPO) & Route 53 Routing",
      titleMy: "RTO vs RPO, DR Strategies (Backup/Pilot Light/Warm Standby/Active-Active) & Route 53",
      summaryMy: "Region outage သို့ ransomware incident ဖြစ်ချိန် business continuity ထိန်းနိုင်ရန် RTO/RPO targets များနှင့် ကိုက်ညီသော AWS Backup နှင့် Route 53 failover architecture ဒီဇိုင်းဆွဲနည်း။",
      deepDiveMy: [
        "**RPO (Recovery Point Objective):** Data ဘယ်လောက်အချိန်စာ အများဆုံး ဆုံးရှုံးခံနိုင်သလဲ (backup frequency)။ **RTO (Recovery Time Objective):** System ဘယ်လောက်မြန်မြန် ပြန်တက်ရမလဲ (downtime budget)။",
        "**4 AWS DR Patterns (Cost & Speed Tradeoff):** (1) Backup & Restore (hours, cheapest), (2) Pilot Light (core DB replicated, compute off), (3) Warm Standby (scaled-down live stack), (4) Multi-Site Active-Active (near-zero RTO/RPO, highest cost)။",
        "**Route 53 Routing Policies:** `Failover` (Primary/Secondary health-check), `Weighted` (Canary DNS split), `Latency` (lowest-latency region), `Geolocation` (compliance routing)။",
      ],
      keyPointsMy: [
        "RPO measures acceptable data loss window; RTO measures acceptable recovery time.",
        "Choose DR tier (Backup -> Pilot Light -> Warm Standby -> Active-Active) based on business RTO/RPO budget.",
        "Use AWS Backup Vault Lock (WORM) so even compromised admin creds cannot delete backups.",
      ],
    },
    {
      id: "aws-m6",
      code: "A.6",
      level: "Advanced",
      titleEn: "AWS Cloud Security Hardening (CIS Benchmark Baseline)",
      titleMy: "Root MFA + Org SCPs, IMDSv2 (SSRF Defense), SSM No-SSH, S3 TLS-Only, KMS & GuardDuty",
      summaryMy: "Cloud security breaches 90% ကျော်သည် misconfigurations (public S3, open port 22, leaked IAM keys, IMDSv1 SSRF) ကြောင့် ဖြစ်သည်။ AWS Production account တိုင်းတွင် မဖြစ်မနေ ချမှတ်ရမည့် hardening baseline ဖြစ်သည်။",
      diagram: () => <AwsHardeningDiagram />,
      deepDiveMy: [
        "**Account & Identity Guardrails:** Root user တွင် Hardware MFA ဖွင့်၍ access keys 0 ထားပါ; AWS Organizations **SCP (Service Control Policies)** ဖြင့် CloudTrail ပိတ်ခွင့်မပြုခြင်းနှင့် ခွင့်မပြုသော AWS Regions များကို Explicit Deny လုပ်ပါ။",
        "**EC2 IMDSv2 & Zero-SSH (SSM):** Instance Metadata Service တွင် **IMDSv2 (`HttpTokens=required`, `HopLimit=1`)** ကို enforce လုပ်ခြင်းဖြင့် web app SSRF vulnerability မှတစ်ဆင့် IAM role credentials ခိုးယူခံရခြင်းကို ကာကွယ်ပါ။ SSH Port 22 (`0.0.0.0/0`) မဖွင့်ဘဲ **AWS Systems Manager (SSM Session Manager)** ဖြင့် IAM-audited private access သုံးပါ။",
        "**Data Protection:** Account-level S3 Block Public Access ON, S3 Bucket Policy တွင် `aws:SecureTransport: false` Explicit Deny, EBS/RDS/S3 default KMS encryption at rest, နှင့် DB credentials အတွက် **Secrets Manager Auto-Rotation** ဖွင့်ပါ။",
        "**Continuous Detection:** Multi-Region **CloudTrail** (log file validation ON), **Amazon GuardDuty** (ML threat detection for anomalous IAM/DNS/crypto-mining), နှင့် **AWS Security Hub** (CIS AWS Foundations Benchmark automated checks) ဖွင့်ထားပါ။",
      ],
      warningMy: "Never leave Security Group port 22/3389 open to `0.0.0.0/0`, and always enforce EC2 IMDSv2 (`HttpTokens=required`) to block SSRF IAM credential theft!",
      keyPointsMy: [
        "Enforce EC2 IMDSv2 (HopLimit=1) to prevent SSRF metadata credential theft, and use SSM instead of public SSH.",
        "Lock down S3 with Account Block Public Access + Explicit Deny on `aws:SecureTransport=false`.",
        "Enable Multi-Region CloudTrail, GuardDuty, Security Hub, and KMS + Secrets Manager auto-rotation.",
      ],
    },
  ],
  traces: [
    {
      id: "trace.aws.iam-validate",
      command: "python3 -m json.tool policy.json",
      sectionRef: "A.1",
      steps: [
        {
          layer: "user",
          whatMy: "IAM JSON policy ကို valid JSON syntax ဖြစ်ကြောင်းနှင့် `Action: \"*\"` / `Resource: \"*\"` wildcard violations မပါကြောင်း စစ်ဆေးသည်။",
          whyMy: "AWS သို့ apply မလုပ်မီ least-privilege policy compliance ကို local တွင် 100% စစ်ဆေးနိုင်ရန်။",
          verifyWith: "python3 -m json.tool /tmp/policy.json",
          beyondBook: false,
        },
      ],
    },
  ],
  labs: [
    {
      id: "LA.1",
      titleMy: "IAM Policy Least-Privilege Hardening Lab (Offline JSON Audit on Rocky VM)",
      sectionRefs: ["A.1"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LA.1.1",
          titleMy: "Over-Privileged IAM Policy (s3:* on *) ကို Read-Only Specific Bucket ARN သို့ Least-Privilege ပြင်ဆင်ပါ",
          setup: "rm -rf /tmp/lt_aws_iam && mkdir -p /tmp/lt_aws_iam && cat <<'EOF' > /tmp/lt_aws_iam/policy.json\n{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Action\":\"*\",\"Resource\":\"*\"}]}\nEOF",
          command: "cat <<'EOF' > /tmp/lt_aws_iam/policy.json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"ReadReportsOnly\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\"],\n      \"Resource\": \"arn:aws:s3:::prod-reports-2026/*\"\n    }\n  ]\n}\nEOF\npython3 -m json.tool /tmp/lt_aws_iam/policy.json >/dev/null && grep -q 's3:GetObject' /tmp/lt_aws_iam/policy.json && ! grep -q '\"\\*\"' /tmp/lt_aws_iam/policy.json && echo 'IAM_LEAST_PRIV_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Valid JSON ဖြစ်ပြီး wildcard `\"*\"` မပါဘဲ `s3:GetObject` on `arn:aws:s3:::prod-reports-2026/*` ဖြစ်သွားမည်လား။",
          expect: [{ kind: "contains", value: "IAM_LEAST_PRIV_OK", hintMy: "Least-privilege IAM JSON validation အောင်မြင်ရမည်။" }],
          traceId: "trace.aws.iam-validate",
          animation: { scene: "PathLookup", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_aws_iam"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LA.2",
      titleMy: "VPC CIDR Subnetting & S3 FinOps Lifecycle Policy Validation",
      sectionRefs: ["A.2", "A.4"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LA.2.1",
          titleMy: "Python ipaddress Module ဖြင့် VPC 10.0.0.0/16 မှ Non-Overlapping Public/Private /24 Subnets တွက်ထုတ်စစ်ဆေးပါ",
          setup: "true",
          command: "python3 -c \"import ipaddress; vpc=ipaddress.ip_network('10.0.0.0/16'); subs=list(vpc.subnets(new_prefix=24))[:4]; print('PUB_A=', subs[0], 'PUB_B=', subs[1], 'PRIV_A=', subs[2], 'PRIV_B=', subs[3]); assert not subs[0].overlaps(subs[2])\"",
          runAs: "user",
          risk: "safe",
          needsNetwork: false,
          predictPromptMy: "`10.0.0.0/16` မှ ပထမ `/24` subnets ၄ ခု (`10.0.0.0/24` .. `10.0.3.0/24`) non-overlapping ဖြစ်ကြောင်း တွက်ထုတ်ပေးမည်လား။",
          expect: [{ kind: "contains", value: "PRIV_A= 10.0.2.0/24", hintMy: "Non-overlapping /24 subnets များ မှန်ကန်စွာ ထွက်ရမည်။" }],
          traceId: "trace.aws.iam-validate",
          animation: { scene: "PathLookup", phases: ["shell-parse", "evidence"] },
          cleanup: [],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QA.1",
      type: "mcq",
      conceptIds: ["ch09.routing"],
      sectionRef: "A.1",
      promptMy: "IAM User တစ်ဦး၏ Identity Policy တွင် `s3:GetObject` ကို `Allow` ပေးထားသော်လည်း Organization SCP (သို့ S3 Bucket Policy) တွင် `Explicit Deny` ပါနေပါက ရလဒ်မှာ အဘယ်နည်း။",
      options: [
        "DENY — AWS IAM တွင် Explicit Deny သည် မည်သည့် Allow ကိုမဆို အမြဲ override လုပ်သည်",
        "ALLOW — Identity Policy က ပိုဦးစားပေးသည်",
        "Random ဖြစ်မည်",
        "MFA ဖွင့်ထားလျှင် ALLOW ဖြစ်မည်"
      ],
      answer: "DENY — AWS IAM တွင် Explicit Deny သည် မည်သည့် Allow ကိုမဆို အမြဲ override လုပ်သည်",
      explainMy: "AWS IAM evaluation rule အရ Explicit Deny တစ်ခုတွေ့သည်နှင့် ချက်ချင်း DENY ဖြစ်သည်။",
      distractorWhyMy: {
        "ALLOW — Identity Policy က ပိုဦးစားပေးသည်": "Explicit Deny ကို မည်သည့် Allow ကမျှ မကျော်နိုင်ပါ။",
        "Random ဖြစ်မည်": "IAM evaluation သည် deterministic ဖြစ်သည်။",
        "MFA ဖွင့်ထားလျှင် ALLOW ဖြစ်မည်": "Explicit Deny condition မပါလျှင် MFA ဖြင့်လည်း မကျော်နိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QA.2",
      type: "mcq",
      conceptIds: ["ch09.routing"],
      sectionRef: "A.2",
      promptMy: "Private Subnet ထဲရှိ EC2 instances များက S3 bucket သို့ ဖိုင် TB များစွာ နေ့စဉ် upload လုပ်နေရာ NAT Gateway data-processing bill အလွန်တက်နေသည်။ အကောင်းဆုံး Cloud Engineer ဖြေရှင်းနည်းမှာ အဘယ်နည်း။",
      options: [
        "S3 အတွက် Gateway VPC Endpoint (Free) ဖန်တီး၍ Private Subnet Route Table တွင် ချိတ်ဆက်ခြင်း",
        "EC2 instances များကို Public Subnet သို့ ရွှေ့၍ Public IP ပေးခြင်း",
        "S3 bucket ကို Public Read-Write ဖွင့်ပေးခြင်း",
        "NACL rules အားလုံး ဖျက်ပစ်ခြင်း"
      ],
      answer: "S3 အတွက် Gateway VPC Endpoint (Free) ဖန်တီး၍ Private Subnet Route Table တွင် ချိတ်ဆက်ခြင်း",
      explainMy: "S3 Gateway VPC Endpoint သည် traffic ကို AWS private network အတွင်းမှ တိုက်ရိုက်ပို့ပေးပြီး hourly/data processing charge လုံးဝ အခမဲ့ဖြစ်သည်။",
      distractorWhyMy: {
        "EC2 instances များကို Public Subnet သို့ ရွှေ့၍ Public IP ပေးခြင်း": "Private workloads များကို internet သို့ expose လုပ်သဖြင့် security ကျဆင်းသည်။",
        "S3 bucket ကို Public Read-Write ဖွင့်ပေးခြင်း": "Critical data breach ဖြစ်စေမည်။",
        "NACL rules အားလုံး ဖျက်ပစ်ခြင်း": "NAT Gateway routing cost နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QA.3",
      type: "mcq",
      conceptIds: ["ch09.routing"],
      sectionRef: "A.3",
      promptMy: "RDS Multi-AZ နှင့် RDS Read Replica တို့၏ အဓိက ရည်ရွယ်ချက် ကွာခြားချက်မှာ အဘယ်နည်း။",
      options: [
        "Multi-AZ = Synchronous standby (High Availability / auto-failover) | Read Replica = Asynchronous copy (read-heavy performance scaling)",
        "Multi-AZ သည် read scaling အတွက်သာ ဖြစ်ပြီး Read Replica သည် failover အတွက်ဖြစ်သည်",
        "နှစ်ခုလုံး အတူတူပင်ဖြစ်သည်",
        "Multi-AZ သည် S3 object storage အတွက်ဖြစ်သည်"
      ],
      answer: "Multi-AZ = Synchronous standby (High Availability / auto-failover) | Read Replica = Asynchronous copy (read-heavy performance scaling)",
      explainMy: "RDS Multi-AZ standby သည် app reads များကို မဖြေပေးဘဲ AZ outage ဖြစ်ချိန် automatic failover အတွက်သာ ဖြစ်ပြီး၊ Read Replica သည် read queries များ ခွဲယူရန် ဖြစ်သည်။",
      distractorWhyMy: {
        "Multi-AZ သည် read scaling အတွက်သာ ဖြစ်ပြီး Read Replica သည် failover အတွက်ဖြစ်သည်": "တာဝန် ၂ ခု ပြောင်းပြန်ဖြစ်နေသည်။",
        "နှစ်ခုလုံး အတူတူပင်ဖြစ်သည်": "Replication mode နှင့် use case လုံးဝကွဲပြားသည်။",
        "Multi-AZ သည် S3 object storage အတွက်ဖြစ်သည်": "RDS သည် relational database service ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QA.4",
      type: "mcq",
      conceptIds: ["ch09.routing"],
      sectionRef: "A.4",
      promptMy: "AWS Production Account တွင် Security Group rule တစ်ခုကို ဘယ် IAM user က ဘယ်အချိန် ဖျက်လိုက်သလဲ စုံစမ်းစစ်ဆေးရန် မည်သည့် AWS service ကို ကြည့်ရမည်နည်း။",
      options: [
        "AWS CloudTrail (API audit logs)",
        "Amazon S3 Glacier",
        "AWS Auto Scaling",
        "Amazon Route 53"
      ],
      answer: "AWS CloudTrail (API audit logs)",
      explainMy: "CloudTrail သည် AWS account အတွင်း API call တိုင်း (who, what, when, source IP) ကို မှတ်တမ်းတင်ပေးသည်။",
      distractorWhyMy: {
        "Amazon S3 Glacier": "Cold archive object storage ဖြစ်သည်။",
        "AWS Auto Scaling": "Compute capacity scaling service ဖြစ်သည်။",
        "Amazon Route 53": "Managed DNS service ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QA.5",
      type: "mcq",
      conceptIds: ["ch09.routing"],
      sectionRef: "A.6",
      promptMy: "EC2 instance ပေါ်ရှိ web application တွင် SSRF vulnerability ရှိနေပါက attacker က `http://169.254.169.254/latest/meta-data/iam/security-credentials/` မှ IAM Role credentials ခိုးယူခြင်းကို ကာကွယ်ရန် အထိရောက်ဆုံး AWS hardening setting မှာ အဘယ်နည်း။",
      options: [
        "EC2 Instance Metadata Service တွင် IMDSv2 ကို enforce လုပ်ခြင်း (HttpTokens=required, HttpPutResponseHopLimit=1)",
        "EC2 instance ကို Public IP ပေးခြင်း",
        "S3 Lifecycle rule ထည့်ခြင်း",
        "CloudWatch dashboard ဆောက်ခြင်း"
      ],
      answer: "EC2 Instance Metadata Service တွင် IMDSv2 ကို enforce လုပ်ခြင်း (HttpTokens=required, HttpPutResponseHopLimit=1)",
      explainMy: "IMDSv2 သည် session-oriented PUT request (`X-aws-ec2-metadata-token-ttl-seconds` header) နှင့် token လိုအပ်သဖြင့် simple GET-based SSRF နှင့် misconfigured reverse-proxy forwarding တို့ဖြင့် metadata credentials ခိုးမရတော့ပါ။",
      distractorWhyMy: {
        "EC2 instance ကို Public IP ပေးခြင်း": "Attack surface ကိုသာ ပိုကြီးစေသည်။",
        "S3 Lifecycle rule ထည့်ခြင်း": "Storage cost optimization သာဖြစ်သည်။",
        "CloudWatch dashboard ဆောက်ခြင်း": "Monitoring UI ဖြစ်ပြီး SSRF ကို မတားဆီးနိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QA.6",
      type: "mcq",
      conceptIds: ["ch09.routing"],
      sectionRef: "A.6",
      promptMy: "Private Subnet ထဲရှိ Rocky Linux EC2 instances များသို့ public IP မပေးဘဲ၊ Bastion host မလိုဘဲ၊ SSH Port 22 လုံးဝမဖွင့်ဘဲ IAM-audited shell access ဝင်ရောက်ရန် AWS recommended နည်းလမ်းမှာ အဘယ်နည်း။",
      options: [
        "AWS Systems Manager (SSM Session Manager) နှင့် IAM Role + VPC Interface Endpoints သုံးခြင်း",
        "Security Group တွင် Port 22 ကို 0.0.0.0/0 ဖွင့်ပေးခြင်း",
        "Private key (.pem) ကို S3 public bucket ထဲ တင်ထားခြင်း",
        "NACL rules အားလုံး ဖျက်ပစ်ခြင်း"
      ],
      answer: "AWS Systems Manager (SSM Session Manager) နှင့် IAM Role + VPC Interface Endpoints သုံးခြင်း",
      explainMy: "SSM Session Manager သည် inbound port 22 လုံးဝမလိုဘဲ TLS outbound connection မှတစ်ဆင့် IAM-controlled, CloudTrail/CloudWatch-logged shell access ပေးသည်။",
      distractorWhyMy: {
        "Security Group တွင် Port 22 ကို 0.0.0.0/0 ဖွင့်ပေးခြင်း": "CIS AWS Benchmark violation ဖြစ်ပြီး brute-force bots များ၏ ပစ်မှတ်ဖြစ်သည်။",
        "Private key (.pem) ကို S3 public bucket ထဲ တင်ထားခြင်း": "Critical credential exposure ဖြစ်သည်။",
        "NACL rules အားလုံး ဖျက်ပစ်ခြင်း": "Subnet level တွင် default deny ဖြစ်သွား၍ traffic အားလုံး ပြတ်တောက်မည်။"
      },
      difficulty: "core",
    },
  ],
  mockExam: {
    id: "exam-aws-1",
    code: "AWS-01",
    title: "AWS Cloud Engineer Mock Exam — IAM Least Privilege, VPC Design, S3 Security & FinOps",
    durationMinutes: 60,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Offline JSON/Python Policy & Architecture Verification — Zero AWS Cost)",
    overviewEn:
      "Blind performance-based AWS Cloud Engineer exam runnable 100% locally on your Rocky Linux VM with zero cloud billing. Remediate an over-privileged IAM policy, design a Multi-AZ VPC JSON spec, fix a public S3 bucket policy, and write a FinOps S3 lifecycle rule.",
    tasks: [
      {
        id: "EA-T1",
        title: "Remediate Over-Privileged IAM Policy JSON (Least Privilege)",
        points: 30,
        domain: "AWS IAM Security (A.1)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/aws_exam_1/role_policy.json so it is valid JSON, removes all `\"*\"` wildcards in Action and Resource, and grants ONLY `s3:GetObject` and `s3:PutObject` on `arn:aws:s3:::acme-prod-artifacts/*`.",
        requirementsEn: [
          "Valid JSON syntax",
          "Actions limited to s3:GetObject and s3:PutObject",
          "Resource scoped strictly to arn:aws:s3:::acme-prod-artifacts/*",
        ],
        setupCmd:
          "rm -rf /var/tmp/aws_exam_1 && mkdir -p /var/tmp/aws_exam_1 && printf '{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Action\":\"*\",\"Resource\":\"*\"}]}\\n' > /var/tmp/aws_exam_1/role_policy.json",
        gradeCmd:
          "python3 -c \"import json; d=json.load(open('/var/tmp/aws_exam_1/role_policy.json')); s=d['Statement'][0]; acts=set(s['Action'] if isinstance(s['Action'],list) else [s['Action']]); assert s['Effect']=='Allow' and acts=={'s3:GetObject','s3:PutObject'} and s['Resource']=='arn:aws:s3:::acme-prod-artifacts/*'\" 2>/dev/null && echo 'PASS: EA-T1 (30/30)' || echo 'FAIL: EA-T1'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/aws_exam_1/role_policy.json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\", \"s3:PutObject\"],\n      \"Resource\": \"arn:aws:s3:::acme-prod-artifacts/*\"\n    }\n  ]\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/aws_exam_1",
      },
      {
        id: "EA-T2",
        title: "Enforce TLS-Only S3 Bucket Policy (Explicit Deny on aws:SecureTransport=false)",
        points: 25,
        domain: "AWS Data Security (A.1 / A.4)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create /var/tmp/aws_exam_2/s3_tls_policy.json containing an S3 bucket policy statement with `Effect: \"Deny\"` and Condition `Bool -> aws:SecureTransport: \"false\"` to reject unencrypted HTTP requests.",
        requirementsEn: [
          "Valid JSON with Effect == 'Deny'",
          "Condition checks Bool['aws:SecureTransport'] == 'false'",
        ],
        setupCmd: "rm -rf /var/tmp/aws_exam_2 && mkdir -p /var/tmp/aws_exam_2",
        gradeCmd:
          "python3 -c \"import json; d=json.load(open('/var/tmp/aws_exam_2/s3_tls_policy.json')); s=d['Statement'][0]; assert s['Effect']=='Deny' and str(s['Condition']['Bool']['aws:SecureTransport']).lower()=='false'\" 2>/dev/null && echo 'PASS: EA-T2 (25/25)' || echo 'FAIL: EA-T2'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/aws_exam_2/s3_tls_policy.json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"DenyInsecureTransport\",\n      \"Effect\": \"Deny\",\n      \"Principal\": \"*\",\n      \"Action\": \"s3:*\",\n      \"Resource\": [\"arn:aws:s3:::acme-prod\", \"arn:aws:s3:::acme-prod/*\"],\n      \"Condition\": { \"Bool\": { \"aws:SecureTransport\": \"false\" } }\n    }\n  ]\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/aws_exam_2",
      },
      {
        id: "EA-T3",
        title: "Author Multi-AZ VPC Architecture Spec (Non-Overlapping CIDRs + S3 Gateway Endpoint)",
        points: 25,
        domain: "AWS VPC Networking (A.2)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/aws_exam_3/vpc_spec.json so that `public_subnets` has 2 non-overlapping /24 CIDRs inside 10.20.0.0/16, `private_subnets` has 2 non-overlapping /24 CIDRs inside 10.20.0.0/16, and `s3_gateway_endpoint` is set to true.",
        requirementsEn: [
          "2 public + 2 private /24 subnets inside 10.20.0.0/16 with zero overlap",
          "s3_gateway_endpoint == true",
        ],
        setupCmd:
          "rm -rf /var/tmp/aws_exam_3 && mkdir -p /var/tmp/aws_exam_3 && printf '{\"vpc_cidr\":\"10.20.0.0/16\",\"public_subnets\":[\"10.20.1.0/24\"],\"private_subnets\":[\"10.20.1.0/24\"],\"s3_gateway_endpoint\":false}\\n' > /var/tmp/aws_exam_3/vpc_spec.json",
        gradeCmd:
          "python3 -c \"import json,ipaddress; d=json.load(open('/var/tmp/aws_exam_3/vpc_spec.json')); vpc=ipaddress.ip_network(d['vpc_cidr']); all_s=[ipaddress.ip_network(x) for x in d['public_subnets']+d['private_subnets']]; assert len(d['public_subnets'])==2 and len(d['private_subnets'])==2 and d['s3_gateway_endpoint'] is True and all(s.subnet_of(vpc) and s.prefixlen==24 for s in all_s) and len(set(all_s))==4\" 2>/dev/null && echo 'PASS: EA-T3 (25/25)' || echo 'FAIL: EA-T3'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/aws_exam_3/vpc_spec.json\n{\n  \"vpc_cidr\": \"10.20.0.0/16\",\n  \"public_subnets\": [\"10.20.0.0/24\", \"10.20.1.0/24\"],\n  \"private_subnets\": [\"10.20.10.0/24\", \"10.20.11.0/24\"],\n  \"s3_gateway_endpoint\": true\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/aws_exam_3",
      },
      {
        id: "EA-T4",
        title: "Write FinOps S3 Lifecycle Rule (30d IA -> 90d Glacier -> 365d Expire)",
        points: 20,
        domain: "AWS FinOps (A.4)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create /var/tmp/aws_exam_4/lifecycle.json defining an S3 Lifecycle rule (`Status: \"Enabled\"`) that transitions objects to `STANDARD_IA` at 30 days, `GLACIER` at 90 days, and expires them at 365 days.",
        requirementsEn: [
          "Valid JSON with Rules[0].Status == 'Enabled'",
          "Transitions include STANDARD_IA (30) and GLACIER (90), Expiration.Days == 365",
        ],
        setupCmd: "rm -rf /var/tmp/aws_exam_4 && mkdir -p /var/tmp/aws_exam_4",
        gradeCmd:
          "python3 -c \"import json; d=json.load(open('/var/tmp/aws_exam_4/lifecycle.json')); r=d['Rules'][0]; tr={(t['StorageClass'],t['Days']) for t in r['Transitions']}; assert r['Status']=='Enabled' and ('STANDARD_IA',30) in tr and ('GLACIER',90) in tr and r['Expiration']['Days']==365\" 2>/dev/null && echo 'PASS: EA-T4 (20/20)' || echo 'FAIL: EA-T4'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/aws_exam_4/lifecycle.json\n{\n  \"Rules\": [\n    {\n      \"ID\": \"ArchiveLogs\",\n      \"Status\": \"Enabled\",\n      \"Filter\": { \"Prefix\": \"logs/\" },\n      \"Transitions\": [\n        { \"Days\": 30, \"StorageClass\": \"STANDARD_IA\" },\n        { \"Days\": 90, \"StorageClass\": \"GLACIER\" }\n      ],\n      \"Expiration\": { \"Days\": 365 }\n    }\n  ]\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/aws_exam_4",
      },
    ],
  },
};
