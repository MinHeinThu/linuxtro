# Engineering, Design & Execution Reference (v4)

> Architecture target, design freeze, validation, tests, migration plan, and operating rules.
> Read only the section needed for the current task.

## 7. Design System Freeze (Keep the Good Things)

### 7.1 Invariants — do not change
- **Palette/tokens:** `src/styles/tokens.css` (light `#faf8f4` / dark `#111214`), flat surfaces, zero box-shadow on page UI.
- **Layout:** header prompt (`kio@rocky-lab:~/linuxtro$`), collapsible left sidebar, main container, section index labels, meta strip, chapter tabs (`Read & Visuals`, `Labs`, `Quiz`, `Mock Exam`), footer.
- **Typography:** Noto Sans Myanmar for Burmese, monospace for commands/labels, restrained type scale.
- **Components:** `Warning`, `BeyondBook`, `SectionRef`, `TermTooltip`, `CourseTermsBar`, `DiagramStage`, `StepPlayer`, `LabRunner`, `QuizEngine`, `PracticalExamEngine`.
- **Visualization:** custom `DiagramStage` SVG blocks, horizontal step rail, minimal controls; 3D lazy-loaded with 2D fallback and mobile auto-downgrade.
- **Motion:** respect `prefers-reduced-motion`; no decorative animation.
- **Responsive:** sidebar auto-hides into a drawer at `<=1080px`; mobile collapse and Escape close behavior stay.
- **Routing/build:** HashRouter, static Cloudflare Pages, `base: "/"`.

### 7.2 Technical-vocabulary highlighting (product invariant)
This is a signature feature and must not be removed or downgraded:
- Every chapter must highlight technical terms with **Burmese meanings** via `<TermTooltip>` / `CourseRichText` auto-injection.
- `TermTooltip` must remain hover/focus/tap accessible; `aria-expanded`/`aria-describedby`; Escape closes; clicking outside closes.
- Never inject tooltips inside backtick code spans (commands, flags, paths).
- Every new term must be added to `src/courses/courseGlossary.ts` with `term`, `meaningMy`, `sectionRef`; and the concept should be added to `src/courses/concepts.ts` where quizzed.
- Each chapter shows a **Key Terms** strip (`CourseTermsBar`) with 5–12 terms.
- `meaningMy` must be a real Burmese explanation, not a translation of the term or an English definition.
- Do not over-tooltip common words; focus on terms a beginner cannot infer.

### 7.3 Forbidden changes
- No Tailwind, component library, CSS-in-JS framework, or new UI dependency.
- No gradients, glassmorphism, heavy shadows, oversized rounded cards, or thick left-border callouts.
- No removing the sidebar, header prompt, chapter tabs, or TermTooltip.
- No changing the palette or type scale "for a fresh look".
- No 3D scene without a 2D fallback and a `descriptionMy`.
- No hiding content behind hover-only interactions on mobile.

### 7.4 Accessibility
- Keyboard reachable tabs, tooltips, lab inputs, and exam gates.
- Visible focus states.
- `aria-label`s on regions and icon buttons.
- Color is never the only signal for pass/fail; use text/icons.
- Reduced-motion users get the static final frame or a 2D fallback.

---

## 8. Engineering Architecture (Target)

### 8.1 New schema: `src/schema/curriculum.ts`
Implement Zod schemas (Node-safe, no DOM imports):
- `Role = "linux-sysadmin" | "devops" | "cloud" | "sre"`
- `CourseLevel = "Beginner" | "Intermediate" | "Advanced"`
- `BookRef { title, edition, author, localPath, kind, chapterCount }`
- `ChapterKind = "book-chapter" | "orientation" | "appendix" | "capstone"`
- `ChapterEntry { code, kind, bookChapter, bookOrder, courseOrder, level, titleEn, titleMy, dir, bookSections, roleTags, learningOutcomesMy, prerequisites, estimatedMinutes, supplementary, orderRationaleMy, depthExceptionMy }`
- `LevelBand { level, from, to, outcomeMy }`
- `CourseManifest { schemaVersion: 4, id, number, slug, titleEn, titleMy, primaryBook, supplementarySources, roles, levelBands, chapters, examsFile, examStandard, status }`
- `CourseStatus = "legacy" | "migrated"`

