import { useEffect, useState } from "react";
import { MOCK_EXAMS, type ExamTask } from "../data/mockExams";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback ignored in headless/non-clipboard environments
  }
}

export function ExamsPage() {
  const [selectedExamId, setSelectedExamId] = useState<string>(MOCK_EXAMS[0].id);
  const [passedTasks, setPassedTasks] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(120 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const exam = MOCK_EXAMS.find((e) => e.id === selectedExamId) ?? MOCK_EXAMS[0];

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const totalPoints = exam.tasks.reduce((acc, t) => acc + t.points, 0);
  const earnedPoints = exam.tasks.reduce(
    (acc, t) => acc + (passedTasks[t.id] ? t.points : 0),
    0
  );
  const percent = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

  const handleCopy = (key: string, text: string) => {
    void copyText(text);
    setCopiedId(key);
    window.setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1600);
  };

  const renderTask = (task: ExamTask, index: number) => {
    const isPassed = !!passedTasks[task.id];
    const isRevealed = !!revealedSolutions[task.id];

    return (
      <article
        key={task.id}
        style={{
          border: "1px solid var(--line)",
          borderRadius: "var(--radius-md)",
          padding: "18px 20px",
          background: "var(--bg)",
          display: "grid",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <div>
            <div className="section-index">
              TASK {index + 1} · {task.id} · {task.domain}
            </div>
            <h3 style={{ margin: "4px 0 0" }}>{task.title}</h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="status-tag">{task.points} pts</span>
            <span className="status-tag">{task.risk}</span>
            <button
              type="button"
              className={`btn ${isPassed ? "" : "btn-ghost"}`}
              onClick={() =>
                setPassedTasks((prev) => ({ ...prev, [task.id]: !prev[task.id] }))
              }
            >
              {isPassed ? "✓ Marked PASS" : "Mark PASS"}
            </button>
          </div>
        </div>

        <p style={{ margin: 0 }}>{task.ticketPromptEn}</p>

        <ul style={{ margin: 0, paddingLeft: 20 }}>
          {task.requirementsEn.map((req) => (
            <li key={req}>{req}</li>
          ))}
        </ul>

        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-sm)", padding: 12, background: "var(--bg-2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <strong style={{ fontFamily: "var(--mono)", fontSize: "0.78rem" }}>
                PHASE 1 · SETUP (Run on Rocky Linux VM to stage/break task)
              </strong>
              <button
                type="button"
                className="icon-btn"
                onClick={() => handleCopy(`${task.id}-setup`, task.setupCmd)}
              >
                {copiedId === `${task.id}-setup` ? "✓ Copied" : "Copy Setup"}
              </button>
            </div>
            <pre style={{ margin: 0, overflowX: "auto" }}>
              <code>{task.setupCmd}</code>
            </pre>
          </div>

          <div style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-sm)", padding: 12, background: "var(--bg-2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <strong style={{ fontFamily: "var(--mono)", fontSize: "0.78rem" }}>
                PHASE 2 · GRADE / VERIFY (Run after you solve the ticket)
              </strong>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => handleCopy(`${task.id}-grade`, task.gradeCmd)}
                >
                  {copiedId === `${task.id}-grade` ? "✓ Copied" : "Copy Grade"}
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() =>
                    setRevealedSolutions((prev) => ({
                      ...prev,
                      [task.id]: !prev[task.id],
                    }))
                  }
                >
                  {isRevealed ? "Hide Solution" : "Reveal Official Solution"}
                </button>
              </div>
            </div>
            <pre style={{ margin: 0, overflowX: "auto" }}>
              <code>{task.gradeCmd}</code>
            </pre>
            {isRevealed ? (
              <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px dashed var(--line)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <strong style={{ fontFamily: "var(--mono)", fontSize: "0.76rem", color: "var(--accent)" }}>
                    OFFICIAL REFERENCE SOLUTION
                  </strong>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => handleCopy(`${task.id}-sol`, task.solutionCmd)}
                  >
                    {copiedId === `${task.id}-sol` ? "✓ Copied" : "Copy Solution"}
                  </button>
                </div>
                <pre style={{ margin: 0, overflowX: "auto" }}>
                  <code>{task.solutionCmd}</code>
                </pre>
              </div>
            ) : null}
          </div>

          <div style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-sm)", padding: 12, background: "var(--bg-2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <strong style={{ fontFamily: "var(--mono)", fontSize: "0.78rem" }}>
                PHASE 3 · CLEAN (Reset VM completely after grading)
              </strong>
              <button
                type="button"
                className="icon-btn"
                onClick={() => handleCopy(`${task.id}-clean`, task.cleanCmd)}
              >
                {copiedId === `${task.id}-clean` ? "✓ Copied" : "Copy Clean"}
              </button>
            </div>
            <pre style={{ margin: 0, overflowX: "auto" }}>
              <code>{task.cleanCmd}</code>
            </pre>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section className="section">
      <div className="section-index">PHASE 10 // ENGLISH CERTIFICATION MOCK EXAMS</div>
      <h1>RHCSA / LFCS Performance-Based Mock Exams (English)</h1>
      <p className="lead">
        Real Linux certification exams are conducted in English and graded strictly on live system state.
        Run each ticket&apos;s <strong>Setup</strong> script on your Rocky Linux VM, solve the problem without
        spoilers, run the <strong>Grade</strong> script, and finish with <strong>Clean</strong>.
      </p>

      <div className="chapter-tabs" role="tablist" aria-label="Mock Exam Selector">
        {MOCK_EXAMS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={exam.id === item.id}
            className={`chapter-tab${exam.id === item.id ? " active" : ""}`}
            onClick={() => {
              setSelectedExamId(item.id);
              setSecondsLeft(item.durationMinutes * 60);
              setTimerRunning(false);
            }}
          >
            {item.code}: {item.title.split("—")[1]?.trim() ?? item.title}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          padding: "14px 16px",
          border: "1px solid var(--line)",
          borderRadius: "var(--radius-md)",
          background: "var(--bg-2)",
          marginBottom: 20,
        }}
      >
        <div>
          <strong>{exam.title}</strong>
          <div style={{ fontFamily: "var(--mono)", fontSize: "0.78rem", color: "var(--fg-2)" }}>
            Target: {exam.targetDistro} · Passing Score: {exam.passPercent}%
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span className={`status-tag ${percent >= exam.passPercent ? "ok" : ""}`}>
            Score: {earnedPoints}/{totalPoints} ({percent}%)
          </span>
          <span className="status-tag">⏱ {formatTime(secondsLeft)}</span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTimerRunning((r) => !r)}
          >
            {timerRunning ? "Pause Timer" : "Start Timer"}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setTimerRunning(false);
              setSecondsLeft(exam.durationMinutes * 60);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <p style={{ marginBottom: 20 }}>{exam.overviewEn}</p>

      <div style={{ display: "grid", gap: 18 }}>
        {exam.tasks.map((task, idx) => renderTask(task, idx))}
      </div>
    </section>
  );
}
