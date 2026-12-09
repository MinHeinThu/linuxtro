# AGENTS.md (v3) — Linuxtro Architecture & Content Master Plan

- Make minimal, targeted diffs. Do NOT rewrite unchanged sections of `.mdx` or `.tsx` files.
- Always run `npm run typecheck && npm run test:content` after making edits. If a script fails, fix the schema or type error before proceeding.

## 1. Project Map & Allowed Files
- **Schemas:** `src/schema/{chapter,concept,lab,quiz,scene,trace,exam}.ts`
- **Engines:** `src/engine/lab/LabRunner.tsx`, `src/engine/exam/PracticalExamEngine.tsx`, `src/engine/quiz/QuizEngine.tsx`, `src/engine/scenes3d/*`
- **Linux Chapters (01):** `src/chapters/ch00-*` .. `ch17-*` (`content.mdx`, `labs.json`, `quiz.json`, `traces.json`)
- **Courses (02–05 Thin):** `src/courses/{git,docker,cicd,aws}-book/*.mdx`
- **Courses (06–10 Monolithic):** `src/courses/*Course.tsx` (IaC, K8s, SRE, Go, Capstone)

## 2. Phase 1: Engine & Schema Refactoring (Execute FIRST)
Before modifying any course content, the agent MUST implement the following architectural upgrades:
1. **Lab Gates:** Update `src/schema/lab.ts` to make the `gate` object (containing `validator`, `failHintMy`, and `passTraceMy`) required. Update `src/engine/lab/LabRunner.tsx` to strictly enforce sequential checkpoints. Step `N+1` MUST remain disabled until Step `N` passes its gate check. Remove the "Skip" bypass.
2. **Practical Exam Engine:** Create `src/schema/exam.ts` and `src/engine/exam/PracticalExamEngine.tsx`. This engine must parse a broken system state and evaluate the learner based on final state validation (e.g., config validity, regex match) without using multiple-choice questions or step-by-step hints.
3. **Validation Script:** Update `scripts/validate-content.ts` to enforce the new `lab.ts` gate requirements and validate the new `exam.ts` schemas.

## 3. Phase 2: Autonomous Content Upgrade Rules
Once Phase 1 is complete and `npm run typecheck` passes, the agent will sweep through courses 02 through 10, applying the following rules autonomously:

### Rule A: Content Depth (Addressing Thin Chapters)
Every `*.mdx` reading chapter (especially Courses 02–05) MUST be restructured into three explicit tiers:
1. **Stage 1 — Beginner (Mental Model):** Everyday analogy, core problem addressed, zero unintroduced jargon.
2. **Stage 2 — Intermediate (Core Mechanics):** Component interaction, key configs/flags, practical workflows.
3. **Stage 3 — Advanced (Production Internals):** Under-the-hood execution, edge cases, failure modes.
*Keep technical terms in English but use clear Burmese for explanations and hints.* Do NOT force inline CLI drills into reading sections; reserve command practice for Labs.

### Rule B: File Modularization (Addressing Monolithic Files)
For Courses 06–10 (`iacCourse.tsx`, `k8sCourse.tsx`, `sreCourse.tsx`, `goCourse.tsx`, `capstoneCourse.tsx`), extract all nested content strings and lab objects out of the `.tsx` files. Create standalone `content.mdx`, `labs.json`, `quiz.json`, and `traces.json` files for each module, mirroring the structure of Course 01 (Linux).

### Rule C: Hands-On Mock Exams (Addressing MCQ Reliance)
Generate at least 3 scenario-based, unguided practical exams per course, migrating away from the centralized `src/data/mockExams.ts`. Save these as `exams.json` in their respective course directories. Grade learners strictly via the new `PracticalExamEngine.tsx` multi-milestone end-state verification gates.

### Rule D: 3D Visualizations
Identify multi-layered concepts (e.g., Docker UnionFS, AWS VPC Routing, Kubernetes Control Plane) in Courses 02-10. Scaffold lazy-loaded React Three Fiber scenes (`<Concept3D sceneId="..." />`) inside `src/engine/scenes3d/` to illustrate these architectures interactively.

### Rule E: Content Schema Compliance (Labs & Quizzes)
Whenever you extract or modify `labs.json`, you MUST rewrite the steps to strictly follow the new gated schema (adding `gate.validator`, `gate.failHintMy`, and `gate.passTraceMy`). For `quiz.json`, ensure every question includes a detailed `explanation` covering why the correct answer is right and why the distractors are wrong.

## 4. Automated Git Tracking & Rollbacks (CRITICAL)
- You act as an autonomous developer. After completing ANY logical task, phase, or single file refactor (e.g., finishing `LabRunner.tsx`, or finishing a single chapter's `.mdx`), you MUST automatically stage and commit your work.
- Run `git add .` and `git commit -m "<type>(<scope>): <message>"`.
- Strictly follow Conventional Commits (types: `feat`, `fix`, `refactor`, `test`, `docs`).
- Example: `refactor(engine): implement sequential checkpoints in LabRunner`
- Do NOT ask for permission to commit. Just run the tests, and if they pass, commit immediately so the user can easily rollback if needed.