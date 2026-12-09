import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";
import type { CourseModule, CourseTrack } from "./types";

// Module reading material (Rule A 3-tier MDX) and machine data (Rule B).
const K8sCh01 = lazy(() => import("./k8s-book/m01/content.mdx"));
const K8sCh02 = lazy(() => import("./k8s-book/m02/content.mdx"));
const K8sCh03 = lazy(() => import("./k8s-book/m03/content.mdx"));
const K8sCh04 = lazy(() => import("./k8s-book/m04/content.mdx"));
const K8sCh05 = lazy(() => import("./k8s-book/m05/content.mdx"));
const K8sCh06 = lazy(() => import("./k8s-book/m06/content.mdx"));
const K8sCh07 = lazy(() => import("./k8s-book/m07/content.mdx"));
const K8sCh08 = lazy(() => import("./k8s-book/m08/content.mdx"));
const K8sCh09 = lazy(() => import("./k8s-book/m09/content.mdx"));

import m01Meta from "./k8s-book/m01/meta.json";
import m02Meta from "./k8s-book/m02/meta.json";
import m03Meta from "./k8s-book/m03/meta.json";
import m04Meta from "./k8s-book/m04/meta.json";
import m05Meta from "./k8s-book/m05/meta.json";
import m06Meta from "./k8s-book/m06/meta.json";
import m07Meta from "./k8s-book/m07/meta.json";
import m08Meta from "./k8s-book/m08/meta.json";
import m09Meta from "./k8s-book/m09/meta.json";

import m01Labs from "./k8s-book/m01/labs.json";
import m02Labs from "./k8s-book/m02/labs.json";
import m03Labs from "./k8s-book/m03/labs.json";
import m04Labs from "./k8s-book/m04/labs.json";
import m05Labs from "./k8s-book/m05/labs.json";
import m06Labs from "./k8s-book/m06/labs.json";
import m07Labs from "./k8s-book/m07/labs.json";
import m08Labs from "./k8s-book/m08/labs.json";
import m09Labs from "./k8s-book/m09/labs.json";

import m01Quiz from "./k8s-book/m01/quiz.json";
import m02Quiz from "./k8s-book/m02/quiz.json";
import m03Quiz from "./k8s-book/m03/quiz.json";
import m04Quiz from "./k8s-book/m04/quiz.json";
import m05Quiz from "./k8s-book/m05/quiz.json";
import m06Quiz from "./k8s-book/m06/quiz.json";
import m07Quiz from "./k8s-book/m07/quiz.json";
import m08Quiz from "./k8s-book/m08/quiz.json";
import m09Quiz from "./k8s-book/m09/quiz.json";

import m01Traces from "./k8s-book/m01/traces.json";
import m02Traces from "./k8s-book/m02/traces.json";
import m03Traces from "./k8s-book/m03/traces.json";
import m04Traces from "./k8s-book/m04/traces.json";
import m05Traces from "./k8s-book/m05/traces.json";
import m06Traces from "./k8s-book/m06/traces.json";
import m07Traces from "./k8s-book/m07/traces.json";
import m08Traces from "./k8s-book/m08/traces.json";
import m09Traces from "./k8s-book/m09/traces.json";

import archSteps from "./k8s-book/m01/diagram-steps.json";
import troubleshootSteps from "./k8s-book/m07/diagram-steps.json";
import mockExamRaw from "./k8s-book/mock-exam.json";

type ModuleMeta = Omit<CourseModule, "contentMdx" | "diagram">;

const K8S_ARCH_STEPS = archSteps as DiagramStageStep[];
const K8S_TROUBLESHOOT_STEPS = troubleshootSteps as DiagramStageStep[];

function K8sArchDiagram() {
  return (
    <DiagramStage
      title="K8sArchDiagram — Kubernetes Control Plane, Hardened Pods & ArgoCD GitOps"
      sectionRef="K.1"
      steps={K8S_ARCH_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Kubernetes control plane worker nodes and ArgoCD">
          {[
            { t: "Git Repo (Helm)", s: "Declarative YAML", x: 20, hi: step === 1 },
            { t: "kube-apiserver", s: "RBAC + PSA + etcd", x: 205, hi: step === 0 },
            { t: "Worker Node", s: "kubelet + containerd", x: 390, hi: step === 1 },
            { t: "Hardened Pod", s: "Non-Root + NetPol", x: 575, hi: step === 1 },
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

function K8sTroubleshootFlowDiagram() {
  return (
    <DiagramStage
      title="K8sTroubleshootFlowDiagram — Pod Triage (Describe/Logs), PVC/Service & NetPol/RBAC"
      sectionRef="K.7"
      steps={K8S_TROUBLESHOOT_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Kubernetes troubleshooting pipeline from pod status to network policy and RBAC">
          {[
            { t: "1. Describe/Events", s: "Pending · PVC · Image", x: 20, hi: step === 0 },
            { t: "2. Logs --previous", s: "Exit 1 vs OOM 137", x: 205, hi: step === 0 },
            { t: "3. Svc & CoreDNS", s: "Endpoints + UDP/53", x: 390, hi: step === 1 },
            { t: "4. RBAC & NetPol", s: "auth can-i + Deny", x: 575, hi: step === 1 },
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
  { ...(m01Meta as unknown as ModuleMeta), contentMdx: K8sCh01, diagram: () => <K8sArchDiagram /> },
  { ...(m02Meta as unknown as ModuleMeta), contentMdx: K8sCh02 },
  { ...(m03Meta as unknown as ModuleMeta), contentMdx: K8sCh03 },
  { ...(m04Meta as unknown as ModuleMeta), contentMdx: K8sCh04 },
  { ...(m05Meta as unknown as ModuleMeta), contentMdx: K8sCh05 },
  { ...(m06Meta as unknown as ModuleMeta), contentMdx: K8sCh06 },
  { ...(m07Meta as unknown as ModuleMeta), contentMdx: K8sCh07, diagram: () => <K8sTroubleshootFlowDiagram /> },
  { ...(m08Meta as unknown as ModuleMeta), contentMdx: K8sCh08 },
  { ...(m09Meta as unknown as ModuleMeta), contentMdx: K8sCh09 },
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
];

export const K8S_COURSE: CourseTrack = {
  id: "k8s",
  number: "07",
  slug: "k8s",
  titleEn: "Kubernetes & ArgoCD GitOps (Beginner to Advanced)",
  titleMy: "Kubernetes Foundation (Tracks A–I): Cluster Architecture, Networking/NetPol, Storage, Restricted Security, RBAC, Helm/Kustomize & ArgoCD GitOps",
  referenceBook: "Kubernetes Official Docs · CIS K8s Benchmark · NSA/CISA K8s Hardening · ArgoCD Docs · 2026 Curriculum (Tracks A–I)",
  subtitleMy: "Control Plane နှင့် Pods/Deployments အခြေခံမှစ၍ Probes, NetworkPolicies, PV/PVC, Restricted Pod Security Standards, Least-Privilege RBAC, etcd Backup, Helm/Kustomize နှင့် ArgoCD GitOps အထိ Tracks A–I အပြည့်အစုံ။",
  modules,
  traces,
  labs,
  quizzes,
  mockExam: mockExamRaw as unknown as MockExam,
};
