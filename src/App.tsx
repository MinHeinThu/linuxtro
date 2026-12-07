import { MDXProvider } from "@mdx-js/react";
import { HashRouter, Link, Route, Routes } from "react-router-dom";
import { ThemeToggle } from "./components/ThemeToggle";
import { ChapterPage } from "./pages/ChapterPage";
import { HomePage } from "./pages/HomePage";

export function App() {
  return (
    <HashRouter>
      <MDXProvider>
        <header className="site-header">
          <div className="container header-inner">
            <Link to="/" className="brand-prompt">
              kio@<span className="host">rocky-lab</span>:~/linuxtro$
            </Link>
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
                </ul>
              </nav>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="container">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/chapter/:slug" element={<ChapterPage />} />
          </Routes>
        </main>

        <footer className="site-footer">
          <div className="container">
            Linuxtro · How Linux Works (3rd Ed.) Study Site · Rocky Linux Labs ·
            Static GitHub Pages Build
          </div>
        </footer>
      </MDXProvider>
    </HashRouter>
  );
}
