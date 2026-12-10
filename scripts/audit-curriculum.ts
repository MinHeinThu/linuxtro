import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { COURSE_MANIFESTS } from "../src/curriculum/index";
import {
  ExamsFile,
  LabsFile,
  QuizFile,
  type ChapterEntry,
  type CourseManifest,
  type CourseLevel,
} from "../src/schema";

/**
 * Book-first curriculum audit (AGENTS.md v4 §8.6).
 *
 * Design:
 * - Structure checks run for every course.
 * - Depth/lab/quiz/exam checks are hard errors only for `migrated` courses.
 * - `legacy` courses get warnings + a TODO count so the migration can proceed
 *   one course at a time without blocking the build.
 */

export type AuditSeverity = "error" | "warn";

export interface AuditIssue {
  severity: AuditSeverity;
  code: string;
  message: string;
}

export interface CourseAudit {
  manifest: CourseManifest;
  issues: AuditIssue[];
  chapterCount: number;
  labCount: number;
  quizCount: number;
  examCount: number;
}

export interface CurriculumAudit {
  courses: CourseAudit[];
  issues: AuditIssue[];
  migratedCount: number;
  legacyCount: number;
  targetChapterCount: number;
}

interface Floors {
  words: number;
  h3: number;
  labs: number;
  steps: number;
  quizzes: number;
}

const LEVEL_FLOORS: Record<CourseLevel, Floors> = {
  Beginner: { words: 1500, h3: 5, labs: 2, steps: 4, quizzes: 5 },
  Intermediate: { words: 2000, h3: 6, labs: 2, steps: 5, quizzes: 6 },
  Advanced: { words: 2500, h3: 7, labs: 3, steps: 7, quizzes: 8 },
};

/**
 * Common commands that change persistent state. A dangerous lab step only
 * needs a cleanup when it actually mutates the VM (or stages state via setup).
 * Read-only root commands such as `sudo journalctl` do not.
 */
const STATEFUL_COMMAND_RE =
  /\b(?:mkdir|rmdir|mount|umount|systemctl\s+(?:start|stop|restart|reload|enable|disable|mask|unmask)|useradd|groupadd|usermod|groupdel|userdel|dnf\s+(?:install|remove|update)|apt(?:-get)?\s+(?:install|remove)|sed\s+-i|tee|rm\s+|cp\s+|mv\s+|chmod|chown|ln\s+-s|touch|dd\s+|mkfs|pvcreate|vgcreate|lvcreate|podman\s+(?:run|create|rm)|docker\s+(?:run|create|rm)|ip\s+(?:link|addr|netns)|firewall-cmd|semanage|restorecon|setenforce)/;

const ORIENTATION_FLOORS: Floors = {
  words: 1000,
  h3: 3,
  labs: 1,
  steps: 2,
  quizzes: 3,
};

const LINUX_FLOORS: Floors = {
  words: 1500,
  h3: 5,
  labs: 6,
  steps: 8,
  quizzes: 8,
};

const CAPSTONE_FLOORS: Floors = {
  words: 2000,
  h3: 5,
  labs: 3,
  steps: 9,
  quizzes: 6,
};

function floorsFor(manifest: CourseManifest, chapter: ChapterEntry): Floors {
  if (chapter.kind === "orientation") return ORIENTATION_FLOORS;
  if (chapter.kind === "capstone") return CAPSTONE_FLOORS;
  if (manifest.id === "linux" && chapter.kind === "book-chapter") {
    return { ...LINUX_FLOORS, words: LEVEL_FLOORS[chapter.level].words, h3: LEVEL_FLOORS[chapter.level].h3 };
  }
  return LEVEL_FLOORS[chapter.level];
}

/**
 * Removes fenced code, imports, JSX tags, and Markdown punctuation so the word
 * floor measures prose (Burmese + English technical terms) rather than code.
 */
