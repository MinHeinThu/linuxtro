import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BeyondBook, Warning } from "../components";
import { CourseRichText, CourseTermsBar } from "../components/CourseRichText";
import { extractModuleTerms } from "../courses/courseGlossary";
import { LabRunner } from "../engine/lab";
import { QuizEngine } from "../engine/quiz";
import type { CommandTrace } from "../schema";
import { COURSE_TRACKS } from "../courses";

type CourseTab = "read" | "labs" | "quiz" | "exam";

export function CoursePage() {
  const { courseId, moduleId } = useParams<{ courseId: string; moduleId?: string }>();
  const navigate = useNavigate();
  const course = COURSE_TRACKS.find((c) => c.slug === courseId);
  const [tab, setTab] = useState<CourseTab>("read");

  useEffect(() => {
    setTab("read");
  }, [courseId, moduleId]);

  const activeModIdx = useMemo(() => {
    if (!course) return 0;
    if (!moduleId) return 0;
    const found = course.modules.findIndex((m) => m.id === moduleId);
    return found >= 0 ? found : 0;
  }, [course, moduleId]);

  const tracesById = useMemo(() => {
    const map = new Map<string, CommandTrace>();
    if (course) {
      for (const t of course.traces) map.set(t.id, t);
    }
    return map;
  }, [course]);

  if (!course) {
    return (
      <section className="section">
        <div className="section-index">404 // COURSE NOT FOUND</div>
        <h1>Course Track Not Found</h1>
        <p className="lead">
          Requested track (<code>{courseId}</code>) does not exist yet.
        </p>
        <Link to="/">← Back to Home</Link>
      </section>
    );
  }

  const safeModIdx = Math.min(activeModIdx, course.modules.length - 1);
  const activeMod = course.modules[safeModIdx];
  const moduleTerms = useMemo(
    () =>
      extractModuleTerms([
        activeMod.titleEn,
        activeMod.titleMy,
        activeMod.summaryMy,
        ...activeMod.deepDiveMy,
        ...(activeMod.commands?.map((c) => c.noteMy) ?? []),
        activeMod.warningMy ?? "",
        activeMod.beyondMy ?? "",
        ...activeMod.keyPointsMy,
      ]),
    [activeMod]
  );

  const levelColor =
    activeMod.level === "Beginner"
      ? "var(--ok)"
      : activeMod.level === "Advanced"
        ? "#dc2626"
        : "var(--accent)";

  return (
    <section className="section">
      <div className="section-index">
        COURSE {course.number} // {course.referenceBook}
      </div>
      <h1>{course.titleEn}</h1>
      <p className="lead">{course.titleMy}</p>
      <p style={{ color: "var(--fg-2)", marginTop: -6 }}>{course.subtitleMy}</p>

      <div className="chapter-tabs" role="tablist" aria-label={`${course.titleEn} sections`}>
        {(
          [
            ["read", `Read & Visuals (${course.modules.length})`],
            ["labs", `Hands-On Labs (${course.labs.length})`],
            ["quiz", `Diagnostic Quiz (${course.quizzes.length})`],
            ["exam", `Blind Mock Exam (EN · ${course.mockExam.tasks.length} Tasks)`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`chapter-tab${tab === id ? " active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "read" ? (
        <div>
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              marginBottom: 20,
              paddingBottom: 12,
              borderBottom: "1px solid var(--line)",
            }}
          >
            {course.modules.map((mod, idx) => (
              <button
                key={mod.id}
                type="button"
                className="icon-btn"
                style={
                  idx === safeModIdx
                    ? {
                        borderColor: "var(--accent)",
                        background: "var(--accent-soft)",
                        color: "var(--accent)",
                        fontWeight: 600,
                      }
                    : undefined
                }
                onClick={() => navigate(`/course/${course.slug}/${mod.id}`)}
              >
                {mod.code} · {mod.titleEn}
              </button>
            ))}
          </div>

          <article className="chapter-prose">
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
              <h2 style={{ margin: 0 }}>
                {activeMod.code} {activeMod.titleEn}
              </h2>
              {activeMod.level ? (
                <span
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    padding: "2px 8px",
                    borderRadius: 999,
                    border: `1px solid ${levelColor}`,
                    color: levelColor,
                    background: "var(--bg-2)",
                  }}
                >
                  {activeMod.level}
                </span>
              ) : null}
            </div>
            <p style={{ color: "var(--fg-2)", marginTop: 4 }}>
              <CourseRichText text={activeMod.titleMy} />
            </p>
            <p>
              <CourseRichText text={activeMod.summaryMy} />
            </p>

            <CourseTermsBar terms={moduleTerms} />

            {activeMod.diagram ? (
              <div style={{ margin: "18px 0" }}>{activeMod.diagram()}</div>
            ) : null}

            <h3>Core Architecture &amp; Mental Model</h3>
            <ul>
              {activeMod.deepDiveMy.map((line) => (
                <li key={line}>
                  <CourseRichText text={line} />
                </li>
              ))}
            </ul>

            {activeMod.commands && activeMod.commands.length > 0 ? (
              <>
                <h3>Production Commands</h3>
                <div style={{ display: "grid", gap: 10 }}>
                  {activeMod.commands.map((c) => (
                    <div
                      key={c.cmd}
                      style={{
                        border: "1px solid var(--line)",
                        borderRadius: "var(--radius-sm)",
                        padding: "10px 14px",
                        background: "var(--bg-2)",
                      }}
                    >
                      <pre style={{ margin: "0 0 6px" }}>
                        <code>{c.cmd}</code>
                      </pre>
                      <div style={{ fontSize: "0.9rem", color: "var(--fg-2)" }}>
                        <CourseRichText text={c.noteMy} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            {activeMod.warningMy ? (
              <Warning title="Production Pitfall & Safety">
                <CourseRichText text={activeMod.warningMy} />
              </Warning>
            ) : null}

            {activeMod.beyondMy ? (
              <BeyondBook title="SRE / Cloud Engineer Best Practice">
                <CourseRichText text={activeMod.beyondMy} />
              </BeyondBook>
            ) : null}

            <h3>What to Keep ({activeMod.code})</h3>
            <ul>
              {activeMod.keyPointsMy.map((pt) => (
                <li key={pt}>
                  <CourseRichText text={pt} />
                </li>
              ))}
            </ul>

            <div className="chapter-switcher-bar chapter-footer-nav">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={safeModIdx === 0}
                onClick={() => {
                  const prev = course.modules[safeModIdx - 1];
                  if (prev) navigate(`/course/${course.slug}/${prev.id}`);
                }}
              >
                ← Previous Chapter
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={safeModIdx === course.modules.length - 1}
                onClick={() => {
                  const next = course.modules[safeModIdx + 1];
                  if (next) navigate(`/course/${course.slug}/${next.id}`);
                }}
              >
                Next Chapter →
              </button>
            </div>
          </article>
        </div>
      ) : null}

      {tab === "labs" ? (
        <div style={{ display: "grid", gap: 20 }}>
          {course.labs.map((lab) => (
            <LabRunner key={lab.id} lab={lab} tracesById={tracesById} />
          ))}
        </div>
      ) : null}

      {tab === "quiz" ? (
        <QuizEngine
          questions={course.quizzes}
          title={`${course.titleEn} Diagnostic Quiz (${course.quizzes.length} Questions)`}
        />
      ) : null}

      {tab === "exam" ? (
        <div
          style={{
            border: "1px solid var(--line)",
            borderRadius: "var(--radius-md)",
            padding: "20px 22px",
            background: "var(--bg-2)",
            display: "grid",
            gap: 12,
          }}
        >
          <div className="section-index">
            BLIND PERFORMANCE-BASED MOCK EXAM // {course.mockExam.code}
          </div>
          <h2 style={{ margin: 0 }}>{course.mockExam.title}</h2>
          <p style={{ margin: 0 }}>{course.mockExam.overviewEn}</p>
          <div style={{ fontFamily: "var(--mono)", fontSize: "0.8rem", color: "var(--fg-2)" }}>
            Duration: {course.mockExam.durationMinutes} min · Passing Score:{" "}
            {course.mockExam.passPercent}% · Tasks: {course.mockExam.tasks.length} · English Blind Mode
          </div>
          <div>
            <Link
              to={`/exams?exam=${course.mockExam.id}`}
              className="btn"
            >
              Launch {course.mockExam.code} in Blind Exam Mode →
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}
