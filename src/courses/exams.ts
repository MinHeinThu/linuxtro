import { ExamsFile, type PracticalExam } from "../schema";
import awsRaw from "./aws-book/exams.json";
import capstoneRaw from "./capstone-book/exams.json";
import cicdRaw from "./cicd-book/exams.json";
import dockerRaw from "./docker-book/exams.json";
import gitRaw from "./git-book/exams.json";
import goRaw from "./go-book/exams.json";
import iacRaw from "./iac-book/exams.json";
import k8sRaw from "./k8s-book/exams.json";
import linuxRaw from "./linux-book/exams.json";
import sreRaw from "./sre-book/exams.json";

/**
 * Standalone practical exam registry (AGENTS.md v4 §5).
 *
 * Phase 0: exams are loaded from the per-course `exams.json` files and wired
 * into the UI. Their 2-milestone payloads are legacy content; the audit
 * marks them as TODO until each course is migrated to ≥3 milestones.
 */
const RAW_EXAMS: readonly unknown[] = [
  linuxRaw,
  gitRaw,
  dockerRaw,
  cicdRaw,
  awsRaw,
  iacRaw,
  k8sRaw,
  sreRaw,
  goRaw,
  capstoneRaw,
];

function parseExamFile(raw: unknown, index: number): PracticalExam[] {
  const parsed = ExamsFile.safeParse(raw);
  if (!parsed.success) {
    throw new Error(
      `Invalid practical exam file at index ${index}: ${parsed.error.message}`
    );
  }
  return parsed.data;
}

export const PRACTICAL_EXAMS: readonly PracticalExam[] = RAW_EXAMS.flatMap(
  parseExamFile
);

export const PRACTICAL_EXAMS_BY_COURSE: ReadonlyMap<
  string,
  readonly PracticalExam[]
> = new Map(
  [...new Set(PRACTICAL_EXAMS.map((exam) => exam.courseId))].map((courseId) => [
    courseId,
    PRACTICAL_EXAMS.filter((exam) => exam.courseId === courseId),
  ])
);

export function getPracticalExams(courseId: string): readonly PracticalExam[] {
  return PRACTICAL_EXAMS_BY_COURSE.get(courseId) ?? [];
}

export function getPracticalExam(
  examIdOrCode: string
): PracticalExam | undefined {
  return PRACTICAL_EXAMS.find(
    (exam) => exam.id === examIdOrCode || exam.code === examIdOrCode
  );
}

export const PRACTICAL_EXAM_COUNT = PRACTICAL_EXAMS.length;
