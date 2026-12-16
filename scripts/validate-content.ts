import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  ChapterMeta,
  Checklist,
  ConceptsFile,
  ExamsFile,
  LabsFile,
  QuizFile,
  SceneMeta,
  TracesFile,
  isValidGateValidatorExpression,
  type LabEnvTier,
  type PracticalExam,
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
  exams?: unknown;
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

interface RawLabStepShape {
  id?: string;
  gate?: { validator?: unknown; failHintMy?: unknown; passTraceMy?: unknown };
}

/**
 * Phase 1: every lab step MUST carry a sequential checkpoint gate
 * (validator + failHintMy + passTraceMy) before content work may continue.
 */
export function validateLabGateRequirements(
  tag: string,
  rawLabs: unknown
): string[] {
  const errors: string[] = [];
  if (!Array.isArray(rawLabs)) return errors;

  for (const lab of rawLabs as Array<{
    id?: string;
    steps?: RawLabStepShape[];
  }>) {
    for (const step of lab.steps ?? []) {
      const gate = step.gate;
      if (!gate || typeof gate !== "object") {
        errors.push(
          `${tag} Lab "${lab.id}" step "${step.id}" is missing the mandatory sequential gate (validator, failHintMy, passTraceMy)`
        );
        continue;
      }
      for (const field of ["validator", "failHintMy", "passTraceMy"] as const) {
        const value = gate[field];
        if (typeof value !== "string" || value.trim().length === 0) {
          errors.push(
            `${tag} Lab "${lab.id}" step "${step.id}" gate.${field} is required and must be non-empty`
          );
        }
      }
      if (
        typeof gate.validator === "string" &&
        gate.validator.trim().length > 0 &&
        !isValidGateValidatorExpression(gate.validator)
      ) {
        errors.push(
          `${tag} Lab "${lab.id}" step "${step.id}" gate.validator "${gate.validator}" must be one or more kind:value segments using regex|contains|exitCode|state|config`
        );
      }
    }
  }

  return errors;
}

/**
 * Phase 1 Rule C enforcement: practical exams are graded purely on end-state
 * gates and must never contain multiple-choice or step-by-step hint payloads.
 */
