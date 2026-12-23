import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";
import type { CourseModule, CourseTrack } from "./types";

// Module reading material (Rule A 3-tier MDX) and machine data (Rule B).
const DockerCh00 = lazy(() => import("./docker-book/m00/content.mdx"));
const DockerCh01 = lazy(() => import("./docker-book/m01/content.mdx"));
const DockerCh02 = lazy(() => import("./docker-book/m02/content.mdx"));
const DockerCh03 = lazy(() => import("./docker-book/m03/content.mdx"));
const DockerCh04 = lazy(() => import("./docker-book/m04/content.mdx"));
const DockerCh05 = lazy(() => import("./docker-book/m05/content.mdx"));
const DockerCh06 = lazy(() => import("./docker-book/m06/content.mdx"));
const DockerCh07 = lazy(() => import("./docker-book/m07/content.mdx"));
const DockerCh08 = lazy(() => import("./docker-book/m08/content.mdx"));
const DockerCh09 = lazy(() => import("./docker-book/m09/content.mdx"));
const DockerCh10 = lazy(() => import("./docker-book/m10/content.mdx"));
const DockerCh11 = lazy(() => import("./docker-book/m11/content.mdx"));
const DockerCh12 = lazy(() => import("./docker-book/m12/content.mdx"));
const DockerCh13 = lazy(() => import("./docker-book/m13/content.mdx"));
const DockerCh14 = lazy(() => import("./docker-book/m14/content.mdx"));
const DockerCh15 = lazy(() => import("./docker-book/m15/content.mdx"));
const DockerCh16 = lazy(() => import("./docker-book/m16/content.mdx"));

import m00Meta from "./docker-book/m00/meta.json";
import m01Meta from "./docker-book/m01/meta.json";
import m02Meta from "./docker-book/m02/meta.json";
import m03Meta from "./docker-book/m03/meta.json";
import m04Meta from "./docker-book/m04/meta.json";
import m05Meta from "./docker-book/m05/meta.json";
import m06Meta from "./docker-book/m06/meta.json";
import m07Meta from "./docker-book/m07/meta.json";
import m08Meta from "./docker-book/m08/meta.json";
import m09Meta from "./docker-book/m09/meta.json";
import m10Meta from "./docker-book/m10/meta.json";
import m11Meta from "./docker-book/m11/meta.json";
import m12Meta from "./docker-book/m12/meta.json";
import m13Meta from "./docker-book/m13/meta.json";
import m14Meta from "./docker-book/m14/meta.json";
import m15Meta from "./docker-book/m15/meta.json";
import m16Meta from "./docker-book/m16/meta.json";

import m00Labs from "./docker-book/m00/labs.json";
import m01Labs from "./docker-book/m01/labs.json";
import m02Labs from "./docker-book/m02/labs.json";
import m03Labs from "./docker-book/m03/labs.json";
import m04Labs from "./docker-book/m04/labs.json";
import m05Labs from "./docker-book/m05/labs.json";
import m06Labs from "./docker-book/m06/labs.json";
import m07Labs from "./docker-book/m07/labs.json";
import m08Labs from "./docker-book/m08/labs.json";
import m09Labs from "./docker-book/m09/labs.json";
import m10Labs from "./docker-book/m10/labs.json";
import m11Labs from "./docker-book/m11/labs.json";
import m12Labs from "./docker-book/m12/labs.json";
import m13Labs from "./docker-book/m13/labs.json";
import m14Labs from "./docker-book/m14/labs.json";
import m15Labs from "./docker-book/m15/labs.json";
import m16Labs from "./docker-book/m16/labs.json";

