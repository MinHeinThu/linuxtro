# AGENTS.md — How Linux Works Interactive Study Site

ဒီ file က agent (Claude Code စသည်) တွေအတွက် အမိန့်စာအုပ် ဖြစ်ပါတယ်။ Project တစ်ခုလုံးရဲ့ စည်းကမ်း၊ data contract၊ အခန်းတစ်ခုချင်းစီရဲ့ spec ကို ဒီမှာ သတ်မှတ်ထားတယ်။ ဒီ file နဲ့ တခြား instruction ကွဲလွဲရင် ဒီ file ကို လိုက်နာပါ။

- **Reference book:** *How Linux Works*, 3rd Edition — Brian Ward (No Starch Press, 2021)။ အခန်း ၁၇ ခန်း၊ Preface ပါ။
- **Content source of truth (local):** `dokumen 1.pdf` (*How Linux Works*, 3rd Edition) — repo ထဲမှာ local reference အဖြစ် ရှိနိုင်ပေမဲ့ **gitignored, never commit** (R2). TOC/section depth/concept/warning/figure-intent/author nuance မသေချာတိုင်း `dokumen 1.pdf` ကို စစ်ပြီးမှ ရေး။ checklist ကို ထုတ်ရာ/ညှိရာမှာလည်း ဒီ PDF ကို အခြေခံမည်။
- **UI/UX source of truth:** `preview.html` — Systems Monograph light/dark palette (`#faf8f4` / `#111214`), flat collapsible left chapter sidebar (zero box-shadow), full-width reading mode when sidebar is hidden, unboxed reading prose, and Designed-to-Scale style split visual stages (`https://designed-to-scale.vercel.app/#/latency-throughput/1`) with minimal controls (`Play/Pause`, `Replay`, `Back/Next`, horizontal step rail). React UI/layout/interaction/component styling ကို `preview.html` နဲ့ ကိုက်ညီအောင် တည်ဆောက်မည်။
- **Owner:** Kio (ကိုယ်ပိုင် သင်ယူရန်၊ user တစ်ယောက်တည်း)
- **Host:** GitHub Pages (static site သာ၊ backend မရှိ)
- **Lab ကို run မယ့်နေရာ:** Owner ရဲ့ ကိုယ်ပိုင် Linux VM (website ထဲမှာ Linux မ run ပါ)

---

## 0. Provenance — ဒီ file ထဲက ဘာကို ယုံရမလဲ

ဒီ file ကို စာအုပ်ကို တိုက်ရိုက်မကြည့်ဘဲ draft လုပ်ထားတာဖြစ်လို့ အောက်ပါအချက်တွေက **မစစ်ဆေးရသေးပါ**။

| အချက် | အခြေအနေ |
|---|---|
| Chapter ခေါင်းစဉ် ၁၇ ခု နဲ့ အစီအစဉ် | 3rd edition TOC နဲ့ ကိုက်သင့် — Owner က အတည်ပြုရန် |
| Source map ရဲ့ section range (ဥပမာ `2.1–2.21`, `9.1–9.28`) | **Unverified** — မှတ်ဉာဏ်ကနေ ခန့်မှန်းထား |
| Figure နံပါတ် (Fig 6-2, Fig 7-4, Fig 17-1 ...) | **Unverified** |
| "skip လို့ရ / deep" လို့ မှတ်ထားတဲ့ section | **Unverified** |
| စာမျက်နှာနံပါတ် | ဒီ file မှာ ဆိုင်ရာ ထည့်မထားတော့ (edition/printing အလိုက် ကွာနိုင်) |

စည်းကမ်း:
1. **`checklist.json` (Owner ရဲ့ စာအုပ် TOC ကနေ ထုတ်) သာ authoritative** ဖြစ်တယ်။ ဒီ file ထဲက section range၊ figure number တစ်ခုနဲ့ checklist ကွဲရင် checklist ကို လိုက်နာ။
2. Agent က အခန်းစတိုင်း `TODO(owner): reconcile source map with TOC` ကို ဖြေရှင်းပြီးမှ content စရေး။
3. Page number တွေကို site UI ထဲ မပြရ (Owner က `sectionRef` နဲ့ စာအုပ်ထဲ ရှာနိုင်လို့ လုံလောက်)။
4. မသေချာတဲ့ စာအုပ်အချက်ကို ခန့်မှန်းမရေးရ — `dokumen 1.pdf` ကို စစ်ပြီးမှ ရေး၊ မရသေးရင် `TODO(owner): confirm with book §x.y` မှတ်ထား။

---

## 1. Project Goal

စာအုပ်ကို အစကနေ အဆုံး မကျန်ဘဲ သင်ယူနိုင်တဲ့ website ဖြစ်စေရမယ်။ အခန်းတိုင်းမှာ အောက်ပါ (၆) ခု ပါရမယ်။

1. **Explanation** — Burmese နဲ့ ရှင်းပြ၊ Technical Term တွေက English အတိုင်း
2. **3D visualization** — အထပ်ထပ် (layer) ဖွဲ့စည်းပုံနဲ့ data စီးဆင်းပုံ
3. **2D animation** — Step-by-step လုပ်ငန်းစဉ်
4. **Lab** — Owner ရဲ့ VM မှာ ကိုယ်တိုင် run
5. **Lab animation** — Command တစ်ခု run ပြီးတိုင်း "နောက်ကွယ်မှာ ဘာဖြစ်သွားလဲ" ကို animation နဲ့ ပြ
6. **Quiz** — အဖြေမှားရင် ဘာကြောင့် မှားလဲ ရှင်းပြ

ဥပမာ အဓိက scene: **Mount Theater** (Chapter 4, §4.2.3) — device မှ filesystem ကို directory tree ပေါ် ချိတ်ဆက်သွားတဲ့ အဆင့်တိုင်းကို မြင်ရမယ်။

---

## 2. Hard Rules (ချိုးဖောက်လို့ မရ)

| # | စည်းကမ်း | အဓိပ္ပာယ် |
|---|---|---|
| R1 | **Book fidelity** | အခန်းတိုင်းရဲ့ `checklist.json` ထဲက section/concept တိုင်းကို ဖုံးလွှမ်းရမယ်။ ကျန်တာ တစ်ခုမှ မရှိစေရ။ Build က coverage မပြည့်ရင် fail ဖြစ်ရမယ် (§5, §11)။ Checklist/section depth/warning/figure intent မသေချာရင် `dokumen 1.pdf` ကို စစ်ပြီးမှ ရေး (local source of truth, commit မလုပ်ရ) |
| R2 | **Copyright** | စာအုပ်ရဲ့ ဝါကျ/စာပိုဒ်ကို မကူးရ။ ကိုယ်စကား (Burmese) နဲ့ ပြန်ရေး။ ပုံ (Figure) ကို မကူးရသလို **ခြေရာခံ/ပြန်ဆွဲလည်း မလုပ်ရ** — concept ကို ကိုယ်ပိုင် ဒီဇိုင်းနဲ့ အသစ်ဆွဲ။ Command တိုတိုက ကူးလို့ရ (လုပ်ဆောင်ချက်ဖြစ်လို့)။ Sample output တွေကို စာအုပ်ထဲက မကူးဘဲ Owner ရဲ့ VM မှာ run ပြီး ရလာတာကိုသာ သုံး။ Repo public ဖြစ်လို့ စာအုပ် PDF/text (`dokumen 1.pdf`, `source/`) ကို `.gitignore` လုပ်ထားရမယ်၊ commit မလုပ်ရ |
| R3 | **[Beyond book] tag** | စာအုပ်မှာ မပါဘဲ ကိုယ်ထပ်ထည့်တဲ့ အချက်တိုင်းကို UI မှာ **Beyond book** badge နဲ့ ခွဲပြရမယ်။ စာအုပ်ပါ အချက်နဲ့ မရောရ။ Data field: `beyondBook: true` |
| R4 | **Language** | ရှင်းလင်းချက်က Burmese။ Technical Term (kernel, process, inode, mount, syscall, daemon, UUID ...) ကို English အတိုင်း ထား၊ ဘာသာမပြန်ရ။ Font က Noto Sans Myanmar (Unicode)၊ Zawgyi မသုံးရ |
| R5 | **Safety** | Command တိုင်းမှာ risk label ပါရမယ်။ Disk/partition/LVM ကို ထိတဲ့ lab တွေက **loop device (file-backed)** ပေါ်မှာသာ။ အစစ်အမှန် disk ကို မထိစေရ။ System file (`/etc/fstab` စသည်) ကို ပြင်တဲ့ lab တိုင်းမှာ backup + restore ပါရမယ်။ စာအုပ်ရဲ့ WARNING တွေ (ဥပမာ `rm -r`, `ln -s` argument order, fsck ကို mounted fs မှာ မသုံးရ, lvremove syntax) ကို `<Warning>` component အဖြစ် မဖြုတ်ဘဲ ထား |
| R6 | **Static only** | Backend၊ database၊ server code မရှိ။ Progress က localStorage + JSON export/import |
| R7 | **Quality over quantity** | အခန်းတစ်ခုကို Definition of Done (§11) မပြည့်မချင်း "ပြီး" လို့ မမှတ်ရ။ Stub/placeholder နဲ့ merge မလုပ်ရ။ Explanation က စာအုပ် section flow/author mental model/warning/why ကို မပျောက်အောင် ဖုံးရမယ် (Burmese ကို မလိုအပ်ဘဲ over-compact မလုပ်ရ)၊ section အဓိက concept တွေကို 2D/3D graphic/diagram/animation နဲ့လည်း နားလည်အောင် ပံ့ပိုးရမယ် |
| R11 | **Inline visuals in explanation** | Explanation ထဲတွင် scene-anchor/link သာ မလုံလောက်။ အခန်းတစ်ခုချင်းစီ၏ explanation (`content.mdx`) ထဲမှာ key section/concept တိုင်းအတွက် inline picture/diagram (SVG figure) သို့မဟုတ် inline 2D/3D step-animation component ကို ထည့်ရမည်။ Diagram/animation သည် static decoration မဟုတ်ဘဲ mechanism/state change ကို ရှင်းပြရမည် |
| R12 | **Narrative learning flow** | Visuals များကို သီးခြား Visuals tab အဖြစ် ခွဲမထားရ။ သက်ဆိုင်ရာ explanation section အောက်တွင် တိုက်ရိုက် embed လုပ်ပြီး စာဖတ်ရင်း step-by-step နားလည်နိုင်သော narrative flow (reference: Designed-to-Scale style storytelling) ဖြစ်ရမည်။ Labs/Quiz ကို သီးခြား tab/section အဖြစ် ထားနိုင်သည် |
| R13 | **Chapter-by-chapter order** | Roadmap/task order အတိုင်း တစ်ခန်းချင်းလုပ်မည်။ အခန်းမကျော်ရ။ တစ်ခန်းပြီးလျှင် validation pass စစ်ပြီး Owner review အတွက် ရပ်မည် (Owner က ဆက်လုပ်ခိုင်းမှ နောက်အခန်းသို့ ဆက်မည်) |
| R8 | **No fabricated output** | Expected output တွေကို တကယ့် VM run ကနေ ရယူ။ Distro နဲ့ kernel version ကို data ထဲမှာ မှတ် (`capturedOn`)။ VM မှာ ထုတ်မရတဲ့ output က "simulated" လို့ ထင်ရှားစွာ မှတ် |
| R9 | **Accessibility** | `prefers-reduced-motion` ကို လေးစား။ 3D scene တိုင်းမှာ 2D fallback နဲ့ text description ပါ။ Keyboard နဲ့ ထိန်းချုပ်လို့ရ |
| R10 | **Performance** | 3D ကို chapter အလိုက် `React.lazy` နဲ့ လိုမှ load။ Mobile မှာ 3D ကို auto-downgrade (2D fallback) |

---

## 3. Tech Stack

| အပိုင်း | ရွေးချယ်မှု | အကြောင်း |
|---|---|---|
| Build | Vite + React + TypeScript | static build၊ agent နဲ့ ရေးရင် type က အမှားစောစောဖမ်း |
| Content | MDX + JSON data files | စာသားထဲ component ထည့်လို့ရ |
| 2D | SVG + Framer Motion | step animation |
| 3D | react-three-fiber + drei | React နဲ့ ပေါင်းလွယ် |
| State | Zustand | player/progress |
| Validation | Zod | content မှားရင် build ကျ |
| Router | HashRouter | Pages မှာ refresh 404 မဖြစ်စေ |
| Test | Vitest (content/schema) + Playwright (smoke) | |
| Deploy | GitHub Actions → Pages | |

---

## 4. Repo Layout

```
how-linux-works-study/
├── AGENTS.md
├── source/                      # GITIGNORED — စာအုပ် PDF/notes ထားရန် (commit မလုပ်ရ)
├── scripts/
│   ├── check-coverage.ts        # checklist vs concept coverage
│   ├── validate-content.ts      # Zod validation + cross-reference checks (§5.5)
│   └── lab-preflight/           # VM ကို စစ်တဲ့ shell scripts
├── src/
│   ├── schema/                  # Zod schemas (§5)
│   ├── engine/
│   │   ├── StepPlayer/          # play/pause/step/speed
│   │   ├── scenes3d/            # KernelStackScene, LayerStack, DependencyGraph3D, ...
│   │   ├── scenes2d/            # TimelineScene, TreeScene, FlowScene, ...
│   │   ├── registry/            # scene registry (SceneMeta)
│   │   ├── lab/                 # LabRunner, OutputValidator, TraceReplay, StraceImporter
│   │   └── quiz/                # QuizEngine, SpacedRepetition
│   ├── components/              # Warning, BeyondBook, SectionRef, TermTooltip ...
│   └── chapters/
│       ├── ch01-big-picture/
│       │   ├── chapter.meta.json # ChapterMeta (§5.4)
│       │   ├── checklist.json   # TOC မှ section/concept စာရင်း (R1)
│       │   ├── content.mdx
│       │   ├── concepts.json
│       │   ├── traces.json      # CommandTrace များ
│       │   ├── labs.json
│       │   ├── quiz.json
│       │   └── scenes.tsx       # chapter-specific 2D/3D scene config
│       └── ... ch17-virtualization/
└── .github/workflows/deploy.yml
```

---

## 5. Content Contracts (Schemas)

Chapter အသစ်ဆိုတာ data ရေးတာပဲ၊ engine ပြန်မရေးရ။ ဒါကို ထိန်းဖို့ schema တွေက တင်းကျပ်ရမယ်။

### 5.1 Concept