Export from `src/schema/index.ts`.

### 8.2 Manifests: `src/curriculum/*.json`
Create one manifest per course (`linux.json`, `git.json`, … `capstone.json`). They are the **single source of truth** for:
- book metadata, chapter order, levels, role tags;
- content/labs/quiz locations;
- exam file and exam standard;
- migration status.

No hand-maintained module arrays in `*Course.tsx` after a course is migrated.

### 8.3 Registry
- Use Vite `import.meta.glob` for MDX (`{ eager: false }`) and JSON (`{ eager: true }`) keyed by manifest `dir`.
- Linux content glob points at `src/chapters/**/content.mdx`; course content glob points at `src/courses/**/content.mdx`.
- `src/courses/index.ts` derives `COURSE_TRACKS` from manifests instead of hand-importing every module.
- Keep a Node-safe path for validation scripts: read JSON files directly; do not import `import.meta.glob` in Node.
- Do not use a runtime fetch for content; this is a static site.

### 8.4 Pages and UI
- `HomePage`: replace the Linux-only hero with a **role path selector** (four cards) + course grid (10 courses) + link to Linux chapter index. Keep the same visual language (`section`, `spec-row`, `pill`).
- `CoursePage`: show `primaryBook`, chapter `x / n`, level, role tags; tabs stay the same. Use manifest chapter entries; remove `activeMod.level ?? "STUDY MODULE"` fallback.
- `ChapterPage` (Linux): add level/book chapter/role badges and Key Terms; keep existing prose/labs/quiz layout.
- `ExamsPage`: role/course filter + `PracticalExamEngine`; remove legacy solution reveal.
- Add a small **course TOC** view showing B/I/A bands and chapter completion. Reuse `spec-list`.
- Do not redesign; add only the minimum UI needed for book/level/role transparency.

### 8.5 Progress and gating
Extend `progressStore` (Zustand + localStorage) with:
```
chapters: Record<string, { read: boolean; labsPassed: string[]; quizScore: number; completedAt?: string }>
exams: Record<string, { startedAt?: string; submittedAt?: string; score: number; passed: boolean }>
```
Rules:
- Chapter complete = explanation marked read + all lab gates passed + quiz ≥80%.
- Level badge unlocked = all chapters in that band complete.
- Exam unlocked = all labs in `exam.chapterRefs` passed (or a documented subset for comprehensive exams).
- Preserve existing progress via a versioned migration; never wipe learner data.

### 8.6 Validation
Extend `scripts/validate-content.ts` and add `scripts/audit-curriculum.ts`:
- Manifest schema, unique codes, contiguous `courseOrder`, unique `bookOrder`, core chapter count matches book, no missing core chapters.
- Level monotonicity and level-band boundaries.
- For `migrated` courses only: word/section floors; lab/quiz floors; gate/trace/cleanup presence; `capturedOn` not fake; quiz types/distractors/concepts; exam count/milestones/gates/points/coverage; `chapterRefs` valid; no MCQ/solution fields.
- For `legacy` courses: schema/safety only; print TODOs and a migration count. Do not hard-fail on depth yet.
- Vocabulary: ≥3 explicit `<TermTooltip>` or glossary hits per migrated chapter; `meaningMy` non-empty; no tooltips inside code spans (heuristic).
- Linux objectives: all 10 RHCSA/RHCE domains mapped to ≥1 lab and ≥1 exam gate.
- Wire `npm run content:audit` into `test:content` with the same legacy/migrated behavior.
- Keep the existing command-safety rules (R5) and add exam-specific safety checks.

### 8.7 Tests
- Schema tests for manifests, levels, exam gates (including `state`/`config`).
- Audit tests with fixtures: thin chapter fails, missing lab fails, level regression fails, missing exam fails, legacy course warns.
- UI tests: CoursePage renders book chapter/level; ExamsPage/CoursePage use `PracticalExamEngine`; TermTooltip still opens; home role paths render.
- Regression: all existing tests pass; `npm run build` succeeds.

