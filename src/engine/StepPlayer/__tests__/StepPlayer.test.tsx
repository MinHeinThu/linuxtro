import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StepPlayer } from "../StepPlayer";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("StepPlayer", () => {
  it("steps forward, backward, and resets via buttons and keyboard", () => {
    render(
      <StepPlayer totalSteps={3}>
        {({ currentStep }) => (
          <div data-testid="active-step">Current: {currentStep}</div>
        )}
      </StepPlayer>
    );

    expect(screen.getByTestId("active-step")).toHaveTextContent("Current: 0");
    expect(screen.getByText("Step 1 / 3")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByTestId("active-step")).toHaveTextContent("Current: 1");
    expect(screen.getByText("Step 2 / 3")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByTestId("active-step")).toHaveTextContent("Current: 2");

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByTestId("active-step")).toHaveTextContent("Current: 1");

    fireEvent.click(screen.getByRole("button", { name: "Reset to first step" }));
    expect(screen.getByTestId("active-step")).toHaveTextContent("Current: 0");
  });

  it("auto-advances when Play is clicked and stops at the final step", () => {
    vi.useFakeTimers();

    render(<StepPlayer totalSteps={3} baseIntervalMs={1000} />);

    fireEvent.click(screen.getByRole("button", { name: "Play steps" }));
    expect(screen.getByText("Step 1 / 3")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("Step 2 / 3")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("Step 3 / 3")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Play steps" })
    ).toBeInTheDocument();
  });

  it("toggles Slow-mo and disables speed selector while Slow-mo is active", () => {
    render(<StepPlayer totalSteps={4} />);

    const speedSelect = screen.getByLabelText("Playback speed");
    const slowBtn = screen.getByRole("button", { name: "Slow-mo" });

    expect(speedSelect).not.toBeDisabled();
    expect(slowBtn).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(slowBtn);
    expect(slowBtn).toHaveAttribute("aria-pressed", "true");
    expect(speedSelect).toBeDisabled();
  });
});