```ts
// src/schema/concept.ts
// Concept တိုင်းကို section ID နဲ့ ချိတ်ထားတာက "ဘာမှ မကျန်စေရ" (R1) ကို
// build အချိန်မှာ စက်နဲ့ စစ်နိုင်ဖို့ပါ

import { z } from "zod";

export const Concept = z.object({
  id: z.string(),                       // "ch04.mount.mountpoint"
  sectionRef: z.string(),               // "4.2.3"
  termEn: z.string(),                   // "mount point"
  summaryMy: z.string(),                // ကိုယ်စကားနဲ့ ရှင်းပြချက် (R2)
  mustKeep: z.array(z.string()).min(1), // စာအုပ်ရဲ့ အဓိကအချက်များ (ပြန်ရေးထား)
  warnings: z.array(z.string()).default([]),
  beyondBook: z.boolean().default(false),
});
```

### 5.2 CommandTrace

```ts
// src/schema/trace.ts
// Command တစ်ခုရဲ့ "နောက်ကွယ်" ကို layer အလိုက် ခွဲရေးတဲ့ ပုံစံ
// 3D scene က layer ကို highlight လုပ်၊ 2D player က step ကို ပြ

export const Layer = z.enum([
  "shell", "user", "syscall", "vfs", "kernel", "driver", "hardware", "network",
]);

export const TraceStep = z.object({
  layer: Layer,
  whatMy: z.string(),                    // ဘာဖြစ်လဲ
  whyMy: z.string(),                     // ဘာကြောင့်ဖြစ်လဲ (စာအုပ်ရဲ့ အကြောင်းပြချက်)
  evidence: z.string().optional(),       // syscall / file / data (ဥပမာ mount(2), /proc/self/mountinfo)
  verifyWith: z.string().optional(),     // VM မှာ ကိုယ်တိုင်သက်သေပြမယ့် command (strace စသည်)
  beyondBook: z.boolean().default(false),
});

export const CommandTrace = z.object({
  id: z.string(),
  command: z.string(),
  sectionRef: z.string(),
  steps: z.array(TraceStep).min(1),
});
```

### 5.3 Lab

```ts
// src/schema/lab.ts
// Lab step တစ်ခုချင်းစီက: ခန့်မှန်း → run → paste → စစ် → animation → ပြန်စဉ်းစား

export const Risk = z.enum([
  "safe",               // read-only
  "modifies-files",     // ကိုယ့် home/tmp ထဲ
  "needs-root",
  "loop-device-only",   // destructive ဖြစ်နိုင်၊ loop device ပေါ်မှာသာ
]);

export const LabEnvTier = z.enum([
  "A",  // VM တိုင်းမှာ run နိုင်
  "B",  // root + loop device (+ systemd/netns) လို
  "C",  // full VM (own boot) လို → မရရင် simulated-only
]);

export const Phase = z.enum([
  "shell-parse",   // expansion/quoting ဖြစ်ပုံ
  "syscalls",      // ဖြစ်သွားတဲ့ system call များ
  "kernel-path",   // kernel subsystem ကြား ဖြတ်သွားပုံ
  "state-diff",    // ရှေ့/နောက် state ကွာခြားချက် (files, mounts, processes)
  "evidence",      // ကိုယ်တိုင် စစ်ကြည့်ရန် command
]);

export const LabStep = z.object({
  id: z.string(),
  titleMy: z.string(),
  command: z.string(),
  runAs: z.enum(["user", "root"]),
  risk: Risk,
  tier: LabEnvTier.optional(),              // မပါရင် Lab.tier ကို အမွေခံ
  needsNetwork: z.boolean().default(false), // ဥပမာ L10.1 (example.org)
  installHintMy: z.string().optional(),     // ဥပမာ "sudo apt install strace" (apt/dnf နှစ်မျိုး)
  predictPromptMy: z.string(),              // run မလုပ်ခင် "ဘာဖြစ်မယ်ထင်လဲ"
  expect: z.array(z.object({
    kind: z.enum(["regex", "contains", "exitCode"]),
    value: z.string(),
    hintMy: z.string(),                     // မကိုက်ရင် အကြံပြုချက်
  })),
  traceId: z.string(),                      // traces.json ကို ညွှန်း
  animation: z.object({
    scene: z.string(),                      // scene registry id (§5.5)
    phases: z.array(Phase).min(1),
  }),
  breakItMy: z.string().optional(),         // ရည်ရွယ်ချက်ရှိရှိ အမှားဖြစ်စေပြီး error ဖတ်ခိုင်း
  cleanup: z.array(z.string()).default([]),
  capturedOn: z.string(),                   // "Ubuntu 24.04, kernel 6.x" (R8)
});

export const Lab = z.object({
  id: z.string(),
  titleMy: z.string(),
  sectionRefs: z.array(z.string()),
  tier: LabEnvTier,                         // step များထဲက အမြင့်ဆုံး tier
  requires: z.array(z.string()),            // ["loop","root","systemd","netns","strace"]
  steps: z.array(LabStep).min(1),
  simulatedFallback: z.boolean().default(false),
});
```

Chapter spec table တွေထဲက `A/B` ဆိုတာ enum မဟုတ်: **`Lab.tier` = ထို lab ထဲ step အားလုံးထဲက အမြင့်ဆုံး tier**။ Step တစ်ခုချင်း tier မတူရင် `LabStep.tier` ကို override အဖြစ် ထည့်။ Table ထဲက တစ်ကြောင်းချင်း (L1.1, L4.4 ...) ကို `Lab` တစ်ခုစီ အဖြစ် ယူ၊ command များက ၎င်း၏ `steps`။

### 5.4 Quiz

```ts
// src/schema/quiz.ts
export const Question = z.object({
  id: z.string(),
  type: z.enum([
    "mcq", "command-fill", "output-interpret",
    "ordering", "predict-reveal", "spot-the-bug",
  ]),
  conceptIds: z.array(z.string()).min(1),   // concept ကို ချိတ် → မကျွမ်းတဲ့ concept ပြနိုင်
  sectionRef: z.string(),
  promptMy: z.string(),
  options: z.array(z.string()).optional(),
  answer: z.union([z.string(), z.array(z.string())]),
  explainMy: z.string(),                    // အဖြေမှန်ရဲ့ အကြောင်းရင်း
  // z.record ကို argument ၂ ခုနဲ့ ရေးတာက Zod 3 / 4 နှစ်မျိုးလုံးမှာ အလုပ်လုပ်
  distractorWhyMy: z.record(z.string(), z.string()).optional(), // မှားတဲ့ option တစ်ခုချင်းစီ ဘာကြောင့်မှား
  difficulty: z.enum(["core", "deep"]),     // book ရဲ့ "advanced/skip-able" အပိုင်းက deep
});
```

### 5.5 Chapter meta + Scene registry + Validation

```ts
// src/schema/chapter.ts
// Chapter တစ်ခုချင်းရဲ့ 3D/2D မူဝါဒ (§9) ကို data အဖြစ် မှတ်ပြီး build မှာ စစ်ဖို့

export const ChapterMeta = z.object({
  chapter: z.number().int().min(0).max(17),
  titleEn: z.string(),
  bookEdition: z.literal("3rd"),
  threeD: z.object({
    tier: z.enum(["hero", "hero-lite", "reuse", "none"]),
    rationale: z.string(),                 // ဘာကြောင့် ဒီ tier ရွေးလဲ (§9)
    sceneIds: z.array(z.string()),
  }),
  scenes2d: z.array(z.string()),
}).refine(
  (m) => m.chapter === 0 || m.scenes2d.length >= 3,
  { message: "Chapter 1–17 တိုင်းမှာ 2D scene ≥ 3 (DoD §11)" }
).refine(
  (m) => m.threeD.tier === "none" ? m.chapter === 0 : m.threeD.sceneIds.length >= 1,
  { message: "3D tier မှ none ကို Chapter 0 မှာသာ ခွင့်ပြု" }
);
```

```ts
// src/schema/scene.ts
// TraceReplay က lab ရဲ့ animation.scene + phases ကို ဘယ် scene မှာ ဖွင့်လို့ရလဲ
// စစ်နိုင်ဖို့ scene တိုင်းက ကိုယ့်ကိုယ်ကို register လုပ်ရမယ်

export const SceneMeta = z.object({
  id: z.string(),                          // "MountTheater"
  kind: z.enum(["2d", "3d"]),
  chapter: z.number().int().min(0).max(17),
  layers: z.array(Layer).default([]),      // 3D scene က highlight လုပ်နိုင်တဲ့ layer
  supportsPhases: z.array(Phase).min(1),
  descriptionMy: z.string(),               // R9 — text description
  fallbackSceneId: z.string().optional(),  // 3D မှာ မဖြစ်မနေ (R9)
  reuseOf: z.string().optional(),          // Reuse tier ဆိုရင် မူလ scene id
}).refine(
  (s) => s.kind !== "3d" || !!s.fallbackSceneId,
  { message: "3D scene တိုင်းမှာ 2D fallback လို (R9)" }
);
```

```json
// src/chapters/ch04-disks-and-filesystems/checklist.json (ပုံစံ)
// Owner ရဲ့ စာအုပ် TOC ကနေ ထုတ်၊ section တိုင်းကို concept တစ်ခုအနည်းဆုံး ချိတ်ရမယ်
{
  "chapter": 4,
  "sections": [
    { "id": "4.1.1", "title": "Viewing a Partition Table" },
    { "id": "4.2.3", "title": "Mounting a Filesystem" }
  ]
}
```

**`scripts/check-coverage.ts`:** `checklist.json` ထဲက section ID တိုင်းကို `concepts.json` ထဲမှာ `sectionRef` အဖြစ် အနည်းဆုံး တစ်ခု ရှိမရှိ စစ်၊ မရှိရင် `exit 1`။ CI မှာ run။

**`scripts/validate-content.ts`:** Zod parse အပြင် cross-reference check တွေ ပါရမယ်။ မကိုက်ရင် `exit 1`:

1. Lab step တိုင်းရဲ့ `traceId` က `traces.json` ထဲ ရှိရမယ်။
2. `animation.scene` က scene registry ထဲရှိပြီး `supportsPhases` ထဲမှာ `animation.phases` အားလုံး ပါရမယ်။
3. Quiz ရဲ့ `conceptIds` တိုင်းက `concepts.json` ထဲ ရှိရမယ်။
4. `Lab.requires` တန်ဖိုးတိုင်း allowed list ထဲ ရှိရမယ်။
5. `risk: "loop-device-only"` ပါတဲ့ command က `/dev/loop*` ကိုသာ ထိရမယ် (`/dev/sd*`, `/dev/nvme*` ပါရင် fail — R5)။
6. Checklist မှာ WARNING လို့ မှတ်ထားတဲ့ section နဲ့ ချိတ်တဲ့ concept မှာ `warnings` မပါရင် fail (R5)။
7. `beyondBook: true` ပါတဲ့ concept/step ကို badge မပါဘဲ render လို့မရ (R3) — component test နဲ့ စစ်။

---

## 6. Shared Engine Components

| Component | လုပ်ဆောင်ချက် |
|---|---|
| **StepPlayer** | Minimal controls: `Play/Pause`, `Replay`, `Back`/`Next`, clickable horizontal step rail + keyboard (`← → / Space / R`) — no speed slider or cluttered toolbar |
| **KernelStackScene (3D)** | Hardware → Kernel → User space အထပ်ထပ် (အခန်း အများစုက config ပြောင်းသုံး) |
| **LayerHighlight** | `TraceStep.layer` နဲ့ ကိုက်တဲ့ layer ကို အလင်းပေး၊ packet (data အလုံးလေး) ကို layer ကြား ရွေ့ |
| **TermTooltip** | English term ပေါ် hover/tap → Burmese အဓိပ္ပာယ် + section ref |
| **Warning / BeyondBook** | စာအုပ်ရဲ့ warning / ကိုယ်ထပ်ထည့်တဲ့ အချက် |
| **LabRunner** | §7 |
| **TraceReplay** | §7 |
| **StraceImporter** | §7.4 (Level 2) |
| **QuizEngine** | §8 |
| **ProgressStore** | localStorage + export/import JSON |

---

## 6.5 Designed-to-Scale Visualization & Minimal UI Rules (Project-wide)

Applies to every chapter/topic and lab visualization. Reference: `https://designed-to-scale.vercel.app/#/latency-throughput/1`.

1. **Unboxed Reading Prose:** Do not wrap explanation paragraphs in heavy bordered boxes. Keep reading prose directly on the clean page canvas with hairline `1px solid var(--line)` section dividers.
2. **Split Visual Stage + Narrative Pane:** Embed key interactive diagrams directly in the chapter narrative flow (R11/R12) using a clean 2-column stage:
   - **Visual Stage (left/center ~60%):** Crisp SVG/2D state-transition diagram on a subtle grid, showing real Linux objects and state changes (e.g., VFS mount table, directory tree, device, packet, page table), with optional pinned KPI/state chips.
   - **Step Narrative (right ~40%):** Current step badge (`STEP 2 / 4`), concise Burmese explanation, a compact **`WHAT CHANGED`** diff list (`+`, `~`, `-`), and a single semantic callout (`Good to Know` or `Watch Out`).
3. **Minimal Controls (No Button Clutter):**
   - Canvas top-right: **only 2 buttons** — `Play/Pause` and `Replay`.
   - Below diagram: **1 single-row horizontal step rail** (clickable step pills).
   - Narrative bottom: `Back` and `Next: <Step Title>` + quiet keyboard hint (`← → step · R replay · Space pause`).
   - Do **not** add speed dropdowns, Slow-mo buttons, or dense pill/button toolbars inside cards.
4. **Technical Accuracy & Accessibility:**
   - Never misrepresent mechanisms (e.g., `mount` is VFS mapping, not copying files). Clearly label simplified or simulated views (R3, R8).
   - Respect `prefers-reduced-motion`, keyboard navigation, and mobile stacking; 3D scenes remain lazy-loaded with mandatory 2D fallback (R9/R10).
   - Keep Burmese explanations rich and faithful to Brian Ward's core values (R4, R7).

## 7. Lab System & Lab Animation (အဓိကအပိုင်း)

### 7.1 Lab step flow (step တိုင်းမှာ)

