import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";
import type { CourseModule, CourseTrack } from "./types";

// Module reading material (Rule A 3-tier MDX) and machine data (Rule B).
const AwsCh01 = lazy(() => import("./aws-book/m01/content.mdx"));
const AwsCh02 = lazy(() => import("./aws-book/m02/content.mdx"));
const AwsCh03 = lazy(() => import("./aws-book/m03/content.mdx"));
const AwsCh04 = lazy(() => import("./aws-book/m04/content.mdx"));
const AwsCh05 = lazy(() => import("./aws-book/m05/content.mdx"));
const AwsCh06 = lazy(() => import("./aws-book/m06/content.mdx"));
const AwsCh07 = lazy(() => import("./aws-book/m07/content.mdx"));
const AwsCh08 = lazy(() => import("./aws-book/m08/content.mdx"));
const AwsCh09 = lazy(() => import("./aws-book/m09/content.mdx"));
const AwsCh10 = lazy(() => import("./aws-book/m10/content.mdx"));
const AwsCh11 = lazy(() => import("./aws-book/m11/content.mdx"));
const AwsCh12 = lazy(() => import("./aws-book/m12/content.mdx"));
const AwsCh13 = lazy(() => import("./aws-book/m13/content.mdx"));
const AwsCh14 = lazy(() => import("./aws-book/m14/content.mdx"));
const AwsCh15 = lazy(() => import("./aws-book/m15/content.mdx"));
const AwsCh16 = lazy(() => import("./aws-book/m16/content.mdx"));

import m01Meta from "./aws-book/m01/meta.json";
import m02Meta from "./aws-book/m02/meta.json";
import m03Meta from "./aws-book/m03/meta.json";
import m04Meta from "./aws-book/m04/meta.json";
import m05Meta from "./aws-book/m05/meta.json";
import m06Meta from "./aws-book/m06/meta.json";
import m07Meta from "./aws-book/m07/meta.json";
import m08Meta from "./aws-book/m08/meta.json";
import m09Meta from "./aws-book/m09/meta.json";
import m10Meta from "./aws-book/m10/meta.json";
import m11Meta from "./aws-book/m11/meta.json";
import m12Meta from "./aws-book/m12/meta.json";
import m13Meta from "./aws-book/m13/meta.json";
import m14Meta from "./aws-book/m14/meta.json";
import m15Meta from "./aws-book/m15/meta.json";
import m16Meta from "./aws-book/m16/meta.json";

import m01Labs from "./aws-book/m01/labs.json";
import m02Labs from "./aws-book/m02/labs.json";
import m03Labs from "./aws-book/m03/labs.json";
import m04Labs from "./aws-book/m04/labs.json";
import m05Labs from "./aws-book/m05/labs.json";
import m06Labs from "./aws-book/m06/labs.json";
import m07Labs from "./aws-book/m07/labs.json";
import m08Labs from "./aws-book/m08/labs.json";
import m09Labs from "./aws-book/m09/labs.json";
import m10Labs from "./aws-book/m10/labs.json";
import m11Labs from "./aws-book/m11/labs.json";
import m12Labs from "./aws-book/m12/labs.json";
import m13Labs from "./aws-book/m13/labs.json";
import m14Labs from "./aws-book/m14/labs.json";
import m15Labs from "./aws-book/m15/labs.json";
import m16Labs from "./aws-book/m16/labs.json";

import m01Quiz from "./aws-book/m01/quiz.json";
import m02Quiz from "./aws-book/m02/quiz.json";
import m03Quiz from "./aws-book/m03/quiz.json";
import m04Quiz from "./aws-book/m04/quiz.json";
import m05Quiz from "./aws-book/m05/quiz.json";
import m06Quiz from "./aws-book/m06/quiz.json";
import m07Quiz from "./aws-book/m07/quiz.json";
import m08Quiz from "./aws-book/m08/quiz.json";
import m09Quiz from "./aws-book/m09/quiz.json";
import m10Quiz from "./aws-book/m10/quiz.json";
import m11Quiz from "./aws-book/m11/quiz.json";
import m12Quiz from "./aws-book/m12/quiz.json";
import m13Quiz from "./aws-book/m13/quiz.json";
import m14Quiz from "./aws-book/m14/quiz.json";
import m15Quiz from "./aws-book/m15/quiz.json";
import m16Quiz from "./aws-book/m16/quiz.json";

