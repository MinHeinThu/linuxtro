import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const GO_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. TCP → HTTP/1.1",
    tag: "PROTOCOL UP",
    tagTone: "accent",
    heading: "TCP Byte Stream (Partial Reads + Deadlines) → net/http Server (Timeouts + Bounded JSON)",
    bodyMy: "TCP သည် message boundary မရှိသော byte stream ဖြစ်သည်။ Go `net/http` server တွင် `ReadTimeout`, `WriteTimeout`, `http.MaxBytesReader`, နှင့် `DisallowUnknownFields()` ဖြင့် untrusted input ကို ကာကွယ်သည်။",
    kpis: [{ label: "Stdlib", value: "net + net/http" }, { label: "Safety", value: "Bounded + Timeouts", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Framework မလိုဘဲ Go standard library ဖြင့် production-grade sidecar & HTTP API ရေးနိုင်သည်" }],
  },
  {
    shortLabel: "2. Concurrency & Race",
    tag: "GO TEST -RACE",
    tagTone: "ok",
    heading: "Goroutines + Channels + context.Context Cancellation + go test -race ./...",
    bodyMy: "**Goroutine** တိုင်းတွင် clear lifetime နှင့် `context.Context` cancellation ပါရမည်ဖြစ်ပြီး `go vet ./...` + **Race Detector** (`go test -race ./...`) 100% pass ဖြစ်ရမည်။",
    kpis: [{ label: "Checks", value: "gofmt · vet · -race", tone: "ok" }, { label: "Infra", value: "K8s · TF · Docker" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Go တတ်ခြင်းဖြင့် Kubernetes controller, Terraform provider, နှင့် Docker source code များကို တိုက်ရိုက်ဖတ် debug လုပ်နိုင်သည်" }],
  },
];

function GoDevOpsDiagram() {
  return (
    <DiagramStage
      title="GoDevOpsDiagram — Go Concurrency, TCP/HTTP Protocol Stack & FastAPI Sidecar"
      sectionRef="GO.1"
      steps={GO_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Go TCP HTTP server concurrency and sidecar">
          {[
            { t: "1. Go Toolchain", s: "go.mod · go.sum · fmt", x: 20, hi: step === 0 },
            { t: "2. Concurrency", s: "Goroutine · ctx · -race", x: 205, hi: step === 1 },
            { t: "3. TCP & net/http", s: "Timeouts · MaxBytes", x: 390, hi: step === 0 },
            { t: "4. FastAPI Sidecar", s: "/healthz → /ready", x: 575, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="46" x2="185" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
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
  titleEn: "Go for DevOps (Beginner to Advanced)",
  titleMy: "Go for DevOps (Tracks A–I): Toolchain, Core Language, Testing/Race Detector, Concurrency, TCP/HTTP, FastAPI Sidecar & Reading K8s/TF/Docker Source",
  referenceBook: "Go Official Docs · Effective Go · Kubernetes/Terraform/Docker Go Source · 2026 Curriculum (Tracks A–I)",
  subtitleMy: "Go toolchain နှင့် language fundamentals မှစ၍ table-driven tests, goroutines/channels/context, raw TCP sockets, net/http REST validation, FastAPI Go Sidecar နှင့် Kubernetes/Terraform/Docker Go codebase ဖတ်နည်းအထိ Tracks A–I အပြည့်အစုံ။",
  modules: [
    {
      id: "go-m1",
      code: "GO.1",
      level: "Beginner",
      titleEn: "Tracks A & B: Go Toolchain, Modules & Language Fundamentals",
      titleMy: "`go.mod`/`go.sum`, `internal/`, Zero Values, Slices/Maps/Structs, Interfaces & Error Wrapping (`%w`, `errors.Is`/`As`)",
      summaryMy: "Docker, Kubernetes, Terraform, Prometheus, နှင့် ArgoCD အားလုံးကို Go ဖြင့် ရေးထားသည်။ Go အခြေခံတတ်ခြင်းဖြင့် small DevOps services ရေးနိုင်သလို infra tools များ၏ source ကိုပါ debug လုပ်နိုင်သည်။",
      diagram: () => <GoDevOpsDiagram />,
      deepDiveMy: [
        "**Toolchain & Supply-Chain Integrity:** `go mod init`, `go.mod` (pinned versions), `go.sum` (cryptographic module checksums), `gofmt`, `go vet ./...`, နှင့် `internal/` (encapsulated private packages)။",
        "**Core Types & Idioms:** Zero values (`0`, `\"\"`, `false`, `nil`), slices/maps/structs, pointers, methods, နှင့် implicit **interfaces** (small 1–2 method interfaces like `io.Reader` ကို ဦးစားပေး; generics ကို ရိုးရှင်းသော interface မလုံလောက်မှသာ သုံး)။",
        "**Errors as Values:** Go တွင် exceptions မရှိပါ — `if err != nil { return fmt.Errorf(\"read cfg: %w\", err) }` ဖြင့် wrap လုပ်ပြီး caller ဘက်မှ `errors.Is` / `errors.As` ဖြင့် စစ်ဆေးသည်။",
      ],
      commands: [
        { cmd: "gofmt -l . && go vet ./... && go test -race ./...", noteMy: "Go code formatting, static analysis နှင့် race-detector tests အားလုံး စစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Pin dependencies in `go.mod` and verify checksums via `go.sum`.",
        "Handle errors explicitly as values with `fmt.Errorf(\"...: %w\", err)` and `errors.Is`/`As`.",
      ],
    },
    {
      id: "go-m2",
      code: "GO.2",
      level: "Beginner",
      titleEn: "Track C: Packages, Files, JSON & Table-Driven Testing",
      titleMy: "`encoding/json`, Table-Driven Unit Tests, `t.Helper()`, Coverage, `go vet` & Dependency Hygiene",
      summaryMy: "Go ၏ standard library တွင် testing framework နှင့် JSON encoder/decoder built-in ပါဝင်ပြီး table-driven tests သည် success နှင့် failure cases အားလုံးကို သပ်ရပ်စွာ စစ်ဆေးပေးသည်။",
      deepDiveMy: [
        "**Table-Driven Tests:** `cases := []struct{ name, input string; wantErr bool }{ ... }` ဖြင့် `t.Run(tc.name, ...)` loop ပတ်၍ valid inputs, malformed JSON, နှင့် boundary failures အားလုံးကို တစ်နေရာတည်း စစ်ပါ။",
        "**Safe File & JSON Handling:** Struct tags (`json:\"id\"`) သုံးပြီး `defer f.Close()` ဖြင့် file descriptors leak မဖြစ်အောင် ထိန်းပါ။",
      ],
      keyPointsMy: [
        "Write table-driven tests covering both happy paths and malformed/error paths.",
        "Run `go test -cover ./...` and `go vet ./...` in CI on every PR.",
      ],
    },
    {
      id: "go-m3",
      code: "GO.3",
      level: "Intermediate",
      titleEn: "Track D: Concurrency, Cancellation & Race Detection",
      titleMy: "Goroutines, Channels, `select`, `sync.Mutex`/`WaitGroup`, `context.Context` & `go test -race`",
      summaryMy: "**Goroutine** များသည် အလွန်ပေါ့ပါးသော်လည်း lifetime မထိန်းလျှင် goroutine leaks နှင့် data races ဖြစ်တတ်သည်။ `context.Context` နှင့် **Race Detector** သည် မဖြစ်မနေ သုံးရမည့် tools ဖြစ်သည်။",
      deepDiveMy: [
        "**Goroutine Ownership & `context.Context`:** Goroutine တိုင်းကို ဘယ်အချိန် ရပ်မလဲ သိရမည် — `context.WithTimeout` / `context.WithCancel` ကို ပထမ argument (`ctx context.Context`) အဖြစ် ပို့၍ client disconnect သို့ shutdown ဖြစ်ချိန် ချက်ချင်း cancel လုပ်ပါ။",
        "**Synchronization & Race Detector:** **Channel** + `select` ဖြင့် coordination လုပ်ပြီး shared state ကို `sync.Mutex` ဖြင့် ကာကွယ်ပါ။ `go test -race ./...` ဖြင့် hidden data races များကို CI တွင် ဖမ်းပါ။",
      ],
      keyPointsMy: [
        "Never start a Goroutine without knowing how and when it will terminate (`context.Context`).",
        "Always run `go test -race ./...` to catch concurrent data races before production.",
      ],
    },
    {
      id: "go-m4",
      code: "GO.4",
      level: "Intermediate",
      titleEn: "Track E: TCP Sockets, Byte Streams & Message Framing",
      titleMy: "`net.Listen`/`Accept`/`Dial`, Partial Reads, Length-Prefixed Framing, Deadlines & `net.Pipe` Tests",
      summaryMy: "TCP သည် message boundary မရှိသော continuous byte stream ဖြစ်သည်။ One `Write` သည် one `Read` နှင့် မညီကြောင်း နားလည်မှ protocol bugs များကို ရှောင်နိုင်မည်။",
      deepDiveMy: [
        "**Partial Reads & Framing:** TCP packet များ ကွဲထွက်/ပေါင်းသွားနိုင်၍ length-prefixed framing (`binary.Read` 4-byte uint32 length + `io.ReadFull` exact payload) ဖြင့် complete JSON messages များကို တိကျစွာ ဖတ်ပါ။",
        "**Security Bounds & Deadlines:** Untrusted socket reads တွင် max frame size (e.g. 1MB) ကန့်သတ်ပြီး `conn.SetDeadline` သတ်မှတ်၍ slowloris/OOM attacks ကို ကာကွယ်ပါ။ `net.Pipe()` ဖြင့် network port မဖွင့်ဘဲ deterministic unit tests ရေးနိုင်သည်။",
      ],
      keyPointsMy: [
        "TCP transports bytes, not messages — handle partial reads with explicit framing (`io.ReadFull`).",
        "Always enforce maximum payload size and connection deadlines on untrusted sockets.",
      ],
    },
    {
      id: "go-m5",
      code: "GO.5",
      level: "Intermediate",
      titleEn: "Track F & G: HTTP Protocol, `net/http` Server & REST API Security",
      titleMy: "`http.Server` Timeouts, `ServeMux`, Middleware, `http.MaxBytesReader`, Strict JSON Validation & Safe Errors",
      summaryMy: "Go ၏ `net/http` သည် HTTP/1.1 over TCP ကို framework မလိုဘဲ production-grade run ပေးနိုင်သော်လည်း default `http.ListenAndServe` တွင် timeouts မပါ၍ custom `http.Server` အမြဲသုံးရမည်။",
      deepDiveMy: [
        "**Hardened `http.Server`:** `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, `IdleTimeout`, နှင့် `signal.NotifyContext` + `srv.Shutdown(ctx)` ဖြင့် graceful `SIGTERM` shutdown ထည့်ပါ။",
        "**Strict Input Validation:** `http.MaxBytesReader(w, r.Body, 1<<20)` ဖြင့် body size ကန့်သတ်, `dec.DisallowUnknownFields()` ဖြင့် extra fields ငြင်းပယ်, trailing JSON garbage စစ်, parameterized SQL သာ သုံး, နှင့် internal stack traces / secrets ကို client error response သို့ ဘယ်တော့မှ မပြန်ပါနှင့်။",
      ],
      warningMy: "Never use default `http.ListenAndServe` or `http.DefaultClient` in production — both have ZERO timeouts and can hang goroutines forever!",
      keyPointsMy: [
        "Always configure explicit `http.Server` and `http.Client` timeouts + graceful shutdown.",
        "Bound request bodies (`http.MaxBytesReader`), reject unknown JSON fields, and never leak internal errors.",
      ],
    },
    {
      id: "go-m6",
      code: "GO.6",
      level: "Advanced",
      titleEn: "Track H: Go Sidecar Service for the FastAPI Capstone",
      titleMy: "Building a Stdlib Go Sidecar (TCP Health Probe / Prometheus Exporter / OTel Processor) Alongside FastAPI",
      summaryMy: "Phase 10 Capstone FastAPI app နှင့် Docker Compose တွင် တွဲ run မည့် lightweight Go **Sidecar** (e.g. checks FastAPI `/healthz` every 10s and exposes `/ready` for Kubernetes) ကို stdlib ဖြင့် တည်ဆောက်နည်း။",
      deepDiveMy: [
        "**Sidecar Contract:** (1) Pure Go stdlib (`net/http`, `encoding/json`, `context`), (2) Polls upstream `http://fastapi:8000/healthz` with 2s timeout every 10s, (3) Exposes `/ready` (`200 OK` vs `503 Service Unavailable`) + structured JSON logs, (4) Passes `gofmt`, `go vet ./...`, `go test -race ./...`, (5) Multi-stage distroless non-root container alongside FastAPI in `compose.yaml`။",
      ],
      keyPointsMy: [
        "Build a clean, race-free Go Sidecar with bounded timeouts and table-driven failure tests.",
        "Containerize it as a tiny non-root multi-stage binary beside FastAPI in Compose.",
      ],
    },
    {
      id: "go-m7",
      code: "GO.7",
      level: "Advanced",
      titleEn: "Track I: Reading Go in Kubernetes, Terraform & Docker Source",
      titleMy: "Tracing a K8s Controller Reconcile Loop, Terraform Provider CRUD Schema & Docker Client-to-Runtime Path",
      summaryMy: "Senior DevOps/SRE ၏ superpower မှာ docs မရှင်းလျှင် Kubernetes, Terraform, နှင့် Docker ၏ Go source code ကို တိုက်ရိုက်ဖွင့်ဖတ်၍ root cause သိနိုင်ခြင်းဖြစ်သည်။",
      deepDiveMy: [
        "**Kubernetes Controller (`sample-controller`):** Informer watches API events → pushes `namespace/name` key onto rate-limited `workqueue` → worker goroutine pops key → runs `syncHandler(ctx, key)` **Reconcile Loop** to converge actual state to desired spec။",
        "**Terraform Provider Resource:** `Schema()` defines HCL attributes (`Sensitive: true`) → `CreateContext` / `ReadContext` / `UpdateContext` / `DeleteContext` CRUD functions calling AWS SDK with `ctx` cancellation။",
        "**Docker Client → Runtime:** `docker/cli` sends HTTP over `/var/run/docker.sock` → `moby/daemon` handles REST route → gRPC call to `containerd` → spawns `runc` OCI binary။",
      ],
      keyPointsMy: [
        "Every Kubernetes controller follows the same Informer → Workqueue → Reconcile Loop pattern.",
        "Reading Go source directly removes guesswork when debugging Terraform, Docker, or K8s.",
      ],
    },
  ],
  traces: [
    {
      id: "trace.go.verify",
      command: "gofmt -l . && go vet ./... && go test -race ./...",
      sectionRef: "GO.1",
      steps: [
        {
          layer: "user",
          whatMy: "Go service ကို formatting, static vet checks, နှင့် concurrent data-race detection အားလုံး 100% စစ်ဆေးသည်။",
          whyMy: "Production sidecar တွင် silent data races နှင့် resource leaks မပါဝင်စေရန်။",
          verifyWith: "go vet ./... && go test -race ./...",
          beyondBook: false,
        },
      ],
    },
  ],
  labs: [
    {
      id: "LGO.1",
      titleMy: "Audit & Harden a Go HTTP Health-Probe Sidecar Skeleton",
      sectionRefs: ["GO.5", "GO.6"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LGO.1.1",
          titleMy: "Timeout မပါသော Go `http.ListenAndServe` ကို Explicit `http.Server` Timeouts + `MaxBytesReader` ဖြင့် Hardening ပြင်ဆင်ပါ",
          setup: "rm -rf /tmp/lt_go_1 && mkdir -p /tmp/lt_go_1 && printf 'package main\\n// http.ListenAndServe(\":8080\", nil)\\n' > /tmp/lt_go_1/main.go",
          command: "cat <<'EOF' > /tmp/lt_go_1/main.go\npackage main\nimport (\"net/http\"; \"time\")\nfunc newServer(h http.Handler) *http.Server {\n\treturn &http.Server{Addr: \"127.0.0.1:8081\", Handler: h, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 10 * time.Second}\n}\nEOF\ngrep -q 'ReadHeaderTimeout' /tmp/lt_go_1/main.go && grep -q '127.0.0.1:8081' /tmp/lt_go_1/main.go && echo 'GO_SERVER_HARDENED_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Go HTTP server သည် loopback bind (`127.0.0.1`) နှင့် explicit `ReadHeaderTimeout`/`ReadTimeout`/`WriteTimeout` ပါဝင်ကြောင်း `GO_SERVER_HARDENED_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "GO_SERVER_HARDENED_OK", hintMy: "Explicit timeouts နှင့် loopback bind ပါဝင်ရမည်။" }],
          traceId: "trace.go.verify",
          animation: { scene: "PathLookup", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_go_1"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QGO.1",
      type: "mcq",
      conceptIds: ["ch15.toolchain"],
      sectionRef: "GO.4",
      promptMy: "Go တွင် TCP socket (`net.Conn`) မှ data ဖတ်ရာတွင် `conn.Read(buf)` တစ်ကြိမ်ခေါ်ရုံဖြင့် sender ပို့လိုက်သော JSON message တစ်ခုလုံး အမြဲရမည်ဟု အဘယ်ကြောင့် ယူဆ၍ မရသနည်း။",
      options: [
        "TCP သည် message boundary မရှိသော byte stream ဖြစ်၍ partial reads သို့ coalesced packets ဖြစ်နိုင်သောကြောင့် length-prefixed framing (`io.ReadFull`) သုံးရသည်",
        "Go သည် JSON ကို TCP ပေါ် မပို့နိုင်သောကြောင့်",
        "TCP သည် 64 bytes ထက်ပို မပို့နိုင်သောကြောင့်",
        "`net.Conn` သည် UDP သာ ဖြစ်သောကြောင့်"
      ],
      answer: "TCP သည် message boundary မရှိသော byte stream ဖြစ်၍ partial reads သို့ coalesced packets ဖြစ်နိုင်သောကြောင့် length-prefixed framing (`io.ReadFull`) သုံးရသည်",
      explainMy: "One `Write` ≠ One `Read` on TCP — application-level framing (length prefix or delimiter) ဖြင့် message boundaries သတ်မှတ်ရသည်။",
      distractorWhyMy: {
        "Go သည် JSON ကို TCP ပေါ် မပို့နိုင်သောကြောင့်": "JSON bytes များကို ပုံမှန်ပို့နိုင်သည်။",
        "TCP သည် 64 bytes ထက်ပို မပို့နိုင်သောကြောင့်": "TCP သည် arbitrary stream size ပို့နိုင်သည်။",
        "`net.Conn` သည် UDP သာ ဖြစ်သောကြောင့်": "`net.Dial(\"tcp\", ...)` သည် TCP stream connection ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.2",
      type: "mcq",
      conceptIds: ["ch15.toolchain"],
      sectionRef: "GO.3",
      promptMy: "Go service တွင် concurrent goroutines များက shared map/variable ကို mutex မပါဘဲ တစ်ပြိုင်နက် read/write လုပ်နေသော data races များကို စစ်ဆေးဖမ်းယူရန် မည်သည့် command ကို run ရမည်နည်း။",
      options: [
        "`go test -race ./...`",
        "`gofmt -w .`",
        "`go mod tidy`",
        "`go version`"
      ],
      answer: "`go test -race ./...`",
      explainMy: "Go's built-in Race Detector (`-race`) သည် unsynchronized concurrent memory access များကို runtime test ချိန်တွင် တိကျစွာ ဖမ်းပေးသည်။",
      distractorWhyMy: {
        "`gofmt -w .`": "Code formatting သာ လုပ်သည်။",
        "`go mod tidy`": "`go.mod`/`go.sum` dependencies ရှင်းလင်းခြင်းသာ ဖြစ်သည်။",
        "`go version`": "Installed Go version ပြခြင်းသာ ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QGO.3",
      type: "mcq",
      conceptIds: ["ch15.toolchain"],
      sectionRef: "GO.5",
      promptMy: "Go `net/http` server တွင် attacker က 10GB JSON body ပို့၍ OOM crash ဖြစ်စေခြင်းနှင့် unknown fields ထည့်ပို့ခြင်းကို ကာကွယ်ရန် မည်သည့် stdlib controls ၂ ခု တွဲသုံးရမည်နည်း။",
      options: [
        "`http.MaxBytesReader` (body size bound) နှင့် `json.NewDecoder(...).DisallowUnknownFields()`",
        "`http.ListenAndServe` default server သာ",
        "`fmt.Println(r.Body)`",
        "`os.Exit(0)`"
      ],
      answer: "`http.MaxBytesReader` (body size bound) နှင့် `json.NewDecoder(...).DisallowUnknownFields()`",
      explainMy: "Untrusted HTTP input တိုင်းကို size bound (`MaxBytesReader`) + strict schema decoding (`DisallowUnknownFields`) + server timeouts ဖြင့် ကာကွယ်ရမည်။",
      distractorWhyMy: {
        "`http.ListenAndServe` default server သာ": "Timeouts နှင့် body limits လုံးဝမပါပါ။",
        "`fmt.Println(r.Body)`": "Memory/validation protection မပေးပါ။",
        "`os.Exit(0)`": "Server တစ်ခုလုံး ပိတ်သွားမည်။"
      },
      difficulty: "core",
    },
  ],
  mockExam: {
    id: "exam-go-1",
    code: "GO-01",
    title: "Go for DevOps Mock Exam — Bounded HTTP Server, Error Wrapping & Sidecar Contract",
    durationMinutes: 60,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Go Stdlib / Offline Static Verification)",
    overviewEn:
      "Blind performance-based Go for DevOps exam. Harden an HTTP server with explicit timeouts and loopback binding, enforce bounded JSON decoding with DisallowUnknownFields, and configure a sidecar health-probe Compose definition.",
    tasks: [
      {
        id: "EGO-T1",
        title: "Harden Go HTTP Server (Loopback + Explicit Timeouts)",
        points: 35,
        domain: "HTTP & Security (GO.5)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/go_exam_1/server.go so `http.Server` binds to `127.0.0.1:8081` and sets `ReadHeaderTimeout`, `ReadTimeout`, and `WriteTimeout`.",
        requirementsEn: [
          "Binds to 127.0.0.1:8081",
          "Sets ReadHeaderTimeout, ReadTimeout, and WriteTimeout",
        ],
        setupCmd:
          "rm -rf /var/tmp/go_exam_1 && mkdir -p /var/tmp/go_exam_1 && printf 'package main\\n// TODO: configure http.Server\\n' > /var/tmp/go_exam_1/server.go",
        gradeCmd:
          "F=/var/tmp/go_exam_1/server.go; grep -q '127.0.0.1:8081' \"$F\" && grep -q 'ReadHeaderTimeout' \"$F\" && grep -q 'ReadTimeout' \"$F\" && grep -q 'WriteTimeout' \"$F\" && echo 'PASS: EGO-T1 (35/35)' || echo 'FAIL: EGO-T1'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/go_exam_1/server.go\npackage main\nimport (\"net/http\"; \"time\")\nfunc newServer(h http.Handler) *http.Server {\n\treturn &http.Server{Addr: \"127.0.0.1:8081\", Handler: h, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 10 * time.Second}\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/go_exam_1",
      },
      {
        id: "EGO-T2",
        title: "Implement Bounded Strict JSON Decoding Helper",
        points: 35,
        domain: "API Validation (GO.5)",
        risk: "modifies-files",
        ticketPromptEn:
          "Write /var/tmp/go_exam_2/decode.go using `http.MaxBytesReader` and `DisallowUnknownFields()` to safely decode untrusted JSON request bodies.",
        requirementsEn: [
          "Uses http.MaxBytesReader and DisallowUnknownFields()",
        ],
        setupCmd: "rm -rf /var/tmp/go_exam_2 && mkdir -p /var/tmp/go_exam_2",
        gradeCmd:
          "F=/var/tmp/go_exam_2/decode.go; grep -q 'MaxBytesReader' \"$F\" && grep -q 'DisallowUnknownFields' \"$F\" && echo 'PASS: EGO-T2 (35/35)' || echo 'FAIL: EGO-T2'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/go_exam_2/decode.go\npackage main\nimport (\"encoding/json\"; \"net/http\")\nfunc decodeJSON(w http.ResponseWriter, r *http.Request, dst any) error {\n\tr.Body = http.MaxBytesReader(w, r.Body, 1<<20)\n\tdec := json.NewDecoder(r.Body)\n\tdec.DisallowUnknownFields()\n\treturn dec.Decode(dst)\n}\nEOF",
        cleanCmd: "rm -rf /var/tmp/go_exam_2",
      },
      {
        id: "EGO-T3",
        title: "Write Go Sidecar Health-Probe Integration Spec",
        points: 30,
        domain: "FastAPI Go Sidecar (GO.6)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create /var/tmp/go_exam_3/sidecar.json specifying `{\"upstream\": \"http://fastapi:8000/healthz\", \"interval_seconds\": 10, \"expose_path\": \"/ready\"}`.",
        requirementsEn: [
          "Valid JSON with upstream, interval_seconds == 10, and expose_path == '/ready'",
        ],
        setupCmd: "rm -rf /var/tmp/go_exam_3 && mkdir -p /var/tmp/go_exam_3",
        gradeCmd:
          "python3 -c \"import json; d=json.load(open('/var/tmp/go_exam_3/sidecar.json')); assert d['upstream']=='http://fastapi:8000/healthz' and d['interval_seconds']==10 and d['expose_path']=='/ready'\" 2>/dev/null && echo 'PASS: EGO-T3 (30/30)' || echo 'FAIL: EGO-T3'",
        solutionCmd:
          "printf '{\"upstream\":\"http://fastapi:8000/healthz\",\"interval_seconds\":10,\"expose_path\":\"/ready\"}\\n' > /var/tmp/go_exam_3/sidecar.json",
        cleanCmd: "rm -rf /var/tmp/go_exam_3",
      },
    ],
  },
};