1. **Brief** — ဒီ step ရဲ့ ရည်ရွယ်ချက်၊ risk badge၊ tier badge
2. **Predict** — "ဘာဖြစ်မယ်ထင်လဲ" ရွေး/ရိုက် (မဖြေခင် run ခလုတ် မပွင့်)
3. **Run** — Owner က ကိုယ့် VM မှာ command run (copy ခလုတ်)
4. **Paste** — output ကို text box ထဲ paste
5. **Validate** — `expect` rules နဲ့ browser ထဲမှာ စစ် (regex) → ✓ / ✗ + hint
6. **Animate** — TraceReplay က "နောက်ကွယ်" ကို phase အလိုက် ဖွင့်
7. **Break it** — (ရှိရင်) ရည်ရွယ်ချက်ရှိရှိ error ဖြစ်စေပြီး error message ဖတ်ခိုင်း
8. **Reflect** — မေးခွန်း ၁ ခု + cleanup command

### 7.2 Lab animation — command run ပြီးတိုင်း ဖြစ်ရမယ့် အရာ

TraceReplay က `animation.phases` အတိုင်း အောက်ပါ phase တွေကို ဆက်တိုက် play မယ်။

| Phase | ပြသမှု | ဥပမာ (`mount /dev/loop0p1 /mnt`) |
|---|---|---|
| `shell-parse` | Quote/glob/variable expansion ကို အဆင့်လိုက် | argument ၃ ခု ခွဲထွက်ပုံ |
| `syscalls` | Syscall စာရင်းကို အချိန်စဉ်အတိုင်း lane ပေါ်ရွေ့ | `mount(2)` |
| `kernel-path` | 3D/2D scene မှာ layer ကြား data ရွေ့ပုံ | VFS ကို filesystem driver ချိတ် |
| `state-diff` | ရှေ့/နောက် ကွာခြားချက် | `/mnt` ထဲ အလွတ်မှ file များ ပေါ်လာ |
| `evidence` | ကိုယ်တိုင် သက်သေပြမယ့် command | `findmnt /mnt` |

စည်းမျဉ်း:
- Animation မကြည့်ခင် Predict ကို မဖြေရင် "skip" ခွင့်ပေးသော်လည်း progress မှာ `predicted: false` မှတ်။
- Step တစ်ခုချင်း `Back`/`Next` (`←`/`→`) ဖြင့် အေးဆေးစွာ ကြည့်ရှုနိုင်ပြီး `Space` (Play/Pause) နှင့် `R` (Replay) ပါ။
- Animation ထဲက တစ်ခုချင်းစီကို `TraceStep.whyMy` နဲ့ ချိတ်၊ စာအုပ်မှာ မပါတာက **Beyond book** badge ပါ။
- Animation က "ရိုးရိုးပုံပြင်" မဟုတ်ဘဲ `verifyWith` command နဲ့ ကိုယ်တိုင်စစ်လို့ရရမယ်။

### 7.3 Lab environment tiers

| Tier | လိုအပ်ချက် | ဥပမာ |
|---|---|---|
| **A** | VM တိုင်း | `ls`, `ps`, `cat /proc/...`, `journalctl` |
| **B** | root + loop device (+ systemd / network namespace) | Ch 4 fdisk/mkfs/mount/LVM, Ch 6 unit၊ Ch 9 netns |
| **C** | Own boot လုပ်နိုင်တဲ့ full VM | GRUB, UEFI, real kernel boot |

**Preflight:** `scripts/lab-preflight/check.sh` က VM မှာ `losetup`, `systemctl`, `ip netns`, `strace`, root ရမရ စစ်ပြီး JSON ထုတ်၊ site က lab တိုင်းရဲ့ `requires` နဲ့ တိုက်ကြည့်တယ်။ မကိုက်ရင် **simulated-only mode** သို့ ပြောင်း (animation + အဆင့်ဖော်ပြချက်သာ၊ command run မခိုင်း)။ Owner ရဲ့ VM က Tier B/C ကို ထောက်ပံ့မထောက်ပံ့ကို ယူဆမနေဘဲ preflight နဲ့ အရင်စစ်ပါ။ Preflight က package ကို install မလုပ်ဘဲ "မရှိ" လို့ပဲ ပြပြီး `installHintMy` ကို ပြ။

### 7.4 Level 2 — Real trace import (StraceImporter)

Backend မလိုဘဲ lab animation ကို အစစ်အမှန် data နဲ့ ဖွင့်နိုင်ဖို့:

```bash
# Owner ရဲ့ VM ထဲမှာ — strace output ကို file ထုတ်
# -f: child process တွေလိုက်ကြည့်၊ -tt: timestamp၊ -o: file
strace -f -tt -o /tmp/trace.txt mount /dev/loop0p1 /mnt
```

Site ထဲမှာ `/tmp/trace.txt` ကို paste/upload လုပ်ရင် StraceImporter က line တိုင်းကို regex နဲ့ parse (`execve`, `openat`, `read`, `write`, `mount`, `clone` ...) ပြီး syscall → layer mapping table နဲ့ lane ပေါ် replay လုပ်မယ်။ Parse မရတဲ့ line တွေကို "unrecognized" အဖြစ်ပြ၊ မဖျောက်ရ။ **Phase 3** (Ch 4 gold standard ပြီးမှ) စလုပ်။

---

## 8. Quiz System

- **Type များ:** `mcq`, `command-fill`, `output-interpret`, `ordering` (drag), `predict-reveal`, `spot-the-bug`
- **Feedback:** အဖြေမှားရင် `distractorWhyMy` နဲ့ မှားတဲ့အကြောင်း ရှင်း၊ `explainMy` နဲ့ အဖြေမှန်ရဲ့ အကြောင်းရင်း၊ `sectionRef` နဲ့ စာအုပ်ထဲ ပြန်ရှာရန်
- **Difficulty:** `core` နဲ့ `deep` — စာအုပ်က "ကျော်လို့ရတယ်" လို့ပြောတဲ့ in-depth အပိုင်း (ဥပမာ §3.6, §4.4.3, §4.6) က `deep` (checklist နဲ့ အတည်ပြုပြီးမှ)
- **Spaced repetition:** မှားခဲ့တဲ့ မေးခွန်းကို ၁ ရက်/၃ ရက်/၇ ရက်ပြီး ပြန်မေး (localStorage)
- **Concept map:** မေးခွန်းတိုင်း `conceptIds` ပါ → အခန်းအဆုံးမှာ "မကျွမ်းသေးတဲ့ concept" စာရင်းပြ
- **Lab-linked quiz:** Lab output ကို ကြည့်ပြီး ဖြေတဲ့ `output-interpret` အနည်းဆုံး ၂ ခု/အခန်း

---

## 9. 3D နဲ့ 2D မူဝါဒ

Owner က အခန်းတိုင်းမှာ 3D လိုချင်တယ်။ ဒါပေမဲ့ concept တိုင်းက 3D နဲ့ မသင့်ဘူး။ ဒါကြောင့် 3D tier မျိုးစုံ သတ်မှတ်ပါတယ်။

| Tier | အဓိပ္ပာယ် | ဘယ်အခါသုံး |
|---|---|---|
| **Hero** | အခန်းအတွက် သီးသန့် 3D scene အသစ် | အထပ်ထပ်/အတွင်းဖွဲ့စည်းပုံက အဓိက concept ဖြစ်တဲ့အခါ |
| **Hero-lite** | သေးငယ်ပေါ့ပါးတဲ့ 3D scene အသစ် | 3D က အကူအညီသာ ဖြစ်တဲ့အခါ (Ch 2) |
| **Reuse** | `KernelStackScene` / `LayerStack` / `BuildFactory3D` ကို config နဲ့ ပြန်သုံး | Step-by-step လုပ်ငန်းစဉ်က အဓိကဖြစ်ပြီး 2D က ပိုရှင်းတဲ့အခါ |
| **none** | 3D မရှိ | Chapter 0 (Preface) တစ်ခုတည်း |

- Hero 3D ကို အခန်းတိုင်းမှာ ပြန်မရေးရ။ အခန်းတိုင်းမှာ `chapter.meta.json` ထဲ `threeD.tier` နဲ့ `threeD.rationale` ရေးထား။
- 2D animation က အဓိက သင်ကြားကိရိယာ၊ 3D က အထပ်ထပ်ဖွဲ့စည်းပုံကို နားလည်စေဖို့။
- Step လုပ်ငန်းစဉ် (boot, mount, system call, packet flow) ကို 3D ထဲ ပြရင် ပြန်လည်လွယ်ကူအောင် 2D player နဲ့ တပြိုင်တည်း sync ဖြစ်စေ။

**အခန်းအလိုက် 3D tier (§10 နဲ့ ကိုက်ညီရမယ်):**

| Tier | အခန်းများ |
|---|---|
| **Hero** (3D scene အသစ်) | 1, 3, 4 (×2), 6, 8, 9, 10, 14, 15, 17 (×2) |
| **Hero-lite** | 2 (DirectoryTree3D) |
| **Reuse + new small** | 7 (PamGates3D), 11 (ExpansionMachine3D) |
| **Reuse** | 5, 12, 13, 16 |
| **none** | 0 |

---

## 10. အခန်းအလိုက် Spec

**Template** — အခန်းတိုင်းမှာ: Source map, Must-cover, 3D, 2D scenes, Labs (+animation after command), Quiz, Preserve။
- Source map ရဲ့ section range တွေက **draft** (§0)၊ `checklist.json` ကို အဆုံးအဖြတ်ယူ။
- "Beyond book" လို့ မှတ်ထားတာတွေက စာအုပ်မှာ မပါ — R3 အရ badge ထည့်။
- Lab command တွေက ရည်ရွယ်ချက်ကို ပြတာ။ `capturedOn` နဲ့ expected output ကို VM run ကနေ ယူ (R8)။
- Chapter တစ်ခုချင်းမှာ 3D tier ကို `chapter.meta.json` ထဲ ရေးထား။

---

### Chapter 0 — Preface

- **Source map:** Who Should Read, Prerequisites, How to Read, Hands-on Approach, Organization, What's New, Terminology
- **Must-cover:** `$` vs `#` prompt စည်းကမ်း၊ regular user နဲ့ superuser အသုံးပြုပုံ၊ VM မှာ စမ်းသပ်ရန် အကြံ၊ စာအုပ် ၃ ပိုင်း ဖွဲ့စည်းပုံ၊ distro family ၂ ခု (Debian/Ubuntu နဲ့ RHEL/Fedora)
- **3D:** none (Chapter 0 တစ်ခုတည်း ကင်းလွတ်ခွင့်)၊ **2D:** Site tour (animation မလို)
- **Lab:** preflight check ကို run၊ Tier A/B/C ဘယ်ဟာရလဲ ပြ
- **Quiz:** ၄ ခု (prompt convention, safety)

---

### Chapter 1 — The Big Picture

- **Source map:** 1.1–1.6
- **Must-cover:**
  - abstraction, component, levels/layers
  - Hardware: main memory, bit, state, image
  - Kernel: 4 duties (process management, memory management, device drivers, system calls)
  - Context switch — 7 အဆင့်၊ time slice၊ multitasking၊ multi-CPU
  - Virtual memory, MMU, page table
  - `fork()` / `exec()` — `ls` run ပုံ
  - Pseudodevices (`/dev/random`)
  - Kernel mode vs user mode၊ kernel space vs user space၊ kernel thread
  - User space service levels (basic/utility/application) — "user space မှာ rule မရှိ"
  - Users, UID, root (superuser), groups
- **3D (Hero):** `KernelStackScene` ကို ပထမဆုံး တည်ဆောက်တဲ့ အခန်း — Hardware / Kernel / User processes ၃ ထပ်၊ mode boundary plane၊ process cube တွေ၊ syscall packet က boundary ဖြတ်သွားပုံ
- **2D scenes:** `ContextSwitchTimeline` (CPU timeline ပေါ် process A/B အလှည့်ကျ၊ ၇ အဆင့်)၊ `ForkExecFlow` (shell → copy → ls)၊ `MMUTranslation` (virtual → page table → physical)၊ `UserSpaceLayers`
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L1.1 | `ps -eo pid,ppid,user,comm \| head -20` | A | process table snapshot → parent/child tree |
| L1.2 | `strace -f -e trace=clone,clone3,execve sh -c ls` | A (strace လို) | fork → exec sequence ကို ForkExecFlow နဲ့ |
| L1.3 | `ps -ef \| grep '\[k'` | A | kernel thread တွေကို kernel space ထပ်မှာ ပြ |
| L1.4 | `id`, `ps -o pid,uid,user -p $$` | A | UID ကိန်းဂဏန်း vs username (kernel က နံပါတ်သာသိ) |
| L1.5 | `cat /proc/1/comm` | A | PID 1 = init (Ch 6 ကို ညွှန်း) |

- **Quiz:** ၁၂ ခု — context switch အစီအစဉ် (ordering), "root က kernel mode မှာ run သလား" (spot-the-bug), fork vs exec
- **Preserve:** root သည် user mode မှာပင် run။ Kernel က username မစီမံ၊ UID သာ။ strace ကို Ch 8 မှာ အသေးစိတ်လာမယ်လို့ cross-link

---

### Chapter 2 — Basic Commands and Directory Hierarchy

- **Source map:** 2.1–2.21
- **Must-cover:**
  - Bourne shell, `/bin/sh` vs bash၊ shell script ဆိုတာ
  - `cat`, stdin / stdout / stderr၊ CTRL-D vs CTRL-C
  - `ls cp mv touch rm echo`၊ `cd mkdir rmdir`၊ globbing (`*`, `?`), quoting ဖြင့် expansion ကာကွယ်
  - `grep` (-i, -v, regex basics), `less`, `pwd` (-P), `diff`, `file`, `find`/`locate`, `head`/`tail`, `sort`
  - `passwd`, `chsh`၊ dot files၊ shell vs environment variable၊ `export`၊ `PATH` (ရှေ့ဆုံးတွေ့တာ run)
  - Special characters table၊ command-line editing keystrokes၊ editors (vi/Emacs)
  - `man` (sections 1–8, `man -k`), `--help`, `info`
  - Redirection: `>`, `>>`, `|`, `2>`, `2>&1`, `<`
  - Error messages anatomy + common errors (ENOENT, File exists, Not a directory, Permission denied, Operation not permitted, Segmentation fault)
  - `ps`, signals (`kill`, TERM/STOP/CONT/KILL/INT), job control (`fg bg jobs`, CTRL-Z), background `&`
  - Permissions: mode string, rwx, setuid, `chmod` (symbolic + octal), directory permissions, `umask`
  - Symbolic link vs hard link warning၊ `ln -s target linkname`
  - `gzip`, `tar` (cvf/xvf/tvf/z/p), `zcat`, xz/bzip2/zip
  - FHS directory hierarchy (`/bin /dev /etc /home /lib /proc /run /sys /sbin /tmp /usr /var /boot /media /opt`)၊ `/usr` ထဲက အပိုင်း၊ kernel location
  - `sudo`, `/etc/sudoers`, `visudo`, sudo logs