export function countProseWords(source: string): number {
  const prose = source
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/^import\s.+$/gm, " ")
    .replace(/^export\s.+$/gm, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~[\]()|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return prose.length === 0 ? 0 : prose.split(" ").length;
}

export function countH3Sections(source: string): number {
  let inFence = false;
  let count = 0;
  for (const line of source.split(/\r?\n/)) {
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /^###\s+\S/.test(line)) count += 1;
  }
  return count;
}

export function countTermTooltips(source: string): number {
  return (source.match(/<TermTooltip\b/g) ?? []).length;
}

function issue(
  severity: AuditSeverity,
  code: string,
  message: string
): AuditIssue {
  return { severity, code, message };
}

/**
 * Pure structural audit. Safe to unit test with fixtures.
 */
export function auditManifestStructure(
  manifest: CourseManifest
): AuditIssue[] {
  const issues: AuditIssue[] = [];

  if (manifest.status === "legacy") {
    issues.push(
      issue(
        "warn",
        "LEGACY_TODO",
        `Legacy course: ${manifest.chapters.length}/${manifest.targetChapterCount} target chapters authored; migrate per AGENTS.md §9.`
      )
    );
    if (!manifest.legacySource) {
      issues.push(
        issue("error", "LEGACY_SOURCE", "Legacy course must declare legacySource.")
      );
    }
  }

  if (manifest.status === "migrated") {
    if (manifest.chapters.length < manifest.targetChapterCount) {
      issues.push(
        issue(
          "error",
          "CHAPTER_COUNT",
          `Migrated course has ${manifest.chapters.length} chapters; target is ${manifest.targetChapterCount}.`
        )
      );
    }
    if (!manifest.chapters.some((chapter) => chapter.kind === "book-chapter")) {
      issues.push(
        issue(
          "error",
          "NO_BOOK_CHAPTER",
          "Migrated course must contain at least one book-chapter."
        )
      );
    }
  }

  if (manifest.chapters.length > 0) {
    for (const band of manifest.levelBands) {
      const inBand = manifest.chapters.filter(
        (chapter) => chapter.level === band.level
      );
      if (inBand.length === 0) {
        issues.push(
          issue(
            "error",
            "LEVEL_BAND_EMPTY",
            `Level band ${band.level} has no chapters.`
          )
        );
        continue;
      }
      const first = inBand[0];
      const last = inBand[inBand.length - 1];
      if (first.code !== band.from || last.code !== band.to) {
        issues.push(
          issue(
            "error",
            "LEVEL_BAND_RANGE",
            `Level band ${band.level} declares ${band.from}–${band.to}, but chapters are ${first.code}–${last.code}.`
          )
        );
      }
    }

    for (const chapter of manifest.chapters) {
      if (
        !manifest.levelBands.some((band) => band.level === chapter.level)
      ) {
        issues.push(
          issue(
            "error",
            "LEVEL_NOT_IN_BAND",
            `Chapter ${chapter.code} has level ${chapter.level}, which is not in levelBands.`
          )
        );
      }
    }
  }

  return issues;
}

