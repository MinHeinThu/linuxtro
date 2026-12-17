import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";
import type { CourseModule, CourseTrack } from "./types";

// Module reading material (Rule A 3-tier MDX) and machine data (Rule B).
const GitCh01 = lazy(() => import("./git-book/m01/content.mdx"));
const GitCh02 = lazy(() => import("./git-book/m02/content.mdx"));
const GitCh03 = lazy(() => import("./git-book/m03/content.mdx"));
const GitCh04 = lazy(() => import("./git-book/m04/content.mdx"));
const GitCh05 = lazy(() => import("./git-book/m05/content.mdx"));
const GitCh06 = lazy(() => import("./git-book/m06/content.mdx"));
const GitCh07 = lazy(() => import("./git-book/m07/content.mdx"));
const GitCh08 = lazy(() => import("./git-book/m08/content.mdx"));
const GitCh09 = lazy(() => import("./git-book/m09/content.mdx"));
const GitCh10 = lazy(() => import("./git-book/m10/content.mdx"));

import m01Meta from "./git-book/m01/meta.json";
import m02Meta from "./git-book/m02/meta.json";
import m03Meta from "./git-book/m03/meta.json";
import m04Meta from "./git-book/m04/meta.json";
import m05Meta from "./git-book/m05/meta.json";
import m06Meta from "./git-book/m06/meta.json";
import m07Meta from "./git-book/m07/meta.json";
import m08Meta from "./git-book/m08/meta.json";
import m09Meta from "./git-book/m09/meta.json";
import m10Meta from "./git-book/m10/meta.json";

import m01Labs from "./git-book/m01/labs.json";
import m02Labs from "./git-book/m02/labs.json";
import m03Labs from "./git-book/m03/labs.json";
import m04Labs from "./git-book/m04/labs.json";
import m05Labs from "./git-book/m05/labs.json";
import m06Labs from "./git-book/m06/labs.json";
import m07Labs from "./git-book/m07/labs.json";
import m08Labs from "./git-book/m08/labs.json";
import m09Labs from "./git-book/m09/labs.json";
import m10Labs from "./git-book/m10/labs.json";

import m01Quiz from "./git-book/m01/quiz.json";
import m02Quiz from "./git-book/m02/quiz.json";
import m03Quiz from "./git-book/m03/quiz.json";
import m04Quiz from "./git-book/m04/quiz.json";
import m05Quiz from "./git-book/m05/quiz.json";
import m06Quiz from "./git-book/m06/quiz.json";
import m07Quiz from "./git-book/m07/quiz.json";
import m08Quiz from "./git-book/m08/quiz.json";
import m09Quiz from "./git-book/m09/quiz.json";
import m10Quiz from "./git-book/m10/quiz.json";

import m01Traces from "./git-book/m01/traces.json";
import m02Traces from "./git-book/m02/traces.json";
import m03Traces from "./git-book/m03/traces.json";
import m04Traces from "./git-book/m04/traces.json";
import m05Traces from "./git-book/m05/traces.json";
import m06Traces from "./git-book/m06/traces.json";
import m07Traces from "./git-book/m07/traces.json";
import m08Traces from "./git-book/m08/traces.json";
import m09Traces from "./git-book/m09/traces.json";
import m10Traces from "./git-book/m10/traces.json";

import threeTreesSteps from "./git-book/m01/diagram-steps.json";
import rebaseSteps from "./git-book/m03/diagram-steps.json";
import bisectSteps from "./git-book/m05/diagram-steps.json";
import toolsSteps from "./git-book/m07/diagram-steps.json";
import mockExamRaw from "./git-book/mock-exam.json";

type ModuleMeta = Omit<CourseModule, "contentMdx" | "diagram">;

const GIT_TOOL_STEPS = toolsSteps as DiagramStageStep[];
const THREE_TREES_STEPS = threeTreesSteps as DiagramStageStep[];
const REBASE_STEPS = rebaseSteps as DiagramStageStep[];
const BISECT_STEPS = bisectSteps as DiagramStageStep[];

