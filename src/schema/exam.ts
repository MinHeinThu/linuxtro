import { z } from "zod";
import { LabEnvTier, Risk } from "./lab";

/**
 * Practical (performance-based) exam gate kinds.
 *
 * Every gate validates the learner's FINAL system state — never a multiple-choice
 * answer and never a step-by-step hint path (§3 Rule C).
 */
export const ExamGateKind = z.enum([
  "regex", // pasted end-state evidence must match this regular expression
  "contains", // pasted end-state evidence must contain this literal text
  "absent", // pasted end-state evidence must NOT contain this literal text
  "exitCode", // end-state check command must exit with this code
]);
export type ExamGateKind = z.infer<typeof ExamGateKind>;

/**
 * Single end-state verification gate inside an exam milestone.
 */
export const ExamGate = z
  .strictObject({
    id: z.string().min(1),
    kind: ExamGateKind,
    value: z.string().min(1),
    labelMy: z.string().min(1), // which end-state property is being verified
    failHintMy: z.string().min(1), // diagnostic only — never a walkthrough
    passTraceMy: z.string().min(1),
  })
  .strict();
export type ExamGate = z.infer<typeof ExamGate>;

/**
 * One milestone of a broken system state that must be repaired.
 * No `options`/`answer`/`solutionCmd` fields are allowed: grading is purely
 * end-state driven, so `.strict()` rejects MCQ-style payloads.
 */
export const ExamMilestone = z
  .strictObject({
    id: z.string().min(1),
    titleMy: z.string().min(1),
    objectiveMy: z.string().min(1), // ticket-style problem statement
    brokenStateMy: z.string().min(1), // what is intentionally broken
    runAs: z.enum(["user", "root"]),
    risk: Risk,
    tier: LabEnvTier.optional(),
    setupCmd: z.string().min(1), // stages the broken state
    verifyCmd: z.string().min(1), // end-state inspection the learner runs
    gates: z.array(ExamGate).min(1),
    /** Chapter codes this milestone assesses (required for migrated courses). */
    chapterRefs: z.array(z.string().min(1)).optional(),
    roleOutcomeMy: z.string().min(1).optional(),
    points: z.number().int().positive(),
    cleanup: z.array(z.string()).default([]),
    beyondBook: z.boolean().default(false),
  })
  .strict();
export type ExamMilestone = z.infer<typeof ExamMilestone>;

/**
 * Hands-on, unguided practical exam graded by multi-milestone end-state gates (§3 Rule C).
 */
export const PracticalExam = z
  .strictObject({
    id: z.string().min(1),
    code: z.string().min(1),
    courseId: z.string().min(1),
    titleMy: z.string().min(1),
    titleEn: z.string().min(1),
    durationMinutes: z.number().int().positive(),
    passPercent: z.number().int().min(1).max(100),
    targetDistro: z.string().min(1),
    overviewMy: z.string().min(1),
    brokenStateMy: z.string().min(1),
    setupCmd: z.string().min(1),
    /** Practical exam coverage metadata (required for migrated courses). */
    level: z
      .enum(["Beginner", "Intermediate", "Advanced", "Comprehensive"])
      .optional(),
    chapterRefs: z.array(z.string().min(1)).optional(),
    roleTags: z.array(z.string().min(1)).optional(),
    milestones: z.array(ExamMilestone).min(2),
    cleanup: z.array(z.string()).default([]),
    safetyNoteMy: z.string().optional(),
  })
  .strict();
export type PracticalExam = z.infer<typeof PracticalExam>;

export const ExamsFile = z.array(PracticalExam);
export type ExamsFile = z.infer<typeof ExamsFile>;
