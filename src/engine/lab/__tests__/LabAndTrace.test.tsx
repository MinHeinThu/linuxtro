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
      gate: {
        validator: "regex:/mnt\\s+/dev/loop\\d+p\\d+",
        failHintMy: "findmnt /mnt output တွင် mount ရလဒ် မပေါ်သေးပါ။",
        passTraceMy: "Gate pass — VFS mount table တွင် ချိတ်ဆက်ပြီးဖြစ်သည်။",
      },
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

  it("requires a prediction (no skip bypass) before the gate output can be validated", () => {
    render(
      <LabRunner
        lab={sampleLab}
        tracesById={new Map([[sampleTrace.id, sampleTrace]])}
      />
    );

    const validateBtn = screen.getByRole("button", { name: "Validate Output" });
    expect(validateBtn).toBeDisabled();
    expect(
      screen.queryByRole("button", { name: /Skip Predict/i })
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("lab-gate-contract")).toHaveTextContent(
      "regex:/mnt"
    );

    fireEvent.change(screen.getByPlaceholderText(/သင်ထင်မြင်ချက်/i), {
      target: { value: "mount ဖြစ်သွားမည်" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm Prediction & Unlock/i })
    );

    expect(validateBtn).not.toBeDisabled();
    expect(useProgressStore.getState().labSteps["L4.4.1"].predicted).toBe(true);
    expect(screen.getByTestId("trace-replay")).toBeInTheDocument();

    const textarea = screen.getByPlaceholderText(/Rocky Linux VM/i);
    fireEvent.change(textarea, {
      target: { value: "/mnt /dev/loop0p1 ext4 rw,relatime,seclabel" },
    });
    fireEvent.click(validateBtn);

    expect(screen.getByRole("status")).toHaveTextContent("Output မှန်ကန်ပါသည်။");
    expect(screen.getByRole("status")).toHaveTextContent("Gate passed");
    expect(useProgressStore.getState().labSteps["L4.4.1"].completed).toBe(true);
  });

  it("keeps step N+1 locked until step N passes its gate", () => {
    const twoStepLab: Lab = {
      ...sampleLab,
      steps: [
        sampleLab.steps[0],
        {
          ...sampleLab.steps[0],
          id: "L4.4.2",
          titleMy: "Verify mount survives read",
          expect: [
            {
              kind: "contains",
              value: "hello",
              hintMy: "cat output တွင် hello ပါရမည်",
            },
          ],
          gate: {
            validator: "contains:hello",
            failHintMy: "cat output တွင် hello မတွေ့ရသေးပါ။",
            passTraceMy: "Gate pass — file read အောင်မြင်သည်။",
          },
        },
      ],
    };

    render(
      <LabRunner
        lab={twoStepLab}
        tracesById={new Map([[sampleTrace.id, sampleTrace]])}
      />
    );

    expect(screen.getByTestId("lab-step-locked")).toHaveTextContent(
      "Verify mount survives read"
    );
    expect(screen.getByTestId("lab-gate-progress")).toHaveTextContent("gates: 0/2");

    fireEvent.change(screen.getByPlaceholderText(/သင်ထင်မြင်ချက်/i), {
      target: { value: "mount ဖြစ်သွားမည်" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm Prediction & Unlock/i })
    );
    fireEvent.change(screen.getByPlaceholderText(/Rocky Linux VM/i), {
      target: { value: "/mnt /dev/loop0p1 ext4 rw" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Validate Output" }));

    expect(screen.queryByTestId("lab-step-locked")).not.toBeInTheDocument();
    expect(screen.getByTestId("lab-gate-progress")).toHaveTextContent("gates: 1/2");
  });

  it("shows clear unlocked banner after Confirm Prediction & Unlock and supports Exam Mode", () => {
    render(
      <LabRunner
        lab={sampleLab}
        tracesById={new Map([[sampleTrace.id, sampleTrace]])}
      />
    );

    const predictInput = screen.getByPlaceholderText(/သင်ထင်မြင်ချက်/i);
    fireEvent.change(predictInput, { target: { value: "mount ဖြစ်သွားမည်" } });
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm Prediction & Unlock/i })
    );
    expect(screen.getByTestId("lab-unlocked-banner")).toHaveTextContent("Unlocked");
    expect(screen.getByTestId("lab-unlocked-banner")).toHaveTextContent("mount ဖြစ်သွားမည်");
    expect(screen.getByTestId("lab-prediction-reveal")).toHaveTextContent("findmnt /mnt");
    expect(screen.getByTestId("lab-unlocked-banner")).toHaveTextContent("VFS mount table");

    // Switch to Exam Mode -> command should be hidden
    fireEvent.click(screen.getByRole("button", { name: /Exam Mode/i }));
    expect(screen.getByTestId("exam-hidden-cmd")).toBeInTheDocument();

    const textarea = screen.getByPlaceholderText(/Rocky Linux VM/i);
    fireEvent.change(textarea, {
      target: { value: "/mnt /dev/loop0p1 ext4 rw" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Validate Output" }));
    expect(screen.getByRole("status")).toHaveTextContent("solved independently");
  });

  it("renders Part 1 guided-build badge and scenarioMy in guided mode by default", () => {
    const buildLab: Lab = {
      ...sampleLab,
      kind: "guided-build",
      scenarioMy: "Isolated sandbox ထဲတွင် ကိုယ်တိုင် အစမှအဆုံး ဆောက်ပြီး စမ်းသပ်ပါ။",
    };

    render(
      <LabRunner
        lab={buildLab}
        tracesById={new Map([[sampleTrace.id, sampleTrace]])}
      />
    );

    expect(screen.getByTestId("lab-part-badge")).toHaveTextContent(
      "PART 1 · HANDS-ON BUILD"
    );
    expect(screen.getByTestId("lab-scenario")).toHaveTextContent(
      "Hands-On Build Goal"
    );
    expect(screen.queryByTestId("exam-hidden-cmd")).not.toBeInTheDocument();
  });

  it("opens Part 2 problem-solving labs in challenge mode with hidden solution, progressive hint, and visible verifyCommand", () => {
    const incidentLab: Lab = {
      ...sampleLab,
      id: "L12.incident",
      kind: "problem-solving",
      scenarioMy:
        "Backup rsync target ပျက်နေသည်။ Permission နှင့် trailing slash ပြဿနာကို ကိုယ်တိုင် ရှာပြင်ပါ။",
      steps: [
        {
          ...sampleLab.steps[0],
          id: "L12.incident.1",
          setup: "mkdir -p /tmp/lt_inc_src /tmp/lt_inc_dst && chmod 000 /tmp/lt_inc_dst",
          command: "chmod 755 /tmp/lt_inc_dst && rsync -a /tmp/lt_inc_src/ /tmp/lt_inc_dst/",
          verifyCommand: "test -w /tmp/lt_inc_dst && echo SYNC_OK",
          risk: "modifies-files",
          runAs: "user",
          expect: [
            {
              kind: "contains",
              value: "SYNC_OK",
              hintMy: "Verify command output တွင် SYNC_OK ပါဝင်ရမည်။",
            },
          ],
          gate: {
            validator: "contains:SYNC_OK",
            failHintMy: "Destination directory permission (ls -ld /tmp/lt_inc_dst) ကို စစ်ပါ။",
            passTraceMy: "Gate pass — destination permission ပြန်ကောင်းပြီး sync အောင်မြင်သည်။",
          },
          cleanup: ["rm -rf /tmp/lt_inc_src /tmp/lt_inc_dst"],
        },
      ],
    };

    render(
      <LabRunner
        lab={incidentLab}
        tracesById={new Map([[sampleTrace.id, sampleTrace]])}
      />
    );

    expect(screen.getByTestId("lab-part-badge")).toHaveTextContent(
      "PART 2 · PROBLEM SOLVING"
    );
    expect(screen.getByTestId("lab-scenario")).toHaveTextContent(
      "Incident Ticket & Objective"
    );
    // Solution command hidden by default, verifyCommand visible
    expect(screen.getByTestId("exam-hidden-cmd")).toBeInTheDocument();
    expect(screen.getByTestId("lab-verify-cmd")).toHaveTextContent(
      "test -w /tmp/lt_inc_dst && echo SYNC_OK"
    );
    expect(screen.queryByText(/chmod 755 \/tmp\/lt_inc_dst/)).not.toBeInTheDocument();

    // Progressive diagnostic hint appears without exposing full reference solution
    fireEvent.click(screen.getByRole("button", { name: "Show Hint" }));
    expect(screen.getByTestId("lab-diagnostic-hint")).toHaveTextContent(
      "Destination directory permission"
    );
    expect(screen.queryByText(/chmod 755 \/tmp\/lt_inc_dst/)).not.toBeInTheDocument();

    // Can validate output directly without prediction gate blocker
    fireEvent.change(screen.getByPlaceholderText(/Rocky Linux VM/i), {
      target: { value: "SYNC_OK" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Validate Output" }));
    expect(screen.getByRole("status")).toHaveTextContent("solved independently");

    // Reference solution only appears when explicitly requested
    fireEvent.click(
      screen.getByRole("button", { name: "Reveal Reference Solution" })
    );
    expect(screen.getByText(/chmod 755 \/tmp\/lt_inc_dst/)).toBeInTheDocument();
  });
});
