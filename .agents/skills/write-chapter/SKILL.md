---
name: write-chapter
description: >-
  Author or upgrade ONE Linuxtro chapter across any course using bounded
  micro-tasks (Task A: beginner-first MDX lesson with inline commands;
  Task B: broken-state labs, traces, diagnostic quizzes, targeted audit, commit).
---

# Write Chapter Skill (1 Chapter = Small Focused Micro-Tasks)

Works for **any course** (`git`, `docker`, `cicd`, `aws`, `iac`, `k8s`, `sre`, `go`, `capstone`). Always run in a **fresh conversation** and work on **ONE chapter code only** (e.g. `G.8`, `D.1`, `TF.2`).

For Advanced chapters (2,500+ words), split into **2 fresh sessions** (**Task A** then **Task B**) to prevent context rot and keep quality high.

## Token Budget Rules (Strict)

- Read ONLY `docs/current-status.md`, the 3-line row for `<CODE>` in `docs/blueprints/<course>.md` (or `docs/curriculum.md`), the **single target chapter slice** from the local book (never the whole PDF), and the files inside that chapter's own directory.
- Run ONLY targeted validation during work:
  `npm run content:audit -- --chapter <CODE>`

## Task A — Explanation & Metadata (`content.mdx` + `meta.json`)

1. **Beginner-First Teaching Order (Every Section):**
   - Start from a plain Burmese everyday analogy / "Why does this exist?" mental model before introducing jargon or flags.
   - **Inline Commands While Reading:** Whenever a concept relates to a CLI command, config, or check, embed the runnable command block **directly inside that reading subsection** with flag explanations and expected output.
   - **Fix Outdated Book Content:** Follow the blueprint's modern corrections (Rocky Linux 9/10 commands, modern CLI defaults, production security pitfalls). Clearly note when a legacy book tool is superseded.
   - **Security-by-Default (Mandatory in Every Chapter):** Include a dedicated security subsection (`### ... Security & Pitfalls`) with `<Warning>` explaining (1) the real breach/misconfiguration pattern, (2) the exact secure default/hardening command or config inline, and (3) how to verify the defense works (negative test). Never show insecure shortcuts (`0.0.0.0/0`, `:latest`, static keys, `--privileged`, unquoted `$VAR`) as recommended examples.
2. **Contract Floors (`AGENTS.md` §4):**
   - Hit prose word floor (`Beginner ≥1,500`, `Intermediate ≥2,000`, `Advanced ≥2,500`), H3 floor (`5/6/7`), `≥3` explicit `<TermTooltip>` usages (never inside backticks), `<Warning>` blocks, and a final `What to Keep` summary.
   - Keep existing valid content; deepen instead of deleting.
3. **Verify Task A:**
   - Run `npm run content:audit -- --chapter <CODE>` and confirm `WORDS`, `H3`, and `TOOLTIPS` pass with 0 issues.
   - If running Task A only, commit `content.mdx` + `meta.json` and STOP (let Task B run in a fresh session).

## Task B — Labs, Traces, Quiz & Commit (`labs.json`, `traces.json`, `quiz.json`, `concepts.ts`)

1. Read ONLY the chapter's finished `content.mdx`, its existing JSON files, and the relevant lines of `docs/content-and-exams.md`.
2. **Broken-State Labs (`labs.json` + `traces.json`):**
   - Every lab teaches diagnosis: realistic `setup` (broken or pre-configured state) → learner `predictPromptMy` → state-based `expect` checks → complete safe `cleanup` (obey `AGENTS.md` §6 safety rules; never fabricate `capturedOn`).
   - **Security Lab Requirement:** Include at least **1 security hardening or insecure-config remediation step** per chapter (e.g., fix a vulnerable config/permission/hook/policy and verify the unsafe path is blocked).
   - Register every `traceId` in `traces.json` with clear `whatMy` / `whyMy` so LabRunner's prediction reveal teaches the mechanism.
3. **Diagnostic Quizzes (`quiz.json` + `src/courses/concepts.ts`):**
   - Register all chapter `conceptIds` in `src/courses/concepts.ts` under the chapter's own course.
   - Mix `≥3` question types, `≥1` `output-interpret`, `≥1` `command-fill` or `spot-the-bug`, `≥2` `core`, `≥1` `deep`, and **≥1 security decision / vulnerability `spot-the-bug` question**. Every MCQ must include `distractorWhyMy` exposing real misconceptions.
4. **Gate, Handoff & Commit:**
   - Run:
     ```bash
     npm run content:audit -- --chapter <CODE>
     npm run typecheck && npm test
     ```
   - Update `docs/current-status.md` (1–2 lines only).
   - `git add` ONLY the edited chapter files, `src/courses/concepts.ts` (if changed), and `docs/current-status.md`. Commit with Conventional Commits (`feat(<course>): complete <CODE> <slug> chapter`) and **STOP** (never chain the next chapter).
