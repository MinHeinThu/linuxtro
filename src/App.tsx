import { MDXProvider } from "@mdx-js/react";
import { useEffect, useState } from "react";
import { HashRouter, Link, Navigate, NavLink, Route, Routes } from "react-router-dom";
import {
  BeyondBook,
  ChapterSidebar,
  CicdDiagram,
  CodeBlock,
  DockerDiagram,
  GitDiagram,
  MarkdownTable,
  SectionRef,
  TermTooltip,
  ThemeToggle,
  TryAlong,
  Warning,
} from "./components";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ChapterPage } from "./pages/ChapterPage";
import { CoursePage } from "./pages/CoursePage";
import { ExamsPage } from "./pages/ExamsPage";
import { HomePage } from "./pages/HomePage";

const MDX_COMPONENTS = {
  Warning,
  BeyondBook,
  SectionRef,
  TermTooltip,
  TryAlong,
  GitDiagram,
  DockerDiagram,
  CicdDiagram,
  table: MarkdownTable,
  pre: CodeBlock,
};

const SIDEBAR_STORAGE_KEY = "linuxtro-sidebar";

function resolveInitialCollapsed(): boolean {
  if (window.innerWidth <= 768) return true;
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
      if (e.key === "Escape" && window.innerWidth <= 768) {
        setSidebarCollapsed(true);
      }
    };
    const mq = window.matchMedia("(max-width: 768px)");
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
    if (window.innerWidth <= 768) {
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
              <nav aria-label="Course tracks navigation">
                <ul className="nav-links">
                  <li>
                    <NavLink
                      to="/"
                      end
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      01.Linux
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/course/git/git-m1"
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      02.Git
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/course/docker/doc-m0"
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      03.Docker
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/course/cicd/ci-m1"
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      04.CI/CD
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/course/aws/aws-m1"
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      05.AWS
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/course/iac/tf-m1"
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      06.IaC
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/course/k8s/k8s-m1"
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      07.K8s
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/course/sre/sre-m1"
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      08.SRE
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/course/go/go-m0"
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      09.Go
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/course/capstone/cap-m1"
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      10.Capstone
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/exams"
                      style={({ isActive }) =>
                        isActive ? { color: "var(--accent)", fontWeight: 600 } : undefined
                      }
                    >
                      Exams
                    </NavLink>
                  </li>
                  <li>
                    <a
                      href="/labs/"
                      style={{ color: "var(--accent)", fontWeight: 600 }}
                    >
                      VM Labs ↗
                    </a>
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
              <ErrorBoundary>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/chapter/:slug" element={<ChapterPage />} />
                  <Route path="/course/:courseId" element={<CoursePage />} />
                  <Route path="/course/:courseId/:moduleId" element={<CoursePage />} />
                  <Route path="/exams" element={<ExamsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </ErrorBoundary>
            </main>

            <footer className="site-footer">
              <div className="container">
                Linuxtro · Independent DevOps / Cloud / SRE Study Notes · Rocky Linux Labs ·
                Not affiliated with No Starch Press, Red Hat, Docker, AWS, HashiCorp, or CNCF.
              </div>
            </footer>
          </div>
        </div>
      </MDXProvider>
    </HashRouter>
  );
}
