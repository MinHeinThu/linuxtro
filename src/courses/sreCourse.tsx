import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";
import type { CourseModule, CourseTrack } from "./types";

// Module reading material (Rule A 3-tier MDX) and machine data (Rule B).
const SreCh01 = lazy(() => import("./sre-book/m01/content.mdx"));
const SreCh02 = lazy(() => import("./sre-book/m02/content.mdx"));
const SreCh03 = lazy(() => import("./sre-book/m03/content.mdx"));
const SreCh04 = lazy(() => import("./sre-book/m04/content.mdx"));
const SreCh05 = lazy(() => import("./sre-book/m05/content.mdx"));
const SreCh06 = lazy(() => import("./sre-book/m06/content.mdx"));
const SreCh07 = lazy(() => import("./sre-book/m07/content.mdx"));

import m01Meta from "./sre-book/m01/meta.json";
import m02Meta from "./sre-book/m02/meta.json";
import m03Meta from "./sre-book/m03/meta.json";
import m04Meta from "./sre-book/m04/meta.json";
import m05Meta from "./sre-book/m05/meta.json";
import m06Meta from "./sre-book/m06/meta.json";
import m07Meta from "./sre-book/m07/meta.json";

import m01Labs from "./sre-book/m01/labs.json";
import m02Labs from "./sre-book/m02/labs.json";
import m03Labs from "./sre-book/m03/labs.json";
import m04Labs from "./sre-book/m04/labs.json";
import m05Labs from "./sre-book/m05/labs.json";
import m06Labs from "./sre-book/m06/labs.json";
import m07Labs from "./sre-book/m07/labs.json";

import m01Quiz from "./sre-book/m01/quiz.json";
import m02Quiz from "./sre-book/m02/quiz.json";
import m03Quiz from "./sre-book/m03/quiz.json";
import m04Quiz from "./sre-book/m04/quiz.json";
import m05Quiz from "./sre-book/m05/quiz.json";
import m06Quiz from "./sre-book/m06/quiz.json";
import m07Quiz from "./sre-book/m07/quiz.json";

import m01Traces from "./sre-book/m01/traces.json";
import m02Traces from "./sre-book/m02/traces.json";
import m03Traces from "./sre-book/m03/traces.json";
import m04Traces from "./sre-book/m04/traces.json";
import m05Traces from "./sre-book/m05/traces.json";
import m06Traces from "./sre-book/m06/traces.json";
import m07Traces from "./sre-book/m07/traces.json";

import observabilitySteps from "./sre-book/m01/diagram-steps.json";
import incidentSteps from "./sre-book/m05/diagram-steps.json";
import mockExamRaw from "./sre-book/mock-exam.json";

type ModuleMeta = Omit<CourseModule, "contentMdx" | "diagram">;

const SRE_STEPS = observabilitySteps as DiagramStageStep[];
const SRE_INCIDENT_STEPS = incidentSteps as DiagramStageStep[];

function SreObservabilityDiagram() {
  return (
    <DiagramStage
      title="SreObservabilityDiagram — Unified Telemetry, SLO Burn-Rate Alerting & SRE Loop"
      sectionRef="S.1"
      steps={SRE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Observability pipeline and SRE SLO burn-rate loop">
          {[
            { t: "1. 4 Golden Signals", s: "Lat · Traf · Err · Sat", x: 20, hi: step === 0 },
            { t: "2. OTel Collector", s: "mTLS + PII Redact", x: 205, hi: step === 0 },
            { t: "3. Prom / Loki / Trace", s: "RBAC + KMS At-Rest", x: 390, hi: step === 1 },
            { t: "4. SLO Burn Alert", s: "Incident → Postmortem", x: 575, hi: step === 1 },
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

function SreIncidentBurnRateDiagram() {
  return (
    <DiagramStage
      title="SreIncidentBurnRateDiagram — Multi-Window Burn-Rate Alert → Incident Roles → Blameless Postmortem"
      sectionRef="S.5"
      steps={SRE_INCIDENT_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="SRE burn-rate alerting to incident response and blameless postmortem lifecycle">
          {[
            { t: "1. PromQL Ratio", s: "5xx / total (5m,1h)", x: 20, hi: step === 0 },
            { t: "2. Burn Alert", s: "rate > 14.4x → Page", x: 205, hi: step === 0 },
            { t: "3. IC + Mitigate", s: "Rollback · trace_id", x: 390, hi: step === 1 },
            { t: "4. Postmortem", s: "Systemic Fix + Due", x: 575, hi: step === 1 },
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
  { ...(m01Meta as unknown as ModuleMeta), contentMdx: SreCh01, diagram: () => <SreObservabilityDiagram /> },
  { ...(m02Meta as unknown as ModuleMeta), contentMdx: SreCh02 },
  { ...(m03Meta as unknown as ModuleMeta), contentMdx: SreCh03 },
  { ...(m04Meta as unknown as ModuleMeta), contentMdx: SreCh04 },
  { ...(m05Meta as unknown as ModuleMeta), contentMdx: SreCh05, diagram: () => <SreIncidentBurnRateDiagram /> },
  { ...(m06Meta as unknown as ModuleMeta), contentMdx: SreCh06 },
  { ...(m07Meta as unknown as ModuleMeta), contentMdx: SreCh07 },
];

const labs: Lab[] = [
  ...(m01Labs as unknown as Lab[]),
  ...(m02Labs as unknown as Lab[]),
  ...(m03Labs as unknown as Lab[]),
  ...(m04Labs as unknown as Lab[]),
  ...(m05Labs as unknown as Lab[]),
  ...(m06Labs as unknown as Lab[]),
  ...(m07Labs as unknown as Lab[]),
];

const quizzes: Question[] = [
  ...(m01Quiz as unknown as Question[]),
  ...(m02Quiz as unknown as Question[]),
  ...(m03Quiz as unknown as Question[]),
  ...(m04Quiz as unknown as Question[]),
  ...(m05Quiz as unknown as Question[]),
  ...(m06Quiz as unknown as Question[]),
  ...(m07Quiz as unknown as Question[]),
];

const traces: CommandTrace[] = [
  ...(m01Traces as unknown as CommandTrace[]),
  ...(m02Traces as unknown as CommandTrace[]),
  ...(m03Traces as unknown as CommandTrace[]),
  ...(m04Traces as unknown as CommandTrace[]),
  ...(m05Traces as unknown as CommandTrace[]),
  ...(m06Traces as unknown as CommandTrace[]),
  ...(m07Traces as unknown as CommandTrace[]),
];

export const SRE_COURSE: CourseTrack = {
  id: "sre",
  number: "08",
  slug: "sre",
  titleEn: "Observability & SRE (Beginner to Advanced)",
  titleMy: "Observability & SRE (Tracks 1–13): Four Golden Signals, Prometheus/PromQL, Structured Logs, OpenTelemetry, Tracing, Grafana, Burn-Rate Alerts, SLOs & Blameless Postmortems",
  referenceBook: "Google SRE Book & Workbook · Becoming SRE (O'Reilly) · Prometheus · OpenTelemetry · Grafana · DORA · 2026 Curriculum (Tracks 1–13)",
  subtitleMy: "Four Golden Signals နှင့် Prometheus/PromQL မှစ၍ JSON Logs + PII Redaction, OpenTelemetry Collector, Jaeger/Tempo Distributed Tracing, Multi-Window Burn-Rate Alerting, SLI/SLO/Error Budgets နှင့် Blameless Postmortems အထိ Tracks 1–13 အပြည့်အစုံ။",
  modules,
  traces,
  labs,
  quizzes,
  mockExam: mockExamRaw as unknown as MockExam,
};
