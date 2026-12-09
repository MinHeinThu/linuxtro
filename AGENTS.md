# AGENTS.md — Linuxtro v2 (Multi-Course Interactive Engineering Study Platform)

ဤဖိုင်သည် project တစ်ခုလုံး၏ **တစ်ခုတည်းသော စည်းကမ်းနှင့် architecture spec (v2)** ဖြစ်ပါသည်။ အခြား instruction နှင့် ကွဲလွဲပါက ဤဖိုင်ကို လိုက်နာပါ။

- **Reference Sources of Truth (Local, Strictly Gitignored — Never Commit):**
  - **01. Linux:** *How Linux Works*, 3rd Edition — Brian Ward (`dokumen 1.pdf`)
  - **02. Git:** *Pro Git*, 2nd Ed. (`source/progit2/`) · Conventional Commits · GitHub Security Hardening
  - **03. Docker & Podman:** *Container Security*, 2nd Ed. — Liz Rice · OCI Runtime Spec (`source/oci-runtime-spec/`) · CIS Docker Benchmark v1.8
  - **04. CI/CD:** *Continuous Delivery Pipelines* — Dave Farley · SLSA v1.2 (`source/slsa/`) · DORA
  - **05. AWS Cloud:** *AWS SAA-C03 Cert Guide* · *AWS Well-Architected Framework* (`source/AWS_Well-Architected_Framework.pdf`)
  - **06. IaC (Terraform):** *Terraform: Up & Running*, 3rd Ed. — Yevgeniy Brikman
  - **07. Kubernetes:** *Kubernetes: Up and Running*, 3rd Ed. · *Kubernetes The Hard Way* (`source/kubernetes-the-hard-way/`)
  - **08. SRE & Observability:** *Becoming SRE* · Google SRE Book & Workbook · Prometheus · OpenTelemetry
  - **09. Go:** Local Burmese Go 1.24 manuscript (Core Ch 1–18) + Supplementary Ch 19 (*Clean Code & Idiomatic Go*, `source/uber-go-guide/`)
  - **10. Capstone:** Cross-domain production integration (Milestones C1–C6)
- **UI/UX Source of Truth:** [preview.html](./preview.html) & **Linux `ChapterPage.tsx` Monograph Layout** — ALL 10 courses MUST share the exact same clean Linux chapter experience (single chapter `<h1>`, `.meta-strip`, per-chapter tabs, unboxed `##` MDX prose, named bottom pagination, flat UI, zero box-shadow).
- **Owner & Repo:** Kio — `MinHeinThu/linuxtro` (Cloudflare Pages static site at `https://linuxtro.pages.dev/`, `base: "/"`, no backend unless explicitly added via Cloudflare Pages Functions / Workers).
- **Lab Target Distro:** **Rocky Linux 9/10** (RHEL family — `dnf`, `systemd`, loop devices, SELinux/firewalld, Rootless Podman). Website ထဲတွင် Linux မ run ပါ; Owner ၏ disposable Rocky Linux VM တွင် run ပါမည်။

---

## 1. Project Goal (6 Pillars per Chapter)

Chapter 0 (Preface) မှ Chapter 17 (Virtualization) အထိ မကျန်ဘဲ သင်ယူနိုင်ရမည်။ အခန်းတိုင်းတွင်-

1. **Explanation** — မြန်မာဘာသာ (Noto Sans Myanmar Unicode) ဖြင့် Brian Ward ၏ မူရင်း mental model နှင့် core values မပျောက်စေဘဲ (over-compact မလုပ်ဘဲ) ရှင်းပြ၊ Technical Term များကို English အတိုင်း ထား။
2. **Inline 2D Architectural Visualizations** — `DiagramStage` ဖြင့် explanation section အောက်တွင် တိုက်ရိုက် embed လုပ်ထားသော step-by-step state-transition SVG diagrams။
3. **3D Visualizations (Where Valuable)** — `react-three-fiber` (lazy-loaded + 2D fallback + mobile auto-downgrade)။
4. **Rocky Linux Labs** — Owner ၏ VM တွင် run ရန် (Predict → Run → Paste → Validate → TraceReplay → Break-it → Cleanup)။
5. **Lab Animation (`TraceReplay` + `StraceImporter`)** — Command နောက်ကွယ်မှ shell/syscall/VFS/kernel လုပ်ဆောင်ပုံ။
6. **Diagnostic Quiz** — အဖြေမှားလျှင် `distractorWhyMy` ဖြင့် အကြောင်းရင်းရှင်းပြ + Spaced Repetition (`1 → 3 → 7` ရက်)။

