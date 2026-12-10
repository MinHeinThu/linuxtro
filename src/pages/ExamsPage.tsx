import { useSearchParams } from "react-router-dom";
import { COURSE_MOCK_EXAMS } from "../courses";
import { MOCK_EXAMS } from "../data/mockExams";
import { LegacyExamsPage } from "./LegacyExamsPage";
import { PracticalExamsPage } from "./PracticalExamsPage";

const LEGACY_EXAM_IDS = new Set(
  [...MOCK_EXAMS, ...COURSE_MOCK_EXAMS].map((exam) => exam.id)
);

/**
 * Route-level exam switch.
 *
 * - `?mode=practical` (default) → new hands-on PracticalExamEngine.
 * - `?mode=legacy` or a legacy `?exam=exam-1` link → old blind mock exam UI.
 * - `?exam=<practical-id>` without mode → practical detail.
 *
 * The legacy path exists only during migration; it is removed once every
 * course is migrated (AGENTS.md v4 §8.8).
 */
export function ExamsPage() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode");

  if (mode === "legacy") return <LegacyExamsPage />;
  if (mode === "practical") return <PracticalExamsPage />;

  const examId = searchParams.get("exam");
  if (examId && LEGACY_EXAM_IDS.has(examId)) return <LegacyExamsPage />;

  return <PracticalExamsPage />;
}