### 8.8 Legacy removal
After all courses are `migrated`:
- Delete `src/data/mockExams.ts`, `MockExam`/`ExamTask` types, `MOCK_EXAMS`, and the legacy exam UI.
- Delete per-course `*Course.tsx` module arrays; keep only manifest-driven registry code.
- Remove `Courses 02–10` track labels from nav/copy; replace with book/chapter labels.
- Keep `preview.html` as a design reference, not a runtime dependency.

---

## 9. Execution Plan

Do the phases in order. Each phase ends with a green `typecheck`, `test:content`, `test`, and `build`, then a commit.

| Phase | Scope | Exit criteria | Example commit |
|---|---|---|---|
| **0** | Architecture scaffold: `curriculum.ts`, 10 manifests (`status: "legacy"`), registry, audit script, exam engine wiring, progress schema | App builds from manifests; legacy courses still work; audit prints the migration TODO list | `feat(curriculum): add book-first manifest schema and registry` |
| **1** | Linux: levels/book metadata, fill thin chapters (L.0, L.10, L.12, L.13, L.14, L.15, L.16, L.17), migrate `mockExams.ts` → `exams.json`, wire `PracticalExamEngine`, add `linux-objectives.json` | Linux `migrated`; 3 RHCSA/RHCE exams ≥6 milestones; all 10 domains covered; audit green | `feat(linux): migrate to book-chapter levels and rhcsa practical exams` |
| **2** | Git: 10 chapters + optional appendices, re-map existing 8 modules, add labs/quizzes, 3 exams | Git `migrated`; 10 core chapters; 3 exams ≥3 milestones; audit green | `feat(git): convert track modules to pro git chapter order` |
| **3** | Docker: D.0 + 16 chapters, Compose/rootless applied labs, 3 exams | Docker `migrated`; 17 modules; audit green | `feat(docker): rebuild course around container security chapters` |
| **4** | CI/CD: 20 chapters, pipeline labs, 3 exams | CI/CD `migrated`; 20 modules; audit green | `feat(cicd): rebuild course around 20 pipeline chapters` |
| **5** | IaC: 10 chapters, Terraform labs, 3 exams | IaC `migrated`; 10 modules; audit green | `feat(iac): rebuild course around terraform up and running chapters` |
| **6** | K8s: 16 chapters, kind/k3s labs, 3 exams | K8s `migrated`; 16 modules; audit green | `feat(k8s): rebuild course around kubernetes up and running chapters` |
| **7** | AWS: 16 chapters, LocalStack labs, 3 exams | AWS `migrated`; 16 modules; audit green | `feat(aws): rebuild course around saa-c03 chapter order` |
| **8** | SRE: 18 chapters, applied SRE labs, 3 exams | SRE `migrated`; 18 modules; audit green | `feat(sre): rebuild course around becoming sre chapters` |
| **9** | Go: align 20 modules, add labs/quizzes, 3 exams | Go `migrated`; 20 modules; audit green | `feat(go): add chapter labs, quizzes, and practical exams` |
| **10** | Capstone: CAP.1–CAP.5 role gauntlets, 4 role exams + final | Capstone `migrated`; role paths end-to-end; audit green | `feat(capstone): replace milestones with role certification gauntlets` |
| **11** | Role paths, home page, progress badges, docs/README, final QA | All 10 `migrated`; all tests/build green; no legacy exam code | `feat(ux): expose role paths and book progress` |

**Pilot rule:** Git (Phase 2) is the pilot for the whole content pipeline. Do not mass-migrate other courses until Git passes audit, typecheck, tests, build, and a manual design review. Fix the process in Git first, then repeat.

**Parallelism rule:** independent chapters may be drafted in parallel by subagents, but the lead agent must:
1. give every subagent the same chapter contract, book chapter, and style examples;
2. review every diff for book fidelity, Burmese quality, tooltip accuracy, and safety;
3. run validation and tests before committing.
Never let parallel agents edit the same manifest or the same course index concurrently.

---

## 10. Definition of Done

### 10.1 Commands
```bash
npm ci
npm run typecheck
npm run test:content      # includes scripts/audit-curriculum.ts
npm test
npm run build
```

