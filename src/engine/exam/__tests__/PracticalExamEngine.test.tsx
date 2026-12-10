import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { PracticalExam } from "../../../schema";
import { evaluateExamGate, evaluateMilestone, scoreExam } from "../ExamEvaluator";
import { PracticalExamEngine } from "../PracticalExamEngine";
import { useProgressStore } from "../../store/progressStore";

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  useProgressStore.getState().resetProgress();
});

const exam: PracticalExam = {
  id: "exam.test.1",
  code: "PEX-T",
  courseId: "linux",
  titleMy: "Broken mount နှင့် fstab ပြုပြင်ခြင်း",
  titleEn: "Broken mount & fstab repair",
  durationMinutes: 45,
  passPercent: 70,
  targetDistro: "Rocky Linux 9 (disposable VM)",
  overviewMy: "Broken system state ကို ကိုယ်တိုင်ပြုပြင်၍ end-state gates ဖြင့် အတည်ပြုပါ။",
  brokenStateMy: "ext4 loop mount ပျက်နေပြီး fstab တွင် option typo ရှိသည်။",
  setupCmd: "mkdir -p /var/tmp/lt_pex_test",
  milestones: [
    {
      id: "PEXT-M1",
      titleMy: "Mount ကို ပြန်တည်ဆောက်ပါ",
      objectiveMy: "ext4 filesystem ကို /mnt/lt_pex_test တွင် rw ဖြင့် mount လုပ်ပါ။",
      brokenStateMy: "/mnt/lt_pex_test သည် unmounted ဖြစ်နေသည်။",
      runAs: "root",
      risk: "loop-device-only",
      setupCmd: "mkdir -p /mnt/lt_pex_test",
      verifyCmd: "findmnt -no TARGET,FSTYPE,OPTIONS /mnt/lt_pex_test",
      gates: [
        {
          id: "PEXT-M1-G1",
          kind: "regex",
          value: "/mnt/lt_pex_test\\s+ext4\\s+.*\\brw\\b",
          labelMy: "ext4 mounted rw",
          failHintMy: "findmnt output တွင် ext4 rw mount မတွေ့ရသေးပါ။",
          passTraceMy: "Mount table တွင် ext4 rw ပေါ်လာသည်။",
        },
      ],
      points: 40,
      cleanup: [],
      beyondBook: false,
    },
    {
      id: "PEXT-M2",
      titleMy: "fstab option ကို ပြင်ပါ",
      objectiveMy: "defualts typo ကို defaults,nofail သို့ ပြောင်းပါ။",
      brokenStateMy: "Staged fstab ထဲတွင် defualts ရှိနေသည်။",
      runAs: "user",
      risk: "modifies-files",
      setupCmd: "printf '/dev/sdb1 /mnt/lt_pex_test ext4 defualts 0 0\\n' > /var/tmp/lt_pex_test/test.fstab",
      verifyCmd: "cat /var/tmp/lt_pex_test/test.fstab",
      gates: [
        {
          id: "PEXT-M2-G1",
          kind: "absent",
          value: "defualts",
          labelMy: "no option typo",
          failHintMy: "defualts typo ကျန်နေသေးသည်။",
          passTraceMy: "Option typo မရှိတော့ပါ။",
        },
        {
          id: "PEXT-M2-G2",
          kind: "contains",
          value: "defaults,nofail",
          labelMy: "safe options",
          failHintMy: "defaults,nofail မပါသေးပါ။",
          passTraceMy: "nofail safety option ပါဝင်သည်။",
        },
      ],
      points: 60,
      cleanup: [],
      beyondBook: false,
    },
  ],
  cleanup: ["rm -rf /var/tmp/lt_pex_test"],
};

