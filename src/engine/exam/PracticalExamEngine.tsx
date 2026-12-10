import { useEffect, useMemo, useState } from "react";
import type { ExamMilestone, PracticalExam } from "../../schema";
import { useProgressStore } from "../store/progressStore";
import {
  evaluateMilestone,
  scoreExam,
  type ExamGateInput,
  type MilestoneEvaluation,
} from "./ExamEvaluator";

export interface PracticalExamEngineProps {
  exam: PracticalExam;
}

function copyText(text: string): void {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(text);
  }
}

/**
 * Unguided, performance-based exam engine (§3 Rule C).
 *
 * - The learner receives a broken system state and a ticket-style objective.
 * - The learner repairs the VM independently, then pastes the end-state evidence
 *   produced by the milestone's `verifyCmd`.
 * - Milestones unlock strictly in order; milestone N+1 stays locked until N's
 *   end-state gates pass.
 * - No multiple-choice options and no solution commands are ever rendered.
 */
export function PracticalExamEngine({ exam }: PracticalExamEngineProps) {
  const recordExamStart = useProgressStore((state) => state.recordExamStart);
  const recordExamResult = useProgressStore((state) => state.recordExamResult);
  const [inputs, setInputs] = useState<Record<string, ExamGateInput>>({});
  const [evaluations, setEvaluations] = useState<
    Record<string, MilestoneEvaluation>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    recordExamStart(exam.id);
  }, [exam.id, recordExamStart]);

  const passedMilestoneIds = useMemo(
    () =>
      exam.milestones
        .filter((m) => evaluations[m.id]?.passed)
        .map((m) => m.id),
    [exam.milestones, evaluations]
  );

  const activeIndex = exam.milestones.findIndex(
    (m) => !evaluations[m.id]?.passed
  );
  const score = scoreExam(exam, passedMilestoneIds);
  const allPassed = activeIndex === -1;

  const setInput = (milestoneId: string, patch: Partial<ExamGateInput>) => {
    setInputs((prev) => ({
      ...prev,
      [milestoneId]: { ...prev[milestoneId], ...patch },
    }));
  };

  const handleVerify = (milestone: ExamMilestone) => {
    const evaluation = evaluateMilestone(milestone, inputs[milestone.id] ?? {});
    setEvaluations((prev) => ({ ...prev, [milestone.id]: evaluation }));
  };

  const handleCopy = (key: string, text: string) => {
    copyText(text);
    setCopiedKey(key);
    if (typeof window !== "undefined") {
      window.setTimeout(
        () => setCopiedKey((cur) => (cur === key ? null : cur)),
        1200
      );
    }
  };

  const renderMilestone = (milestone: ExamMilestone, index: number) => {
    const locked = activeIndex !== -1 && index > activeIndex;
    const evaluation = evaluations[milestone.id];
    const input = inputs[milestone.id] ?? {};

    if (locked) {
      return (
        <article
          key={milestone.id}
          className="card lab-step-card"
          data-testid="exam-milestone-locked"
          style={{ opacity: 0.55 }}
        >
          <div className="pill-row">
            <span className="pill">MILESTONE {index + 1} · {milestone.id}</span>
            <span className="pill warn">🔒 locked</span>
          </div>
          <h3>{milestone.titleMy}</h3>
          <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--fg-2)" }}>
            ယခင် milestone ၏ end-state gates အောင်မြင်ပြီးမှသာ ဤ milestone ကို ဖွင့်မည်။
          </p>
        </article>
      );
    }

    return (
      <article key={milestone.id} className="card lab-step-card">
        <div className="pill-row">
          <span className="pill accent">MILESTONE {index + 1} · {milestone.id}</span>
          <span className="pill">{milestone.points} pts</span>
          <span
            className={`pill ${
              milestone.risk === "safe"
                ? "ok"
                : milestone.risk === "modifies-files"
                  ? "warn"
                  : "danger"
            }`}
          >
            risk: {milestone.risk}
          </span>
          <span className="pill">runAs: {milestone.runAs}</span>
          {evaluation?.passed ? <span className="pill ok">✓ gate passed</span> : null}
        </div>

        <h3>{milestone.titleMy}</h3>

        <p style={{ marginTop: 0 }}>
          <strong>Ticket objective:</strong> {milestone.objectiveMy}
        </p>
        <p style={{ marginTop: 0, fontSize: "0.9rem", color: "var(--fg-2)" }}>
          <strong>Broken state:</strong> {milestone.brokenStateMy}
        </p>

        <div style={{ display: "grid", gap: 8 }}>
          <div>
            <div style={{ fontFamily: "var(--mono)", fontSize: "0.76rem", color: "var(--accent)", marginBottom: 4 }}>
              BROKEN STATE SETUP (run once on your disposable VM)
            </div>
            <div className="code-line">
              <code>
                $ {milestone.setupCmd}
              </code>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => handleCopy(`${milestone.id}-setup`, milestone.setupCmd)}
              >
                {copiedKey === `${milestone.id}-setup` ? "Copied" : "Copy Setup"}
              </button>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: "var(--mono)", fontSize: "0.76rem", color: "var(--accent)", marginBottom: 4 }}>
              END-STATE CHECK (run after repairing, then paste the output)
            </div>
            <div className="code-line">
              <code>
                {milestone.runAs === "root" ? "#" : "$"} {milestone.verifyCmd}
              </code>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => handleCopy(`${milestone.id}-verify`, milestone.verifyCmd)}
              >
                {copiedKey === `${milestone.id}-verify` ? "Copied" : "Copy Check"}
              </button>
            </div>
          </div>
        </div>

        <textarea
          className="terminal-input"
          style={{ marginTop: 12 }}
          data-testid={`exam-evidence-${milestone.id}`}
          value={input.output ?? ""}
          onChange={(e) => setInput(milestone.id, { output: e.target.value })}
          placeholder="Run the end-state check on your VM and paste the raw output here..."
        />

        <div className="card-footer">
          <label
            style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "var(--mono)", fontSize: "0.78rem" }}
          >
            exit code:
            <input
              type="text"
              className="lab-input"
              style={{ maxWidth: 80 }}
              data-testid={`exam-exit-code-${milestone.id}`}
              value={input.exitCode ?? ""}
              onChange={(e) => setInput(milestone.id, { exitCode: e.target.value })}
              placeholder="0"
            />
          </label>
          <button
            type="button"
            className="btn"
            onClick={() => handleVerify(milestone)}
          >
            Verify End State
          </button>
        </div>

        {evaluation ? (
          <div
            role="status"
            style={{
              marginTop: 10,
              color: evaluation.passed ? "var(--ok)" : "var(--warn)",
              display: "grid",
              gap: 4,
            }}
          >
            {evaluation.passed ? (
              <>
                <strong>✓ Milestone end-state verified ({milestone.points} pts).</strong>
                {evaluation.results.map((r) => (
                  <div key={r.gateId} style={{ fontSize: "0.88rem" }}>
                    {r.labelMy}: {r.passTraceMy}
                  </div>
                ))}
              </>
            ) : (
              <>
                <strong>✗ End-state check failed — fix the system and re-verify.</strong>
                {evaluation.results
                  .filter((r) => !r.passed)
                  .map((r) => (
                    <div key={r.gateId} style={{ fontSize: "0.88rem" }}>
                      {r.labelMy}: {r.failHintMy}
                    </div>
                  ))}
              </>
            )}
          </div>
        ) : null}

        {milestone.cleanup.length > 0 ? (
          <div className="card-footer" style={{ marginTop: 10 }}>
            <span style={{ fontFamily: "var(--mono)", fontSize: "0.76rem", color: "var(--fg-2)" }}>
              CLEAN: {milestone.cleanup.join(" && ")}
            </span>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() =>
                handleCopy(`${milestone.id}-clean`, milestone.cleanup.join(" && "))
              }
            >
              {copiedKey === `${milestone.id}-clean` ? "Copied" : "Copy Clean"}
            </button>
          </div>
        ) : null}
      </article>
    );
  };

  return (
    <section className="lab-runner" aria-label={exam.titleEn}>
      <div className="pill-row">
        <span className="pill accent">{exam.code}</span>
        <span className="pill">{exam.durationMinutes} min</span>
        <span className="pill">pass ≥ {exam.passPercent}%</span>
        <span className="pill">{exam.targetDistro}</span>
        <span className="pill danger">PRACTICAL · NO MCQ</span>
      </div>

      <h1>{exam.titleMy}</h1>
      <p className="lead">{exam.overviewMy}</p>

      <div className="callout warning">
        <div className="callout-title">Broken System State</div>
        <p style={{ margin: "4px 0 8px" }}>{exam.brokenStateMy}</p>
        {exam.safetyNoteMy ? (
          <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--fg-2)" }}>
            {exam.safetyNoteMy}
          </p>
        ) : null}
        <div className="code-line" style={{ marginTop: 10 }}>
          <code>$ {exam.setupCmd}</code>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => handleCopy("exam-setup", exam.setupCmd)}
          >
            {copiedKey === "exam-setup" ? "Copied" : "Copy Exam Setup"}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gap: 16 }}>
        {exam.milestones.map((milestone, index) =>
          renderMilestone(milestone, index)
        )}
      </div>

      <div
        className="card"
        style={{ marginTop: 22, display: "grid", gap: 10 }}
        data-testid="exam-score-panel"
      >
        <div className="pill-row" style={{ marginBottom: 0 }}>
          <span className="pill accent">
            milestones passed: {passedMilestoneIds.length}/{exam.milestones.length}
          </span>
          <span className="pill">
            earned: {score.earnedPoints}/{score.totalPoints}
          </span>
          {submitted ? (
            <span className={`pill ${score.passed ? "ok" : "danger"}`}>
              {score.percent}% — {score.passed ? "PASS" : "BELOW THRESHOLD"}
            </span>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setSubmitted(true);
              recordExamResult(exam.id, score.percent, score.passed);
            }}
          >
            Submit &amp; Grade Exam
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setEvaluations({});
              setInputs({});
              setSubmitted(false);
            }}
          >
            Reset Attempt
          </button>
          {exam.cleanup.length > 0 ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => handleCopy("exam-clean", exam.cleanup.join(" && "))}
            >
              {copiedKey === "exam-clean" ? "Copied" : "Copy Exam Clean"}
            </button>
          ) : null}
        </div>
        {!allPassed ? (
          <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--fg-2)" }}>
            Milestone အားလုံး မအောင်မြင်သေးပါ။ ယခု Submit လုပ်ပါက အောင်မြင်ပြီးသော
            milestone များ၏ အမှတ်ကိုသာ ရမည် — စစ်ပြီးသော end-state အားလုံးကို
            ပြန်စစ်နိုင်သေးသည်။
          </p>
        ) : null}
      </div>
    </section>
  );
}
