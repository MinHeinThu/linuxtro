import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DiagramStage, type DiagramStageStep } from "../DiagramStage";

afterEach(() => {
  cleanup();
});

const STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Init",
    tag: "SETUP",
    heading: "1. Initial State",
    bodyMy: "မူလအခြေအနေ",
    kpis: [{ label: "Layer", value: "user", tone: "accent" }],
    diffs: [{ kind: "mod", symbol: "~", text: "idle" }],
  },
  {
    shortLabel: "2 Bind",
    tag: "ACTIVE",
    tagTone: "ok",
    heading: "2. Bound State",
    bodyMy: "ချိတ်ဆက်ပြီး အခြေအနေ",
    kpis: [{ label: "Layer", value: "vfs", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "mounted" }],
  },
];

describe("DiagramStage", () => {
  it("steps forward, backward, and via horizontal step rail", () => {
    render(
      <DiagramStage
        title="Test Stage"
        sectionRef="4.2.3"
        steps={STEPS}
        renderDiagram={(i) => <div data-testid="diagram-step">step-{i}</div>}
      />
    );

    expect(screen.getByTestId("diagram-step")).toHaveTextContent("step-0");
    expect(screen.getByText("STEP 1 / 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Next: 2 Bind/i }));
    expect(screen.getByTestId("diagram-step")).toHaveTextContent("step-1");
    expect(screen.getByText("STEP 2 / 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "1 Init" }));
    expect(screen.getByTestId("diagram-step")).toHaveTextContent("step-0");
  });
});
