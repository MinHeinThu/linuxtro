import { Suspense, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BeyondBook, Warning } from "../components";
import { CourseRichText } from "../components/CourseRichText";
import { LabRunner } from "../engine/lab";
import { QuizEngine } from "../engine/quiz";
import type { CommandTrace } from "../schema";
import {
  COURSE_SUMMARIES,
  getCachedCourseTrack,
  loadCourseTrack,
  type CourseTrack,
} from "../courses";
import { getPracticalExams } from "../courses/exams";
import { getCourseManifest } from "../curriculum";

type CourseTab = "read" | "labs" | "quiz" | "exam";
type ScopeMode = "chapter" | "all";

export function CoursePage() {
  const { courseId, moduleId } = useParams<{ courseId: string; moduleId?: string }>();
  const navigate = useNavigate();
  const knownSummary = COURSE_SUMMARIES.find((c) => c.slug === courseId);
  const [course, setCourse] = useState<CourseTrack | undefined>(() =>
    courseId ? getCachedCourseTrack(courseId) : undefined
  );
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(knownSummary && !getCachedCourseTrack(knownSummary.slug))
  );
  const [tab, setTab] = useState<CourseTab>("read");
  const [labScope, setLabScope] = useState<ScopeMode>("chapter");
  const [quizScope, setQuizScope] = useState<ScopeMode>("chapter");

  useEffect(() => {
    setTab("read");
    setLabScope("chapter");
    setQuizScope("chapter");
  }, [courseId, moduleId]);

  useEffect(() => {
    if (!courseId || !knownSummary) {
      setCourse(undefined);
      setLoading(false);
      return;
    }
    const cached = getCachedCourseTrack(courseId);
    if (cached) {
      setCourse(cached);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void loadCourseTrack(courseId).then((loaded) => {
      if (!cancelled) {
        setCourse(loaded);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [courseId, knownSummary]);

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

  const safeModIdx = course ? Math.min(activeModIdx, course.modules.length - 1) : 0;
  const activeMod = course ? course.modules[safeModIdx] : undefined;

  const chapterLabs = useMemo(
    () =>
      course && activeMod
        ? course.labs.filter((lab) => lab.sectionRefs.includes(activeMod.code))
        : [],
    [course, activeMod]
  );

  const chapterQuizzes = useMemo(
    () =>
      course && activeMod
        ? course.quizzes.filter((q) => q.sectionRef === activeMod.code)
        : [],
    [course, activeMod]
  );

  if ((loading || (knownSummary && course?.slug !== knownSummary.slug)) && knownSummary) {
    return (
      <section className="section">
        <div className="section-index">COURSE {knownSummary.number} // LOADING</div>
        <h1>{knownSummary.titleEn}</h1>
        <div className="scene-loading">Loading {knownSummary.shortName} course bundle...</div>
      </section>
    );
  }

  if (!course || !activeMod) {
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

  const practicalExams = getPracticalExams(course.id);
  const manifest = getCourseManifest(course.id);

  const prevMod = safeModIdx > 0 ? course.modules[safeModIdx - 1] : undefined;
  const nextMod =
    safeModIdx < course.modules.length - 1 ? course.modules[safeModIdx + 1] : undefined;

  const effectiveLabScope: ScopeMode =
    labScope === "chapter" && chapterLabs.length > 0 ? "chapter" : "all";
  const visibleLabs = effectiveLabScope === "chapter" ? chapterLabs : course.labs;

  const effectiveQuizScope: ScopeMode =
    quizScope === "chapter" && chapterQuizzes.length > 0 ? "chapter" : "all";
  const visibleQuizzes =
    effectiveQuizScope === "chapter" ? chapterQuizzes : course.quizzes;

  const labsTabCount = chapterLabs.length > 0 ? chapterLabs.length : course.labs.length;
  const quizTabCount =
    chapterQuizzes.length > 0 ? chapterQuizzes.length : course.quizzes.length;

  return (
    <section className="section">
      <div className="section-index">
        COURSE {course.number} · {activeMod.code} //{" "}
        {activeMod.level ? activeMod.level.toUpperCase() : "STUDY MODULE"}
      </div>
      <h1>{activeMod.titleEn}</h1>
      <p className="lead" style={{ marginBottom: "0.75rem" }}>
        <CourseRichText text={activeMod.titleMy} />
      </p>

      <div className="meta-strip">
        <span>
          <strong>Course:</strong> {course.titleEn}
        </span>
        <span>
          <strong>Book:</strong> {manifest.primaryBook.title} ({manifest.primaryBook.edition})
        </span>
        <span>
          <strong>Target:</strong> {manifest.targetChapterCount} book chapters
        </span>
        <span>
          <strong>Current:</strong> {safeModIdx + 1} / {course.modules.length}{" "}
          {manifest.status === "migrated" ? "chapters" : "legacy modules"}
        </span>
      </div>

      {manifest.status === "legacy" ? (
        <div className="callout" style={{ margin: "0 0 16px" }}>
          <div className="callout-title">
            Book-first migration in progress // {manifest.status}
          </div>
          <p style={{ margin: "4px 0 0" }}>
            ဤ course ကို <strong>{manifest.primaryBook.title}</strong> ၏ book chapter{" "}
            {manifest.targetChapterCount} ခုအဖြစ် ပြောင်းလဲနေသည်။ လက်ရှိ track module{" "}
            {course.modules.length} ခုကို migration ကာလအတွင်း ဆက်လက်အသုံးပြုနိုင်သည်။
            Level ramp: {manifest.levelBands.map((band) => `${band.level} (${band.from}–${band.to})`).join(" → ")}.
          </p>
        </div>
      ) : null}

      <div
        className="chapter-tabs"
        role="tablist"
        aria-label={`${activeMod.code} sections`}
      >
        {(
          [
            ["read", "Read & Visuals"],
            ["labs", `Rocky Labs (${labsTabCount})`],
            ["quiz", `Quiz (${quizTabCount})`],
            ["exam", `Exams (${practicalExams.length + 1})`],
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
        <article className="chapter-prose">
          {activeMod.summaryMy ? (
            <p>
              <CourseRichText text={activeMod.summaryMy} />
            </p>
          ) : null}

          {activeMod.diagram ? (
            <div style={{ margin: "20px 0" }}>{activeMod.diagram()}</div>
          ) : null}

          {activeMod.contentMdx ? (
            <Suspense
              fallback={
                <div className="scene-loading">Loading {activeMod.code}...</div>
              }
            >
              <activeMod.contentMdx />
            </Suspense>
          ) : (
            <>
              <h2>Core Architecture &amp; Mental Model</h2>
              <ul>
                {activeMod.deepDiveMy.map((line) => (
                  <li key={line}>
                    <CourseRichText text={line} />
                  </li>
                ))}
              </ul>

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

              <h2>What to Keep ({activeMod.code})</h2>
              <ul>
                {activeMod.keyPointsMy.map((pt) => (
                  <li key={pt}>
                    <CourseRichText text={pt} />
                  </li>
                ))}
              </ul>
            </>
          )}

          {activeMod.commands && activeMod.commands.length > 0 ? (
            <section
              className="card"
              style={{ marginTop: 28 }}
              aria-label={`${activeMod.code} command quick reference`}
            >
              <div className="section-index">
                COMMAND CHEAT SHEET · {activeMod.code}
              </div>
              <h2 style={{ marginTop: 6, marginBottom: 8 }}>
                When to Run Which Command ({activeMod.code})
              </h2>
              <p style={{ marginTop: 0, fontSize: "0.9rem", color: "var(--fg-2)" }}>
                စာဖတ်ပြီးတာနဲ့ သင့် terminal / Rocky Linux VM ထဲမှာ ချက်ချင်း စမ်း run ကြည့်သင့်တဲ့ command များနှင့် ဘယ်အချိန်သုံးရမလဲ အကျဉ်းချုပ် —
              </p>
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
                    <div className="code-line" style={{ marginBottom: 6 }}>
                      <code>$ {c.cmd}</code>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          if (typeof navigator !== "undefined" && navigator.clipboard) {
                            void navigator.clipboard.writeText(c.cmd);
                          }
                        }}
                      >
                        Copy
                      </button>
                    </div>
                    <div style={{ fontSize: "0.88rem", color: "var(--fg-2)" }}>
                      <strong>When to run:</strong>{" "}
                      <CourseRichText text={c.noteMy} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section
            className="callout good-to-know"
            style={{ marginTop: 20, marginBottom: 0 }}
            aria-label={`Practice ${activeMod.code}`}
          >
            <div className="callout-title">
              Ready to Practice {activeMod.code}? (Hands-On + Problem Solving)
            </div>
            <p style={{ margin: "4px 0 10px", fontSize: "0.9rem" }}>
              Concept ဖတ်ပြီးရုံနဲ့ မေ့သွားတတ်ပါတယ် — <strong>Part 1 (Hands-On Build)</strong> မှာ အစမှအဆုံး ကိုယ်တိုင်ဆောက်ပြီး{" "}
              <strong>Part 2 (Problem Solving)</strong> မှာ ပျက်နေတဲ့ incident ကို ကိုယ်တိုင် ရှာပြင်ကြည့်ပါ။
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setTab("labs");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Start {activeMod.code} Labs ({labsTabCount}) →
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setTab("quiz");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Take Quiz ({quizTabCount})
              </button>
              <a href="/labs/" className="btn btn-ghost">
                Open VM Labs ↗
              </a>
            </div>
          </section>
        </article>
      ) : null}

      {tab === "labs" ? (
        <div style={{ display: "grid", gap: 18 }}>
          {chapterLabs.length > 0 && chapterLabs.length < course.labs.length ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className={`btn btn-sm${effectiveLabScope === "chapter" ? "" : " btn-ghost"}`}
                onClick={() => setLabScope("chapter")}
              >
                {activeMod.code} Labs ({chapterLabs.length})
              </button>
              <button
                type="button"
                className={`btn btn-sm${effectiveLabScope === "all" ? "" : " btn-ghost"}`}
                onClick={() => setLabScope("all")}
              >
                All {course.titleEn.split(" (")[0]} Labs ({course.labs.length})
              </button>
            </div>
          ) : null}
          {visibleLabs.map((lab) => (
            <LabRunner key={lab.id} lab={lab} tracesById={tracesById} />
          ))}
        </div>
      ) : null}

      {tab === "quiz" ? (
        <div style={{ display: "grid", gap: 16 }}>
          {chapterQuizzes.length > 0 && chapterQuizzes.length < course.quizzes.length ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className={`btn btn-sm${effectiveQuizScope === "chapter" ? "" : " btn-ghost"}`}
                onClick={() => setQuizScope("chapter")}
              >
                {activeMod.code} Quiz ({chapterQuizzes.length})
              </button>
              <button
                type="button"
                className={`btn btn-sm${effectiveQuizScope === "all" ? "" : " btn-ghost"}`}
                onClick={() => setQuizScope("all")}
              >
                Full Course Quiz ({course.quizzes.length})
              </button>
            </div>
          ) : null}
          <QuizEngine
            key={`${course.id}-${effectiveQuizScope}-${activeMod.code}`}
            questions={visibleQuizzes}
            courseId={course.id}
            title={
              effectiveQuizScope === "chapter"
                ? `${activeMod.code} Diagnostic Quiz (${visibleQuizzes.length} Questions)`
                : `${course.titleEn} Diagnostic Quiz (${visibleQuizzes.length} Questions)`
            }
          />
        </div>
      ) : null}

      {tab === "exam" ? (
        <div style={{ display: "grid", gap: 18 }}>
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
            <div className="section-index">PRACTICAL EXAMS // BOOK-FIRST</div>
            <h2 style={{ margin: 0 }}>
              Hands-On Practical Exams ({practicalExams.length})
            </h2>
            <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--fg-2)" }}>
              Broken system state ကို ကိုယ်တိုင်ပြင်ဆင်ပြီး end-state gate များဖြင့်
              အမှတ်ပေးသော unguided practical exams များဖြစ်သည်။ No MCQ · No solution
              walkthrough.
            </p>
            {practicalExams.length > 0 ? (
              <div style={{ display: "grid", gap: 10 }}>
                {practicalExams.map((exam) => (
                  <div
                    key={exam.id}
                    style={{
                      border: "1px solid var(--line)",
                      borderRadius: "var(--radius-sm)",
                      padding: "12px 14px",
                      background: "var(--bg)",
                      display: "grid",
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "var(--mono)",
                        fontSize: "0.74rem",
                        color: "var(--accent)",
                      }}
                    >
                      {exam.code} · {exam.durationMinutes} min · {exam.milestones.length} milestones · pass {exam.passPercent}%
                    </div>
                    <strong>{exam.titleMy}</strong>
                    <span style={{ fontSize: "0.82rem", color: "var(--fg-2)" }}>
                      {exam.titleEn}
                    </span>
                    <div>
                      <Link
                        className="btn btn-sm"
                        to={`/exams?mode=practical&course=${course.id}&exam=${exam.id}`}
                      >
                        Open {exam.code} →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="callout">
                <div className="callout-title">Migration phase pending</div>
                <p style={{ margin: 0 }}>
                  ဤ course ၏ practical exams များကို သက်ဆိုင်ရာ migration phase တွင်
                  ထည့်သွင်းမည်။ ယခုအချိန်တွင် legacy blind mock exam ကို အောက်တွင်
                  ဆက်လက်အသုံးပြုနိုင်သည်။
                </p>
              </div>
            )}
          </div>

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
              LEGACY BLIND MOCK EXAM // {course.mockExam.code}
            </div>
            <h2 style={{ margin: 0 }}>{course.mockExam.title}</h2>
            <p style={{ margin: 0 }}>{course.mockExam.overviewEn}</p>
            <div style={{ fontFamily: "var(--mono)", fontSize: "0.8rem", color: "var(--fg-2)" }}>
              Duration: {course.mockExam.durationMinutes} min · Passing Score:{" "}
              {course.mockExam.passPercent}% · Tasks: {course.mockExam.tasks.length} · English Blind Mode
            </div>
            <div>
              <Link to={`/exams?exam=${course.mockExam.id}`} className="btn btn-ghost">
                Launch {course.mockExam.code} in Legacy Blind Mode →
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <nav
        className="chapter-switcher-bar chapter-footer-nav"
        aria-label="Chapter pagination"
      >
        <button
          type="button"
          className="btn btn-ghost"
          disabled={!prevMod}
          onClick={() => {
            if (prevMod) {
              navigate(`/course/${course.slug}/${prevMod.id}`);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          {prevMod ? `← ${prevMod.code} ${prevMod.titleEn}` : "← Prev Chapter"}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={!nextMod}
          onClick={() => {
            if (nextMod) {
              navigate(`/course/${course.slug}/${nextMod.id}`);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          {nextMod ? `${nextMod.code} ${nextMod.titleEn} →` : "Next Chapter →"}
        </button>
      </nav>
    </section>
  );
}
