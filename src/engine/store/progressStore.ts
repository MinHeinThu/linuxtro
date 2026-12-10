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

export const ChapterProgressSchema = z.object({
  read: z.boolean().default(false),
  labsPassed: z.array(z.string()).default([]),
  quizScore: z.number().min(0).max(100).default(0),
  completedAt: z.string().optional(),
  updatedAt: z.string(),
});
export type ChapterProgress = z.infer<typeof ChapterProgressSchema>;

export const ExamProgressSchema = z.object({
  startedAt: z.string().optional(),
  submittedAt: z.string().optional(),
  score: z.number().min(0).max(100).default(0),
  passed: z.boolean().default(false),
  updatedAt: z.string(),
});
export type ExamProgress = z.infer<typeof ExamProgressSchema>;

/**
 * v2 adds book-chapter and practical-exam progress (AGENTS.md v4 §8.5).
 * v1 snapshots remain importable; missing maps are filled with `{}`.
 */
export const ProgressSnapshotSchema = z.object({
  version: z.literal(2),
  exportedAt: z.string().optional(),
  completedConcepts: z.record(z.string(), z.boolean()),
  labSteps: z.record(z.string(), LabStepProgressSchema),
  quizHistory: z.record(z.string(), QuizHistoryEntrySchema),
  preflight: PreflightSnapshotSchema.nullable(),
  chapters: z.record(z.string(), ChapterProgressSchema),
  exams: z.record(z.string(), ExamProgressSchema),
});
export type ProgressSnapshot = z.infer<typeof ProgressSnapshotSchema>;

export const LegacyProgressSnapshotSchemaV1 = z.object({
  version: z.literal(1),
  exportedAt: z.string().optional(),
  completedConcepts: z.record(z.string(), z.boolean()),
  labSteps: z.record(z.string(), LabStepProgressSchema),
  quizHistory: z.record(z.string(), QuizHistoryEntrySchema),
  preflight: PreflightSnapshotSchema.nullable(),
});
export type LegacyProgressSnapshotV1 = z.infer<
  typeof LegacyProgressSnapshotSchemaV1
>;

export interface ProgressData {
  completedConcepts: Record<string, boolean>;
  labSteps: Record<string, LabStepProgress>;
  quizHistory: Record<string, QuizHistoryEntry>;
  preflight: PreflightSnapshot | null;
  chapters: Record<string, ChapterProgress>;
  exams: Record<string, ExamProgress>;
}