import m00Quiz from "./docker-book/m00/quiz.json";
import m01Quiz from "./docker-book/m01/quiz.json";
import m02Quiz from "./docker-book/m02/quiz.json";
import m03Quiz from "./docker-book/m03/quiz.json";
import m04Quiz from "./docker-book/m04/quiz.json";
import m05Quiz from "./docker-book/m05/quiz.json";
import m06Quiz from "./docker-book/m06/quiz.json";
import m07Quiz from "./docker-book/m07/quiz.json";
import m08Quiz from "./docker-book/m08/quiz.json";
import m09Quiz from "./docker-book/m09/quiz.json";
import m10Quiz from "./docker-book/m10/quiz.json";
import m11Quiz from "./docker-book/m11/quiz.json";
import m12Quiz from "./docker-book/m12/quiz.json";
import m13Quiz from "./docker-book/m13/quiz.json";
import m14Quiz from "./docker-book/m14/quiz.json";
import m15Quiz from "./docker-book/m15/quiz.json";
import m16Quiz from "./docker-book/m16/quiz.json";

import m00Traces from "./docker-book/m00/traces.json";
import m01Traces from "./docker-book/m01/traces.json";
import m02Traces from "./docker-book/m02/traces.json";
import m03Traces from "./docker-book/m03/traces.json";
import m04Traces from "./docker-book/m04/traces.json";
import m05Traces from "./docker-book/m05/traces.json";
import m06Traces from "./docker-book/m06/traces.json";
import m07Traces from "./docker-book/m07/traces.json";
import m08Traces from "./docker-book/m08/traces.json";
import m09Traces from "./docker-book/m09/traces.json";
import m10Traces from "./docker-book/m10/traces.json";
import m11Traces from "./docker-book/m11/traces.json";
import m12Traces from "./docker-book/m12/traces.json";
import m13Traces from "./docker-book/m13/traces.json";
import m14Traces from "./docker-book/m14/traces.json";
import m15Traces from "./docker-book/m15/traces.json";
import m16Traces from "./docker-book/m16/traces.json";

import multiStageSteps from "./docker-book/m02/diagram-steps.json";
import netVolSteps from "./docker-book/m03/diagram-steps.json";
import secSteps from "./docker-book/m06/diagram-steps.json";
import composeSteps from "./docker-book/m05/diagram-steps.json";
import mockExamRaw from "./docker-book/mock-exam.json";

type ModuleMeta = Omit<CourseModule, "contentMdx" | "diagram">;

const MULTISTAGE_STEPS = multiStageSteps as DiagramStageStep[];
const NET_VOL_STEPS = netVolSteps as DiagramStageStep[];
const SEC_STEPS = secSteps as DiagramStageStep[];
const COMPOSE_STEPS = composeSteps as DiagramStageStep[];

function DockerMultiStageDiagram() {
  return (
    <DiagramStage
      title="DockerMultiStageDiagram — Single-Stage Bloat vs Multi-Stage Production Image"
      sectionRef="D.1"
      steps={MULTISTAGE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Docker multi-stage build comparison">
          <g transform="translate(24, 34)">
            <rect width="340" height="126" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "#dc2626" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Stage 1: Builder (850 MB)</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--fg-2)">gcc / go / npm + source -&gt; /out/app</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill={step === 0 ? "#dc2626" : "var(--fg-2)"}>Discarded after COPY --from=builder</text>
          </g>
          <g transform="translate(396, 34)">
            <rect width="340" height="126" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Stage 2: Runtime (15 MB)</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--accent)">FROM distroless · COPY --from=builder</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">Only binary + CA certs · Non-root USER</text>
          </g>
        </svg>
      )}
    />
  );
}

