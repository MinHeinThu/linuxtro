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
import {
  COURSE_CONCEPT_REGISTRY,
  getCourseConceptMap,
  type CourseConcept,
  type NonLinuxCourseId,
} from "../src/courses/concepts";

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

const DESTRUCTIVE_DISK_CMD_RE =
  /\b(?:mkfs(?:\.[a-z0-9]+)?|fdisk|sfdisk|parted|gdisk|wipefs|pvcreate|vgcreate|lvcreate|mkswap|shred|blkdiscard)\b|\bdd\b[^\n]*\bof=\/dev\//i;

const BROAD_LOSETUP_DETACH_RE = /\blosetup\b[^\n]*(?:-D\b|--detach-all\b)/;

const HARDCODED_LOOP0_RE = /\/dev\/loop0(?:p\d+)?\b/;

const HOST_FSTAB_MODIFY_RE =
  /(?:>>?\s*|tee\s+(?:-a\s+)?|sed\s+-i[^\n]*|mv\s+[^\n]*|cp\s+[^\n]*)\/etc\/fstab\b/;

const HOST_SYSTEMD_ETC_MODIFY_RE =
  /(?:>>?\s*|tee\s+(?:-a\s+)?|sed\s+-i[^\n]*|rm\s+[^\n]*|mv\s+[^\n]*|cp\s+[^\n]*)\/etc\/systemd\/system\//;

const SHARED_MNT_MOUNT_RE =
  /\b(?:mount|umount)\b[^\n]*\s+\/mnt(?:\s|$|;|&&|\|)/;

const DANGEROUS_RM_RE =
  /\brm\s+-[a-zA-Z]*r[a-zA-Z]*f[a-zA-Z]*\s+(?:\/(?:\*|\s|$|;)|\/(?:etc|var|usr|bin|sbin|lib|boot|root|home|mnt|srv)(?:\s|$|;|\/\*)|~|\$HOME\b)/;

const DEV_PATH_RE = /\/dev\/[a-zA-Z0-9_./-]+/g;

/**
 * Validates executable shell commands across setup, command, and cleanup fields
 * regardless of the declared risk label (§2.3).
 */
export function validateCommandSafety(
  tag: string,
  ownerLabel: string,
  field: string,
  cmd: string,
  risk: string
): string[] {
  const errors: string[] = [];

  if (BROAD_LOSETUP_DETACH_RE.test(cmd)) {
    errors.push(
      `${tag} Safety violation: ${ownerLabel} [${field}] uses broad loop detach (losetup -D / --detach-all); detach only tracked lab loop devices`
    );
  }

  if (HOST_FSTAB_MODIFY_RE.test(cmd)) {
    errors.push(
      `${tag} Safety violation: ${ownerLabel} [${field}] modifies host /etc/fstab directly; use an isolated --tab-file / mount -T test file`
    );
  }

  if (HOST_SYSTEMD_ETC_MODIFY_RE.test(cmd)) {
    errors.push(
      `${tag} Safety violation: ${ownerLabel} [${field}] modifies persistent /etc/systemd/system/ without isolation; use ephemeral /run/systemd/system/`
    );
  }

  if (SHARED_MNT_MOUNT_RE.test(cmd)) {
    errors.push(
      `${tag} Safety violation: ${ownerLabel} [${field}] mounts or unmounts shared /mnt root; use a dedicated /mnt/<lab_dir> mountpoint`
    );
  }

  if (DANGEROUS_RM_RE.test(cmd)) {
    errors.push(
      `${tag} Safety violation: ${ownerLabel} [${field}] runs destructive broad rm -rf against a protected system directory`
    );
  }

  if (DESTRUCTIVE_DISK_CMD_RE.test(cmd) && FORBIDDEN_DISK_DEVICE_RE.test(cmd)) {
    errors.push(
      `${tag} Safety violation (R5): ${ownerLabel} [${field}] runs destructive storage operation against a real host disk device: ${cmd}`
    );
  }

  if (risk === "loop-device-only") {
    if (HARDCODED_LOOP0_RE.test(cmd)) {
      errors.push(
        `${tag} Safety violation: loop-device-only ${ownerLabel} [${field}] hardcodes /dev/loop0; resolve the actual loop device dynamically`
      );
    }
    if (FORBIDDEN_DISK_DEVICE_RE.test(cmd)) {
      errors.push(
        `${tag} Safety violation (R5): loop-device-only command in "${ownerLabel}" [${field}] references real disk device: ${cmd}`
      );
    }
    const devMatches = cmd.match(DEV_PATH_RE) ?? [];
    for (const devPath of devMatches) {
      if (!isAllowedLoopCommandDevPath(devPath)) {
        errors.push(
          `${tag} Safety violation (R5): loop-device-only command in "${ownerLabel}" [${field}] uses disallowed /dev path "${devPath}"`
        );
      }
    }
  }

  return errors;
}

export interface CourseQuizValidationItem {
  id: string;
  conceptIds: string[];
}