- **3D (Hero-lite):** `DirectoryTree3D` — `/` ကို 3D tree/မြို့လို ပြ၊ `/usr` ထဲက bin lib sbin နဲ့ root ထဲက အမည်တူများ ချိတ်ပြ၊ directory ကို click → အကြောင်းရှင်း
- **2D scenes:** `ShellExpansion` (command မ run ခင် glob/variable expand)၊ `FdPlumbing` (fd 0/1/2 ကို terminal/file/pipe ဆီ ဝိုင်ယာချိတ်)၊ `PathLookup` (PATH directory တွေကို ရှေ့ကနေ ရှာ)၊ `PermBits` (rwx ↔ octal toggle)၊ `SignalDelivery`၊ `ArchivePipeline` (tar | gzip)၊ `WhyCdIsBuiltin` (subprocess က parent cwd မပြောင်းနိုင်)၊ `ErrorAnatomy`
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L2.1 | `cat` (stdin), CTRL-D | A | stdin → cat → stdout |
| L2.2 | `echo *`, `echo '*'`, `echo *dfkdsafh` | A | shell-parse: glob expand vs no-match |
| L2.3 | `ls /fffffffff > f 2> e`, `ls /fffffffff > f 2>&1` | A | FdPlumbing: stdout→f၊ stderr→e |
| L2.4 | `echo $PATH`, `type ls`, `PATH=...` | A | PathLookup |
| L2.5 | `touch x; chmod 644 x; chmod g+w x; ls -l x`, `umask 077` | A | PermBits bit တွေ ပြောင်းပုံ |
| L2.6 | `ln -s /nonexistent somedir; ls -l; cat somedir` | A | dangling link → ENOENT |
| L2.7 | `tar cvf a.tar d; tar tvf a.tar; zcat f.tar.gz \| tar xvf -` | A | ArchivePipeline |
| L2.8 | `sleep 100 &`, `jobs`, `kill -STOP`, `kill -CONT`, `kill` | A | SignalDelivery |
| L2.9 | `man -k sort`, `man 5 passwd` | A | man section map |
| L2.10 | `find . -name '*.txt' -print` | A | glob ကို quote မလုပ်ရင် ဖြစ်တာ (Break it) |
| L2.11 | `type cd` | A | WhyCdIsBuiltin |
| L2.12 | `sudo true; journalctl SYSLOG_IDENTIFIER=sudo` | B | sudo → syslog (Ch 7 ကို ညွှန်း) |

- **Quiz:** ၃၀ ခု — redirection ordering (`2>&1` နေရာ)၊ chmod octal ↔ symbolic၊ glob vs regex ကွာခြားချက်၊ tar flag၊ error message ဖတ်ခြင်း
- **Preserve:** `rm -r` + glob warning၊ `ln -s` argument ပြောင်းပြန် trap၊ Windows `*.*` အကျင့်ကို ဖျက်ရန်၊ tar extract မလုပ်ခင် `t` နဲ့ စစ်ရန်

---

### Chapter 3 — Devices

- **Source map:** 3.1–3.6
- **Must-cover:**
  - Device files (b c p s types), block vs character, major/minor numbers၊ network interface မှာ device file မရှိ
  - sysfs (`/sys/devices`, `/sys/block`), `/dev` vs `/sys` ရည်ရွယ်ချက်ကွာခြားချက်
  - `dd` (if of bs count skip), `/dev/zero`
  - Device name summary: `/dev/sd*`, xvd/vd, nvme, `dm-*`/mapper, `sr*`, `hd*`, `tty*`/pts, ttyS/USB/ACM, `lp*`, snd, audio၊ virtual console၊ `chvt`
  - `mknod`၊ MAKEDEV → devfs → udev/devtmpfs ဖြစ်စဉ်
  - udev: uevent, udevd, rules (`/lib/udev/rules.d`, `/etc/udev/rules.d`), conditional (`==`, `!=`) vs directive (`=`, `+=`, `:=`), `ata_id` import, `SYMLINK+=`, `/dev/disk/by-id`
  - `udevadm info`, `udevadm monitor` (+ `--kernel/--udev/--property/--subsystem-match`)
  - SCSI subsystem ၃ layer (top: sd/sr, middle, lower)၊ USB storage bridge၊ libata (SATA→SCSI translation)၊ generic SCSI (sg)၊ `lsscsi`၊ multiple access (sr vs sg)
- **3D (Hero):** `DriverStack3D` — Block device interface → SCSI top (sd, sr) → middle → lower (ATA bridge/libata, USB storage bridge) → hardware။ `/dev/sda`, `/dev/sr0`, USB card reader (LUN ၄ ခု) ကို data path ထပ်ပြ
- **2D scenes:** `UeventFlow` (kernel → netlink → udevd → symlink)၊ `UdevRuleSimulator` (uevent attribute ပြောင်း → ဘယ် rule ကိုက်/ဘာ directive ရွေးလဲ)၊ `MajorMinorMap`၊ `SysfsPathDecode` (ရှည်လျားတဲ့ path ကို အပိုင်းခွဲ)
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L3.1 | `ls -l /dev \| head`, `echo hi > /dev/null` | A | device file → driver (kernel က file op ကျော်) |
| L3.2 | `dd if=/dev/zero of=f bs=1024 count=1` | A | dd block loop |
| L3.3 | `cat /sys/block/*/dev` | A | major:minor ↔ /dev name |
| L3.4 | `udevadm info --query=all --name=/dev/sda` | A | P/N/S/E field decode |
| L3.5 | `udevadm monitor --kernel` + `losetup -f file` (**Beyond book**: USB မရှိလို့ loop device ကို event ထုတ်ရန်) | B | UeventFlow |
| L3.6 | `lsscsi`, `lsscsi -g`, `ls -l /dev/disk/by-id` | A (lsscsi install) | DriverStack3D |
| L3.7 | `mkfifo p; ls -l p` | A | named pipe (p type) |
| L3.8 | `cat /proc/devices` | A | major number → driver name |

- **Quiz:** ၁၈ ခု — b/c/p/s ခွဲခြား၊ rule ကို ဖတ်ပြီး ဘာ symlink ထွက်မလဲ ခန့်မှန်း (output-interpret)၊ SCSI layer သုံးခု ဘယ်ဟာက ဘာလုပ်လဲ
- **Preserve:** `dd` warning၊ §3.5.2 နောက်ပိုင်းနဲ့ §3.6 က skip လို့ရတဲ့ in-depth (`difficulty: deep`) — checklist နဲ့ အတည်ပြု၊ device naming မတည်ငြိမ်မှု → UUID/LVM ကို ချိတ်

---

### Chapter 4 — Disks and Filesystems ⭐ GOLD STANDARD

ဒီခန်းကို အရင်ဆုံး အပြည့်အစုံ ပြီးအောင် လုပ်ပြီး ကျန်ခန်းတွေရဲ့ ပုံစံ (template) အဖြစ်သုံး။ Owner ပြောတဲ့ "device mounting" ဥပမာက ဒီခန်းမှာ ပါ (§4.2.3)။

- **Source map:** 4.1–4.6 (4.4.2, 4.4.3 ပါ)
- **Must-cover:**
  - Disk layers: partition table → partition → filesystem (superblock, inode table, data pool)
  - MBR vs GPT၊ primary/extended/logical၊ `parted -l`, `fdisk` (interactive, write နောက်မှ အတည်ပြု) vs `parted` (ချက်ချင်း)၊ kernel က table ပြန်ဖတ်ပုံ (ioctl, `blockdev --rereadpt`)၊ `/proc/partitions`
  - CHS vs LBA၊ SSD alignment (`/sys/block/.../start` ÷ 8)
  - VFS, FUSE, filesystem types (ext2/3/4, Btrfs, FAT, XFS, HFS+, ISO 9660)
  - `mkfs` (→ `mkfs.ext4` → `mke2fs`), superblock + backup
  - **`mount` ★** — device + type + mount point၊ `mount`/`umount`၊ `/mnt`
  - UUID, `blkid`, mount by UUID
  - Buffering/caching, `sync`
  - Mount options: `-r -n -t -o`, `ro rw exec noexec suid nosuid uid=`, `remount`
  - `/etc/fstab` — ၆ fields၊ `defaults errors noauto user`၊ `mount -a`၊ alternatives (systemd units)
  - `df`, `du`, reserved blocks
  - `fsck` (5 passes, `-p -n -b`), journal, `e2fsck`, `debugfs`, `lost+found`
  - Special-purpose filesystems: proc, sysfs, tmpfs, squashfs, overlay
  - Swap: partition vs file, `mkswap`, `swapon`/`swapoff`, OOM killer
  - LVM: PV/VG/LV/PE, `vgs/lvs/pvs` + `*display`, `vgcreate/vgextend/lvcreate/lvremove/lvresize -r`, `fsadm`, shrink မလုပ်နိုင်ပုံ (mounted)၊ device mapper (`dmsetup info/table`), `/dev/mapper` vs `/dev/dm-*`
  - Inside a traditional filesystem: inode, directory inode, root inode = 2, link count, hard link, `rm` = unlink, block bitmap, `ls -i`, `stat`, user-space filesystem
- **3D (Hero ×2):**
  1. `DiskAnatomy3D` — Block device → partition table → partitions → filesystem (superblock / inode table / data pool) အထပ်ထပ်၊ layer တစ်ခုနှိပ်ရင် ရှင်းလင်းချက်
  2. `LvmPool3D` — PV slab ၂ ခု → VG pool → LV ကို PE block တွေနဲ့ ဖြတ်ယူ၊ `dmsetup table` ရဲ့ line တစ်ကြောင်းကို extent တစ်ခုနဲ့ ချိတ်ပြ၊ `lvresize` လုပ်ရင် segment ပြောင်းပုံ
- **2D scenes:**
  - ★ `MountTheater` — ဘယ်ဘက်: directory tree၊ ညာဘက်: disk (partition + filesystem)။ အဆင့်: (1) device node ပေါ် (`/dev/loopNp1`) (2) mount command (3) filesystem ကို directory tree ရဲ့ branch ပေါ် ချိတ် (**copy မဟုတ်**) (4) `/mnt` ထဲ file တွေ မြင်ရ။ `umount` လုပ်ရင် "target is busy" ဖြစ်ပုံ (process က file ဖွင့်ထား) ကိုပါ ပြ **[busy စမ်းသပ်ပုံ Beyond book]**
  - `InodeWalk` — `dir_1/file_2` ကို resolve လုပ်တဲ့ ၇ အဆင့် (root inode 2 → directory data → inode table)
  - `LinkCount` — hard link ဖန်တီး၊ `rm`၊ count တက်/ကျ၊ ၀ ရောက်မှ inode ဖျက်
  - `FsckPasses` — Pass 1–5
  - `FstabAnatomy` — ၆ fields hover
  - `WriteBuffer` — write → RAM buffer → sync/umount → disk timeline
  - `PartitionTableEdit` — fdisk (write မလုပ်မချင်း memory) vs parted (ချက်ချင်း)
- **Labs** (Tier B — loop device တွေပေါ်မှာသာ၊ Beyond book ဖြစ်ပေမဲ့ safety အတွက် မဖြစ်မနေ):

| Lab | Commands | Animation after run |
|---|---|---|
| L4.1 | `truncate -s 1G disk.img; sudo losetup -fP --show disk.img` | file → block device (loop driver) |
| L4.2 | `sudo fdisk /dev/loopN` (n, p, w), `lsblk`, `cat /proc/partitions` | PartitionTableEdit + kernel ioctl reread |
| L4.3 | `sudo mkfs -t ext4 /dev/loopNp1` | superblock + inode table ဖန်တီးပုံ (backup superblock နံပါတ်မှတ်) |
| L4.4 | `sudo mount /dev/loopNp1 /mnt; df /mnt; mount \| grep loop` | ★ MountTheater |
| L4.5 | `blkid`, `sudo mount UUID=... /mnt` | device name ပြောင်း vs UUID မပြောင်း |
| L4.6 | `sudo mount -o remount,ro /mnt; touch /mnt/x` | ro → "Read-only file system" error (Break it) |
| L4.7 | `ls -i; stat f; ln a b; rm a; stat b` | LinkCount + InodeWalk |
| L4.8 | `sudo umount /mnt; sudo fsck -n /dev/loopNp1` | FsckPasses (mounted မှာ fsck မလုပ်ရ ကို Warning) |
| L4.9 | `fallocate -l 256M swapf; chmod 600 swapf; mkswap swapf; swapon swapf; free` | swap pool တိုး |
| L4.10 | **fstab test** — (၁) `sudo cp /etc/fstab /etc/fstab.bak` (၂) `noauto` entry တစ်ကြောင်း (loop image) ထည့် (၃) `findmnt --verify` (၄) `mount /mnt/test`, `mount -a` (၅) backup ကို restore | FstabAnatomy + noauto ကို -a က ကျော်ပုံ |
| L4.11 | LVM on 2 loop devices: `vgcreate myvg`, `lvcreate --size`, `lvresize -r`, `dmsetup table` | LvmPool3D + dmsetup table |
| L4.12 | Break it: umount busy → `cd /mnt` ပြီး `umount /mnt` | MountTheater busy mode |

  L4.10 မှာ `/etc/fstab` ကို တိုက်ရိုက်ပြင်ရတာ R5 အရ အန္တရာယ်ရှိ — backup/restore မဖြစ်မနေ။ `mount -T <ကိုယ်ပိုင် fstab file>` ကို အစားထိုးနည်းအဖြစ် သုံးလို့ရမရ `man mount` နဲ့ အတည်ပြုပြီးမှ သုံး။
- **Quiz:** ၄၀ ခု — mount ရဲ့ ၃ လိုအပ်ချက်၊ fstab line ဖတ်၊ inode walk အစီအစဉ် (ordering)၊ link count တွက်၊ LVM resize အစီအစဉ်၊ "fsck မသုံးရတဲ့ အခြေအနေ" (spot-the-bug)၊ UUID vs device name
- **Preserve:** `mkfs` ကို partition တစ်ခုမှာ တစ်ကြိမ်သာ၊ `lvremove` slash syntax warning၊ `fsck` ကို mounted fs မှာ မသုံးရ၊ fdisk/parted ကွာခြားချက်၊ §4.4/§4.6 သည် skip-လို့ရ in-depth (checklist နဲ့ အတည်ပြု)

---

### Chapter 5 — How the Linux Kernel Boots

