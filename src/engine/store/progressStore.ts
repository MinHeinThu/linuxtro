import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  inferCourseIdFromConceptId,
  type ProgressCourseId,
} from "../../courses/concepts";

export const LabStepProgressSchema = z.object({
  predicted: z.boolean(),
  completed: z.boolean(),
  simulated: z.boolean().default(false),
  lastOutput: z.string().optional(),
  updatedAt: z.string(),
});
export type LabStepProgress = z.infer<typeof LabStepProgressSchema>;

export const QuizHistoryEntrySchema = z.object({
  attempts: z.number().int().nonnegative(),
  correctCount: z.number().int().nonnegative(),
  lastResult: z.enum(["correct", "wrong"]),
  intervalDays: z.union([z.literal(1), z.literal(3), z.literal(7)]),
  nextReviewAt: z.string(),
  conceptIds: z.array(z.string()),
  courseId: z.string().optional(),
  updatedAt: z.string(),
});
export type QuizHistoryEntry = z.infer<typeof QuizHistoryEntrySchema>;

export const PreflightSnapshotSchema = z.object({
  distro: z.string().optional(),
  tiers: z.object({
    A: z.boolean(),
    B: z.boolean(),
    C: z.boolean(),
  }),
  capabilities: z.array(z.string()),
  checkedAt: z.string(),
});
export type PreflightSnapshot = z.infer<typeof PreflightSnapshotSchema>;

export const ProgressSnapshotSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string().optional(),
  completedConcepts: z.record(z.string(), z.boolean()),
  labSteps: z.record(z.string(), LabStepProgressSchema),
  quizHistory: z.record(z.string(), QuizHistoryEntrySchema),
  preflight: PreflightSnapshotSchema.nullable(),
});
export type ProgressSnapshot = z.infer<typeof ProgressSnapshotSchema>;

export interface ProgressState {
  completedConcepts: Record<string, boolean>;
  labSteps: Record<string, LabStepProgress>;
  quizHistory: Record<string, QuizHistoryEntry>;
  preflight: PreflightSnapshot | null;

  markConceptCompleted: (conceptId: string, done?: boolean) => void;
  recordLabStep: (
    stepId: string,
    update: Omit<LabStepProgress, "updatedAt">
  ) => void;
  recordQuizResult: (
    questionId: string,
    correct: boolean,
    conceptIds: string[],
    now?: Date,
    courseId?: ProgressCourseId
  ) => void;
  setPreflight: (snapshot: PreflightSnapshot) => void;
  getDueReviewQuestionIds: (now?: Date, courseId?: ProgressCourseId) => string[];
  getWeakConceptIds: (courseId?: ProgressCourseId) => string[];
  getWeakConceptsByCourse: () => Record<ProgressCourseId, string[]>;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => { ok: true } | { ok: false; error: string };
  resetProgress: () => void;
}

const STORAGE_KEY = "linuxtro-progress-v1";