import m01Traces from "./aws-book/m01/traces.json";
import m02Traces from "./aws-book/m02/traces.json";
import m03Traces from "./aws-book/m03/traces.json";
import m04Traces from "./aws-book/m04/traces.json";
import m05Traces from "./aws-book/m05/traces.json";
import m06Traces from "./aws-book/m06/traces.json";
import m07Traces from "./aws-book/m07/traces.json";
import m08Traces from "./aws-book/m08/traces.json";
import m09Traces from "./aws-book/m09/traces.json";
import m10Traces from "./aws-book/m10/traces.json";
import m11Traces from "./aws-book/m11/traces.json";
import m12Traces from "./aws-book/m12/traces.json";
import m13Traces from "./aws-book/m13/traces.json";
import m14Traces from "./aws-book/m14/traces.json";
import m15Traces from "./aws-book/m15/traces.json";
import m16Traces from "./aws-book/m16/traces.json";

import iamSteps from "./aws-book/m01/diagram-steps.json";
import vpcSteps from "./aws-book/m02/diagram-steps.json";
import archSteps from "./aws-book/m06/diagram-steps.json";
import finOpsSteps from "./aws-book/m09/diagram-steps.json";
import hardenSteps from "./aws-book/m10/diagram-steps.json";
import mockExamRaw from "./aws-book/mock-exam.json";

type ModuleMeta = Omit<CourseModule, "contentMdx" | "diagram">;

const IAM_STEPS = iamSteps as DiagramStageStep[];
const VPC_STEPS = vpcSteps as DiagramStageStep[];
const ARCH_STEPS = archSteps as DiagramStageStep[];
const FINOPS_STEPS = finOpsSteps as DiagramStageStep[];
const AWS_HARDEN_STEPS = hardenSteps as DiagramStageStep[];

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

const modules: CourseModule[] = [
  { ...(m01Meta as unknown as ModuleMeta), contentMdx: AwsCh01, diagram: () => <AwsIamDiagram /> },
  { ...(m02Meta as unknown as ModuleMeta), contentMdx: AwsCh02, diagram: () => <AwsVpcDiagram /> },
  { ...(m03Meta as unknown as ModuleMeta), contentMdx: AwsCh03 },
  { ...(m04Meta as unknown as ModuleMeta), contentMdx: AwsCh04 },
  { ...(m05Meta as unknown as ModuleMeta), contentMdx: AwsCh05 },
  { ...(m06Meta as unknown as ModuleMeta), contentMdx: AwsCh06, diagram: () => <AwsArchDiagram /> },
  { ...(m07Meta as unknown as ModuleMeta), contentMdx: AwsCh07 },
  { ...(m08Meta as unknown as ModuleMeta), contentMdx: AwsCh08 },
  { ...(m09Meta as unknown as ModuleMeta), contentMdx: AwsCh09, diagram: () => <AwsFinOpsDiagram /> },
  { ...(m10Meta as unknown as ModuleMeta), contentMdx: AwsCh10, diagram: () => <AwsHardeningDiagram /> },
  { ...(m11Meta as unknown as ModuleMeta), contentMdx: AwsCh11 },
  { ...(m12Meta as unknown as ModuleMeta), contentMdx: AwsCh12 },
  { ...(m13Meta as unknown as ModuleMeta), contentMdx: AwsCh13 },
  { ...(m14Meta as unknown as ModuleMeta), contentMdx: AwsCh14 },
  { ...(m15Meta as unknown as ModuleMeta), contentMdx: AwsCh15 },
  { ...(m16Meta as unknown as ModuleMeta), contentMdx: AwsCh16 },
];