export function validatePracticalExams(
  tag: string,
  exams: readonly PracticalExam[]
): string[] {
  const errors: string[] = [];

  for (const dup of collectDuplicateIds([...exams])) {
    errors.push(`${tag} Duplicate practical exam id: "${dup}"`);
  }

  for (const exam of exams) {
    if (exam.milestones.length < 2) {
      errors.push(
        `${tag} Practical exam "${exam.id}" must define at least 2 milestones for multi-milestone gating`
      );
    }

    const milestoneIds = new Set<string>();
    for (const milestone of exam.milestones) {
      if (milestoneIds.has(milestone.id)) {
        errors.push(
          `${tag} Practical exam "${exam.id}" has duplicate milestone id "${milestone.id}"`
        );
      }
      milestoneIds.add(milestone.id);

      if (milestone.gates.length === 0) {
        errors.push(
          `${tag} Practical exam "${exam.id}" milestone "${milestone.id}" must define at least one end-state gate`
        );
      }
      if (milestone.points <= 0) {
        errors.push(
          `${tag} Practical exam "${exam.id}" milestone "${milestone.id}" points must be positive`
        );
      }

      const gateIds = new Set<string>();
      for (const gate of milestone.gates) {
        if (gateIds.has(gate.id)) {
          errors.push(
            `${tag} Practical exam "${exam.id}" milestone "${milestone.id}" has duplicate gate id "${gate.id}"`
          );
        }
        gateIds.add(gate.id);

        if (gate.kind === "regex") {
          try {
            new RegExp(gate.value, "m");
          } catch {
            errors.push(
              `${tag} Practical exam "${exam.id}" milestone "${milestone.id}" gate "${gate.id}" has an invalid regex: ${gate.value}`
            );
          }
        }
        if (gate.kind === "exitCode" && !/^\d+$/.test(gate.value.trim())) {
          errors.push(
            `${tag} Practical exam "${exam.id}" milestone "${milestone.id}" gate "${gate.id}" exitCode value must be an integer, got "${gate.value}"`
          );
        }
      }

      // Safety: every executable command in a milestone must be VM-safe (R5).
      const cmdEntries: Array<[string, string]> = [
        ["setupCmd", milestone.setupCmd],
        ["verifyCmd", milestone.verifyCmd],
      ];
      milestone.cleanup.forEach((cmd, idx) => {
        cmdEntries.push([`cleanup[${idx}]`, cmd]);
      });
      for (const [field, cmd] of cmdEntries) {
        errors.push(
          ...validateCommandSafety(
            tag,
            `${exam.id}/${milestone.id}`,
            field,
            cmd,
            milestone.risk
          )
        );
      }
    }

    const cmdEntries: Array<[string, string]> = [["setupCmd", exam.setupCmd]];
    exam.cleanup.forEach((cmd, idx) => {
      cmdEntries.push([`cleanup[${idx}]`, cmd]);
    });
    for (const [field, cmd] of cmdEntries) {
      errors.push(
        ...validateCommandSafety(tag, exam.id, field, cmd, "modifies-files")
      );
    }
  }

  return errors;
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

  const parsedExams =
    input.exams !== undefined ? ExamsFile.safeParse(input.exams) : undefined;
  if (parsedExams && !parsedExams.success) {
    errors.push(`${tag} exams.json error: ${parsedExams.error.message}`);
  }

  // Phase 1: lab gates are mandatory for every step.
  errors.push(...validateLabGateRequirements(tag, input.labs));

  // Phase 1 Rule C: practical exam end-state schemas.
  if (parsedExams?.success) {
    errors.push(...validatePracticalExams(tag, parsedExams.data));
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

        // Rule 5: Validate ALL executable command fields (setup, command, verifyCommand, cleanup) regardless of risk label
        const cmdEntries: Array<[string, string]> = [];
        if (step.setup) {
          cmdEntries.push(["setup", step.setup]);
        }
        cmdEntries.push(["command", step.command]);
        if (step.verifyCommand) {
          cmdEntries.push(["verifyCommand", step.verifyCommand]);
        }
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
      exams: readJsonIfExists(path.join(dir, "exams.json")),
    };

    const hasAnyContentFile =
      input.meta !== undefined ||
      input.checklist !== undefined ||
      input.concepts !== undefined ||
      input.traces !== undefined ||
      input.labs !== undefined ||
      input.quiz !== undefined ||
      input.exams !== undefined;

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
      const items: CourseQuizValidationItem[] = [];
      const sceneIds: string[] = [];

      // Rule B modular courses: per-module quiz.json / labs.json beside content.mdx.
      const bookDir = path.join(coursesDir, `${courseId}-book`);
      if (fs.existsSync(bookDir)) {
        for (const modEntry of fs.readdirSync(bookDir, { withFileTypes: true })) {
          if (!modEntry.isDirectory()) continue;
          const modDir = path.join(bookDir, modEntry.name);
          const quizRaw = readJsonIfExists(path.join(modDir, "quiz.json"));
          if (quizRaw !== undefined) {
            const parsed = QuizFile.safeParse(quizRaw);
            if (!parsed.success) {
              hasErrors = true;
              console.error(
                `FAIL [course:${courseId}] ${modEntry.name}/quiz.json schema error: ${parsed.error.message}`
              );
            } else {
              for (const q of parsed.data) {
                items.push({ id: q.id, conceptIds: q.conceptIds });
              }
            }
          }
          const labsRaw = readJsonIfExists(path.join(modDir, "labs.json"));
          if (labsRaw !== undefined) {
            const parsed = LabsFile.safeParse(labsRaw);
            if (!parsed.success) {
              hasErrors = true;
              console.error(
                `FAIL [course:${courseId}] ${modEntry.name}/labs.json schema error: ${parsed.error.message}`
              );
            } else {
              for (const lab of parsed.data) {
                for (const step of lab.steps) {
                  if (step.animation) sceneIds.push(step.animation.scene);
                }
              }
            }
          }
        }
      }

      // Legacy inline course definitions (Courses 03-10 still migrate in Phase 2).
      if (items.length === 0) {
        const quizBlockMatch = src.match(
          /quizzes:\s*\[([\s\S]*?)\n\s*\],\s*\n\s*mockExam:/
        );
        if (quizBlockMatch) {
          const qRe =
            /id:\s*"([^"]+)",\s*\n\s*type:\s*"[^"]+",\s*\n\s*conceptIds:\s*\[([^\]]*)\]/g;
          let m: RegExpExecArray | null;
          while ((m = qRe.exec(quizBlockMatch[1])) !== null) {
            const cids = Array.from(m[2].matchAll(/"([^"]+)"/g)).map((x) => x[1]);
            items.push({ id: m[1], conceptIds: cids });
          }
        }
      }
      if (sceneIds.length === 0) {
        const sceneRe = /animation:\s*\{\s*scene:\s*"([^"]+)"/g;
        let sm: RegExpExecArray | null;
        while ((sm = sceneRe.exec(src)) !== null) sceneIds.push(sm[1]);
      }

      if (items.length === 0) continue;
      const courseErrors = validateCourseQuizzes(courseId, items);
      for (const sid of sceneIds) {
        // Validate course lab animation scenes against SCENE_REGISTRY (§5.3)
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

  // Validate standalone per-course practical exams (Phase 1 Rule C).
  // Chapter exams are already validated through the chapter loop above.
  const courseExamFiles: string[] = [];
  const courseExamRoot = path.resolve("src/courses");
  if (fs.existsSync(courseExamRoot)) {
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const child = path.join(dir, entry.name);
        const examPath = path.join(child, "exams.json");
        if (fs.existsSync(examPath)) courseExamFiles.push(examPath);
        walk(child);
      }
    };
    walk(courseExamRoot);
  }

  for (const examPath of courseExamFiles.sort()) {
    const rel = path.relative(path.resolve("."), examPath);
    const parsed = ExamsFile.safeParse(readJsonIfExists(examPath));
    if (!parsed.success) {
      hasErrors = true;
      console.error(`FAIL [${rel}] exams.json schema error: ${parsed.error.message}`);
      continue;
    }
    const examErrors = validatePracticalExams(`[${rel}]`, parsed.data);
    if (examErrors.length > 0) {
      hasErrors = true;
      for (const err of examErrors) {
        console.error(`FAIL ${err}`);
      }
    } else {
      console.log(`OK   [${rel}]: ${parsed.data.length} practical exams valid`);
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
