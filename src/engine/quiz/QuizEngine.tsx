import { useMemo, useState } from "react";
import type { Question } from "../../schema";
import { SectionRef } from "../../components/SectionRef";
import { useProgressStore } from "../store/progressStore";

export interface QuizEngineProps {
  questions: readonly Question[];
  title?: string;
}

function normalizeAnswer(answer: string | string[]): string {
  if (Array.isArray(answer)) {
    return answer.join(" -> ").trim().toLowerCase();
  }
  return answer.trim().toLowerCase();
}

/**
 * Interactive QuizEngine with distractorWhyMy feedback, core/deep filter,
 * and Spaced Repetition tracking via ProgressStore (§8).
 */
export function QuizEngine({ questions, title = "Chapter Quiz" }: QuizEngineProps) {
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | "core" | "deep">("all");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const recordQuizResult = useProgressStore((s) => s.recordQuizResult);
  const quizHistory = useProgressStore((s) => s.quizHistory);
  const weakConceptIds = useMemo(() => {
    const weak = new Set<string>();
    for (const entry of Object.values(quizHistory)) {
      if (entry.lastResult === "wrong") {
        for (const cid of entry.conceptIds) {
          weak.add(cid);
        }
      }
    }
    return Array.from(weak);
  }, [quizHistory]);

  const visibleQuestions = useMemo(() => {
    if (difficultyFilter === "all") return questions;
    return questions.filter((q) => q.difficulty === difficultyFilter);
  }, [difficultyFilter, questions]);

  const handleChooseOption = (q: Question, option: string) => {
    const isCorrect =
      normalizeAnswer(option) === normalizeAnswer(q.answer);
    setSelectedAnswers((prev) => ({ ...prev, [q.id]: option }));
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));
    recordQuizResult(q.id, isCorrect, q.conceptIds);
  };

  const handleTextSubmit = (q: Question) => {
    const val = selectedAnswers[q.id] ?? "";
    const isCorrect = normalizeAnswer(val) === normalizeAnswer(q.answer);
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));
    recordQuizResult(q.id, isCorrect, q.conceptIds);
  };

  return (
    <section className="quiz-engine" aria-label={title}>
      <div className="quiz-toolbar">
        <h3 style={{ margin: 0 }}>{title}</h3>
        <div className="player-controls">
          {(["all", "core", "deep"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`btn btn-ghost${difficultyFilter === mode ? " active-toggle" : ""}`}
              onClick={() => setDifficultyFilter(mode)}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {weakConceptIds.length > 0 ? (
        <div className="callout" style={{ marginTop: 12 }}>
          <div className="callout-title">Needs Review (Weak Concepts)</div>
          <div style={{ fontFamily: "var(--mono)", fontSize: "0.82rem" }}>
            {weakConceptIds.join(", ")}
          </div>
        </div>
      ) : null}

      <div style={{ display: "grid", gap: 16, marginTop: 14 }}>
        {visibleQuestions.map((q, idx) => {
          const picked = selectedAnswers[q.id] ?? "";
          const isDone = Boolean(submitted[q.id]);
          const isCorrect =
            isDone && normalizeAnswer(picked) === normalizeAnswer(q.answer);
          const distractorReason =
            isDone && !isCorrect ? q.distractorWhyMy?.[picked] : undefined;

          return (
            <article key={q.id} className="card">
              <div className="pill-row">
                <span className="pill">#{idx + 1} · {q.type}</span>
                <span className="pill accent">{q.difficulty}</span>
                <SectionRef section={q.sectionRef} />
              </div>

              <p style={{ marginTop: 0, fontWeight: 500 }}>{q.promptMy}</p>

              {q.options && q.options.length > 0 ? (
                <div className="quiz-options">
                  {q.options.map((opt) => {
                    const isThisPicked = picked === opt;
                    const cls = isDone && isThisPicked
                      ? isCorrect
                        ? "quiz-option selected-ok"
                        : "quiz-option selected-bad"
                      : "quiz-option";
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={cls}
                        onClick={() => handleChooseOption(q, opt)}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  <input
                    type="text"
                    className="lab-input"
                    aria-label={`Answer for ${q.id}`}
                    value={picked}
                    onChange={(e) =>
                      setSelectedAnswers((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }))
                    }
                    placeholder="အဖြေရိုက်ထည့်ပါ..."
                  />
                  <button
                    type="button"
                    className="btn"
                    onClick={() => handleTextSubmit(q)}
                  >
                    Check
                  </button>
                </div>
              )}

              {isDone ? (
                <div
                  role="status"
                  style={{
                    fontSize: "0.92rem",
                    color: isCorrect ? "var(--ok)" : "var(--danger)",
                  }}
                >
                  {isCorrect ? (
                    <div>✓ မှန်ပါသည် — {q.explainMy}</div>
                  ) : (
                    <div>
                      ✗ မှားပါသည်
                      {distractorReason ? ` — ${distractorReason}` : ""}
                      <div style={{ color: "var(--fg-2)", marginTop: 4 }}>
                        အဖြေမှန်: {q.explainMy}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
