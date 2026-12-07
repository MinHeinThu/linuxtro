# Linuxtro — *How Linux Works* Interactive Study Site

*How Linux Works* (3rd Edition — Brian Ward, No Starch Press 2021) စာအုပ်ကို Chapter 0 (Preface) မှ Chapter 17 (Virtualization) အထိ အစအဆုံး မကျန်ဘဲ လက်တွေ့ကျကျ သင်ယူနိုင်ရန် တည်ဆောက်ထားသော **Static Interactive Study Website** ဖြစ်ပါသည်။

- **Owner:** Kio (`MinHeinThu/linuxtro`)
- **Host:** GitHub Pages (`https://minheinthu.github.io/linuxtro/` — static only, no backend)
- **Lab Target Distro:** **Rocky Linux** (RHEL family — `dnf`, `systemd`, loop devices, SELinux/firewalld awareness)
- **Authoritative Content Source:** Local `dokumen 1.pdf` (*How Linux Works*, 3rd Edition) — **gitignored, never committed**

---

## Core Philosophy & Golden Rules

1. **Book Fidelity (`checklist.json` + `dokumen 1.pdf`):**
   - အခန်းတိုင်း၏ `checklist.json` ထဲရှိ section/concept တိုင်းကို ဖုံးလွှမ်းရမည် (`scripts/check-coverage.ts` fail ဖြစ်လျှင် build မတက်စေရ)။
   - မသေချာသည့် အချက်အလက်တိုင်းကို `dokumen 1.pdf` မှ တိုက်ရိုက်စစ်ဆေးမည်။
