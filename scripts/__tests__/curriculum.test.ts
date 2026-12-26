import { describe, expect, it } from "vitest";
import { COURSE_MANIFESTS } from "../../src/curriculum";
import {
  CourseManifest,
  type ChapterEntry,
  type CourseManifest as CourseManifestType,
} from "../../src/schema";
import {
  auditCurriculum,
  auditManifestStructure,
  countProseWords,
  formatFilteredAudit,
  parseAuditArgs,
} from "../audit-curriculum";

function chapter(
  code: string,
  bookChapter: number,
  courseOrder: number,
  level: ChapterEntry["level"]
): ChapterEntry {
  return {
    code,
    kind: "book-chapter",
    bookChapter,
    bookOrder: bookChapter,
    courseOrder,
    level,
    titleEn: `Chapter ${bookChapter}`,
    titleMy: `အခန်း ${bookChapter}`,
    dir: `src/courses/git-book/m0${bookChapter}`,
    bookSections: [`${bookChapter}.1`],
    roleTags: ["devops"],
    learningOutcomesMy: ["ပထမ ရည်မှန်းချက်", "ဒုတိယ ရည်မှန်းချက်", "တတိယ ရည်မှန်းချက်"],
    prerequisites: [],
    estimatedMinutes: 60,
    supplementary: false,
  };
}

const git = COURSE_MANIFESTS.find((m) => m.id === "git");
if (!git) throw new Error("git manifest missing");

const migratedFixture = CourseManifest.parse({
  ...git,
  status: "migrated",
  targetChapterCount: 3,
  chapters: [
    chapter("G.1", 1, 1, "Beginner"),
    chapter("G.2", 2, 2, "Intermediate"),
    chapter("G.3", 3, 3, "Advanced"),
  ],
  levelBands: [
    { level: "Beginner", from: "G.1", to: "G.1", outcomeMy: "B" },
    { level: "Intermediate", from: "G.2", to: "G.2", outcomeMy: "I" },
    { level: "Advanced", from: "G.3", to: "G.3", outcomeMy: "A" },
  ],
});

describe("curriculum manifests", () => {
  it("loads all ten courses with unique ids and 150 target chapters", () => {
    expect(COURSE_MANIFESTS).toHaveLength(10);
    expect(new Set(COURSE_MANIFESTS.map((m) => m.id)).size).toBe(10);
    expect(new Set(COURSE_MANIFESTS.map((m) => m.number)).size).toBe(10);
    expect(
      COURSE_MANIFESTS.reduce((acc, m) => acc + m.targetChapterCount, 0)
    ).toBe(150);
  });

  it("migrates Linux, Git, Docker, CI/CD, and AWS and keeps the other five courses legacy", () => {
    expect(COURSE_MANIFESTS.filter((m) => m.status === "migrated")).toHaveLength(5);
    expect(COURSE_MANIFESTS.find((m) => m.id === "linux")?.status).toBe("migrated");
    expect(COURSE_MANIFESTS.find((m) => m.id === "git")?.status).toBe("migrated");
    expect(COURSE_MANIFESTS.find((m) => m.id === "docker")?.status).toBe("migrated");
    expect(COURSE_MANIFESTS.find((m) => m.id === "cicd")?.status).toBe("migrated");
    expect(COURSE_MANIFESTS.find((m) => m.id === "aws")?.status).toBe("migrated");
    expect(COURSE_MANIFESTS.filter((m) => m.status === "legacy")).toHaveLength(5);
  });

  it("has no structural errors in the current manifests", () => {
    for (const manifest of COURSE_MANIFESTS) {
      const errors = auditManifestStructure(manifest).filter(
        (i) => i.severity === "error"
      );
      expect(errors, manifest.id).toEqual([]);
    }
  });

  it("reports legacy TODO but no errors for the current curriculum audit", () => {
    const result = auditCurriculum();
    expect(result.legacyCount).toBe(5);
    expect(result.migratedCount).toBe(5);
    expect(result.targetChapterCount).toBe(150);
    expect(result.issues.filter((i) => i.severity === "error")).toEqual([]);
    expect(result.issues.some((i) => i.code === "LEGACY_TODO")).toBe(true);
  });
});