function readJson(filePath: string): unknown {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function chapterFiles(
  root: string,
  manifest: CourseManifest,
  chapter: ChapterEntry
) {
  const dir = path.resolve(root, chapter.dir);
  return {
    dir,
    content: path.join(dir, "content.mdx"),
    labs: path.join(dir, "labs.json"),
    quiz: path.join(dir, "quiz.json"),
    meta: path.join(
      dir,
      manifest.id === "linux" ? "chapter.meta.json" : "meta.json"
    ),
  };
}

function auditChapterFiles(
  root: string,
  manifest: CourseManifest,
  chapter: ChapterEntry
): { issues: AuditIssue[]; labCount: number; quizCount: number } {
  const issues: AuditIssue[] = [];
  const files = chapterFiles(root, manifest, chapter);
  const tag = `${manifest.id}/${chapter.code}`;

  if (!fs.existsSync(files.dir)) {
    issues.push(issue("error", "CHAPTER_DIR", `${tag}: missing directory ${chapter.dir}.`));
    return { issues, labCount: 0, quizCount: 0 };
  }

  for (const [label, filePath] of [
    ["content.mdx", files.content],
    ["labs.json", files.labs],
    ["quiz.json", files.quiz],
  ] as const) {
    if (!fs.existsSync(filePath)) {
      issues.push(
        issue("error", "CHAPTER_FILE", `${tag}: missing ${label}.`)
      );
    }
  }

  if (!fs.existsSync(files.meta)) {
    issues.push(
      issue("warn", "CHAPTER_META", `${tag}: missing meta.json (display metadata).`)
    );
  }

  const floors = floorsFor(manifest, chapter);

  if (fs.existsSync(files.content)) {
    const source = fs.readFileSync(files.content, "utf8");
    const words = countProseWords(source);
    const h3 = countH3Sections(source);
    const tooltips = countTermTooltips(source);

    if (words < floors.words) {
      const severity: AuditSeverity = chapter.depthExceptionMy
        ? "warn"
        : "error";
      issues.push(
        issue(
          severity,
          "WORDS",
          `${tag}: ${words} prose words < ${floors.words} floor${chapter.depthExceptionMy ? " (exception recorded)" : ""}.`
        )
      );
    }
    if (h3 < floors.h3) {
      issues.push(
        issue(
          "error",
          "H3",
          `${tag}: ${h3} H3 sections < ${floors.h3} floor.`
        )
      );
    }
    if (tooltips < 3) {
      issues.push(
        issue(
          "error",
          "TOOLTIPS",
          `${tag}: ${tooltips} explicit <TermTooltip> usages; need at least 3.`
        )
      );
    }
  }

  let labCount = 0;
  if (fs.existsSync(files.labs)) {
    const parsed = LabsFile.safeParse(readJson(files.labs));
    if (!parsed.success) {
      issues.push(
        issue("error", "LABS_SCHEMA", `${tag}: labs.json invalid — ${parsed.error.message}`)
      );
    } else {
      labCount = parsed.data.length;
      const steps = parsed.data.reduce((acc, lab) => acc + lab.steps.length, 0);
      if (labCount < floors.labs || steps < floors.steps) {
        issues.push(
          issue(
            "error",
            "LAB_FLOOR",
            `${tag}: ${labCount} labs / ${steps} steps < ${floors.labs}/${floors.steps} floor.`
          )
        );
      }
      for (const lab of parsed.data) {
        for (const step of lab.steps) {
          if (!step.capturedOn || /todo|unknown|placeholder/i.test(step.capturedOn)) {
            issues.push(
              issue("error", "CAPTURED_ON", `${tag}/${step.id}: capturedOn is missing or a placeholder.`)
            );
          }
          if (
            (step.risk === "needs-root" || step.risk === "loop-device-only") &&
            step.cleanup.length === 0 &&
            !step.stateCarryOverMy &&
            (STATEFUL_COMMAND_RE.test(step.setup ?? "") || STATEFUL_COMMAND_RE.test(step.command))
          ) {
            issues.push(
              issue("error", "CLEANUP", `${tag}/${step.id}: non-safe step has no cleanup.`)
            );
          }
        }
        if (lab.simulatedFallback && !/simulated/i.test(lab.steps[0]?.capturedOn ?? "")) {
          issues.push(
            issue("warn", "SIMULATED_LABEL", `${tag}/${lab.id}: simulatedFallback should be explained in capturedOn.`)
          );
        }
      }
    }
  }

  let quizCount = 0;
  if (fs.existsSync(files.quiz)) {
    const parsed = QuizFile.safeParse(readJson(files.quiz));
    if (!parsed.success) {
      issues.push(
        issue("error", "QUIZ_SCHEMA", `${tag}: quiz.json invalid — ${parsed.error.message}`)
      );
    } else {
      quizCount = parsed.data.length;
      if (quizCount < floors.quizzes) {
        issues.push(
          issue(
            "error",
            "QUIZ_FLOOR",
            `${tag}: ${quizCount} quizzes < ${floors.quizzes} floor.`
          )
        );
      }
      const types = new Set(parsed.data.map((q) => q.type));
      if (types.size < 3) {
        issues.push(
          issue("error", "QUIZ_TYPES", `${tag}: ${types.size} question types; need at least 3.`)
        );
      }
      if (!parsed.data.some((q) => q.type === "output-interpret")) {
        issues.push(
          issue("error", "QUIZ_OUTPUT", `${tag}: need at least one output-interpret question.`)
        );
      }
      if (
        !parsed.data.some(
          (q) => q.type === "command-fill" || q.type === "spot-the-bug"
        )
      ) {
        issues.push(
          issue("error", "QUIZ_HANDSON", `${tag}: need at least one command-fill/spot-the-bug question.`)
        );
      }
      if (!parsed.data.some((q) => q.difficulty === "deep")) {
        issues.push(
          issue("error", "QUIZ_DEEP", `${tag}: need at least one deep question.`)
        );
      }
      for (const q of parsed.data) {
        if (q.type !== "mcq") continue;
        const answer = Array.isArray(q.answer) ? q.answer[0] : q.answer;
        for (const option of q.options ?? []) {
          if (option === answer) continue;
          if (!q.distractorWhyMy?.[option]) {
            issues.push(
              issue("error", "QUIZ_DISTRACTOR", `${tag}/${q.id}: missing distractorWhyMy for "${option}".`)
            );
          }
        }
      }
    }
  }

  return { issues, labCount, quizCount };
}

function auditExams(
  root: string,
  manifest: CourseManifest
): { issues: AuditIssue[]; examCount: number } {
  const issues: AuditIssue[] = [];
  const examPath = path.resolve(root, manifest.examsFile);
  const hard = manifest.status === "migrated";

  if (!fs.existsSync(examPath)) {
    issues.push(
      issue(
        hard ? "error" : "warn",
        "EXAMS_FILE",
        `${manifest.id}: ${manifest.examsFile} does not exist yet.`
      )
    );
    return { issues, examCount: 0 };
  }

  const parsed = ExamsFile.safeParse(readJson(examPath));
  if (!parsed.success) {
    issues.push(
      issue("error", "EXAMS_SCHEMA", `${manifest.id}: exams.json invalid — ${parsed.error.message}`)
    );
    return { issues, examCount: 0 };
  }

  if (parsed.data.length < 3) {
    issues.push(
      issue(
        hard ? "error" : "warn",
        "EXAM_COUNT",
        `${manifest.id}: ${parsed.data.length} practical exams; need at least 3.`
      )
    );
  }

  const minMilestones = manifest.id === "linux" ? 6 : 3;
  for (const exam of parsed.data) {
    if (exam.courseId !== manifest.id) {
      issues.push(
        issue("error", "EXAM_COURSE_ID", `${manifest.id}/${exam.code}: courseId "${exam.courseId}" does not match.`)
      );
    }
    if (exam.milestones.length < minMilestones) {
      issues.push(
        issue(
          hard ? "error" : "warn",
          "EXAM_MILESTONES",
          `${manifest.id}/${exam.code}: ${exam.milestones.length} milestones; need at least ${minMilestones}.`
        )
      );
    }
    for (const milestone of exam.milestones) {
      if (milestone.gates.length < 2) {
        issues.push(
          issue(
            hard ? "error" : "warn",
            "EXAM_GATES",
            `${manifest.id}/${exam.code}/${milestone.id}: ${milestone.gates.length} gates; need at least 2.`
          )
        );
      }
    }
  }

  return { issues, examCount: parsed.data.length };
}

/**
 * Filesystem-aware audit for one course.
 */
export function auditCourse(
  manifest: CourseManifest,
  root = process.cwd()
): CourseAudit {
  const issues = auditManifestStructure(manifest);
  let labCount = 0;
  let quizCount = 0;

  if (manifest.chapters.length > 0) {
    for (const chapter of manifest.chapters) {
      const result = auditChapterFiles(root, manifest, chapter);
      // Legacy courses surface the same checks as TODO warnings; flipping to
      // `migrated` turns every remaining violation into a hard error.
      const mapped =
        manifest.status === "legacy"
          ? result.issues.map((item) =>
              item.severity === "error"
                ? {
                    ...item,
                    severity: "warn" as const,
                    code: `LEGACY_${item.code}`,
                    message: `[legacy] ${item.message}`,
                  }
                : item
            )
          : result.issues;
      issues.push(...mapped);
      labCount += result.labCount;
      quizCount += result.quizCount;
    }
  }

  if (manifest.status === "legacy" && manifest.legacySource) {
    const legacyPath = path.resolve(root, manifest.legacySource);
    if (!fs.existsSync(legacyPath)) {
      issues.push(
        issue("error", "LEGACY_SOURCE_MISSING", `${manifest.id}: legacySource ${manifest.legacySource} not found.`)
      );
    }
  }

  const examAudit = auditExams(root, manifest);
  issues.push(...examAudit.issues);

  return {
    manifest,
    issues,
    chapterCount: manifest.chapters.length,
    labCount,
    quizCount,
    examCount: examAudit.examCount,
  };
}

export function auditCurriculum(root = process.cwd()): CurriculumAudit {
  const issues: AuditIssue[] = [];
  const seenIds = new Set<string>();
  const seenNumbers = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const manifest of COURSE_MANIFESTS) {
    if (seenIds.has(manifest.id)) {
      issues.push(issue("error", "DUP_ID", `Duplicate course id "${manifest.id}".`));
    }
    seenIds.add(manifest.id);
    if (seenNumbers.has(manifest.number)) {
      issues.push(issue("error", "DUP_NUMBER", `Duplicate course number "${manifest.number}".`));
    }
    seenNumbers.add(manifest.number);
    if (seenSlugs.has(manifest.slug)) {
      issues.push(issue("error", "DUP_SLUG", `Duplicate course slug "${manifest.slug}".`));
    }
    seenSlugs.add(manifest.slug);
  }

  const courses = COURSE_MANIFESTS.map((manifest) => auditCourse(manifest, root));
  for (const course of courses) issues.push(...course.issues);

  return {
    courses,
    issues,
    migratedCount: courses.filter((course) => course.manifest.status === "migrated").length,
    legacyCount: courses.filter((course) => course.manifest.status === "legacy").length,
    targetChapterCount: courses.reduce(
      (acc, course) => acc + course.manifest.targetChapterCount,
      0
    ),
  };
}

export function formatAudit(result: CurriculumAudit): string {
  const lines: string[] = [];
  lines.push("=== Linuxtro curriculum audit (v4) ===");
  for (const course of result.courses) {
    const m = course.manifest;
    const counts = `${course.chapterCount}/${m.targetChapterCount} chapters · ${course.examCount} exams`;
    lines.push(
      `${m.number}. ${m.id.padEnd(9)} ${m.status.padEnd(8)} ${counts.padEnd(34)} book: ${m.primaryBook.title}`
    );
    for (const i of course.issues) {
      const prefix = i.severity === "error" ? "FAIL" : "TODO";
      lines.push(`  ${prefix} [${i.code}] ${i.message}`);
    }
  }
  lines.push("");
  lines.push(
    `Summary: ${result.courses.length} courses · ${result.migratedCount} migrated · ${result.legacyCount} legacy · ${result.targetChapterCount} target chapters · ${result.issues.filter((i) => i.severity === "error").length} errors`
  );
  return lines.join("\n");
}

export function runAudit(root = process.cwd()): number {
  const result = auditCurriculum(root);
  console.log(formatAudit(result));
  return result.issues.some((i) => i.severity === "error") ? 1 : 0;
}

const isEntry =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntry) {
  process.exit(runAudit());
}
