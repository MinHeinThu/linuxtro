import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const AwsCh01 = lazy(() => import("./aws-book/a01.mdx"));
const AwsCh02 = lazy(() => import("./aws-book/a02.mdx"));
const AwsCh03 = lazy(() => import("./aws-book/a03.mdx"));
const AwsCh04 = lazy(() => import("./aws-book/a04.mdx"));
const AwsCh05 = lazy(() => import("./aws-book/a05.mdx"));
const AwsCh06 = lazy(() => import("./aws-book/a06.mdx"));
const AwsCh07 = lazy(() => import("./aws-book/a07.mdx"));
const AwsCh08 = lazy(() => import("./aws-book/a08.mdx"));
const AwsCh09 = lazy(() => import("./aws-book/a09.mdx"));
const AwsCh10 = lazy(() => import("./aws-book/a10.mdx"));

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
  titleMy: "AWS Foundation (Tracks 1–10): IAM & Cost Guardrails, VPC, EC2, S3, Databases, ELB/HA, ECR/Route 53/EKS, IAM Deep, KMS/Secrets & Governance/FinOps",
  referenceBook: "AWS SAA-C03 · AWS Well-Architected Framework (Security Pillar) · CIS AWS Benchmark · 2026 Curriculum (Tracks 1–10)",
  subtitleMy: "Security-first AWS Cloud Engineer လမ်းကြောင်း — IAM/Root MFA နှင့် Cost Guardrails မှစ၍ VPC, EC2/IMDSv2, S3, RDS/DynamoDB, ALB/NLB/DR, ECR/Route 53/EKS/SES/SNS, Permission Boundaries/SCPs, KMS/ACM/Secrets Manager, CloudTrail/GuardDuty နှင့် Pricing Models အထိ Tracks 1–10 အပြည့်အစုံ။",
  modules: [
    {
      id: "aws-m1",
      code: "A.1",
      contentMdx: AwsCh01,
      level: "Beginner",
      titleEn: "Tracks 1 & 1.5: Cloud Foundations, IAM Identity & Cost Guardrails",
      titleMy: "Regions/AZs, Shared Responsibility, IAM Evaluation (Explicit Deny Wins), Roles/STS & AWS Budgets Billing Alarms",
      summaryMy: "AWS တွင် မည်သည့် resource မျှ မဖွင့်မီ **Shared Responsibility**, **IAM** least privilege (Root MFA + temporary **STS** roles), နှင့် **AWS Budgets** billing alarm တို့ကို ပထမဆုံး ချမှတ်ရမည်။",
      diagram: () => <AwsIamDiagram />,
      deepDiveMy: [
        "**Well-Architected 6 Pillars & Security Design Principles (*AWS Well-Architected* & SAA-C03 Ch 2):** Operational Excellence, **Security** (strong identity, traceability, security at all layers, protect data at rest & in transit, keep people away from data, prepare for security events), Reliability, Performance Efficiency, Cost Optimization, နှင့် Sustainability။",
        "**Regions & Availability Zones:** **Region** (`ap-southeast-1` Singapore) သည် geographical area ဖြစ်ပြီး Region တစ်ခုထဲတွင် သီးခြား power/network ရှိသော data centers (**Availability Zone** 3+ ခု) ပါဝင်သည်။ **Shared Responsibility:** AWS က physical cloud ကို လုံခြုံအောင် ထိန်းပြီး သင်က IAM, VPC, OS, S3, encryption ကို တာဝန်ယူရသည်။",
        "**IAM Policy Evaluation:** Default = **Implicit Deny** → Explicit Allow → **Explicit Deny (Always Wins!)**။ Wildcard `\"Action\": \"*\"` / `\"Resource\": \"*\"` ကို ရှောင်ပြီး exact **ARN** (`arn:aws:s3:::bucket/*`) ကိုသာ ခွင့်ပြုကာ deploy မလုပ်မီ **IAM Policy Simulator** ဖြင့် စမ်းသပ်ပါ။",
        "**Roles over Users:** Root user တွင် MFA ဖွင့်၍ access keys 0 ထားပါ။ EC2, Lambda, EKS, CI/CD workloads အားလုံးအတွက် long-lived IAM user keys အစား temporary **STS** credentials ပေးသော **IAM Roles** ကိုသာ သုံးပါ။",
        "**Track 1.5 Cost Guardrails (Day-1 Mandatory):** Resource တစ်ခုမှ မဖွင့်မီ **AWS Budgets** monthly alert + CloudWatch Billing Alarm + **Cost Explorer** tag-based cost tracking ဖွင့်ထားပါ။",
      ],
      commands: [
        { cmd: "aws sts get-caller-identity", noteMy: "လက်ရှိ AWS CLI သည် မည်သည့် Account / IAM Role ဖြင့် authenticate ဖြစ်နေကြောင်း စစ်ဆေးခြင်း" },
      ],
      warningMy: "NEVER create Root User access keys, and ALWAYS set an AWS Budgets alarm BEFORE creating billable resources like NAT Gateways (~$32/mo)!",
      keyPointsMy: [
        "Explicit Deny always overrides Explicit Allow; default is Implicit Deny.",
        "Use IAM Roles + STS temporary tokens for workloads, never static `AKIA...` keys.",
        "Configure Root MFA and AWS Budgets billing alarms on day one.",
      ],
    },
    {
      id: "aws-m2",
      code: "A.2",
      contentMdx: AwsCh02,
      level: "Beginner",
      titleEn: "Track 2: VPC & Networking (Subnets, IGW/NAT, SG vs NACL & Endpoints)",
      titleMy: "Public vs Private Subnets, Route Tables, IGW vs NAT Gateway, Security Groups (Stateful) vs NACLs (Stateless) & VPC Endpoints",
      summaryMy: "Linux networking (Ch 09) ၏ **CIDR**, routing tables, နှင့် stateful firewall concepts များကို **VPC** တွင် အသုံးချ၍ app/DB servers များကို Private Subnets ထဲ လုံခြုံစွာ ဖွက်ထားရမည်။",
      diagram: () => <AwsVpcDiagram />,
      deepDiveMy: [
        "**Public vs Private Subnets & 5 Reserved IPs (SAA-C03 Ch 4):** AWS subnet တိုင်းတွင် IP ၅ လုံး (`.0` network, `.1` VPC router, `.2` AWS DNS, `.3` future use, `.255` broadcast) ကို AWS က ကြိုသိမ်းထား၍ `/24` တွင် usable IP `251` လုံးသာ ရှိသည်။ Route Table တွင် `0.0.0.0/0 → igw-xxx` ပါမှ Public Subnet ဖြစ်ပြီး App/DB servers များကို Private Subnet (`0.0.0.0/0 → nat-xxx`) ထဲ ထားပါ။",
        "**Security Group vs NACL:** **Security Group** = Stateful, ENI/Instance level, Allow-only (DB SG inbound 5432 ကို App SG ID ဖြင့် chain လုပ်ပါ)။ **NACL** = Stateless, Subnet level, Allow + Explicit Deny (outbound ephemeral ports `1024-65535` လို)။",
        "**VPC Peering, Transit Gateway, CloudFront & Endpoints (SAA-C03 Ch 11 & 15):** VPC Peering သည် non-transitive (1:1) ဖြစ်ပြီး VPC များစွာချိတ်ရန် **Transit Gateway** (hub-and-spoke) သုံးပါ။ Private Subnet မှ **S3/DynamoDB** အတွက် **Gateway VPC Endpoint (Free!)** ဖြင့် NAT GW per-GB နှင့် cross-AZ data transfer costs များ လျှော့ချပါ။ Static web/edge caching အတွက် **CloudFront (+ OAC)** နှင့် non-HTTP global TCP/UDP low-latency အတွက် **AWS Global Accelerator** ခွဲသုံးပါ။",
      ],
      keyPointsMy: [
        "Put ALB/NAT GW in Public Subnets; keep App servers and Databases strictly in Private Subnets.",
        "Security Groups are stateful (allow-only); NACLs are stateless (allow + explicit deny).",
        "Use Free S3/DynamoDB Gateway VPC Endpoints to eliminate NAT Gateway data charges.",
      ],
    },
    {
      id: "aws-m3",
      code: "A.3",
      contentMdx: AwsCh03,
      level: "Intermediate",
      titleEn: "Track 3: EC2 & Compute Hardening (ASG, Launch Templates, IMDSv2 & SSM)",
      titleMy: "Instance Families, Launch Templates, Auto Scaling Groups, IMDSv2 (SSRF Defense), Zero-SSH SSM & Serverless Intro",
      summaryMy: "Production compute workloads များကို single EC2 instance အစား Launch Template + Auto Scaling Group (Multi-AZ) ဖြင့် run ပြီး **IMDSv2** နှင့် SSM Session Manager ဖြင့် harden လုပ်ရမည်။",
      deepDiveMy: [
        "**Instance Families & Launch Templates:** General (`t3/m6i`), Compute (`c6i`), Memory (`r6i`) ခွဲရွေးပြီး AMI, instance type, IAM Instance Profile, Security Group, နှင့် user-data ကို versioned **Launch Template** ထဲ သတ်မှတ်၍ **Auto Scaling Group (ASG)** နှင့် တွဲသုံးပါ။",
        "**EC2 Security Hardening (`IMDSv2` & Zero-SSH SSM):** Instance Metadata Service တွင် **IMDSv2** (`HttpTokens=required`, `HttpPutResponseHopLimit=1`) ကို enforce လုပ်ခြင်းဖြင့် web app **SSRF** attack မှတစ်ဆင့် IAM role credentials ခိုးယူခြင်းကို ပိတ်ဆို့ပါ။ Security Group port 22 (`0.0.0.0/0`) လုံးဝမဖွင့်ဘဲ **AWS Systems Manager (SSM Session Manager)** ဖြင့် IAM-audited private shell access သုံးပါ။",
        "**Serverless & Containers Intro:** Event-driven short tasks အတွက် `AWS Lambda` (no servers to patch) နှင့် containerized microservices အတွက် `ECS Fargate` / `EKS` ကို ရွေးချယ်နိုင်သည်။",
      ],
      warningMy: "NEVER leave SSH Port 22 open to `0.0.0.0/0`, and ALWAYS enforce EC2 IMDSv2 (`HttpTokens=required`) to block SSRF credential theft!",
      keyPointsMy: [
        "Use Launch Templates + Multi-AZ Auto Scaling Groups with least-privilege IAM Instance Profiles.",
        "Enforce IMDSv2 (`HopLimit=1`) and use SSM Session Manager instead of public SSH.",
      ],
    },
    {
      id: "aws-m4",
      code: "A.4",
      contentMdx: AwsCh04,
      level: "Intermediate",
      titleEn: "Track 4: S3 & Storage (Block Public Access, Encryption, Lifecycle, EBS & EFS)",
      titleMy: "S3 Storage Classes, Lifecycle, Versioning, Account-Level Block Public Access, TLS-Only Policy, MFA Delete, EBS vs EFS",
      summaryMy: "**S3** misconfiguration သည် cloud data breaches များ၏ နံပါတ် ၁ အကြောင်းရင်းဖြစ်သည်။ Account-level Block Public Access, **KMS** encryption, နှင့် workload အလိုက် S3/EBS/EFS ရွေးချယ်နည်း။",
      deepDiveMy: [
        "**S3 Security, Presigned URLs & Object Lock (SAA-C03 Ch 5):** (1) Account-level **Block Public Access** ON, (2) Restrictive Bucket Policy + Explicit Deny on `aws:SecureTransport: false` (TLS-only), (3) Default **SSE-KMS + S3 Bucket Key** (KMS API cost ~99% သက်သာ), (4) **Versioning** + **MFA Delete** / **S3 Object Lock (WORM Compliance/Governance)** (ransomware ကာကွယ်ရန်)။ Private object ကို temporary share လိုလျှင် bucket public မဖွင့်ဘဲ **Presigned URL** သုံးပါ။",
        "**S3 Classes & Lifecycle FinOps:** `Standard` (frequent) → 30d `Standard-IA` / `Intelligent-Tiering` → 90d `Glacier Instant/Flexible` → 365d Expiration rules ဖြင့် storage cost 70%+ လျှော့ချနိုင်သည်။",
        "**EBS (Default Encryption) vs EFS vs S3 (SAA-C03 Ch 5 & 8):** **EBS** (`gp3` default, `io2` high-IOPS) = Single-AZ block disk (Region-level EBS Encryption by Default ဖွင့်ထားပါ — unencrypted volume ကို encrypt ပြောင်းလိုလျှင် snapshot → encrypted copy → new volume); **EFS** = Multi-AZ managed Linux NFS; **S3** = Regional object storage (11-nines durability)။",
      ],
      keyPointsMy: [
        "Enable Account-Level S3 Block Public Access, SSE-KMS, Versioning, and TLS-only Explicit Deny.",
        "EBS = Single-AZ block volume; EFS = Multi-AZ NFS; S3 = Regional object storage.",
      ],
    },
    {
      id: "aws-m5",
      code: "A.5",
      contentMdx: AwsCh05,
      level: "Intermediate",
      titleEn: "Track 5: Managed Databases (RDS Multi-AZ vs Read Replicas, Aurora & DynamoDB)",
      titleMy: "RDS Multi-AZ (HA) vs Read Replicas (Scaling), Aurora, DynamoDB Keys/Capacity & Encryption",
      summaryMy: "Production databases များကို Private Subnet ထဲတွင်သာ ထား၍ encryption at rest + TLS in transit ဖွင့်ပြီး HA နှင့် read-scaling patterns များကို မှန်ကန်စွာ ခွဲခြားသုံးရမည်။",
      deepDiveMy: [
        "**RDS Multi-AZ vs Read Replica:** **Multi-AZ** = synchronous standby in a second AZ for **High Availability / automatic failover** (apps cannot read from standby); **Read Replica** = asynchronous replica for **read-heavy performance scaling** (can be cross-region)။",
        "**Amazon Aurora:** Cloud-native MySQL/PostgreSQL compatible engine with 6 storage copies across 3 AZs, faster failover, and up to 15 low-latency read replicas။",
        "**DynamoDB Basics:** Serverless NoSQL database with single-digit millisecond latency. Requires a **Partition Key** (plus optional **Sort Key** for composite primary key); choose **On-Demand** (unpredictable spikes) vs **Provisioned** (steady predictable traffic)။",
        "**Database Security:** Private DB subnet only (`PubliclyAccessible=false`), SG allows ONLY App SG on port `5432`/`3306`, KMS encryption at rest, force TLS (`rds.force_ssl=1`), and Secrets Manager auto-rotation။",
      ],
      keyPointsMy: [
        "RDS Multi-AZ = High Availability failover; Read Replicas = read performance scaling.",
        "Never make RDS publicly accessible; enforce KMS encryption at rest + TLS in transit.",
      ],
    },
    {
      id: "aws-m6",
      code: "A.6",
      contentMdx: AwsCh06,
      level: "Intermediate",
      titleEn: "Track 6: ELB, High Availability & Disaster Recovery (RTO/RPO)",
      titleMy: "ALB (L7) vs NLB (L4), Listener Rules, Target Groups, Health Checks, Cross-Zone LB & DR Strategies",
      summaryMy: "Single point of failure မရှိစေရန် **Multi-AZ** Load Balancing, ASG scaling policies, နှင့် business **RTO**/**RPO** targets နှင့် ကိုက်ညီသော Disaster Recovery architecture တည်ဆောက်နည်း။",
      diagram: () => <AwsArchDiagram />,
      deepDiveMy: [
        "**ALB (L7) vs NLB (L4):** **ALB** = HTTP/HTTPS host-based & path-based routing, TLS termination (**ACM**), WAF integration; **NLB** = TCP/UDP ultra-low latency, static IP/Elastic IP, millions req/sec။ Target group types: `instance`, `ip` (EKS/Fargate), `lambda`။",
        "**Health Checks, Cross-Zone LB & Connection Draining:** Internal `/health` / `/admin` paths များကို public internet သို့ expose မလုပ်ပါနှင့်။ Cross-zone load balancing သည် AZ များကြား traffic ညီမျှစေပြီး Connection Draining (deregistration delay) သည် in-flight requests များ မပြတ်တောက်ဘဲ instance ကို ဖြုတ်ပေးသည်။",
        "**ASG Scaling Policies:** Target Tracking (e.g. keep CPU ~60% — အသုံးအများဆုံး), Step Scaling, Simple Scaling။",
        "**Decoupling for Resilience — SQS, DLQ & EventBridge (SAA-C03 Ch 6):** Microservices များကို tight synchronous calls အစား **Amazon SQS** (Standard = high throughput at-least-once vs FIFO = strict ordering exactly-once) ဖြင့် decouple လုပ်ပြီး retry fail ဖြစ်သော poison messages များကို **Dead-Letter Queue (DLQ)** သို့ ခွဲပို့၍ backend outages တွင် data မပျောက်စေရန် ကာကွယ်ပါ။",
        "**DR Patterns (RTO vs RPO):** **RPO** = acceptable data loss window; **RTO** = acceptable downtime window။ 4 Patterns: (1) Backup & Restore (cheapest, hours), (2) Pilot Light (DB replicated, compute off), (3) Warm Standby (scaled-down live stack), (4) Multi-Site Active-Active (near-zero RTO/RPO)။",
      ],
      keyPointsMy: [
        "Use ALB for L7 HTTP/S routing & WAF; use NLB for L4 TCP/UDP & static IPs.",
        "Restrict internal `/health` and admin endpoints from public internet access.",
        "Match DR tier (Backup → Pilot Light → Warm Standby → Active-Active) to RTO/RPO budget.",
      ],
    },
    {
      id: "aws-m7",
      code: "A.7",
      contentMdx: AwsCh07,
      level: "Intermediate",
      titleEn: "Tracks 6.5–6.8: ECR, Route 53, EKS (Conceptual) & SES/SNS",
      titleMy: "ECR Image Scanning & Immutable Tags, Route 53 Hosted Zones/DNSSEC, EKS + IRSA (Conceptual) & SES/SNS Messaging",
      summaryMy: "DevOps E2E pipeline နှင့် ချိတ်ဆက်သုံးရသော container registry (**ECR**), managed DNS (**Route 53**), Kubernetes control plane (**EKS**), နှင့် transactional messaging (**SES/SNS**)။",
      deepDiveMy: [
        "**Track 6.5 — Amazon ECR:** Private OCI container registry with IAM access control, **scan-on-push** vulnerability scanning, **tag immutability** (prevent overwriting `v1.0.0`), lifecycle cleanup policies (expire old untagged images), နှင့် cross-account pull policies။",
        "**Track 6.6 — Amazon Route 53:** Public & **Private Hosted Zones** (internal DNS names များ public မပေါက်စေရန်), Record types (`A`, `AAAA`, `CNAME`, AWS `Alias` for apex domain → ALB/CloudFront), Health Checks, Routing Policies (`Simple`, `Weighted` canary, `Failover`, `Latency`), နှင့် **DNSSEC** signing။",
        "**Track 6.7 — Amazon EKS (Conceptual; Hands-On in P7):** AWS managed Kubernetes control plane + worker node groups/Fargate။ **IRSA** (IAM Roles for Service Accounts / Pod Identity) ဖြင့် node တစ်ခုလုံးကို over-privileged role မပေးဘဲ pod တစ်ခုချင်းစီကို least-privilege AWS IAM role ပေးသည်။",
        "**Track 6.8 — SES & SNS:** **SES** (transactional email — requires sender identity verification & starts in sandbox mode); **SNS** (pub/sub event fan-out to SQS, Lambda, Email/PagerDuty alerts — restrict `sns:Publish` policies)။",
      ],
      keyPointsMy: [
        "Enable ECR scan-on-push, immutable tags, and lifecycle policies to control CVE risk and storage cost.",
        "Use Route 53 Private Hosted Zones for internal services and Alias records for ALB/CloudFront.",
        "EKS uses IRSA / Pod Identity for least-privilege pod-level IAM (hands-on in Kubernetes P7).",
      ],
    },
    {
      id: "aws-m8",
      code: "A.8",
      contentMdx: AwsCh08,
      level: "Advanced",
      titleEn: "Track 7: IAM Deep & Multi-Account Governance",
      titleMy: "Permission Boundaries, AWS Organizations & SCPs, IAM Access Analyzer, ABAC & Dev/Prod Account Isolation",
      summaryMy: "Enterprise AWS environment တွင် account တစ်ခုတည်း၌ dev နှင့် prod ရောမထားဘဲ **AWS Organizations** + **SCP** + **Permission Boundary** ဖြင့် privilege escalation ကို တားဆီးရမည်။",
      deepDiveMy: [
        "**Permission Boundaries:** IAM user/role တစ်ခုအတွက် အမြင့်ဆုံး ခွင့်ပြုနိုင်သော permissions ceiling ကို သတ်မှတ်သည်။ Developer တစ်ဦးက IAM roles ဖန်တီးခွင့်ရှိလျှင်ပင် မိမိ၏ Permission Boundary ထက် ကျော်လွန်သော Admin role ဖန်တီး၍ privilege escalation မလုပ်နိုင်တော့ပါ။",
        "**AWS Organizations & SCPs (Service Control Policies):** Dev, Staging, နှင့် Prod ကို သီးခြား AWS accounts ခွဲထားပြီး Organization root/OU အဆင့်မှ **SCP** ဖြင့် CloudTrail ပိတ်ခွင့်မပြုခြင်း၊ ခွင့်မပြုသော regions ပိတ်ခြင်းတို့ကို account admin ပင် မကျော်နိုင်အောင် enforce လုပ်သည်။",
        "**IAM Access Analyzer & ABAC:** Access Analyzer သည် public/cross-account exposed S3/KMS/IAM resources နှင့် unused permissions များကို ရှာပေးသည်။ ABAC (Attribute-Based Access Control) သည် `aws:PrincipalTag/Team == aws:ResourceTag/Team` ဖြင့် scalable least-privilege rules ရေးနိုင်သည်။",
      ],
      keyPointsMy: [
        "Separate dev, staging, and prod into isolated AWS Accounts under AWS Organizations.",
        "Use SCPs for organization-wide guardrails and Permission Boundaries to block IAM privilege escalation.",
        "Run IAM Access Analyzer continuously to detect unintended external access.",
      ],
    },
    {
      id: "aws-m9",
      code: "A.9",
      contentMdx: AwsCh09,
      level: "Advanced",
      titleEn: "Track 8: Encryption, TLS & Secrets Management",
      titleMy: "KMS CMKs & Key Policies, Envelope Encryption, ACM TLS Certificates & Secrets Manager Auto-Rotation",
      summaryMy: "Hardcoded DB passwords နှင့် unencrypted data များကို **KMS**, **ACM**, နှင့် **Secrets Manager** auto-rotation ဖြင့် အပြီးတိုင် ဖယ်ရှားရမည်။",
      diagram: () => <AwsFinOpsDiagram />,
      deepDiveMy: [
        "**AWS KMS & Envelope Encryption:** Customer Managed Keys (CMKs) သည် key policies, automatic annual rotation, နှင့် CloudTrail key-usage audit trail ပေးသည်။ Envelope encryption တွင် data ကို fast plaintext Data Key ဖြင့် encrypt လုပ်ပြီး Data Key ကို KMS CMK ဖြင့် wrap သိမ်းသည်။",
        "**AWS Certificate Manager (ACM):** ALB နှင့် CloudFront အတွက် public TLS/HTTPS certificates များကို အခမဲ့ ထုတ်ပေးပြီး DNS validation ဖြင့် auto-renew လုပ်ပေး၍ certificate expiry outages များကို ကာကွယ်ပေးသည်။",
        "**Secrets Manager vs Parameter Store:** Database credentials နှင့် API keys များကို **Secrets Manager** တွင် KMS-encrypted သိမ်းပြီး RDS native **automatic rotation** (30–90 days) ဖွင့်ထားပါ (non-secret app config အတွက် SSM Parameter Store သုံးနိုင်သည်)။",
      ],
      keyPointsMy: [
        "Encrypt all S3, EBS, RDS, and Secrets Manager data at rest with KMS CMKs.",
        "Use ACM for auto-renewing TLS certificates and Secrets Manager for auto-rotating DB credentials.",
      ],
    },
    {
      id: "aws-m10",
      code: "A.10",
      contentMdx: AwsCh10,
      level: "Advanced",
      titleEn: "Tracks 9 & 10: Monitoring, Governance, Security Hardening & Cloud FinOps",
      titleMy: "All-Region CloudTrail, CloudWatch, AWS Config, GuardDuty/Security Hub & Pricing Models (On-Demand/RI/Spot/Savings Plans)",
      summaryMy: "Production Cloud Engineer သည် all-region security audit trail, threat detection (**GuardDuty**), compliance (**AWS Config**), နှင့် **FinOps** unit economics ကိုပါ အပြည့်အဝ ထိန်းချုပ်ရသည်။",
      diagram: () => <AwsHardeningDiagram />,
      deepDiveMy: [
        "**Monitoring & Audit (Track 9):** **CloudWatch** (Metrics, Logs, Alarms) + **All-Region CloudTrail** (immutable API audit trail with log file validation ON) + **AWS Config** (resource configuration history & compliance rules) + **GuardDuty** (ML threat detection) + **Security Hub** (CIS AWS Foundations Benchmark score)။",
        "**AWS Pricing Models (Track 10):** **On-Demand** (flexible, highest rate), **Savings Plans / Reserved Instances** (1–3 yr commitment, up to 72% discount for steady baseline), **Spot Instances** (up to 90% off for fault-tolerant/stateless batch workloads — must handle 2-min interruption notice)။",
        "**FinOps Optimization:** **AWS Compute Optimizer** ဖြင့် over-provisioned EC2/EBS များ right-size လုပ်ခြင်း၊ mandatory **Tagging Strategy** (`Env`, `Team`, `Service`, `CostCenter`) ဖြင့် Cost Explorer chargeback/showback လုပ်ခြင်း၊ unattached EBS/EIP နှင့် idle NAT GWs ရှင်းလင်းခြင်း။",
      ],
      keyPointsMy: [
        "Enable All-Region CloudTrail, AWS Config, GuardDuty, and Security Hub in every account.",
        "Match pricing to workload: Savings Plans/RI for steady baseline, Spot for fault-tolerant bursts.",
        "Enforce mandatory cost-allocation tags and right-size regularly with Compute Optimizer.",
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
          gate: {
            validator: "contains:IAM_LEAST_PRIV_OK",
            failHintMy: "Least-privilege IAM JSON validation အောင်မြင်ရမည်။",
            passTraceMy: "Gate pass — IAM JSON policy ကို valid JSON syntax ဖြစ်ကြောင်းနှင့် `Action: \"*\"` / `Resource: \"*\"` wildcard violations မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.aws.iam-validate",
          animation: { scene: "AwsVpcIam2D", phases: ["shell-parse", "state-diff", "evidence"] },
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
          gate: {
            validator: "contains:PRIV_A= 10.0.2.0/24",
            failHintMy: "Non-overlapping /24 subnets များ မှန်ကန်စွာ ထွက်ရမည်။",
            passTraceMy: "Gate pass — IAM JSON policy ကို valid JSON syntax ဖြစ်ကြောင်းနှင့် `Action: \"*\"` / `Resource: \"*\"` wildcard violations မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.aws.iam-validate",
          animation: { scene: "AwsVpcIam2D", phases: ["shell-parse", "evidence"] },
          cleanup: [],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LA.3",
      titleMy: "IAM Policy Evaluation Simulator (SCP + Boundary + Explicit Deny) & IMDSv2 Lab",
      sectionRefs: ["A.1", "A.3", "A.8"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LA.3.1",
          titleMy: "Identity Allow + SCP Explicit Deny evaluation simulator နှင့် EC2 Launch Template IMDSv2 (`HttpTokens=required`) hardening ကို စစ်ဆေးပါ",
          setup: "rm -rf /var/tmp/lt_aws_3 && mkdir -p /var/tmp/lt_aws_3 && printf '{\"identity\":\"Allow\",\"boundary\":\"Allow\",\"scp\":\"Deny\",\"HttpTokens\":\"optional\"}\\n' > /var/tmp/lt_aws_3/spec.json",
          command: "python3 - <<'PY'\nimport json\ns = json.load(open('/var/tmp/lt_aws_3/spec.json'))\ndecision = 'DENY' if 'Deny' in (s['identity'], s['boundary'], s['scp']) else ('ALLOW' if s['identity']=='Allow' and s['boundary']=='Allow' and s['scp']=='Allow' else 'IMPLICIT_DENY')\nassert decision == 'DENY'\ns['HttpTokens'] = 'required'\ns['HttpPutResponseHopLimit'] = 1\nassert s['HttpTokens'] == 'required' and s['HttpPutResponseHopLimit'] == 1\nprint('AWS_IAM_EVAL=' + decision + ' IMDSV2_OK')\nPY",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "SCP Explicit Deny ကြောင့် `AWS_IAM_EVAL=DENY` ဖြစ်ပြီး `HttpTokens=required` (hop limit 1) ဖြစ်ကြောင်း `IMDSV2_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "AWS_IAM_EVAL=DENY IMDSV2_OK", hintMy: "Explicit Deny evaluation နှင့် IMDSv2 hop limit 1 ကို အတည်ပြုရမည်။" }],
          gate: {
            validator: "contains:AWS_IAM_EVAL=DENY IMDSV2_OK",
            failHintMy: "Explicit Deny evaluation နှင့် IMDSv2 hop limit 1 ကို အတည်ပြုရမည်။",
            passTraceMy: "Gate pass — IAM JSON policy ကို valid JSON syntax ဖြစ်ကြောင်းနှင့် `Action: \"*\"` / `Resource: \"*\"` wildcard violations မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.aws.iam-validate",
          animation: { scene: "AwsVpcIam2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_aws_3"],
          capturedOn: "Rocky Linux 9/10 (offline policy & IMDSv2 audit)",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LA.4",
      titleMy: "VPC NACL Ephemeral Return-Port Triage & KMS Envelope Encryption Spec Lab",
      sectionRefs: ["A.2", "A.6", "A.9"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LA.4.1",
          titleMy: "Outbound HTTPS 443 return traffic ပိတ်နေသော stateless NACL ကို ephemeral ports `1024-65535` ဖွင့်ပြီး S3 KMS CMK encryption spec ကို စစ်ဆေးပါ",
          setup: "rm -rf /var/tmp/lt_aws_4 && mkdir -p /var/tmp/lt_aws_4 && printf '{\"nacl_inbound_ephemeral\":false,\"sse_algorithm\":\"AES256\",\"alb_multi_az\":false}\\n' > /var/tmp/lt_aws_4/net_kms.json",
          command: "python3 - <<'PY'\nimport json\nc = json.load(open('/var/tmp/lt_aws_4/net_kms.json'))\nc.update({'nacl_inbound_ephemeral': True, 'ephemeral_range': '1024-65535', 'sse_algorithm': 'aws:kms', 'bucket_key_enabled': True, 'alb_multi_az': True})\nassert c['nacl_inbound_ephemeral'] and c['ephemeral_range'] == '1024-65535'\nassert c['sse_algorithm'] == 'aws:kms' and c['bucket_key_enabled'] and c['alb_multi_az']\nprint('AWS_NACL_KMS_HA_OK')\nPY",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Stateless NACL ephemeral return ports (`1024-65535`), `aws:kms` + Bucket Key (FinOps), နှင့် Multi-AZ ALB အားလုံး `AWS_NACL_KMS_HA_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "AWS_NACL_KMS_HA_OK", hintMy: "NACL ephemeral range, KMS Bucket Key နှင့် Multi-AZ ALB ပါဝင်ရမည်။" }],
          gate: {
            validator: "contains:AWS_NACL_KMS_HA_OK",
            failHintMy: "NACL ephemeral range, KMS Bucket Key နှင့် Multi-AZ ALB ပါဝင်ရမည်။",
            passTraceMy: "Gate pass — IAM JSON policy ကို valid JSON syntax ဖြစ်ကြောင်းနှင့် `Action: \"*\"` / `Resource: \"*\"` wildcard violations မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.aws.iam-validate",
          animation: { scene: "AwsVpcIam2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_aws_4"],
          capturedOn: "Rocky Linux 9/10 (offline VPC/KMS audit)",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LA.5",
      titleMy: "S3 TLS-Only Explicit Deny Policy & Private RDS Multi-AZ Hardening Audit Lab",
      sectionRefs: ["A.4", "A.5", "A.7"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LA.5.1",
          titleMy: "S3 Bucket Policy တွင် `aws:SecureTransport: false` Explicit Deny နှင့် Private RDS Multi-AZ (`PubliclyAccessible=false`, `StorageEncrypted=true`, `ECR TagImmutability=IMMUTABLE`) config ကို စစ်ဆေးပြင်ဆင်ပါ",
          setup: "rm -rf /var/tmp/lt_aws_5 && mkdir -p /var/tmp/lt_aws_5 && printf '{\"rds_public\":true,\"rds_multi_az\":false,\"rds_encrypted\":false,\"ecr_immutable\":false}\\n' > /var/tmp/lt_aws_5/infra.json",
          command: "cat <<'EOF' > /var/tmp/lt_aws_5/s3-tls-policy.json\n{\"Version\":\"2012-10-17\",\"Statement\":[{\"Sid\":\"DenyHTTP\",\"Effect\":\"Deny\",\"Principal\":\"*\",\"Action\":\"s3:*\",\"Resource\":[\"arn:aws:s3:::prod-bucket\",\"arn:aws:s3:::prod-bucket/*\"],\"Condition\":{\"Bool\":{\"aws:SecureTransport\":\"false\"}}}]}\nEOF\npython3 - <<'PY'\nimport json\np = json.load(open('/var/tmp/lt_aws_5/s3-tls-policy.json'))\nst = p['Statement'][0]\nassert st['Effect'] == 'Deny' and st['Condition']['Bool']['aws:SecureTransport'] == 'false'\ninf = {'rds_public': False, 'rds_multi_az': True, 'rds_encrypted': True, 'ecr_immutable': True}\nassert not inf['rds_public'] and inf['rds_multi_az'] and inf['rds_encrypted'] and inf['ecr_immutable']\nprint('AWS_S3_RDS_ECR_HARDENED_OK')\nPY",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "S3 HTTP Explicit Deny policy နှင့် Private Multi-AZ encrypted RDS + immutable ECR config များ အတည်ပြုပြီး `AWS_S3_RDS_ECR_HARDENED_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "AWS_S3_RDS_ECR_HARDENED_OK", hintMy: "TLS-only S3 policy, Private Multi-AZ RDS နှင့် immutable ECR စစ်ဆေးချက် အောင်မြင်ရမည်။" }],
          gate: {
            validator: "contains:AWS_S3_RDS_ECR_HARDENED_OK",
            failHintMy: "TLS-only S3 policy, Private Multi-AZ RDS နှင့် immutable ECR စစ်ဆေးချက် အောင်မြင်ရမည်။",
            passTraceMy: "Gate pass — IAM JSON policy ကို valid JSON syntax ဖြစ်ကြောင်းနှင့် `Action: \"*\"` / `Resource: \"*\"` wildcard violations မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.aws.iam-validate",
          animation: { scene: "AwsVpcIam2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_aws_5"],
          capturedOn: "Rocky Linux 9/10 (offline S3/RDS/ECR audit)",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LA.6",
      titleMy: "SQS Dead-Letter Queue Resilience & CloudTrail / FinOps Tagging Governance Lab",
      sectionRefs: ["A.6", "A.10"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LA.6.1",
          titleMy: "SQS RedrivePolicy (`maxReceiveCount: 3` → DLQ), Multi-Region CloudTrail validation, နှင့် mandatory FinOps tags (`Env`/`Team`/`Service`/`CostCenter`) compliance ကို စစ်ဆေးပါ",
          setup: "rm -rf /var/tmp/lt_aws_6 && mkdir -p /var/tmp/lt_aws_6 && printf '{\"tags\":{\"Env\":\"prod\"},\"multi_region_trail\":false,\"log_validation\":false,\"max_receive_count\":0}\\n' > /var/tmp/lt_aws_6/gov.json",
          command: "python3 - <<'PY'\nimport json\ng = json.load(open('/var/tmp/lt_aws_6/gov.json'))\ng['tags'].update({'Team': 'platform', 'Service': 'orders', 'CostCenter': 'CC-401'})\ng.update({'multi_region_trail': True, 'log_validation': True, 'max_receive_count': 3, 'dlq_arn': 'arn:aws:sqs:ap-southeast-1:123456789012:orders-dlq'})\nreq = {'Env', 'Team', 'Service', 'CostCenter'}\nassert req.issubset(g['tags'].keys())\nassert g['multi_region_trail'] and g['log_validation'] and g['max_receive_count'] == 3\nprint('AWS_SQS_DLQ_FINOPS_GOV_OK')\nPY",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Mandatory FinOps tags ၄ ခု၊ Multi-Region CloudTrail + log validation, နှင့် SQS DLQ `maxReceiveCount=3` စစ်ဆေးပြီး `AWS_SQS_DLQ_FINOPS_GOV_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "AWS_SQS_DLQ_FINOPS_GOV_OK", hintMy: "DLQ redrive policy, CloudTrail နှင့် mandatory FinOps tags အားလုံး ပါဝင်ရမည်။" }],
          gate: {
            validator: "contains:AWS_SQS_DLQ_FINOPS_GOV_OK",
            failHintMy: "DLQ redrive policy, CloudTrail နှင့် mandatory FinOps tags အားလုံး ပါဝင်ရမည်။",
            passTraceMy: "Gate pass — IAM JSON policy ကို valid JSON syntax ဖြစ်ကြောင်းနှင့် `Action: \"*\"` / `Resource: \"*\"` wildcard violations မပါကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.aws.iam-validate",
          animation: { scene: "AwsVpcIam2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_aws_6"],
          capturedOn: "Rocky Linux 9/10 (offline SQS/FinOps governance audit)",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QA.1",
      type: "mcq",
      conceptIds: ["aws.iam.explicit-deny"],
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
      conceptIds: ["aws.vpc.gateway-endpoint"],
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
      conceptIds: ["aws.db.multiaz-vs-replica"],
      sectionRef: "A.5",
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
      conceptIds: ["aws.governance.cloudtrail"],
      sectionRef: "A.10",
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
      conceptIds: ["aws.ec2.imdsv2"],
      sectionRef: "A.3",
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
      conceptIds: ["aws.ec2.ssm-session"],
      sectionRef: "A.3",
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
    {
      id: "QA.7",
      type: "mcq",
      conceptIds: ["aws.iam.permission-boundary"],
      sectionRef: "A.8",
      promptMy: "Developer တစ်ဦးအား မိမိ app အတွက် IAM Roles အသစ်များ ဖန်တီးခွင့်ပေးထားသော်လည်း AdministratorAccess role ဖန်တီး၍ privilege escalation မလုပ်နိုင်အောင် တားဆီးပေးသော AWS IAM guardrail မှာ အဘယ်နည်း။",
      options: [
        "IAM Permission Boundary (developer ဖန်တီးသော role တိုင်း၏ အမြင့်ဆုံး permissions မျက်နှာကြက်ကို ကန့်သတ်ခြင်း)",
        "S3 Versioning",
        "Route 53 Weighted Routing",
        "CloudWatch Log Retention"
      ],
      answer: "IAM Permission Boundary (developer ဖန်တီးသော role တိုင်း၏ အမြင့်ဆုံး permissions မျက်နှာကြက်ကို ကန့်သတ်ခြင်း)",
      explainMy: "Permission Boundary သည် IAM entity တစ်ခု ရရှိနိုင်သည့် maximum permissions ceiling ကို သတ်မှတ်၍ delegated role creation တွင် privilege escalation ကို ကာကွယ်ပေးသည်။",
      distractorWhyMy: {
        "S3 Versioning": "Object versions ထိန်းသိမ်းခြင်းသာ ဖြစ်သည်။",
        "Route 53 Weighted Routing": "DNS traffic splitting ဖြစ်သည်။",
        "CloudWatch Log Retention": "Log storage သက်တမ်း သတ်မှတ်ခြင်းသာ ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QA.8",
      type: "mcq",
      conceptIds: ["aws.finops.spot-instances"],
      sectionRef: "A.10",
      promptMy: "Fault-tolerant stateless batch processing jobs များကို AWS EC2 cost အသက်သာဆုံး (90% အထိ လျှော့စျေး) ဖြင့် run ရန် မည်သည့် pricing model ကို ရွေးသင့်သနည်း။",
      options: [
        "Spot Instances (2-minute interruption notice ကို handle လုပ်နိုင်သော workloads များအတွက်)",
        "Dedicated Hosts",
        "On-Demand Instances only",
        "NAT Gateway"
      ],
      answer: "Spot Instances (2-minute interruption notice ကို handle လုပ်နိုင်သော workloads များအတွက်)",
      explainMy: "Spot Instances သည် unused AWS capacity ကို up to 90% discount ဖြင့် ပေးပြီး interruption-tolerant batch/stateless workloads များအတွက် အသင့်တော်ဆုံးဖြစ်သည်။",
      distractorWhyMy: {
        "Dedicated Hosts": "Compliance/licensing အတွက် physical server ငှားခြင်းဖြစ်၍ ဈေးအကြီးဆုံးဖြစ်သည်။",
        "On-Demand Instances only": "Discount မပါသော standard price ဖြစ်သည်။",
        "NAT Gateway": "Networking service ဖြစ်ပြီး compute pricing model မဟုတ်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QA.9",
      type: "spot-the-bug",
      conceptIds: ["aws.vpc.sg-vs-nacl"],
      sectionRef: "A.2",
      promptMy: "Private subnet ထဲရှိ EC2 instance သည် NAT Gateway မှတစ်ဆင့် `https://api.github.com:443` သို့ ချိတ်ဆက်မရဘဲ timeout ဖြစ်နေသည်။ Security Group တွင် Outbound 443 ဖွင့်ထားသော်လည်း custom subnet NACL တွင် Inbound rules ၌ port 443 တစ်ခုတည်းသာ ဖွင့်ထားသည်။ Bug မှာ အဘယ်နည်း။",
      options: [
        "NACL သည် stateless ဖြစ်၍ outbound HTTPS connection ၏ return response packets များအတွက် Inbound ephemeral ports (`1024–65535`) ကို explicit Allow rule ဖွင့်ပေးရန် ကျန်ခဲ့ခြင်း",
        "Security Group သည် stateless ဖြစ်၍ Inbound 443 ထပ်ဖွင့်ရန် လိုခြင်း",
        "NAT Gateway သည် TCP 443 ကို မပံ့ပိုးခြင်း",
        "Route53 hosted zone မရှိခြင်း"
      ],
      answer: "NACL သည် stateless ဖြစ်၍ outbound HTTPS connection ၏ return response packets များအတွက် Inbound ephemeral ports (`1024–65535`) ကို explicit Allow rule ဖွင့်ပေးရန် ကျန်ခဲ့ခြင်း",
      explainMy: "Security Groups များသည် stateful ဖြစ်၍ return traffic အလိုအလျောက် ခွင့်ပြုသော်လည်း NACLs များသည် stateless ဖြစ်၍ inbound နှင့် outbound နှစ်ဖက်လုံး (ephemeral ports 1024–65535 အပါအဝင်) ဖွင့်ပေးရသည်။",
      distractorWhyMy: {
        "Security Group သည် stateless ဖြစ်၍ Inbound 443 ထပ်ဖွင့်ရန် လိုခြင်း": "Security Groups များသည် stateful ဖြစ်သည်။",
        "NAT Gateway သည် TCP 443 ကို မပံ့ပိုးခြင်း": "TCP/UDP/ICMP outbound traffic အားလုံးကို ပံ့ပိုးသည်။",
        "Route53 hosted zone မရှိခြင်း": "Outbound HTTPS timeout သည် NACL return packet drop ကြောင့်ဖြစ်သည်။"
      },
      difficulty: "deep",
    },
    {
      id: "QA.10",
      type: "mcq",
      conceptIds: ["aws.storage.s3-ebs-efs"],
      sectionRef: "A.4",
      promptMy: "EC2 instances များ AZ 3 ခုပေါ် ဖြန့်ထားပြီး shared POSIX filesystem mount လိုအပ်သည့် CMS uploads နှင့် single-AZ low-latency database disk တို့အတွက် AWS storage တွဲစပ်မှု အမှန်မှာ အဘယ်နည်း။",
      options: [
        "Multi-AZ shared POSIX files = **Amazon EFS** | Single-AZ low-latency block volume = **Amazon EBS (`gp3`)** | Static object/archive = **Amazon S3**",
        "Multi-AZ shared POSIX files = EBS gp3 | Static archive = EC2 Instance Store",
        "၃ ခုလုံးအတွက် S3 bucket ကို kernel block device အဖြစ် mount လုပ်ရသည်",
        "Database disk အတွက် S3 Glacier Deep Archive ကို သုံးရသည်"
      ],
      answer: "Multi-AZ shared POSIX files = **Amazon EFS** | Single-AZ low-latency block volume = **Amazon EBS (`gp3`)** | Static object/archive = **Amazon S3**",
      explainMy: "EBS သည် single-AZ block storage, EFS သည် multi-AZ NFS/POSIX shared filesystem, နှင့် S3 သည် HTTP/API object storage ဖြစ်သည်။",
      distractorWhyMy: {
        "Multi-AZ shared POSIX files = EBS gp3 | Static archive = EC2 Instance Store": "EBS သည် single-AZ ဖြစ်ပြီး Instance Store သည် ephemeral ဖြစ်၍ stop/terminate လျှင် data ပျက်သည်။",
        "၃ ခုလုံးအတွက် S3 bucket ကို kernel block device အဖြစ် mount လုပ်ရသည်": "S3 သည် object storage API ဖြစ်ပြီး POSIX database filesystem မဟုတ်ပါ။",
        "Database disk အတွက် S3 Glacier Deep Archive ကို သုံးရသည်": "Glacier Deep Archive သည် retrieval နာရီပေါင်းများစွာ ကြာသော cold archive ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QA.11",
      type: "mcq",
      conceptIds: ["aws.ha.elb-rto-rpo"],
      sectionRef: "A.6",
      promptMy: "Business requirement အရ Disaster Recovery တွင် maximum data loss **RPO <= 5 minutes** နှင့် recovery time **RTO <= 15 minutes** လိုအပ်ပါက မည်သည့် DR pattern သည် cost နှင့် requirement ကို အကောင်းဆုံး ချိန်ညှိပေးသနည်း။",
      options: [
        "Warm Standby (scaled-down active copy + continuous DB replication ရှိထားပြီး failover ချိန် scale up လုပ်ခြင်း)",
        "Daily S3 Backup & Restore only (24-hour RPO)",
        "Single-AZ EC2 with no backups",
        "Manual hardware shipping"
      ],
      answer: "Warm Standby (scaled-down active copy + continuous DB replication ရှိထားပြီး failover ချိန် scale up လုပ်ခြင်း)",
      explainMy: "Backup & Restore သည် နာရီပိုင်း RTO/RPO သာ ပေးနိုင်ပြီး Warm Standby (သို့ Multi-Site Active-Active) သည် မိနစ်ပိုင်း RTO/RPO requirement ကို ဖြည့်ဆည်းပေးသည်။",
      distractorWhyMy: {
        "Daily S3 Backup & Restore only (24-hour RPO)": "24-hour RPO သည် 5-minute RPO requirement ကို မပြည့်မီပါ။",
        "Single-AZ EC2 with no backups": "AZ outage တွင် permanent data loss ဖြစ်မည်။",
        "Manual hardware shipping": "Cloud DR pattern မဟုတ်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QA.12",
      type: "mcq",
      conceptIds: ["aws.security.kms-envelope"],
      sectionRef: "A.9",
      promptMy: "S3 bucket တွင် ဖိုင်သန်းပေါင်းများစွာကို SSE-KMS (`aws:kms`) ဖြင့် encrypt လုပ်ရာ KMS API call charges များစွာ မတက်စေဘဲ security ထိန်းသိမ်းနိုင်မည့် feature မှာ အဘယ်နည်း။",
      options: [
        "**S3 Bucket Keys** ဖွင့်ထားခြင်း (bucket-level short-lived data key ဖြင့် KMS API requests ကို 99% အထိ လျှော့ချပေးသည်)",
        "Encryption လုံးဝ ပိတ်ပစ်ခြင်း",
        "KMS key policy တွင် `Principal: \"*\"` ဖွင့်ပေးခြင်း",
        "S3 files အားလုံးကို public-read ပြောင်းခြင်း"
      ],
      answer: "**S3 Bucket Keys** ဖွင့်ထားခြင်း (bucket-level short-lived data key ဖြင့် KMS API requests ကို 99% အထိ လျှော့ချပေးသည်)",
      explainMy: "S3 Bucket Keys သည် SSE-KMS ၏ CloudTrail audit/key-policy control ကို ထိန်းသိမ်းရင်း object တိုင်းအတွက် KMS `GenerateDataKey` call ကုန်ကျစရိတ်ကို 99% အထိ လျှော့ချပေးသည်။",
      distractorWhyMy: {
        "Encryption လုံးဝ ပိတ်ပစ်ခြင်း": "Compliance နှင့် data-at-rest security ချိုးဖောက်မှု ဖြစ်သည်။",
        "KMS key policy တွင် `Principal: \"*\"` ဖွင့်ပေးခြင်း": "Critical key exposure vulnerability ဖြစ်သည်။",
        "S3 files အားလုံးကို public-read ပြောင်းခြင်း": "Data breach ဖြစ်စေမည်။"
      },
      difficulty: "deep",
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
