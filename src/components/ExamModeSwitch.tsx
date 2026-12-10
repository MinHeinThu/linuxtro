import { Link } from "react-router-dom";
import { COURSE_MOCK_EXAMS } from "../courses";
import { PRACTICAL_EXAMS } from "../courses/exams";
import { MOCK_EXAMS } from "../data/mockExams";

export type ExamMode = "practical" | "legacy";

/**
 * Shared mode switch between the new hands-on practical exams and the
 * pre-migration blind mock exams. Design follows the existing pill/button
 * language; no new visual system.
 */
export function ExamModeSwitch({ mode }: { mode: ExamMode }) {
  const legacyCount = MOCK_EXAMS.length + COURSE_MOCK_EXAMS.length;
  return (
    <div
      className="pill-row"
      style={{ marginBottom: 16, alignItems: "center" }}
      role="navigation"
      aria-label="Exam type"
    >
      <Link
        to="/exams?mode=practical"
        className={`btn btn-sm${mode === "practical" ? "" : " btn-ghost"}`}
        aria-current={mode === "practical" ? "page" : undefined}
      >
        Practical exams ({PRACTICAL_EXAMS.length})
      </Link>
      <Link
        to="/exams?mode=legacy"
        className={`btn btn-sm${mode === "legacy" ? "" : " btn-ghost"}`}
        aria-current={mode === "legacy" ? "page" : undefined}
      >
        Legacy blind mock exams ({legacyCount})
      </Link>
      <span style={{ fontSize: "0.82rem", color: "var(--fg-2)" }}>
        လက်တွေ့ practical exams သည် book-first လမ်းကြောင်းအသစ်ဖြစ်ပြီး legacy exams များကို migration ကာလအတွင်း ဆက်လက်ထားရှိထားသည်။
      </span>
    </div>
  );
}
