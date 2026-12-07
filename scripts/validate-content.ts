import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  ChapterMeta,
  Checklist,
  ConceptsFile,
  LabsFile,
  QuizFile,
  SceneMeta,
  TracesFile,
  type LabEnvTier,
} from "../src/schema";

export interface ChapterContentInput {
  chapterDir: string;
  meta?: unknown;
  checklist?: unknown;
  concepts?: unknown;
  traces?: unknown;
  labs?: unknown;
  quiz?: unknown;
}

const TIER_RANK: Record<LabEnvTier, number> = {
  A: 1,
  B: 2,
  C: 3,
};

const FORBIDDEN_DISK_DEVICE_RE =
  /\/dev\/(?:sd|nvme|hd|vd|xvd|mmcblk)[a-z0-9]*/i;

const DEV_PATH_RE = /\/dev\/[a-zA-Z0-9_./-]+/g;

function isAllowedLoopCommandDevPath(devPath: string): boolean {
  return (
    devPath.startsWith("/dev/loop") ||
    devPath.startsWith("/dev/mapper/") ||
    devPath === "/dev/null" ||
    devPath === "/dev/zero" ||
    devPath === "/dev/random" ||
    devPath === "/dev/urandom"
  );
}

function collectDuplicateIds(items: Array<{ id: string }>): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      duplicates.add(item.id);
    }
    seen.add(item.id);
  }
  return Array.from(duplicates);
}

/**
 * Validates all schemas and cross-reference/safety rules (§5.5) for a chapter.
 */
export function validateChapterContent(
  input: ChapterContentInput,
  sceneRegistry: ReadonlyMap<string, SceneMeta>
): string[] {
  const errors: string[] = [];
  const tag = `[${input.chapterDir}]`;

  const parsedMeta =
    input.meta !== undefined ? ChapterMeta.safeParse(input.meta) : undefined;
  if (parsedMeta && !parsedMeta.success) {
    errors.push(`${tag} chapter.meta.json error: ${parsedMeta.error.message}`);
  }

  const parsedChecklist =
    input.checklist !== undefined
      ? Checklist.safeParse(input.checklist)
      : undefined;
  if (parsedChecklist && !parsedChecklist.success) {
    errors.push(`${tag} checklist.json error: ${parsedChecklist.error.message}`);
  }

  const parsedConcepts =
    input.concepts !== undefined
      ? ConceptsFile.safeParse(input.concepts)
      : undefined;
  if (parsedConcepts && !parsedConcepts.success) {
    errors.push(`${tag} concepts.json error: ${parsedConcepts.error.message}`);
  }

  const parsedTraces =
    input.traces !== undefined ? TracesFile.safeParse(input.traces) : undefined;
  if (parsedTraces && !parsedTraces.success) {
    errors.push(`${tag} traces.json error: ${parsedTraces.error.message}`);
  }

  const parsedLabs =
    input.labs !== undefined ? LabsFile.safeParse(input.labs) : undefined;
  if (parsedLabs && !parsedLabs.success) {
    errors.push(`${tag} labs.json error: ${parsedLabs.error.message}`);
  }

  const parsedQuiz =
    input.quiz !== undefined ? QuizFile.safeParse(input.quiz) : undefined;
  if (parsedQuiz && !parsedQuiz.success) {
    errors.push(`${tag} quiz.json error: ${parsedQuiz.error.message}`);
  }

  if (
    parsedMeta?.success &&
    parsedChecklist?.success &&
    parsedMeta.data.chapter !== parsedChecklist.data.chapter
  ) {
    errors.push(
      `${tag} Chapter number mismatch: chapter.meta.json (${parsedMeta.data.chapter}) != checklist.json (${parsedChecklist.data.chapter})`
    );
  }

  const conceptIds = new Set<string>();
  if (parsedConcepts?.success) {
    for (const dup of collectDuplicateIds(parsedConcepts.data)) {
      errors.push(`${tag} Duplicate concept id: "${dup}"`);
    }
    for (const c of parsedConcepts.data) {
      conceptIds.add(c.id);
    }

    // Rule 6: Checklist sections marked hasWarning must have >=1 linked concept with warnings (R5)
    if (parsedChecklist?.success) {
      for (const sec of parsedChecklist.data.sections) {
        if (!sec.hasWarning) continue;
        const linked = parsedConcepts.data.filter(
          (c) => c.sectionRef === sec.id
        );
        const hasWarnText = linked.some((c) => c.warnings.length > 0);
        if (!hasWarnText) {
          errors.push(
            `${tag} Checklist section "${sec.id}" has hasWarning=true, but no linked concept includes warnings (R5)`
          );
        }
      }
    }
  }

  const traceIds = new Set<string>();
  if (parsedTraces?.success) {
    for (const dup of collectDuplicateIds(parsedTraces.data)) {
      errors.push(`${tag} Duplicate trace id: "${dup}"`);
    }
    for (const t of parsedTraces.data) {
      traceIds.add(t.id);
    }
  }

  if (parsedLabs?.success) {
    for (const dup of collectDuplicateIds(parsedLabs.data)) {
      errors.push(`${tag} Duplicate lab id: "${dup}"`);
    }

    for (const lab of parsedLabs.data) {
      let maxTierRank = 0;

      for (const step of lab.steps) {
        const effectiveTier = step.tier ?? lab.tier;
        maxTierRank = Math.max(maxTierRank, TIER_RANK[effectiveTier]);

        // Rule 1: Lab step traceId must exist in traces.json
        if (!parsedTraces?.success || !traceIds.has(step.traceId)) {
          errors.push(
            `${tag} Lab "${lab.id}" step "${step.id}" references missing traceId "${step.traceId}"`
          );
        }

        // Rule 2: animation.scene must be registered and support all animation.phases
        const scene = sceneRegistry.get(step.animation.scene);
        if (!scene) {
          errors.push(
            `${tag} Lab "${lab.id}" step "${step.id}" references unregistered scene "${step.animation.scene}"`
          );
        } else {
          for (const phase of step.animation.phases) {
            if (!scene.supportsPhases.includes(phase)) {
              errors.push(
                `${tag} Scene "${scene.id}" does not support phase "${phase}" required by lab "${lab.id}" step "${step.id}"`
              );
            }
          }
        }

        // Rule 5: loop-device-only commands must never touch real block devices (R5)
        if (step.risk === "loop-device-only") {
          const allCmds = [step.command, ...step.cleanup];
          for (const cmd of allCmds) {
            if (FORBIDDEN_DISK_DEVICE_RE.test(cmd)) {
              errors.push(
                `${tag} Safety violation (R5): loop-device-only command in "${lab.id}/${step.id}" references real disk device: ${cmd}`
              );
            }
            const devMatches = cmd.match(DEV_PATH_RE) ?? [];
            for (const devPath of devMatches) {
              if (!isAllowedLoopCommandDevPath(devPath)) {
                errors.push(
                  `${tag} Safety violation (R5): loop-device-only command in "${lab.id}/${step.id}" uses disallowed /dev path "${devPath}"`
                );
              }
            }
          }
        }
      }

      if (TIER_RANK[lab.tier] !== maxTierRank) {
        errors.push(
          `${tag} Lab "${lab.id}" tier "${lab.tier}" must equal the highest tier across its steps`
        );
      }
    }
  }

  if (parsedQuiz?.success) {
    for (const dup of collectDuplicateIds(parsedQuiz.data)) {
      errors.push(`${tag} Duplicate question id: "${dup}"`);
    }

    // Rule 3: Every quiz conceptId must exist in concepts.json
    for (const q of parsedQuiz.data) {
      for (const cid of q.conceptIds) {
        if (!parsedConcepts?.success || !conceptIds.has(cid)) {
          errors.push(
            `${tag} Quiz "${q.id}" references missing conceptId "${cid}"`
          );
        }
      }
    }
  }

  return errors;
}

