# Tasks List — Linuxtro (*How Linux Works* Interactive Study Site)

> **Execution Rules:**
> - **Task by task:** Do not implement everything at once. Complete and verify one task before starting the next.
> - **Content Source of Truth:** Check `dokumen 1.pdf` (*How Linux Works*, 3rd Edition) whenever anything about chapter TOC, concepts, warnings, or depth is uncertain. Never commit `dokumen 1.pdf` or `source/`.
> - **UI/UX Source of Truth:** Match `preview.html` and `AGENTS.md` §3 for all design, layout, and interaction decisions (Systems Monograph Light/Dark tokens, flat UI with zero box-shadow and zero thick left border on callouts, collapsible left chapter sidebar with full-width mode when hidden, unboxed reading prose, Designed-to-Scale `DiagramStage` with architectural block-like SVG nodes and minimal controls: `Replay`, `Play/Pause`, `Back`/`Next`, horizontal step rail).
> - **Burmese Depth Rule:** Keep technical terms in English, write explanations in Burmese (Noto Sans Myanmar), and **do not over-compact** explanations—preserve Brian Ward's core values, mental models, nuances, and warnings faithfully.
> - **Lab Target Distro:** **Rocky Linux** (RHEL family — `dnf`, `systemd`, loop devices, SELinux/firewalld awareness). Expected outputs must come from real Rocky Linux VM runs (`capturedOn`), or be clearly marked `simulated-only` where Tier B/C is unavailable.
> - **Conventional Commits:** Every task includes its target Conventional Commit message.

---

## Phase 0 — Foundation, Design Preview & Repo Setup

- [x] **T0.1** — Add `.gitignore` to exclude `dokumen 1.pdf`, `source/`, `*.pdf`, `node_modules/`, and build artifacts  
  `chore(repo): add gitignore excluding source book pdf and build outputs`

- [x] **T0.2** — Create clean project directory structure, `README.md`, `src/styles/tokens.css`, and `tasks-list.md` with Rocky Linux & author-fidelity conventions  
  `docs(project): define project structure, readme, design tokens, and task roadmap`

- [x] **T0.3** — Build standalone `preview.html` UI/UX design source of truth (Light + Dark mode, minimal "Systems Monograph" aesthetic, flat collapsible left chapter sidebar, full-width reading mode when hidden)  
  `feat(ui): add standalone dark/light minimal ui/ux preview`

- [x] **T0.4** — Initialize Vite + React + TypeScript + MDX project skeleton (`package.json`, `tsconfig.json`, `vite.config.ts` with `base: "/linuxtro/"`, `HashRouter`, theme switcher, collapsible left chapter sidebar matching `preview.html`)  
  `chore(setup): initialize vite react typescript mdx skeleton`

- [x] **T0.5** — Add GitHub Actions deployment workflow (`.github/workflows/deploy.yml`) and verify initial `npm run build`  
  `ci(pages): add github actions workflow for pages deployment`

---

## Phase 1 — Contracts, Validation & Shared Engine

- [x] **T1.1** — Implement Zod schemas (`concept.ts`, `trace.ts`, `lab.ts`, `quiz.ts`, `chapter.ts`, `scene.ts`) per `AGENTS.md` §5  
  `feat(schema): add zod schemas for concepts, traces, labs, quizzes, and scenes`

- [x] **T1.2** — Implement `scripts/check-coverage.ts`, `scripts/validate-content.ts` (including `/dev/loop*` safety rule R5 & warning checks), `npm run test:content`, and enable it in `.github/workflows/deploy.yml`  
  `feat(validation): add checklist coverage and content cross-reference scripts`

- [x] **T1.3** — Build shared study UI components (`Warning`, `BeyondBook`, `SectionRef`, `TermTooltip`, `ThemeToggle`, `ChapterSidebar` matching `preview.html` design SoT) and `ProgressStore` (Zustand + `localStorage` + JSON export/import)  
  `feat(ui): add core study components and persistent progress store`

- [x] **T1.4** — Build `SceneMeta` registry, `StepPlayer` hook, and Designed-to-Scale `DiagramStage` (minimal `Replay`, `Play/Pause`, `Back`/`Next`, horizontal step rail, keyboard shortcuts, `prefers-reduced-motion`)  
  `feat(engine): add scene registry and accessible step player`

