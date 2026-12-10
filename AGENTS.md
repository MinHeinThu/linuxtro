# AGENTS.md (v5) — Compact Operating Contract

> **Status: authoritative, deliberately short.**
> The old 868-line v4 contract was split into focused reference docs so agents only load what a task needs.
> **Do not re-read every doc for every chapter.** Read `docs/current-status.md`, then the one reference doc the task names.

## 0. What we are building

Linuxtro is a static, interactive learning platform for **Linux Sysadmin, DevOps, Cloud, and SRE** skills. It is a **book-first curriculum**: each course follows its primary book in chapter order, with deep Burmese explanations, gated hands-on labs, diagnostic quizzes, and unguided practical exams.

**The product is a reliable learning source, not a content factory.** A chapter is done only when a learner can:

1. explain the concept in their own words,
2. perform the task from a broken state and verify the end state,
3. answer diagnostic questions that expose misconceptions,
4. survive an unguided practical exam.

Word counts and file counts are floors, not proof of quality.

## 1. Non-negotiables (compact)

- **P1 Book-first, 1:1.** One core chapter = one book chapter. No invented "Tracks".
- **P2 Book order by default.** Reorders need `orderRationaleMy` and `prerequisiteCodes`; levels never regress.
- **P3 Three-act ramp.** Beginner → Intermediate → Advanced, monotonic in `courseOrder`.
- **P4 Complete unit.** Every chapter ships explanation + labs + quiz.
- **P5 Real explanation.** Mental model, mechanics, production failure modes. No outline-only chapters.
- **P6 Labs teach diagnosis.** Gated steps, state-based checks, cleanup, sequential unlock.
- **P7 Exams are performance-based.** No MCQ, no solutions, end-state gates only.
- **P8 Design freeze.** Preserve the Systems Monograph UI and `TermTooltip` vocabulary UX.
- **P9 Safety and honesty.** No real disks, no live cloud mutations, no fabricated outputs.
- **P10 Incremental migration.** One chapter = one commit; `legacy` → `migrated` one course at a time.

## 2. Current state

| Course | Status | Next |
|---|---|---|
| Linux | **migrated** — 18 chapters, 3 RHCSA/RHCE exams | Do not regress |
| Git | **legacy, in progress** — G.1–G.6 done | **G.7 Git Tools** |
| Docker, CI/CD, AWS, IaC, K8s, SRE, Go, Capstone | **legacy** | After Git is migrated |

Full detail: `docs/current-status.md`.

Git remaining: G.7, G.8, G.9, G.10, then rebuild the 3 Git exams to ≥3 milestones, then flip `src/curriculum/git.json` to `migrated`.

## 3. Where the details live (read only when needed)

| Need | Read |
|---|---|
| Book maps, chapter order, levels, roles, course prefixes | `docs/curriculum.md` |
| Explanation/lab/quiz floors, exam rules, book normalization | `docs/content-and-exams.md` |
| Architecture, design freeze, validation, tests, execution plan | `docs/engineering-design-and-plan.md` |
| Current progress, last commits, next step | `docs/current-status.md` |

**Token rule:** do not load all four docs by default. For a chapter, load `current-status.md` + the relevant section of `curriculum.md`, then only the contract section you are changing. Use `grep`/line ranges, not whole-file reads.

## 4. Chapter floors (quick reference)

| Kind | Words | H3 | Labs / steps | Quizzes |
|---|---:|---:|---:|---:|
| Orientation | 1,000 | 3 | 1 / 2 | 3 |
| Beginner book chapter | 1,500 | 5 | 2 / 4 | 5 |
| Intermediate book chapter | 2,000 | 6 | 2 / 5 | 6 |
| Advanced book chapter | 2,500 | 7 | 3 / 7 | 8 |
| Linux numbered chapter | level floor (min 1,500) | level floor (min 5) | 6 / 8 | 8 |
| Capstone module | 2,000 | 5 | 3 / 9 | 6 |

