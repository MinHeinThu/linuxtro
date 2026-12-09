import type { ExamGate, ExamMilestone, PracticalExam } from "../../schema";

export interface ExamGateInput {
  output?: string;
  exitCode?: string;
}

export interface ExamGateResult {
  gateId: string;
  kind: ExamGate["kind"];
  passed: boolean;
  labelMy: string;
  failHintMy: string;
  passTraceMy: string;
}

export interface MilestoneEvaluation {
  milestoneId: string;
  passed: boolean;
  earnedPoints: number;
  results: ExamGateResult[];
  failedGateIds: string[];
}

export interface ExamScore {
  earnedPoints: number;
  totalPoints: number;
  percent: number;
  passed: boolean;
}

/**
 * Evaluates a single end-state gate against the learner's pasted evidence.
 * Only final-state evidence is inspected — no MCQ answers, no hint walkthroughs.
 */
export function evaluateExamGate(
  gate: ExamGate,
  input: ExamGateInput
): ExamGateResult {
  const output = input.output ?? "";
  let passed = false;

  switch (gate.kind) {
    case "regex": {
      try {
        passed = new RegExp(gate.value, "m").test(output);
      } catch {
        passed = false;
      }
      break;
    }
    case "contains": {
      passed = output.includes(gate.value);
      break;
    }
    case "absent": {
      passed = !output.includes(gate.value);
      break;
    }
    case "exitCode": {
      passed = (input.exitCode ?? "").trim() === gate.value.trim();
      break;
    }
  }

  return {
    gateId: gate.id,
    kind: gate.kind,
    passed,
    labelMy: gate.labelMy,
    failHintMy: gate.failHintMy,
    passTraceMy: gate.passTraceMy,
  };
}

/**
 * A milestone passes only when every end-state gate passes.
 */
export function evaluateMilestone(
  milestone: ExamMilestone,
  input: ExamGateInput
): MilestoneEvaluation {
  const results = milestone.gates.map((gate) => evaluateExamGate(gate, input));
  const failedGateIds = results.filter((r) => !r.passed).map((r) => r.gateId);
  const passed = failedGateIds.length === 0;

  return {
    milestoneId: milestone.id,
    passed,
    earnedPoints: passed ? milestone.points : 0,
    results,
    failedGateIds,
  };
}

/**
 * Scores an exam from milestone IDs that already passed their end-state gates.
 */
export function scoreExam(
  exam: PracticalExam,
  passedMilestoneIds: readonly string[]
): ExamScore {
  const passed = new Set(passedMilestoneIds);
  const totalPoints = exam.milestones.reduce((acc, m) => acc + m.points, 0);
  const earnedPoints = exam.milestones.reduce(
    (acc, m) => acc + (passed.has(m.id) ? m.points : 0),
    0
  );
  const percent =
    totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

  return {
    earnedPoints,
    totalPoints,
    percent,
    passed: percent >= exam.passPercent,
  };
}
