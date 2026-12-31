import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { GitDiagram } from "../git/GitDiagram";
import { GIT_DIAGRAMS } from "../git/diagrams";
import { TryAlong } from "../TryAlong";

afterEach(cleanup);

describe("Git Course 2D Illustrations & TryAlong Practice Blocks", () => {
  it("renders TryAlong with step badge, title, directory, body, and check cue", () => {
    render(
      <TryAlong
        step="SETUP"
        title="Create live practice repo"
        dir="/var/tmp/git-book-lab"
        verify="git status shows main branch"
      >
        <p>Run git init -b main</p>
      </TryAlong>
    );

    expect(screen.getByTestId("try-along")).toBeInTheDocument();
    expect(screen.getByText("SETUP")).toBeInTheDocument();
    expect(screen.getByText("Create live practice repo")).toBeInTheDocument();
    expect(screen.getByText("/var/tmp/git-book-lab")).toBeInTheDocument();
    expect(screen.getByText("Run git init -b main")).toBeInTheDocument();
    expect(screen.getByText("git status shows main branch")).toBeInTheDocument();
  });

  it("steps forward and backward through multi-step 2D GitDiagram illustrations", () => {
    render(<GitDiagram id="g3-branch-merge-story" />);

    expect(screen.getByText(/STEP-BY-STEP VISUAL · 1 \/ 6/)).toBeInTheDocument();
    const nextBtn = screen.getByRole("button", { name: /Next:/i });
    fireEvent.click(nextBtn);
    expect(screen.getByText(/STEP-BY-STEP VISUAL · 2 \/ 6/)).toBeInTheDocument();

    const step6Tab = screen.getByRole("tab", { name: /3-Way Merge/i });
    fireEvent.click(step6Tab);
    expect(screen.getByText(/STEP-BY-STEP VISUAL · 6 \/ 6/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Done/i })).toBeDisabled();

    const prevBtn = screen.getByRole("button", { name: /← Prev/i });
    fireEvent.click(prevBtn);
    expect(screen.getByText(/STEP-BY-STEP VISUAL · 5 \/ 6/)).toBeInTheDocument();
  });

  it("resolves every <GitDiagram id> across all 10 Git chapters and smoke-renders every step", () => {
    const gitBookRoot = path.resolve(process.cwd(), "src/courses/git-book");
    const chapters = ["m01", "m02", "m03", "m04", "m05", "m06", "m07", "m08", "m09", "m10"];
    const referencedIds = new Set<string>();

    for (const ch of chapters) {
      const mdxPath = path.join(gitBookRoot, ch, "content.mdx");
      const content = fs.readFileSync(mdxPath, "utf8");
      const diagramMatches = [...content.matchAll(/<GitDiagram\s+id="([^"]+)"\s*\/>/g)];
      const tryAlongMatches = [...content.matchAll(/<TryAlong\b/g)];

      expect(diagramMatches.length, `${ch} should embed at least 1 2D <GitDiagram>`).toBeGreaterThanOrEqual(1);
      expect(tryAlongMatches.length, `${ch} should embed at least 1 inline <TryAlong>`).toBeGreaterThanOrEqual(1);

      for (const match of diagramMatches) {
        const id = match[1];
        referencedIds.add(id);
        expect(GIT_DIAGRAMS[id], `Diagram id "${id}" referenced in ${ch} must exist`).toBeDefined();
        expect(GIT_DIAGRAMS[id].steps.length).toBeGreaterThanOrEqual(1);
      }
    }

    // Smoke-render every single registered Git 2D diagram and click through every step
    for (const id of referencedIds) {
      const spec = GIT_DIAGRAMS[id];
      const { unmount } = render(<GitDiagram id={id} />);
      expect(screen.getByTestId(`git-diagram-${id}`)).toBeInTheDocument();
      for (let i = 1; i < spec.steps.length; i += 1) {
        const tabs = screen.getAllByRole("tab");
        fireEvent.click(tabs[i]);
        expect(screen.getByText(new RegExp(`${i + 1} / ${spec.steps.length}`))).toBeInTheDocument();
      }
      unmount();
    }
  });
});