Quiz mix: ≥3 types, ≥1 `output-interpret`, ≥1 `command-fill` or `spot-the-bug`, ≥2 core, ≥1 deep. Every MCQ needs `distractorWhyMy`.
Every chapter needs ≥3 explicit `<TermTooltip>` meanings and `conceptIds` registered in `src/courses/concepts.ts`.

## 5. Per-chapter workflow

1. **Read the chapter map.** `docs/curriculum.md` → the course section. Confirm code, level, book sections, directory.
2. **Read current files.** `meta.json`, `content.mdx`, `labs.json`, `quiz.json`, `traces.json` — only the chapter you are editing.
3. **Edit one chapter.** Keep existing valid content; deepen and reorder rather than delete-and-rewrite.
4. **Run targeted validation.** `npm run content:audit 2>&1 | grep -E "<CODE>|Summary"`.
5. **Run full gates at chapter commit.** `npm run typecheck && npm run test:content && npm test`.
6. **Commit explicit paths.** `git add <chapter files> <manifest if changed>`; never `git add .` when unrelated files exist.
7. **Stop at the chapter boundary.** Do not chain the next chapter in the same context unless asked.

Use a fresh session per chapter when possible. Start it by reading only `docs/current-status.md`.

## 6. Safety (hard)

- No real disk devices; storage labs use isolated `/dev/loop*` files under `/var/tmp/lt_*`.
- No host `/etc/fstab` writes; use isolated tab files / `mount -T`.
- No persistent `/etc/systemd/system/` writes; prefer `/run/systemd/system/`.
- No broad `rm -rf` on system paths.
- AWS: LocalStack/sandbox only; no production credentials.
- K8s: local `kind`/`k3s` only. Docker: rootless Podman preferred; no host `--privileged`.
- CI/CD: local runners/`act`; no real repository secrets.
- `capturedOn` must be real or explicitly simulated. Never fabricate output.

## 7. Design freeze (compact)

Preserve: `src/styles/tokens.css` palette, flat surfaces, zero page box-shadow, header prompt, collapsible sidebar, chapter tabs, `DiagramStage`, 3D lazy-load + 2D fallback, reduced-motion, HashRouter/static build.

Preserve `TermTooltip` exactly: hover/focus/tap, `aria-expanded`/`aria-describedby`, Escape closes, never inside code spans. Do not add a UI framework, gradients, glassmorphism, or a new palette.

Full rules: `docs/engineering-design-and-plan.md` §7.

## 8. Exams (compact)

Every course: ≥3 practical exams, ≥3 milestones (Linux ≥6), ≥2 gates per milestone, ≥100 points (Linux 300), pass ≥70%, no MCQ or solution fields, end-state grading only.

Union of exam `chapterRefs` must cover ≥80% of core chapters and all three level bands. Linux must cover all 10 RHCSA/RHCE domains via `src/curriculum/linux-objectives.json`.

Full contract: `docs/content-and-exams.md` §5.

## 9. Validation and commits

```bash
npm run typecheck
npm run test:content          # full audit; use targeted grep per chapter
npm test
npm run build
```

Commit style: Conventional Commits. Examples:
- `feat(git): complete G.7 git tools chapter`
- `feat(git): rebuild practical exams with end-state gates`
- `refactor(agents): split v4 contract into focused docs`

Do not commit red. Do not ask permission to commit when checks pass.

## 10. Conflict priority

1. Explicit user instruction.
2. This compact contract.
3. The book.
4. Existing working code/design.
5. Convenience.

If a book/contract conflict changes curriculum shape, ask. For local content choices, prefer book fidelity + role utility and document the exception in the commit body.

## 11. Current objective

Make each course a trustworthy learning path, in book order. **Finish Git first**: G.7 → G.8 → G.9 → G.10 → exams → `migrated`. Then repeat the proven pattern for one course at a time.

## 12. Change log

- **v5** — split the 868-line v4 contract into `docs/` and reduced the always-on file. Added “reliable learning source” quality bar and targeted-validation workflow.
- **v4** — book-first curriculum, depth floors, practical exams, design freeze, migration ratchet.
