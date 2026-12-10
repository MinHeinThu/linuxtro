import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExamModeSwitch } from "../components/ExamModeSwitch";
import { COURSE_MANIFESTS } from "../curriculum";
import { getPracticalExams, PRACTICAL_EXAMS } from "../courses/exams";
import { PracticalExamEngine } from "../engine/exam";

/**
 * Practical exam browser (AGENTS.md v4 §5.5).
 *
 * Phase 0: lists the per-course `exams.json` exams and renders the new
 * unguided PracticalExamEngine. Legacy blind mock exams remain available
 * through the mode switch until each course is migrated.
 */
export function PracticalExamsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const courseFilter = searchParams.get("course") ?? "";
  const requestedExamId = searchParams.get("exam") ?? "";

  const exams = useMemo(
    () =>
      courseFilter ? getPracticalExams(courseFilter) : PRACTICAL_EXAMS,
    [courseFilter]
  );

  const findExam = (value: string) =>
    exams.find((exam) => exam.id === value || exam.code === value);

  const firstExamId = exams[0]?.id ?? "";
  const initialExamId = findExam(requestedExamId)?.id ?? firstExamId;
  const [selectedExamId, setSelectedExamId] = useState(initialExamId);

  useEffect(() => {
    const next = findExam(requestedExamId)?.id ?? firstExamId;
    setSelectedExamId(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedExamId, firstExamId, exams]);

  const selectedExam =
    exams.find((exam) => exam.id === selectedExamId) ?? exams[0];

  const courseTitle = (courseId: string): string =>
    COURSE_MANIFESTS.find((manifest) => manifest.id === courseId)?.titleEn ??
    courseId;

  const selectCourse = (courseId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("mode", "practical");
    if (courseId) next.set("course", courseId);
    else next.delete("course");
    next.delete("exam");
    setSearchParams(next, { replace: true });
  };

  const selectExam = (examId: string) => {
    setSelectedExamId(examId);
    const next = new URLSearchParams(searchParams);
    next.set("mode", "practical");
    if (courseFilter) next.set("course", courseFilter);
    else next.delete("course");
    next.set("exam", examId);
    setSearchParams(next, { replace: true });
  };

  return (
    <section className="section">
      <div className="section-index">
        PRACTICAL PERFORMANCE EXAMS // BOOK-FIRST
      </div>
      <ExamModeSwitch mode="practical" />
      <h1>Hands-On Practical Exams</h1>
      <p className="lead">
        ဤစာမျက်နှာရှိ exam များသည် multiple-choice မဟုတ်ပါ။ သင့်အား ပျက်နေသော
        system state တစ်ခုပေးပြီး ticket objective များကို ကိုယ်တိုင်ဖြေရှင်းစေကာ
        end-state gate များဖြင့်သာ အမှတ်ပေးပါသည်။ Linux exam များသည်
        RHCSA/RHCE အဆင့်ရှိ လက်တွေ့ exam များဖြစ်ပြီး အခြား course များသည်
        hands-on ဦးစားပေး exam များဖြစ်သည်။
      </p>

      <div className="pill-row">
        <span className="pill accent">{PRACTICAL_EXAMS.length} practical exams</span>
        <span className="pill">No MCQ</span>
        <span className="pill">End-state grading</span>
        <span className="pill">Burmese + English technical terms</span>
      </div>

      <h2>Courses</h2>
      <div
        style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}
        role="group"
        aria-label="Filter practical exams by course"
      >
        <button
          type="button"
          className={`btn btn-sm${courseFilter === "" ? "" : " btn-ghost"}`}
          onClick={() => selectCourse("")}
        >
          All ({PRACTICAL_EXAMS.length})
        </button>
        {COURSE_MANIFESTS.map((manifest) => {
          const count = getPracticalExams(manifest.id).length;
          const active = courseFilter === manifest.id;
          return (
            <button
              key={manifest.id}
              type="button"
              className={`btn btn-sm${active ? "" : " btn-ghost"}`}
              onClick={() => selectCourse(manifest.id)}
              title={`${manifest.number}. ${manifest.titleEn}`}
            >
              {manifest.number}. {manifest.titleEn.split(" (")[0]} ({count})
            </button>
          );
        })}
      </div>

      {exams.length === 0 ? (
        <div className="callout">
          <div className="callout-title">No practical exams yet</div>
          <p style={{ margin: 0 }}>
            {courseFilter
              ? `${courseTitle(courseFilter)} အတွက် practical exams ကို သက်ဆိုင်ရာ migration phase တွင် ထည့်သွင်းမည်။`
              : "Practical exams များ မတွေ့ရသေးပါ။"}
          </p>
        </div>
      ) : (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
              gap: 10,
              marginBottom: 20,
            }}
          >
            {exams.map((exam) => {
              const active = exam.id === selectedExam?.id;
              return (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => selectExam(exam.id)}
                  aria-pressed={active}
                  style={{
                    textAlign: "left",
                    cursor: "pointer",
                    border: `1px solid ${active ? "var(--accent)" : "var(--line)"}`,
                    borderRadius: "var(--radius-sm)",
                    padding: "12px 14px",
                    background: active ? "var(--bg-2)" : "var(--bg)",
                    color: "var(--fg)",
                    display: "grid",
                    gap: 4,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--mono)",
                      fontSize: "0.72rem",
                      color: active ? "var(--accent)" : "var(--fg-2)",
                    }}
                  >
                    {exam.code} · {courseTitle(exam.courseId)}
                  </span>
                  <strong style={{ fontSize: "0.95rem" }}>{exam.titleMy}</strong>
                  <span style={{ fontSize: "0.8rem", color: "var(--fg-2)" }}>
                    {exam.titleEn}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--mono)",
                      fontSize: "0.72rem",
                      color: "var(--fg-2)",
                    }}
                  >
                    {exam.durationMinutes} min · {exam.milestones.length} milestones
                    · pass {exam.passPercent}%
                  </span>
                </button>
              );
            })}
          </div>

          {selectedExam ? (
            <PracticalExamEngine key={selectedExam.id} exam={selectedExam} />
          ) : null}
        </>
      )}
    </section>
  );
}