### 1.1 Explanation Content Standard & Golden Rule (Deep, Accurate, Zero Omissions)

ဤ site သည် commercial/resale အတွက်မဟုတ်ဘဲ Owner ကိုယ်တိုင် စာအုပ်ကို **မှန်ကန်စွာ၊ နက်နဲစွာ၊ မြန်ဆန်စွာ** နားလည်သင်ယူရန် ဖြစ်သည်။ ထို့ကြောင့် chapter တိုင်း (Ch 01–17) တွင် အောက်ပါ **Golden Rule** ကို မဖြစ်မနေ လိုက်နာရမည်-
- **Zero Omissions (`dokumen 1.pdf` First):** စာအုပ်ထဲမှ section တစ်ခုချင်းစီကို တိုက်ရိုက်ဖတ်ပြီး Brian Ward ဖော်ပြထားသမျှ အမျိုးအစားများ (ဥပမာ device 4 မျိုး `b`/`c`/`p`/`s`), options, edge cases, notes, နှင့် warnings အားလုံးကို **တစ်ခုမှ ချန်မထားဘဲ** မြန်မာဘာသာဖြင့် ပြည့်စုံစွာ ရှင်းပြပါ (do not over-compact or drop items)။
- **Full Quiz & Lab Coverage:** Chapter တစ်ခုချင်းစီ၏ `quiz.json` သည် `checklist.json` ထဲရှိ **section တိုင်း** ကို 100% လွှမ်းခြုံရမည် (`acceptableAnswers` + မြန်မာဂဏန်းဖြင့် English/Burmese နှစ်မျိုးလုံး ဖြေနိုင်ရမည်)။ `labs.json` သည်လည်း chapter ထဲရှိ လက်တွေ့စမ်းသပ်နိုင်သော concepts အားလုံးကို Rocky Linux commands များဖြင့် လွှမ်းခြုံရမည်။
- **Zero SVG Text Overlap:** Inline SVG နှင့် `DiagramStage` diagram တိုင်းတွင် connector arrows, labels, နှင့် node borders ကြား padding အလုံအလောက် ထားရမည် — စာသားနှင့် မျဉ်း/ဘောင် လုံးဝမထပ်စေရ။
- **Global `<TermTooltip>` & Beginner `<BeyondBook>` Notes:** Chapter တိုင်း (Ch 01–17) တွင် အဓိက technical terms များ (`filesystem`, `inode`, `mount`, `VFS`, `PV`/`PE`/`VG`/`LV`, `MMU`, `syscall`, `udev`, `cgroup`, etc.) ကို `<TermTooltip term="..." meaningMy="..." sectionRef="..." />` ဖြင့် dashed-underline hover/click highlight အမြဲထည့်ပေးရမည်။ စာအုပ်ထဲတွင် beginner အတွက် ထပ်ရှင်းဖို့လိုသည့် နောက်ခံအယူအဆများကို `<BeyondBook>` box ဖြင့် ခွဲထုတ်ရှင်းပြရမည်။
- **Structure per major section & Chapter Summary:** Section တိုင်းတွင် (1) Core concept & "Why" → (2) Under-the-hood mechanism (user space ↔ kernel/hardware) → (3) Inline `DiagramStage` / architectural SVG visual → (4) Practical Rocky Linux command example → (5) `<Warning>` & `<BeyondBook>` ပါဝင်ပြီး၊ **Chapter တိုင်း၏ အဆုံးတွင် `## Chapter N Summary (What to keep)`** ကို မဖြစ်မနေ ထည့်ပေးရမည်။
- **Zero Name-Only Lists:** စာအုပ်ထဲမှ အမျိုးအစားများ (ဥပမာ filesystems `ext2`/`ext3`/`ext4`/`xfs`/`btrfs`/`vfat`/`exfat`, boot loaders 8 မျိုး, mount options, special filesystems) ကို နာမည်သက်သက် မရေးဘဲ beginner ကိုယ်တိုင် ပြင်ပ source မရှာရဘဲ နားလည်အောင် တစ်ခုချင်းစီ၏ အလုပ်လုပ်ပုံနှင့် သုံးရသည့်နေရာကို အပြည့်အစုံ ရှင်းပြရမည်။
- **Beginner-First Clarity & Inline Commands While Reading (v2 Mandatory):**
  - **Plain Mental Model First:** Section တိုင်းကို jargon / flag များ တန်းမပစ်ချဘဲ beginner တစ်ဦး ချက်ချင်းနားလည်နိုင်မည့် everyday analogy သို့ "ဘာပြဿနာကို ဖြေရှင်းဖို့ ဒါရှိနေတာလဲ (Why)" မှ စတင်ရှင်းပြပါ။
  - **Commands Directly Inside Reading Prose:** စာဖတ်နေရင်း ထိုအပိုင်းနှင့် သက်ဆိုင်သော CLI command / config snippet ရှိတိုင်း **ထို reading subsection အောက်တွင် တိုက်ရိုက် runnable command block + flag တစ်ခုချင်းစီ၏ အဓိပ္ပာယ် + ဘာ output ထွက်မလဲ** ကို ချက်ချင်းတွဲဖော်ပြပါ (separate tab ထဲ ပြန်လိုက်ရှာစရာမလိုစေရ)။
  - **Linux Monograph Format Across ALL 10 Courses:** Courses 02–10 (`CoursePage.tsx`) သည် Linux `ChapterPage.tsx` နှင့် တစ်ပုံစံတည်း (`<h1>` = လက်ရှိ chapter title, `.meta-strip`, per-chapter `Read & Visuals` / `Rocky Labs` / `Quiz` tabs with optional All-Course toggle, unboxed `##` / `###` MDX chapters, named bottom pagination) ဖြစ်ရမည်။
  - **Job-Applicable Engineering Focus:** AI tools များနှင့် အတူတကွ အလုပ်လုပ်ချိန် မှန်/မှား စစ်ဆေးနိုင်ရန် core mental models, troubleshooting, security pitfalls, နှင့် real production workflows များကို ဦးစားပေးပါ။
