import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  COURSE_SUMMARIES,
  getCachedCourseTrack,
  loadCourseTrack,
  type CourseTrack,
} from "../courses";
import { getPracticalExams, PRACTICAL_EXAMS } from "../courses/exams";
import { CHAPTERS_INDEX } from "../data/chaptersIndex";

interface ChapterSidebarProps {
  onHide: () => void;
  onSelectChapter: () => void;
}

/**
 * Context-aware collapsible left sidebar:
 * - In Linux course (/, /chapter/*): shows ONLY Linux Chapters (ch00-ch17) + Linux Mock Exams
 * - In Git/Docker/CI-CD/AWS (/course/:courseId/*): shows ONLY that course's chapters + its Blind Mock Exam
 * - On /exams: shows quick jump links to all 7 Blind Mock Exams
 */
export function ChapterSidebar({
  onHide,
  onSelectChapter,
}: ChapterSidebarProps) {
  const location = useLocation();
  const path = location.pathname;

  const activeSummary = COURSE_SUMMARIES.find(
    (c) => path === `/course/${c.slug}` || path.startsWith(`/course/${c.slug}/`)
  );
  const [activeCourse, setActiveCourse] = useState<CourseTrack | undefined>(() =>
    activeSummary ? getCachedCourseTrack(activeSummary.slug) : undefined
  );

  useEffect(() => {
    if (!activeSummary) {
      setActiveCourse(undefined);
      return;
    }
    const cached = getCachedCourseTrack(activeSummary.slug);
    if (cached) {
      setActiveCourse(cached);
      return;
    }
    let cancelled = false;
    void loadCourseTrack(activeSummary.slug).then((loaded) => {
      if (!cancelled) setActiveCourse(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [activeSummary]);

  const isExamsPage = path.startsWith("/exams");

  const headerTitle = activeSummary
    ? `${activeSummary.number} · ${activeSummary.shortName}${activeCourse ? ` (${activeCourse.modules.length})` : ""}`
    : isExamsPage
      ? `Practical Exams (${PRACTICAL_EXAMS.length})`
      : "01 · Linux (00–17)";

  return (
    <aside
      id="chapterSidebar"
      className="chapter-sidebar"
      aria-label="Course chapters sidebar"
    >
      <div className="sidebar-header">
        <span className="sidebar-title">{headerTitle}</span>
        <button
          type="button"
          className="icon-btn"
          style={{ height: "1.65rem", fontSize: "0.72rem" }}
          onClick={onHide}
          title="Hide sidebar"
        >
          « Hide
        </button>
      </div>

      <nav className="sidebar-courses-nav" aria-label="Courses switcher">
        <div className="sidebar-courses-label">All Courses</div>
        <div className="sidebar-courses-grid">
          <NavLink
            to="/"
            end
            onClick={onSelectChapter}
            className={({ isActive }) =>
              `sidebar-course-pill${isActive || path.startsWith("/chapter/") ? " active" : ""}`
            }
          >
            01.Linux
          </NavLink>
          {COURSE_SUMMARIES.map((c) => (
            <NavLink
              key={c.id}
              to={`/course/${c.slug}/${c.firstModuleId}`}
              onClick={onSelectChapter}
              className={({ isActive }) =>
                `sidebar-course-pill${isActive || path.startsWith(`/course/${c.slug}`) ? " active" : ""}`
              }
            >
              {c.number}.{c.shortName}
            </NavLink>
          ))}
          <NavLink
            to="/exams"
            onClick={onSelectChapter}
            className={({ isActive }) =>
              `sidebar-course-pill${isActive ? " active" : ""}`
            }
          >
            Exams
          </NavLink>
          <a
            href="/labs/"
            onClick={onSelectChapter}
            className="sidebar-course-pill sidebar-course-pill-accent"
          >
            VM Labs ↗
          </a>
        </div>
      </nav>

      <ul className="sidebar-list">
        {activeSummary ? (
          activeCourse ? (
            <>
              {activeCourse.modules.map((mod) => (
                <li key={mod.id}>
                  <NavLink
                    to={`/course/${activeCourse.slug}/${mod.id}`}
                    onClick={onSelectChapter}
                    className={({ isActive }) =>
                      `sidebar-item${isActive ? " active" : ""}`
                    }
                  >
                    <span className="sidebar-code">{mod.code}</span>
                    <span>{mod.titleEn}</span>
                  </NavLink>
                </li>
              ))}
              {getPracticalExams(activeCourse.id).map((exam) => (
                <li key={exam.id}>
                  <NavLink
                    to={`/exams?mode=practical&course=${activeCourse.id}&exam=${exam.id}`}
                    onClick={onSelectChapter}
                    className="sidebar-item"
                  >
                    <span className="sidebar-code">{exam.code}</span>
                    <span>{exam.titleEn}</span>
                  </NavLink>
                </li>
              ))}
              <li style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--line)" }}>
                <NavLink
                  to={`/exams?exam=${activeCourse.mockExam.id}`}
                  onClick={onSelectChapter}
                  className="sidebar-item"
                >
                  <span className="sidebar-code">legacy</span>
                  <span>{activeCourse.mockExam.code} Blind Exam (EN)</span>
                </NavLink>
              </li>
            </>
          ) : (
            <li className="sidebar-item" style={{ color: "var(--fg-2)" }}>
              <span className="sidebar-code">...</span>
              <span>Loading {activeSummary.shortName} chapters...</span>
            </li>
          )
        ) : isExamsPage ? (
          <>
            {COURSE_SUMMARIES.map((c) => {
              const exams = getPracticalExams(c.id);
              if (exams.length === 0) return null;
              return (
                <li key={c.id}>
                  <NavLink
                    to={`/exams?mode=practical&course=${c.id}`}
                    onClick={onSelectChapter}
                    className="sidebar-item"
                  >
                    <span className="sidebar-code">{c.number}</span>
                    <span>
                      {c.shortName} practical exams ({exams.length})
                    </span>
                  </NavLink>
                </li>
              );
            })}
            <li style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--line)" }}>
              <NavLink
                to="/exams?mode=legacy"
                onClick={onSelectChapter}
                className="sidebar-item"
              >
                <span className="sidebar-code">legacy</span>
                <span>Legacy blind mock exams</span>
              </NavLink>
            </li>
          </>
        ) : (
          <>
            {CHAPTERS_INDEX.map((ch) => {
              const code = `ch${String(ch.chapter).padStart(2, "0")}`;
              return (
                <li key={ch.slug}>
                  <NavLink
                    to={`/chapter/${ch.slug}`}
                    onClick={onSelectChapter}
                    className={({ isActive }) =>
                      `sidebar-item${isActive ? " active" : ""}`
                    }
                  >
                    <span className="sidebar-code">{code}</span>
                    <span>
                      {ch.titleEn}
                      {ch.status === "gold-standard-next" ? " ★" : ""}
                    </span>
                  </NavLink>
                </li>
              );
            })}
            <li style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--line)" }}>
              <NavLink
                to="/exams?mode=practical&course=linux"
                onClick={onSelectChapter}
                className="sidebar-item"
              >
                <span className="sidebar-code">practical</span>
                <span>Book-first practical exams</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/exams?mode=legacy&exam=exam-1"
                onClick={onSelectChapter}
                className="sidebar-item"
              >
                <span className="sidebar-code">legacy</span>
                <span>Linux RHCSA/LFCS Exams (3)</span>
              </NavLink>
            </li>
          </>
        )}
      </ul>
    </aside>
  );
}