function DockerNetVolDiagram() {
  return (
    <DiagramStage
      title="DockerNetVolDiagram — Custom Bridge DNS & Persistent Volumes"
      sectionRef="D.2"
      steps={NET_VOL_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Docker custom bridge network and volumes">
          {[
            { t: "Client -> Host", s: "127.0.0.1:8080 -> :80", x: 24, hi: step === 0 },
            { t: "appnet (Bridge DNS)", s: "web ──▶ db:5432", x: 274, hi: step === 0 },
            { t: "Named Volume", s: "pgdata:/var/lib/pg", x: 524, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="96" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="106" y="34" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 2 ? <line x1="212" y1="48" x2="250" y2="48" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

function DockerSecDiagram() {
  return (
    <DiagramStage
      title="DockerSecDiagram — Container Security Hardening Controls"
      sectionRef="D.3"
      steps={SEC_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Container security hardening layers">
          {[
            { t: "Non-Root USER", s: "UID 10001", x: 20 },
            { t: "Read-Only FS", s: "--read-only + tmpfs", x: 205 },
            { t: "Drop Caps", s: "--cap-drop=ALL", x: 390 },
            { t: "Seccomp / SELinux", s: "Block syscalls", x: 575 },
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

function DockerComposeDiagram() {
  return (
    <DiagramStage
      title="DockerComposeDiagram — Multi-Service Stack with Healthchecks"
      sectionRef="D.4"
      steps={COMPOSE_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Docker Compose multi-service stack">
          {[
            { t: "nginx (proxy)", s: ":8080 -> api:3000", x: 24 },
            { t: "api (service)", s: "depends_on: healthy", x: 274 },
            { t: "postgres (db)", s: "healthcheck + volume", x: 524 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="92" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="106" y="34" textAnchor="middle" fontFamily="var(--mono)" fontSize="12.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">{b.s}</text>
              {i < 2 ? <line x1="212" y1="46" x2="250" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const modules: CourseModule[] = [
  { ...(m00Meta as unknown as ModuleMeta), contentMdx: DockerCh00 },
  { ...(m01Meta as unknown as ModuleMeta), contentMdx: DockerCh01 },
  { ...(m02Meta as unknown as ModuleMeta), contentMdx: DockerCh02, diagram: () => <DockerMultiStageDiagram /> },
  { ...(m03Meta as unknown as ModuleMeta), contentMdx: DockerCh03, diagram: () => <DockerNetVolDiagram /> },
  { ...(m04Meta as unknown as ModuleMeta), contentMdx: DockerCh04 },
  { ...(m05Meta as unknown as ModuleMeta), contentMdx: DockerCh05, diagram: () => <DockerComposeDiagram /> },
  { ...(m06Meta as unknown as ModuleMeta), contentMdx: DockerCh06, diagram: () => <DockerSecDiagram /> },
  { ...(m07Meta as unknown as ModuleMeta), contentMdx: DockerCh07 },
  { ...(m08Meta as unknown as ModuleMeta), contentMdx: DockerCh08 },
  { ...(m09Meta as unknown as ModuleMeta), contentMdx: DockerCh09 },
  { ...(m10Meta as unknown as ModuleMeta), contentMdx: DockerCh10 },
  { ...(m11Meta as unknown as ModuleMeta), contentMdx: DockerCh11 },
  { ...(m12Meta as unknown as ModuleMeta), contentMdx: DockerCh12 },
  { ...(m13Meta as unknown as ModuleMeta), contentMdx: DockerCh13 },
  { ...(m14Meta as unknown as ModuleMeta), contentMdx: DockerCh14 },
  { ...(m15Meta as unknown as ModuleMeta), contentMdx: DockerCh15 },
  { ...(m16Meta as unknown as ModuleMeta), contentMdx: DockerCh16 },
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
];

export const DOCKER_COURSE: CourseTrack = {
  id: "docker",
  number: "03",
  slug: "docker",
  titleEn: "Docker & Podman (Beginner to Advanced)",
  titleMy: "Docker Fundamentals (Tracks A–H): Architecture, Dockerfiles, Networking, Volumes, Compose, CIS Hardening, Supply Chain & Podman",
  referenceBook: "Docker Docs · OCI Specs · CIS Docker Benchmark v1.8 · Container Security (Liz Rice) · 2026 Curriculum (Tracks A–H)",
  subtitleMy: "Container vs VM နှင့် dockerd/containerd/runc architecture မှစ၍ BuildKit/Multi-Stage, Custom Bridge DNS, Named Volumes, Compose Secrets, CIS Hardening, Trivy/SBOM/Cosign နှင့် Rocky Linux Rootless Podman (:Z SELinux) အထိ Tracks A–H အပြည့်အစုံ။",
  modules,
  traces,
  labs,
  quizzes,
  mockExam: mockExamRaw as unknown as MockExam,
};
