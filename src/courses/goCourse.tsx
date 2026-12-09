import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";
import type { CourseModule, CourseTrack } from "./types";

// Module reading material (Rule A 3-tier MDX) and machine data (Rule B).
const GoCh00 = lazy(() => import("./go-book/m00/content.mdx"));
const GoCh01 = lazy(() => import("./go-book/m01/content.mdx"));
const GoCh02 = lazy(() => import("./go-book/m02/content.mdx"));
const GoCh03 = lazy(() => import("./go-book/m03/content.mdx"));
const GoCh04 = lazy(() => import("./go-book/m04/content.mdx"));
const GoCh05 = lazy(() => import("./go-book/m05/content.mdx"));
const GoCh06 = lazy(() => import("./go-book/m06/content.mdx"));
const GoCh07 = lazy(() => import("./go-book/m07/content.mdx"));
const GoCh08 = lazy(() => import("./go-book/m08/content.mdx"));
const GoCh09 = lazy(() => import("./go-book/m09/content.mdx"));
const GoCh10 = lazy(() => import("./go-book/m10/content.mdx"));
const GoCh11 = lazy(() => import("./go-book/m11/content.mdx"));
const GoCh12 = lazy(() => import("./go-book/m12/content.mdx"));
const GoCh13 = lazy(() => import("./go-book/m13/content.mdx"));
const GoCh14 = lazy(() => import("./go-book/m14/content.mdx"));
const GoCh15 = lazy(() => import("./go-book/m15/content.mdx"));
const GoCh16 = lazy(() => import("./go-book/m16/content.mdx"));
const GoCh17 = lazy(() => import("./go-book/m17/content.mdx"));
const GoCh18 = lazy(() => import("./go-book/m18/content.mdx"));
const GoCh19 = lazy(() => import("./go-book/m19/content.mdx"));

import m00Meta from "./go-book/m00/meta.json";
import m01Meta from "./go-book/m01/meta.json";
import m02Meta from "./go-book/m02/meta.json";
import m03Meta from "./go-book/m03/meta.json";
import m04Meta from "./go-book/m04/meta.json";
import m05Meta from "./go-book/m05/meta.json";
import m06Meta from "./go-book/m06/meta.json";
import m07Meta from "./go-book/m07/meta.json";
import m08Meta from "./go-book/m08/meta.json";
import m09Meta from "./go-book/m09/meta.json";
import m10Meta from "./go-book/m10/meta.json";
import m11Meta from "./go-book/m11/meta.json";
import m12Meta from "./go-book/m12/meta.json";
import m13Meta from "./go-book/m13/meta.json";
import m14Meta from "./go-book/m14/meta.json";
import m15Meta from "./go-book/m15/meta.json";
import m16Meta from "./go-book/m16/meta.json";
import m17Meta from "./go-book/m17/meta.json";
import m18Meta from "./go-book/m18/meta.json";
import m19Meta from "./go-book/m19/meta.json";

import m00Labs from "./go-book/m00/labs.json";
import m01Labs from "./go-book/m01/labs.json";
import m02Labs from "./go-book/m02/labs.json";
import m03Labs from "./go-book/m03/labs.json";
import m04Labs from "./go-book/m04/labs.json";
import m05Labs from "./go-book/m05/labs.json";
import m06Labs from "./go-book/m06/labs.json";
import m07Labs from "./go-book/m07/labs.json";
import m08Labs from "./go-book/m08/labs.json";
import m09Labs from "./go-book/m09/labs.json";
import m10Labs from "./go-book/m10/labs.json";
import m11Labs from "./go-book/m11/labs.json";
import m12Labs from "./go-book/m12/labs.json";
import m13Labs from "./go-book/m13/labs.json";
import m14Labs from "./go-book/m14/labs.json";
import m15Labs from "./go-book/m15/labs.json";
import m16Labs from "./go-book/m16/labs.json";
import m17Labs from "./go-book/m17/labs.json";
import m18Labs from "./go-book/m18/labs.json";
import m19Labs from "./go-book/m19/labs.json";

import m00Quiz from "./go-book/m00/quiz.json";
import m01Quiz from "./go-book/m01/quiz.json";
import m02Quiz from "./go-book/m02/quiz.json";
import m03Quiz from "./go-book/m03/quiz.json";
import m04Quiz from "./go-book/m04/quiz.json";
import m05Quiz from "./go-book/m05/quiz.json";
import m06Quiz from "./go-book/m06/quiz.json";
import m07Quiz from "./go-book/m07/quiz.json";
import m08Quiz from "./go-book/m08/quiz.json";
import m09Quiz from "./go-book/m09/quiz.json";
import m10Quiz from "./go-book/m10/quiz.json";
import m11Quiz from "./go-book/m11/quiz.json";
import m12Quiz from "./go-book/m12/quiz.json";
import m13Quiz from "./go-book/m13/quiz.json";
import m14Quiz from "./go-book/m14/quiz.json";
import m15Quiz from "./go-book/m15/quiz.json";
import m16Quiz from "./go-book/m16/quiz.json";
import m17Quiz from "./go-book/m17/quiz.json";
import m18Quiz from "./go-book/m18/quiz.json";
import m19Quiz from "./go-book/m19/quiz.json";

