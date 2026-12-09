import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";
import type { CourseModule, CourseTrack } from "./types";

// Module reading material (Rule A 3-tier MDX) and machine data (Rule B).
const CapCh01 = lazy(() => import("./capstone-book/m01/content.mdx"));
const CapCh02 = lazy(() => import("./capstone-book/m02/content.mdx"));
const CapCh03 = lazy(() => import("./capstone-book/m03/content.mdx"));
const CapCh04 = lazy(() => import("./capstone-book/m04/content.mdx"));
const CapCh05 = lazy(() => import("./capstone-book/m05/content.mdx"));
const CapCh06 = lazy(() => import("./capstone-book/m06/content.mdx"));

import m01Meta from "./capstone-book/m01/meta.json";
import m02Meta from "./capstone-book/m02/meta.json";
import m03Meta from "./capstone-book/m03/meta.json";
import m04Meta from "./capstone-book/m04/meta.json";
import m05Meta from "./capstone-book/m05/meta.json";
import m06Meta from "./capstone-book/m06/meta.json";

import m01Labs from "./capstone-book/m01/labs.json";
import m02Labs from "./capstone-book/m02/labs.json";
import m03Labs from "./capstone-book/m03/labs.json";
import m04Labs from "./capstone-book/m04/labs.json";
import m05Labs from "./capstone-book/m05/labs.json";
import m06Labs from "./capstone-book/m06/labs.json";

import m01Quiz from "./capstone-book/m01/quiz.json";
import m02Quiz from "./capstone-book/m02/quiz.json";
import m03Quiz from "./capstone-book/m03/quiz.json";
import m04Quiz from "./capstone-book/m04/quiz.json";
import m05Quiz from "./capstone-book/m05/quiz.json";
import m06Quiz from "./capstone-book/m06/quiz.json";

import m01Traces from "./capstone-book/m01/traces.json";
import m02Traces from "./capstone-book/m02/traces.json";
import m03Traces from "./capstone-book/m03/traces.json";
import m04Traces from "./capstone-book/m04/traces.json";
import m05Traces from "./capstone-book/m05/traces.json";
import m06Traces from "./capstone-book/m06/traces.json";

import capSteps from "./capstone-book/m01/diagram-steps.json";
import mockExamRaw from "./capstone-book/mock-exam.json";

type ModuleMeta = Omit<CourseModule, "contentMdx" | "diagram">;

const CAP_STEPS = capSteps as DiagramStageStep[];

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

const modules: CourseModule[] = [
  { ...(m01Meta as unknown as ModuleMeta), contentMdx: CapCh01, diagram: () => <CapstoneArchDiagram /> },
  { ...(m02Meta as unknown as ModuleMeta), contentMdx: CapCh02 },
  { ...(m03Meta as unknown as ModuleMeta), contentMdx: CapCh03 },
  { ...(m04Meta as unknown as ModuleMeta), contentMdx: CapCh04 },
  { ...(m05Meta as unknown as ModuleMeta), contentMdx: CapCh05 },
  { ...(m06Meta as unknown as ModuleMeta), contentMdx: CapCh06 },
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

export const CAPSTONE_COURSE: CourseTrack = {
  id: "capstone",
  number: "10",
  slug: "capstone",
  titleEn: "DevOps & SRE Capstone (End-to-End Production Gauntlet)",
  titleMy: "Staged Milestones (C1–C6): FastAPI + Go Sidecar + Terraform AWS + OIDC CI/CD + Hardened K8s + SLO/DR Failover + Blameless Postmortem",
  referenceBook: "2026 Capstone Curriculum — Skilled-Person Hard (Milestones C1–C6)",
  subtitleMy: "Courses 01–09 အားလုံးကို ပေါင်းစည်း၍ 3-tier production system တစ်ခုလုံးကို build, secure, deploy, observe, break, fix, နှင့် architecture defend လုပ်ပြရသော final gauntlet။",
  modules,
  traces,
  labs,
  quizzes,
  mockExam: mockExamRaw as unknown as MockExam,
};
