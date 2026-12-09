import { useMemo, useState } from "react";
import type { Question } from "../../schema";
import { SectionRef } from "../../components/SectionRef";
import {
  inferCourseIdFromConceptId,
  type ProgressCourseId,
} from "../../courses/concepts";
import { useProgressStore } from "../store/progressStore";

export interface QuizEngineProps {
  questions: readonly Question[];
  title?: string;
  courseId?: ProgressCourseId;
}

const MYANMAR_DIGITS: Record<string, string> = {
  "၀": "0",
  "၁": "1",
  "၂": "2",
  "၃": "3",
  "၄": "4",
  "၅": "5",
  "၆": "6",
  "၇": "7",
  "၈": "8",
  "၉": "9",
};

function normalizeText(raw: string): string {
  return raw
    .replace(/[၀-၉]/g, (d) => MYANMAR_DIGITS[d] ?? d)
    .replace(/^\s*[\$#]\s*/, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function normalizeAnswer(answer: string | string[]): string {
  if (Array.isArray(answer)) {
    return answer.map(normalizeText).join(" -> ");
  }
  return normalizeText(answer);
}

function isTextAnswerCorrect(q: Question, rawInput: string): boolean {
  const userNorm = normalizeText(rawInput);
  if (!userNorm) return false;
  const userNoSudo = userNorm.replace(/^sudo\s+/, "");

  const candidates = [
    normalizeAnswer(q.answer),
    ...(q.acceptableAnswers ?? []).map(normalizeText),
  ];

  return candidates.some(
    (expected) => expected === userNorm || expected === userNoSudo
  );
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Fisher-Yates shuffle seeded per quiz session + question ID so MCQ and ordering
 * choices are genuinely randomized instead of always placing the correct answer first.
 */
export function shuffleOptions(
  options: readonly string[],
  seed: number
): string[] {
  const arr = [...options];
  const rand = mulberry32(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Interactive QuizEngine with randomized MCQ options, click-to-order sequences,
 * bilingual EN/MY text-fill, distractorWhyMy feedback, core/deep filter, and
 * Spaced Repetition tracking.
 */
export function QuizEngine({
  questions,
  title = "Chapter Quiz",
  courseId = "linux",
}: QuizEngineProps) {
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | "core" | "deep">("all");
  const [shuffleSeed, setShuffleSeed] = useState<number>(() =>
    Math.floor(Math.random() * 0x7fffffff)
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [orderedAnswers, setOrderedAnswers] = useState<Record<string, string[]>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const recordQuizResult = useProgressStore((s) => s.recordQuizResult);
  const quizHistory = useProgressStore((s) => s.quizHistory);
  const weakConceptIds = useMemo(() => {
    const weak = new Set<string>();
    for (const entry of Object.values(quizHistory)) {
      if (entry.lastResult !== "wrong") continue;
      const entryCourse =
        entry.courseId ??
        (entry.conceptIds[0]
          ? inferCourseIdFromConceptId(entry.conceptIds[0])
          : "linux");
      if (entryCourse !== courseId) continue;
      for (const cid of entry.conceptIds) {
        if (inferCourseIdFromConceptId(cid) === courseId) {
          weak.add(cid);
        }
      }
    }
    return Array.from(weak);
  }, [courseId, quizHistory]);

  const visibleQuestions = useMemo(() => {
    if (difficultyFilter === "all") return questions;
    return questions.filter((q) => q.difficulty === difficultyFilter);
  }, [difficultyFilter, questions]);

  const shuffledOptionsById = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const q of questions) {
      if (q.options && q.options.length > 1) {
        const qSeed = (shuffleSeed ^ hashString(q.id)) >>> 0;
        map.set(q.id, shuffleOptions(q.options, qSeed));
      }
    }
    return map;
  }, [questions, shuffleSeed]);

  const handleReshuffle = () => {
    setSelectedAnswers({});
    setOrderedAnswers({});
    setSubmitted({});
    setShuffleSeed((prev) => (prev + Math.floor(Math.random() * 999_983) + 1) >>> 0);
  };

  const handleChooseOption = (q: Question, option: string) => {
    const isCorrect =
      normalizeAnswer(option) === normalizeAnswer(q.answer);
    setSelectedAnswers((prev) => ({ ...prev, [q.id]: option }));
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));
    recordQuizResult(q.id, isCorrect, q.conceptIds, undefined, courseId);
  };

  const handleToggleOrderItem = (q: Question, option: string) => {
    setOrderedAnswers((prev) => {
      const current = prev[q.id] ?? [];
      if (current.includes(option)) {
        return { ...prev, [q.id]: current.filter((item) => item !== option) };
      }
      return { ...prev, [q.id]: [...current, option] };
    });
    setSubmitted((prev) => ({ ...prev, [q.id]: false }));
  };

  const handleResetOrder = (qId: string) => {
    setOrderedAnswers((prev) => ({ ...prev, [qId]: [] }));
    setSubmitted((prev) => ({ ...prev, [qId]: false }));
  };

  const handleOrderSubmit = (q: Question) => {
    const seq = orderedAnswers[q.id] ?? [];
    const isCorrect = normalizeAnswer(seq) === normalizeAnswer(q.answer);
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));
    recordQuizResult(q.id, isCorrect, q.conceptIds, undefined, courseId);
  };

  const handleTextSubmit = (q: Question) => {
    const val = selectedAnswers[q.id] ?? "";
    const isCorrect = isTextAnswerCorrect(q, val);
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));
    recordQuizResult(q.id, isCorrect, q.conceptIds, undefined, courseId);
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
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleReshuffle}
            title="Reset answers and randomize choice order"
          >
            Shuffle
          </button>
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
          const isSequenceOrder =
            q.type === "ordering" && Array.isArray(q.answer) && Boolean(q.options?.length);
          const displayOptions = shuffledOptionsById.get(q.id) ?? q.options ?? [];
          const picked = selectedAnswers[q.id] ?? "";
          const orderSeq = orderedAnswers[q.id] ?? [];
          const isDone = Boolean(submitted[q.id]);
          const isCorrect = isDone
            ? isSequenceOrder
              ? normalizeAnswer(orderSeq) === normalizeAnswer(q.answer)
              : q.options && q.options.length > 0
                ? normalizeAnswer(picked) === normalizeAnswer(q.answer)
                : isTextAnswerCorrect(q, picked)
            : false;
          const distractorReason =
            isDone && !isCorrect && !isSequenceOrder
              ? q.distractorWhyMy?.[picked]
              : undefined;

          return (
            <article key={q.id} className="card">
              <div className="pill-row">
                <span className="pill">#{idx + 1} · {q.type}</span>
                <span className="pill accent">{q.difficulty}</span>
                <SectionRef section={q.sectionRef} />
              </div>

              <p style={{ marginTop: 0, fontWeight: 500 }}>{q.promptMy}</p>

              {isSequenceOrder && q.options ? (
                <div>
                  <p className="scene-desc" style={{ marginBottom: 8 }}>
                    အစဉ်လိုက် 1 → {q.options.length} အတိုင်း တစ်ခုချင်း နှိပ်၍ စီပါ (ပြန်ဖြုတ်လိုလျှင် ထပ်နှိပ်ပါ)။
                  </p>
                  <div className="quiz-options">
                    {displayOptions.map((opt) => {
                      const pos = orderSeq.indexOf(opt);
                      const isPicked = pos !== -1;
                      const cls =
                        isDone && isPicked
                          ? isCorrect
                            ? "quiz-option selected-ok"
                            : "quiz-option selected-bad"
                          : isPicked
                            ? "quiz-option active-toggle"
                            : "quiz-option";
                      return (
                        <button
                          key={opt}
                          type="button"
                          className={cls}
                          onClick={() => handleToggleOrderItem(q, opt)}
                        >
                          <strong>{isPicked ? `${pos + 1}. ` : "○ "}</strong>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                    <button
                      type="button"
                      className="btn"
                      disabled={orderSeq.length !== q.options.length}
                      onClick={() => handleOrderSubmit(q)}
                    >
                      Check Order ({orderSeq.length}/{q.options.length})
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={orderSeq.length === 0}
                      onClick={() => handleResetOrder(q.id)}
                    >
                      Reset
                    </button>
                  </div>
                </div>
              ) : displayOptions.length > 0 ? (
                <div className="quiz-options">
                  {displayOptions.map((opt) => {
                    const isThisPicked = picked === opt;
                    const cls =
                      isDone && isThisPicked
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
                    onChange={(e) => {
                      setSelectedAnswers((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }));
                      if (submitted[q.id]) {
                        setSubmitted((prev) => ({ ...prev, [q.id]: false }));
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && picked.trim()) {
                        handleTextSubmit(q);
                      }
                    }}
                    placeholder="မြန်မာ သို့မဟုတ် English ဖြင့် အဖြေရိုက်ပြီး Enter နှိပ်ပါ..."
                  />
                  <button
                    type="button"
                    className="btn"
                    disabled={!picked.trim()}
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
                        အဖြေမှန်:{" "}
                        <code>
                          {Array.isArray(q.answer)
                            ? q.answer.join(" → ")
                            : q.answer}
                        </code>{" "}
                        — {q.explainMy}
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