import m00Traces from "./go-book/m00/traces.json";
import m01Traces from "./go-book/m01/traces.json";
import m02Traces from "./go-book/m02/traces.json";
import m03Traces from "./go-book/m03/traces.json";
import m04Traces from "./go-book/m04/traces.json";
import m05Traces from "./go-book/m05/traces.json";
import m06Traces from "./go-book/m06/traces.json";
import m07Traces from "./go-book/m07/traces.json";
import m08Traces from "./go-book/m08/traces.json";
import m09Traces from "./go-book/m09/traces.json";
import m10Traces from "./go-book/m10/traces.json";
import m11Traces from "./go-book/m11/traces.json";
import m12Traces from "./go-book/m12/traces.json";
import m13Traces from "./go-book/m13/traces.json";
import m14Traces from "./go-book/m14/traces.json";
import m15Traces from "./go-book/m15/traces.json";
import m16Traces from "./go-book/m16/traces.json";
import m17Traces from "./go-book/m17/traces.json";
import m18Traces from "./go-book/m18/traces.json";
import m19Traces from "./go-book/m19/traces.json";

import coreSteps from "./go-book/m00/diagram-steps.json";
import sliceSteps from "./go-book/m04/diagram-steps.json";
import concurSteps from "./go-book/m10/diagram-steps.json";
import backendSteps from "./go-book/m15/diagram-steps.json";
import mockExamRaw from "./go-book/mock-exam.json";

type ModuleMeta = Omit<CourseModule, "contentMdx" | "diagram">;

const GO_CORE_STEPS = coreSteps as DiagramStageStep[];
const SLICE_STEPS = sliceSteps as DiagramStageStep[];
const GO_CONCUR_STEPS = concurSteps as DiagramStageStep[];
const BACKEND_STEPS = backendSteps as DiagramStageStep[];

