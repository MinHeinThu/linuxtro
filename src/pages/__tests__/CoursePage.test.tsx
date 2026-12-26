import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { ErrorBoundary } from "../../components/ErrorBoundary";
import { CoursePage } from "../CoursePage";

afterEach(cleanup);

describe("CoursePage async code-split loading", () => {
  it("loads an uncached course asynchronously without Rules of Hooks errors (#310)", async () => {
    render(
      <MemoryRouter initialEntries={["/course/aws/aws-m1"]}>
        <ErrorBoundary>
          <Routes>
            <Route path="/course/:courseId/:moduleId" element={<CoursePage />} />
          </Routes>
        </ErrorBoundary>
      </MemoryRouter>
    );

    // Wait for the async dynamic import to resolve and render module heading + tabs
    expect(
      await screen.findByRole("heading", { level: 1, name: /Foundations of AWS Architecture/i })
    ).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Read & Visuals/i })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Rocky Labs/i })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Quiz/i })).toBeTruthy();
    expect(screen.queryByText(/Something Went Wrong/i)).toBeNull();
  });

  it("loads a second uncached course (git) cleanly without hook-order crashes", async () => {
    render(
      <MemoryRouter initialEntries={["/course/git/git-m1"]}>
        <ErrorBoundary>
          <Routes>
            <Route path="/course/:courseId/:moduleId" element={<CoursePage />} />
          </Routes>
        </ErrorBoundary>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { level: 1, name: /Getting Started/i })
    ).toBeTruthy();
    expect(screen.queryByText(/Something Went Wrong/i)).toBeNull();
  });

  it("renders 404 fallback cleanly for an unknown course slug", async () => {
    render(
      <MemoryRouter initialEntries={["/course/nonexistent/x1"]}>
        <ErrorBoundary>
          <Routes>
            <Route path="/course/:courseId/:moduleId" element={<CoursePage />} />
          </Routes>
        </ErrorBoundary>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Course Track Not Found/i)).toBeTruthy();
  });
});