- [x] **T1.5** — Build shared 3D base (`KernelStackScene`, `LayerHighlight`) with mobile auto-downgrade and mandatory 2D fallback wrapper  
  `feat(3d): add reusable kernel stack 3d scene with 2d fallback`

- [x] **T1.6** — Build `LabRunner` (8-step flow), `TraceReplay`, `QuizEngine` (`distractorWhyMy` + Spaced Repetition), and Rocky Linux `scripts/lab-preflight/check.sh`  
  `feat(engine): add lab runner, trace replay, quiz engine, and rocky preflight`

---

## Phase 2 — Chapter 4 Gold Standard (`ch04-disks-and-filesystems`)

- [x] **T2.1** — Extract Chapter 4 TOC from `dokumen 1.pdf` into `checklist.json` (`reconciledWithBook: true`)  
  `feat(ch04): extract authoritative toc checklist from source book`

- [x] **T2.2** — Write `chapter.meta.json`, `concepts.json`, and rich non-compacted Burmese `content.mdx` preserving Brian Ward's core values and `<Warning>` blocks  
  `feat(ch04): author concepts and full burmese chapter explanation`

- [x] **T2.3** — Implement Chapter 4 `traces.json` and 2D scenes (`MountTheater`, `InodeWalk`, `LinkCount`, `FsckPasses`, `FstabAnatomy`, `WriteBuffer`, `PartitionTableEdit`)  
  `feat(ch04): add mount theater and chapter 4 2d animated scenes`

- [x] **T2.4** — Implement Chapter 4 Hero 3D scenes (`DiskAnatomy3D`, `LvmPool3D`) and 2D fallbacks  
  `feat(ch04): add disk anatomy and lvm pool 3d visualizations`

- [x] **T2.5** — Author Rocky Linux loop-device `labs.json` (L4.1–L4.12 with `/etc/fstab` backup/restore) and capture real `capturedOn` outputs from Rocky Linux VM  
  `feat(ch04): add rocky linux loop-device labs with verified vm outputs`

- [x] **T2.6** — Author 40 Chapter 4 quiz questions (`core`/`deep`, `output-interpret` ≥ 2, `distractorWhyMy`) and pass all Chapter 4 DoD checks  
  `feat(ch04): add 40 diagnostic quizzes and verify chapter 4 dod`

---

## Phase 3 — Level 2 Real Trace Import

- [x] **T3.1** — Build `StraceImporter` (`strace -f -tt` parser + syscall-to-layer mapping + unrecognized line preservation) and verify with Rocky Linux `mount` trace  
  `feat(lab): add strace importer for real vm trace replay`

---

## Phase 4–9 — Remaining Chapters (One Chapter per Milestone, Full DoD)

- [x] **T4.0** — Chapter 0: Preface (`ch00-preface`)  
  `feat(ch00): add preface guide, rocky preflight intro, and safety quiz`
- [x] **T4.1** — Chapter 1: The Big Picture (`ch01-big-picture`)  
  `feat(ch01): add big picture content, kernel stack hero 3d, labs, and quizzes`
- [x] **T4.3** — Chapter 3: Devices (`ch03-devices`)  
  `feat(ch03): add devices content, driver stack 3d, udev labs, and quizzes`
- [x] **T5.2** — Chapter 2: Basic Commands and Directory Hierarchy (`ch02-commands-and-fhs`)  
  `feat(ch02): add commands, fhs directory tree 3d, labs, and quizzes`
- [x] **T5.3** — Full React UI Design Sync with `preview.html` (strip remaining heavy `.card` wrappers, speed/Slow-mo clutter in `StepPlayer`, pill rows in `ChapterPage`, and upgrade remaining Ch 01/02/03/04 2D scenes to flat `DiagramStage` architectural blocks)  
  `refactor(ui): sync react chapter pages and scenes 1-to-1 with preview.html`
- [x] **T6.5** — Chapter 5: How the Linux Kernel Boots (`ch05-boot`)  
  `feat(ch05): add kernel boot content, grub simulator, labs, and quizzes`