- **Source map:** 5.1–5.8
- **Must-cover:**
  - Boot ၇ အဆင့် (firmware → boot loader → kernel → devices → root mount → init → login)
  - Startup messages: `journalctl -k`, `-b`, `dmesg`, ring buffer
  - Kernel initialization order (CPU, memory, bus, device, subsystems, root mount, user space)
  - Kernel parameters (`/proc/cmdline`: `root= ro quiet splash`)၊ unknown param → init သို့
  - Boot loader: ဘာကြောင့်ခက်ခဲလဲ ("chicken or egg")၊ BIOS/UEFI + LBA၊ tasks၊ boot loader အမျိုးအစားများ
  - GRUB: menu, edit (`e`), command line (`c`), `ls`, `echo $root`, `set`, `$prefix`, `linux`/`initrd`/`boot`, GRUB root ≠ Linux `root` parameter, GRUB device naming (`hd0,msdos1`)
  - `grub.cfg`, `grub-mkconfig`, `/etc/grub.d`, `custom.cfg`, `grub-install` (MBR, external device, UEFI)
  - UEFI secure boot, shim, chainloading
  - MBR boot (441 bytes, multi-stage), GPT + BIOS boot partition, UEFI ESP (`/boot/efi`, `.efi`)
  - How GRUB works — ၉ အဆင့်
- **3D (Reuse):** `BootTower3D` (LayerStack config) — အထပ်လိုက် boot stage ladder (Firmware → Boot loader → Kernel → initramfs → init) + disk map ပေါ် MBR/ESP ဘယ်မှာရှိလဲ အလင်းပေး
- **2D scenes:** `GrubCliSimulator` (typed command တွေကို simulate: ls, echo $root, set, linux, initrd, boot)၊ `KernelInitSteps`၊ `MbrVsUefi` (ဘေးချင်းယှဉ်)၊ `GrubNineSteps`၊ `CmdlineDecoder` (`/proc/cmdline` ကို token အလိုက် ခွဲရှင်း)
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L5.1 | `cat /proc/cmdline` | A | CmdlineDecoder |
| L5.2 | `journalctl -k \| head -50`, `dmesg \| head` | A | KernelInitSteps (log line တွေကို အဆင့်နဲ့ ချိတ်) |
| L5.3 | `ls /sys/firmware/efi` (ရှိ/မရှိ) | A | BIOS vs UEFI ဆုံးဖြတ်ပုံ |
| L5.4 | `ls /boot; ls /etc/grub.d` | A | grub.d scripts → grub.cfg |
| L5.5 | `grub-mkconfig` (stdout သာ၊ `-o` မသုံး) | B (grub ရှိမှ) | scripts များ ဆက်စပ်ထုတ်ပုံ |
| L5.6 | GRUB command line အစစ် | C | simulator နဲ့သာ (VM မှာ boot loader မရှိနိုင်) |

- **Quiz:** ၁၈ ခု — "GRUB root vs root parameter" (spot-the-bug)၊ MBR 441 bytes ဘာကြောင့် multi-stage၊ boot ၇ အဆင့် ordering
- **Preserve:** GRUB install မှားရင် boot မရ warning၊ `grub.cfg` ကို တိုက်ရိုက်မပြင်ရ၊ `-o` မပါဘဲ stdout ထုတ်သာ လုပ်ပါ

---

### Chapter 6 — How User Space Starts

- **Source map:** 6.1–6.9
- **Must-cover:**
  - init သုံးမျိုး (systemd, System V, Upstart)၊ ဘယ်ဟာလဲ ခွဲခြား
  - systemd: unit, unit types (service, target, socket, mount), activate၊ dependency graph (tree မဟုတ်၊ graph)၊ `default.target`, `systemd-analyze dot`
  - Config dirs (`/lib/systemd/system` vs `/etc/systemd/system`, `/etc` ကို ပြင်), `systemctl -p UnitPath show`
  - Unit file `[Unit] [Service]`, `EnvironmentFile`, `$MAINPID`, specifiers (`%n %H %I %i`), instance (`getty@.service`)
  - `systemctl` (`list-units status start stop restart reload daemon-reload list-jobs`), `journalctl --unit`
  - Add/remove units: `test1.target`/`test2.target`, Wants
  - Process tracking via cgroup၊ `Type=` (simple forking notify dbus oneshot idle)
  - Dependencies: Requires Wants Requisite Conflicts, ordering Before After, default deps, conditional deps (`ConditionPathExists` ...), `[Install]` (`WantedBy`/`RequiredBy`), enable/disable = symlink
  - On-demand/parallel startup: socket unit + service (`echo.socket`, `echo@.service`, `Accept=true`), resource unit, boot optimization
  - Aux: udevd, journald, resolved, `systemd-` prefix
  - System V: runlevels, `/etc/inittab` (4 fields; initdefault wait respawn ctrlaltdel sysinit), `rc*.d` link farm (S/K), `init.d`, `run-parts`, `telinit`, systemd compat
  - Shutdown (`shutdown -h/-r`, ၈ အဆင့်)၊ initramfs (ဘာကြောင့်လိုလဲ၊ pivot)၊ emergency/single-user
- **3D (Hero):** `UnitGraph3D` — unit တွေ node၊ Wants/Requires/After edge အရောင်ခွဲ၊ `systemctl start` ဆိုရင် activation လှိုင်းက dependency တွေဆီ ပျံ့သွားပုံ၊ ကိုယ့် unit file (test1/test2) ကို graph ထဲ ထည့်ကြည့်နိုင်
- **2D scenes:** `SocketActivationTimeline` (client ချိတ် → systemd buffer → service စ → handoff)၊ `SequentialVsParallelBoot` (sequential vs parallel start ကို ကိုယ်ပိုင် ဒီဇိုင်းနဲ့ — **စာအုပ်ပုံ ခြေရာမခံရ**, R2)၊ `ServiceTypeCompare`၊ `ShutdownEightSteps`၊ `InitramfsPivot`၊ `EnableSymlink`
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L6.1 | `ls /usr/lib/systemd /etc/systemd`, `ps -p 1 -o comm=` | A | init ခွဲခြားပုံ |
| L6.2 | `systemctl status ssh` (သို့ cron), `systemctl list-units \| head` | B (systemd) | unit state + cgroup tree |
| L6.3 | `systemctl list-jobs` | B | job queue |
| L6.4 | `systemd-analyze dot 'cron.service' \| head`, `systemctl list-dependencies cron` | B | UnitGraph3D |
| L6.5 | `test1.target` + `test2.target` ဖန်တီး၊ `systemctl start test2.target` | B | Wants → activation |
| L6.6 | `[Install]` ထည့်၊ `systemctl enable test1.target; ls -l /etc/systemd/system/test2.target.wants` | B | EnableSymlink |
| L6.7 | `echo.socket` + `echo@.service` ဖန်တီး၊ `nc localhost 22222` | B (nc) | SocketActivationTimeline |
| L6.8 | `systemd-cgls`, `systemctl cat sshd` | B | cgroup tracking |

- **Quiz:** ၃၀ ခု — Requires vs Wants (failure propagate)၊ Before/After ကွာပုံ၊ enable ≠ start (spot-the-bug)၊ socket activation အစီအစဉ်၊ `Type=` ရွေးချယ်ပုံ
- **Preserve:** `/etc` မှာပြင်၊ system unit dir ကို မထိ၊ Wants က failure မပျံ့၊ "Enabling does not activate"၊ SysV ကို ဖတ်ရုံ (ယနေ့ ရှားပါး) ဟုလည်း ရှင်း

---

### Chapter 7 — System Configuration: Logging, System Time, Batch Jobs, and Users

- **Source map:** 7.1–7.11
- **Must-cover:**
  - Logging: syslog vs journald, check setup, `journalctl` filters (`-S -U -u -F -N -g -b --list-boots -k -p -f -r`), trusted `_` fields, logrotate (rename chain + open fd ကျန်ပုံ), journal maintenance, facility/severity (0–7), syslog protocol, relationship syslog↔journald, final notes
  - Structure of `/etc` (subdirectory trend, customizations ခွဲထား)
  - User management: `/etc/passwd` (7 fields), special/pseudo users, `/etc/shadow`, `passwd chfn chsh`, `vipw`, `adduser`/`userdel`, `/etc/group`
  - `getty` + `login`
  - Time: system clock vs RTC, `hwclock`, UTC, epoch (`date +%s`), `/etc/localtime`, `TZ`, NTP, timesyncd, chronyd
  - Scheduling: cron + crontab 5 fields, `crontab -e/-l/-r`, `/etc/crontab` (user field), timer units (`OnCalendar`, `.timer` + `.service`, oneshot), cron vs timer, `at`/`atq`/`atrm`, `systemd-run --on-calendar/--on-active`, `--user`, `loginctl enable-linger`
  - UIDs: `setuid()`, effective / real / saved UID, fsuid, `ps -eo pid,euser,ruser,comm`, stay_setuid, security implications
  - Identification / authentication / authorization၊ `getpwuid()` library
  - PAM: function types (auth account session password), control (sufficient requisite required), stacked rules, module args (nullok), `/etc/pam.d`, other, PAM + passwords (`pam_unix.so obscure sha512`), `/etc/login.defs`
- **3D (Reuse + new small):** `PamGates3D` — request က PAM module တွေဆီ တစ်ခုပြီးတစ်ခု ဖြတ်၊ sufficient/requisite/required gate အမျိုးအစား၊ chsh ရဲ့ ၄-line stack ကို ပြ။ UID အတွက် process capsule မှာ euid/ruid/saved ပြား ၃ ခု
- **2D scenes:** `JournalFilterPipeline`၊ `LogRotationRename` (၄ အဆင့် + file ဖွင့်ထားရင် နာမည်ပြောင်းလည်း ဆက်ရေးတာ)၊ `CronFieldMatcher`၊ `TimerVsCron`၊ `UidSwitching` (setuid exec → euid)၊ `PamFlowchart` (ကိုယ်ပိုင် ဒီဇိုင်း၊ စာအုပ်ပုံ မခြေရာခံ)
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L7.1 | `journalctl -S -4h`, `-u cron`, `-b -1`, `-p 3`, `-k`, `-g 'kernel.*memory'` | B | JournalFilterPipeline |
| L7.2 | `logger -p local3.debug hello; journalctl -n 3` | A | message → journald → filter |
| L7.3 | `getent passwd $USER; grep $USER /etc/group` | A | passwd 7 fields |
| L7.4 | `date +%s; TZ=Asia/Bangkok date; ls -l /etc/localtime` | A | epoch → local time |
| L7.5 | `crontab -e` (`* * * * * echo hi >> ~/c.log`), `crontab -l` | A/B | CronFieldMatcher |
| L7.6 | `loggertest.timer` + `.service` (**Beyond book**: စာအုပ် ၂၀ မိနစ်ကို ၁ မိနစ်သို့ လျှော့) | B | TimerVsCron |
| L7.7 | `systemd-run --on-active=30s /bin/echo hi; systemctl list-timers` | B | transient timer |
| L7.8 | `cp /bin/sleep ~/s; sudo chown root ~/s; sudo chmod u+s ~/s; ~/s 30 &; ps -eo pid,euser,ruser,comm` — `risk: needs-root`၊ **cleanup: `sudo rm ~/s` မဖြစ်မနေ** | B | UidSwitching (euid ≠ ruid) |
| L7.9 | `grep 'password.*unix' /etc/pam.d/*` | A | PAM line decode |

- **Quiz:** ၂၈ ခု — passwd field ရွေး၊ crontab ဖတ်၊ euid vs ruid၊ PAM stack အစီအစဉ်ကို လိုက်ပြီး result ခန့်မှန်း (predict-reveal)
- **Preserve:** `/etc/passwd` ကို တိုက်ရိုက်မပြင်ရ (`vipw`)၊ setuid copy ရဲ့ လုံခြုံရေးသတိ (§7.9.2)၊ blank password သတိ၊ §7.1.5 နဲ့ §7.9–7.10 က skip လို့ရ in-depth (checklist နဲ့ အတည်ပြု)

---

### Chapter 8 — A Closer Look at Processes and Resource Utilization

- **Source map:** 8.1–8.7
- **Must-cover:**
  - `top` (keys M T P u f ?), `atop`/`htop`
  - `lsof` (field decode: FD, TYPE, NODE ...), `+D`, `-p`
  - `strace`/`ltrace` — `cat /dev/null` output ကို အပိုင်းခွဲ (execve → library load → openat → read → exit)၊ ENOENT၊ `-o`, `-ff`
  - Threads: single vs multi-threaded, TID, `ps m`
  - CPU time: `time` (user/sys/real), `/usr/bin/time`
  - Priorities: scheduling priority, `nice`, `renice`
  - Load average (`uptime`)၊ high load ≠ trouble၊ thrash
  - Memory: `free`, `/proc/meminfo`, page, page table, demand paging, minor vs major page fault, `getconf PAGE_SIZE`
  - `vmstat` columns (procs memory swap io system cpu)
  - I/O: `iostat`, `iotop` (be/rt/idle class), `ionice`
  - `pidstat`
  - cgroups: v1 vs v2 ကွာခြားချက်, `/proc/self/cgroup`, `/sys/fs/cgroup`, `cgroup.procs`, `cgroup.controllers`, `pids.max`, `memory.max`, `cgroup.subtree_control`, leaf rule, `cpu.stat`
  - Further: `sar`, `acct`, quotas
- **3D (Hero):** `VirtualMemory3D` — process ရဲ့ virtual page တွေ ဖလားပေါ် မျောနေ၊ MMU/page table က physical frame (RAM) နဲ့ swap/disk ဆီ ချိတ်၊ minor fault (အစိမ်း) vs major fault (အနီ)၊ memory ပြည့်ရင် thrash
- **2D scenes:** `StraceLineAnatomy` (strace line တစ်ကြောင်းကို ခွဲဖတ်)၊ `PageFaultDecision` (flowchart animation)၊ `LoadAverageRunQueue` (CPU core တွေနဲ့ run queue)၊ `CgroupV1VsV2` (process membership ကွာပုံ)၊ `VmstatExplainer` (scenario ၃ ခု: idle / big program / memory ပြည့်)၊ `ThreadVsProcess` (shared memory)
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L8.1 | `strace cat /dev/null` | A | StraceLineAnatomy (+ StraceImporter) |
| L8.2 | `strace cat not_a_file` | A | -1 ENOENT (Break it) |
| L8.3 | `lsof +D /usr \| head; lsof -p $$` | A | FD column decode |
| L8.4 | `/usr/bin/time cal > /dev/null` | A | PageFaultDecision (major/minor ပေါင်း) |
| L8.5 | `vmstat 2 5` | A | VmstatExplainer |
| L8.6 | `ps m -o pid,tid,command` | A | ThreadVsProcess |
| L8.7 | `nice -n 10 sleep 60 &; top -p ...; renice` | A | NI/PR ပြောင်းပုံ |
| L8.8 | `cat /proc/self/cgroup; cat /sys/fs/cgroup/.../cgroup.controllers` | B | CgroupV1VsV2 |
| L8.9 | cgroup ဖန်တီး (`mkdir`, `+pids` → `subtree_control`, PID ကို `cgroup.procs` ထည့်, `pids.max=3`, `sleep &` ၅ ခု ဖန်တီးကြည့်) | B | pids.max ကန့်သတ်ပုံ (Break it) |
| L8.10 | `iostat -d 2`, `pidstat -p ... 1` | A (sysstat install) | I/O monitoring |