- **Ethical & Clean Repo:** Local PDFs/EPUBs/`source/` books များကို local reference အဖြစ်သာ သုံးပြီး commit လုံးဝမလုပ်ရ; ကိုယ်ပိုင်မြန်မာရှင်းလင်းချက်နှင့် ကိုယ်ပိုင် SVG diagrams များဖြင့် တည်ဆောက်မည်။

---

## 2. Hard Rules (R1–R13)

| # | Rule | Requirement |
|---|---|---|
| R1 | **Book Fidelity** | Chapter တိုင်း၏ `checklist.json` ကို `dokumen 1.pdf` TOC မှ တိုက်ရိုက်ထုတ်ပြီး section တိုင်းအတွက် `concepts.json` coverage 100% ရှိရမည် (`npm run test:content` fail လျှင် build မတက်စေရ)။ UI ထဲတွင် book page number မပြရ (`sectionRef` `§x.y` သာ ပြ)။ |
| R2 | **Copyright** | စာအုပ်ဝါကျ/စာပိုဒ်နှင့် Figure များကို မကူးရ/မခြေရာခံရ — ကိုယ်ပိုင်စကား (Burmese) နှင့် ကိုယ်ပိုင် SVG ဒီဇိုင်းဖြင့် အသစ်ရေးဆွဲ။ `dokumen 1.pdf`, `source/`, `*.pdf` ကို commit လုံးဝမလုပ်ရ။ |
| R3 | **`[Beyond book]`** | စာအုပ်တွင် မပါဘဲ ထပ်ဖြည့်သည့် အချက်တိုင်း (ဥပမာ Rocky Linux `dnf` hints, loop-device safety, busy `umount`) ကို `beyondBook: true` + `Beyond book` badge ဖြင့် ခွဲပြရမည်။ |
| R4 | **Language** | Burmese explanations (Unicode Noto Sans Myanmar, no Zawgyi) + English technical terms (`kernel`, `inode`, `mount`, `syscall`, `daemon`, `UUID`, `cgroup`...). |
| R5 | **Lab Safety** | Command တိုင်းတွင် `risk` label ပါရမည်။ Disk/partition/LVM labs များကို **`/dev/loop*` နှင့် `/dev/mapper/*`** ပေါ်တွင်သာ run ရမည် (`/dev/sd*`, `/dev/nvme*` ပါလျှင် validation fail)။ System file (`/etc/fstab` စသည်) ပြင်လျှင် backup + restore ပါရမည်။ Book warning တိုင်း `<Warning>` အဖြစ် ထားရမည်။ |
| R6 | **Static Only** | Backend/DB မရှိ။ Progress ကို `localStorage` + Zod-validated JSON export/import ဖြင့် သိမ်း။ |
| R7 | **Quality & Depth** | DoD (§8) မပြည့်မချင်း "ပြီး" မမှတ်ရ။ Stub/placeholder ဖြင့် merge မလုပ်ရ။ Burmese explanation ကို မလိုအပ်ဘဲ over-compact မလုပ်ရ။ |
| R8 | **No Fabricated Output** | Lab expected outputs များကို စာအုပ်မှ မကူးရ။ `capturedOn` တွင် Rocky Linux version မှတ်ပြီး VM တွင် run မရသည့် Tier C lab များကို `simulated-only` ဟု ရှင်းရှင်းလင်းလင်း မှတ်။ |
| R9 | **Accessibility** | `prefers-reduced-motion` လေးစား၊ keyboard navigation (`← →`, `Space`, `R`, `Escape`) ပါ၊ 3D scene တိုင်းတွင် 2D fallback + Burmese text description ပါ။ |
| R10 | **Performance** | Chapter views နှင့် 3D scenes များကို `React.lazy` ဖြင့် load၊ mobile (`≤ 768px`) တွင် 3D ကို 2D fallback သို့ auto-downgrade။ |
| R11 | **Inline Visuals** | Explanation (`content.mdx`) ထဲတွင် `.scene-anchor` text placeholder မထားရ — key concepts တိုင်းအတွက် real SVG diagram / `DiagramStage` / 3D viewport ကို တိုက်ရိုက် embed လုပ်ရမည်။ |
| R12 | **Narrative Flow** | Visuals များကို သီးခြား "Visuals" tab အဖြစ် ခွဲမထားရ။ Chapter တိုင်းတွင် clean 3-tab (`Read & Visuals` / `Rocky Labs` / `Quiz`) သာ ထားမည်။ |
| R13 | **Chapter Order & Git Tracking** | တစ်ခန်းချင်းစီ DoD + validation pass စစ်ပြီး task/chapter အလိုက် Conventional Commit ဖြင့် သီးခြား commit လုပ်မည်။ |