### 10.2 Course-level DoD (for `migrated`)
- [ ] All core book chapters present, in book order, with codes/levels.
- [ ] Every chapter meets §4 floors and has explanation + labs + quiz.
- [ ] ≥3 practical exams, ≥3 milestones each (Linux ≥6), ≥2 gates/milestone.
- [ ] Exams wired into `CoursePage` and `ExamsPage` via `PracticalExamEngine`.
- [ ] No MCQ/solution fields anywhere in exam data or UI.
- [ ] All exam `chapterRefs` valid; union covers ≥80% of core chapters and all level bands.
- [ ] Linux: all 10 RHCSA/RHCE domains have a lab and an exam gate.
- [ ] `courseGlossary.ts` covers the course's key terms; `concepts.ts` covers quiz concepts.
- [ ] No legacy track modules or `mockExam` fields remain for this course.
- [ ] `status: "migrated"` in the manifest.

### 10.3 Design regression checks
- [ ] No palette/token changes.
- [ ] No new UI dependency.
- [ ] TermTooltip works by hover, focus, tap; Escape closes.
- [ ] No tooltips inside code spans.
- [ ] Sidebar/tabs/header behave as before at desktop/tablet/mobile.
- [ ] 3D scenes lazy-load and fall back to 2D; reduced-motion respected.
- [ ] No box-shadow/gradient/thick-left-border regressions.

### 10.4 Honesty checks
- [ ] Every lab `capturedOn` is real or labeled simulated.
- [ ] Every book claim has a section/chapter citation.
- [ ] No fabricated command output, no fake exam pass, no invented TOC section.
- [ ] Copyrighted PDFs/EPUBs are not staged.

---

## 11. Agent Operating Rules

### 11.1 Before editing
1. Read this file, especially §3 for the course's chapter map.
2. Read the book's TOC and the specific chapter/section from the local source.
3. Read the current chapter's `content.mdx`, `labs.json`, `quiz.json`, `meta.json`, and traces.
4. Check `git status`; do not disturb unrelated untracked files (books, zips, generated exams).
5. Pick one chapter and one logical change.

### 11.2 While editing
- Make **minimal, targeted diffs**. Do not rewrite unchanged `.mdx`/`.tsx` sections.
- Keep technical terms in English; write explanations, hints, and quiz reasoning in Burmese.
- Add `<TermTooltip>` meanings for new terms; update `courseGlossary.ts` and `concepts.ts`.
- Keep the design system (§7). Reuse existing classes/components.
- Do not add dependencies unless a maintainer explicitly approves.
- Do not change unrelated course content in the same commit.

### 11.3 Before committing
Run:
```bash
npm run typecheck
npm run test:content
npm test
```
If any command fails, fix the schema/type/content error first. Do not commit red.

Stage explicit paths:
```bash
git add AGENTS.md src/curriculum/git.json src/courses/git-book/m01 ...
```
**Do not use `git add .`** when the workspace contains untracked books, zips, or unrelated generated exams.

Commit with Conventional Commits:
```
feat(git): author G.1 explanation, labs, and quiz
refactor(git): replace track modules with book chapter order
feat(exam): wire practical exams into course pages
docs(agents): define book-first curriculum architecture v4
```
Do not ask for permission to commit. If tests pass, commit immediately so the user can roll back a single chapter.

### 11.4 When requirements conflict
Priority order:
1. Explicit user instruction.
2. This AGENTS.md contract.
3. The book's content/order.
4. Existing working code/design.
5. Convenience.

If the book and this contract conflict, record the issue and ask the user only if it changes the curriculum shape (e.g., dropping a chapter). For local content decisions, choose book fidelity + role utility and document it in the commit body.

### 11.5 Blockers
If a lab cannot be verified on the target environment:
- Keep it `simulatedFallback: true` with a clear `capturedOn` note and safety rationale.
- Do not fake real output.
- Add a TODO in the chapter's `depthExceptionMy` and a note in the commit body.
- Continue with the next chapter; do not stall the whole course.

### 11.6 Safety and environment
- Work only in the disposable Rocky Linux 9/10 VM or local tool sandbox.
- Never run destructive storage commands against real devices.
- Never use live AWS credentials in labs/exams.
- Never commit PDFs, EPUBs, `source/`, `.env`, private keys, or generated secrets.
- A wider file sandbox does **not** relax lab safety rules.

---