- **Quiz:** ၂၄ ခု — strace output ဖတ်ပြီး ဘာပြဿနာလဲ၊ minor vs major fault၊ load average 2.0 က CPU ၂ ခုမှာ ဘာဆိုလိုလဲ၊ cgroup v1/v2
- **Preserve:** "performance ကို မလိုအပ်ဘဲ tune မလုပ်ရ" ဆိုတဲ့ အခန်းရဲ့ ရည်ရွယ်ချက်၊ negative nice သတိ၊ cgroup leaf rule

---

### Chapter 9 — Understanding Your Network and Its Configuration

- **Source map:** 9.1–9.28
- **Must-cover:**
  - Host, router, LAN, uplink/WAN; packet (header + payload); network layers (application, transport, internet, physical)
  - IPv4 (dotted-quad), `ip address show`, subnet (prefix + mask), CIDR, common masks
  - Routing table (`ip route show`), default gateway, longest prefix match
  - IPv6: 128-bit, abbreviation rules, global unicast vs link-local `fe80::/10`, dual-stack, `ip -6`
  - ICMP: `ping`; DNS: `host`
  - Physical layer, Ethernet (MAC, frame), kernel network interface, predictable names (`enp0s31f6`)
  - Manual config: `ip address add`, `ip route add/del`, boot-time config, Netplan, NetworkManager (`nmcli`, `nm-online`, config, unmanaged, dispatcher)
  - Hostname resolution: `/etc/hosts`, `resolv.conf`, caching/systemd-resolved, mDNS/LLMNR, `resolvectl`, `/etc/nsswitch.conf`
  - Localhost / `lo` (127/8)
  - TCP/UDP transport: ports, ephemeral, `/etc/services`, `netstat -nt/-ntl`, privileged ports
  - DHCP (lease)၊ IPv6 stateless config (RA)
  - Linux as router: IP forwarding (`sysctl net.ipv4.ip_forward`), private networks (RFC 1918), NAT / masquerade, `iptables` commands
  - Firewalls: chains INPUT/OUTPUT/FORWARD, policy, rule order (top→bottom, first match), `-A -I -D -P -L`, strategy (default DROP; ACCEPT only trusted), nftables/bpfilter note
  - ARP / NDP (`ip neigh`)
  - Wireless: `iw`, SSID, `wpa_supplicant`, WPA2/3
- **3D (Hero):** `EncapsulationStack3D` — application data က layer တစ်ထပ်ဆင်းတိုင်း header ထပ်ပတ် (matryoshka)၊ host A → router → host B အကြား 3D topology ပေါ် packet ပျံ၊ router မှာ layer အချို့သာ ဖြတ်ပုံ
- **2D scenes:** `SubnetBitMask` (binary mask visual + calculator)၊ `LongestPrefixMatch` (routing table row တွေကို match ပြပြီး ဘာကြောင့် /24 က default ကို နိုင်လဲ)၊ `ArpRequestReply`၊ `DnsFiveSteps`၊ `NatTranslation` (private ↔ public + port table)၊ `IptablesRuleOrder` (ကိုယ်ပိုင် IP ဥပမာတွေနဲ့ — rule order ကို ဆွဲရွှေ့ကြည့်)၊ `TcpReassembly` (packet မရောက်သော order → ပြန်စီ)၊ `DhcpLease`၊ `RaSlaac`
- **Labs:** Ch 9 ရဲ့ Lab အားလုံးက **Beyond book** ဖြစ်တယ် (စာအုပ်က router/NAT/firewall ကို ရှင်းပြတာ၊ လက်တွေ့ topology lab မပါ)။ VM တစ်ခုထဲမှာ network namespace + veth နဲ့ topology ဆောက်ပြီး စမ်း။ ဒါမှ router/NAT/firewall ကို အစစ်မထိဘဲ လုံခြုံစွာ စမ်းနိုင်။

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L9.1 | `ip address show; ip route show; ip -6 route show` | A | subnet + routing table decode |
| L9.2 | `ping -c 4 <gateway>; host example.com` | A | ICMP echo; DnsFiveSteps |
| L9.3 | `ip neigh` | A | ArpRequestReply |
| L9.4 | `cat /etc/hosts /etc/nsswitch.conf; resolvectl status` | A/B | lookup order |
| L9.5 | `ss -ntl`, `netstat -nt` (installed ရင်) | A | listen vs established, ephemeral vs well-known |
| L9.6 | `ip netns add a/b/r` + `ip link add veth ...` + `ip addr add` | B (netns) | topology ကို EncapsulationStack3D ပေါ် တည်ဆောက် |
| L9.7 | namespace r မှာ `sysctl -w net.ipv4.ip_forward=1`, host A → host B ping | B | forwarding on/off |
| L9.8 | `iptables -t nat -A POSTROUTING ... MASQUERADE` (namespace ထဲ) | B | NatTranslation |
| L9.9 | iptables rule order experiment (DROP ရှေ့/ACCEPT နောက်) | B | IptablesRuleOrder (Break it) |

- **Quiz:** ၄၀ ခု — mask ↔ CIDR ပြောင်း၊ longest prefix match ရွေး၊ IPv6 address ဖြတ်ခြင်း၊ NAT ဘာကြောင့်လို၊ iptables rule order၊ ARP vs DNS ကွာခြားချက်
- **Preserve:** remote machine မှာ default DROP ကို တစ်ကြောင်းချင်း run မလုပ်ရ (access ပျက်) Warning၊ manual config ကို experiment သာ၊ §9.21 နောက်ပိုင်း router/NAT/firewall က advanced (deep — checklist နဲ့ အတည်ပြု)

---

### Chapter 10 — Network Applications and Services

- **Source map:** 10.1–10.10
- **Must-cover:**
  - TCP service = two-way byte stream၊ `telnet host 80` နဲ့ HTTP ကို လက်နဲ့ပို့
  - `curl --trace-ascii` — header/body ခြားတာ blank line (application layer ကသာ ခွဲ၊ OS က မခွဲ)
  - Network servers: worker/`fork()` per connection၊ UDP server မ fork
  - SSH: `sshd_config` (Port HostKey PermitRootLogin LogLevel X11Forwarding), host keys, `ssh-keygen`, `known_hosts` + host key changed warning, fail2ban, ssh client + pipeline, tunneling, `scp`/`sftp`; public-key cryptography အကျဉ်း
  - inetd/xinetd/TCP wrappers
  - Diagnostics: `netstat` options, `lsof -i` (filters: protocol/port/state), `tcpdump` (primitives/operators), `netcat` (`-l -u -v -4 -6`), `nmap`
  - RPC / rpcbind
  - Network security: rules of thumb, attack kinds (compromise, DoS, malware), vulnerabilities (cleartext), services to avoid (ftpd telnetd rlogind rexecd), resources
  - Sockets: stream vs datagram, listener vs per-connection socket (`accept()` + `fork()`), Unix domain socket (file, `lsof -U`), performance
- **3D (Hero):** `SocketGateway3D` — kernel/user boundary ပေါ်မှာ listening socket တစ်ခု၊ client ချိတ်တိုင်း `accept()` က socket အသစ် ထုတ်ပြီး child process ဆီ လွှဲပြောင်း၊ Unix domain socket (network layer ကျော်) vs TCP loopback (stack တစ်ခုလုံးဖြတ်) နှိုင်းယှဉ်
- **2D scenes:** `HttpBytestream` (request/response bytes + blank line ကို highlight)၊ `AcceptForkFlow`၊ `SshKeyHandshake` (public/private key အကျဉ်း၊ Beyond book အသေးစိတ်ကို badge)၊ `KnownHostsMismatch` (warning ကို အပိုင်းခွဲဖတ်)၊ `TcpdumpDecode` (line တစ်ကြောင်း decode)၊ `UnixVsTcpPath`
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L10.1 | `printf 'GET / HTTP/1.1\r\nHost: example.org\r\n\r\n' \| nc example.org 80` (`needsNetwork`; မရရင် local `python3 -m http.server` ကို target သုံး) | A | HttpBytestream |
| L10.2 | `curl --trace-ascii t.txt http://example.org/ -o /dev/null; less t.txt` (`needsNetwork`; local fallback ရှိ) | A | header→blank line→body |
| L10.3 | `nc -l 9000` + `nc localhost 9000` | A | AcceptForkFlow (listener vs conn) |
| L10.4 | `ss -ntl` / `lsof -iTCP -sTCP:LISTEN` | A/B | listener table |
| L10.5 | `sudo tcpdump -i lo port 9000 -c 10` | B | TcpdumpDecode (SYN, ack, PSH) |
| L10.6 | `ssh-keygen -t ed25519 -f ./k`, `ssh localhost` (openssh-server) | B | key files + known_hosts |
| L10.7 | `lsof -U \| head` | B | Unix domain socket (named vs unnamed) |
| L10.8 | `nmap localhost` | B | port state (own machine သာ) |

- **Quiz:** ၂၂ ခု — header/body ခြားတာ ဘယ်သူ၊ listener vs conn socket၊ host key warning ကို မြင်ရင် ဘာလုပ်လဲ၊ tcpdump filter ရေး
- **Preserve:** permission မရှိတဲ့ network ကို scan/sniff မလုပ်ရ (nmap/tcpdump warning)၊ private key မျှဝေမရ warning၊ "run as few services as possible"

---

### Chapter 11 — Introduction to Shell Scripts

- **Source map:** 11.1–11.14
- **Must-cover:**
  - shebang `#!/bin/sh`, `chmod +rx`, `#!/usr/bin/env`
  - Limitations of shell scripts / when (not) to use
  - Quoting: single vs double quotes, literals, `$100` puzzle (`$1` expansion), literal single quote trick, `grep r.*t` glob trap
  - Special variables: `$1..`, `$#`, `$@`, `$0`, `$$`, `$?`, `shift`
  - Exit codes, `exit`, grep/diff nonzero convention
  - Conditionals: `if/then/else/fi`, `[` is a command (`test`), `;` ဘာကြောင့်, empty param workaround (`"$1"`), `elif`, `&&`/`||`, `!`, file tests (`-f -d -e -s -r -w -x -nt -ot -ef`), string tests (`= != -z -n`), arithmetic (`-eq ...`), `case`
  - Loops `for`, `while`/`until`, `break`
  - Command substitution `$()`
  - Temp files: `mktemp`, `$$`, `trap`
  - Here document
  - Utilities: `basename`, `awk`, `sed`, `xargs` (`-print0`/`-0`), `find -exec`, `expr`, `exec`
  - Subshells, `.` (source), `read`
- **3D (Reuse + new small):** `ExpansionMachine3D` — command line ကို conveyor ပေါ်တင်၊ station တစ်ခုချင်းစီ (quote handling → variable → glob → word splitting) ဖြတ်သွားပုံ၊ `echo $100` → `00` ဖြစ်ပုံကို မြင်ရ
- **2D scenes:**
  - `ScriptStepper` (line pointer + variables panel + `$?` panel) — **ကြိုမှတ်ထားတဲ့ trace ကို replay လုပ်တာသာ**၊ bash interpreter အစစ် မရေးရ
  - `QuotingPlayground` (single/double/none ကို ကိုယ်ဖာသာ ပြောင်းကြည့်)
  - `TestCommandFlow` (if → `[` ကို run → exit code → branch)
  - `TrapCleanup` (CTRL-C → handler)
  - `PipelineXargs` (`find -print0 | xargs -0` ကို data flow အဖြစ်ပြ)
- **Labs:** Owner က script ရေးပြီး run၊ script အရင်းအမြစ်ကို lab ထဲ ပြ

| Lab | Script/Command | Tier | Animation after run |
|---|---|---|---|
| L11.1 | `echo $100; echo "$100"; echo '$100'` | A | ExpansionMachine3D |
| L11.2 | `pshow` + `shiftex` (args) | A | ScriptStepper ($1 shift) |
| L11.3 | hi checker `[ $1 = hi ]` ကို argument မပါ run (Break it) → `"$1"` နဲ့ ပြင် | A | TestCommandFlow |
| L11.4 | `ls /; echo $?; ls /nope; echo $?; grep ...; echo $?` | A | exit code ကို ScriptStepper |
| L11.5 | case script (hi/bye/what*) | A | pattern match |
| L11.6 | for/while loops | A | loop iteration |
| L11.7 | `mktemp` + `trap` (CTRL-C နှိပ်) | A | TrapCleanup |
| L11.8 | `cat <<EOF` here document | A | variable expansion inside heredoc |
| L11.9 | `find . -name '*.gif' -print0 \| xargs -0 file` | A | PipelineXargs |
| L11.10 | `(cd /tmp; pwd); pwd` | A | subshell environment copy |

- **Quiz:** ၂၆ ခု — quote ရွေးခြင်း၊ `[` နဲ့ `;` ရဲ့ အကြောင်း၊ exit code ဖတ်၊ case pattern၊ spot-the-bug (empty `$1`)
- **Preserve:** "script တိုတိုထား၊ ရှုပ်ရင် Python/awk သုံး" ဆိုတဲ့ စာအုပ်ရဲ့ အကြံ

---

### Chapter 12 — Network File Transfer and Sharing

- **Source map:** 12.1–12.8
- **Must-cover:**
  - Scenario ↔ solution table
  - Quick copy with Python web server (စာအုပ်က SimpleHTTPServer — Python 2၊ ယခု `python3 -m http.server` **[Beyond book correction]**)
  - `rsync`: getting started, `-a`, dry run `-nv`, `--delete` (သတိ), trailing slash (`dir` vs `dir/`), `--exclude`/`--exclude-from`/`--include`, quick check (size + mtime), `--checksum --ignore-existing --backup --update`, `-v`/`--stats`, `-z`, `--bwlimit`, remote→local, backups
  - File sharing: performance (latency, random vs sequential), security (auth + encryption)
  - Samba: `smb.conf` (`[global]`, shares, `[homes]`, `[printers]`), access control, `smbpasswd`, nmbd/smbd, logs, `smbclient`, CIFS mount
  - SSHFS (`fusermount -u`)၊ NFS client, automount, NFS server note၊ cloud storage (FUSE)၊ state of network file sharing (AFS, Kerberos, kernel vs user space)
