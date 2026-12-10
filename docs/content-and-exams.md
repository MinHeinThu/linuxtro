# Content & Exam Contract (v4 reference)

> Detailed chapter, lab, quiz, exam, and book-normalization rules.
> Read this when authoring or auditing a chapter; do not load it for unrelated work.

## 4. Chapter Content Contract

### 4.1 Directory layout and mandatory files

**Non-Linux courses**
```
src/curriculum/<courseId>.json                  # manifest (source of truth)
src/courses/<courseId>-book/
  m00/  (optional orientation: D.0, GO.0)
  m01/  (book chapter 1)
    meta.json          # display + book mapping + level + outcomes
    content.mdx        # explanation (MANDATORY for core chapters)
    labs.json          # MANDATORY
    quiz.json          # MANDATORY
    traces.json        # required if any lab step has a traceId
    diagram-steps.json # optional 2D scene data
  ...
  exams.json           # MANDATORY: ≥3 practical exams
```

**Linux course**
```
src/chapters/chNN-slug/
  chapter.meta.json    # extend with level/bookChapter/roleTags/bookSections
  checklist.json
  concepts.json
  content.mdx
  labs.json
  quiz.json
  traces.json
  scenes.tsx / scenes2d.tsx / scenes3d.tsx
src/courses/linux-book/exams.json   # migrated RHCSA/RHCE exams
```

**Manifest fields for each chapter** (all required):
`code`, `kind` (`book-chapter | orientation | appendix | capstone`), `bookChapter`, `bookOrder`, `courseOrder`, `level`, `titleEn`, `titleMy`, `dir`, `bookSections`, `roleTags`, `learningOutcomesMy` (≥3), `estimatedMinutes`.
Optional: `prerequisites`, `supplementary`, `orderRationaleMy`, `depthExceptionMy`.

### 4.2 Explanation contract (`content.mdx`)

Every core chapter must be a **real explanation**, not a summary. Structure:

1. **Learning outcomes** — 3–5 Burmese bullets: "ဒီအခန်းပြီးရင် … လုပ်နိုင်မည်" (job-task phrasing).
2. **Orientation pass (Beginner mental model)** — everyday analogy, the problem the chapter solves, zero unexplained jargon. Every technical term gets a `<TermTooltip>` on first use.
3. **Mechanics pass (Intermediate)** — how the components interact, the exact configs/flags/files, the workflow, and one worked example.
4. **Production depth pass (Advanced)** — what happens under the hood, failure modes, edge cases, observability, security, and what changes at scale.
5. **Chapter recap** — 5–8 "what to keep" points, plus 1–2 diagnostic questions that point to the quiz.
6. **References** — book chapter/section/page; `<SectionRef>` for citations; `<BeyondBook>` for material not in the primary book.

**Depth floors (prose, excluding code fences and JSX):**
| Chapter kind | Minimum words | Minimum H3 sections |
|---|---|---|
| Orientation | 1,000 | 3 |
| Beginner book chapter | 1,500 | 5 |
| Intermediate book chapter | 2,000 | 6 |
| Advanced book chapter | 2,500 | 7 |
| Capstone module | 2,000 | 5 |

**Style rules:**
- Burmese for explanation, analogies, warnings, hints, and quiz explanations.
- English for technical terms, commands, flags, file paths, and code.
- First occurrence of a technical term: explicit `<TermTooltip term="..." meaningMy="..." sectionRef="..." />` with a Burmese meaning (1–2 sentences). Subsequent occurrences may rely on glossary auto-injection.
- Every chapter must include at least one `<Warning>` and at least one `<BeyondBook>` (production/role depth) where relevant.
- No over-compaction. Preserve the author's core values, mental models, nuances, and warnings.
- No invented book claims. If a topic is not in the primary book, label it `<BeyondBook>` and cite the supplementary source.
- Do not force inline CLI drills into the reading section; practice belongs in labs. Short illustrative snippets are allowed.

### 4.3 Lab contract (`labs.json`)

**Floors:**
| Level | Labs per chapter | Gated steps total |
|---|---|---|
| Orientation | 1 | 2 |
| Beginner | 2 | 4 |
| Intermediate | 2 | 5 |
| Advanced | 3 | 7 |
| Linux numbered chapter (all levels) | 6 | 8 |
| Capstone module | 3 | 9 |