function addDaysIso(base: Date, days: number): string {
  const next = new Date(base.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString();
}

function nextInterval(
  prev: 1 | 3 | 7 | undefined,
  correct: boolean
): 1 | 3 | 7 {
  if (!correct) return 1;
  if (prev === undefined) return 3;
  if (prev === 1) return 3;
  return 7;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      completedConcepts: {},
      labSteps: {},
      quizHistory: {},
      preflight: null,

      markConceptCompleted: (conceptId, done = true) =>
        set((state) => ({
          completedConcepts: {
            ...state.completedConcepts,
            [conceptId]: done,
          },
        })),

      recordLabStep: (stepId, update) =>
        set((state) => ({
          labSteps: {
            ...state.labSteps,
            [stepId]: {
              ...update,
              updatedAt: new Date().toISOString(),
            },
          },
        })),

      recordQuizResult: (
        questionId,
        correct,
        conceptIds,
        now = new Date(),
        courseId
      ) =>
        set((state) => {
          const prev = state.quizHistory[questionId];
          const intervalDays = nextInterval(prev?.intervalDays, correct);
          const resolvedCourseId: ProgressCourseId =
            courseId ??
            (conceptIds[0]
              ? inferCourseIdFromConceptId(conceptIds[0])
              : "linux");
          return {
            quizHistory: {
              ...state.quizHistory,
              [questionId]: {
                attempts: (prev?.attempts ?? 0) + 1,
                correctCount: (prev?.correctCount ?? 0) + (correct ? 1 : 0),
                lastResult: correct ? "correct" : "wrong",
                intervalDays,
                nextReviewAt: addDaysIso(now, intervalDays),
                conceptIds,
                courseId: resolvedCourseId,
                updatedAt: now.toISOString(),
              },
            },
          };
        }),

      setPreflight: (snapshot) => set({ preflight: snapshot }),

      getDueReviewQuestionIds: (now = new Date(), courseId) => {
        const nowIso = now.toISOString();
        return Object.entries(get().quizHistory)
          .filter(([, entry]) => {
            if (entry.nextReviewAt > nowIso) return false;
            if (!courseId) return true;
            const entryCourse =
              entry.courseId ??
              (entry.conceptIds[0]
                ? inferCourseIdFromConceptId(entry.conceptIds[0])
                : "linux");
            return entryCourse === courseId;
          })
          .map(([id]) => id);
      },

      getWeakConceptIds: (courseId) => {
        const weak = new Set<string>();
        for (const entry of Object.values(get().quizHistory)) {
          if (entry.lastResult !== "wrong") continue;
          const entryCourse =
            entry.courseId ??
            (entry.conceptIds[0]
              ? inferCourseIdFromConceptId(entry.conceptIds[0])
              : "linux");
          if (courseId && entryCourse !== courseId) continue;
          for (const cid of entry.conceptIds) {
            if (!courseId || inferCourseIdFromConceptId(cid) === courseId) {
              weak.add(cid);
            }
          }
        }
        return Array.from(weak);
      },

      getWeakConceptsByCourse: () => {
        const grouped: Record<ProgressCourseId, Set<string>> = {
          linux: new Set(),
          git: new Set(),
          docker: new Set(),
          cicd: new Set(),
          aws: new Set(),
          iac: new Set(),
          k8s: new Set(),
          sre: new Set(),
          go: new Set(),
          capstone: new Set(),
        };
        for (const entry of Object.values(get().quizHistory)) {
          if (entry.lastResult !== "wrong") continue;
          for (const cid of entry.conceptIds) {
            const owner = inferCourseIdFromConceptId(cid);
            grouped[owner].add(cid);
          }
        }
        return {
          linux: Array.from(grouped.linux),
          git: Array.from(grouped.git),
          docker: Array.from(grouped.docker),
          cicd: Array.from(grouped.cicd),
          aws: Array.from(grouped.aws),
          iac: Array.from(grouped.iac),
          k8s: Array.from(grouped.k8s),
          sre: Array.from(grouped.sre),
          go: Array.from(grouped.go),
          capstone: Array.from(grouped.capstone),
        };
      },

      exportProgressJson: () => {
        const { completedConcepts, labSteps, quizHistory, preflight } = get();
        const payload: ProgressSnapshot = {
          version: 1,
          exportedAt: new Date().toISOString(),
          completedConcepts,
          labSteps,
          quizHistory,
          preflight,
        };
        return JSON.stringify(payload, null, 2);
      },

      importProgressJson: (raw) => {
        try {
          const parsedJson: unknown = JSON.parse(raw);
          const validated = ProgressSnapshotSchema.safeParse(parsedJson);
          if (!validated.success) {
            return { ok: false, error: validated.error.message };
          }
          set({
            completedConcepts: validated.data.completedConcepts,
            labSteps: validated.data.labSteps,
            quizHistory: validated.data.quizHistory,
            preflight: validated.data.preflight,
          });
          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            error: err instanceof Error ? err.message : "Invalid JSON",
          };
        }
      },

      resetProgress: () =>
        set({
          completedConcepts: {},
          labSteps: {},
          quizHistory: {},
          preflight: null,
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
    }
  )
);
