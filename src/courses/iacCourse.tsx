import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";
import type { CourseModule, CourseTrack } from "./types";

// Module reading material (Rule A 3-tier MDX) and machine data (Rule B).
const IacCh01 = lazy(() => import("./iac-book/m01/content.mdx"));
const IacCh02 = lazy(() => import("./iac-book/m02/content.mdx"));
const IacCh03 = lazy(() => import("./iac-book/m03/content.mdx"));
const IacCh04 = lazy(() => import("./iac-book/m04/content.mdx"));
const IacCh05 = lazy(() => import("./iac-book/m05/content.mdx"));
const IacCh06 = lazy(() => import("./iac-book/m06/content.mdx"));

import m01Meta from "./iac-book/m01/meta.json";
import m02Meta from "./iac-book/m02/meta.json";
import m03Meta from "./iac-book/m03/meta.json";
import m04Meta from "./iac-book/m04/meta.json";
import m05Meta from "./iac-book/m05/meta.json";
import m06Meta from "./iac-book/m06/meta.json";

import m01Labs from "./iac-book/m01/labs.json";
import m02Labs from "./iac-book/m02/labs.json";
import m03Labs from "./iac-book/m03/labs.json";
import m04Labs from "./iac-book/m04/labs.json";
import m05Labs from "./iac-book/m05/labs.json";
import m06Labs from "./iac-book/m06/labs.json";

import m01Quiz from "./iac-book/m01/quiz.json";
import m02Quiz from "./iac-book/m02/quiz.json";
import m03Quiz from "./iac-book/m03/quiz.json";
import m04Quiz from "./iac-book/m04/quiz.json";
import m05Quiz from "./iac-book/m05/quiz.json";
import m06Quiz from "./iac-book/m06/quiz.json";

import m01Traces from "./iac-book/m01/traces.json";
import m02Traces from "./iac-book/m02/traces.json";
import m03Traces from "./iac-book/m03/traces.json";
import m04Traces from "./iac-book/m04/traces.json";
import m05Traces from "./iac-book/m05/traces.json";
import m06Traces from "./iac-book/m06/traces.json";

import flowSteps from "./iac-book/m01/diagram-steps.json";
import lifecycleSteps from "./iac-book/m05/diagram-steps.json";
import mockExamRaw from "./iac-book/mock-exam.json";

type ModuleMeta = Omit<CourseModule, "contentMdx" | "diagram">;

const TF_FLOW_STEPS = flowSteps as DiagramStageStep[];
const TF_LIFECYCLE_STEPS = lifecycleSteps as DiagramStageStep[];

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

const modules: CourseModule[] = [
  { ...(m01Meta as unknown as ModuleMeta), contentMdx: IacCh01, diagram: () => <TerraformFlowDiagram /> },
  { ...(m02Meta as unknown as ModuleMeta), contentMdx: IacCh02 },
  { ...(m03Meta as unknown as ModuleMeta), contentMdx: IacCh03 },
  { ...(m04Meta as unknown as ModuleMeta), contentMdx: IacCh04 },
  { ...(m05Meta as unknown as ModuleMeta), contentMdx: IacCh05, diagram: () => <TerraformStateLifecycleDiagram /> },
  { ...(m06Meta as unknown as ModuleMeta), contentMdx: IacCh06 },
];

const labs: Lab[] = [
  ...(m01Labs as unknown as Lab[]),
  ...(m02Labs as unknown as Lab[]),
  ...(m03Labs as unknown as Lab[]),
  ...(m04Labs as unknown as Lab[]),
  ...(m05Labs as unknown as Lab[]),
  ...(m06Labs as unknown as Lab[]),
];

const quizzes: Question[] = [
  ...(m01Quiz as unknown as Question[]),
  ...(m02Quiz as unknown as Question[]),
  ...(m03Quiz as unknown as Question[]),
  ...(m04Quiz as unknown as Question[]),
  ...(m05Quiz as unknown as Question[]),
  ...(m06Quiz as unknown as Question[]),
];

const traces: CommandTrace[] = [
  ...(m01Traces as unknown as CommandTrace[]),
  ...(m02Traces as unknown as CommandTrace[]),
  ...(m03Traces as unknown as CommandTrace[]),
  ...(m04Traces as unknown as CommandTrace[]),
  ...(m05Traces as unknown as CommandTrace[]),
  ...(m06Traces as unknown as CommandTrace[]),
];

export const IAC_COURSE: CourseTrack = {
  id: "iac",
  number: "06",
  slug: "iac",
  titleEn: "Infrastructure as Code — Terraform (Beginner to Advanced)",
  titleMy: "Terraform Foundation (Tracks A–H): Declarative HCL, Remote Encrypted State Locking, Modules, Drift Detection & IaC Security",
  referenceBook: "HashiCorp Terraform Associate 004 · HashiCorp State Security Docs · 2026 Curriculum (Tracks A–H)",
  subtitleMy: "Declarative IaC အခြေခံနှင့် core workflow မှစ၍ HCL, Remote Encrypted/Locked State (S3+KMS+DynamoDB), Pinned Modules, Import/State Maintenance, Workspaces နှင့် Checkov/Drift Governance အထိ Tracks A–H အပြည့်အစုံ။",
  modules,
  traces,
  labs,
  quizzes,
  mockExam: mockExamRaw as unknown as MockExam,
};
