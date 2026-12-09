import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const GoCh00 = lazy(() => import("./go-book/ch00.mdx"));
const GoCh01 = lazy(() => import("./go-book/ch01.mdx"));
const GoCh02 = lazy(() => import("./go-book/ch02.mdx"));
const GoCh03 = lazy(() => import("./go-book/ch03.mdx"));
const GoCh04 = lazy(() => import("./go-book/ch04.mdx"));
const GoCh05 = lazy(() => import("./go-book/ch05.mdx"));
const GoCh06 = lazy(() => import("./go-book/ch06.mdx"));
const GoCh07 = lazy(() => import("./go-book/ch07.mdx"));
const GoCh08 = lazy(() => import("./go-book/ch08.mdx"));
const GoCh09 = lazy(() => import("./go-book/ch09.mdx"));
const GoCh10 = lazy(() => import("./go-book/ch10.mdx"));
const GoCh11 = lazy(() => import("./go-book/ch11.mdx"));
const GoCh12 = lazy(() => import("./go-book/ch12.mdx"));
const GoCh13 = lazy(() => import("./go-book/ch13.mdx"));
const GoCh14 = lazy(() => import("./go-book/ch14.mdx"));
const GoCh15 = lazy(() => import("./go-book/ch15.mdx"));
const GoCh16 = lazy(() => import("./go-book/ch16.mdx"));
const GoCh17 = lazy(() => import("./go-book/ch17.mdx"));
const GoCh18 = lazy(() => import("./go-book/ch18.mdx"));
const GoCh19 = lazy(() => import("./go-book/ch19.mdx"));

const GO_CORE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Part 1: Go Core (Ch 1–12)",
    tag: "GO 1.24",
    tagTone: "accent",
    heading: "Single Binary · Zero Values · Slices/Maps · Interfaces · Errors · Goroutines · Testing",
    bodyMy: "Go သည် ရိုးရှင်းမှု (Simplicity), ထင်ရှားစွာ error ကိုင်တွယ်မှု (`if err != nil`), နှင့် language-level Concurrency (**Goroutine** + **Channel**) ဟူသော မူ ၃ ချက်ပေါ် တည်ဆောက်ထားသည်။",
    kpis: [{ label: "Part 1", value: "Ch 1–12 (Core)" }, { label: "Toolchain", value: "go fmt · vet · test -race", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Framework မလိုဘဲ standard library ဖြင့် production HTTP server, JSON, slog, နှင့် testing အပြည့်အစုံ ရေးနိုင်သည်" }],
  },
  {
    shortLabel: "2. Part 2: Tasks API (Ch 13–18)",
    tag: "BACKEND",
    tagTone: "ok",
    heading: "net/http (1.22+) → Middleware Chain → Store Interface → pgxpool Postgres → Distroless Docker",
    bodyMy: "`cmd/api/main.go` (wiring) → `internal/httpapi` (JSON/Middleware) → `task.Store` interface → `PGStore` (`pgxpool`) / `MemStore` (`httptest`) ဖြင့် Clean Architecture REST API တည်ဆောက်သည်။",
    kpis: [{ label: "Part 2", value: "Ch 13–18 (Backend)", tone: "ok" }, { label: "Binary", value: "CGO_ENABLED=0 Static" }],
    diffs: [{ kind: "mod", symbol: "~", text: "`RequestID → Logging → Recover → mux` middleware chain နှင့် `SIGTERM` Graceful Shutdown ပါဝင်သည်" }],
  },
  {
    shortLabel: "3. Supplementary: Ch 19 Clean Go",
    tag: "SUPPLEMENTARY",
    tagTone: "accent",
    heading: "Idiomatic Naming · Early Returns · Contextual Interfaces · Goroutine Ownership · Refactoring Lab",
    bodyMy: "မူရင်း Go 1.24 manuscript (Ch 1–18) အပေါ် ထပ်ဆောင်းဖြည့်စွက်ထားသော Supplementary Chapter 19 တွင် Clean Code trade-offs, `-race` detector scope နှင့် behavior-preserving refactoring ကို လက်တွေ့လေ့ကျင့်မည်။",
    kpis: [{ label: "Supplementary", value: "Ch 19 (Clean Go)", tone: "accent" }, { label: "Verify", value: "gofmt · vet · -race" }],
    diffs: [{ kind: "add", symbol: "+", text: "Rules များကို dogmatism အဖြစ်မဟုတ်ဘဲ production trade-off + refactoring test suite ဖြင့် စစ်ဆေးသည်" }],
  },
];