async function loadSceneRegistry(): Promise<Map<string, SceneMeta>> {
  const registryIndex = path.resolve("src/engine/registry/index.ts");
  const registryMap = new Map<string, SceneMeta>();
  if (!fs.existsSync(registryIndex)) {
    return registryMap;
  }

  const mod = (await import(pathToFileURL(registryIndex).href)) as {
    SCENE_REGISTRY?: SceneMeta[];
  };
  if (Array.isArray(mod.SCENE_REGISTRY)) {
    for (const entry of mod.SCENE_REGISTRY) {
      const parsed = SceneMeta.safeParse(entry);
      if (!parsed.success) {
        throw new Error(`Invalid SceneMeta in registry: ${parsed.error.message}`);
      }
      registryMap.set(parsed.data.id, parsed.data);
    }
  }
  return registryMap;
}

function readJsonIfExists(filePath: string): unknown | undefined {
  if (!fs.existsSync(filePath)) return undefined;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export async function runValidateCli(
  chaptersRoot = path.resolve("src/chapters")
): Promise<number> {
  if (!fs.existsSync(chaptersRoot)) {
    console.error(`Chapters directory not found: ${chaptersRoot}`);
    return 1;
  }

  const sceneRegistry = await loadSceneRegistry();
  const entries = fs
    .readdirSync(chaptersRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("ch"))
    .sort((a, b) => a.name.localeCompare(b.name));

  let validatedChapters = 0;
  let hasErrors = false;

  for (const entry of entries) {
    const dir = path.join(chaptersRoot, entry.name);
    const input: ChapterContentInput = {
      chapterDir: entry.name,
      meta: readJsonIfExists(path.join(dir, "chapter.meta.json")),
      checklist: readJsonIfExists(path.join(dir, "checklist.json")),
      concepts: readJsonIfExists(path.join(dir, "concepts.json")),
      traces: readJsonIfExists(path.join(dir, "traces.json")),
      labs: readJsonIfExists(path.join(dir, "labs.json")),
      quiz: readJsonIfExists(path.join(dir, "quiz.json")),
    };

    const hasAnyContentFile =
      input.meta !== undefined ||
      input.checklist !== undefined ||
      input.concepts !== undefined ||
      input.traces !== undefined ||
      input.labs !== undefined ||
      input.quiz !== undefined;

    if (!hasAnyContentFile) {
      continue;
    }

    validatedChapters++;
    const errors = validateChapterContent(input, sceneRegistry);
    if (errors.length > 0) {
      hasErrors = true;
      for (const err of errors) {
        console.error(`FAIL ${err}`);
      }
    } else {
      console.log(`OK   [${entry.name}]: content schemas & cross-references valid`);
    }
  }

  if (validatedChapters === 0) {
    console.log(
      "validate-content: 0 chapters have content JSON files yet (schemas ready for Phase 2)."
    );
  }

  return hasErrors ? 1 : 0;
}

const isEntry =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntry) {
  runValidateCli()
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
