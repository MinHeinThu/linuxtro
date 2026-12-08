import { NavLink } from "react-router-dom";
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
        <li style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--line)" }}>
          <NavLink
            to="/exams"
            onClick={onSelectChapter}
            className={({ isActive }) =>
              `sidebar-item${isActive ? " active" : ""}`
            }
          >
            <span className="sidebar-code">exam</span>
            <span>Cert Mock Exams (EN · 3)</span>
          </NavLink>
        </li>
      </ul>
    </aside>
  );
}
