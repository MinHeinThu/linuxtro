import { lazy } from "react";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";
import type { CourseModule, CourseTrack } from "./types";

// Module reading material (Pro Git book-first chapters with inline 2D illustrations & TryAlong steps).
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

import mockExamRaw from "./git-book/mock-exam.json";

type ModuleMeta = Omit<CourseModule, "contentMdx" | "diagram">;

const modules: CourseModule[] = [
  { ...(m01Meta as unknown as ModuleMeta), contentMdx: GitCh01 },
  { ...(m02Meta as unknown as ModuleMeta), contentMdx: GitCh02 },
  { ...(m03Meta as unknown as ModuleMeta), contentMdx: GitCh03 },
  { ...(m04Meta as unknown as ModuleMeta), contentMdx: GitCh04 },
  { ...(m05Meta as unknown as ModuleMeta), contentMdx: GitCh05 },
  { ...(m06Meta as unknown as ModuleMeta), contentMdx: GitCh06 },
  { ...(m07Meta as unknown as ModuleMeta), contentMdx: GitCh07 },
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
  titleMy: "Pro Git လက်တွေ့လေ့ကျင့်ခန်းများနှင့် 2D ပုံပြသင်ခန်းစာများ — G.1 မှ G.10 အထိ",
  referenceBook: "Pro Git (2nd Ed.) · Ch 1–10 Interactive 2D Illustrated Walkthroughs & Practice Labs",
  subtitleMy: "Git install & live practice repo စဖွင့်ခြင်းမှစ၍ 3-State Model, Undo, Branching/Merging/Rebasing, Bare Servers, Distributed PR Workflows, GitHub, Stash/Reset/Reflog/Bisect, Hooks, Migration နှင့် Git Internals အထိ 2D step-by-step ပုံများနှင့် တစ်ဆင့်ချင်း ကိုယ်တိုင် run လေ့လာနိုင်သော သင်ခန်းစာများ။",
  modules,
  traces,
  labs,
  quizzes,
  mockExam: mockExamRaw as unknown as MockExam,
};
