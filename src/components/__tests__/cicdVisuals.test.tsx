import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CicdDiagram } from "../cicd/CicdDiagram";
import { CICD_DIAGRAMS } from "../cicd/diagrams";

afterEach(cleanup);

describe("CI/CD Course 2D Illustrations & TryAlong Practice Blocks", () => {
  it("steps forward and backward through multi-step 2D CicdDiagram illustrations", () => {
    render(<CicdDiagram id="ci4-tdd-cycle" />);

    expect(screen.getByText(/STEP-BY-STEP VISUAL · 1 \/ 3/)).toBeInTheDocument();
    const nextBtn = screen.getByRole("button", { name: /Next:/i });
    fireEvent.click(nextBtn);
    expect(screen.getByText(/STEP-BY-STEP VISUAL · 2 \/ 3/)).toBeInTheDocument();

    const tabs = screen.getAllByRole("tab");
    fireEvent.click(tabs[2]);
    expect(screen.getByText(/STEP-BY-STEP VISUAL · 3 \/ 3/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Done/i })).toBeDisabled();

    const prevBtn = screen.getByRole("button", { name: /← Prev/i });
    fireEvent.click(prevBtn);
    expect(screen.getByText(/STEP-BY-STEP VISUAL · 2 \/ 3/)).toBeInTheDocument();
  });

  it("resolves every <CicdDiagram id> across all 20 CI/CD chapters (CI.1–CI.20) and smoke-renders every step", () => {
    const cicdBookRoot = path.resolve(process.cwd(), "src/courses/cicd-book");
    const chapters = Array.from({ length: 20 }, (_, i) => `m${String(i + 1).padStart(2, "0")}`);
    const referencedIds = new Set<string>();

    for (const ch of chapters) {
      const mdxPath = path.join(cicdBookRoot, ch, "content.mdx");
      const content = fs.readFileSync(mdxPath, "utf8");
      const diagramMatches = [...content.matchAll(/<CicdDiagram\s+id="([^"]+)"\s*\/>/g)];
      const tryAlongMatches = [...content.matchAll(/<TryAlong\b/g)];

      expect(diagramMatches.length, `${ch} should embed at least 1 2D <CicdDiagram>`).toBeGreaterThanOrEqual(1);
      expect(tryAlongMatches.length, `${ch} should embed at least 1 inline <TryAlong>`).toBeGreaterThanOrEqual(1);

      for (const match of diagramMatches) {
        const id = match[1];
        referencedIds.add(id);
        expect(CICD_DIAGRAMS[id], `Diagram id "${id}" referenced in ${ch} must exist`).toBeDefined();
        expect(CICD_DIAGRAMS[id].steps.length).toBeGreaterThanOrEqual(1);
      }
    }

    // Smoke-render every single registered CI/CD 2D diagram and click through every step
    for (const id of referencedIds) {
      const spec = CICD_DIAGRAMS[id];
      const { unmount } = render(<CicdDiagram id={id} />);
      expect(screen.getByTestId(`cicd-diagram-${id}`)).toBeInTheDocument();
      for (let i = 1; i < spec.steps.length; i += 1) {
        const tabs = screen.getAllByRole("tab");
        fireEvent.click(tabs[i]);
        expect(screen.getByText(new RegExp(`${i + 1} / ${spec.steps.length}`))).toBeInTheDocument();
      }
      unmount();
    }
  });
});
