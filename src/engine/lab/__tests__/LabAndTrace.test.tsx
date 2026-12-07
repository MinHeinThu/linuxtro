import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { CommandTrace, Lab } from "../../../schema";
import { useProgressStore } from "../../store/progressStore";
import { LabRunner } from "../LabRunner";
import { validateLabOutput } from "../OutputValidator";

beforeEach(() => {
  localStorage.clear();
  useProgressStore.getState().resetProgress();
});

afterEach(() => {
  cleanup();
});

const sampleTrace: CommandTrace = {
  id: "trace.mount.test",
  command: "mount /dev/loop0p1 /mnt",
  sectionRef: "4.2.3",
  steps: [
    {
      layer: "vfs",
      whatMy: "VFS mount table တွင် ချိတ်သည်",
      whyMy: "File များကို /mnt အောက်တွင် မြင်ရစေရန်",
      verifyWith: "findmnt /mnt",
      beyondBook: true,
    },
  ],
};

const sampleLab: Lab = {
  id: "L4.4",
  titleMy: "Loop partition mount",
  sectionRefs: ["4.2.3"],
  tier: "B",
  requires: ["loop", "root"],
  simulatedFallback: false,
  steps: [
    {
      id: "L4.4.1",
      titleMy: "Mount /dev/loop0p1",
      command: "mount /dev/loop0p1 /mnt && findmnt /mnt",
      runAs: "root",
      risk: "loop-device-only",
      needsNetwork: false,
      predictPromptMy: "ဘာဖြစ်မည်နည်း?",
      expect: [
        {
          kind: "regex",
          value: "/mnt\\s+/dev/loop\\d+p\\d+",
          hintMy: "findmnt /mnt output ထည့်ပါ",
        },
      ],
      traceId: "trace.mount.test",
      animation: {
        scene: "KernelStack2D",
        phases: ["kernel-path"],
      },
      cleanup: ["sudo umount /mnt"],
      capturedOn: "Rocky Linux 9.4",
      beyondBook: true,
    },
  ],
};

describe("OutputValidator & LabRunner", () => {
  it("validates regex and contains rules", () => {
    const ok = validateLabOutput("/mnt /dev/loop0p1 ext4", sampleLab.steps[0].expect);
    expect(ok.passed).toBe(true);

    const bad = validateLabOutput("nothing", sampleLab.steps[0].expect);
    expect(bad.passed).toBe(false);
    expect(bad.hints[0]).toContain("findmnt");
  });

  it("records predicted: false on skip and unlocks TraceReplay + validation", () => {
    render(
      <LabRunner
        lab={sampleLab}
        tracesById={new Map([[sampleTrace.id, sampleTrace]])}
      />
    );

    const validateBtn = screen.getByRole("button", { name: "Validate Output" });
    expect(validateBtn).toBeDisabled();

    fireEvent.click(
      screen.getByRole("button", { name: /Skip Predict/i })
    );

    expect(validateBtn).not.toBeDisabled();
    expect(useProgressStore.getState().labSteps["L4.4.1"].predicted).toBe(false);
    expect(screen.getByTestId("trace-replay")).toBeInTheDocument();

    const textarea = screen.getByPlaceholderText(/Rocky Linux VM/i);
    fireEvent.change(textarea, {
      target: { value: "/mnt /dev/loop0p1 ext4 rw,relatime,seclabel" },
    });
    fireEvent.click(validateBtn);

    expect(screen.getByRole("status")).toHaveTextContent("Output မှန်ကန်ပါသည်။");
    expect(useProgressStore.getState().labSteps["L4.4.1"].completed).toBe(true);
  });
});
