---
name: cold-review
description: >-
  Cold quality review of ONE finished Linuxtro chapter in a fresh conversation.
  Checks beginner clarity, inline commands, modern accuracy, broken-state labs,
  and diagnostic quiz quality without loading other chapters.
---

# Cold Review Skill (Independent Quality Gate — 1 Chapter Only)

Run in a **brand-new conversation** separate from the session that wrote the chapter. Never review more than one chapter per session.

## Scope (Strict Minimum Context)

Read ONLY:
1. The target chapter's directory: `content.mdx`, `labs.json`, `quiz.json`, `traces.json`, `meta.json`.
2. Its 3-line row in `docs/blueprints/<course>.md` (if present).
3. Targeted CLI check: `npm run content:audit -- --chapter <CODE>`.

Do NOT read other chapters or full docs unless checking a specific rule.

## 6-Point Quality Audit Rubric

1. **Beginner Mental Model:** Can a beginner explain every core concept in their own words without searching outside? Flag jargon dumps or name-only lists.
2. **Inline Commands While Reading:** Does every actionable concept include its runnable command, flag meanings, and expected output right inside the reading prose?
3. **Technical & Modern Accuracy:** Flag any outdated book advice, wrong syntax, Linux distro mismatch (must target Rocky Linux 9/10), or unsafe command (`AGENTS.md` §6).
4. **Security-by-Default:** Does the chapter explain the real attack/breach pattern for its topic, show hardened production defaults (never `:latest`, `0.0.0.0/0`, static keys, `--privileged`, or untrusted hook/script execution), and include ≥1 security lab check + ≥1 security quiz?
5. **2-Part Practical Lab Quality:** Do labs go beyond passive 1-command copy-paste inspections? Ensure the chapter includes **Part 1 (`kind: "guided-build"`, `scenarioMy`)** connected multi-step hands-on build practice AND **Part 2 (`kind: "problem-solving"`, `scenarioMy`, `setup`, hidden reference `command`, visible read-only `verifyCommand`)** unguided multi-fault troubleshooting incidents, with real end-state verification, dedicated `traces.json` explanations, and safe cleanup.
6. **Quiz Misconception Quality:** Do quizzes test reasoning and real production traps (not trivial memorization), with accurate `distractorWhyMy` and course-scoped `conceptIds`?

## Output & Fix Procedure

1. List **only concrete defects** (max 10 bullets, with exact file/section). If zero real defects exist, say so and stop.
2. Fix the concrete defects directly in that chapter's files.
3. Verify:
   ```bash
   npm run content:audit -- --chapter <CODE>
   npm run typecheck && npm test
   ```
4. Commit only that chapter's files (`fix(<course>): harden <CODE> beginner clarity and accuracy`) and stop.
