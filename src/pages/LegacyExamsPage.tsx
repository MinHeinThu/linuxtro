import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExamModeSwitch } from "../components/ExamModeSwitch";
import { COURSE_MOCK_EXAMS } from "../courses";
import { MOCK_EXAMS, type ExamTask } from "../data/mockExams";

const ALL_EXAMS = [...MOCK_EXAMS, ...COURSE_MOCK_EXAMS];

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Ignore clipboard unavailability in restricted/headless contexts
  }
}

export function LegacyExamsPage() {
  const [searchParams] = useSearchParams();
  const initialExamId = searchParams.get("exam") ?? ALL_EXAMS[0].id;
  const [selectedExamId, setSelectedExamId] = useState<string>(initialExamId);
  const [examFinished, setExamFinished] = useState<boolean>(false);
  const [gradeOutput, setGradeOutput] = useState<string>("");
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(120 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const exam = ALL_EXAMS.find((e) => e.id === selectedExamId) ?? ALL_EXAMS[0];

  useEffect(() => {
    const q = searchParams.get("exam");
    if (q && ALL_EXAMS.some((e) => e.id === q)) {
      const target = ALL_EXAMS.find((e) => e.id === q)!;
      setSelectedExamId(target.id);
      setExamFinished(false);
      setGradeOutput("");
      setRevealedSolutions({});
      setSecondsLeft(target.durationMinutes * 60);
      setTimerRunning(false);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const fullSetupScript = useMemo(() => {
    const lines = [
      `# === ${exam.code}: FULL EXAM SETUP (Run once on Rocky Linux VM) ===`,
      ...exam.tasks.map((t) => `# --- ${t.id}: ${t.title} ---\n${t.setupCmd}`),
      `echo "=== ${exam.code} ENVIRONMENT READY ==="`,
    ];
    return lines.join("\n\n");
  }, [exam]);

  const fullGraderScript = useMemo(() => {
    const lines = [
      `# === ${exam.code}: FINAL EXAM GRADER (Run ONLY after finishing all tickets) ===`,
      ...exam.tasks.map((t) => t.gradeCmd),
    ];
    return lines.join("\n");
  }, [exam]);

  const fullCleanScript = useMemo(() => {
    const lines = [
      `# === ${exam.code}: FULL EXAM CLEANUP (Reset VM completely) ===`,
      ...exam.tasks.map((t) => `# --- Clean ${t.id} ---\n${t.cleanCmd}`),
      `echo "=== ${exam.code} CLEANED ==="`,
    ];
    return lines.join("\n\n");
  }, [exam]);

  const totalPoints = exam.tasks.reduce((acc, t) => acc + t.points, 0);

  const parsedResults = useMemo(() => {
    const map: Record<string, "pass" | "fail" | "pending"> = {};
    for (const t of exam.tasks) {
      if (gradeOutput.includes(`PASS: ${t.id}`)) {
        map[t.id] = "pass";
      } else if (gradeOutput.includes(`FAIL: ${t.id}`)) {
        map[t.id] = "fail";
      } else {
        map[t.id] = "pending";
      }
    }
    return map;
  }, [exam.tasks, gradeOutput]);

  const parsedDiagnostics = useMemo(() => {
    const map: Record<string, string> = {};
    const lines = gradeOutput.split(/\r?\n/);
    for (const t of exam.tasks) {
      const failLine = lines.find((l) => l.includes(`FAIL: ${t.id}`));
      if (failLine) {
        map[t.id] = failLine.trim();
      }
    }
    return map;
  }, [exam.tasks, gradeOutput]);

  const hasSystemLevelTasks = exam.tasks.some(
    (t) => t.risk === "needs-root" || t.risk === "loop-device-only"
  );
  const earnedPoints = exam.tasks.reduce(
    (acc, t) => acc + (parsedResults[t.id] === "pass" ? t.points : 0),
    0
  );
  const percent = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

  const handleCopy = (key: string, text: string) => {
    void copyText(text);
    setCopiedId(key);
    window.setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1600);
  };

  const renderTask = (task: ExamTask, index: number) => {
    const status = parsedResults[task.id];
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
              TICKET {index + 1} · {task.id} · {task.domain}
            </div>
            <h3 style={{ margin: "4px 0 0" }}>{task.title}</h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="status-tag">{task.points} pts</span>
            <span className="status-tag">{task.risk}</span>
            {examFinished && status !== "pending" ? (
              <span className={`status-tag ${status === "pass" ? "ok" : "danger"}`}>
                {status === "pass" ? "PASS" : "FAIL"}
              </span>
            ) : null}
          </div>
        </div>

        <p style={{ margin: 0 }}>{task.ticketPromptEn}</p>

        <ul style={{ margin: 0, paddingLeft: 20 }}>
          {task.requirementsEn.map((req) => (
            <li key={req}>{req}</li>
          ))}
        </ul>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => handleCopy(`${task.id}-setup`, task.setupCmd)}
          >
            {copiedId === `${task.id}-setup` ? "✓ Setup Copied" : "Copy Ticket Setup"}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => handleCopy(`${task.id}-clean`, task.cleanCmd)}
          >
            {copiedId === `${task.id}-clean` ? "✓ Clean Copied" : "Copy Ticket Clean"}
          </button>
          {examFinished ? (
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
              {isRevealed ? "Hide Reference Solution" : "Reveal Reference Solution"}
            </button>
          ) : null}
        </div>

        {examFinished && status === "fail" && parsedDiagnostics[task.id] ? (
          <div
            className="callout warning"
            style={{ margin: 0, fontFamily: "var(--mono)", fontSize: "0.82rem" }}
          >
            <strong>Grader Diagnostic:</strong> {parsedDiagnostics[task.id]}
          </div>
        ) : null}

        {examFinished && isRevealed ? (
          <div
            style={{
              border: "1px solid var(--line)",
              borderRadius: "var(--radius-sm)",
              padding: 12,
              background: "var(--bg-2)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <strong style={{ fontFamily: "var(--mono)", fontSize: "0.76rem", color: "var(--accent)" }}>
                OFFICIAL REFERENCE SOLUTION ({task.id})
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
      </article>
    );
  };

  return (
    <section className="section">
      <div className="section-index">BLIND CERTIFICATION MOCK EXAMS // {exam.code}</div>
      <ExamModeSwitch mode="legacy" />
      <h1>Performance-Based Mock Exam (Legacy · English)</h1>
      <p className="lead">
        True certification exam simulation: no per-task grading hints or solution spoilers while you work.
        Run <strong>Copy Full Exam Setup</strong> on your Rocky Linux VM, solve all {exam.tasks.length} tickets independently,
        then click <strong>Finish &amp; Grade Exam</strong> at the end. Use the left sidebar to switch exams.
      </p>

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
          marginBottom: 16,
        }}
      >
        <div>
          <strong>{exam.title}</strong>
          <div style={{ fontFamily: "var(--mono)", fontSize: "0.78rem", color: "var(--fg-2)" }}>
            Target: {exam.targetDistro} · Passing Score: {exam.passPercent}% · Blind Exam Mode
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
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
            Reset Timer
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => handleCopy(`${exam.id}-full-setup`, fullSetupScript)}
          >
            {copiedId === `${exam.id}-full-setup` ? "✓ Full Setup Copied" : "Copy Full Exam Setup"}
          </button>
        </div>
      </div>

      <p style={{ marginBottom: 16 }}>{exam.overviewEn}</p>

      {hasSystemLevelTasks ? (
        <div className="callout warning" style={{ marginBottom: 20 }}>
          <div className="callout-title">Disposable VM Safety Notice</div>
          <p style={{ margin: 0 }}>
            This exam includes tasks requiring <code>needs-root</code> or{" "}
            <code>loop-device-only</code> system-level operations (LVM, systemd,
            firewalld, SELinux, or <code>/etc/hosts</code>). Run setup, grading,
            and cleanup exclusively inside a disposable Rocky Linux VM or
            isolated lab environment—never on a production host.
          </p>
        </div>
      ) : null}

      <div style={{ display: "grid", gap: 18 }}>
        {exam.tasks.map((task, idx) => renderTask(task, idx))}
      </div>

      <div
        style={{
          marginTop: 28,
          padding: "18px 20px",
          border: "1px solid var(--line)",
          borderRadius: "var(--radius-md)",
          background: "var(--bg-2)",
          display: "grid",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div className="section-index">END-OF-EXAM SUBMISSION &amp; AUTO-GRADING</div>
            <h2 style={{ margin: "4px 0 0" }}>
              {examFinished
                ? `Final Score: ${earnedPoints}/${totalPoints} (${percent}%) — ${
                    gradeOutput.trim()
                      ? percent >= exam.passPercent
                        ? "CERTIFICATION PASS"
                        : "BELOW PASSING THRESHOLD"
                      : "Awaiting Grader Output"
                  }`
                : "Finished all 6 tickets?"}
            </h2>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setTimerRunning(false);
                setExamFinished((f) => !f);
              }}
            >
              {examFinished ? "Return to Blind Exam Mode" : "Finish & Grade Exam"}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => handleCopy(`${exam.id}-full-clean`, fullCleanScript)}
            >
              {copiedId === `${exam.id}-full-clean` ? "✓ Full Clean Copied" : "Copy Full Exam Clean"}
            </button>
          </div>
        </div>

        {examFinished ? (
          <div style={{ display: "grid", gap: 12 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <strong style={{ fontFamily: "var(--mono)", fontSize: "0.78rem" }}>
                  1. RUN THIS FINAL GRADER SCRIPT ON YOUR ROCKY LINUX VM:
                </strong>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => handleCopy(`${exam.id}-full-grader`, fullGraderScript)}
                >
                  {copiedId === `${exam.id}-full-grader` ? "✓ Grader Copied" : "Copy Grader Script"}
                </button>
              </div>
              <pre style={{ margin: 0, overflowX: "auto", padding: 12, borderRadius: "var(--radius-sm)", border: "1px solid var(--line)", background: "var(--bg)" }}>
                <code>{fullGraderScript}</code>
              </pre>
            </div>

            <div>
              <label
                htmlFor="exam-grade-output"
                style={{ display: "block", fontFamily: "var(--mono)", fontSize: "0.78rem", fontWeight: 600, marginBottom: 6 }}
              >
                2. PASTE GRADER OUTPUT HERE TO AUTO-CALCULATE SCORE (AND REVEAL SOLUTIONS ABOVE):
              </label>
              <textarea
                id="exam-grade-output"
                rows={5}
                value={gradeOutput}
                onChange={(e) => setGradeOutput(e.target.value)}
                placeholder="Paste the PASS/FAIL output from your Rocky Linux terminal here..."
                style={{
                  width: "100%",
                  fontFamily: "var(--mono)",
                  fontSize: "0.82rem",
                  padding: 10,
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--line)",
                  background: "var(--bg)",
                  color: "var(--fg)",
                }}
              />
            </div>
          </div>
        ) : (
          <p style={{ margin: 0, color: "var(--fg-2)", fontSize: "0.92rem" }}>
            Just like the real RHCSA/LFCS exam, grading scripts and reference solutions stay locked until you click{" "}
            <strong>Finish &amp; Grade Exam</strong>. Verify your work manually with <code>lsblk</code>,{" "}
            <code>findmnt</code>, <code>systemctl</code>, <code>ss</code>, <code>stat</code>, and{" "}
            <code>getent</code> before submitting.
          </p>
        )}
      </div>
    </section>
  );
}
