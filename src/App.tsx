import { MDXProvider } from "@mdx-js/react";
import { useEffect, useState } from "react";
import { HashRouter, Link, Route, Routes } from "react-router-dom";
import {
  BeyondBook,
  ChapterSidebar,
  SectionRef,
  TermTooltip,
  ThemeToggle,
  Warning,
} from "./components";
import { ChapterPage } from "./pages/ChapterPage";
import { CoursePage } from "./pages/CoursePage";
import { ExamsPage } from "./pages/ExamsPage";
import { HomePage } from "./pages/HomePage";

const MDX_COMPONENTS = {
  Warning,
  BeyondBook,
  SectionRef,
  TermTooltip,
};

const SIDEBAR_STORAGE_KEY = "linuxtro-sidebar";

function resolveInitialCollapsed(): boolean {
  if (window.innerWidth <= 680) return true;
  const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
  if (saved === "collapsed") return true;
  if (saved === "open") return false;
  return false;
}

export function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(
    resolveInitialCollapsed
  );

  useEffect(() => {
    document.body.classList.toggle("sidebar-collapsed", sidebarCollapsed);
    localStorage.setItem(
      SIDEBAR_STORAGE_KEY,
      sidebarCollapsed ? "collapsed" : "open"
    );
  }, [sidebarCollapsed]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && window.innerWidth <= 680) {
        setSidebarCollapsed(true);
      }
    };
    const mq = window.matchMedia("(max-width: 680px)");
    const onMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setSidebarCollapsed(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    mq.addEventListener("change", onMediaChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      mq.removeEventListener("change", onMediaChange);
    };
  }, []);

  const handleSelectChapter = () => {
    if (window.innerWidth <= 680) {
      setSidebarCollapsed(true);
    }
  };

  return (
    <HashRouter>
      <MDXProvider components={MDX_COMPONENTS}>
        <header className="site-header">
          <div className="header-inner">
            <div className="header-left">
              <button
                type="button"
                className="icon-btn"
                aria-expanded={!sidebarCollapsed}
                aria-controls="chapterSidebar"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                title="Show or hide chapter sidebar"
              >
                {sidebarCollapsed ? "☰ Show Chapters" : "☰ Chapters"}
              </button>
              <Link to="/" className="brand-prompt">
                kio@<span className="host">rocky-lab</span>:~/linuxtro$
              </Link>
            </div>
            <div className="nav-cluster">
              <nav aria-label="Primary navigation">
                <ul className="nav-links">
                  <li>
                    <Link to="/">01.chapters</Link>
                  </li>
                  <li>
                    <Link to="/chapter/ch04-disks-and-filesystems">
                      02.ch04-gold
                    </Link>
                  </li>
                  <li>
                    <Link to="/exams">03.cert-exams</Link>
                  </li>
                </ul>
              </nav>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarCollapsed(true)}
        />

        <div className="app-shell">
          <ChapterSidebar
            onHide={() => setSidebarCollapsed(true)}
            onSelectChapter={handleSelectChapter}
          />

          <div className="main-area">
            <main className="container">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/chapter/:slug" element={<ChapterPage />} />
                <Route path="/course/:courseId" element={<CoursePage />} />
                <Route path="/exams" element={<ExamsPage />} />
              </Routes>
            </main>

            <footer className="site-footer">
              <div className="container">
                Linuxtro · How Linux Works (3rd Ed.) Study Site · Rocky Linux
                Labs · Static GitHub Pages Build
              </div>
            </footer>
          </div>
        </div>
      </MDXProvider>
    </HashRouter>
  );
}