export interface ProgressState extends ProgressData {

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
  recordChapterRead: (chapterKey: string, read?: boolean) => void;
  recordChapterLabPassed: (
    chapterKey: string,
    stepId: string,
    passed?: boolean
  ) => void;
  recordChapterQuizScore: (chapterKey: string, score: number) => void;
  markChapterCompleted: (chapterKey: string, completed?: boolean) => void;
  recordExamStart: (examId: string) => void;
  recordExamResult: (examId: string, score: number, passed: boolean) => void;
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

/**
 * Stable key for a book chapter across courses, e.g. "git:G.3".
 */
export function chapterProgressKey(
  courseId: string,
  chapterCode: string
): string {
  return `${courseId}:${chapterCode}`;
}

function emptyChapter(now: string): ChapterProgress {
  return {
    read: false,
    labsPassed: [],
    quizScore: 0,
    updatedAt: now,
  };
}

function emptyExam(now: string): ExamProgress {
  return {
    score: 0,
    passed: false,
    updatedAt: now,
  };
}

function clampScore(score: number): number {
  return Math.min(100, Math.max(0, Math.round(score)));
}

/**
 * Chapter completion rule (AGENTS.md v4 §8.5):
 * explanation read + every required lab gate passed + quiz >= 80%.
 */
export function isChapterComplete(
  progress: ChapterProgress | undefined,
  requiredLabStepIds: readonly string[]
): boolean {
  if (!progress) return false;
  return (
    progress.read &&
    progress.quizScore >= 80 &&
    requiredLabStepIds.every((stepId) => progress.labsPassed.includes(stepId))
  );
}

/**
 * Fills missing v1 persisted fields so adding chapters/exams never wipes
 * existing learner progress.
 */
function normalizeProgressData(raw: unknown): ProgressData {
  const value = (
    raw && typeof raw === "object" ? raw : {}
  ) as Partial<ProgressData>;
  return {
    completedConcepts: value.completedConcepts ?? {},
    labSteps: value.labSteps ?? {},
    quizHistory: value.quizHistory ?? {},
    preflight: value.preflight ?? null,
    chapters: value.chapters ?? {},
    exams: value.exams ?? {},
  };
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      completedConcepts: {},
      labSteps: {},
      quizHistory: {},
      preflight: null,
      chapters: {},
      exams: {},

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

      recordChapterRead: (chapterKey, read = true) =>
        set((state) => {
          const now = new Date().toISOString();
          const prev = state.chapters[chapterKey] ?? emptyChapter(now);
          return {
            chapters: {
              ...state.chapters,
              [chapterKey]: {
                ...prev,
                read,
                completedAt: read ? prev.completedAt : undefined,
                updatedAt: now,
              },
            },
          };
        }),

      recordChapterLabPassed: (chapterKey, stepId, passed = true) =>
        set((state) => {
          const now = new Date().toISOString();
          const prev = state.chapters[chapterKey] ?? emptyChapter(now);
          const labsPassed = passed
            ? Array.from(new Set([...prev.labsPassed, stepId]))
            : prev.labsPassed.filter((id) => id !== stepId);
          return {
            chapters: {
              ...state.chapters,
              [chapterKey]: {
                ...prev,
                labsPassed,
                updatedAt: now,
              },
            },
          };
        }),

      recordChapterQuizScore: (chapterKey, score) =>
        set((state) => {
          const now = new Date().toISOString();
          const prev = state.chapters[chapterKey] ?? emptyChapter(now);
          return {
            chapters: {
              ...state.chapters,
              [chapterKey]: {
                ...prev,
                quizScore: Math.max(prev.quizScore, clampScore(score)),
                updatedAt: now,
              },
            },
          };
        }),

      markChapterCompleted: (chapterKey, completed = true) =>
        set((state) => {
          const now = new Date().toISOString();
          const prev = state.chapters[chapterKey] ?? emptyChapter(now);
          return {
            chapters: {
              ...state.chapters,
              [chapterKey]: {
                ...prev,
                completedAt: completed ? now : undefined,
                updatedAt: now,
              },
            },
          };
        }),

      recordExamStart: (examId) =>
        set((state) => {
          const now = new Date().toISOString();
          const prev = state.exams[examId] ?? emptyExam(now);
          return {
            exams: {
              ...state.exams,
              [examId]: {
                ...prev,
                startedAt: prev.startedAt ?? now,
                updatedAt: now,
              },
            },
          };
        }),

      recordExamResult: (examId, score, passed) =>
        set((state) => {
          const now = new Date().toISOString();
          const prev = state.exams[examId] ?? emptyExam(now);
          return {
            exams: {
              ...state.exams,
              [examId]: {
                ...prev,
                submittedAt: now,
                score: clampScore(score),
                passed,
                updatedAt: now,
              },
            },
          };
        }),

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
        const {
          completedConcepts,
          labSteps,
          quizHistory,
          preflight,
          chapters,
          exams,
        } = get();
        const payload: ProgressSnapshot = {
          version: 2,
          exportedAt: new Date().toISOString(),
          completedConcepts,
          labSteps,
          quizHistory,
          preflight,
          chapters,
          exams,
        };
        return JSON.stringify(payload, null, 2);
      },

      importProgressJson: (raw) => {
        try {
          const parsedJson: unknown = JSON.parse(raw);
          const version = (parsedJson as { version?: unknown }).version;

          if (version === 1) {
            const legacy = LegacyProgressSnapshotSchemaV1.safeParse(parsedJson);
            if (!legacy.success) {
              return { ok: false, error: legacy.error.message };
            }
            set({
              completedConcepts: legacy.data.completedConcepts,
              labSteps: legacy.data.labSteps,
              quizHistory: legacy.data.quizHistory,
              preflight: legacy.data.preflight,
              chapters: {},
              exams: {},
            });
            return { ok: true };
          }

          const validated = ProgressSnapshotSchema.safeParse(parsedJson);
          if (!validated.success) {
            return { ok: false, error: validated.error.message };
          }
          set({
            completedConcepts: validated.data.completedConcepts,
            labSteps: validated.data.labSteps,
            quizHistory: validated.data.quizHistory,
            preflight: validated.data.preflight,
            chapters: validated.data.chapters,
            exams: validated.data.exams,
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
          chapters: {},
          exams: {},
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      // v1 persisted states have no chapters/exams; fill defaults instead of
      // wiping the learner's existing concepts/labs/quiz progress.
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...normalizeProgressData(persistedState),
      }),
    }
  )
);