- **3D (Reuse):** `FsOverWire3D` (LayerStack config) — app → VFS → (kernel NFS client | FUSE daemon in user space) → network → server၊ FUSE request round-trip
- **2D scenes:** `RsyncTrailingSlash` (dir vs dir/ ရလဒ်ကို ဘေးချင်းယှဉ်၊ `--delete` နဲ့ ဘာ ပျက်မလဲ ကြိုမြင်)၊ `RsyncQuickCheck`၊ `FuseRequestFlow`၊ `LatencyVsThroughput` (random access vs sequential)၊ `SambaShareAnatomy`
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L12.1 | `python3 -m http.server 8000` + `curl localhost:8000` | A | HTTP file listing |
| L12.2 | `rsync -nva dir/ dest/` → `rsync -a dir/ dest/` → ထပ်ပြေး `-v` | A | RsyncQuickCheck |
| L12.3 | `rsync -a dir dest` vs `rsync -a dir/ dest` | A | RsyncTrailingSlash |
| L12.4 | `rsync -nva --delete dir/ dest/` (dry-run ဦးစွာ) | A | RsyncTrailingSlash + delete |
| L12.5 | `rsync -a --exclude=.git src dest` | A | pattern match |
| L12.6 | `sshfs localhost:/tmp mnt` + `fusermount -u mnt` | B (fuse+ssh) | FuseRequestFlow |
| L12.7 | Samba, NFS | C | simulated-only (kernel module/service မရှိနိုင်) |

- **Quiz:** ၁၆ ခု — trailing slash result, `--delete` ကို dry-run မလုပ်ဘဲ run လျှင် spot-the-bug, ဘာကြောင့် network storage က local ထက်နှေး
- **Preserve:** `--delete` နဲ့ trailing slash ပေါင်းသုံးတဲ့ အန္တရာယ် warning၊ shell TAB completion က trailing slash ထည့်တာ သတိ၊ SimpleHTTPServer/`http.server` ကို မယုံကြည်တဲ့ network မှာ မသုံးရ

---

### Chapter 13 — User Environments

- **Source map:** 13.1–13.7
- **Must-cover:**
  - Startup files design guidelines (simplicity, readability), when to alter
  - Shell startup elements: command path (`/usr/local/bin:/usr/bin:/bin`, `$HOME/bin`), dot in PATH အန္တရာယ်, manual page path, prompt `PS1` (`\u \h \w \$`), aliases (drawbacks → function), `umask` (077 vs 022)
  - bash startup order: login vs non-login, interactive vs non-interactive, `/etc/profile` → first of `.bash_profile`/`.bash_login`/`.profile`; non-login: `/etc/bash.bashrc` → `.bashrc`; `.bashrc` + `.bash_profile` ချိတ်ပုံ, `$-` check, `echo $0` နဲ့ login shell စစ်
  - tcsh (`.tcshrc`/`.cshrc`)
  - Defaults: shell (bash), editor, pager (less)
  - Pitfalls (graphical command မထည့်, DISPLAY မသတ်မှတ်, terminal type မသတ်မှတ်, output မထုတ်, `LD_LIBRARY_PATH` မသတ်မှတ်)
  - Test user နည်း၊ windowing startup files (အကျဉ်း)
- **3D (Reuse — rationale: ဒီခန်းမှာ 3D နည်း):** `StartupMaze3D` — shell ပွင့်ပုံ (login/non-login) ကို path ပေါ် လမ်းကြောင်းအဖြစ် 3D tree/maze၊ မီးစောင်းတစ်ခုက ဘယ် file ဖတ်သွားလဲ ရွေ့ပြ
- **2D scenes:** `StartupDecisionTree` (login? interactive? → ဖတ်မယ့် file အစီအစဉ်)၊ `Ps1Builder` (live preview)၊ `UmaskCalculator`၊ `PathBuilder` (ရှေ့/နောက် ထည့်ရင် ဘယ် command နိုင်လဲ)
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L13.1 | `echo $0; bash -l -c 'echo $0'` | A | login shell `-` prefix |
| L13.2 | test user (`sudo useradd -m t1`) + `.bashrc`/`.bash_profile` ထဲ marker echo ထည့် → `su - t1`, `su t1` နှိုင်းယှဉ် — **cleanup: `sudo userdel -r t1`**၊ marker ထည့်တဲ့ startup file တွေ ဖျက် | B | StartupMaze3D |
| L13.3 | `PS1='\u\$ '` | A | Ps1Builder |
| L13.4 | `umask 022; touch a; umask 077; touch b; ls -l` | A | UmaskCalculator |
| L13.5 | `alias ls='ls -F'; type ls; \ls` | A | alias drawbacks |
| L13.6 | `case $- in *i*) echo interactive;; esac` | A | interactive check |

- **Quiz:** ၁၂ ခု — ဘယ် file ဖတ်မလဲ၊ dot in PATH ဘာကြောင့်မကောင်း၊ alias vs function
- **Preserve:** startup file ထဲ output မထုတ်ရ၊ `LD_LIBRARY_PATH` မသတ်မှတ်ရ (Ch 15 ကို ချိတ်)

---

### Chapter 14 — A Brief Survey of the Linux Desktop and Printing

- **Source map:** 14.1–14.7
- **Must-cover:**
  - Desktop components, framebuffer, X Window System (X server/client), Wayland (compositor, per-client buffer), window manager (X vs Wayland ကွာပုံ), toolkits (GTK/Qt), desktop environments, applications
  - Wayland vs X စစ်ပုံ (`$WAYLAND_DISPLAY`), compositor ရှာပုံ (`ss -xlp`), `weston-info`, `libinput` (`list-devices`, `debug-events`), Xwayland (compat), XDG-Decoration
  - X: Xorg, display `:0`, display managers, network transparency (`-nolisten tcp`, SSH tunnel), `xwininfo`, `xlsclients`, `xev`, `xinput`, XKB/`setxkbmap`/`xmodmap`, `xsetroot`, `xset`
  - D-Bus (system vs session instance, `dbus-daemon`, `dbus-monitor`)
  - Printing: ၈ အဆင့် pipeline, CUPS (`cupsd`, `lpr`, IPP port 631), PostScript/PDF, print filters, RIP + Ghostscript, PPD
  - Other desktop topics (Chrome OS)
- **3D (Hero):** `CompositorLayers3D` — Wayland: client တစ်ခုချင်းစီရဲ့ buffer layer တွေ ထပ်နေ → compositor က ပေါင်းပြီး framebuffer သို့၊ X: server ကို အလယ်မှာထားပြီး client အားလုံး ဆီမှ ဖြတ်၊ ဘေးချင်းယှဉ်ပြ
- **2D scenes:** `XVsWaylandArch`၊ `InputEventPath` (kernel evdev → libinput → compositor → client)၊ `DbusHub` (system bus vs session bus)၊ `PrintPipeline` (၈ အဆင့်)၊ `FramebufferPixels`
- **Labs:** VM က headless ဖြစ်နိုင် → **Beyond book:** Xvfb (virtual framebuffer) သုံး

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L14.1 | `echo "WL=$WAYLAND_DISPLAY DISPLAY=$DISPLAY"` | A | X vs Wayland ဆုံးဖြတ်ပုံ |
| L14.2 | `Xvfb :99 &; DISPLAY=:99 xwininfo -root; DISPLAY=:99 xlsclients` | B (Xvfb) | XVsWaylandArch |
| L14.3 | `DISPLAY=:99 xev` — Xvfb မှာ input မရှိလို့ event မထွက်။ **Beyond book:** `xdotool` နဲ့ event ထုတ်ပြီး run၊ မရရင် Tier C **simulated-only** လို့ ထင်ရှားစွာ မှတ် (R8 — sample output ကို မှတ်ဉာဏ်/စာအုပ်ကနေ မထည့်ရ) | B (xdotool) / C | InputEventPath |
| L14.4 | `ls /dev/input; sudo libinput list-devices` | B/C | desktop VM မှသာ → မရှိရင် simulated |
| L14.5 | `dbus-monitor --system` (ရှိရင်) | B | DbusHub |
| L14.6 | CUPS `lpstat -t` / `http://localhost:631` | B/C | PrintPipeline |

- **Quiz:** ၁၆ ခု — X vs Wayland ကွာခြားချက်၊ window manager ရဲ့ အခန်းကဏ္ဍ၊ print ၈ အဆင့် ordering၊ D-Bus ဘာကြောင့်လိုလဲ
- **Preserve:** "ဒီအခန်းက အကျဉ်းချုပ်၊ GUI မလိုဘဲ နားလည်စေရန်" ဆိုတဲ့ ရည်ရွယ်ချက်

---

### Chapter 15 — Development Tools

- **Source map:** 15.1–15.6
- **Must-cover:**
  - C compiler: `cc`/`gcc`/`clang`, source → executable (`a.out`, `-o`)
  - Multiple source files: `-c` → `.o` object file → linker `ld`
  - Libraries: `-l`, `-L`, linker errors (`undefined reference`), `nm --defined-only`
  - Static (`.a`) vs shared (`.so`) libraries, `ldd`, `ld.so`, search order (rpath → `/etc/ld.so.cache` → `LD_LIBRARY_PATH` ...), `/etc/ld.so.conf`, `ldconfig`, `-Wl,-rpath`, `patchelf`, `LD_LIBRARY_PATH` pitfalls, wrapper script
  - Header files, `-I`, "No such file or directory", `#include <>` vs `" "`
  - C preprocessor (`#include #define #ifdef`), `cpp`/`gcc -E`, `-D`
  - `make`: target, dependency, rule, Makefile (tab!), built-in rules, `all`, up-to-date logic (touch cascade), command-line (`make aux.o`, `CC=clang`, `-n`, `-f`), macros (`CFLAGS LDFLAGS LDLIBS CC CPPFLAGS`), `$@ $< $*`, conventional targets (`clean distclean install test depend all`), Makefile organization
  - Lex/Yacc; scripting languages (Python, Perl, others); Java (`java -jar`, `javac`, bytecode); Looking forward
- **3D (Hero):** `BuildFactory3D` — source → preprocessor → compiler → object → linker → executable ကို စက်ရုံလိုင်းလို၊ static link (code copy) vs dynamic link (reference + ld.so runtime ရှာ) ကို ကွဲပြ၊ ld.so search order ကို station ၄ ခုနဲ့
- **2D scenes:** `MakeDependencyGraph` (timestamp နဲ့ `touch aux.c` ပြီးရင် ဘာ rebuild)၊ `LdSoSearchOrder`၊ `StaticVsSharedMemory` (process အများက shared library တစ်ခု share)၊ `LinkerErrorDecode` (undefined reference ကို ဖတ်)၊ `PreprocessorExpansion`
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L15.1 | `hello.c` → `cc -o hello hello.c; ./hello` | A (gcc install) | BuildFactory3D |
| L15.2 | `cc -c main.c; cc -c aux.c; cc -o myprog main.o aux.o` | A | object → link |
| L15.3 | Makefile ရေး (`OBJS`, tab), `make`, `make` (ထပ်), `touch aux.c; make` | A | MakeDependencyGraph |
| L15.4 | `make -n`, `make CC=clang` | A | macro override |
| L15.5 | `ldd /bin/bash` | A | LdSoSearchOrder |
| L15.6 | `gcc -fPIC -shared -o libweird.so weird.c` + `-Wl,-rpath` (**Beyond book:** shared lib တည်ဆောက်ပုံ) | A | rpath vs LD_LIBRARY_PATH |
| L15.7 | `gcc -E hello.c \| tail`, `-DDEBUG` | A | PreprocessorExpansion |
| L15.8 | Break it: `-lcurses` မထည့်ဘဲ link | A | LinkerErrorDecode |

- **Quiz:** ၂၂ ခု — static vs shared အားသာချက်၊ ld.so ရှာတဲ့ အစီအစဉ်၊ Makefile ဘာကြောင့် rebuild လုပ်/မလုပ်၊ missing tab error၊ `LD_LIBRARY_PATH` ကို ဘာကြောင့် shell startup မှာ မသတ်မှတ်ရ
- **Preserve:** Makefile tab သတိ၊ `LD_LIBRARY_PATH` သတိ (Ch 13 ချိတ်)၊ `make install` မလုပ်ခင် `-n`

---

### Chapter 16 — Introduction to Compiling Software from C Source Code

- **Source map:** 16.1–16.7
- **Must-cover:**
  - ဘာကြောင့် source ကနေ build လဲ၊ ၄ အဆင့် (unpack → configure → make → install)
  - Unpacking safely: `tar tvf` ဦးစွာစစ်၊ directory ပျော့မှု၊ absolute path trojan သတိ၊ README/INSTALL၊ file categories
  - GNU autoconf: `configure` → `Makefile.in` + `config.h.in` → `Makefile`, `config.cache`
  - Example: coreutils → `$HOME/mycoreutils` (`--prefix`), `make check`, `make -n install`
  - Packaging tool install: `checkinstall`, RPM overview
  - configure options (`--prefix --bindir --sbindir --libdir --disable-shared --with-package`), separate build directories
  - Environment vars (`CPPFLAGS` vs `CFLAGS`, `LDFLAGS`), typo ဥပမာ (`Iinclude_dir`) နဲ့ `config.log` ဖတ်ပုံ
  - Autoconf targets (`clean distclean check install-strip`)
  - `pkg-config` (`.pc` files, `PKG_CONFIG_PATH`, nonstandard location)
  - Installation practice: `/usr/local`, pros/cons
  - `patch` (`-p0`, `-p1`)
  - Troubleshooting: make error reading (`Error 1 (ignored)`, nested `make[N]`), specific errors (conflicting types, undeclared → missing header, `pkg.h: No such file`, command not found)
  - Looking forward (CMake, kernel compile ...)
