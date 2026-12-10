import { z } from "zod";

/**
 * Book-first curriculum contracts (AGENTS.md v4 §3, §8.1).
 *
 * These schemas are intentionally Node-safe (no DOM / Vite imports) so the
 * audit scripts, tests, and the browser registry can all use the same source
 * of truth.
 */

export const CourseId = z.enum([
  "linux",
  "git",
  "docker",
  "cicd",
  "aws",
  "iac",
  "k8s",
  "sre",
  "go",
  "capstone",
]);
export type CourseId = z.infer<typeof CourseId>;

export const Role = z.enum(["linux-sysadmin", "devops", "cloud", "sre"]);
export type Role = z.infer<typeof Role>;

export const CourseLevel = z.enum([
  "Beginner",
  "Intermediate",
  "Advanced",
]);
export type CourseLevel = z.infer<typeof CourseLevel>;

export const CourseStatus = z.enum(["legacy", "migrated"]);
export type CourseStatus = z.infer<typeof CourseStatus>;

export const ChapterKind = z.enum([
  "book-chapter",
  "orientation",
  "appendix",
  "capstone",
]);
export type ChapterKind = z.infer<typeof ChapterKind>;

export const BookKind = z.enum([
  "pdf",
  "epub",
  "markdown",
  "repo",
  "integration",
]);
export type BookKind = z.infer<typeof BookKind>;

export const ExamStandard = z.enum(["rhcsa-rhce", "hands-on"]);
export type ExamStandard = z.infer<typeof ExamStandard>;

export const BookRef = z
  .object({
    title: z.string().min(1),
    edition: z.string().min(1),
    author: z.string().min(1),
    /** Local path or glob. Gitignored source; never committed. */
    localPath: z.string().min(1),
    kind: BookKind,
    /** Number of numbered book chapters (excluding preface/appendices). */
    chapterCount: z.number().int().positive(),
  })
  .strict();
export type BookRef = z.infer<typeof BookRef>;

export const LevelBand = z
  .object({
    level: CourseLevel,
    from: z.string().min(1),
    to: z.string().min(1),
    outcomeMy: z.string().min(1),
  })
  .strict();
export type LevelBand = z.infer<typeof LevelBand>;

/**
 * One learning chapter. `bookChapter` is a number for numbered chapters, or a
 * string such as `"preface"`, `"appendix-A"`, or `"capstone"`.
 */
export const ChapterEntry = z
  .object({
    code: z.string().min(1),
    kind: ChapterKind,
    bookChapter: z.union([z.number().int().positive(), z.string().min(1)]),
    bookOrder: z.number().int().positive(),
    courseOrder: z.number().int().positive(),
    level: CourseLevel,
    titleEn: z.string().min(1),
    titleMy: z.string().min(1),
    /** Repo-relative directory containing content.mdx / labs.json / quiz.json. */
    dir: z.string().min(1),
    bookSections: z.array(z.string().min(1)).min(1),
    roleTags: z.array(Role).min(1),
    learningOutcomesMy: z.array(z.string().min(1)).min(3),
    prerequisites: z.array(z.string().min(1)).default([]),
    estimatedMinutes: z.number().int().positive(),
    supplementary: z.boolean().default(false),
    orderRationaleMy: z.string().min(1).optional(),
    depthExceptionMy: z.string().min(1).optional(),
  })
  .strict();
export type ChapterEntry = z.infer<typeof ChapterEntry>;

const LEVEL_RANK: Record<CourseLevel, number> = {
  Beginner: 0,
  Intermediate: 1,
  Advanced: 2,
};

function checkChapterOrder(
  chapters: ChapterEntry[],
  ctx: z.RefinementCtx
): void {
  const codes = new Set<string>();
  const bookOrders = new Set<number>();

  chapters.forEach((chapter, index) => {
    if (codes.has(chapter.code)) {
      ctx.addIssue({
        code: "custom",
        path: ["chapters", index, "code"],
        message: `Duplicate chapter code "${chapter.code}"`,
      });
    }
    codes.add(chapter.code);

    if (bookOrders.has(chapter.bookOrder)) {
      ctx.addIssue({
        code: "custom",
        path: ["chapters", index, "bookOrder"],
        message: `Duplicate bookOrder ${chapter.bookOrder}`,
      });
    }
    bookOrders.add(chapter.bookOrder);

    if (chapter.courseOrder !== index + 1) {
      ctx.addIssue({
        code: "custom",
        path: ["chapters", index, "courseOrder"],
        message: `courseOrder must be contiguous: expected ${
          index + 1
        }, got ${chapter.courseOrder}`,
      });
    }

    if (index > 0) {
      const prev = chapters[index - 1];
      if (LEVEL_RANK[chapter.level] < LEVEL_RANK[prev.level]) {
        ctx.addIssue({
          code: "custom",
          path: ["chapters", index, "level"],
          message: `Level regression: "${chapter.code}" is ${chapter.level} after "${prev.code}" ${prev.level}`,
        });
      }
    }
  });
}