describe("migrated manifest rules", () => {
  it("accepts a complete, monotonic three-band fixture", () => {
    expect(auditManifestStructure(migratedFixture).filter((i) => i.severity === "error")).toEqual([]);
  });

  it("rejects a migrated course with too few chapters", () => {
    const parsed = CourseManifest.safeParse({
      ...migratedFixture,
      chapters: [migratedFixture.chapters[0]],
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects a level regression", () => {
    const parsed = CourseManifest.safeParse({
      ...migratedFixture,
      chapters: [
        { ...migratedFixture.chapters[0], level: "Advanced" },
        { ...migratedFixture.chapters[1], level: "Beginner" },
        migratedFixture.chapters[2],
      ],
    });
    expect(parsed.success).toBe(false);
  });

  it("flags a level band whose declared range does not match its chapters", () => {
    const bad: CourseManifestType = {
      ...migratedFixture,
      levelBands: migratedFixture.levelBands.map((band) =>
        band.level === "Beginner" ? { ...band, to: "G.2" } : band
      ),
    };
    const errors = auditManifestStructure(bad).filter(
      (i) => i.severity === "error"
    );
    expect(errors.some((i) => i.code === "LEVEL_BAND_RANGE")).toBe(true);
  });
});

describe("prose word counting", () => {
  it("excludes fenced code, imports, and JSX tags", () => {
    const mdx = [
      "### Heading",
      "ဒီဟာက အရေးကြီးတဲ့ ရှင်းလင်းချက် ဖြစ်ပါတယ်။",
      "```bash",
      "echo this is code and must not count",
      "```",
      '<TermTooltip term="inode" meaningMy="ဖိုင် metadata သိမ်းသော data structure" />',
      "နောက်ထပ် စာကြောင်း။",
    ].join("\n");
    const words = countProseWords(mdx);
    expect(words).toBeGreaterThan(5);
    expect(countProseWords("```bash\necho hidden\n```")).toBe(0);
  });
});

describe("targeted CLI audit filters", () => {
  it("parses --course and --chapter flags in both space and equals forms", () => {
    expect(parseAuditArgs(["--course", "git", "--chapter", "G.8"])).toEqual({
      courseId: "git",
      chapterCode: "G.8",
    });
    expect(parseAuditArgs(["--course=docker", "--chapter=D.1"])).toEqual({
      courseId: "docker",
      chapterCode: "D.1",
    });
  });

  it("formats compact chapter-only output including legacy warnings", () => {
    const result = auditCurriculum();
    const g7 = formatFilteredAudit(result, { chapterCode: "G.7" });
    expect(g7.hasErrors).toBe(false);
    expect(g7.output).toContain("git/G.7");
    expect(g7.output).toContain("OK   git/G.7: 0 issues");

    const g8 = formatFilteredAudit(result, { chapterCode: "G.8" });
    expect(g8.hasErrors).toBe(false);
    expect(g8.output).toContain("git/G.8");
    expect(g8.output).toContain("OK   git/G.8: 0 issues");

    const withLegacyWarn = {
      ...result,
      courses: result.courses.map((c) =>
        c.manifest.id === "git"
          ? {
              ...c,
              issues: [
                ...c.issues,
                {
                  severity: "warn" as const,
                  code: "LEGACY_WORDS",
                  message: "[legacy] git/G.8: synthetic legacy warning",
                },
              ],
            }
          : c
      ),
    };
    const legacyFiltered = formatFilteredAudit(withLegacyWarn, { chapterCode: "G.8" });
    expect(legacyFiltered.hasErrors).toBe(false);
    expect(legacyFiltered.output).toContain("LEGACY_WORDS");

    const missing = formatFilteredAudit(result, { chapterCode: "NOPE.99" });
    expect(missing.hasErrors).toBe(true);
  });
});
