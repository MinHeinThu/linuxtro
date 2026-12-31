import { lazy } from "react";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";
import type { CourseModule, CourseTrack } from "./types";

// Module reading material (Rule A 3-tier MDX) and machine data (Rule B).
const CicdCh01 = lazy(() => import("./cicd-book/m01/content.mdx"));
const CicdCh02 = lazy(() => import("./cicd-book/m02/content.mdx"));
const CicdCh03 = lazy(() => import("./cicd-book/m03/content.mdx"));
const CicdCh04 = lazy(() => import("./cicd-book/m04/content.mdx"));
const CicdCh05 = lazy(() => import("./cicd-book/m05/content.mdx"));
const CicdCh06 = lazy(() => import("./cicd-book/m06/content.mdx"));
const CicdCh07 = lazy(() => import("./cicd-book/m07/content.mdx"));
const CicdCh08 = lazy(() => import("./cicd-book/m08/content.mdx"));
const CicdCh09 = lazy(() => import("./cicd-book/m09/content.mdx"));
const CicdCh10 = lazy(() => import("./cicd-book/m10/content.mdx"));
const CicdCh11 = lazy(() => import("./cicd-book/m11/content.mdx"));
const CicdCh12 = lazy(() => import("./cicd-book/m12/content.mdx"));
const CicdCh13 = lazy(() => import("./cicd-book/m13/content.mdx"));
const CicdCh14 = lazy(() => import("./cicd-book/m14/content.mdx"));
const CicdCh15 = lazy(() => import("./cicd-book/m15/content.mdx"));
const CicdCh16 = lazy(() => import("./cicd-book/m16/content.mdx"));
const CicdCh17 = lazy(() => import("./cicd-book/m17/content.mdx"));
const CicdCh18 = lazy(() => import("./cicd-book/m18/content.mdx"));
const CicdCh19 = lazy(() => import("./cicd-book/m19/content.mdx"));
const CicdCh20 = lazy(() => import("./cicd-book/m20/content.mdx"));

import m01Meta from "./cicd-book/m01/meta.json";
import m02Meta from "./cicd-book/m02/meta.json";
import m03Meta from "./cicd-book/m03/meta.json";
import m04Meta from "./cicd-book/m04/meta.json";
import m05Meta from "./cicd-book/m05/meta.json";
import m06Meta from "./cicd-book/m06/meta.json";
import m07Meta from "./cicd-book/m07/meta.json";
import m08Meta from "./cicd-book/m08/meta.json";
import m09Meta from "./cicd-book/m09/meta.json";
import m10Meta from "./cicd-book/m10/meta.json";
import m11Meta from "./cicd-book/m11/meta.json";
import m12Meta from "./cicd-book/m12/meta.json";
import m13Meta from "./cicd-book/m13/meta.json";
import m14Meta from "./cicd-book/m14/meta.json";
import m15Meta from "./cicd-book/m15/meta.json";
import m16Meta from "./cicd-book/m16/meta.json";
import m17Meta from "./cicd-book/m17/meta.json";
import m18Meta from "./cicd-book/m18/meta.json";
import m19Meta from "./cicd-book/m19/meta.json";
import m20Meta from "./cicd-book/m20/meta.json";

import m01Labs from "./cicd-book/m01/labs.json";
import m02Labs from "./cicd-book/m02/labs.json";
import m03Labs from "./cicd-book/m03/labs.json";
import m04Labs from "./cicd-book/m04/labs.json";
import m05Labs from "./cicd-book/m05/labs.json";
import m06Labs from "./cicd-book/m06/labs.json";
import m07Labs from "./cicd-book/m07/labs.json";
import m08Labs from "./cicd-book/m08/labs.json";
import m09Labs from "./cicd-book/m09/labs.json";
import m10Labs from "./cicd-book/m10/labs.json";
import m11Labs from "./cicd-book/m11/labs.json";
import m12Labs from "./cicd-book/m12/labs.json";
import m13Labs from "./cicd-book/m13/labs.json";
import m14Labs from "./cicd-book/m14/labs.json";
import m15Labs from "./cicd-book/m15/labs.json";
import m16Labs from "./cicd-book/m16/labs.json";
import m17Labs from "./cicd-book/m17/labs.json";
import m18Labs from "./cicd-book/m18/labs.json";
import m19Labs from "./cicd-book/m19/labs.json";
import m20Labs from "./cicd-book/m20/labs.json";

import m01Quiz from "./cicd-book/m01/quiz.json";
import m02Quiz from "./cicd-book/m02/quiz.json";
import m03Quiz from "./cicd-book/m03/quiz.json";
import m04Quiz from "./cicd-book/m04/quiz.json";
import m05Quiz from "./cicd-book/m05/quiz.json";
import m06Quiz from "./cicd-book/m06/quiz.json";
import m07Quiz from "./cicd-book/m07/quiz.json";
import m08Quiz from "./cicd-book/m08/quiz.json";
import m09Quiz from "./cicd-book/m09/quiz.json";
import m10Quiz from "./cicd-book/m10/quiz.json";
import m11Quiz from "./cicd-book/m11/quiz.json";
import m12Quiz from "./cicd-book/m12/quiz.json";
import m13Quiz from "./cicd-book/m13/quiz.json";
import m14Quiz from "./cicd-book/m14/quiz.json";
import m15Quiz from "./cicd-book/m15/quiz.json";
import m16Quiz from "./cicd-book/m16/quiz.json";
import m17Quiz from "./cicd-book/m17/quiz.json";
import m18Quiz from "./cicd-book/m18/quiz.json";
import m19Quiz from "./cicd-book/m19/quiz.json";
import m20Quiz from "./cicd-book/m20/quiz.json";