**Each step MUST have:**
- `id`, `titleMy` (Burmese), `setup` (prepare/break state), `command` (the learner's task), `runAs`, `risk`, `tier`.
- `predictPromptMy` — learner predicts the outcome before running.
- `expect` — concrete output rules.
- `gate` — `{ validator, failHintMy, passTraceMy }` with a valid `kind:value;...` expression.
- `traceId` — must resolve in `traces.json` (or a registered course trace).
- `animation` — registered scene + phases.
- `cleanup` — restores state; no leftovers.
- `capturedOn` — real OS/tool version, or `simulated` with `simulatedFallback: true` and an explicit note.

**Teaching rules:**
- Prefer **diagnose → repair → verify** over copy-paste. Use `breakItMy` where safe.
- At least one **book-anchored lab** per chapter (directly exercises the chapter's concept).
- At least one **role-applied lab** per level band (a real job task), marked `beyondBook: true` when it goes beyond the book.
- Gates must validate **state/config/evidence**, not just echo a string the learner typed.
- Sequential gate enforcement is mandatory; no skip button, no bypass.
- Every lab must be runnable on a **disposable Rocky Linux 9/10 VM** (or the documented local tool sandbox) and must clean up completely.

**Safety rules (hard):**
- No real disk devices (`/dev/sd*`, `/dev/nvme*`, `/dev/vd*`, `/dev/hd*`). Storage labs use isolated `/dev/loop*` backed by files in `/var/tmp/lt_*`.
- No direct writes to host `/etc/fstab`; use isolated tab files / `mount -T`.
- No persistent `/etc/systemd/system/` changes without isolation; prefer `/run/systemd/system/`.
- No broad `rm -rf /`, `/etc`, `/var`, `/usr`, `/home`, `/mnt`, `/srv`, `~`, `$HOME`.
- No `losetup -D` / `--detach-all`; detach only tracked loop devices.
- AWS labs: LocalStack or a dedicated sandbox account with budget alarms; prefer `--dry-run`, `terraform plan`, IAM policy simulation. **Never** mutate a shared/production account.
- Kubernetes labs: `kind`, `k3s`, or minikube locally; never a shared cluster.
- Docker labs: rootless Podman preferred; never `--privileged` on the host.
- SRE labs: local Prometheus/Grafana/Alertmanager; no real PagerDuty/on-call integration.
- CI/CD labs: local runners/`act`/scripts; no real repository secrets.

### 4.4 Quiz contract (`quiz.json`)

**Floors:** Orientation 3; Beginner 5; Intermediate 6; Advanced 8; Linux numbered chapter 8 (existing chapters already exceed this); Capstone 6.

**Required mix per chapter:**
- ≥3 different `type` values from `mcq`, `command-fill`, `output-interpret`, `ordering`, `predict-reveal`, `spot-the-bug`.
- ≥1 `output-interpret`.
- ≥1 `command-fill` or `spot-the-bug`.
- Difficulty: ≥2 `core`, ≥1 `deep`.
- Every question: `explainMy` explains why the right answer is right **and** why the tempting wrong answer is wrong.
- Every MCQ option: `distractorWhyMy` entry (no missing distractors).
- `conceptIds` must exist in `COURSE_CONCEPT_REGISTRY` for that course; `sectionRef` must equal the chapter code (e.g., `G.3`).
- Quizzes test diagnosis and mental models, not memorized lab commands. No question whose answer is "run the exact command from lab step 2".

### 4.5 Visuals and traces (optional but encouraged)
- Prefer existing `DiagramStage` for 2D; register every scene in `SCENE_REGISTRY`.
- 3D scenes must be lazy-loaded and have a 2D fallback (`fallbackSceneId`).
- Use 3D only for genuinely spatial concepts (kernel layers, VFS/OverlayFS, VPC routing, control-plane loops). Do not add 3D for decoration.
- Traces must explain layers and evidence in Burmese; they are not a second explanation.
- New scenes need `descriptionMy`, `layers`, `supportsPhases`, and a mobile/reduced-motion fallback.

### 4.6 Chapter Definition of Done
A chapter is done only when all are true:
- [ ] Manifest entry exists, in book order, with correct level and role tags.
- [ ] `content.mdx` meets the word/section floor and contains learning outcomes, 3 passes, recap, references.
- [ ] At least 3 explicit `<TermTooltip>` usages (or glossary-backed terms) with Burmese meanings; new terms added to `courseGlossary.ts`.
- [ ] `labs.json` meets lab/step floors; every step has a valid gate, cleanup, and `capturedOn`.
- [ ] `quiz.json` meets count/type floors; every MCQ has distractor reasoning.
- [ ] `npm run typecheck && npm run test:content` passes.
- [ ] No fabricated outputs; simulated labs are labeled.
- [ ] No design regressions (§7).

---

## 5. Hands-On Exam Contract

### 5.1 Global rules (all courses)
- **No MCQ, no fill-in-the-blank, no "which command" questions.** Exams are performance-based.
- The learner receives a **broken system state** + ticket-style objectives; they repair it independently.
- Grading uses **end-state gates** only. The engine must never inspect command history.
- Milestones unlock sequentially; milestone N+1 stays locked until N's gates pass.
- No solution commands in the schema or UI. `failHintMy` is diagnostic, not a walkthrough. Post-exam debrief may explain the verified end state, never a step-by-step recipe. The legacy `mockExams.ts` solutions are deleted when Linux migrates in Phase 1.
- Each course: **≥3 exams**, **≥3 milestones each** (Linux ≥6), **≥100 points per exam** (Linux exams are 300 points each), **pass ≥70%**, **60–180 minutes**.
- Each milestone: **≥2 gates**, at least one positive and one negative (`absent`) where meaningful.
- Each exam declares `chapterRefs`, `level`, `roleTags`, `targetDistro` (or tool sandbox), `setupCmd`, `cleanup`, `safetyNoteMy`.
- For book-based courses, the union of exam `chapterRefs` must cover **≥80% of core chapters** and **all three level bands**. Capstone exams are exempt from book-chapter coverage but must cover their role outcomes.
- Setup/cleanup must be idempotent, safe, and restore the environment.

### 5.2 Schema extensions (`src/schema/exam.ts`)
Add and validate:
- `ExamGateKind`: `regex | contains | absent | exitCode | state | config`
  - `state`: evidence must contain the expected state token(s), e.g. `active`, `mounted`, `LISTEN`.
  - `config`: evidence must contain a config-validity marker, e.g. `syntax OK`, `valid`, `PASS`.
- `ExamMilestone.chapterRefs: string[]` (min 1), `ExamMilestone.roleOutcomeMy: string`.
- `PracticalExam.level: "Beginner" | "Intermediate" | "Advanced" | "Comprehensive"`.
- `PracticalExam.chapterRefs: string[]`, `PracticalExam.roleTags: Role[]`.
- `PracticalExam.passingScore` is derived from `passPercent`; no separate field needed.
- Keep `.strict()` so `options`, `answer`, `solutionCmd`, and other MCQ/walkthrough payloads are rejected.

### 5.3 Linux: RHCSA/RHCE-grade standard
Linux is the flagship. Three full exams, each:
- 180 minutes, 300 points, 70% pass, 6–8 milestones.
- Broken-state setup + end-state checks; no hints.
- Coverage across the 10 RHCSA/RHCE domains:
  1. Essential tools and file operations
  2. Shell scripting and automation
  3. Operating running systems (boot targets, services, logs)
  4. Local storage (partitions, LVM, loop devices)
  5. File systems (XFS/ext4, mount, fstab, UUID, resize)
  6. Deploy/configure/maintain systems (systemd units, timers, repos)
  7. Networking (ip, NetworkManager, routes, DNS, firewalld)
  8. Users, groups, permissions, sudo
  9. Security (SELinux, SSH hardening, firewalld)
  10. Containers (Podman, rootless, systemd integration)

**Exam set:**
- **L-EXAM-01 Core Admin** — storage/LVM, filesystems, users/permissions, systemd services, timers, archive/find.
- **L-EXAM-02 Network & Security** — netns/veth routing, ss/curl diagnosis, SSH hardening, firewalld, SELinux contexts.
- **L-EXAM-03 Boot, Automation & Containers** — GRUB/systemd rescue, shell automation, Podman rootless, persistent storage for containers.

**Objective matrix:** create `src/curriculum/linux-objectives.json` mapping each domain → chapter codes → lab IDs → exam gate IDs. Validator hard-fails if any domain has no lab or no exam gate. This is how "at least RHCSA/RHCE level" stays honest.

Migrate `src/data/mockExams.ts` into `src/courses/linux-book/exams.json`:
- `exam.setupCmd` = concatenation of the old task setups.
- `milestone.setupCmd` = `true` when the task is staged by the exam-level `setupCmd` (preferred); otherwise the task's independent setup.
- `milestone.verifyCmd` = the old per-task grade command.
- `milestone.gates` = `{ kind: "contains", value: "PASS: <task-id>" }` plus at least one negative gate.
- Drop `solutionCmd` entirely. The old `ExamsPage` solution reveal is removed.

### 5.4 Other courses: hands-on priority
≥3 exams per course, 60–120 minutes, 100 points, 4–6 milestones, ≥2 gates per milestone. At least 70% of points must require **state changes** to a running repo/system/cluster; analysis-only tasks are allowed but must still produce terminal evidence.

Canonical exam themes (reuse and deepen existing `exams.json` scenarios):
| Course | Exam themes |
|---|---|
| Git | Reflog recovery & audit-safe rollback; conflict resolution + secret-blocking hook; history hygiene + signed release tag |
| Docker | Broken multi-stage build & root container; port/read-only/healthcheck repair; Compose stack + image pinning + rootless Podman |
| CI/CD | Broken workflow graph; static AWS keys → OIDC; vulnerability gate + artifact promotion/rollback |
| AWS | S3 public exposure + least-privilege IAM; VPC default route + SG narrowing; backup lifecycle + cost tags (LocalStack) |
| IaC | Remote locked backend + drift reconciliation; module pinning + variable validation; secret leak + policy gate |
| K8s | CrashLoopBackOff → Ready; Service selector + default-deny NetworkPolicy; cluster-admin removal + restricted PSS |
| SRE | SLO burn-rate alert repair; SLO target + noisy-alert elimination; incident timeline + blameless action items |
| Go | Data race + goroutine leak; nil map + error wrapping; HTTP timeouts + graceful shutdown |
| Capstone | CAP.1–CAP.4 role gauntlets; CAP.5 cross-course cold-fix |

### 5.5 Wiring and UI
- `ExamsPage` must list all course exams and render `PracticalExamEngine`, not the legacy `MockExam` task list.
- `CoursePage`'s **Mock Exam** tab must render the course's `exams.json` exams via `PracticalExamEngine`.
- `PracticalExamEngine` gains: timer (start/pause/submit), per-milestone points, score panel, chapter/level/role badges, and progress persistence.
- Remove `MockExam`, `ExamTask`, `MOCK_EXAMS`, and solution-reveal UI after Linux migration.
- Exam setup/cleanup are copy-only; never auto-run in the browser.
- Show the broken-state description and safety note in Burmese; keep ticket objectives concise and role-authentic.

### 5.6 Exam safety
- Same safety rules as labs (§4.3). Exams are more dangerous because they chain tasks; isolate harder.
- Linux: loop devices only; no real disks; no host fstab/systemd writes.
- AWS: LocalStack/sandbox only; no production credentials; no destructive account-wide calls.
- K8s: local cluster only; no shared namespaces.
- Every exam must have a cleanup that removes temporary users, groups, units, mounts, loop devices, containers, namespaces, and files.

---

## 6. Book-Order Normalization Protocol

Use this whenever a course's current modules do not match the book, or when the book's order is not the best teaching order.

### 6.1 Extract the TOC first
- PDF: `python3` + PyMuPDF (`fitz`) or `pypdf`; record level-1/level-2 headings and page numbers.
- EPUB: unzip and parse `toc.ncx` (namespace `http://www.daisy.org/z3986/2005/ncx/`).
- Markdown: headings (`##`, `###`).
- Repos: `README`/TOC files.
- Record the TOC in the manifest (`chapters`) and in the chapter's `bookSections`.

### 6.2 Compare and map
For every current module, write down:
- Which book chapter(s) it actually covers.
- Which book chapters it skips.
- Which content is track-only (not in the book).
- Which concepts are prerequisites inverted.

Then:
1. **Default:** restore book order (`bookOrder = courseOrder`).
2. **If reordering:** set `bookOrder` and `courseOrder` explicitly, add `orderRationaleMy` (≥2 sentences), and ensure `prerequisiteCodes` are satisfied.
3. **Never drop a core chapter.** If a chapter is out of scope, mark it `supplementary: true` and place it after core; explain why.
4. **Never let levels regress.** An Advanced chapter cannot appear before an Intermediate one.
5. **Keep existing valid content.** Migration is refactor + deepen, not delete-and-rewrite. Move useful explanations, labs, scenes, and exam scenarios into the correct chapter, then fill gaps.
6. **Update every reference:** `sectionRefs`, `conceptIds`, `courseGlossary` section refs, lab filters, quiz filters, exam `chapterRefs`, scene registry.

### 6.3 Multiple books per course
- One **primary book** per course. Other sources are `supplementarySources`.
- Supplementary content appears as `<BeyondBook>` callouts/labs, never as fake book chapters.
- If a role-critical topic is missing from the primary book (e.g., Docker Compose, GitOps/ArgoCD, Prometheus), add a **BeyondBook applied lab** or an **orientation module** — never claim it is a book chapter.
- Cite the supplementary source (book/URL) in the chapter's references.

### 6.4 Orientation modules
Allowed only at the start of a course, only when the primary book assumes prior tooling:
- `L.0` Preface (Linux orientation)
- `D.0` Container Quick Start (Docker/Podman)
- `GO.0` Go roadmap
They are Beginner, `kind: "orientation"`, and must still have explanation + labs + quiz.

### 6.5 Copyright and citation
- Local PDFs/EPUBs/Go book are gitignored; never commit them.
- Paraphrase in Burmese; short quotes (<25 words) only with citation.
- Cite as: `(*How Linux Works*, 3rd Ed., §4.2, p. 101)` or `(Pro Git, 2nd Ed., Ch. 7)`.
- Do not fabricate page numbers or section numbers. If unsure, cite the chapter only.
- If the book's claim is contested or outdated, keep the book's model and add a `<BeyondBook>` note with current practice.

---