function GitToolsDiagram() {
  return (
    <DiagramStage
      title="GitToolsDiagram — Stash, Reflog, Bisect & Offline Bundle"
      sectionRef="G.7"
      steps={GIT_TOOL_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 200" role="img" aria-label="Git tools and the state each one moves or reads">
          {[
            { t: "1. git stash", s: "worktree -> refs/stash", x: 20 },
            { t: "2. git reflog", s: "HEAD moves -> recovery", x: 205 },
            { t: "3. git bisect", s: "good/bad -> first bad", x: 390 },
            { t: "4. git bundle", s: "objects -> one file", x: 575 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 50)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke="var(--line)" strokeWidth={1} />
              <text x="82" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--accent)">{b.s}</text>
              {i < 3 ? <line x1="165" y1="46" x2="185" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

function GitThreeTreesDiagram() {
  return (
    <DiagramStage
      title="GitThreeTreesDiagram — Working Directory, Staging Index & HEAD (reset Modes)"
      sectionRef="G.2"
      steps={THREE_TREES_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="Git three trees architecture">
          {[
            { t: "1. Working Tree", s: step === 1 ? "--hard overwrites!" : "Editable files", x: 24, danger: step === 1 },
            { t: "2. Staging Index", s: step === 1 ? "--mixed resets" : "git add -> .git/index", x: 274, danger: false },
            { t: "3. HEAD (Repo)", s: step === 1 ? "--soft moves HEAD" : "git commit snapshot", x: 524, danger: false },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="96" rx="8" fill="var(--bg-2)" stroke={b.danger ? "#dc2626" : "var(--accent)"} strokeWidth={b.danger ? 2 : 1.5} />
              <text x="106" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill={b.danger ? "#dc2626" : "var(--fg)"}>{b.t}</text>
              <text x="106" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill={b.danger ? "#dc2626" : "var(--accent)"}>{b.s}</text>
              {i < 2 ? <line x1="212" y1="48" x2="250" y2="48" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

function GitRebaseVsMergeDiagram() {
  return (
    <DiagramStage
      title="GitRebaseVsMergeDiagram — 3-Way Merge vs Rebase Golden Rule"
      sectionRef="G.3"
      steps={REBASE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Git merge versus rebase comparison">
          <g transform="translate(24, 34)">
            <rect width="340" height="126" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">git merge (Non-Destructive)</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--accent)">C1 -- C2 -- C3 -- M (2 parents)</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">Preserves exact branch topology &amp; hashes</text>
          </g>
          <g transform="translate(396, 34)">
            <rect width="340" height="126" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "#dc2626" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">git rebase (Linear Rewrite)</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill={step === 1 ? "#dc2626" : "var(--fg-2)"}>C1 -- C2 -- C3 -- F1&apos; -- F2&apos;</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">New commit SHAs · Never rebase public main!</text>
          </g>
        </svg>
      )}
    />
  );
}

function GitBisectDiagram() {
  return (
    <DiagramStage
      title="GitBisectDiagram — Automated Binary Search Bug Hunting (git bisect run)"
      sectionRef="G.4"
      steps={BISECT_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 185" role="img" aria-label="Git bisect binary search across commits">
          {[
            { t: "v1.0 (good)", x: 24, c: "var(--ok)" },
            { t: "C2 (good)", x: 170, c: "var(--ok)" },
            { t: "C3 (BAD!)", x: 316, c: "#dc2626" },
            { t: "C4 (bad)", x: 462, c: "#dc2626" },
            { t: "HEAD (bad)", x: 608, c: "#dc2626" },
          ].map((n, i) => (
            <g key={n.t} transform={`translate(${n.x}, 56)`}>
              <rect width="128" height="68" rx="8" fill="var(--bg-2)" stroke={n.c} strokeWidth="2" />
              <text x="64" y="39" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fontWeight="700" fill={n.c}>{n.t}</text>
              {i < 4 ? <line x1="128" y1="34" x2="146" y2="34" stroke="var(--line)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const modules: CourseModule[] = [
  { ...(m01Meta as unknown as ModuleMeta), contentMdx: GitCh01, diagram: () => <GitThreeTreesDiagram /> },
  { ...(m02Meta as unknown as ModuleMeta), contentMdx: GitCh02 },
  { ...(m03Meta as unknown as ModuleMeta), contentMdx: GitCh03, diagram: () => <GitRebaseVsMergeDiagram /> },
  { ...(m04Meta as unknown as ModuleMeta), contentMdx: GitCh04 },
  { ...(m05Meta as unknown as ModuleMeta), contentMdx: GitCh05, diagram: () => <GitBisectDiagram /> },
  { ...(m06Meta as unknown as ModuleMeta), contentMdx: GitCh06 },
  { ...(m07Meta as unknown as ModuleMeta), contentMdx: GitCh07, diagram: () => <GitToolsDiagram /> },
  { ...(m08Meta as unknown as ModuleMeta), contentMdx: GitCh08 },
  { ...(m09Meta as unknown as ModuleMeta), contentMdx: GitCh09 },
  { ...(m10Meta as unknown as ModuleMeta), contentMdx: GitCh10 },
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
];

export const GIT_COURSE: CourseTrack = {
  id: "git",
  number: "02",
  slug: "git",
  titleEn: "Git & GitHub (Beginner to Advanced)",
  titleMy: "Git 3-State Model, Undo, Branching/PRs, Conventional Commits, Reflog, Bisect, Internals နှင့် Security Hardening",
  referenceBook: "Pro Git (2nd Ed.) · Conventional Commits · GitHub Secure-Use · 2026 Curriculum (Tracks 1–21)",
  subtitleMy: "Git core & 3-state model မှစ၍ Undo toolbox, Merge/Rebase/Squash, GitHub Flow/GitFlow/Trunk-Based, Stash, Cherry-pick, Reflog forensic recovery, Bisect, Tags, Submodules/Worktrees, Git Internals နှင့် GPG/SSH Signing + Pre-Commit Secret Hooks အထိ 21 Tracks အပြည့်အစုံ။",
  modules,
  traces,
  labs,
  quizzes,
  mockExam: mockExamRaw as unknown as MockExam,
};
