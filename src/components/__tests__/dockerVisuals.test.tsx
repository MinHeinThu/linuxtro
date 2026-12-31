import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DockerDiagram } from "../docker/DockerDiagram";
import { DOCKER_DIAGRAMS } from "../docker/diagrams";

afterEach(cleanup);

describe("Docker Course 2D Illustrations & TryAlong Practice Blocks", () => {
  it("steps forward and backward through multi-step 2D DockerDiagram illustrations", () => {
    render(<DockerDiagram id="d0-container-lifecycle" />);

    expect(screen.getByText(/STEP-BY-STEP VISUAL · 1 \/ 4/)).toBeInTheDocument();
    const nextBtn = screen.getByRole("button", { name: /Next:/i });
    fireEvent.click(nextBtn);
    expect(screen.getByText(/STEP-BY-STEP VISUAL · 2 \/ 4/)).toBeInTheDocument();

    const tabs = screen.getAllByRole("tab");
    fireEvent.click(tabs[3]);
    expect(screen.getByText(/STEP-BY-STEP VISUAL · 4 \/ 4/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Done/i })).toBeDisabled();

    const prevBtn = screen.getByRole("button", { name: /← Prev/i });
    fireEvent.click(prevBtn);
    expect(screen.getByText(/STEP-BY-STEP VISUAL · 3 \/ 4/)).toBeInTheDocument();
  });

  it("resolves every <DockerDiagram id> across all 17 Docker chapters (D.0–D.16) and smoke-renders every step", () => {
    const dockerBookRoot = path.resolve(process.cwd(), "src/courses/docker-book");
    const chapters = Array.from({ length: 17 }, (_, i) => `m${String(i).padStart(2, "0")}`);
    const referencedIds = new Set<string>();

    for (const ch of chapters) {
      const mdxPath = path.join(dockerBookRoot, ch, "content.mdx");
      const content = fs.readFileSync(mdxPath, "utf8");
      const diagramMatches = [...content.matchAll(/<DockerDiagram\s+id="([^"]+)"\s*\/>/g)];
      const tryAlongMatches = [...content.matchAll(/<TryAlong\b/g)];

      expect(diagramMatches.length, `${ch} should embed at least 1 2D <DockerDiagram>`).toBeGreaterThanOrEqual(1);
      expect(tryAlongMatches.length, `${ch} should embed at least 1 inline <TryAlong>`).toBeGreaterThanOrEqual(1);

      for (const match of diagramMatches) {
        const id = match[1];
        referencedIds.add(id);
        expect(DOCKER_DIAGRAMS[id], `Diagram id "${id}" referenced in ${ch} must exist`).toBeDefined();
        expect(DOCKER_DIAGRAMS[id].steps.length).toBeGreaterThanOrEqual(1);
      }
    }

    // Smoke-render every single registered Docker 2D diagram and click through every step
    for (const id of referencedIds) {
      const spec = DOCKER_DIAGRAMS[id];
      const { unmount } = render(<DockerDiagram id={id} />);
      expect(screen.getByTestId(`docker-diagram-${id}`)).toBeInTheDocument();
      for (let i = 1; i < spec.steps.length; i += 1) {
        const tabs = screen.getAllByRole("tab");
        fireEvent.click(tabs[i]);
        expect(screen.getByText(new RegExp(`${i + 1} / ${spec.steps.length}`))).toBeInTheDocument();
      }
      unmount();
    }
  });
});