---

## 3. UI/UX & Visualization Standard (Aligned with `preview.html`)

1. **Flat Page UI (Systems Monograph):**
   - Light (`#faf8f4` / `#f1ede4` / `#191816` / `#0b57d0`) & Dark (`#111214` / `#1a1c1f` / `#f2f2f3` / `#58a6ff`) tokens in `src/styles/tokens.css`.
   - Zero box-shadow on cards, buttons, sidebar, callouts, and quiz options.
   - Zero thick `3px` left border on callouts — use clean soft-tinted rounded callouts (`Warning`, `Good to Know`, `Beyond book`).
   - Collapsible flat left chapter sidebar (`ch00`–`ch17`); hiding it expands main reading prose to **full width**.
   - **Unboxed reading prose:** Do not wrap `content.mdx` inside a bordered `.card` box; render directly on the page canvas with hairline `1px solid var(--line)` dividers.
2. **Architectural Block Diagrams (`DiagramStage` — Designed-to-Scale style):**
   - Block-like 2.5D/isometric styling applies **only to system components inside SVG diagrams** (e.g., `VFS Directory Tree`, isometric `Kernel VFS` prism, stacked `/dev/loop0p1` storage slabs, `CPU / Scheduler`, `Kernel / udevd / /dev`) — **not** heavy drop shadows on page UI boxes.
   - **Split stage:** Dot-grid SVG canvas (~60% left) with compact KPI tiles + synchronized Burmese narrative (~40% right) with **`WHAT CHANGED`** diff list (`+`, `~`, `!`) and semantic callout.
   - **Minimal controls only (no button clutter):**
     - Canvas top-right: **only 2 buttons** — `Replay` and `Play/Pause`.
     - Narrative bottom: `Back` and `Next: <Step>` + quiet keyboard hint (`← → step · Space play/pause · R replay`).
     - Below stage: **1 single-row horizontal step rail**.
     - **Do not** add speed dropdowns, Slow-mo buttons, or multi-row button toolbars to visual stages.