2. **Preserve Author Core Values (Don't Over-Compact Burmese):**
   - ရှင်းလင်းချက်များကို **မြန်မာဘာသာ (Noto Sans Myanmar Unicode)** ဖြင့် ရေးသားပြီး Technical Term များ (`kernel`, `process`, `inode`, `mount`, `syscall`, `daemon`, `UUID`, `cgroup` စသည်) ကို English အတိုင်း ထားမည်။
   - မြန်မာလို ရေးသားရာတွင် မလိုအပ်ဘဲ အတိုချုံး (compact) မပစ်ဘဲ Brian Ward ၏ မူရင်း mental model၊ အကြောင်းရင်း ("why")၊ nuance နှင့် architecture philosophy များ မပျောက်ပျက်အောင် ပြည့်ပြည့်စုံစုံ ရေးသားမည်။
3. **Copyright & Clean Repo:**
   - စာအုပ်စာသားနှင့် Figure များကို တိုက်ရိုက်မကူးဘဲ ကိုယ်ပိုင်စကားဖြင့် ပြန်ရေး၍ diagram များကို ကိုယ်ပိုင်ဒီဇိုင်းဖြင့် ဆွဲမည်။
   - စာအုပ် PDF (`dokumen 1.pdf`, `source/`, `*.pdf`) ကို `.gitignore` ဖြင့် ကာကွယ်ထားပြီး GitHub သို့ မည်သည့်အခါမျှ commit မလုပ်ရ။
4. **`[Beyond book]` Separation:**
   - စာအုပ်တွင် မပါဝင်ဘဲ ဖြည့်စွက်သည့် အကြောင်းအရာများ (ဥပမာ Rocky Linux package hints, modern alternatives, safe loop-device steps) ကို `beyondBook: true` + UI badge ဖြင့် ရှင်းရှင်းလင်းလင်း ခွဲပြမည်။
5. **Lab Safety & Real VM Outputs (Rocky Linux):**
   - Disk/Partition/LVM lab များကို **loop device (`/dev/loop*`)** ပေါ်တွင်သာ run ရမည် (`/dev/sd*` သို့မဟုတ် `/dev/nvme*` ကို ထိခွင့်မပြု)။
   - `/etc/fstab` ကဲ့သို့ system file ပြင်သည့် lab တိုင်းတွင် backup + restore/cleanup ပါရမည်။
   - Expected output များကို Rocky Linux VM တွင် တကယ် run ၍ `capturedOn` မှတ်တမ်းတင်မည် (Tier C သို့မဟုတ် environment မထောက်ပံ့လျှင် `simulated-only` အဖြစ် ပြသမည်)။
6. **6 Pillars per Chapter:**
   1. **Explanation** (Burmese + English technical terms + `<Warning>`)
   2. **3D Visualization** (`react-three-fiber`, mobile auto-downgrade + 2D fallback)
   3. **2D Step-by-Step Animation** (SVG + Framer Motion)
   4. **Rocky Linux Lab** (8-step interactive flow: Brief → Predict → Run → Paste → Validate → Animate → Break it → Reflect)
   5. **Lab Animation** (`TraceReplay` + `StepPlayer` + Level 2 `StraceImporter`)
   6. **Quiz** (`core`/`deep`, `distractorWhyMy` feedback, Spaced Repetition)

---

## Tech Stack & Design System

- **Frontend:** Vite + React 19 + TypeScript (strict) + MDX (`HashRouter` for GitHub Pages)
- **2D / 3D:** Designed-to-Scale `DiagramStage` (architectural block SVGs), `three` + `@react-three/fiber` + `@react-three/drei` (lazy-loaded + 2D fallback + mobile auto-downgrade)
- **State & Validation:** Zustand (`localStorage` + Zod-validated JSON export/import), Zod schemas, `tsx`
- **Tests & CI:** Vitest + `@testing-library/react` + GitHub Actions → GitHub Pages
- **UI/UX Source of Truth ([preview.html](./preview.html)):** Flat Systems Monograph light/dark palette (`#faf8f4` / `#111214`), zero box-shadow on page UI, zero thick left border on callouts, collapsible left chapter sidebar with full-width mode when hidden, unboxed reading prose, and minimal visual controls (`Replay`, `Play/Pause`, `Back`/`Next`, horizontal step rail).

---

## Project Structure

```text
linuxtro/
├── .gitignore                        # Excludes dokumen 1.pdf, source/, *.pdf, node_modules/, dist/
├── AGENTS.md                         # Authoritative architecture, rules & chapter specs
├── README.md                         # Project overview, structure, rules & workflow
├── tasks-list.md                     # Task-by-task roadmap with Conventional Commit messages
├── preview.html                      # Authoritative UI/UX design source of truth (Light/Dark + collapsible sidebar)
├── package.json                      # Scripts & dependencies (Phase 0)
├── tsconfig.json                     # TypeScript strict configuration
├── vite.config.ts                    # Vite + MDX + React (`base: "/linuxtro/"`)
├── .github/
│   └── workflows/
│       └── deploy.yml                # CI: test:content → build → deploy GitHub Pages
├── scripts/
│   ├── check-coverage.ts             # Verifies every checklist.json section has ≥1 concept
│   ├── validate-content.ts           # Zod parse + cross-ref + safety checks (/dev/loop*, warnings)
│   └── lab-preflight/
│       └── check.sh                  # Rocky Linux VM capability check (losetup, strace, systemd, netns, podman/docker)
└── src/
    ├── styles/
    │   └── tokens.css                # Light & Dark mode design tokens (Systems Monograph palette)
    ├── schema/                       # Strict Zod contracts (§5)
    │   ├── concept.ts
    │   ├── trace.ts
    │   ├── lab.ts
    │   ├── quiz.ts
    │   ├── chapter.ts
    │   └── scene.ts
    ├── components/                   # Shared UI primitives (Warning, BeyondBook, SectionRef, TermTooltip, ThemeToggle)
    ├── engine/
    │   ├── StepPlayer/               # Play/Pause/Step/Speed + keyboard shortcuts + reduced-motion
    │   ├── registry/                 # SceneMeta registry & phase compatibility checker
    │   ├── scenes2d/                 # Shared 2D animated diagrams (SVG + Framer Motion)
    │   ├── scenes3d/                 # KernelStackScene, LayerHighlight, 2D fallback wrapper
    │   ├── lab/                      # LabRunner, OutputValidator, TraceReplay, StraceImporter
    │   ├── quiz/                     # QuizEngine, SpacedRepetition
    │   └── store/                    # ProgressStore (Zustand + localStorage + JSON export/import)
    └── chapters/
        ├── ch00-preface/
        ├── ch01-big-picture/
        ├── ...
        ├── ch04-disks-and-filesystems/  # Gold Standard template chapter
        │   ├── chapter.meta.json
        │   ├── checklist.json
        │   ├── content.mdx
        │   ├── concepts.json
        │   ├── traces.json
        │   ├── labs.json
        │   ├── quiz.json
        │   └── scenes.tsx
        └── ch17-virtualization/
```

---

## Planned Scripts (Phase 0–1)

```bash
npm run dev            # Start local Vite dev server
npm run test:content   # Run check-coverage + validate-content (Zod & safety checks)
npm run build          # Typecheck + content validation + Vite production build
npm run test:e2e       # Playwright smoke & accessibility tests
```

---

## Git Commit Convention

Every task in [tasks-list.md](./tasks-list.md) maps to a **Conventional Commit** message so repository history stays structured and auditable:

- `chore(repo): ...` — Gitignore, tooling, dependencies, CI setup
- `docs(project): ...` — README, task lists, documentation
- `feat(ui): ...` — UI/UX design tokens, layout shell, theme toggle, components
- `feat(schema): ...` — Zod schemas and content validation scripts
- `feat(engine): ...` — StepPlayer, LabRunner, TraceReplay, QuizEngine, 3D/2D scenes
- `feat(ch04): ...` — Chapter-specific content, checklist, labs, traces, scenes, and quizzes
- `test(e2e): ...` — Unit, content, and Playwright tests
- `fix(...): ...` — Bug fixes or schema/content corrections