/**
 * Full course manifest. Legacy courses may have `chapters: []` during
 * migration; migrated courses must contain at least `targetChapterCount`
 * chapters, in book order and with monotonic levels.
 */
export const CourseManifest = z
  .object({
    schemaVersion: z.literal(4),
    id: CourseId,
    number: z.string().regex(/^\d{2}$/),
    slug: z.string().min(1),
    titleEn: z.string().min(1),
    titleMy: z.string().min(1),
    primaryBook: BookRef,
    supplementarySources: z.array(BookRef).default([]),
    roles: z.array(Role).min(1),
    levelBands: z.array(LevelBand).min(2).max(3),
    chapters: z.array(ChapterEntry).default([]),
    /** Core chapters the book must contribute once migrated. */
    targetChapterCount: z.number().int().positive(),
    examsFile: z.string().min(1),
    examStandard: ExamStandard,
    status: CourseStatus,
    /** Existing track-based entry point while status === "legacy". */
    legacySource: z.string().min(1).optional(),
    migrationNotesMy: z.string().min(1).optional(),
  })
  .strict()
  .superRefine((manifest, ctx) => {
    checkChapterOrder(manifest.chapters, ctx);

    const levels = manifest.levelBands.map((band) => band.level);
    if (new Set(levels).size !== levels.length) {
      ctx.addIssue({
        code: "custom",
        path: ["levelBands"],
        message: "levelBands must not repeat a level",
      });
    }
    const ranks = levels.map((level) => LEVEL_RANK[level]);
    for (let i = 1; i < ranks.length; i += 1) {
      if (ranks[i] <= ranks[i - 1]) {
        ctx.addIssue({
          code: "custom",
          path: ["levelBands", i],
          message: "levelBands must be ordered Beginner → Intermediate → Advanced",
        });
      }
    }

    if (manifest.status === "migrated") {
      if (manifest.chapters.length < manifest.targetChapterCount) {
        ctx.addIssue({
          code: "custom",
          path: ["chapters"],
          message: `Migrated course "${manifest.id}" has ${manifest.chapters.length} chapters; target is ${manifest.targetChapterCount}`,
        });
      }
      if (!manifest.chapters.some((chapter) => chapter.kind === "book-chapter")) {
        ctx.addIssue({
          code: "custom",
          path: ["chapters"],
          message: `Migrated course "${manifest.id}" must contain at least one book-chapter`,
        });
      }
    }

    if (manifest.status === "legacy" && !manifest.legacySource) {
      ctx.addIssue({
        code: "custom",
        path: ["legacySource"],
        message: "Legacy courses must declare a legacySource",
      });
    }

    if (
      manifest.id === "capstone" &&
      manifest.primaryBook.kind !== "integration"
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["primaryBook", "kind"],
        message: "Capstone has no single book; primaryBook.kind must be integration",
      });
    }
  });
export type CourseManifest = z.infer<typeof CourseManifest>;

export const CourseManifestFile = z.array(CourseManifest);
export type CourseManifestFile = z.infer<typeof CourseManifestFile>;

/**
 * RHCSA/RHCE objective matrix for the Linux course. Each domain must map to
 * real chapters, real labs, and real exam gates; the audit hard-fails on
 * orphans once Linux is `migrated`.
 */
export const LinuxObjective = z
  .object({
    id: z.string().min(1),
    titleEn: z.string().min(1),
    chapterRefs: z.array(z.string().min(1)).min(1),
    labRefs: z.array(z.string().min(1)).min(1),
    examGateRefs: z.array(z.string().min(1)).min(1),
  })
  .strict();
export type LinuxObjective = z.infer<typeof LinuxObjective>;

export const LinuxObjectives = z
  .object({
    courseId: z.literal("linux"),
    domains: z.array(LinuxObjective).length(10),
  })
  .strict();
export type LinuxObjectives = z.infer<typeof LinuxObjectives>;