function GoBookRoadmapDiagram() {
  return (
    <DiagramStage
      title="GoBookRoadmapDiagram — Core Go (Ch 1–18) နှင့် Supplementary Clean Go (Ch 19)"
      sectionRef="GO.0"
      steps={GO_CORE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Go course Core Ch 1-18 and Supplementary Ch 19 roadmap">
          {[
            { t: "1. Core & Types", s: "Ch 1–5 · Slice/Struct", x: 10, hi: step === 0 },
            { t: "2. Interface/Err", s: "Ch 6–8 · %w · internal/", x: 160, hi: step === 0 },
            { t: "3. Concur/Test", s: "Ch 9–12 · -race · b.Loop", x: 310, hi: step === 0 },
            { t: "4. Tasks API", s: "Ch 13–18 · pgx · Docker", x: 460, hi: step === 1 },
            { t: "5. Clean Go", s: "Ch 19 · Supplementary", x: 610, hi: step === 2 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="138" height="92" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="69" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="69" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 4 ? <line x1="138" y1="46" x2="150" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const SLICE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Slice Header (ptr, len, cap)",
    tag: "SHARED ARRAY",
    tagTone: "accent",
    heading: "Slice = 3-Word Header (ptr, len, cap) Pointing to an Underlying Array",
    bodyMy: "Go သည် pass-by-value ဖြစ်သော်လည်း **Slice** ကို `s[1:3]` ဖြတ်လျှင် underlying array ကို မျှဝေထား၍ element ပြင်လျှင် မူရင်း slice ပါ ပြောင်းသွားသည်။ `append` လုပ်ချိန် `cap` မကျော်သေးလျှင် မူရင်း array ကို overwrite လုပ်နိုင်၍ `s[low:high:max]` ဖြင့် ကာကွယ်ရသည်။",
    kpis: [{ label: "Header", value: "ptr · len · cap" }, { label: "Safe Cap", value: "s[low:high:max]", tone: "accent" }],
    diffs: [{ kind: "err", symbol: "!", text: "JSON ထုတ်ချိန် `var nilS []int` က `null` ဖြစ်ပြီး `[]int{}` က `[]` ဖြစ်သည် (frontend `.map()` crash ရှောင်ရန် `make([]T, 0, n)` သုံးပါ)" }],
  },
];

function GoSliceDiagram() {
  return (
    <DiagramStage
      title="GoSliceDiagram — Slice Header (ptr, len, cap) & Underlying Array Sharing"
      sectionRef="GO.4"
      steps={SLICE_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 185" role="img" aria-label="Go slice header pointing to underlying array">
          <g transform="translate(30, 36)">
            <rect width="190" height="110" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
            <text x="95" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">Slice Header (copy)</text>
            <text x="95" y="58" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--accent)">ptr ─────────▶</text>
            <text x="95" y="80" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">len = 2 · cap = 4</text>
            <text x="95" y="100" textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">s[1:3] (or s[1:3:3])</text>
          </g>
          <line x1="220" y1="90" x2="290" y2="90" stroke="var(--accent)" strokeWidth="2" />
          {[10, 20, 30, 40, 50].map((v, i) => (
            <g key={v} transform={`translate(${295 + i * 86}, 54)`}>
              <rect width="78" height="72" rx="6" fill="var(--bg-2)" stroke={i === 1 || i === 2 ? "var(--accent)" : "var(--line)"} strokeWidth={i === 1 || i === 2 ? 2 : 1} />
              <text x="39" y="32" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fontWeight="700" fill="var(--fg)">{v}</text>
              <text x="39" y="56" textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">idx {i}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const BACKEND_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Clean Architecture Wiring",
    tag: "TASKS API",
    tagTone: "ok",
    heading: "Request → RequestID → Logging → Recover → ServeMux → Store Interface → pgxpool / MemStore",
    bodyMy: "`httpapi` package သည် Postgres ကို မသိဘဲ `task.Store` interface ကိုသာ သိသည်။ ထို့ကြောင့် `httptest.NewServer` တွင် database မလိုဘဲ `MemStore` ဖြင့် handler/middleware အားလုံးကို milliseconds အတွင်း test လုပ်နိုင်သည်။",
    kpis: [{ label: "Chain Order", value: "ReqID → Log → Recov", tone: "ok" }, { label: "SQL Safety", value: "$1 Parameterized" }],
    diffs: [{ kind: "add", symbol: "+", text: "Handler panic ဖြစ်လျှင် Recover က JSON 500 ပြန်ပေးပြီး အပြင်ဘက် Logging က ထို 500 + request_id ကို မှတ်တမ်းတင်နိုင်သည်" }],
  },
];

function GoTasksApiDiagram() {
  return (
    <DiagramStage
      title="GoTasksApiDiagram — Tasks API Middleware Chain, Store Interface & Graceful Shutdown"
      sectionRef="GO.15"
      steps={BACKEND_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Go Tasks API middleware chain and Store interface">
          {[
            { t: "1. RequestID", s: "X-Request-ID + ctx", x: 20 },
            { t: "2. Logging (slog)", s: "statusRecorder JSON", x: 205 },
            { t: "3. Recover + Mux", s: "panic→500 · readJSON", x: 390 },
            { t: "4. task.Store", s: "PGStore | MemStore", x: 575 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="82" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--accent)">{b.s}</text>
              {i < 3 ? <line x1="165" y1="46" x2="185" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const GO_CONCUR_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Bounded Worker Pool",
    tag: "CONCURRENCY",
    tagTone: "accent",
    heading: "Producer → Buffered jobs Channel → Fixed N Workers (WaitGroup) → results",
    bodyMy: "Item 10,000 ခုအတွက် goroutine 10,000 မဖွင့်ဘဲ fixed worker count N ဖြင့် bounded concurrency ထိန်းပြီး sender ကသာ `close(jobs)` လုပ်၍ workers များကို သန့်ရှင်းစွာ ရပ်စေသည်။",
    kpis: [{ label: "Workers", value: "Bounded N", tone: "accent" }, { label: "Close Rule", value: "Sender Only" }],
    diffs: [{ kind: "add", symbol: "+", text: "`wg.Add(1)` ကို `go func()` မစခင် အမြဲခေါ်ပြီး အတွင်းမှာ `defer wg.Done()` ထားပါ" }],
  },
  {
    shortLabel: "2. Context Cancel & -race",
    tag: "SAFE EXIT",
    tagTone: "ok",
    heading: "select { case <-ctx.Done(): return } + Mutex/atomic + go test -race",
    bodyMy: "Client disconnect သို့ timeout ဖြစ်လျှင် `<-ctx.Done()` ဖြင့် goroutine ချက်ချင်း ထွက်စေပြီး shared state ကို `sync.Mutex` ဖြင့် ကာကွယ်ကာ `go test -race` ဖြင့် concurrent paths များကို exercise လုပ်စစ်ဆေးပါ။",
    kpis: [{ label: "Exit Path", value: "ctx.Done() / close", tone: "ok" }, { label: "Detector", value: "Dynamic -race" }],
    diffs: [{ kind: "err", symbol: "!", text: "`go test -race` သည် execute ဖြစ်သော concurrent paths များတွင်သာ race ဖမ်းနိုင်၍ concurrent test cases များ ရေးရသည်" }],
  },
];

function GoConcurrencyContextDiagram() {
  return (
    <DiagramStage
      title="GoConcurrencyContextDiagram — Bounded Worker Pool, select + ctx.Done() & Race Safety"
      sectionRef="GO.10"
      steps={GO_CONCUR_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Go bounded worker pool with context cancellation and waitgroup">
          {[
            { t: "1. jobs chan", s: "Sender closes ch", x: 20, hi: step === 0 },
            { t: "2. N Workers", s: "wg.Add + defer Done", x: 205, hi: step === 0 },
            { t: "3. select + ctx", s: "<-ctx.Done() exit", x: 390, hi: step === 1 },
            { t: "4. Mutex & -race", s: "No Data Race/Leak", x: 575, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="165" height="90" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="62" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="45" x2="185" y2="45" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

export const GO_COURSE: CourseTrack = {
  id: "go",
  number: "09",
  slug: "go",
  titleEn: "Go — အခြေခံမှ Backend အထိ (Core Ch 1–18 + Supplementary Ch 19)",
  titleMy: "Core Course (Part 1: Go 1.24 အခြေခံ Ch 1–12 & Part 2: Tasks REST API + pgx + Docker Ch 13–18) + Supplementary Ch 19: Clean Code & Idiomatic Go",
  referenceBook: "Go လေ့လာရန် စာအုပ် — အခြေခံမှ Backend အထိ (Core Ch 1–18, Go 1.24) + Supplementary Ch 19 (Clean Code & Idiomatic Go)",
  subtitleMy: "Core Chapters 1–18 တွင် Python နှင့် Rust တို့ဖြင့် နှိုင်းယှဉ်ရှင်းပြထားသော Go 1.24 အခြေခံမှ Framework မသုံးဘဲ `net/http` + `pgx` + `slog` + Graceful Shutdown + Distroless Docker Backend အထိ အပြည့်အစုံပါဝင်ပြီး၊ Supplementary Chapter 19 တွင် Clean Code & Idiomatic Go Best Practices ကို ထပ်ဆောင်းသင်ယူနိုင်သည်။",
  modules: [
    // ── INTRO ──
    {
      id: "go-m0",
      code: "GO.0",
      level: "Beginner",
      titleEn: "Intro: ဒီစာအုပ်ကို ဘယ်လို အသုံးပြုမလဲ (Go 1.24 Roadmap)",
      titleMy: "Part 1 (Go အခြေခံ အခန်း 1–12) နှင့် Part 2 (Backend Tasks API အခန်း 13–18) လမ်းညွှန်",
      summaryMy: "Go 1.24 ကို အခြေခံမှ Production Backend Tasks API အထိ Python နှင့် Rust နှိုင်းယှဉ်ချက်များ၊ လက်တွေ့ run ပြီးသား code output များ၊ နှင့် လေ့ကျင့်ခန်းများဖြင့် အပြည့်အစုံ လေ့လာရန် စာအုပ်မိတ်ဆက်။",
      diagram: () => <GoBookRoadmapDiagram />,
      contentMdx: GoCh00,
      deepDiveMy: [],
      keyPointsMy: [],
    },
    // ── PART 1: Go အခြေခံ (Chapters 1–12) ──
    {
      id: "go-m1",
      code: "GO.1",
      contentMdx: GoCh01,
      level: "Beginner",
      titleEn: "Ch 1: Go ဆိုတာ ဘာလဲ၊ Setup လုပ်ပြီး ပထမ Program",
      titleMy: "Compiled Single Binary, Static Typing + GC, `go mod init`, `gofmt`/`go vet` နှင့် `cmd/` + `internal/` ဖွဲ့စည်းပုံ",
      summaryMy: "Go သည် Google မှ ဖန်တီးသော compiled, statically typed, garbage-collected language ဖြစ်ပြီး Docker နှင့် Kubernetes တို့ကို Go ဖြင့် ရေးထားသည်။ **ရိုးရှင်းမှု**, **ထင်ရှားသော error handling**, နှင့် **built-in concurrency** ဟူသော ဒီဇိုင်းစိတ်ဓာတ် ၃ ခုပေါ် အခြေခံသည်။",
      diagram: () => <GoBookRoadmapDiagram />,
      deepDiveMy: [
        "**Backend အတွက် Go ရွေးရသည့် အကြောင်းရင်း ၄ ချက်:** (1) Single binary (`go build` → dependency မလိုဘဲ Linux server ပေါ် တန်း run), (2) Compile အရမ်းမြန်, (3) ခိုင်မာသော standard library (`net/http`, JSON, testing, `slog`, crypto), (4) **Goroutine** concurrency လွယ်ကူခြင်း။",
        "**All-in-One `go` CLI:** `go run .` (compile+run), `go build -o hello .` (binary ထုတ်), `go fmt ./...` (တစ်မျိုးတည်းသော format စံ — ငြင်းခုံစရာမရှိ), `go vet ./...` (commit မလုပ်ခင် bug စစ်), `go test ./...`, `go mod tidy`။",
        "**တင်းကျပ်သော Compiler:** မသုံးသော variable (`declared and not used`) နှင့် မသုံးသော import (`imported and not used`) ကို warning မဟုတ်ဘဲ **compile error** ပေးသည်။ Auto-semicolon insertion ကြောင့် `{` ကို နောက်တစ်ကြောင်း မဆင်းဘဲ `func main() {` ဟု တစ်ကြောင်းတည်း ရေးရသည်။",
        "**Standard Project Layout:** `go.mod` (Python `pyproject.toml` နှင့်တူ, `venv` မလို), `cmd/server/main.go` (`package main` entrypoint), နှင့် `internal/` (ဤ module အတွင်းမှသာ import ခွင့်ပြုသော compiler-enforced private folder)။",
      ],
      commands: [
        { cmd: "go version && go mod init example.com/hello && go run .", noteMy: "Go 1.24+ စစ်ဆေးခြင်း၊ module စတင်ခြင်း နှင့် program run ခြင်း" },
        { cmd: "go fmt ./... && go vet ./... && go build ./...", noteMy: "Module တစ်ခုလုံး format, static check, နှင့် compile error ရှိမရှိ စစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Go compiles to a single static binary with fast compile times and a rich standard library.",
        "Unused variables and imports are compile errors; `gofmt` enforces one universal code style.",
        "Use `cmd/<app>/main.go` for entrypoints and `internal/` for module-private packages.",
      ],
    },
    {
      id: "go-m2",
      code: "GO.2",
      contentMdx: GoCh02,
      level: "Beginner",
      titleEn: "Ch 2: Variables, Types, Zero Values & Constants",
      titleMy: "`var` vs `:=` Shadowing, Zero Values, Explicit Conversion, UTF-8 Strings (`[]rune`), `iota` & `fmt.Printf` Verbs",
      summaryMy: "Go တွင် uninitialized variable မရှိဘဲ **Zero Value** အလိုအလျောက် ရရှိသည်။ Type conversion ကို ကိုယ်တိုင် explicit ပြောင်းရပြီး UTF-8 string သည် byte sequence ဖြစ်ကြောင်း နားလည်မှ မြန်မာစာ Unicode နှင့် မမှားမည်။",
      deepDiveMy: [
        "**ကြေညာနည်း ၃ မျိုး & Shadowing Gotcha:** `var a int = 5`, `var b = 10`, `c := 15` (function အတွင်း၌သာ သုံးနိုင်)။ `:=` သည် variable အသစ်ကြေညာပြီး `=` သည် ရှိပြီးသားကို ပြောင်းသည်။ Inner `{ }` scope တွင် `v := 2` ဟု ရေးမိလျှင် outer `v` ကို မပြောင်းဘဲ shadowing ဖြစ်သွားတတ်သည်။ မသုံးမည့်တန်ဖိုးကို `_` (blank identifier) ဖြင့် လက်ခံပါ။",
        "**Zero Value (အလွန်အရေးကြီး):** ဂဏန်း (`int`, `float64`) → `0`, `bool` → `false`, `string` → `\"\"`, Pointer/**Slice**/Map/Interface/Func/**Channel** → `nil`။",
        "**Basic Types, Overflow & Explicit Conversion:** `int`, `int64` (IDs/timestamps), `float64`, `byte` (`uint8` alias), `rune` (`int32` Unicode code point alias)။ Fixed-size integer overflow ဖြစ်လျှင် panic မဖြစ်ဘဲ wrap around (`uint8(255)++ → 0`) ဖြစ်သည်။ `int + int64` တိုက်ရိုက်မပေါင်းနိုင် — `int64(n1) + n2` ဟု explicit ပြောင်းရမည်။",
        "**UTF-8 Strings & မြန်မာစာ:** `len(\"မြန်မာ\")` သည် **18 bytes** (6 code points × 3 bytes) ဖြစ်ပြီး code point အရေအတွက်အတွက် `utf8.RuneCountInString(text)` သို့ `len([]rune(text))` (`6`) သုံးရသည်။ `for idx, r := range text` က rune တစ်ခုချင်း ပတ်ပေးသည်။",
        "**`const` + `iota` & `fmt.Printf`:** Go တွင် enum မရှိ၍ `const ( Red Color = iota; Green; Blue )` သုံးသည်။ Debug အတွက် `%+v` (struct fields), `%#v` (Go syntax), `%T` (exact type), `%q` (quoted string) တို့ကို အမြဲသုံးပါ (`go vet` က Printf verb mismatch ကို ဖမ်းပေးသည်)။",
      ],
      warningMy: "Slicing a UTF-8 string by byte index (`text[:2]`) splits mid-character without panicking and produces invalid UTF-8! Convert to `[]rune(text)` first when slicing Unicode text.",
      keyPointsMy: [
        "Every variable starts with a deterministic Zero Value (`0`, `false`, `\"\"`, `nil`).",
        "Go never does implicit numeric conversions — always write `T(value)` explicitly.",
        "`len(str)` counts UTF-8 bytes, not characters; use `[]rune` / `utf8.RuneCountInString` for Unicode.",
      ],
    },
    {
      id: "go-m3",
      code: "GO.3",
      contentMdx: GoCh03,
      level: "Beginner",
      titleEn: "Ch 3: Functions, Control Flow & `defer`",
      titleMy: "Multiple Returns `(value, error)`, Variadic `...int`, `if` Init, Single `for` Loop (Go 1.22+), `switch`, `defer` LIFO & Closures",
      summaryMy: "Go function များသည် `(value, error)` တန်ဖိုး ၂ ခု ပြန်ပေးသော ပုံစံဖြင့် error handling ကို ထင်ရှားစေပြီး၊ `for` keyword တစ်ခုတည်းဖြင့် loop အားလုံးကို ရေးကာ `defer` ဖြင့် cleanup လုပ်သည်။",
      deepDiveMy: [
        "**Functions & `(value, error)`:** Parameter type ကို နာမည်နောက်မှာ ရေးပြီး `return` ကို မဖြစ်မနေ ရေးရသည်။ Multiple return (`func divide(a, b int) (int, error)`) + `if v, err := divide(10, 2); err != nil` သည် Go ၏ အခြေခံအကျဆုံး idiom ဖြစ်သည်။ Variadic `func sum(nums ...int)` ကို `sum(slice...)` ဖြင့် ဖြန့်ပေးနိုင်သည်။",
        "**Control Flow (`if`, `for`, `switch`):** `if` condition သည် strict `bool` သာ လက်ခံသည် (Python truthy/falsy မရှိ)။ `while` မရှိဘဲ `for` တစ်ခုတည်းသာ ရှိသည် (`for i := range 3` Go 1.22+ နှင့် Go 1.22+ per-iteration loop variable fix!)။ `switch` သည် case ပြီးလျှင် auto-break ဖြစ်သည် (`fallthrough` ကို လိုမှသာ explicit ရေးရ)။ `strconv.Itoa(n)` ဖြင့် int → string ပြောင်းပါ (`string(65)` သည် `\"A\"` ဖြစ်သွားမည်!)။",
        "**`defer` ၏ အရေးကြီးဆုံး စည်းမျဉ်း ၂ ခု:** (1) **LIFO** (နောက်ဆုံး defer ထားတာ အရင် run), (2) Arguments များကို `defer` ကြေညာသည့်အချိန်တွင် ချက်ချင်း evaluate လုပ်ပြီးသားဖြစ်သည်။ `defer f.Close()`, `defer mu.Unlock()`, `defer tx.Rollback(ctx)` တို့သည် return သို့ panic ဘယ်လမ်းကြောင်းကထွက်ထွက် အမြဲ run သည်။",
        "**First-Class Functions & Closures:** Functions များကို variable ထဲထည့်၍ outer variable ကို capture လုပ်သော closure (`counter()`, `fib()`) များ ရေးနိုင်သည် (Python `nonlocal` မလို)။",
      ],
      keyPointsMy: [
        "Go functions return `(value, error)` explicitly; `if` conditions must be boolean.",
        "Go 1.22+ fixes loop-variable capture in closures and supports `for i := range n`.",
        "`defer` runs in LIFO order on every exit path and evaluates its arguments immediately.",
      ],
    },
    {
      id: "go-m4",
      code: "GO.4",
      contentMdx: GoCh04,
      level: "Beginner",
      titleEn: "Ch 4: Pointers, Arrays, Slices & Maps",
      titleMy: "Pass-by-Value & Escape Analysis, Slice Header `(ptr, len, cap)` Gotchas, `nil` vs `[]`, `slices` Pkg & Maps Comma-Ok",
      summaryMy: "Go သည် function arguments အားလုံးကို **copy ကူးပေး (pass by value)** သည်။ ဤအချက်ကို နားလည်မှ Pointer, **Slice** header, နှင့် Map ၏ behavior များကို 100% ရှင်းလင်းစွာ သဘောပေါက်မည်။",
      diagram: () => <GoSliceDiagram />,
      deepDiveMy: [
        "**Pointers (`&x`, `*p`) & Escape Analysis:** Pointer arithmetic မရှိ၍ C ထက် လုံခြုံသည်။ Local variable pointer ကို return ပြန်နိုင်သည် (Go compiler **Escape Analysis** က heap ပေါ် အလိုအလျောက် တင်ပေးပြီး GC က ရှင်းပေးသည်)။ **သတိ:** `nil` pointer ကို dereference လုပ်လျှင် runtime panic ဖြစ်၍ `if p != nil` အမြဲစစ်ပါ။",
        "**Arrays vs Slices:** Fixed array `[3]int` သည် assign လုပ်တိုင်း တစ်ခုလုံး copy ကူး၍ သုံးနည်းသည်။ **Slice** (`[]int`) သည် `(ptr, len, cap)` header view ဖြစ်ပြီး `s[1:3]` သည် underlying array ကို မျှဝေထားသည်။ `s = append(s, x)` ရလဒ်ကို အမြဲ ပြန်ထည့်ရမည်။ Capacity sharing overwrite ကို ကာကွယ်ရန် full slice expression `base[:2:2]` သို့ `copy(dst, src)` သုံးပါ။",
        "**`nil` Slice vs Empty Slice (JSON Gotcha):** `var nilS []int` သည် JSON marshal လုပ်လျှင် `null` ဖြစ်ပြီး `[]int{}` / `make([]int, 0, n)` သည် `[]` ဖြစ်သည်။ Frontend crash မဖြစ်စေရန် API list responses တွင် `make([]T, 0, n)` သုံးပါ။",
        "**Maps (`map[K]V`):** မရှိသော key ကို ဖတ်လျှင် zero value ပြန်၍ **`v, ok := m[k]` (comma-ok idiom)** ဖြင့် စစ်ရသည်။ Map iteration order သည် **random** ဖြစ်၍ sorted output လိုလျှင် `slices.Sorted(maps.Keys(m))` (Go 1.23+) သုံးပါ။ `var nilMap map[string]int` ကို ဖတ်၍ရသော်လည်း **ရေးလျှင် panic** (`assignment to entry in nil map`) ဖြစ်သည် — `map[string]int{}` သို့ `make(...)` ဖြင့် အရင်ဖန်တီးပါ။",
      ],
      warningMy: "Writing to a `nil` map (`var m map[string]int; m[\"a\"] = 1`) panics at runtime, and concurrent map writes crash the entire Go program — always initialize maps and protect concurrent access with `sync.Mutex`!",
      keyPointsMy: [
        "Go passes everything by value; slices copy the 3-word header `(ptr, len, cap)` while sharing the array.",
        "Use `v, ok := m[k]` to distinguish missing map keys from zero values; map iteration order is random.",
        "Initialize slices with `make([]T, 0, n)` so empty JSON arrays encode as `[]`, not `null`.",
      ],
    },
    {
      id: "go-m5",
      code: "GO.5",
      contentMdx: GoCh05,
      level: "Intermediate",
      titleEn: "Ch 5: Structs & Methods",
      titleMy: "Value vs Pointer Receivers (`BrokenScale` Gotcha), `NewX()` Constructors, Exported/Unexported, Embedding & `String()`",
      summaryMy: "Go တွင် `class` နှင့် `inheritance` မရှိပါ — `struct` + `method` + **Embedding** (composition) ဖြင့် ပိုမိုရှင်းလင်းသော encapsulation နှင့် domain types များ တည်ဆောက်သည်။",
      deepDiveMy: [
        "**Structs & Constructors:** Field names ဖြင့် အမြဲ init လုပ်ပါ (`User{Name: \"kio\"}`)။ Validation လိုသော struct များအတွက် `NewAccount(owner string, initial int) (*Account, error)` convention သုံးပါ။",
        "**Value `(r T)` vs Pointer `(r *T)` Receiver:** Method အတွင်း struct fields ကို ပြင်လိုလျှင် (သို့ struct ကြီးလျှင်) **pointer receiver `(r *T)`** ကိုသာ သုံးပါ — value receiver ထဲ field ပြင်မိလျှင် copy ကိုသာ ပြင်သွား၍ silent bug (`BrokenScale`) ဖြစ်မည်။ **Rule:** Type တစ်ခု၏ method တစ်ခု pointer receiver ဖြစ်လျှင် ကျန် methods အားလုံးကိုပါ pointer receiver ထားပါ။",
        "**Exported vs Unexported (Compiler-Enforced):** စာလုံးအကြီး (`Balance`) = exported (public), စာလုံးအသေး (`owner`) = unexported (package-private)။ **Part 2 Note:** `encoding/json` သည် **exported (Capital) fields** များကိုသာ ဖတ်/ထုတ်ပေးနိုင်သည်!",
        "**Embedding, `String()` & Map-of-Structs:** `type Dog struct { Animal; Breed string }` သည် composition ဖြစ်ပြီး subtyping မဟုတ်ပါ။ `func (c Color) String() string` ထည့်လျှင် `fmt.Println` က အလိုအလျောက် ခေါ်ပေးသည်။ Map ထဲရှိ struct field ကို တိုက်ရိုက်မပြင်နိုင် (`m[\"a\"].Grade = 2` compile error) — copy ထုတ်ပြင်ပြီး ပြန်ထည့် သို့ `map[string]*User` သုံးပါ။",
      ],
      keyPointsMy: [
        "Use pointer receivers `(r *T)` to mutate struct state, and keep receiver types consistent across a type.",
        "Capitalized identifiers are exported; `encoding/json` ignores unexported lowercase fields.",
        "Prefer composition via struct embedding over class inheritance.",
      ],
    },
    {
      id: "go-m6",
      code: "GO.6",
      contentMdx: GoCh06,
      level: "Intermediate",
      titleEn: "Ch 6: Interfaces & The Nil Interface Gotcha",
      titleMy: "Implicit Satisfaction, `(dynamic type, value)`, `any`/Type Switch, Pointer Method Set, Nil Interface Bug & `io.Reader`/`io.Writer`",
      summaryMy: "Interface သည် Go ၏ အကြီးဆုံး ခွန်အားဖြစ်ပြီး \"ဘယ် struct လဲ\" မကြည့်ဘဲ \"ဘာ methods လုပ်နိုင်လဲ\" ကို compile-time တွင် စစ်ဆေးပေးသည်။",
      deepDiveMy: [
        "**Implicit Satisfaction:** `implements` keyword မလိုဘဲ method signatures ကိုက်ညီရုံဖြင့် interface ကို အလိုအလျောက် implement ဖြစ်သွားသည် (Python duck typing လို flexible ဖြစ်ပြီး compile-time type safe ဖြစ်သည်)။",
        "**`any`, Type Assertion & Type Switch:** `any` (`interface{}`) ထဲမှ value ပြန်ထုတ်ရာတွင် `s, ok := v.(string)` (comma-ok) သို့ `switch x := v.(type)` သုံးပါ (comma-ok မပါဘဲ မှား assert လုပ်လျှင် panic ဖြစ်သည်)။",
        "**Pointer Receiver Method-Set Rule:** `func (c *Counter) Inc()` ရှိလျှင် `*Counter` (`&Counter{}`) ကသာ `Incer` interface ကို satisfy လုပ်ပြီး value `Counter{}` သည် compile error တက်မည်။",
        "**Production Bug — Nil Interface Gotcha:** Interface value သည် `(dynamic type, value)` ၂ ခု သိမ်းထားသည်။ `var e *MyErr` (nil pointer) ကို `error` interface အဖြစ် return ပြန်လိုက်လျှင် `(type=*MyErr, value=nil)` ဖြစ်၍ **`err == nil` သည် `false`** ဖြစ်သွားမည်! **Fix:** အောင်မြင်လျှင် အမြဲ `return nil` ဟု တိုက်ရိုက်ပြန်ပါ။",
        "**Small Stdlib Interfaces & Go Proverbs:** `fmt.Stringer`, `error`, `io.Reader`, `io.Writer` (`http.ResponseWriter` သည် `io.Writer` ဖြစ်သည်)။ **Golden Rules:** Interface ကို သေးသေး (1–3 methods) ထားပါ, **Accept interfaces, return structs**, နှင့် **consumer ဘက်တွင် ကြေညာပါ** (testing mock လွယ်ကူစေရန်)။",
      ],
      warningMy: "Never return a typed nil pointer (`var e *MyErr = nil; return e`) as an `error` interface — `err != nil` will evaluate to `true` in production! Always `return nil` directly.",
      keyPointsMy: [
        "Interfaces are satisfied implicitly at compile time and hold `(dynamic type, value)`.",
        "Keep interfaces small (1–3 methods), accept interfaces, return structs, and define them on the consumer side.",
      ],
    },
    {
      id: "go-m7",
      code: "GO.7",
      contentMdx: GoCh07,
      level: "Intermediate",
      titleEn: "Ch 7: Error Handling (`%w`, `errors.Is`, `errors.As`, `panic`/`recover`)",
      titleMy: "Sentinel Errors, Wrapping with `%w`, Custom Error Types, `errors.Join` & Middleware `recover()`",
      summaryMy: "Go တွင် `try/except` မရှိဘဲ `error` သည် `Error() string` method ပါသော ရိုးရှင်းသည့် interface တစ်ခုသာဖြစ်၍ production တွင် ဘယ် layer မှ ဘာကြောင့် fail ဖြစ်မှန်း ချက်ချင်း ခြေရာခံနိုင်သည်။",
      deepDiveMy: [
        "**Sentinel Errors & `%w` Wrapping:** `var ErrNotFound = errors.New(\"user not found\")` ကို layer တိုင်းတွင် `fmt.Errorf(\"findUser(%d): %w\", id, ErrNotFound)` ဖြင့် context ထပ်ထုပ်ပိုး၍ ပြန်ပေးပါ။ **အရေးကြီး:** Wrap လုပ်ပြီးလျှင် `err == ErrNotFound` သည် `false` ဖြစ်သွား၍ အမြဲ **`errors.Is(err, ErrNotFound)`** ကိုသာ သုံးပါ။",
        "**Custom Error Structs & `errors.As`:** Structured data (ဥပမာ `ValidationError{Field, Msg}`) ထုတ်ယူရန် `var ve *ValidationError; if errors.As(err, &ve)` သုံး၍ HTTP `400` / `404` / `500` status code ခွဲပြောင်းနိုင်သည်။ Multi-error စုပေါင်းရန် `errors.Join(a, b)` သုံးပါ။",
        "**`panic` & `recover` စည်းကမ်း:** File မရှိ, invalid input, network down စသည့် expected failures အတွက် `panic` လုံးဝမသုံးရ (`error` return ပြန်ပါ)။ `recover()` ကို `defer` အတွင်း HTTP top-level middleware (Ch 15) တွင်သာ request တစ်ခု panic ဖြစ်၍ server တစ်ခုလုံး မကျစေရန် သုံးသည်။",
        "**Go Error Hygiene:** Error ကို တစ်ခါပဲ ကိုင်ပါ (log ပြီး ထပ် return မလုပ်ရ — duplicate logs ဖြစ်မည်), lowercase ဖြင့်စပြီး `.` မပိတ်ရ, `_` ဖြင့် လျစ်လျူမရှုရ။",
      ],
      keyPointsMy: [
        "Wrap errors with `fmt.Errorf(\"...: %w\", err)` and always inspect wrapped chains with `errors.Is` / `errors.As`.",
        "Reserve `panic`/`recover` for unrecoverable bugs and top-level HTTP recovery middleware.",
      ],
    },
    {
      id: "go-m8",
      code: "GO.8",
      contentMdx: GoCh08,
      level: "Intermediate",
      titleEn: "Ch 8: Packages, Modules & `internal/` Architecture",
      titleMy: "`package` vs `module`, `cmd/` + `internal/`, `init()` Caution, Zero Import Cycles & `go get`/`go.sum`",
      summaryMy: "Part 2 Backend project တစ်ခုလုံး၏ directory structure (`cmd/api/`, `internal/config/`, `internal/task/`, `internal/httpapi/`) ကို Go toolchain ၏ စည်းမျဉ်းများဖြင့် စနစ်တကျ တည်ဆောက်နည်း။",
      deepDiveMy: [
        "**Package vs Module:** Folder တစ်ခုထဲရှိ `.go` files အားလုံးသည် `package` နာမည်တူရမည်။ Import ကို folder path အလိုက် လုပ်သည်။ `go.mod` ပါသော project တစ်ခုလုံးသည် `module` ဖြစ်သည်။",
        "**Compiler-Enforced `internal/`:** `github.com/kio/tasks/internal/...` အောက်ရှိ packages များကို ထို module အတွင်းမှသာ import လုပ်ခွင့်ရှိပြီး ပြင်ပ module များ import လုပ်လျှင် compile error ပေးသည်။",
        "**Import Cycles & Dependencies:** Package A ↔ B circular import ကို Go compiler က လုံးဝခွင့်မပြုပါ (shared types ခွဲထုတ် သို့ interface ဖြင့် ခြားပါ)။ `go get <pkg>` သည် `go.mod` နှင့် cryptographic checksums ပါသော `go.sum` ကို update လုပ်ပေးပြီး `go mod tidy` က မသုံးသော deps များ ရှင်းပေးသည်။ `init()` ကို မမြင်ရဘဲ run တတ်၍ အလွန်အကျွံ မသုံးဘဲ explicit `NewX()` constructor ကို ဦးစားပေးပါ။",
      ],
      keyPointsMy: [
        "Put backend application packages under `internal/` so Go's toolchain enforces private boundaries.",
        "Import cycles are compile errors; break them with clean package boundaries and interfaces.",
      ],
    },
    {
      id: "go-m9",
      code: "GO.9",
      contentMdx: GoCh09,
      level: "Intermediate",
      titleEn: "Ch 9: Goroutines, WaitGroups & Channels",
      titleMy: "~2KB Goroutines, `sync.WaitGroup`, Unbuffered vs Buffered Channels, `close()` Rules, Worker Pool & Deadlocks",
      summaryMy: "OS thread (~1MB) နှင့် မတူဘဲ **Goroutine** သည် ~2KB သာ စား၍ သိန်းချီ ဖန်တီးနိုင်ပြီး **Channel** ဖြင့် safe communication လုပ်ကာ Worker Pool pattern ဖြင့် bounded concurrency တည်ဆောက်နိုင်သည်။",
      deepDiveMy: [
        "**Goroutines & `sync.WaitGroup`:** `go doWork()` ဖြင့် goroutine စတင်ပြီး `main()` ပြီးသွားလျှင် ကျန် goroutines အားလုံး ချက်ချင်း သေသွားမည်။ ထို့ကြောင့် `wg.Add(1)` (**`go` မစခင် အမြဲခေါ်ပါ!**) + `defer wg.Done()` + `wg.Wait()` ဖြင့် စောင့်ရသည်။",
        "**Channels (`make(chan T)`):** *\"Don't communicate by sharing memory; share memory by communicating.\"* Unbuffered channel သည် sender နှင့် receiver ဆုံမှ ဖြတ်သွားသော sync point ဖြစ်ပြီး Buffered channel (`make(chan int, 10)`) သည် capacity ပြည့်မှ block ဖြစ်သည်။ Function params တွင် directional channels (`jobs <-chan int`, `results chan<- int`) သတ်မှတ်ပါ။",
        "**`close(ch)` & Worker Pool Pattern:** Channel ကို **sender ကသာ `close(ch)` လုပ်ရမည်** (closed channel ထဲ ထပ်ပို့လျှင် panic!)။ `for j := range jobs` သည် channel ပိတ်သည်အထိ ဖတ်ပြီး auto-exit ဖြစ်သည်။ Fixed N workers (e.g. 10 workers for 10,000 emails) ဖြင့် bounded concurrency ထိန်းပါ။",
        "**Deadlocks & Goroutine Leaks:** Wait လုပ်နေသော goroutines အားလုံး ပိတ်မိနေလျှင် runtime က `fatal error: all goroutines are asleep - deadlock!` ပြသည်။ Channel မှာ ထာဝရ စောင့်နေ၍ memory leak မဖြစ်စေရန် အမြဲ exit path (`close` / `context`) ပေးပါ။",
      ],
      keyPointsMy: [
        "Always call `wg.Add(1)` before spawning `go func()` and `defer wg.Done()` inside it.",
        "Only the sender closes a channel; always give goroutines a clean exit path to avoid leaks.",
      ],
    },
    {
      id: "go-m10",
      code: "GO.10",
      contentMdx: GoCh10,
      level: "Advanced",
      titleEn: "Ch 10: `sync`, `select` & `context`",
      titleMy: "Data Races (`go test -race`), `sync.Mutex`/`RWMutex`, `sync/atomic`, `select` Timeouts & `context.Context` 4 Rules",
      summaryMy: "HTTP server သည် request တိုင်းကို goroutine တစ်ခုစီဖြင့် concurrent run ပေး၍ shared state ကို **Mutex** / `atomic` ဖြင့် ကာကွယ်ခြင်းနှင့် `context.Context` ဖြင့် cancellation/deadlines ပို့ခြင်းသည် backend အတွက် မဖြစ်မနေလိုအပ်သည်။",
      diagram: () => <GoConcurrencyContextDiagram />,
      deepDiveMy: [
        "**Race Conditions & Race Detector:** `n++` သည် read → add → write ၃ ဆင့်ဖြစ်၍ concurrent goroutines များ ကြားဝင်လျှင် lost updates ဖြစ်မည်။ CI နှင့် local တွင် အမြဲ `go test -race ./...` run ၍ data races များ ဖမ်းပါ။",
        "**`sync.Mutex`, `RWMutex` & `sync/atomic`:** Struct ထဲ `mu sync.Mutex` ထည့်ပြီး `c.mu.Lock(); defer c.mu.Unlock()` သုံးပါ (**Mutex ပါသော struct ကို copy မလုပ်ရ — pointer receiver သုံးပါ!**)။ Read-heavy workload အတွက် `sync.RWMutex` နှင့် simple counter အတွက် `atomic.Int64` သုံးပါ။",
        "**`select` Multiplexing:** Channel များစွာကို တစ်ပြိုင်နက် စောင့်နိုင်ပြီး `case <-time.After(50*time.Millisecond)` ဖြင့် timeout pattern ရေးနိုင်သည် (`default:` ထည့်လျှင် non-blocking)။",
        "**`context.Context` ဥပဒေသ ၄ ခု:** (1) `ctx context.Context` ကို function ၏ **ပထမ parameter** အမြဲထားပါ, (2) Struct ထဲ မသိမ်းပါနှင့်, (3) `defer cancel()` အမြဲခေါ်ပါ, (4) `context.Value` ကို request ID/auth user ကဲ့သို့ request-scoped data အတွက်သာ သုံးပါ။",
      ],
      keyPointsMy: [
        "Always run `go test -race ./...` in CI; never copy a struct containing a `sync.Mutex`.",
        "Follow the 4 `context.Context` rules: first param, never in structs, `defer cancel()`, request-scoped values only.",
      ],
    },
    {
      id: "go-m11",
      code: "GO.11",
      contentMdx: GoCh11,
      level: "Intermediate",
      titleEn: "Ch 11: Generics (Use Only When Needed)",
      titleMy: "Type Parameters `[T Number]`, `~int` Constraints, `any`/`comparable`/`cmp.Ordered`, Generic `Stack[T]` & Stdlib `slices`/`maps`",
      summaryMy: "Go 1.18+ တွင် Generics ပါဝင်လာသော်လည်း Go community သည် \"လိုမှသုံး\" မူဝါဒကို ကျင့်သုံးသည်။ Stdlib `slices`/`maps` ကို နားလည်ပြီး reusable data structures များတွင်သာ သုံးပါ။",
      deepDiveMy: [
        "**Type Parameters & Constraints:** `type Number interface { ~int | ~int64 | ~float64 }` (`~int` သည် `int` နှင့် `type MyInt int` ကဲ့သို့ underlying `int` types များကိုပါ လက်ခံသည်)။ Type inference ကြောင့် `Sum([]int{1,2,3})` ဟု တိုက်ရိုက်ခေါ်နိုင်သည်။",
        "**Built-in Constraints:** `any`, `comparable` (`==`/`!=` map keys), `cmp.Ordered` (`<`/`>` sorting)။",
        "**Generic Types & Limits:** `type Stack[T any] struct { items []T }` ရေးနိုင်ပြီး methods များတွင် additional type parameter အသစ် (`Map[U any]`) မထည့်နိုင်ပါ။ ကိုယ်ပိုင် `Map`/`Filter` မရေးခင် stdlib `slices` နှင့် `maps` packages ကို အရင်စစ်ပါ။",
      ],
      keyPointsMy: [
        "Use `slices` and `maps` from the standard library before writing custom generic helpers.",
        "Prefer plain loops and small interfaces in backend handlers/services; use generics for reusable containers.",
      ],
    },
    {
      id: "go-m12",
      code: "GO.12",
      contentMdx: GoCh12,
      level: "Intermediate",
      titleEn: "Ch 12: Testing, Table-Driven Tests, Benchmarks & Interface Mocks",
      titleMy: "`_test.go`, Table-Driven Tests + `t.Run`, `-race`/`-cover`, Go 1.24 `b.Loop()` Benchmarks, `t.Helper()` & In-Memory Mocks",
      summaryMy: "Go တွင် `pytest` ကဲ့သို့ external test framework မလိုဘဲ built-in `testing` package နှင့် `go test` ဖြင့် table-driven tests, race detection, coverage, နှင့် benchmarks အားလုံး လုပ်နိုင်သည်။",
      deepDiveMy: [
        "**Table-Driven Tests (`t.Run`):** Test cases များကို `[]struct{ name string; in, want int }` slice ထဲစုထားပြီး `t.Run(tc.name, ...)` subtests ဖြင့် run ခြင်းသည် Go standard ဖြစ်သည်။ Fail message တွင် `input, got, want` ၃ ခုလုံး ထည့်ရေးပါ (`t.Errorf` = fail & continue, `t.Fatalf` = fail & stop)။",
        "**Commands & Practical Coverage:** `go test -v -race -cover ./...`, `go test -run TestAbs`, နှင့် HTML line inspection (`go test -coverprofile=c.out && go tool cover -html=c.out`)။ 70–80% meaningful logic coverage သည် 100% chasing ထက် ပိုတန်ဖိုးရှိသည်။",
        "**Go 1.24 Benchmarks & Interface Mocks:** `for b.Loop() { Abs(-42) }` ဖြင့် optimize မလုပ်ခင် `ns/op` တိုင်းတာပါ။ Helper functions ထဲ `t.Helper()` ထည့်၍ caller line number ပြစေပြီး၊ consumer interface (`task.Store`) ဖြင့် mock library မလိုဘဲ in-memory `MemStore` ထည့် test လုပ်ပါ။",
      ],
      commands: [
        { cmd: "go test -v -race -cover ./... && go test -bench=. -run=^$ ./...", noteMy: "Table-driven tests (-race, coverage) နှင့် Go 1.24 benchmarks run ခြင်း" },
      ],
      keyPointsMy: [
        "Write table-driven tests with `t.Run` and clear `got / want` failure messages.",
        "Use `t.Helper()` in test utilities and small consumer interfaces for zero-dependency mocks.",
      ],
    },

    // ── PART 2: Go နဲ့ Backend — Tasks API (Chapters 13–18) ──
    {
      id: "go-m13",
      code: "GO.13",
      contentMdx: GoCh13,
      level: "Intermediate",
      titleEn: "Ch 13: `net/http` နဲ့ ပထမဆုံး HTTP Server",
      titleMy: "HTTP Status Codes, Go 1.22+ `ServeMux` Method/Path Routing (`{id}`), `http.Handler`, Slowloris Timeouts & 3 Common Mistakes",
      summaryMy: "Part 2 တွင် framework မသုံးဘဲ Go 1.22+ standard library `net/http` ဖြင့် production-grade **Tasks REST API** (`GET/POST/PATCH/DELETE /tasks`) ကို အောက်ခြေမှ တည်ဆောက်မည်။",
      deepDiveMy: [
        "**Go 1.22+ `http.NewServeMux()`:** `mux.HandleFunc(\"GET /users/{id}\", ...)` ဖြင့် HTTP method + path parameter (`r.PathValue(\"id\")`) ကို router library မလိုဘဲ built-in သုံးနိုင်ပြီး wrong method တွင် Go က `405 Method Not Allowed` + `Allow` header အလိုအလျောက် ပြန်ပေးသည်။",
        "**`http.Handler` Interface:** `ServeHTTP(w ResponseWriter, r *Request)` method ရှိသော type တိုင်းသည် `http.Handler` ဖြစ်ပြီး `http.HandlerFunc` adapter ဖြင့် middleware chain တည်ဆောက်နိုင်သည်။",
        "**Production Timeouts (**Slowloris** Defense):** `http.ListenAndServe` တွင် timeout လုံးဝမပါ၍ production တွင် `&http.Server{ Addr, Handler, ReadHeaderTimeout: 5*time.Second, ReadTimeout: 5*time.Second, WriteTimeout: 10*time.Second, IdleTimeout: 60*time.Second }` ကိုသာ အမြဲသုံးပါ။",
        "**အမြဲမှားတတ်သော အချက် ၃ ခု:** (1) Order သည် အမြဲ `w.Header().Set(...)` → `w.WriteHeader(code)` → body ဖြစ်ရမည်, (2) `http.Error(...)` ပြီးလျှင် `return` မမေ့ပါနှင့်, (3) Handlers များ concurrent run ၍ shared variables ကို `Mutex`/`atomic` ဖြင့် ကာကွယ်ပါ။",
      ],
      warningMy: "Never use bare `http.ListenAndServe` in production — without `ReadHeaderTimeout` and `ReadTimeout`, a Slowloris client can exhaust all server connections!",
      keyPointsMy: [
        "Go 1.22+ `ServeMux` supports `METHOD /path/{id}` routing and automatic `405 Method Not Allowed`.",
        "Always configure explicit `http.Server` timeouts and follow `Header → WriteHeader → Body` order.",
      ],
    },
    {
      id: "go-m14",
      code: "GO.14",
      contentMdx: GoCh14,
      level: "Intermediate",
      titleEn: "Ch 14: JSON, Validation & Error → HTTP Status",
      titleMy: "`encoding/json` Struct Tags, Hardened `readJSON` (`MaxBytesReader`, `DisallowUnknownFields`, EOF), `400` vs `422`, `*bool` PATCH & `fail()`",
      summaryMy: "Production API တွင် untrusted JSON request bodies များကို size-bound, unknown-field-reject, နှင့် strict validation (`400` vs `422`) လုပ်ပြီး internal SQL errors များကို client ထံ မပေါက်ကြားအောင် ထိန်းသိမ်းရမည်။",
      deepDiveMy: [
        "**`encoding/json` Tags & Gotchas:** `json:\"age,omitempty\"` သည် zero value `0` ကို ချန်ထားပြီး unexported fields (`password`) ကို JSON က မမြင်ပါ။ `nil` slice သည် `null` ဖြစ်၍ `[]string{}` ထားမှ `[]` ဖြစ်မည်။",
        "**Hardened `readJSON` (3 Security Defenses):** (1) `http.MaxBytesReader(w, r.Body, 1<<20)` (1 MiB body limit), (2) `dec.DisallowUnknownFields()` (unexpected fields like `\"admin\":1` reject), (3) second `dec.Decode(&extra) != io.EOF` check (reject trailing garbage JSON objects), + `errors.As` for `*json.SyntaxError` / `*json.UnmarshalTypeError`။",
        "**`400` vs `422` & PATCH `*bool` Pointer:** Malformed JSON/wrong type = `400 Bad Request`; valid JSON but invalid business rule (`len([]rune(t)) > 200` or empty title) = `422 Unprocessable Entity`။ PATCH တွင် `{}` (not sent) နှင့် `{\"done\":false}` ကို ခွဲခြားနိုင်ရန် **`Done *bool`** pointer field သုံးပါ (`req.Done == nil → 422`)။",
        "**Centralized Domain Error → Status (`fail()`):** `errors.Is(err, task.ErrNotFound)` → `404`; အခြား unexpected errors များကို server **slog** ထဲတွင်သာ full detail log ပြီး client ထံ generic `500 \"internal server error\"` သာ ပြန်ပါ (SQL/stack leak မဖြစ်စေရန်)။",
      ],
      keyPointsMy: [
        "Protect every JSON endpoint with `MaxBytesReader`, `DisallowUnknownFields`, and a trailing `io.EOF` check.",
        "Use `*bool` pointers in PATCH structs to distinguish omitted fields (`nil`) from `false`.",
        "Never leak internal database errors to HTTP clients — log them with `request_id` and return generic 500.",
      ],
    },
    {
      id: "go-m15",
      code: "GO.15",
      contentMdx: GoCh15,
      level: "Advanced",
      titleEn: "Ch 15: Middleware Chain & Request Context",
      titleMy: "`Chain(mux, RequestID, Logging, Recover)`, `statusRecorder` Embedding, `ctxKey struct{}` & Client-Disconnect Cancellation",
      summaryMy: "Handler တိုင်းတွင် logging, request ID, နှင့် panic recovery ထပ်မရေးဘဲ 6-line `Chain` function ဖြင့် composable middleware pipeline တည်ဆောက်နည်း။",
      diagram: () => <GoTasksApiDiagram />,
      deepDiveMy: [
        "**`Middleware` & `Chain` Order:** `type Middleware func(http.Handler) http.Handler`။ `Chain(mux, RequestID, Logging(a.log), Recover(a.log))` တွင် `RequestID` သည် အပြင်ဆုံး (log line တိုင်း ID ပါ) ဖြစ်ပြီး `Recover` သည် `mux` နှင့် အနီးဆုံး (panic ဖြစ်လျှင် JSON 500 ပြန်ပေးပြီး Logging က ထို 500 ကို ဖမ်းမှတ်နိုင်) ဖြစ်ရမည်။",
        "**`RequestID` & Unexported `ctxKey struct{}`:** `crypto/rand` ဖြင့် hex ID ထုတ်၍ `X-Request-ID` response header + `context.WithValue(r.Context(), ctxKey{}, id)` ထဲ ထည့်ပို့ပါ (unexported struct key သည် အခြား package keys နှင့် မတိုက်မိစေ)။",
        "**`statusRecorder` Embedding:** `http.ResponseWriter` တွင် status getter မပါ၍ `type statusRecorder struct { http.ResponseWriter; status int }` ဖြင့် `WriteHeader(code)` ကို override လုပ်ပြီး latency `duration_ms` နှင့်အတူ JSON log ထုတ်သည်။",
        "**Request Context Propagation:** Client connection ပိတ်လိုက်လျှင် `r.Context()` အလိုအလျောက် cancel ဖြစ်သဖြင့် DB queries (`a.store.Create(r.Context(), ...)`) ထဲ ဆက်ပို့ပေးခြင်းဖြင့် မလိုအပ်သော slow queries များကို ချက်ချင်း ရပ်တန့်ပေးသည်။",
      ],
      keyPointsMy: [
        "Order middleware carefully: `RequestID → Logging → Recover → mux`.",
        "Always propagate `r.Context()` downstream to DB and outbound HTTP calls so client disconnects cancel work.",
      ],
    },
    {
      id: "go-m16",
      code: "GO.16",
      contentMdx: GoCh16,
      level: "Advanced",
      titleEn: "Ch 16: PostgreSQL & `pgx/v5` (Parameterized SQL, Pool & Transactions)",
      titleMy: "Why Raw SQL `pgx`, `CHECK` Constraints, `pgxpool` + Startup `Ping`, `$1` SQL Injection Defense & `defer tx.Rollback(ctx)`",
      summaryMy: "ORM reflection overhead မပါဘဲ `pgx/v5` ဖြင့် SQL ကို မျက်စိဖြင့် တိုက်ရိုက်မြင်ရအောင် ရေးသားပြီး `Store` interface ဖြင့် database layer ကို HTTP layer မှ သန့်ရှင်းစွာ ခွဲထုတ်နည်း။",
      deepDiveMy: [
        "**Migrations & Defense-in-Depth Validation:** `migrations/001_create_tasks.sql` တွင် `CHECK (length(title) > 0)` ထည့်ထားခြင်းဖြင့် Go app validation bug ရှိလျှင်ပင် PostgreSQL က invalid data ကို reject လုပ်ပေးသည်။",
        "**`pgxpool.New` + Startup `Ping`:** `pgxpool.Pool` သည် goroutine-safe connection pool ဖြစ်ပြီး lazy connect လုပ်၍ startup တွင် `pool.Ping(ctx)` မဖြစ်မနေ ခေါ်စစ်ပါ။",
        "**SQL Injection Defense (`$1` Placeholders):** User input ကို SQL string နှင့် ဘယ်တော့မှ `+` မပေါင်းရ — `INSERT INTO tasks (title) VALUES ($1) RETURNING id, title, done, created_at` ဖြင့် parameterized query သုံးမှ `x'); DROP TABLE tasks;--` သည် plain text အဖြစ်သာ ဝင်သွားမည်။ `pgx.ErrNoRows` ကို domain `task.ErrNotFound` သို့ ပြောင်းပေး၍ `Delete` တွင် `tag.RowsAffected() == 0` ကို စစ်ပါ။",
        "**Transactions:** `tx, err := pool.Begin(ctx)` ပြီးသည်နှင့် **`defer tx.Rollback(ctx)`** အမြဲထည့်ပါ (`tx.Commit(ctx)` အောင်မြင်သွားလျှင် deferred rollback သည် safe no-op ဖြစ်သည်)။",
      ],
      warningMy: "NEVER concatenate user input into SQL strings (`\"... WHERE id = \" + idStr`) — ALWAYS use `$1, $2` parameterized placeholders with `pgx`!",
      keyPointsMy: [
        "Call `pool.Ping(ctx)` at startup because `pgxpool.New` connects lazily.",
        "Translate driver errors (`pgx.ErrNoRows`) into domain errors (`task.ErrNotFound`) inside the store.",
        "Always pair `pool.Begin(ctx)` with `defer tx.Rollback(ctx)` before calling `tx.Commit(ctx)`.",
      ],
    },
    {
      id: "go-m17",
      code: "GO.17",
      contentMdx: GoCh17,
      level: "Advanced",
      titleEn: "Ch 17: 12-Factor Config, `slog` & Graceful Shutdown",
      titleMy: "Fail-Fast Env Config, `log/slog` JSON to `os.Stdout`, `main() → run()` Defer Pattern & `SIGTERM` Shutdown",
      summaryMy: "Production Go service သည် 12-Factor env config (fail fast), machine-parseable **slog** JSON logs to `stdout`, နှင့် in-flight requests မပြတ်စေသော **Graceful Shutdown** တို့ ပါဝင်ရမည်။",
      deepDiveMy: [
        "**12-Factor Config & Fail Fast:** `DATABASE_URL` ကဲ့သို့ required env var မရှိလျှင် startup မှာတင် `exit=1` ဖြင့် ချက်ချင်း ရပ်ပါ — binary တစ်ခုတည်းကို dev/staging/prod တွင် env vars ပြောင်း၍ run နိုင်ပြီး secrets များ Git ထဲ မဝင်တော့ပါ။",
        "**`log/slog` Structured Logging:** Production တွင် `slog.NewJSONHandler(os.Stdout, nil)` (Loki/CloudWatch/Datadog အတွက်) နှင့် dev တွင် `NewTextHandler` သုံးပါ။ `reqLog := log.With(\"request_id\", id)` နှင့် `slog.LevelVar` runtime level switching သုံးနိုင်သည်။",
        "**`main()` → `run(log) error` Pattern:** `os.Exit(1)` သည် `defer` များကို မ run ပေးဘဲ ချက်ချင်း ထွက်သွားသည်။ `run(log)` ထဲတွင် `defer pool.Close()` ထားပြီး `main()` တွင်သာ `os.Exit(1)` ခေါ်မှ cleanup အားလုံး သေချာ run မည်။",
        "**Graceful Shutdown (`SIGINT`/`SIGTERM`):** `signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)` ဖြင့် signal စောင့်ပြီး, signal ရလျှင် **fresh 10s `shutCtx`** (`context.WithTimeout(context.Background(), 10*time.Second)`) ဖန်တီး၍ `srv.Shutdown(shutCtx)` ခေါ်ကာ `http.ErrServerClosed` ကို normal exit အဖြစ် လက်ခံပါ။",
      ],
      keyPointsMy: [
        "Split `main()` and `run(log) error` so `defer pool.Close()` always executes before `os.Exit(1)`.",
        "Use a fresh timeout context for `srv.Shutdown(shutCtx)` because the signal context is already cancelled.",
      ],
    },
    {
      id: "go-m18",
      code: "GO.18",
      contentMdx: GoCh18,
      level: "Advanced",
      titleEn: "Ch 18: Capstone — Tasks API Assembly, `httptest` & Distroless Docker",
      titleMy: "`MemStore` + `httptest.NewServer`, Multi-Stage `CGO_ENABLED=0` Distroless Dockerfile, Compose `service_healthy`, `Makefile` & Interview Defense",
      summaryMy: "အခန်း 13–17 အားလုံးကို ပေါင်းစည်း၍ `httptest` ဖြင့် DB မလိုဘဲ full HTTP/middleware testing လုပ်ကာ **Distroless** non-root container (~9.8 MB static binary) ဖြင့် production package လုပ်နည်း။",
      deepDiveMy: [
        "**`MemStore` + `httptest` Testing:** `MemStore` (`sync.Mutex` + `map[int64]Task` + sorted `List` returning `make([]Task, 0, len)` for `[]` JSON) ကို `httptest.NewServer(New(task.NewMemStore(), log).Routes())` + `t.Cleanup(srv.Close)` ဖြင့် ချိတ်၍ `POST/GET/PATCH/DELETE`, `405`, နှင့် `TestRecoverMiddleware` (`httptest.NewRecorder`) အားလုံးကို `go test -race -cover ./...` စစ်ဆေးပါ။",
        "**Multi-Stage Distroless Dockerfile:** Stage 1 (`golang:1.24 AS build`): `COPY go.mod go.sum ./ && RUN go mod download` (cache layer!) → `RUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/api ./cmd/api` (~9.8 MB static binary, zero libc dependency) → Stage 2 (`FROM gcr.io/distroless/static-debian12:nonroot`): shell မရှိ, package manager မရှိ, non-root execution! `docker-compose.yml` တွင် Postgres `pg_isready` + `depends_on: condition: service_healthy` ချိတ်ပါ။",
        "**Interview Trade-Off Defense:** Framework မသုံးဘဲ `net/http` (Go 1.22+ routing လုံလောက်), ORM မသုံးဘဲ `pgx` (SQL ကို မျက်စိနဲ့ မြင်ရ — tables များလာလျှင် `sqlc`), `Store` interface (DB မလိုဘဲ test), နှင့် `internal/` boundary တို့၏ **\"ဘာကြောင့်\"** ကို ယုံကြည်ချက်ရှိရှိ ရှင်းပြနိုင်ရမည်။",
      ],
      commands: [
        { cmd: "CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o bin/api ./cmd/api", noteMy: "libc မလိုသော ~9.8 MB stripped static Go binary ထုတ်ခြင်း" },
        { cmd: "go vet ./... && go test -race -cover ./...", noteMy: "CI gate: static vet + data-race detector + coverage စစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Test full HTTP routing, JSON validation, and Recover middleware with `httptest` + `MemStore` and `-race`.",
        "Ship Go services as static `CGO_ENABLED=0` binaries inside `gcr.io/distroless/static-debian12:nonroot`.",
        "Be ready in interviews to explain the trade-offs of `net/http`, `pgx`, `Store` interface, and `internal/`.",
      ],
    },
    {
      id: "go-m19",
      code: "GO.19",
      contentMdx: GoCh19,
      level: "Advanced",
      titleEn: "Ch 19 (Supplementary): Clean Code & Idiomatic Go Best Practices",
      titleMy: "[Supplementary · Beyond Original Manuscript] Naming, Early Returns, Contextual Interface Trade-offs, Error Handling, DI, Goroutine Ownership & -race Scope",
      summaryMy: "မူရင်း 18-chapter Go 1.24 စာအုပ်အပေါ် ထပ်ဆောင်းဖြည့်စွက်ထားသော Supplementary Chapter 19: Go production code ကို ဖတ်ရလွယ်၊ ပြင်ရလွယ်၊ bug ကင်းစေရန် contextual clean-code guidelines နှင့် refactoring lab။",
      deepDiveMy: [],
      keyPointsMy: [
        "Apply Go naming, early returns, and consumer-side interfaces as contextual engineering trade-offs rather than rigid universal laws.",
        "Ensure every goroutine has a clear owner and deterministic exit path (ctx.Done(), closed channel, or WaitGroup).",
        "Remember that `go test -race` is a dynamic detector — it only catches races in code paths executed concurrently during tests.",
      ],
    },
  ],
  traces: [
    {
      id: "trace.go.verify",
      command: "gofmt -l . && go vet ./... && go test -race -cover ./...",
      sectionRef: "GO.12",
      steps: [
        {
          layer: "user",
          whatMy: "Go module တစ်ခုလုံးကို `gofmt` style, `go vet` static bugs (`Printf`, `Mutex` copy, `cancel` leak), နှင့် `go test -race -cover` concurrent data races အားလုံး စစ်ဆေးသည်။",
          whyMy: "Tasks API backend တွင် race conditions နှင့် resource leaks မပါဝင်စေရန်။",
          verifyWith: "go vet ./... && go test -race -cover ./...",
          beyondBook: false,
        },
      ],
    },
    {
      id: "trace.go.refactor",
      command: "gofmt -l . && go vet ./... && go test -race -v ./...",
      sectionRef: "GO.19",
      steps: [
        {
          layer: "user",
          whatMy: "Baseline test suite ကို အရင် run ပြီးနောက် legacy Go code ကို idiomatic naming, early return, `%w` error wrapping, consumer-side interface DI, `defer` cleanup, နှင့် bounded goroutine shutdown တို့ဖြင့် refactor လုပ်သည်။",
          whyMy: "Behavior မပြောင်းဘဲ readability, testability, နှင့် concurrency safety တိုးတက်ကြောင်း automated tests ဖြင့် သက်သေပြရန်။",
          verifyWith: "gofmt -l . && go vet ./... && go test -race -v ./...",
          beyondBook: true,
        },
      ],
    },
  ],
  labs: [
    {
      id: "LGO.1",
      titleMy: "Hardened Go `http.Server` (Slowloris Timeouts) & `readJSON` Validation Lab",
      sectionRefs: ["GO.13", "GO.14"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LGO.1.1",
          titleMy: "Timeout မပါသော `http.ListenAndServe` ကို Explicit `http.Server` Timeouts + `MaxBytesReader` + `DisallowUnknownFields` ဖြင့် Hardening ပြင်ဆင်ပါ",
          setup: "rm -rf /tmp/lt_go_1 && mkdir -p /tmp/lt_go_1 && printf 'package main\\n// http.ListenAndServe(\":8080\", nil)\\n' > /tmp/lt_go_1/main.go",
          command: "cat <<'EOF' > /tmp/lt_go_1/main.go\npackage main\nimport (\"encoding/json\"; \"net/http\"; \"time\")\nfunc newServer(h http.Handler) *http.Server {\n\treturn &http.Server{Addr: \"127.0.0.1:8080\", Handler: h, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 5 * time.Second, WriteTimeout: 10 * time.Second, IdleTimeout: 60 * time.Second}\n}\nfunc readJSON(w http.ResponseWriter, r *http.Request, dst any) error {\n\tr.Body = http.MaxBytesReader(w, r.Body, 1<<20)\n\tdec := json.NewDecoder(r.Body)\n\tdec.DisallowUnknownFields()\n\treturn dec.Decode(dst)\n}\nEOF\ngrep -q 'ReadHeaderTimeout' /tmp/lt_go_1/main.go && grep -q 'MaxBytesReader' /tmp/lt_go_1/main.go && grep -q 'DisallowUnknownFields' /tmp/lt_go_1/main.go && echo 'GO_API_HARDENED_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Go HTTP server တွင် `ReadHeaderTimeout`, `MaxBytesReader`, နှင့် `DisallowUnknownFields` အားလုံး ပါဝင်ကြောင်း `GO_API_HARDENED_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "GO_API_HARDENED_OK", hintMy: "Slowloris timeout နှင့် strict JSON limits ပါဝင်ရမည်။" }],
          gate: {
            validator: "contains:GO_API_HARDENED_OK",
            failHintMy: "Slowloris timeout နှင့် strict JSON limits ပါဝင်ရမည်။",
            passTraceMy: "Gate pass — Go module တစ်ခုလုံးကို `gofmt` style, `go vet` static bugs (`Printf`, `Mutex` copy, `cancel` leak), နှင့် `go test -race -cover` concurrent data races အားလုံး စစ်ဆေးသည်။",
          },
          traceId: "trace.go.verify",
          animation: { scene: "GoHttpMiddleware2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_go_1"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LGO.2",
      titleMy: "Author Multi-Stage Distroless Go Dockerfile (`CGO_ENABLED=0` Static Non-Root)",
      sectionRefs: ["GO.18"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LGO.2.1",
          titleMy: "Tasks API အတွက် Layer-Cached `golang:1.24` Build Stage + `distroless/static-debian12:nonroot` Multi-Stage Dockerfile ရေးသားစစ်ဆေးပါ",
          setup: "rm -rf /tmp/lt_go_2 && mkdir -p /tmp/lt_go_2",
          command: "cat <<'EOF' > /tmp/lt_go_2/Dockerfile\nFROM golang:1.24 AS build\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/api ./cmd/api\nFROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=build /out/api /api\nEXPOSE 8080\nENTRYPOINT [\"/api\"]\nEOF\ngrep -q 'CGO_ENABLED=0' /tmp/lt_go_2/Dockerfile && grep -q 'distroless/static-debian12:nonroot' /tmp/lt_go_2/Dockerfile && echo 'GO_DISTROLESS_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Multi-stage Dockerfile တွင် `CGO_ENABLED=0` static build နှင့် `distroless/static-debian12:nonroot` ပါဝင်ကြောင်း `GO_DISTROLESS_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "GO_DISTROLESS_OK", hintMy: "Static Go binary + distroless nonroot stage ဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:GO_DISTROLESS_OK",
            failHintMy: "Static Go binary + distroless nonroot stage ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Go module တစ်ခုလုံးကို `gofmt` style, `go vet` static bugs (`Printf`, `Mutex` copy, `cancel` leak), နှင့် `go test -race -cover` concurrent data races အားလုံး စစ်ဆေးသည်။",
          },
          traceId: "trace.go.verify",
          animation: { scene: "DockerBuildSteps", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_go_2"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LGO.3",
      titleMy: "Ch 19 Clean Go Refactoring Lab: Naming, Early Returns, %w, Consumer Interface, DI & Goroutine Exit",
      sectionRefs: ["GO.19"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LGO.3.1",
          titleMy: "Baseline tests pass ဖြစ်နေသော intentionally poor Go service ကို Clean Go patterns ဖြင့် refactor လုပ်ပြီး `gofmt`, `go vet`, `go test -race` ဖြင့် behavior မပျက်ကြောင်း သက်သေပြပါ",
          setup: "rm -rf /var/tmp/lt_go_ch19 && mkdir -p /var/tmp/lt_go_ch19 && cd /var/tmp/lt_go_ch19 && go mod init example.com/cleanlab && cat <<'EOF' > service.go\npackage cleanlab\nimport (\"errors\"; \"os\")\nvar GlobalStore = map[string]string{\"t1\": \"ship release\"}\nfunc GetData(id string, auditPath string) (string, error) {\n\tif id != \"\" {\n\t\tf, err := os.OpenFile(auditPath, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0600)\n\t\tif err == nil {\n\t\t\tf.WriteString(id + \"\\n\")\n\t\t\tv, ok := GlobalStore[id]\n\t\t\tif ok {\n\t\t\t\tgo func() { select {} }() // leaked goroutine!\n\t\t\t\tf.Close()\n\t\t\t\treturn v, nil\n\t\t\t} else {\n\t\t\t\tf.Close()\n\t\t\t\treturn \"\", errors.New(\"not found\")\n\t\t\t}\n\t\t} else {\n\t\t\treturn \"\", err\n\t\t}\n\t}\n\treturn \"\", errors.New(\"empty\")\n}\nEOF\ncat <<'EOF' > service_test.go\npackage cleanlab\nimport (\"context\"; \"errors\"; \"path/filepath\"; \"testing\")\nfunc TestServiceBehavior(t *testing.T) {\n\tp := filepath.Join(t.TempDir(), \"audit.log\")\n\tsvc := NewService(MapStore{\"t1\": \"ship release\"}, p)\n\tctx, cancel := context.WithCancel(context.Background())\n\tdefer cancel()\n\tgot, err := svc.TaskTitle(ctx, \"t1\")\n\tif err != nil || got != \"ship release\" { t.Fatalf(\"got (%q, %v), want ship release\", got, err) }\n\tif _, err := svc.TaskTitle(ctx, \"missing\"); !errors.Is(err, ErrNotFound) { t.Fatalf(\"want ErrNotFound, got %v\", err) }\n}\nEOF",
          command: "cd /var/tmp/lt_go_ch19 && cat <<'EOF' > service.go\npackage cleanlab\nimport (\"context\"; \"errors\"; \"fmt\"; \"os\"; \"sync\")\nvar (ErrEmptyID = errors.New(\"empty task id\"); ErrNotFound = errors.New(\"task not found\"))\ntype TaskReader interface { Get(ctx context.Context, id string) (string, bool) }\ntype MapStore map[string]string\nfunc (m MapStore) Get(_ context.Context, id string) (string, bool) { v, ok := m[id]; return v, ok }\ntype Service struct { store TaskReader; auditPath string; wg sync.WaitGroup }\nfunc NewService(store TaskReader, auditPath string) *Service { return &Service{store: store, auditPath: auditPath} }\nfunc (s *Service) TaskTitle(ctx context.Context, id string) (string, error) {\n\tif id == \"\" { return \"\", ErrEmptyID }\n\tif err := ctx.Err(); err != nil { return \"\", fmt.Errorf(\"lookup %s: %w\", id, err) }\n\tf, err := os.OpenFile(s.auditPath, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0600)\n\tif err != nil { return \"\", fmt.Errorf(\"open audit %s: %w\", s.auditPath, err) }\n\tdefer f.Close()\n\tif _, err := f.WriteString(id + \"\\n\"); err != nil { return \"\", fmt.Errorf(\"write audit: %w\", err) }\n\tv, ok := s.store.Get(ctx, id)\n\tif !ok { return \"\", fmt.Errorf(\"task %s: %w\", id, ErrNotFound) }\n\tdone := make(chan struct{})\n\ts.wg.Add(1)\n\tgo func() { defer s.wg.Done(); select { case <-ctx.Done(): case <-done: } }()\n\tclose(done)\n\ts.wg.Wait()\n\treturn v, nil\n}\nEOF\ngofmt -s -w . && test -z \"$(gofmt -l .)\" && go vet ./... && go test -race -v ./... && echo 'GO_CH19_REFACTOR_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Refactor လုပ်ပြီး `gofmt`, `go vet`, နှင့် `go test -race -v ./...` run လျှင် behavior မပျက်ဘဲ `GO_CH19_REFACTOR_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "GO_CH19_REFACTOR_OK", hintMy: "gofmt clean, go vet clean, နှင့် go test -race PASS ဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:GO_CH19_REFACTOR_OK",
            failHintMy: "gofmt clean, go vet clean, နှင့် go test -race PASS ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Baseline test suite ကို အရင် run ပြီးနောက် legacy Go code ကို idiomatic naming, early return, `%w` error wrapping, consumer-side interface DI, `defer` cleanup, နှင့် bounded goroutine shutdown တို့ဖြင့် refactor လုပ်သည်။",
          },
          traceId: "trace.go.refactor",
          animation: { scene: "GoRefactorLifecycle2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_go_ch19"],
          capturedOn: "Rocky Linux 9/10 (Go 1.24)",
          beyondBook: true,
        },
      ],
    },
    {
      id: "LGO.4",
      titleMy: "Bounded Worker Pool, `context` Cancellation & Data Race Fix Lab (`go test -race -bench`)",
      sectionRefs: ["GO.9", "GO.10", "GO.12"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LGO.4.1",
          titleMy: "Data race ရှိသော shared counter ကို `sync.Mutex` + `context` cancellation ပါ bounded worker pool အဖြစ် ပြင်ပြီး `go test -race -v` နှင့် benchmark run စစ်ဆေးပါ",
          setup: "rm -rf /var/tmp/lt_go_4 && mkdir -p /var/tmp/lt_go_4 && cd /var/tmp/lt_go_4 && go mod init example.com/poollab",
          command: "cd /var/tmp/lt_go_4 && cat <<'EOF' > pool.go\npackage poollab\nimport (\"context\"; \"sync\")\nfunc Process(ctx context.Context, workers int, jobs []int) (int, error) {\n\tif workers <= 0 { workers = 1 }\n\tch := make(chan int)\n\tvar (mu sync.Mutex; sum int; wg sync.WaitGroup)\n\tfor range workers {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor {\n\t\t\t\tselect {\n\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\treturn\n\t\t\t\tcase v, ok := <-ch:\n\t\t\t\t\tif !ok { return }\n\t\t\t\t\tmu.Lock(); sum += v; mu.Unlock()\n\t\t\t\t}\n\t\t\t}\n\t\t}()\n\t}\n\tfor _, j := range jobs {\n\t\tselect {\n\t\tcase <-ctx.Done(): close(ch); wg.Wait(); return sum, ctx.Err()\n\t\tcase ch <- j:\n\t\t}\n\t}\n\tclose(ch)\n\twg.Wait()\n\treturn sum, ctx.Err()\n}\nEOF\ncat <<'EOF' > pool_test.go\npackage poollab\nimport (\"context\"; \"testing\")\nfunc TestProcess(t *testing.T) {\n\tgot, err := Process(context.Background(), 4, []int{1, 2, 3, 4, 5})\n\tif err != nil || got != 15 { t.Fatalf(\"got (%d,%v), want 15\", got, err) }\n\tctx, cancel := context.WithCancel(context.Background()); cancel()\n\tif _, err := Process(ctx, 2, []int{1, 2}); err == nil { t.Fatal(\"expected context canceled\") }\n}\nfunc BenchmarkProcess(b *testing.B) {\n\tjobs := []int{1, 2, 3, 4, 5, 6, 7, 8}\n\tfor i := 0; i < b.N; i++ { _, _ = Process(context.Background(), 2, jobs) }\n}\nEOF\ngo vet ./... && go test -race -v -bench=. ./... && echo 'GO_CONCURRENCY_RACE_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Bounded worker pool သည် cancellation စစ်ဆေးချက်အောင်ပြီး `go test -race -v -bench=.` တွင် race မရှိဘဲ `GO_CONCURRENCY_RACE_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "GO_CONCURRENCY_RACE_OK", hintMy: "go vet, go test -race နှင့် benchmark အားလုံး PASS ဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:GO_CONCURRENCY_RACE_OK",
            failHintMy: "go vet, go test -race နှင့် benchmark အားလုံး PASS ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Go module တစ်ခုလုံးကို `gofmt` style, `go vet` static bugs (`Printf`, `Mutex` copy, `cancel` leak), နှင့် `go test -race -cover` concurrent data races အားလုံး စစ်ဆေးသည်။",
          },
          traceId: "trace.go.verify",
          animation: { scene: "GoHttpMiddleware2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_go_4"],
          capturedOn: "Rocky Linux 9/10 (Go 1.24)",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LGO.5",
      titleMy: "HTTP Middleware Chain (`RequestID/Recover`), `httptest` & Parameterized `pgx` SQL Lab",
      sectionRefs: ["GO.15", "GO.16", "GO.17"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LGO.5.1",
          titleMy: "`Recover` middleware panic→500 handler ကို `httptest` ဖြင့် စစ်ဆေးပြီး concatenated SQL query ကို `$1` parameterized SQL အဖြစ် ပြင်ဆင်ပါ",
          setup: "rm -rf /var/tmp/lt_go_5 && mkdir -p /var/tmp/lt_go_5 && cd /var/tmp/lt_go_5 && go mod init example.com/apilab",
          command: "cd /var/tmp/lt_go_5 && cat <<'EOF' > api.go\npackage apilab\nimport \"net/http\"\nconst InsertTaskSQL = \"INSERT INTO tasks (title) VALUES ($1) RETURNING id\"\nfunc Recover(next http.Handler) http.Handler {\n\treturn http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\tdefer func() {\n\t\t\tif recover() != nil { http.Error(w, `{\"error\":\"internal server error\"}`, http.StatusInternalServerError) }\n\t\t}()\n\t\tnext.ServeHTTP(w, r)\n\t})\n}\nEOF\ncat <<'EOF' > api_test.go\npackage apilab\nimport (\"net/http\"; \"net/http/httptest\"; \"strings\"; \"testing\")\nfunc TestRecoverAndSQL(t *testing.T) {\n\tif !strings.Contains(InsertTaskSQL, \"VALUES ($1)\") { t.Fatal(\"SQL must use $1 placeholder\") }\n\th := Recover(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { panic(\"boom\") }))\n\trec := httptest.NewRecorder()\n\th.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, \"/boom\", nil))\n\tif rec.Code != http.StatusInternalServerError { t.Fatalf(\"want 500, got %d\", rec.Code) }\n}\nEOF\ngo vet ./... && go test -race -v ./... && echo 'GO_MIDDLEWARE_SQL_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "`httptest` panic recovery test (500 JSON) နှင့် `$1` parameterized SQL check နှစ်ခုလုံး pass ဖြစ်၍ `GO_MIDDLEWARE_SQL_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "GO_MIDDLEWARE_SQL_OK", hintMy: "Recover middleware 500 test နှင့် $1 SQL placeholder pass ဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:GO_MIDDLEWARE_SQL_OK",
            failHintMy: "Recover middleware 500 test နှင့် $1 SQL placeholder pass ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Go module တစ်ခုလုံးကို `gofmt` style, `go vet` static bugs (`Printf`, `Mutex` copy, `cancel` leak), နှင့် `go test -race -cover` concurrent data races အားလုံး စစ်ဆေးသည်။",
          },
          traceId: "trace.go.verify",
          animation: { scene: "GoHttpMiddleware2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_go_5"],
          capturedOn: "Rocky Linux 9/10 (Go 1.24)",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QGO.1",
      type: "mcq",
      conceptIds: ["go.types.strings-runes"],
      sectionRef: "GO.2",
      promptMy: "Go တွင် `len(\"မြန်မာ\")` သည် `6` မဟုတ်ဘဲ `18` ထွက်ရခြင်း၏ အကြောင်းရင်းနှင့် Unicode code points အရေအတွက် မှန်ကန်စွာ တွက်နည်းမှာ အဘယ်နည်း။",
      options: [
        "`len()` သည် UTF-8 byte အရေအတွက် (6 code points × 3 bytes = 18) ကို ရေတွက်သောကြောင့် — code points အတွက် `utf8.RuneCountInString` သို့ `len([]rune(s))` သုံးရသည်",
        "Go သည် UTF-8 ကို မပံ့ပိုးသောကြောင့်",
        "မြန်မာစာလုံးတစ်လုံးသည် 1 byte သာ ရှိသောကြောင့်",
        "Compiler bug ဖြစ်သောကြောင့်"
      ],
      answer: "`len()` သည် UTF-8 byte အရေအတွက် (6 code points × 3 bytes = 18) ကို ရေတွက်သောကြောင့် — code points အတွက် `utf8.RuneCountInString` သို့ `len([]rune(s))` သုံးရသည်",
      explainMy: "Go string သည် immutable UTF-8 byte sequence ဖြစ်၍ `len()` သည် bytes ကိုသာ ရေတွက်ပြီး `[]rune` / `utf8.RuneCountInString` က Unicode code points ကို ရေတွက်သည်။",
      distractorWhyMy: {
        "Go သည် UTF-8 ကို မပံ့ပိုးသောကြောင့်": "Go source code နှင့် strings အားလုံးသည် native UTF-8 ဖြစ်သည်။",
        "မြန်မာစာလုံးတစ်လုံးသည် 1 byte သာ ရှိသောကြောင့်": "Myanmar Unicode code point တစ်ခုသည် UTF-8 တွင် 3 bytes ယူသည်။",
        "Compiler bug ဖြစ်သောကြောင့်": "Intentional language design ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.2",
      type: "spot-the-bug",
      conceptIds: ["go.interfaces.typed-nil"],
      sectionRef: "GO.6",
      promptMy: "`func mayFail(fail bool) error` ထဲတွင် `var e *MyErr` (nil pointer) ကြေညာပြီး `fail == false` ဖြစ်ချိန် `return e` လုပ်လိုက်ရာ caller တွင် `err == nil` က `false` ထွက်နေသည်။ ဘာကြောင့်နည်း။",
      options: [
        "Interface value သည် `(type=*MyErr, value=nil)` ဖြစ်နေ၍ type မပျောက်ဘဲ nil interface မဟုတ်တော့သောကြောင့် — အောင်မြင်လျှင် `return nil` ဟု တိုက်ရိုက်ပြန်ရမည်",
        "`*MyErr` သည် pointer မဟုတ်သောကြောင့်",
        "Go တွင် `nil` keyword မရှိသောကြောင့်",
        "`fmt.Println` က bug ရှိနေသောကြောင့်"
      ],
      answer: "Interface value သည် `(type=*MyErr, value=nil)` ဖြစ်နေ၍ type မပျောက်ဘဲ nil interface မဟုတ်တော့သောကြောင့် — အောင်မြင်လျှင် `return nil` ဟု တိုက်ရိုက်ပြန်ရမည်",
      explainMy: "Go interface သည် `(dynamic type, value)` နှစ်ခုလုံး `nil` ဖြစ်မှသာ `== nil` true ဖြစ်သည်။",
      distractorWhyMy: {
        "`*MyErr` သည် pointer မဟုတ်သောကြောင့်": "`*MyErr` သည် typed nil pointer ဖြစ်သည်။",
        "Go တွင် `nil` keyword မရှိသောကြောင့်": "`nil` သည် Go ၏ built-in zero value ဖြစ်သည်။",
        "`fmt.Println` က bug ရှိနေသောကြောင့်": "Interface representation rule (Ch 6.5) ကြောင့် ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.3",
      type: "mcq",
      conceptIds: ["go.errors.wrap-is-as"],
      sectionRef: "GO.7",
      promptMy: "`fmt.Errorf(\"handler: %w\", ErrNotFound)` ဖြင့် wrap ထားသော error ကို စစ်ဆေးရာတွင် `err == ErrNotFound` အစား မည်သည့် function ကို အမြဲသုံးရမည်နည်း။",
      options: [
        "`errors.Is(err, ErrNotFound)` (wrap chain တစ်ခုလုံးကို unwrap လုပ်၍ ရှာစစ်ပေးသည်)",
        "`err.Error() == \"not found\"`",
        "`panic(err)`",
        "`fmt.Sprint(err)`"
      ],
      answer: "`errors.Is(err, ErrNotFound)` (wrap chain တစ်ခုလုံးကို unwrap လုပ်၍ ရှာစစ်ပေးသည်)",
      explainMy: "Wrap ထားသော error တွင် `==` သည် `false` ဖြစ်သွားပြီး `errors.Is` က wrap layers အားလုံးကို ဖြေစစ်ပေးသည်။",
      distractorWhyMy: {
        "`err.Error() == \"not found\"`": "String matching သည် fragile ဖြစ်ပြီး wrapped prefix ပါလာလျှင် မကိုက်တော့ပါ။",
        "`panic(err)`": "Expected error ကို panic မလုပ်ရ။",
        "`fmt.Sprint(err)`": "String ပြောင်းရုံသာ ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.4",
      type: "mcq",
      conceptIds: ["go.concurrency.race-detector"],
      sectionRef: "GO.10",
      promptMy: "Go concurrent tests များတွင် shared map သို့ counter ပေါ် data races များကို ဖမ်းယူရန် CI တွင် မည်သည့် command ကို အမြဲ run ရမည်နည်း။",
      options: [
        "`go test -race ./...`",
        "`go fmt ./...`",
        "`go mod tidy`",
        "`go version`"
      ],
      answer: "`go test -race ./...`",
      explainMy: "`-race` detector သည် goroutines များ unsynchronized read/write လုပ်နေသော data races များကို runtime test ချိန်တွင် တိကျစွာ ဖမ်းပေးသည်။",
      distractorWhyMy: {
        "`go fmt ./...`": "Code formatting သာ လုပ်သည်။",
        "`go mod tidy`": "`go.mod`/`go.sum` ရှင်းလင်းခြင်းသာ ဖြစ်သည်။",
        "`go version`": "Go version ပြခြင်းသာ ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.5",
      type: "mcq",
      conceptIds: ["go.http.patch-pointer"],
      sectionRef: "GO.14",
      promptMy: "Tasks API ၏ `PATCH /tasks/{id}` request struct တွင် `Done bool` အစား `Done *bool` (pointer) ကို အဘယ်ကြောင့် သုံးရသနည်း။",
      options: [
        "`{}` (client က `done` မပို့ → `nil` → 422) နှင့် `{\"done\":false}` (`*bool` pointing to `false`) ကို တိကျစွာ ခွဲခြားနိုင်ရန်",
        "`bool` သည် JSON marshal မလုပ်နိုင်သောကြောင့်",
        "Pointer သည် memory ပိုနည်းသောကြောင့်",
        "Go 1.24 တွင် `bool` မရှိတော့သောကြောင့်"
      ],
      answer: "`{}` (client က `done` မပို့ → `nil` → 422) နှင့် `{\"done\":false}` (`*bool` pointing to `false`) ကို တိကျစွာ ခွဲခြားနိုင်ရန်",
      explainMy: "Plain `bool` ၏ zero value သည် `false` ဖြစ်၍ field မပါလာတာလား၊ တကယ် `false` ပို့လိုက်တာလား မခွဲနိုင်တော့ပါ။",
      distractorWhyMy: {
        "`bool` သည် JSON marshal မလုပ်နိုင်သောကြောင့်": "`bool` ကို JSON marshal/unmarshal လုပ်နိုင်သည်။",
        "Pointer သည် memory ပိုနည်းသောကြောင့်": "Validation distinction အတွက် သုံးခြင်းဖြစ်သည်။",
        "Go 1.24 တွင် `bool` မရှိတော့သောကြောင့်": "`bool` သည် core built-in type ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.6",
      type: "mcq",
      conceptIds: ["go.lifecycle.run-defer-exit"],
      sectionRef: "GO.17",
      promptMy: "Tasks API တွင် `main()` ကို ရိုးရိုးထားပြီး logic ကို `run(log) error` ခွဲရေးကာ `main()` တွင်သာ `os.Exit(1)` ခေါ်ရခြင်း၏ အဓိကအကြောင်းရင်းမှာ အဘယ်နည်း။",
      options: [
        "`os.Exit(1)` သည် `defer` statements (`pool.Close()`, `stop()`) များကို မ run ပေးဘဲ ချက်ချင်း ထွက်သွားသောကြောင့် — `run()` return ပြီးမှ `os.Exit(1)` ခေါ်မှ cleanup အားလုံး run မည်",
        "`main()` ထဲတွင် `if` statement မရေးနိုင်သောကြောင့်",
        "`pgxpool` သည် `main()` ထဲတွင် compile မဖြစ်သောကြောင့်",
        "`slog` သည် `run()` ထဲတွင်သာ အလုပ်လုပ်သောကြောင့်"
      ],
      answer: "`os.Exit(1)` သည် `defer` statements (`pool.Close()`, `stop()`) များကို မ run ပေးဘဲ ချက်ချင်း ထွက်သွားသောကြောင့် — `run()` return ပြီးမှ `os.Exit(1)` ခေါ်မှ cleanup အားလုံး run မည်",
      explainMy: "`run()` function return ပြန်ချိန်တွင် ၎င်းအတွင်းရှိ `defer` အားလုံး LIFO အတိုင်း run ပြီးမှ `main()` က `os.Exit(1)` ဖြင့် process ကို ပိတ်သည်။",
      distractorWhyMy: {
        "`main()` ထဲတွင် `if` statement မရေးနိုင်သောကြောင့်": "ရေးနိုင်သည်။",
        "`pgxpool` သည် `main()` ထဲတွင် compile မဖြစ်သောကြောင့်": "Compile ဖြစ်သော်လည်း `os.Exit` က deferred `pool.Close()` ကို ကျော်သွားမည်။",
        "`slog` သည် `run()` ထဲတွင်သာ အလုပ်လုပ်သောကြောင့်": "မည်သည့် function တွင်မဆို သုံးနိုင်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.7",
      type: "mcq",
      conceptIds: ["go.cleancode.race-detector-scope"],
      sectionRef: "GO.19",
      promptMy: "CI pipeline တွင် `go test -race ./...` အားလုံး PASS ဖြစ်သွားပြီဆိုလျှင် production Go application သည် data race လုံးဝကင်းစင်ကြောင်း သက်သေပြနိုင်ပါသလား။",
      options: [
        "မပြနိုင်ပါ — Go race detector သည် dynamic runtime detector ဖြစ်၍ test အတွင်း တကယ် execute ဖြစ်သွားသော concurrent code paths များတွင်သာ race ကို ဖမ်းနိုင်သည်",
        "ပြနိုင်သည် — compiler က source code တစ်ခုလုံးကို static proof ဖြင့် race-free အတည်ပြုပေးသည်",
        "ပြနိုင်သည် — `-race` ဖွင့်လိုက်လျှင် mutex အလိုအလျောက် ထည့်ပေးသောကြောင့်",
        "မပြနိုင်ပါ — `-race` သည် Windows တွင်သာ အလုပ်လုပ်သောကြောင့်"
      ],
      answer: "မပြနိုင်ပါ — Go race detector သည် dynamic runtime detector ဖြစ်၍ test အတွင်း တကယ် execute ဖြစ်သွားသော concurrent code paths များတွင်သာ race ကို ဖမ်းနိုင်သည်",
      explainMy: "`go test -race` သည် execution-time memory access များကို စောင့်ကြည့်သော dynamic tool ဖြစ်၍ test coverage မရောက်သော branches သို့ concurrent interleaving မစမ်းထားသော paths များမှ race ကို မဖမ်းနိုင်ပါ။",
      distractorWhyMy: {
        "ပြနိုင်သည် — compiler က source code တစ်ခုလုံးကို static proof ဖြင့် race-free အတည်ပြုပေးသည်": "Static formal verifier မဟုတ်ပါ; runtime dynamic instrumentation ဖြစ်သည်။",
        "ပြနိုင်သည် — `-race` ဖွင့်လိုက်လျှင် mutex အလိုအလျောက် ထည့်ပေးသောကြောင့်": "Mutex အလိုအလျောက် မထည့်ပေးပါ — race တွေ့လျှင် report ထုတ်၍ fail လုပ်ရုံသာ ဖြစ်သည်။",
        "မပြနိုင်ပါ — `-race` သည် Windows တွင်သာ အလုပ်လုပ်သောကြောင့်": "Linux/macOS/Windows (amd64/arm64) အားလုံးတွင် အလုပ်လုပ်သည်။"
      },
      difficulty: "deep",
    },
    {
      id: "QGO.8",
      type: "mcq",
      conceptIds: ["go.cleancode.interfaces-tradeoffs"],
      sectionRef: "GO.19",
      promptMy: "Go တွင် \"Accept interfaces, return structs\" guideline ကို ဘယ်အခြေအနေတွင် ချွင်းချက်အဖြစ် interface return ပြန်ခြင်းက မှန်ကန်သနည်း။",
      options: [
        "`error`, `io.ReadCloser`, `fs.FS`, သို့ `http.Handler` middleware ကဲ့သို့ unexported/multiple implementations များကို caller ထံမှ ဖုံးကွယ်ထားရန် လိုအပ်သည့် boundary များတွင်",
        "Go တွင် struct ကို function မှ return ပြန်ခွင့် လုံးဝမရှိသောကြောင့်",
        "Constructor တိုင်းသည် `any` (`interface{}`) ကိုသာ return ပြန်ရမည်ဖြစ်သောကြောင့်",
        "Interface return ပြန်လျှင် memory allocation 0 ဖြစ်သွားသောကြောင့်"
      ],
      answer: "`error`, `io.ReadCloser`, `fs.FS`, သို့ `http.Handler` middleware ကဲ့သို့ unexported/multiple implementations များကို caller ထံမှ ဖုံးကွယ်ထားရန် လိုအပ်သည့် boundary များတွင်",
      explainMy: "Guideline သည် decoupling နှင့် flexibility အတွက် ကောင်းသော်လည်း standard library (`error`, `context.Context`, `http.Handler`, `fs.FS`) ကဲ့သို့ polymorphic boundary များတွင် interface return ပြန်ခြင်းသည် idiomatic ဖြစ်သည်။",
      distractorWhyMy: {
        "Go တွင် struct ကို function မှ return ပြန်ခွင့် လုံးဝမရှိသောကြောင့်": "Concrete struct/pointer return ပြန်ခြင်းသည် Go တွင် အသုံးအများဆုံး ဖြစ်သည်။",
        "Constructor တိုင်းသည် `any` (`interface{}`) ကိုသာ return ပြန်ရမည်ဖြစ်သောကြောင့်": "`any` သည် type safety ပျောက်စေ၍ ရှောင်ရသည်။",
        "Interface return ပြန်လျှင် memory allocation 0 ဖြစ်သွားသောကြောင့်": "Interface boxing သည် heap escape/allocation ပိုဖြစ်စေတတ်သည်။"
      },
      difficulty: "deep",
    },
    {
      id: "QGO.9",
      type: "mcq",
      conceptIds: ["go.cleancode.goroutine-ownership"],
      sectionRef: "GO.19",
      promptMy: "Clean Go concurrency & error handling တွင် အောက်ပါ practice နှစ်ခုအနက် မှန်ကန်သော တွဲစပ်မှုမှာ အဘယ်နည်း။",
      options: [
        "Goroutine တိုင်းတွင် deterministic exit path (`ctx.Done()`, channel close, သို့ `WaitGroup`) ရှိရမည် + Error ကို layer တိုင်း log+return နှစ်ခါမလုပ်ဘဲ wrap ပြီး boundary တွင် တစ်ခါသာ log/handle လုပ်ရမည်",
        "Goroutine တိုင်းသည် `context.Context` မပါလျှင် compile error တက်သည် + Layer တိုင်းတွင် `slog.Error` ရိုက်ပြီး `return err` ထပ်လုပ်ရမည်",
        "Goroutine များကို OS kernel က အလိုအလျောက် GC လုပ်ဖျက်ပေးသည် + Error ကို `_ = err` ဖြင့် စွန့်ပစ်ရမည်",
        "Function တိုင်းကို line 40 အောက် အတင်းဖြတ်ပြီး `init()` ထဲတွင် global DB ချိတ်ထားရမည်"
      ],
      answer: "Goroutine တိုင်းတွင် deterministic exit path (`ctx.Done()`, channel close, သို့ `WaitGroup`) ရှိရမည် + Error ကို layer တိုင်း log+return နှစ်ခါမလုပ်ဘဲ wrap ပြီး boundary တွင် တစ်ခါသာ log/handle လုပ်ရမည်",
      explainMy: "Goroutine leak မဖြစ်စေရန် clear ownership/exit mechanism လိုအပ်ပြီး (context တစ်ခုတည်းသာမက channel close/WaitGroup လည်း မှန်ကန်သည်)၊ duplicate log noise မဖြစ်စေရန် error ကို `%w` wrap ပြီး top boundary တွင် တစ်ခါသာ log လုပ်ရသည်။",
      distractorWhyMy: {
        "Goroutine တိုင်းသည် `context.Context` မပါလျှင် compile error တက်သည် + Layer တိုင်းတွင် `slog.Error` ရိုက်ပြီး `return err` ထပ်လုပ်ရမည်": "Compile error မတက်ပါ; layer တိုင်း log+return လုပ်လျှင် error တစ်ခုအတွက် log 4-5 ကြောင်း ထပ်ထွက်သည်။",
        "Goroutine များကို OS kernel က အလိုအလျောက် GC လုပ်ဖျက်ပေးသည် + Error ကို `_ = err` ဖြင့် စွန့်ပစ်ရမည်": "Blocked goroutine များကို Go GC က မဖျက်ပေးပါ (memory leak ဖြစ်သည်)။",
        "Function တိုင်းကို line 40 အောက် အတင်းဖြတ်ပြီး `init()` ထဲတွင် global DB ချိတ်ထားရမည်": "Rigid line limits နှင့် global `init()` side effects နှစ်ခုလုံးကို Clean Go တွင် ရှောင်ကြဉ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.10",
      type: "spot-the-bug",
      conceptIds: ["go.slices.shared-backing-array"],
      sectionRef: "GO.4",
      promptMy: "`orig := []int{1, 2, 3, 4}` မှ `sub := orig[0:2]` ယူပြီး `sub = append(sub, 99)` လုပ်လိုက်ရာ `orig` သည် `[1, 2, 99, 4]` ဖြစ်သွားသည်။ ဘာကြောင့်ဖြစ်ပြီး မည်သို့ ကာကွယ်ရမည်နည်း။",
      options: [
        "`sub` ၏ capacity (`cap=4`) ကျန်နေသေး၍ `append` က `orig` နှင့် မျှဝေထားသော backing array index 2 ကို overwrite လုပ်လိုက်ခြင်း — full slice expression `orig[0:2:2]` (သို့ `slices.Clone`) ဖြင့် ကာကွယ်ရသည်",
        "Go တွင် `append` သည် slice အသစ် အမြဲ allocate လုပ်ပေး၍ မဖြစ်နိုင်ပါ",
        "`int` slice များသည် read-only ဖြစ်၍ဖြစ်သည်",
        "`orig` ကို pointer မထည့်ခဲ့၍ဖြစ်သည်"
      ],
      answer: "`sub` ၏ capacity (`cap=4`) ကျန်နေသေး၍ `append` က `orig` နှင့် မျှဝေထားသော backing array index 2 ကို overwrite လုပ်လိုက်ခြင်း — full slice expression `orig[0:2:2]` (သို့ `slices.Clone`) ဖြင့် ကာကွယ်ရသည်",
      explainMy: "3-index slice `orig[0:2:2]` သည် `cap=2` ကန့်သတ်ပေးသဖြင့် နောက် `append` လုပ်သည်နှင့် Go runtime က backing array အသစ် allocate လုပ်ပေးပြီး `orig` ကို မထိခိုက်စေပါ။",
      distractorWhyMy: {
        "Go တွင် `append` သည် slice အသစ် အမြဲ allocate လုပ်ပေး၍ မဖြစ်နိုင်ပါ": "`len < cap` ဖြစ်နေသရွေ့ ရှိပြီးသား backing array ထဲ တိုက်ရိုက်ရေးသည်။",
        "`int` slice များသည် read-only ဖြစ်၍ဖြစ်သည်": "Slice elements များ mutable ဖြစ်သည်။",
        "`orig` ကို pointer မထည့်ခဲ့၍ဖြစ်သည်": "Slice header ထဲတွင် backing array pointer ပါပြီးသားဖြစ်သည်။"
      },
      difficulty: "deep",
    },
    {
      id: "QGO.11",
      type: "spot-the-bug",
      conceptIds: ["go.control.defer-loop"],
      sectionRef: "GO.3",
      promptMy: "Function တစ်ခုထဲရှိ `for _, path := range paths { f, _ := os.Open(path); defer f.Close() }` loop တွင် file 10,000 ဖတ်ရာ `too many open files` error တက်သွားသည်။ Root cause မှာ အဘယ်နည်း။",
      options: [
        "`defer` သည် loop iteration အဆုံးတွင် မrun ဘဲ enclosing function return ပြန်မှ run သဖြင့် file descriptors 10,000 လုံး တစ်ပြိုင်နက် ပွင့်နေခြင်း — per-file helper function ခွဲထုတ်ပြီး ၎င်းအတွင်း `defer f.Close()` ရေးရမည်",
        "`os.Open` သည် file များကို ဘယ်တော့မှ close လုပ်ခွင့်မပေးခြင်း",
        "Go တွင် loop ထဲ `defer` ရေးလျှင် compile error တက်ခြင်း",
        "Linux kernel သည် file 10 ခုသာ ဖွင့်ခွင့်ပေးခြင်း"
      ],
      answer: "`defer` သည် loop iteration အဆုံးတွင် မrun ဘဲ enclosing function return ပြန်မှ run သဖြင့် file descriptors 10,000 လုံး တစ်ပြိုင်နက် ပွင့်နေခြင်း — per-file helper function ခွဲထုတ်ပြီး ၎င်းအတွင်း `defer f.Close()` ရေးရမည်",
      explainMy: "`defer` သည် block-scoped မဟုတ်ဘဲ function-scoped ဖြစ်၍ loop ထဲတွင် resources များစွာဖွင့်ပါက helper function ခွဲထုတ်ပြီး iteration တိုင်း ချက်ချင်း close ဖြစ်စေရသည်။",
      distractorWhyMy: {
        "`os.Open` သည် file များကို ဘယ်တော့မှ close လုပ်ခွင့်မပေးခြင်း": "`f.Close()` ဖြင့် ပုံမှန် close လုပ်နိုင်သည်။",
        "Go တွင် loop ထဲ `defer` ရေးလျှင် compile error တက်ခြင်း": "Compile ဖြစ်သော်လည်း runtime FD leak ဖြစ်စေသည်။",
        "Linux kernel သည် file 10 ခုသာ ဖွင့်ခွင့်ပေးခြင်း": "Default `ulimit -n` သည် 1024+ ဖြစ်ပြီး leak ကြောင့် ပြည့်သွားခြင်းဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.12",
      type: "ordering",
      conceptIds: ["go.http.middleware-chain"],
      sectionRef: "GO.15",
      promptMy: "HTTP handler panic ဖြစ်လျှင် JSON 500 ပြန်ပေးပြီး ထို 500 status နှင့် `request_id` ကို structured log ဖမ်းမိစေရန် Request ဝင်ရောက်ဖြတ်သန်းရမည့် Middleware အစဉ် (Outer → Inner) အတိုင်း စီပါ။",
      options: [
        "Recover (catches panic -> writes 500 JSON)",
        "RequestID (generates/attaches X-Request-ID to ctx)",
        "Logging (wraps ResponseWriter & logs status + request_id)"
      ],
      answer: [
        "RequestID (generates/attaches X-Request-ID to ctx)",
        "Logging (wraps ResponseWriter & logs status + request_id)",
        "Recover (catches panic -> writes 500 JSON)"
      ],
      explainMy: "RequestID (outermost) → Logging → Recover (innermost around mux) စီမှ `Logging` သည် `request_id` ကို ctx မှ ရရှိပြီး `Recover` ရေးလိုက်သော HTTP 500 status code ကိုပါ မှတ်တမ်းတင်နိုင်သည်။",
      difficulty: "core",
    },
    {
      id: "QGO.13",
      type: "command-fill",
      conceptIds: ["go.testing.table-benchmark"],
      sectionRef: "GO.12",
      promptMy: "Go module တစ်ခုလုံးရှိ tests + benchmarks များကို heap allocation stats (`allocs/op`) နှင့်တကွ run ရန် command ဖြည့်ပါ- `go test -bench=. ______ ./...`",
      answer: "-benchmem",
      acceptableAnswers: ["go test -bench=. -benchmem ./...", "-benchmem ./..."],
      explainMy: "`-benchmem` သည် benchmark တစ်ခုချင်းစီ၏ `B/op` နှင့် `allocs/op` (GC pressure) ကို ဖော်ပြပေးသည်။",
      difficulty: "core",
    },
    {
      id: "QGO.14",
      type: "output-interpret",
      conceptIds: ["go.concurrency.worker-context"],
      sectionRef: "GO.9",
      promptMy: "Go test တစ်ခု run ရာ `WARNING: DATA RACE · Write at 0x00c00012 by goroutine 8 · Previous read at 0x00c00012 by goroutine 7` ဟု ပေါ်လာသည်။ ဘာကို ဆိုလိုပြီး ဘယ်လို ဖြေရှင်းရမည်နည်း။",
      options: [
        "Goroutines 2 ခုသည် synchronization မပါဘဲ တူညီသော memory address ကို တစ်ပြိုင်နက် read/write လုပ်နေခြင်း — `sync.Mutex`/`RWMutex`, `sync/atomic`, သို့ channel ownership ဖြင့် synchronize လုပ်ရမည်",
        "Go compiler bug ဖြစ်၍ `-race` flag ကို ဖြုတ်လိုက်ရုံဖြင့် ပြေလည်သည်",
        "CPU core များလွန်း၍ `GOMAXPROCS=1` ပေးထားရုံဖြင့် production bug ပျောက်သွားသည်",
        "Heap memory မလောက်ခြင်းသာ ဖြစ်သည်"
      ],
      answer: "Goroutines 2 ခုသည် synchronization မပါဘဲ တူညီသော memory address ကို တစ်ပြိုင်နက် read/write လုပ်နေခြင်း — `sync.Mutex`/`RWMutex`, `sync/atomic`, သို့ channel ownership ဖြင့် synchronize လုပ်ရမည်",
      explainMy: "Data race သည် undefined behavior (corrupted state သို့ `fatal error: concurrent map writes` crash) ဖြစ်စေ၍ `-race` flag ကို မဖြုတ်ဘဲ proper synchronization ထည့်ရသည်။",
      distractorWhyMy: {
        "Go compiler bug ဖြစ်၍ `-race` flag ကို ဖြုတ်လိုက်ရုံဖြင့် ပြေလည်သည်": "`-race` ဖြုတ်လိုက်လျှင် bug ပျောက်မသွားဘဲ production တွင် silent corruption ဖြစ်မည်။",
        "CPU core များလွန်း၍ `GOMAXPROCS=1` ပေးထားရုံဖြင့် production bug ပျောက်သွားသည်": "Race condition ကို မဖြေရှင်းဘဲ concurrency performance ကိုပါ ဖျက်ဆီးသည်။",
        "Heap memory မလောက်ခြင်းသာ ဖြစ်သည်": "Memory exhaustion မဟုတ်ဘဲ unsynchronized concurrent access ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.15",
      type: "mcq",
      conceptIds: ["go.db.pgx-sql-tx"],
      sectionRef: "GO.16",
      promptMy: "`pgx/v5` transaction (`tx, err := pool.Begin(ctx)`) ဖြင့် step 2 ခု (debit + credit) ရေးရာတွင် step 2 fail ဖြစ်လျှင် partial write မကျန်စေရန် idiomatic Go pattern မှာ အဘယ်နည်း။",
      options: [
        "`defer tx.Rollback(ctx)` ကို `Begin` ပြီးပြီးချင်း ရေးထားပြီး step အားလုံး အောင်မြင်မှ `return tx.Commit(ctx)` ခေါ်ခြင်း (Commit ပြီးသား tx ပေါ် Rollback ခေါ်လျှင် `pgx.ErrTxClosed` ဖြင့် safe no-op ဖြစ်သည်)",
        "Error ဖြစ်မှ manually `DELETE` query ပြန် run ခြင်း",
        "Transaction မသုံးဘဲ SQL string concatenation ဖြင့် တစ်ကြောင်းတည်း ပေါင်းရေးခြင်း",
        "`tx.Commit(ctx)` ကို `defer` ထဲ ထည့်ထားခြင်း"
      ],
      answer: "`defer tx.Rollback(ctx)` ကို `Begin` ပြီးပြီးချင်း ရေးထားပြီး step အားလုံး အောင်မြင်မှ `return tx.Commit(ctx)` ခေါ်ခြင်း (Commit ပြီးသား tx ပေါ် Rollback ခေါ်လျှင် `pgx.ErrTxClosed` ဖြင့် safe no-op ဖြစ်သည်)",
      explainMy: "`defer tx.Rollback(ctx)` သည် early return သို့ panic ဖြစ်သည့် မည်သည့် error path တွင်မဆို uncommitted transaction ကို အလိုအလျောက် rollback လုပ်ပေးသည်။",
      distractorWhyMy: {
        "Error ဖြစ်မှ manually `DELETE` query ပြန် run ခြင်း": "Process crash ဖြစ်လျှင် partial inconsistent data ကျန်ခဲ့မည်။",
        "Transaction မသုံးဘဲ SQL string concatenation ဖြင့် တစ်ကြောင်းတည်း ပေါင်းရေးခြင်း": "SQL injection vulnerability ဖြစ်စေမည်။",
        "`tx.Commit(ctx)` ကို `defer` ထဲ ထည့်ထားခြင်း": "Error ဖြစ်ပြီး return ပြန်ချိန်တွင်ပင် partial bad data ကို commit လုပ်မိသွားမည်!"
      },
      difficulty: "deep",
    },
  ],
  mockExam: {
    id: "exam-go-1",
    code: "GO-01",
    title: "Go Backend Mock Exam — Slowloris Timeouts, Strict readJSON, Parameterized pgx & Distroless Docker",
    durationMinutes: 60,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Go 1.24 Backend Security & Architecture Verification)",
    overviewEn:
      "Blind performance-based Go Backend exam based on the Tasks API (Ch 1–18). Harden an http.Server against Slowloris, implement bounded strict readJSON decoding, fix an SQL-injection-prone query to use pgx $1 placeholders, and author a static Distroless multi-stage Dockerfile.",
    tasks: [
      {
        id: "EGO-T1",
        title: "Harden Go http.Server Against Slowloris Attacks",
        points: 25,
        domain: "net/http Server (GO.13)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/go_exam_1/server.go so `http.Server` binds to `127.0.0.1:8080` and sets `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, and `IdleTimeout`.",
        requirementsEn: [
          "Binds to 127.0.0.1:8080",
          "Sets ReadHeaderTimeout, ReadTimeout, WriteTimeout, and IdleTimeout",
        ],
        setupCmd:
          "rm -rf /var/tmp/go_exam_1 && mkdir -p /var/tmp/go_exam_1 && printf 'package main\\n// TODO: configure http.Server\\n' > /var/tmp/go_exam_1/server.go",
        gradeCmd:
          "F=/var/tmp/go_exam_1/server.go; grep -q '127.0.0.1:8080' \"$F\" && grep -q 'ReadHeaderTimeout' \"$F\" && grep -q 'ReadTimeout' \"$F\" && grep -q 'WriteTimeout' \"$F\" && grep -q 'IdleTimeout' \"$F\" && echo 'PASS: EGO-T1 (25/25)' || echo 'FAIL: EGO-T1'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/go_exam_1/server.go\npackage main\nimport (\"net/http\"; \"time\")\nfunc newServer(h http.Handler) *http.Server {\n\treturn &http.Server{Addr: \"127.0.0.1:8080\", Handler: h, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 5 * time.Second, WriteTimeout: 10 * time.Second, IdleTimeout: 60 * time.Second}\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/go_exam_1",
      },
      {
        id: "EGO-T2",
        title: "Implement Hardened readJSON (MaxBytesReader + DisallowUnknownFields + EOF)",
        points: 25,
        domain: "JSON & Validation (GO.14)",
        risk: "modifies-files",
        ticketPromptEn:
          "Write /var/tmp/go_exam_2/json.go implementing `readJSON` using `http.MaxBytesReader`, `DisallowUnknownFields()`, and checking trailing data against `io.EOF`.",
        requirementsEn: [
          "Uses http.MaxBytesReader, DisallowUnknownFields, and io.EOF check",
        ],
        setupCmd: "rm -rf /var/tmp/go_exam_2 && mkdir -p /var/tmp/go_exam_2",
        gradeCmd:
          "F=/var/tmp/go_exam_2/json.go; grep -q 'MaxBytesReader' \"$F\" && grep -q 'DisallowUnknownFields' \"$F\" && grep -q 'io\\.EOF' \"$F\" && echo 'PASS: EGO-T2 (25/25)' || echo 'FAIL: EGO-T2'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/go_exam_2/json.go\npackage httpapi\nimport (\"encoding/json\"; \"errors\"; \"io\"; \"net/http\")\nfunc readJSON(w http.ResponseWriter, r *http.Request, dst any) error {\n\tr.Body = http.MaxBytesReader(w, r.Body, 1<<20)\n\tdec := json.NewDecoder(r.Body)\n\tdec.DisallowUnknownFields()\n\tif err := dec.Decode(dst); err != nil { return err }\n\tvar extra any\n\tif err := dec.Decode(&extra); err != io.EOF { return errors.New(\"single JSON object required\") }\n\treturn nil\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/go_exam_2",
      },
      {
        id: "EGO-T3",
        title: "Fix SQL Injection in pgx Query Using $1 Parameterized Placeholder",
        points: 25,
        domain: "PostgreSQL & pgx (GO.16)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/go_exam_3/store.go by removing string concatenation (`\"...\" + title`) in the INSERT query and using `$1` placeholder with `title` passed as a separate query argument.",
        requirementsEn: [
          "Uses VALUES ($1) placeholder with zero string concatenation of title",
        ],
        setupCmd:
          "rm -rf /var/tmp/go_exam_3 && mkdir -p /var/tmp/go_exam_3 && printf 'package task\\n// BAD: \"INSERT INTO tasks (title) VALUES (\\x27\" + title + \"\\x27)\"\\n' > /var/tmp/go_exam_3/store.go",
        gradeCmd:
          "F=/var/tmp/go_exam_3/store.go; grep -q 'VALUES (\\$1)' \"$F\" && ! grep -q '+ *title' \"$F\" && echo 'PASS: EGO-T3 (25/25)' || echo 'FAIL: EGO-T3'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/go_exam_3/store.go\npackage task\nconst insertSQL = \"INSERT INTO tasks (title) VALUES ($1) RETURNING id, title, done, created_at\"\nEOF",
        cleanCmd: "rm -rf /var/tmp/go_exam_3",
      },
      {
        id: "EGO-T4",
        title: "Author Multi-Stage Static Distroless Go Dockerfile",
        points: 25,
        domain: "Backend Packaging (GO.18)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create /var/tmp/go_exam_4/Dockerfile with stage 1 `FROM golang:1.24 AS build` building with `CGO_ENABLED=0` and stage 2 `FROM gcr.io/distroless/static-debian12:nonroot` copying `/out/api` with exec-form `ENTRYPOINT [\"/api\"]`.",
        requirementsEn: [
          "Uses golang:1.24 AS build, CGO_ENABLED=0, distroless/static-debian12:nonroot, and ENTRYPOINT [\"/api\"]",
        ],
        setupCmd: "rm -rf /var/tmp/go_exam_4 && mkdir -p /var/tmp/go_exam_4",
        gradeCmd:
          "F=/var/tmp/go_exam_4/Dockerfile; grep -q 'golang:1.24 AS build' \"$F\" && grep -q 'CGO_ENABLED=0' \"$F\" && grep -q 'distroless/static-debian12:nonroot' \"$F\" && grep -q 'ENTRYPOINT \\[\"/api\"\\]' \"$F\" && echo 'PASS: EGO-T4 (25/25)' || echo 'FAIL: EGO-T4'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/go_exam_4/Dockerfile\nFROM golang:1.24 AS build\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/api ./cmd/api\nFROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=build /out/api /api\nEXPOSE 8080\nENTRYPOINT [\"/api\"]\nEOF",
        cleanCmd: "rm -rf /var/tmp/go_exam_4",
      },
    ],
  },
};
