import { NavLink } from "react-router-dom";
import { COURSE_TRACKS } from "../courses";
import { CHAPTERS_INDEX } from "../data/chaptersIndex";

interface ChapterSidebarProps {
  onHide: () => void;
  onSelectChapter: () => void;
}

/**
 * Collapsible flat left chapter switcher aligned with preview.html.
 */
export function ChapterSidebar({
  onHide,
  onSelectChapter,
}: ChapterSidebarProps) {
  return (
    <aside
      id="chapterSidebar"
      className="chapter-sidebar"
      aria-label="Chapter switcher"
    >
      <div className="sidebar-header">
        <span className="sidebar-title">Chapters (00–17)</span>
        <button
          type="button"
          className="icon-btn"
          style={{ height: "1.65rem", fontSize: "0.72rem" }}
          onClick={onHide}
          title="Hide chapter sidebar"
        >
          « Hide
        </button>
      </div>
      <ul className="sidebar-list">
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
          <div className="sidebar-title" style={{ padding: "4px 10px 6px" }}>
            DevOps &amp; Cloud (02–05)
          </div>
        </li>
        {COURSE_TRACKS.map((track) => (
          <li key={track.slug}>
            <NavLink
              to={`/course/${track.slug}`}
              onClick={onSelectChapter}
              className={({ isActive }) =>
                `sidebar-item${isActive ? " active" : ""}`
              }
            >
              <span className="sidebar-code">c{track.number}</span>
              <span>{track.titleEn}</span>
            </NavLink>
          </li>
        ))}
        <li style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--line)" }}>
          <NavLink
            to="/exams"
            onClick={onSelectChapter}
            className={({ isActive }) =>
              `sidebar-item${isActive ? " active" : ""}`
            }
          >
            <span className="sidebar-code">exam</span>
            <span>Blind Mock Exams (EN · 7)</span>
          </NavLink>
        </li>
      </ul>
    </aside>
  );
}
