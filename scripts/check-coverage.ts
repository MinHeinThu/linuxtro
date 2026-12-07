import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Checklist, ConceptsFile } from "../src/schema";

export interface CoverageResult {
  chapterDir: string;
  chapter: number;
  totalSections: number;
  coveredSections: number;
  missingSectionIds: string[];
  errors: string[];
}

/**
 * Checks that every section in checklist.json is referenced by at least one
 * concept's sectionRef in concepts.json (R1: Book fidelity).
 */
export function evaluateChapterCoverage(
  chapterDir: string,
  rawChecklist: unknown,
  rawConcepts: unknown
): CoverageResult {
  const errors: string[] = [];

  const checklistParsed = Checklist.safeParse(rawChecklist);
  if (!checklistParsed.success) {
    return {
      chapterDir,
      chapter: -1,
      totalSections: 0,
      coveredSections: 0,
      missingSectionIds: [],
      errors: [
        `[${chapterDir}] checklist.json schema error: ${checklistParsed.error.message}`,
      ],
    };
  }

  const conceptsParsed = ConceptsFile.safeParse(rawConcepts);
  if (!conceptsParsed.success) {
    return {
      chapterDir,
      chapter: checklistParsed.data.chapter,
      totalSections: checklistParsed.data.sections.length,
      coveredSections: 0,
      missingSectionIds: [],
      errors: [
        `[${chapterDir}] concepts.json schema error: ${conceptsParsed.error.message}`,
      ],
    };
  }

  const coveredRefs = new Set(conceptsParsed.data.map((c) => c.sectionRef));
  const missingSectionIds = checklistParsed.data.sections
    .filter((s) => !coveredRefs.has(s.id))
    .map((s) => s.id);

  if (missingSectionIds.length > 0) {
    errors.push(
      `[${chapterDir}] Missing concept coverage for checklist sections: ${missingSectionIds.join(", ")}`
    );
  }

  return {
    chapterDir,
    chapter: checklistParsed.data.chapter,
    totalSections: checklistParsed.data.sections.length,
    coveredSections:
      checklistParsed.data.sections.length - missingSectionIds.length,
    missingSectionIds,
    errors,
  };
}

export function runCoverageCli(chaptersRoot = path.resolve("src/chapters")): number {
  if (!fs.existsSync(chaptersRoot)) {
    console.error(`Chapters directory not found: ${chaptersRoot}`);
    return 1;
  }

  const entries = fs
    .readdirSync(chaptersRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("ch"))
    .sort((a, b) => a.name.localeCompare(b.name));

  let checkedCount = 0;
  let hasErrors = false;

  for (const entry of entries) {
    const dirPath = path.join(chaptersRoot, entry.name);
    const checklistPath = path.join(dirPath, "checklist.json");
    const conceptsPath = path.join(dirPath, "concepts.json");

    if (!fs.existsSync(checklistPath)) {
      continue;
    }

    checkedCount++;
    if (!fs.existsSync(conceptsPath)) {
      console.error(
        `FAIL [${entry.name}]: checklist.json exists without concepts.json`
      );
      hasErrors = true;
      continue;
    }

    const rawChecklist = JSON.parse(fs.readFileSync(checklistPath, "utf8"));
    const rawConcepts = JSON.parse(fs.readFileSync(conceptsPath, "utf8"));
    const result = evaluateChapterCoverage(entry.name, rawChecklist, rawConcepts);

    if (result.errors.length > 0) {
      hasErrors = true;
      for (const err of result.errors) {
        console.error(`FAIL ${err}`);
      }
    } else {
      console.log(
        `OK   [${entry.name}]: ${result.coveredSections}/${result.totalSections} checklist sections covered`
      );
    }
  }

  if (checkedCount === 0) {
    console.log(
      "check-coverage: 0 chapters have checklist.json yet (Phase 2 will populate ch04 first)."
    );
  }

  return hasErrors ? 1 : 0;
}

const isEntry =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntry) {
  process.exit(runCoverageCli());
}
