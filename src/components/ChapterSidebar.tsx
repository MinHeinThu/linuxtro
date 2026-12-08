import { NavLink, useLocation } from "react-router-dom";
import { COURSE_TRACKS } from "../courses";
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

  const activeCourse = COURSE_TRACKS.find(
    (c) => path === `/course/${c.slug}` || path.startsWith(`/course/${c.slug}/`)
  );
  const isExamsPage = path.startsWith("/exams");

  const headerTitle = activeCourse
    ? `${activeCourse.number} · ${activeCourse.titleEn.split(" ")[0]} (${activeCourse.modules.length})`
    : isExamsPage
      ? `Blind Mock Exams (${3 + COURSE_TRACKS.length})`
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
          {COURSE_TRACKS.map((c) => {
            const firstId = c.modules[0]?.id ?? "";
            const shortName =
              c.slug === "cicd"
                ? "CI/CD"
                : c.slug === "aws"
                  ? "AWS"
                  : c.slug === "iac"
                    ? "IaC"
                    : c.slug === "k8s"
                      ? "K8s"
                      : c.slug === "sre"
                        ? "SRE"
                        : c.slug === "go"
                          ? "Go"
                          : c.slug === "capstone"
                            ? "Capstone"
                            : c.titleEn.split(" ")[0];
            return (
              <NavLink
                key={c.id}
                to={`/course/${c.slug}/${firstId}`}
                onClick={onSelectChapter}
                className={({ isActive }) =>
                  `sidebar-course-pill${isActive || path.startsWith(`/course/${c.slug}`) ? " active" : ""}`
                }
              >
                {c.number}.{shortName}
              </NavLink>
            );
          })}
          <NavLink
            to="/exams"
            onClick={onSelectChapter}
            className={({ isActive }) =>
              `sidebar-course-pill${isActive ? " active" : ""}`
            }
          >
            Exams
          </NavLink>
        </div>
      </nav>

      <ul className="sidebar-list">
        {activeCourse ? (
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
            <li style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--line)" }}>
              <NavLink
                to={`/exams?exam=${activeCourse.mockExam.id}`}
                onClick={onSelectChapter}
                className="sidebar-item"
              >
                <span className="sidebar-code">exam</span>
                <span>{activeCourse.mockExam.code} Blind Exam (EN)</span>
              </NavLink>
            </li>
          </>
        ) : isExamsPage ? (
          <>
            <li>
              <NavLink to="/exams?exam=exam-1" onClick={onSelectChapter} className="sidebar-item">
                <span className="sidebar-code">LIN-1</span>
                <span>Linux Core, LVM &amp; systemd</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/exams?exam=exam-2" onClick={onSelectChapter} className="sidebar-item">
                <span className="sidebar-code">LIN-2</span>
                <span>Linux Network, SSH &amp; SELinux</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/exams?exam=exam-3" onClick={onSelectChapter} className="sidebar-item">
                <span className="sidebar-code">LIN-3</span>
                <span>Linux SRE, Script &amp; Containers</span>
              </NavLink>
            </li>
            {COURSE_TRACKS.map((c) => (
              <li key={c.mockExam.id}>
                <NavLink
                  to={`/exams?exam=${c.mockExam.id}`}
                  onClick={onSelectChapter}
                  className="sidebar-item"
                >
                  <span className="sidebar-code">{c.mockExam.code}</span>
                  <span>{c.titleEn.split(" ")[0]} Blind Exam</span>
                </NavLink>
              </li>
            ))}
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
                to="/exams?exam=exam-1"
                onClick={onSelectChapter}
                className="sidebar-item"
              >
                <span className="sidebar-code">exam</span>
                <span>Linux RHCSA/LFCS Exams (3)</span>
              </NavLink>
            </li>
          </>
        )}
      </ul>
    </aside>
  );
}
