import { z } from "zod";

/**
 * Diagnostic Quiz Question contract (§5.4, §8).
 */
export const Question = z.object({
  id: z.string().min(1),
  type: z.enum([
    "mcq",
    "command-fill",
    "output-interpret",
    "ordering",
    "predict-reveal",
    "spot-the-bug",
  ]),
  conceptIds: z.array(z.string().min(1)).min(1),
  sectionRef: z.string().min(1),
  promptMy: z.string().min(1),
  options: z.array(z.string()).optional(),
  answer: z.union([z.string(), z.array(z.string())]),
  acceptableAnswers: z.array(z.string()).optional(),
  explainMy: z.string().min(1),
  // Two-argument z.record ensures compatibility across Zod 3 and Zod 4.
  distractorWhyMy: z.record(z.string(), z.string()).optional(),
  difficulty: z.enum(["core", "deep"]),
});
export type Question = z.infer<typeof Question>;

export const QuizFile = z.array(Question);
export type QuizFile = z.infer<typeof QuizFile>;