describe("ExamEvaluator", () => {
  it("validates regex, contains, absent and exitCode gates on final-state evidence", () => {
    const gate = exam.milestones[0].gates[0];
    expect(
      evaluateExamGate(gate, {
        output: "/mnt/lt_pex_test ext4 rw,relatime",
      }).passed
    ).toBe(true);
    expect(evaluateExamGate(gate, { output: "nothing" }).passed).toBe(false);

    const absent = exam.milestones[1].gates[0];
    expect(evaluateExamGate(absent, { output: "defaults,nofail" }).passed).toBe(
      true
    );
    expect(evaluateExamGate(absent, { output: "defualts" }).passed).toBe(false);

    const exitGate = {
      ...gate,
      id: "g-exit",
      kind: "exitCode" as const,
      value: "0",
    };
    expect(evaluateExamGate(exitGate, { exitCode: "0" }).passed).toBe(true);
    expect(evaluateExamGate(exitGate, { exitCode: "2" }).passed).toBe(false);
  });

  it("passes a milestone only when every gate passes and scores accordingly", () => {
    const m2 = exam.milestones[1];
    const partial = evaluateMilestone(m2, { output: "defualts" });
    expect(partial.failedGateIds).toContain("PEXT-M2-G1");
    expect(partial.passed).toBe(false);

    const full = evaluateMilestone(m2, {
      output: "UUID=1234 /mnt/lt_pex_test ext4 defaults,nofail 0 0",
    });
    expect(full.passed).toBe(true);

    expect(scoreExam(exam, ["PEXT-M2"]).percent).toBe(60);
    expect(scoreExam(exam, ["PEXT-M1", "PEXT-M2"]).percent).toBe(100);
    expect(scoreExam(exam, ["PEXT-M1", "PEXT-M2"]).passed).toBe(true);
  });
});

describe("PracticalExamEngine", () => {
  it("renders a broken system state with no multiple-choice controls", () => {
    render(<PracticalExamEngine exam={exam} />);

    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.getByText(/Broken mount နှင့် fstab/)).toBeInTheDocument();
    expect(screen.getByText(/ext4 loop mount ပျက်နေပြီး/)).toBeInTheDocument();
  });

  it("keeps milestone N+1 locked until milestone N passes its end-state gates", () => {
    render(<PracticalExamEngine exam={exam} />);

    expect(screen.getByTestId("exam-milestone-locked")).toHaveTextContent(
      "fstab option"
    );

    const evidence = screen.getByTestId("exam-evidence-PEXT-M1");
    fireEvent.change(evidence, { target: { value: "not mounted yet" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify End State" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "End-state check failed"
    );
    expect(screen.getByTestId("exam-milestone-locked")).toBeInTheDocument();

    fireEvent.change(evidence, {
      target: { value: "/mnt/lt_pex_test ext4 rw,relatime" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Verify End State" }));

    expect(screen.queryByTestId("exam-milestone-locked")).not.toBeInTheDocument();
    expect(screen.getByTestId("exam-score-panel")).toHaveTextContent(
      "milestones passed: 1/2"
    );

    const m2Evidence = screen.getByTestId("exam-evidence-PEXT-M2");
    fireEvent.change(m2Evidence, {
      target: { value: "UUID=1234 /mnt/lt_pex_test ext4 defaults,nofail 0 0" },
    });
    fireEvent.click(
      screen.getAllByRole("button", { name: "Verify End State" })[1]
    );

    expect(screen.getByTestId("exam-score-panel")).toHaveTextContent(
      "milestones passed: 2/2"
    );

    const submit = screen.getByRole("button", { name: /Submit & Grade Exam/ });
    expect(submit).not.toBeDisabled();
    fireEvent.click(submit);
    expect(screen.getByTestId("exam-score-panel")).toHaveTextContent("PASS");
  });
  it("records the exam start and allows a partial attempt to fail honestly", () => {
    render(<PracticalExamEngine exam={exam} />);

    expect(
      useProgressStore.getState().exams[exam.id]?.startedAt
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Submit & Grade Exam/ }));

    expect(screen.getByTestId("exam-score-panel")).toHaveTextContent("0%");
    expect(screen.getByTestId("exam-score-panel")).toHaveTextContent(
      "BELOW THRESHOLD"
    );

    const progress = useProgressStore.getState().exams[exam.id];
    expect(progress?.score).toBe(0);
    expect(progress?.passed).toBe(false);
    expect(progress?.submittedAt).toBeTruthy();
  });

});