const labs: Lab[] = [
  ...(m01Labs as unknown as Lab[]),
  ...(m02Labs as unknown as Lab[]),
  ...(m03Labs as unknown as Lab[]),
  ...(m04Labs as unknown as Lab[]),
  ...(m05Labs as unknown as Lab[]),
  ...(m06Labs as unknown as Lab[]),
  ...(m07Labs as unknown as Lab[]),
  ...(m08Labs as unknown as Lab[]),
  ...(m09Labs as unknown as Lab[]),
  ...(m10Labs as unknown as Lab[]),
  ...(m11Labs as unknown as Lab[]),
  ...(m12Labs as unknown as Lab[]),
  ...(m13Labs as unknown as Lab[]),
  ...(m14Labs as unknown as Lab[]),
  ...(m15Labs as unknown as Lab[]),
  ...(m16Labs as unknown as Lab[]),
];

const quizzes: Question[] = [
  ...(m01Quiz as unknown as Question[]),
  ...(m02Quiz as unknown as Question[]),
  ...(m03Quiz as unknown as Question[]),
  ...(m04Quiz as unknown as Question[]),
  ...(m05Quiz as unknown as Question[]),
  ...(m06Quiz as unknown as Question[]),
  ...(m07Quiz as unknown as Question[]),
  ...(m08Quiz as unknown as Question[]),
  ...(m09Quiz as unknown as Question[]),
  ...(m10Quiz as unknown as Question[]),
  ...(m11Quiz as unknown as Question[]),
  ...(m12Quiz as unknown as Question[]),
  ...(m13Quiz as unknown as Question[]),
  ...(m14Quiz as unknown as Question[]),
  ...(m15Quiz as unknown as Question[]),
  ...(m16Quiz as unknown as Question[]),
];

const traces: CommandTrace[] = [
  ...(m01Traces as unknown as CommandTrace[]),
  ...(m02Traces as unknown as CommandTrace[]),
  ...(m03Traces as unknown as CommandTrace[]),
  ...(m04Traces as unknown as CommandTrace[]),
  ...(m05Traces as unknown as CommandTrace[]),
  ...(m06Traces as unknown as CommandTrace[]),
  ...(m07Traces as unknown as CommandTrace[]),
  ...(m08Traces as unknown as CommandTrace[]),
  ...(m09Traces as unknown as CommandTrace[]),
  ...(m10Traces as unknown as CommandTrace[]),
  ...(m11Traces as unknown as CommandTrace[]),
  ...(m12Traces as unknown as CommandTrace[]),
  ...(m13Traces as unknown as CommandTrace[]),
  ...(m14Traces as unknown as CommandTrace[]),
  ...(m15Traces as unknown as CommandTrace[]),
  ...(m16Traces as unknown as CommandTrace[]),
];

export const AWS_COURSE: CourseTrack = {
  id: "aws",
  number: "05",
  slug: "aws",
  titleEn: "AWS Cloud Architecture (SAA-C03)",
  titleMy: "AWS Cloud Architecture (A.1–A.16): Foundations, Well-Architected Security, Resilient HA/DR, Storage, Compute, Databases, VPC Networking & FinOps",
  referenceBook: "AWS Certified Solutions Architect – Associate (SAA-C03) Cert Guide · AWS Well-Architected Framework · CIS AWS Benchmark",
  subtitleMy: "Beginner မှ Advanced အထိ SAA-C03 စာအုပ်အတိုင်း အခန်း ၁၆ ခန်း (A.1–A.16) — Global Infrastructure, Well-Architected 6 Pillars, IAM/SCP, VPC/IMDSv2/SSM, KMS/S3 Data Security, SQS/SNS/EventBridge, Multi-AZ HA/DR, EBS/EFS/FSx, EC2/ECS/EKS/Lambda, RDS/Aurora/DynamoDB, VPC Endpoints/CloudFront OAC, နှင့် Storage/Compute/DB/Network FinOps + Control Tower Governance အပြည့်အစုံ။",
  modules,
  traces,
  labs,
  quizzes,
  mockExam: mockExamRaw as unknown as MockExam,
};
