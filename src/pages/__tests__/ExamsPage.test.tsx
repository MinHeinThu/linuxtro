import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { ExamsPage } from "../ExamsPage";

afterEach(cleanup);

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ExamsPage />
    </MemoryRouter>
  );
}

describe("ExamsPage routing", () => {
  it("defaults to the hands-on practical exam browser", () => {
    renderAt("/exams");
    expect(screen.getByRole("heading", { name: "Hands-On Practical Exams" })).toBeInTheDocument();
    expect(screen.getAllByText(/GIT-PEX-01/).length).toBeGreaterThan(0);
  });

  it("filters practical exams by course", () => {
    renderAt("/exams?mode=practical&course=docker");
    expect(screen.getByRole("heading", { name: "Hands-On Practical Exams" })).toBeInTheDocument();
    expect(screen.getAllByText(/DOCKER-PEX-01/).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/GIT-PEX-01/)).toHaveLength(0);
  });

  it("opens a practical exam directly from ?exam=", () => {
    renderAt("/exams?exam=GIT-PEX-02");
    expect(screen.getByRole("heading", { name: "Hands-On Practical Exams" })).toBeInTheDocument();
    expect(screen.getAllByText(/GIT-PEX-02/).length).toBeGreaterThan(0);
  });

  it("keeps the legacy blind mock exam available with mode=legacy", () => {
    renderAt("/exams?mode=legacy&exam=exam-1");
    expect(
      screen.getByRole("heading", { name: "Performance-Based Mock Exam (Legacy · English)" })
    ).toBeInTheDocument();
  });

  it("keeps old ?exam=exam-1 links on the legacy page", () => {
    renderAt("/exams?exam=exam-1");
    expect(
      screen.getByRole("heading", { name: "Performance-Based Mock Exam (Legacy · English)" })
    ).toBeInTheDocument();
  });
});