3. **3D Scene Camera Standard (Front-Facing Default):**
   - Every 3D `<Canvas>` (`react-three-fiber`) must default to a **straight, eye-level front-facing camera** (`position: [0, 0.1, 6.6..7.2]`, `fov: 42`, `<OrbitControls target={[0, 0, 0]} />`) so whenever a chapter loads or reloads, the 3D stack faces the learner straight-on from the front (while still allowing free 3D orbit rotation).
4. **Global Typography Scale, Inline Code & Heading Rules (Ch 00–17 Consistency):**
   - Never repeat `# Chapter N — ...` (`<h1>`) inside `content.mdx` (`ChapterPage.tsx` already renders the page `<h1>`). Start every chapter's `content.mdx` directly with `## N.1 ...`.
   - Always place `<SectionRef section="N.x" />` directly on the section heading (`## N.x Title <SectionRef section="N.x" />`) — never floating at the end of list items or paragraphs.
   - `<TermTooltip>` (`.term-trigger`) must inherit surrounding `font-family`, `font-size`, `font-weight`, and `line-height` so highlighted terms match sibling text in bold lists/headings; never wrap `<TermTooltip>` in backticks.
   - Inline `code` (commands, paths, flags) must stand out clearly from normal prose (`border: 1px solid var(--line)`, `background: var(--bg-2)`, `var(--mono)`, `0.87em`, `font-weight: 500`, `padding: 1px 6px`).
   - Use one consistent scale across all chapters (`src/styles/global.css`): `h1` (`clamp(1.8rem, 3.4vw, 2.35rem)`), `h2` (`clamp(1.35rem, 2.2vw, 1.6rem)`), `h3` (`1.125rem`), `h4` (`1rem`), prose `p/li` (`1rem`), callouts/blockquotes (`0.94rem`), tables (`0.92rem` / `th` `0.84rem`), fenced `pre` (`0.86rem`, with `pre code { font-size: inherit; border: none; background: transparent; padding: 0; }`).

---

## 4. Tech Stack & Repo Layout

- **Stack:** Vite 6 + React 19 + TypeScript (strict) + MDX (`@mdx-js/rollup`), `react-router-dom` (`HashRouter`), `zustand`, `zod`, `three` + `@react-three/fiber` + `@react-three/drei`, `vitest` + `@testing-library/react`, `tsx`, Node 22+, GitHub Actions (CI only) + Cloudflare Pages (production hosting with `public/_headers` security headers). *(No `xterm.js`, no `framer-motion`.)*