function GoBookRoadmapDiagram() {
  return (
    <DiagramStage
      title="GoBookRoadmapDiagram — Core Go (Ch 1–18) နှင့် Supplementary Clean Go (Ch 19)"
      sectionRef="GO.0"
      steps={GO_CORE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Go course Core Ch 1-18 and Supplementary Ch 19 roadmap">
          {[
            { t: "1. Core & Types", s: "Ch 1–5 · Slice/Struct", x: 10, hi: step === 0 },
            { t: "2. Interface/Err", s: "Ch 6–8 · %w · internal/", x: 160, hi: step === 0 },
            { t: "3. Concur/Test", s: "Ch 9–12 · -race · b.Loop", x: 310, hi: step === 0 },
            { t: "4. Tasks API", s: "Ch 13–18 · pgx · Docker", x: 460, hi: step === 1 },
            { t: "5. Clean Go", s: "Ch 19 · Supplementary", x: 610, hi: step === 2 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="138" height="92" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="69" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="69" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 4 ? <line x1="138" y1="46" x2="150" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

function GoSliceDiagram() {
  return (
    <DiagramStage
      title="GoSliceDiagram — Slice Header (ptr, len, cap) & Underlying Array Sharing"
      sectionRef="GO.4"
      steps={SLICE_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 185" role="img" aria-label="Go slice header pointing to underlying array">
          <g transform="translate(30, 36)">
            <rect width="190" height="110" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
            <text x="95" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">Slice Header (copy)</text>
            <text x="95" y="58" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--accent)">ptr ─────────▶</text>
            <text x="95" y="80" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">len = 2 · cap = 4</text>
            <text x="95" y="100" textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">s[1:3] (or s[1:3:3])</text>
          </g>
          <line x1="220" y1="90" x2="290" y2="90" stroke="var(--accent)" strokeWidth="2" />
          {[10, 20, 30, 40, 50].map((v, i) => (
            <g key={v} transform={`translate(${295 + i * 86}, 54)`}>
              <rect width="78" height="72" rx="6" fill="var(--bg-2)" stroke={i === 1 || i === 2 ? "var(--accent)" : "var(--line)"} strokeWidth={i === 1 || i === 2 ? 2 : 1} />
              <text x="39" y="32" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fontWeight="700" fill="var(--fg)">{v}</text>
              <text x="39" y="56" textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">idx {i}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

function GoTasksApiDiagram() {
  return (
    <DiagramStage
      title="GoTasksApiDiagram — Tasks API Middleware Chain, Store Interface & Graceful Shutdown"
      sectionRef="GO.15"
      steps={BACKEND_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Go Tasks API middleware chain and Store interface">
          {[
            { t: "1. RequestID", s: "X-Request-ID + ctx", x: 20 },
            { t: "2. Logging (slog)", s: "statusRecorder JSON", x: 205 },
            { t: "3. Recover + Mux", s: "panic→500 · readJSON", x: 390 },
            { t: "4. task.Store", s: "PGStore | MemStore", x: 575 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="82" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--accent)">{b.s}</text>
              {i < 3 ? <line x1="165" y1="46" x2="185" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

function GoConcurrencyContextDiagram() {
  return (
    <DiagramStage
      title="GoConcurrencyContextDiagram — Bounded Worker Pool, select + ctx.Done() & Race Safety"
      sectionRef="GO.10"
      steps={GO_CONCUR_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Go bounded worker pool with context cancellation and waitgroup">
          {[
            { t: "1. jobs chan", s: "Sender closes ch", x: 20, hi: step === 0 },
            { t: "2. N Workers", s: "wg.Add + defer Done", x: 205, hi: step === 0 },
            { t: "3. select + ctx", s: "<-ctx.Done() exit", x: 390, hi: step === 1 },
            { t: "4. Mutex & -race", s: "No Data Race/Leak", x: 575, hi: step === 1 },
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
  { ...(m00Meta as unknown as ModuleMeta), contentMdx: GoCh00, diagram: () => <GoBookRoadmapDiagram /> },
  { ...(m01Meta as unknown as ModuleMeta), contentMdx: GoCh01 },
  { ...(m02Meta as unknown as ModuleMeta), contentMdx: GoCh02 },
  { ...(m03Meta as unknown as ModuleMeta), contentMdx: GoCh03 },
  { ...(m04Meta as unknown as ModuleMeta), contentMdx: GoCh04, diagram: () => <GoSliceDiagram /> },
  { ...(m05Meta as unknown as ModuleMeta), contentMdx: GoCh05 },
  { ...(m06Meta as unknown as ModuleMeta), contentMdx: GoCh06 },
  { ...(m07Meta as unknown as ModuleMeta), contentMdx: GoCh07 },
  { ...(m08Meta as unknown as ModuleMeta), contentMdx: GoCh08 },
  { ...(m09Meta as unknown as ModuleMeta), contentMdx: GoCh09 },
  { ...(m10Meta as unknown as ModuleMeta), contentMdx: GoCh10, diagram: () => <GoConcurrencyContextDiagram /> },
  { ...(m11Meta as unknown as ModuleMeta), contentMdx: GoCh11 },
  { ...(m12Meta as unknown as ModuleMeta), contentMdx: GoCh12 },
  { ...(m13Meta as unknown as ModuleMeta), contentMdx: GoCh13 },
  { ...(m14Meta as unknown as ModuleMeta), contentMdx: GoCh14 },
  { ...(m15Meta as unknown as ModuleMeta), contentMdx: GoCh15, diagram: () => <GoTasksApiDiagram /> },
  { ...(m16Meta as unknown as ModuleMeta), contentMdx: GoCh16 },
  { ...(m17Meta as unknown as ModuleMeta), contentMdx: GoCh17 },
  { ...(m18Meta as unknown as ModuleMeta), contentMdx: GoCh18 },
  { ...(m19Meta as unknown as ModuleMeta), contentMdx: GoCh19 },
];

const labs: Lab[] = [
  ...(m00Labs as unknown as Lab[]),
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
  ...(m17Labs as unknown as Lab[]),
  ...(m18Labs as unknown as Lab[]),
  ...(m19Labs as unknown as Lab[]),
];

const quizzes: Question[] = [
  ...(m00Quiz as unknown as Question[]),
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
  ...(m17Quiz as unknown as Question[]),
  ...(m18Quiz as unknown as Question[]),
  ...(m19Quiz as unknown as Question[]),
];

const traces: CommandTrace[] = [
  ...(m00Traces as unknown as CommandTrace[]),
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
  ...(m17Traces as unknown as CommandTrace[]),
  ...(m18Traces as unknown as CommandTrace[]),
  ...(m19Traces as unknown as CommandTrace[]),
];

export const GO_COURSE: CourseTrack = {
  id: "go",
  number: "09",
  slug: "go",
  titleEn: "Go — အခြေခံမှ Backend အထိ (Core Ch 1–18 + Supplementary Ch 19)",
  titleMy: "Core Course (Part 1: Go 1.24 အခြေခံ Ch 1–12 & Part 2: Tasks REST API + pgx + Docker Ch 13–18) + Supplementary Ch 19: Clean Code & Idiomatic Go",
  referenceBook: "Go လေ့လာရန် စာအုပ် — အခြေခံမှ Backend အထိ (Core Ch 1–18, Go 1.24) + Supplementary Ch 19 (Clean Code & Idiomatic Go)",
  subtitleMy: "Core Chapters 1–18 တွင် Python နှင့် Rust တို့ဖြင့် နှိုင်းယှဉ်ရှင်းပြထားသော Go 1.24 အခြေခံမှ Framework မသုံးဘဲ `net/http` + `pgx` + `slog` + Graceful Shutdown + Distroless Docker Backend အထိ အပြည့်အစုံပါဝင်ပြီး၊ Supplementary Chapter 19 တွင် Clean Code & Idiomatic Go Best Practices ကို ထပ်ဆောင်းသင်ယူနိုင်သည်။",
  modules,
  traces,
  labs,
  quizzes,
  mockExam: mockExamRaw as unknown as MockExam,
};