import m01Traces from "./cicd-book/m01/traces.json";
import m02Traces from "./cicd-book/m02/traces.json";
import m03Traces from "./cicd-book/m03/traces.json";
import m04Traces from "./cicd-book/m04/traces.json";
import m05Traces from "./cicd-book/m05/traces.json";
import m06Traces from "./cicd-book/m06/traces.json";
import m07Traces from "./cicd-book/m07/traces.json";
import m08Traces from "./cicd-book/m08/traces.json";
import m09Traces from "./cicd-book/m09/traces.json";
import m10Traces from "./cicd-book/m10/traces.json";
import m11Traces from "./cicd-book/m11/traces.json";
import m12Traces from "./cicd-book/m12/traces.json";
import m13Traces from "./cicd-book/m13/traces.json";
import m14Traces from "./cicd-book/m14/traces.json";
import m15Traces from "./cicd-book/m15/traces.json";
import m16Traces from "./cicd-book/m16/traces.json";
import m17Traces from "./cicd-book/m17/traces.json";
import m18Traces from "./cicd-book/m18/traces.json";
import m19Traces from "./cicd-book/m19/traces.json";
import m20Traces from "./cicd-book/m20/traces.json";

import mockExamRaw from "./cicd-book/mock-exam.json";

type ModuleMeta = Omit<CourseModule, "contentMdx" | "diagram">;

const modules: CourseModule[] = [
  { ...(m01Meta as unknown as ModuleMeta), contentMdx: CicdCh01 },
  { ...(m02Meta as unknown as ModuleMeta), contentMdx: CicdCh02 },
  { ...(m03Meta as unknown as ModuleMeta), contentMdx: CicdCh03 },
  { ...(m04Meta as unknown as ModuleMeta), contentMdx: CicdCh04 },
  { ...(m05Meta as unknown as ModuleMeta), contentMdx: CicdCh05 },
  { ...(m06Meta as unknown as ModuleMeta), contentMdx: CicdCh06 },
  { ...(m07Meta as unknown as ModuleMeta), contentMdx: CicdCh07 },
  { ...(m08Meta as unknown as ModuleMeta), contentMdx: CicdCh08 },
  { ...(m09Meta as unknown as ModuleMeta), contentMdx: CicdCh09 },
  { ...(m10Meta as unknown as ModuleMeta), contentMdx: CicdCh10 },
  { ...(m11Meta as unknown as ModuleMeta), contentMdx: CicdCh11 },
  { ...(m12Meta as unknown as ModuleMeta), contentMdx: CicdCh12 },
  { ...(m13Meta as unknown as ModuleMeta), contentMdx: CicdCh13 },
  { ...(m14Meta as unknown as ModuleMeta), contentMdx: CicdCh14 },
  { ...(m15Meta as unknown as ModuleMeta), contentMdx: CicdCh15 },
  { ...(m16Meta as unknown as ModuleMeta), contentMdx: CicdCh16 },
  { ...(m17Meta as unknown as ModuleMeta), contentMdx: CicdCh17 },
  { ...(m18Meta as unknown as ModuleMeta), contentMdx: CicdCh18 },
  { ...(m19Meta as unknown as ModuleMeta), contentMdx: CicdCh19 },
  { ...(m20Meta as unknown as ModuleMeta), contentMdx: CicdCh20 },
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
  ...(m17Labs as unknown as Lab[]),
  ...(m18Labs as unknown as Lab[]),
  ...(m19Labs as unknown as Lab[]),
  ...(m20Labs as unknown as Lab[]),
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
  ...(m17Quiz as unknown as Question[]),
  ...(m18Quiz as unknown as Question[]),
  ...(m19Quiz as unknown as Question[]),
  ...(m20Quiz as unknown as Question[]),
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
  ...(m17Traces as unknown as CommandTrace[]),
  ...(m18Traces as unknown as CommandTrace[]),
  ...(m19Traces as unknown as CommandTrace[]),
  ...(m20Traces as unknown as CommandTrace[]),
];

export const CICD_COURSE: CourseTrack = {
  id: "cicd",
  number: "04",
  slug: "cicd",
  titleEn: "CI/CD & Supply-Chain Security (Beginner to Advanced)",
  titleMy: "CI/CD Pipelines နှင့် Supply-Chain Security (CI.1–CI.20): Interactive 2D Illustrations & Hands-On Practice",
  referenceBook: "Continuous Delivery Pipelines (Dave Farley, 1st Ed.) · SLSA v1.2 · GitHub Actions Security-by-Default",
  subtitleMy: "Day-1 Walking Skeleton နှင့် TDD မှစ၍ Build-Once Artifacts, SLSA v1.2/SBOM, Acceptance/Performance/NFR Gates, Expand-Contract Migrations, OIDC/Canary Rollouts, DORA Metrics နှင့် LMAX-Scale Hardened CI/CD အထိ လက်တွေ့ 2D ပုံများနှင့်အတူ အဆင့်ဆင့် လေ့ကျင့်ခြင်း။",
  modules,
  traces,
  labs,
  quizzes,
  mockExam: mockExamRaw as unknown as MockExam,
};