/**
 * Validates non-Linux course quiz concept mappings against COURSE_CONCEPT_REGISTRY (§2.1).
 * Rejects empty conceptIds, unknown/deleted conceptIds, and cross-course concept references.
 */
export function validateCourseQuizzes(
  courseId: NonLinuxCourseId,
  quizzes: readonly CourseQuizValidationItem[],
  conceptMap: ReadonlyMap<string, CourseConcept> = getCourseConceptMap()
): string[] {
  const errors: string[] = [];
  const tag = `[course:${courseId}]`;

  for (const dup of collectDuplicateIds([...quizzes])) {
    errors.push(`${tag} Duplicate question id: "${dup}"`);
  }

  for (const q of quizzes) {
    if (!Array.isArray(q.conceptIds) || q.conceptIds.length === 0) {
      errors.push(`${tag} Quiz "${q.id}" has no conceptIds mapped`);
      continue;
    }
    for (const cid of q.conceptIds) {
      const concept = conceptMap.get(cid);
      if (!concept) {
        if (/^ch\d{2}\./.test(cid)) {
          errors.push(
            `${tag} Cross-course violation: Quiz "${q.id}" references Linux conceptId "${cid}" instead of a "${courseId}" concept`
          );
        } else {
          errors.push(
            `${tag} Quiz "${q.id}" references unknown or deleted conceptId "${cid}"`
          );
        }
      } else if (concept.courseId !== courseId) {
        errors.push(
          `${tag} Cross-course violation: Quiz "${q.id}" references conceptId "${cid}" belonging to course "${concept.courseId}"`
        );
      }
    }
  }

  return errors;
}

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

        // Rule 5: Validate ALL executable command fields (setup, command, cleanup) regardless of risk label
        const cmdEntries: Array<[string, string]> = [];
        if (step.setup) {
          cmdEntries.push(["setup", step.setup]);
        }
        cmdEntries.push(["command", step.command]);
        step.cleanup.forEach((cleanupCmd, idx) => {
          cmdEntries.push([`cleanup[${idx}]`, cleanupCmd]);
        });
        for (const [field, cmd] of cmdEntries) {
          errors.push(
            ...validateCommandSafety(
              tag,
              `${lab.id}/${step.id}`,
              field,
              cmd,
              step.risk
            )
          );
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

  // Validate non-Linux course concept registry and quiz concept mappings (§2.1)
  const dupConcepts = collectDuplicateIds([...COURSE_CONCEPT_REGISTRY]);
  for (const dup of dupConcepts) {
    hasErrors = true;
    console.error(`FAIL [course-concepts] Duplicate course concept id: "${dup}"`);
  }

  const coursesDir = path.resolve("src/courses");
  if (fs.existsSync(coursesDir)) {
    const courseFiles = fs
      .readdirSync(coursesDir)
      .filter((f) => f.endsWith("Course.tsx"))
      .sort();
    for (const file of courseFiles) {
      const src = fs.readFileSync(path.join(coursesDir, file), "utf8");
      const idMatch = src.match(/id:\s*"([^"]+)"/);
      if (!idMatch) continue;
      const courseId = idMatch[1] as NonLinuxCourseId;
      const quizBlockMatch = src.match(
        /quizzes:\s*\[([\s\S]*?)\n\s*\],\s*\n\s*mockExam:/
      );
      if (!quizBlockMatch) continue;
      const items: CourseQuizValidationItem[] = [];
      const qRe =
        /id:\s*"([^"]+)",\s*\n\s*type:\s*"[^"]+",\s*\n\s*conceptIds:\s*\[([^\]]*)\]/g;
      let m: RegExpExecArray | null;
      while ((m = qRe.exec(quizBlockMatch[1])) !== null) {
        const cids = Array.from(m[2].matchAll(/"([^"]+)"/g)).map((x) => x[1]);
        items.push({ id: m[1], conceptIds: cids });
      }
      const courseErrors = validateCourseQuizzes(courseId, items);
      // Validate course lab animation scenes against SCENE_REGISTRY (§5.3)
      const sceneRe = /animation:\s*\{\s*scene:\s*"([^"]+)"/g;
      let sm: RegExpExecArray | null;
      while ((sm = sceneRe.exec(src)) !== null) {
        const sid = sm[1];
        if (!sceneRegistry.has(sid)) {
          courseErrors.push(
            `[course:${courseId}] Lab references unregistered animation scene "${sid}"`
          );
        } else if (sid === "PathLookup") {
          courseErrors.push(
            `[course:${courseId}] Lab uses unrelated Linux scene "PathLookup"; attach a domain-appropriate scene`
          );
        }
      }
      if (courseErrors.length > 0) {
        hasErrors = true;
        for (const err of courseErrors) {
          console.error(`FAIL ${err}`);
        }
      } else {
        console.log(
          `OK   [course:${courseId}]: ${items.length} quizzes & lab scenes valid`
        );
      }
    }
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