```text
linuxtro/
├── AGENTS.md                         # Single authoritative spec (this file)
├── preview.html                      # UI/UX source of truth (Light/Dark + flat UI + block SVG)
├── tasks-list.md                     # Task roadmap & Conventional Commit log
├── scripts/
│   ├── check-coverage.ts             # 100% checklist.json -> concepts.json coverage (R1)
│   ├── validate-content.ts           # Zod + cross-ref + /dev/loop* safety + warning checks
│   └── lab-preflight/check.sh        # Read-only Rocky Linux VM capability check
└── src/
    ├── schema/                       # Authoritative Zod contracts (concept, trace, lab, quiz, chapter, scene)
    ├── styles/                       # tokens.css + global.css
    ├── components/                   # Warning, BeyondBook, SectionRef, TermTooltip, ThemeToggle, ChapterSidebar
    ├── engine/
    │   ├── StepPlayer/               # Lightweight playback hook/controls
    │   ├── scenes2d/                 # DiagramStage (Designed-to-Scale) + KernelStack2D
    │   ├── scenes3d/                 # KernelStackScene + SceneViewport (lazy + 2D fallback)
    │   ├── registry/                 # SCENE_REGISTRY (pure metadata, Node CLI safe)
    │   ├── lab/                      # LabRunner, OutputValidator, TraceReplay, StraceImporter
    │   ├── quiz/                     # QuizEngine (distractorWhyMy + core/deep filter)
    │   └── store/                    # ProgressStore (Zustand + localStorage + JSON export/import)
    └── chapters/ch00..ch17/          # chapter.meta.json, checklist.json, content.mdx, concepts, traces, labs, quiz, scenes
```

---

## 5. Content Contracts & Automated Validation

Authoritative TypeScript/Zod schemas live in `src/schema/` (`concept.ts`, `trace.ts`, `lab.ts`, `quiz.ts`, `chapter.ts`, `scene.ts`). `npm run test:content` enforces:

1. Every `checklist.json` section ID has ≥ 1 matching `concept.sectionRef` (`check-coverage.ts`).
2. Every `LabStep.traceId` exists in `traces.json`.
3. Every `LabStep.animation.scene` is registered in `SCENE_REGISTRY` and supports all `animation.phases`.
4. Every `Question.conceptIds` entry exists in `concepts.json`.
5. Every `Lab.requires` entry is in `ALLOWED_LAB_REQUIRES`; `Lab.tier` equals the highest tier among its steps.
6. Any `risk: "loop-device-only"` command or cleanup **fails** if it references `/dev/sd*`, `/dev/nvme*`, `/dev/hd*`, `/dev/vd*`, `/dev/xvd*`, or disallowed `/dev/*` paths (R5).
7. Any `checklist.json` section with `hasWarning: true` **fails** if no linked concept includes `warnings` (R5).
8. Every 3D `SceneMeta` must specify a registered 2D `fallbackSceneId` (R9); every Chapter 1–17 `ChapterMeta` requires `scenes2d.length >= 3`.

---

## 6. Lab & Quiz Architecture

