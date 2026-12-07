import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { KernelStack2D } from "../../scenes2d/KernelStack2D";
import { SceneViewport } from "../SceneViewport";

afterEach(() => {
  cleanup();
});

describe("SceneViewport", () => {
  it("falls back to 2D automatically when WebGL is unavailable or on mobile", () => {
    render(
      <SceneViewport
        title="Kernel Stack"
        descriptionMy="Hardware မှ User space အထိ"
        render3D={() => <div data-testid="mock-3d">3D</div>}
        render2DFallback={() => <KernelStack2D activeLayer="syscall" />}
      />
    );

    expect(screen.getByTestId("scene-fallback-view")).toBeInTheDocument();
    expect(screen.getByTestId("kernel-stack-2d")).toBeInTheDocument();
    expect(screen.queryByTestId("mock-3d")).not.toBeInTheDocument();
  });
});