- **3D (Reuse):** `ConfigureTransform3D` (BuildFactory3D config) — `Makefile.in` template + system probes → `Makefile` ထွက်လာပုံ၊ `--prefix` က install target path ပြောင်းပုံ
- **2D scenes:** `ConfigureProbes` (check တစ်ခုချင်း ✓/✗)၊ `PatchApply` (hunk apply, `-p` strip ဘယ်ကိန်းလဲ)၊ `PkgConfigLookup`၊ `MakeErrorTriage` (nested make output ထဲက အစစ်အမှန် error ကို ရှာခိုင်း)၊ `ConfigLogSearch` (အဆုံးကနေ နောက်ပြန်ရှာ)
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L16.1 | `tar tvf pkg.tar.gz \| head` (extract မလုပ်ခင် စစ်) | A | safe-unpack decision |
| L16.2 | coreutils: `./configure --prefix=$HOME/mycoreutils && make && make check` | A (ကြာနိုင်) | ConfigureProbes + BuildFactory3D |
| L16.3 | `make -n install; make install; ls $HOME/mycoreutils/bin` | A | install target prefix |
| L16.4 | Break it: `CPPFLAGS=Iinclude_dir ./configure` → `config.log` ဖတ် | A | ConfigLogSearch |
| L16.5 | `pkg-config --libs zlib; pkg-config --list-all \| head` | A | PkgConfigLookup |
| L16.6 | ပေးထားတဲ့ patch ကို `patch -p1 < x.patch` (`--dry-run` ဦး၊ **Beyond book**) | A | PatchApply |
| L16.7 | `make distclean` | A | autogenerated file ဖျက် |

- **Quiz:** ၁၆ ခု — header မရှိ error ကို ဘယ်လိုဖြေ၊ `-p0` vs `-p1`၊ `CPPFLAGS` vs `CFLAGS`၊ `make clean` vs `distclean`
- **Preserve:** `make install` ကို system-wide မလုပ်ခင် `-n`၊ absolute-path archive ဆိုလျှင် ဖျက်ပစ်ရန် သတိ၊ `/usr/local` ကို distro package မထိ

---

### Chapter 17 — Virtualization

- **Source map:** 17.1–17.3
- **Must-cover:**
  - "virtual" ဆိုတာ (intermediary)၊ system virtual machine vs emulator
  - Hypervisor: type 1 vs type 2, guest vs host (VirtualBox, Xen)
  - Hardware in VM: strict hardware VM, paravirtualization (`/dev/xvd*`), CPU modes: trap-and-emulate, VT-x/AMD-V
  - Uses of VMs / drawbacks
  - Containers: chroot jail, rlimit, OS-level virtualization, "one kernel only"၊ features (cgroups, namespaces, filesystem, network, process isolation)
  - Docker vs Podman (daemon, rootless)
  - Docker example: Dockerfile (`FROM RUN CMD`), `docker build` (intermediate images/containers), `docker images`, `docker run -it`, PID namespace, overlay filesystem (lowerdir/upperdir/workdir), network namespace + veth + bridge `docker0` + NAT, `docker ps -a`, `docker rm`/`rmi`, `--rm`, process model (reaping, `--init`, supervisord)
  - LXC/LXD, Kubernetes (ဘာကြောင့်လိုလဲ)၊ container pitfalls (storage, resources, data, web-server bias, bloat, versioning/`latest`, trust)
  - Runtime-based virtualization: Python `venv`
- **3D (Hero ×2):**
  1. `VmVsContainer3D` — ဘေးချင်းယှဉ်: VM (Hardware → Hypervisor → Guest kernel ×N → App) vs Container (Hardware → single Kernel → namespaces/cgroups ပိုင်းခြား → App ×N)။ User ပြောတဲ့ "virtualization 3D" ရဲ့ အဓိက scene
  2. `OverlayLayers3D` — lowerdir (image layer ၃ ခု) ပေါ် upperdir (container ပြောင်းလဲမှု) ထပ်၊ file ပြင်ရင် copy up ဖြစ်ပုံ **[copy-up အသေးစိတ် Beyond book]**
- **2D scenes:** `TrapAndEmulate` (guest kernel ရဲ့ restricted instruction → hypervisor ဖမ်း → emulate)၊ `DockerBuildSteps` (Dockerfile တစ်ကြောင်းချင်း → intermediate container → image layer)၊ `BridgeNetwork` (docker0 ↔ veth ↔ container eth0 + NAT; ကိုယ်ပိုင် ဒီဇိုင်း)၊ `PidNamespace` (container ထဲ PID 1 vs host PID)၊ `ProcessReaping`၊ `VenvIsolation`
- **Labs:**

| Lab | Commands | Tier | Animation after run |
|---|---|---|---|
| L17.1 | Dockerfile (alpine + bash) → `docker build -t hlw_test .` | B (docker) | DockerBuildSteps |
| L17.2 | `docker run -it hlw_test` → `ps aux`, `mount \| head -3` | B | PidNamespace + OverlayLayers3D |
| L17.3 | host မှ `ps aux \| grep bash` → container process ကို host မှာ ရှာ | B | same process, 2 PID views |
| L17.4 | `docker ps -a; docker images; docker rm; docker rmi` | B | exited container/dangling image |
| L17.5 | `ip addr` (host docker0) + container ထဲ `ip addr` | B | BridgeNetwork |
| L17.6 | `unshare --pid --fork --mount-proc bash` → `ps aux` (**Beyond book:** Docker မပါ namespace တိုက်ရိုက်) | B | PidNamespace (raw) |
| L17.7 | `python3 -m venv test-venv; . test-venv/bin/activate; which python; deactivate` | A | VenvIsolation |
| L17.8 | VM type-1/hypervisor တွေ | C | simulated only (nested virtualization မလုပ်) |

- **Quiz:** ၂၄ ခု — type 1 vs 2၊ container က kernel အသစ်ပါသလား (spot-the-bug)၊ image vs container ကွာခြားချက်၊ overlay ရဲ့ layer ဘယ်ဟာက ဘာ၊ `latest` tag ပြဿနာ၊ venv ကို ဘာကြောင့် source လုပ်ရ
- **Preserve:** "container တစ်ခုချင်းစီမှာ kernel တစ်ခုမဟုတ်၊ host kernel တစ်ခုတည်း"၊ `-it` မပါရင် shell ချက်ချင်းပိတ်၊ exited container စုပုံမှုနဲ့ disk ပြည့်ခြင်း

---

## 11. Definition of Done (အခန်းတစ်ခု ပြီးဆုံးခြင်း)

အခန်းတစ်ခုကို အားလုံးမှန်မှ merge:

- [ ] `checklist.json` ရှိ section အားလုံး concept နဲ့ ချိတ် (`check-coverage` ✓)
- [ ] Source map ရဲ့ `TODO(owner): reconcile` ကို checklist နဲ့ ဖြေရှင်းပြီး (§0)
- [ ] Concept တိုင်းမှာ `summaryMy` (ကိုယ်စကား) + `mustKeep` ပါ၊ စာအုပ်စာသား မကူး (R2)
- [ ] စာအုပ်ရဲ့ WARNING တိုင်း `<Warning>` အဖြစ် ပါ
- [ ] `chapter.meta.json` ပါ၊ `threeD.tier`/`rationale` ရေးပြီး §9 table နဲ့ ကိုက်
- [ ] 3D scene (Hero သို့ Reuse) + 2D fallback + text description (Chapter 0 က ကင်းလွတ်)
- [ ] 2D animation ≥ ၃ scene (အခန်းရဲ့ အဓိက လုပ်ငန်းစဉ်တိုင်း) (Chapter 0 က ကင်းလွတ်)
- [ ] `content.mdx` က စာအုပ် section flow အတိုင်း ရေးထားပြီး author ရဲ့ core value/mental model/why/warning/nuance မပျောက် (မလိုအပ်ဘဲ over-compact မလုပ်)၊ section အဓိက concept တွေကို 2D/3D graphic/diagram/animation နဲ့ ချိတ်ရှင်းထား
- [ ] Explanation ထဲတွင် key section/concept တိုင်းအတွက် inline picture/diagram (SVG/figure) သို့မဟုတ် inline 2D/3D step-animation ပါပြီး စာသားနဲ့ state change ကို တိုက်ရိုက်ချိတ်ရှင်းထား (scene-anchor/link သာ မလုံလောက်) (R11)
- [ ] Visuals များကို သီးခြား tab မခွဲဘဲ သက်ဆိုင်ရာ explanation section အောက်တွင် embed လုပ်ထား (narrative flow) (R12)
- [ ] Scene တိုင်းက registry ထဲ register ပြီး `supportsPhases` ကို lab `animation.phases` နဲ့ cross-check ✓ (`validate-content`)
- [ ] Lab တိုင်းမှာ: tier, requires, risk, predictPromptMy, expect, traceId, animation.phases
- [ ] Lab step တိုင်းက command run ပြီးနောက် animation ပါ၊ `verifyWith` ရှိ
- [ ] System file ပြင်တဲ့ lab တိုင်းမှာ backup + restore/cleanup ပါ (R5)
- [ ] Break-it step ≥ ၁ ခု/lab (အသင့်တော်ရင်)
- [ ] Expected output များက VM run ကနေ (`capturedOn` ပါ)၊ စာအုပ်ကမကူး (R8)
- [ ] Quiz အရေအတွက် §10 အတိုင်း၊ `distractorWhyMy` ပါ၊ output-interpret ≥ ၂၊ `deep` ကို ခွဲထား
- [ ] Beyond book badge မှန်ကန်စွာ ထည့်
- [ ] `prefers-reduced-motion` + keyboard control စမ်း
- [ ] Mobile မှာ 3D auto-downgrade စမ်း
- [ ] `npm run test:content` + `npm run build` ✓၊ Playwright smoke ✓
- [ ] Owner က VM မှာ lab အားလုံး လက်တွေ့ run ပြီး expect မှန်ကြောင်း စစ် (Tier C ကို simulated အဖြစ် ထင်ရှားစွာ မှတ်)

---

## 12. Build Order (Roadmap)

| Phase | လုပ်ငန်း | ထွက်ရှိမှု |
|---|---|---|
| 0 | Vite + React + TS + MDX skeleton၊ HashRouter၊ GitHub Actions deploy၊ `.gitignore` (`source/`) | Site တက်လာ (အခန်းအလွတ်) |
| 1 | Schemas (§5) + `check-coverage` + `validate-content` + scene registry + StepPlayer + TermTooltip | Engine အခြေခံ |
| 2 | Ch 4 အပြည့်အစုံ (MountTheater + DiskAnatomy3D + LvmPool3D + labs + quiz) + lab preflight | Gold standard template |
| 3 | StraceImporter (Level 2 lab animation) — Ch 4 mount trace နဲ့ စမ်း | Real-trace replay |
| 4 | Ch 1, Ch 3 (KernelStackScene, DriverStack3D) | Foundation |
| 5 | Ch 2 | Commands/FHS |
| 6 | Ch 5 → 8 | Boot → user space → config → processes |
| 7 | Ch 9 → 10 | Networking (netns labs) |
| 8 | Ch 11 → 13 | Scripts, sharing, environments |
| 9 | Ch 14 → 17 | Desktop, dev tools, build, virtualization |
| 10 | Polish: spaced-repetition review page, progress export, a11y audit | Release |

**Agent အလုပ်လုပ်ပုံ:**
1. အခန်းတစ်ခုကို စခင် `checklist.json` ကို အရင်ထုတ် (Owner ရဲ့ TOC ကနေ)၊ source map ကို ညှိ (§0)။
2. Content → concepts → traces → scenes → labs → quiz အစီအစဉ်။ Engine ပြန်မရေး၊ data ရေး။
3. အခန်းတစ်ခုလျှင် commit/PR တစ်ခု။ DoD (§11) မပြည့်ရင် draft label နဲ့သာ၊ "ပြီး" မမှတ်ရ။
4. မသေချာတဲ့ စာအုပ်အချက်ကို ခန့်မှန်းမရေးရ — `TODO(owner): confirm with book §x.y` မှတ်ထားပြီး Owner ကို မေး။
5. VM-specific output ကို မကြိုရေးရ — Owner ကို command run ခိုင်းပြီး paste လုပ်စေ။

---

## 13. Deploy

```yaml
# .github/workflows/deploy.yml
# main branch သို့ push တိုင်း build ပြီး GitHub Pages သို့ တင်
# check-coverage က fail ရင် deploy မဖြစ်စေ — "ဘာမှ မကျန်စေရ" (R1) ကို CI က အာမခံ

name: Deploy
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run test:content   # schema + coverage + cross-reference
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages }
    steps:
      - uses: actions/deploy-pages@v4
```

```ts
// vite.config.ts
// GitHub Pages က /<repo-name>/ အောက်မှာ host လုပ်လို့ base ကို repo နာမည်နဲ့ ကိုက်ရမယ်
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";

export default defineConfig({
  base: "/how-linux-works-study/",   // repo နာမည်အတိုင်း ပြင်
  plugins: [mdx(), react()],
});
```

---

## 14. Owner (Kio) ကို မေးစရာများ — Agent မစခင် အဖြေယူရန်

1. **VM tier:** ကိုယ့် VM မှာ `losetup`, `systemctl`, `ip netns`, `strace`, root ရလား? → lab-preflight ပထမဆုံး run ပြီး ရလဒ်ပေး။ မရတဲ့ lab တွေက simulated-only ဖြစ်မယ်။
2. **Repo နာမည်:** GitHub repo နာမည် (vite `base` အတွက်)။
3. **စာအုပ် PDF:** `source/` ထဲထည့်ပြီး commit မလုပ်ပါနဲ့။ (public repo အတွက် copyright)
4. **3D tier မူဝါဒ (§9):** Hero 3D ကို အခန်း 1, 3, 4, 6, 8, 9, 10, 14, 15, 17 အတွက် အသစ်ရေးပြီး၊ Ch 2 က Hero-lite၊ Ch 7/11 က Reuse + new small၊ Ch 5, 12, 13, 16 က Reuse — သဘောတူလား?
5. **Quiz အရေအတွက် (§10):** လုံလောက်/များလွန်း?
6. **စာအုပ် edition:** 3rd Edition (2021) ကို သုံးနေသလား? **TOC ကို paste လုပ်ပေးပါ** (Chapter 0–17 ရဲ့ section ခေါင်းစဉ်အားလုံး) — Agent က `checklist.json` ကို အဲဒီကနေ ထုတ်မယ်၊ §0 ရဲ့ unverified အချက်တွေကို ညှိမယ်။
7. **VM distro:** Ubuntu (Debian family) လား၊ Fedora/RHEL family လား? Package name (apt vs dnf) နဲ့ expected output ကွာလို့ `capturedOn` ကို ဒီအတိုင်း မှတ်မယ်။
8. **Docker:** VM မှာ Docker/Podman install ရှိလား? (Ch 17 Lab တွေ Tier B)