- **Lab Flow (8 steps + Red Hat 3-Phase Standard):** Brief (`risk` + `tier` + `capturedOn`) → **Predict + Immediate Feedback Reveal** (confirming/skipping prediction MUST display the learner's guess side-by-side with `expect.hintMy` expected outcome and `trace` under-the-hood explanation — never an empty "Unlocked" banner; Exam Mode hides commands) → **Setup** (breaks/configures VM state when troubleshooting) → **Solve** (run & verify root cause) → Paste → Validate (`OutputValidator`) → Animate (`TraceReplay`) → Break-it → **Clean** (complete environment reset).
- **Post-Chapter Certification Mock Exams (Phase 10):** Full **English** RHCSA/LFCS & multi-course performance-based lab exams (`Setup` → English ticket prompt with no spoilers → Verification grading → `Clean`).
- **Lab Tiers:** **A** (any VM) · **B** (root + loop / systemd / netns / podman) · **C** (own boot/hardware → `simulated-only`). Run `bash scripts/lab-preflight/check.sh` on Rocky Linux to detect supported tiers.
- **Level 2 Trace Import:** `StraceImporter` parses `strace -f -tt` output in-browser, maps syscalls to layers, and preserves unrecognized lines without dropping them.
- **Quiz Engine:** Supports `mcq`, `command-fill`, `output-interpret`, `ordering`, `predict-reveal`, `spot-the-bug`, `core`/`deep` filter, `distractorWhyMy` feedback, **Fisher-Yates randomized option order per session (with `Shuffle` retry — NEVER always putting the correct answer first)**, course-scoped `courseId` progress tracking, and `1 → 3 → 7` day spaced repetition.

---

## 7. Chapter Spec Matrix (Ch 00–17)

*(Authoritative section IDs for each chapter are always extracted from `dokumen 1.pdf` into `checklist.json` before authoring.)*

| Ch | Title | 3D Tier | Flagship 2D / 3D Visuals | Key Warnings & Focus | Quiz |
|---|---|---|---|---|---|
| 00 | Preface | `none` | `SiteTour2D`, Preflight | `$` vs `#` prompt, VM isolation, Rocky Linux (`dnf`) | 4 |
| 01 | The Big Picture | `hero` | `KernelStackScene`, `ContextSwitchTimeline`, `ForkExecFlow`, `MMUTranslation` | Root runs in user mode; kernel uses UIDs not names | 12 |
| 02 | Basic Commands & FHS | `hero-lite` | `DirectoryTree3D`, `ShellExpansion`, `FdPlumbing`, `PathLookup`, `PermBits`, `SignalDelivery` | `rm -r` + glob, `ln -s` order, `tar tvf` before extract | 30 |
| 03 | Devices | `hero` | `DriverStack3D`, `UeventFlow`, `UdevRuleSimulator`, `MajorMinorMap`, `SysfsPathDecode` | `dd` caution, unstable `/dev/sd*` → UUID/by-id, §3.6 `deep` | 18 |
| 04 ★ | Disks & Filesystems *(Gold Standard)* | `hero` ×2 | `MountTheater`, `DiskAnatomy3D`, `LvmPool3D`, `InodeWalk`, `LinkCount`, `FsckPasses`, `FstabAnatomy`, `WriteBuffer`, `PartitionTableEdit` | `fdisk` vs `parted`, `mkfs` once, never `fsck` mounted, OOM swap, `lvremove` syntax, `/dev/loop*` + `/etc/fstab` backup | 40 |
| 05 | How the Linux Kernel Boots | `reuse` | `BootTower3D`, `GrubCliSimulator`, `KernelInitSteps`, `MbrVsUefi`, `CmdlineDecoder` | Don't edit `grub.cfg` directly; GRUB root ≠ Linux `root=` | 18 |
| 06 | How User Space Starts | `hero` | `UnitGraph3D`, `SocketActivationTimeline`, `ServiceTypeCompare`, `ShutdownEightSteps`, `InitramfsPivot` | Edit `/etc/systemd/system`, not `/lib`; `enable` ≠ `start` | 30 |
| 07 | System Configuration | `reuse` + small | `PamGates3D`, `JournalFilterPipeline`, `LogRotationRename`, `CronFieldMatcher`, `UidSwitching` | Use `vipw`, setuid security caution, blank password caution | 28 |
| 08 | Processes & Resources | `hero` | `VirtualMemory3D`, `StraceLineAnatomy`, `PageFaultDecision`, `LoadAverageRunQueue`, `CgroupV1VsV2` | High load ≠ trouble, thrashing, cgroups v2 leaf rule | 24 |
| 09 | Understanding Your Network | `hero` | `NetworkStack3D`, `PacketEncapsulation`, `RoutingTableLookup`, `ArpDiscovery`, `DnsResolution`, `NetnsTopology` | `ip netns` isolation, Rocky `firewalld`/`nftables` | 28 |
| 10 | Network Apps & Services | `hero` | `SocketGateway3D`, `HttpBytestream`, `AcceptForkFlow`, `SshKeyHandshake`, `KnownHostsMismatch`, `TcpdumpDecode` | Never scan/sniff unauthorized networks; protect private keys | 22 |
| 11 | Shell Scripts | `reuse` + small | `ExpansionMachine3D`, `ScriptStepper`, `QuotingPlayground`, `TestCommandFlow`, `TrapCleanup`, `PipelineXargs` | Quote `"$1"`, keep scripts short (use Python/awk when complex) | 26 |
| 12 | Network File Transfer | `reuse` | `FsOverWire3D`, `RsyncTrailingSlash`, `RsyncQuickCheck`, `FuseRequestFlow`, `LatencyVsThroughput` | `rsync --delete` + trailing slash trap (always `-n` dry-run first) | 16 |
| 13 | User Environments | `reuse` | `StartupMaze3D`, `StartupDecisionTree`, `Ps1Builder`, `UmaskCalculator`, `PathBuilder` | Never put `.` in `PATH`, no stdout or `LD_LIBRARY_PATH` in dotfiles | 12 |
| 14 | Desktop & Printing | `hero` | `CompositorLayers3D`, `XVsWaylandArch`, `InputEventPath`, `DbusHub`, `PrintPipeline` | Headless VM uses `Xvfb` / simulated-only (R8) | 16 |
| 15 | Development Tools | `hero` | `BuildFactory3D`, `MakeDependencyGraph`, `LdSoSearchOrder`, `StaticVsSharedMemory`, `LinkerErrorDecode` | Makefile TAB requirement, `LD_LIBRARY_PATH` pitfall, `make -n install` | 22 |
| 16 | Compiling from C Source | `reuse` | `ConfigureTransform3D`, `ConfigureProbes`, `PatchApply`, `PkgConfigLookup`, `MakeErrorTriage`, `ConfigLogSearch` | `tar tvf` check for absolute-path trojans, `--prefix=$HOME/...` | 16 |
| 17 | Virtualization | `hero` ×2 | `VmVsContainer3D`, `OverlayLayers3D`, `TrapAndEmulate`, `DockerBuildSteps`, `BridgeNetwork`, `PidNamespace` | Containers share host kernel; Rocky `podman`/Docker | 24 |

---

## 8. Definition of Done (Per Chapter)

- [ ] `checklist.json` extracted from `dokumen 1.pdf` (`reconciledWithBook: true`) and 100% covered by `concepts.json`.
- [ ] Non-compacted Burmese `content.mdx` preserving Brian Ward's core values, `<Warning>` blocks, and inline visuals (no `.scene-anchor` stubs, no separate Visuals tab).
- [ ] `chapter.meta.json` valid, 2D scenes ≥ 3 (Ch 1–17) using `DiagramStage` / architectural block SVGs where applicable, 3D scene + 2D fallback registered in `SCENE_REGISTRY`.
- [ ] Rocky Linux `labs.json` (`tier`, `requires`, `risk`, `predictPromptMy`, `expect`, `traceId`, `cleanup`, `capturedOn`) + `/dev/loop*` safety & backup/restore verified.
- [ ] `quiz.json` with `distractorWhyMy`, `core`/`deep`, ≥ 2 `output-interpret`.
- [ ] `npm run typecheck && npm run test:content && npm test && npm run build` all pass, committed with Conventional Commit message.

---

## 9. CI/CD & Cloudflare Pages Deployment

- **Production Host:** Cloudflare Pages (`https://linuxtro.pages.dev/`, `base: "/"`, build output `dist/`, Node `22`, security headers in `public/_headers` with `no-cache` on `/` & `/index.html`, immutable cache on `/assets/*`, and CSP allowing `blob:` workers + Troika 3D font origins `cdn.jsdelivr.net` / `fonts.gstatic.com`, plus `ErrorBoundary` auto-recovery for stale dynamic imports).
- **Cloudflare Git Integration:** Handles automatic production deployments from `main` (Root directory: `/`, Build command: `npm run build`, Output directory: `dist`, Environment variable: `NODE_VERSION=22`) and branch preview deployments.
- **GitHub Actions (`.github/workflows/deploy.yml`):** **CI only** on push/PR to `main` (Node 22): `npm ci` → `npm run typecheck` → `npm run test:content` → `npm test` → `npm run build`. No competing GitHub Pages deployment.
- **Wrangler CLI:** Used for local Pages testing (`npx wrangler pages dev dist`), preview branch deployments (`npx wrangler pages deploy dist --project-name=linuxtro --branch=preview-<name>`), or manual production deployment (`--branch=main`) **only when** Cloudflare automatic Git production deployment is disabled (to avoid duplicate production deploys).