- [x] **T6.6** — Chapter 6: How User Space Starts (`ch06-user-space-starts`)  
  `feat(ch06): add systemd unit graph 3d, socket activation, labs, and quizzes`
- [x] **T6.7** — Chapter 7: System Configuration (`ch07-system-config`)  
  `feat(ch07): add logging, time, cron/timers, pam gates 3d, labs, and quizzes`
- [x] **T6.8** — Chapter 8: Processes & Resource Utilization (`ch08-processes-and-resources`)  
  `feat(ch08): add virtual memory 3d, strace, cgroups v2, labs, and quizzes`
- [x] **T7.9** — Chapter 9: Understanding Your Network (`ch09-networking`)  
  `feat(ch09): add networking stack 3d, netns labs, and quizzes`
- [x] **T7.10** — Chapter 10: Network Applications and Services (`ch10-network-apps`)  
  `feat(ch10): add socket gateway 3d, http/ssh/tcpdump labs, and quizzes`
- [x] **T7.11** — **Red Hat 3-Phase Lab Upgrade (`Setup → Solve → Clean`) & Multi-Lab Expansion across Ch 01–10:** Upgrade all existing chapters (Ch 01–10) to first-class `Setup → Solve → Clean` troubleshooting labs with ≥ 6–10 dirty-hands labs per chapter (`feat(labs): upgrade ch01-ch10 to red-hat 3-phase multi-lab standard`)
- [x] **T8.11** — Chapter 11: Introduction to Shell Scripts (`ch11-shell-scripts`)  
  `feat(ch11): add expansion machine 3d, script stepper, labs, and quizzes`
- [ ] **T8.12** — Chapter 12: Network File Transfer and Sharing (`ch12-file-transfer`)  
  `feat(ch12): add rsync/fuse scenes, rocky labs, and quizzes`
- [ ] **T8.13** — Chapter 13: User Environments (`ch13-user-environments`)  
  `feat(ch13): add startup maze 3d, ps1/umask labs, and quizzes`
- [ ] **T9.14** — Chapter 14: Linux Desktop and Printing (`ch14-desktop-printing`)  
  `feat(ch14): add compositor layers 3d, xvfb/cups labs, and quizzes`
- [ ] **T9.15** — Chapter 15: Development Tools (`ch15-dev-tools`)  
  `feat(ch15): add build factory 3d, make/ldd labs, and quizzes`
- [ ] **T9.16** — Chapter 16: Compiling Software from C Source (`ch16-compiling-c`)  
  `feat(ch16): add configure/patch scenes, build labs, and quizzes`
- [ ] **T9.17** — Chapter 17: Virtualization (`ch17-virtualization`)  
  `feat(ch17): add vm vs container 3d, overlay layers 3d, labs, and quizzes`

---

## Phase 10 — Certification-Style Performance-Based Exams (English, RHCSA / LFCS Format)

> **Lab Architect Standard (applied from Ch 10 onward & in Exams):** Every troubleshooting lab follows **Setup** (breaks/configures VM state) → **Solve** (problem prompt with no spoilers in Exam Mode + root-cause solution & verification) → **Clean** (complete reset).

- [ ] **T10.1** — **Mock Exam 1 (English — Core Admin, Storage, LVM & Boot Recovery):** Full RHCSA/LFCS-style performance-based lab exam with Setup/Grade/Clean scripts (`feat(exam): add english mock exam 1 storage boot systemd`)
- [ ] **T10.2** — **Mock Exam 2 (English — Networking, Firewall, SSH, SELinux & Services Troubleshooting):** Real-world incident tickets in English with Setup/Grade/Clean scripts (`feat(exam): add english mock exam 2 networking services`)
- [ ] **T10.3** — **Mock Exam 3 (English — Comprehensive Full-Stack Linux SRE Final Exam):** Timed end-to-end English certification simulation covering processes, cgroups, scheduling, scripting, and containers (`feat(exam): add english mock exam 3 full-stack sre`)

---

## Phase 10 — Final Polish, Accessibility & E2E Smoke

- [ ] **T10.1** — Add dedicated Spaced-Repetition Review page, progress JSON export/import UI, Playwright smoke tests, and WCAG/keyboard/reduced-motion audit  
  `test(e2e): add spaced repetition review, playwright smoke suite, and a11y audit`
