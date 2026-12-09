import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const SRE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Telemetry Pipeline",
    tag: "OTEL + TLS",
    tagTone: "accent",
    heading: "App → OpenTelemetry Collector (Auth + PII Redaction) → Prometheus / Loki / Tempo",
    bodyMy: "Metrics (Prometheus), structured JSON Logs (Loki), နှင့် Distributed Traces (Jaeger/Tempo) အားလုံးကို **OpenTelemetry** Collector မှတစ်ဆင့် mTLS + PII redaction ဖြင့် ပို့ဆောင်သည်။",
    kpis: [{ label: "Signals", value: "Metrics · Logs · Traces" }, { label: "Security", value: "TLS + PII Redact", tone: "accent" }],
    diffs: [{ kind: "err", symbol: "!", text: "Logs နှင့် trace attributes ထဲ Authorization header / PII များ လုံးဝမပါဝင်အောင် ingest မှာ redact လုပ်ပါ" }],
  },
  {
    shortLabel: "2. SLO & Burn Rate",
    tag: "RELIABILITY",
    tagTone: "ok",
    heading: "SLI → SLO (99.9%) → Error Budget (0.1%) → Multi-Window Burn-Rate Alert → Blameless Postmortem",
    bodyMy: "Cause-based noisy CPU alerts အစား user-facing **SLI**/**SLO** နှင့် **Error Budget** **Burn Rate** ဖြင့် page လုပ်ပြီး incident ပြီးတိုင်း Blameless **Postmortem** ရေးသည်။",
    kpis: [{ label: "99.9% SLO", value: "43.2m / 30d Budget", tone: "ok" }, { label: "Culture", value: "Blameless RCA" }],
    diffs: [{ kind: "add", symbol: "+", text: "Alertmanager silences နှင့် acks များကို audit trail မှတ်တမ်းတင်ထားပါ" }],
  },
];

function SreObservabilityDiagram() {
  return (
    <DiagramStage
      title="SreObservabilityDiagram — Unified Telemetry, SLO Burn-Rate Alerting & SRE Loop"
      sectionRef="S.1"
      steps={SRE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Observability pipeline and SRE SLO burn-rate loop">
          {[
            { t: "1. 4 Golden Signals", s: "Lat · Traf · Err · Sat", x: 20, hi: step === 0 },
            { t: "2. OTel Collector", s: "mTLS + PII Redact", x: 205, hi: step === 0 },
            { t: "3. Prom / Loki / Trace", s: "RBAC + KMS At-Rest", x: 390, hi: step === 1 },
            { t: "4. SLO Burn Alert", s: "Incident → Postmortem", x: 575, hi: step === 1 },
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

const SRE_INCIDENT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Multi-Window Burn Rate",
    tag: "PAGE GATE",
    tagTone: "danger",
    heading: "5m + 1h Burn Rate > 14.4x → Fast Page (2% Budget Burned in 1h)",
    bodyMy: "Short window (5m) နှင့် long window (1h) နှစ်ခုလုံး error budget burn rate threshold ကျော်မှ page လုပ်ခြင်းဖြင့် brief blip false positives ကို ဖယ်ရှားပြီး real outage ကို မြန်မြန်သိနိုင်သည်။",
    kpis: [{ label: "Fast Burn", value: "14.4x (5m & 1h)", tone: "danger" }, { label: "Budget/hr", value: "2% consumed" }],
    diffs: [{ kind: "err", symbol: "!", text: "CPU spike ထက် user-facing 5xx / p99 symptom ကိုသာ page လုပ်သည်" }],
  },
  {
    shortLabel: "2. Trace-Log Correlation & Postmortem",
    tag: "MITIGATE → RCA",
    tagTone: "ok",
    heading: "Mitigate First (Rollback/Failover) → Correlate trace_id → Blameless Postmortem",
    bodyMy: "Incident Commander ဦးဆောင်၍ user impact ကို အရင် mitigate (rollback/failover) လုပ်ပြီးနောက် `trace_id` ဖြင့် root span + structured logs ကို ချိတ်ဆက်ကာ owner + due-date ပါ blameless postmortem ရေးသည်။",
    kpis: [{ label: "Order", value: "Mitigate → RCA", tone: "ok" }, { label: "Link Key", value: "trace_id" }],
    diffs: [{ kind: "add", symbol: "+", text: "Action item တိုင်းတွင် single owner + tracking ticket + due date ပါရသည်" }],
  },
];

function SreIncidentBurnRateDiagram() {
  return (
    <DiagramStage
      title="SreIncidentBurnRateDiagram — Multi-Window Burn-Rate Alert → Incident Roles → Blameless Postmortem"
      sectionRef="S.5"
      steps={SRE_INCIDENT_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="SRE burn-rate alerting to incident response and blameless postmortem lifecycle">
          {[
            { t: "1. PromQL Ratio", s: "5xx / total (5m,1h)", x: 20, hi: step === 0 },
            { t: "2. Burn Alert", s: "rate > 14.4x → Page", x: 205, hi: step === 0 },
            { t: "3. IC + Mitigate", s: "Rollback · trace_id", x: 390, hi: step === 1 },
            { t: "4. Postmortem", s: "Systemic Fix + Due", x: 575, hi: step === 1 },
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

export const SRE_COURSE: CourseTrack = {
  id: "sre",
  number: "08",
  slug: "sre",
  titleEn: "Observability & SRE (Beginner to Advanced)",
  titleMy: "Observability & SRE (Tracks 1–13): Four Golden Signals, Prometheus/PromQL, Structured Logs, OpenTelemetry, Tracing, Grafana, Burn-Rate Alerts, SLOs & Blameless Postmortems",
  referenceBook: "Google SRE Book & Workbook · Becoming SRE (O'Reilly) · Prometheus · OpenTelemetry · Grafana · DORA · 2026 Curriculum (Tracks 1–13)",
  subtitleMy: "Four Golden Signals နှင့် Prometheus/PromQL မှစ၍ JSON Logs + PII Redaction, OpenTelemetry Collector, Jaeger/Tempo Distributed Tracing, Multi-Window Burn-Rate Alerting, SLI/SLO/Error Budgets နှင့် Blameless Postmortems အထိ Tracks 1–13 အပြည့်အစုံ။",
  modules: [
    {
      id: "sre-m1",
      code: "S.1",
      level: "Beginner",
      titleEn: "Track 1: Monitoring Fundamentals & Four Golden Signals",
      titleMy: "Four Golden Signals (Latency, Traffic, Errors, Saturation), White-Box vs Black-Box & Symptom-Based Alerting",
      summaryMy: "Dashboard များစွာ ဆွဲထားရုံဖြင့် system မလုံခြုံပါ — **Four Golden Signals** နှင့် user-facing symptom-based alerting ကသာ alert fatigue မရှိဘဲ outage အစစ်ကို ဖမ်းပေးသည်။",
      diagram: () => <SreObservabilityDiagram />,
      deepDiveMy: [
        "**Dickerson Hierarchy of Reliability (*Becoming SRE* Ch 14):** Reliability ကို အောက်ခြေမှ အပေါ်သို့ အဆင့်လိုက် တည်ဆောက်ရသည် — `Monitoring` (အခြေခံအုတ်မြစ်) → `Incident Response` → `Postmortem / RCA` → `Testing & Release` → `Capacity Planning` → `Development` → `Product`။ Monitoring မခိုင်မာဘဲ advanced resilience ကို ခုန်ကျော်မရပါ။",
        "**Four Golden Signals (SRE Book Ch.6):** (1) **Latency** (request ကြာချိန် — p95/p99 ကြည့်, average မကြည့်ရ!), (2) **Traffic** (req/sec), (3) **Errors** (5xx rate %), (4) **Saturation** (CPU/RAM/disk queue ဘယ်လောက်ပြည့်နေပြီလဲ)။",
        "**White-Box vs Black-Box:** White-box = app internal metrics/logs (`/metrics`); Black-box = external user perspective (synthetic HTTP probe)။",
        "**Symptom vs Cause Alerting:** CPU 85% တက်ရုံဖြင့် ည ၃ နာရီ page မလုပ်ဘဲ (cause) user 5xx error rate သို့ p99 latency ကျော်မှ (symptom) page လုပ်ပါ။",
      ],
      keyPointsMy: [
        "Monitor the Four Golden Signals and measure tail latency (p95/p99), not misleading averages.",
        "Page on-call engineers on user-facing symptoms, not noisy internal causes.",
      ],
    },
    {
      id: "sre-m2",
      code: "S.2",
      level: "Beginner",
      titleEn: "Tracks 2 & 3: Metrics, Prometheus, PromQL & Recording Rules",
      titleMy: "Prometheus Pull Model, `node_exporter`, TLS Metrics Endpoints, `rate()`/`histogram_quantile()` & Cardinality Safety",
      summaryMy: "**Prometheus** သည် `/metrics` endpoints များမှ time-series metrics များကို pull-scrape လုပ်၍ **PromQL** ဖြင့် query/alert လုပ်ပေးသည်။",
      deepDiveMy: [
        "**Prometheus Data Model & Scraping:** `metric_name{label=\"value\"} timestamp value`။ `scrape_configs` ဖြင့် app နှင့် Linux `node_exporter` ကို scrape လုပ်ပြီး **TLS + Auth** ဖြင့် metric endpoints ကို ကာကွယ်ပါ (never plaintext scrape in prod)။",
        "**4 Prometheus Metric Types & Essential PromQL:** **Counter** (အတက်သာရှိ — `rate()`/`increase()` အမြဲသုံး), **Gauge** (တက်/ဆင်း — RAM/queue depth), **Histogram** (`_bucket{le=...}` — pods အားလုံးပေါင်း၍ `histogram_quantile(0.99, sum by (le) (rate(...[5m])))` တွက်နိုင်), **Summary** (client-side quantiles — pods များကြား aggregate လုပ်မရ)။",
        "**High-Cardinality Danger & Recording Rules:** `user_id` သို့ raw URL path ကဲ့သို့ unbounded values များကို label မထည့်ရ (TSDB OOM ဖြစ်မည်!)။ Heavy dashboard queries များကို **Recording Rules** ဖြင့် pre-compute လုပ်ထားပါ။",
      ],
      commands: [
        { cmd: "promtool check config prometheus.yml && promtool check rules alerts.yml", noteMy: "Prometheus config နှင့် alert/recording rules syntax ကို deploy မလုပ်မီ စစ်ဆေးခြင်း" },
      ],
      warningMy: "NEVER put unbounded high-cardinality values (`user_id`, `email`, `request_id`) into Prometheus labels — it causes memory exhaustion!",
      keyPointsMy: [
        "Protect `/metrics` endpoints with TLS and network/auth restrictions.",
        "Use `rate()` on counters, `histogram_quantile()` for p99 latency, and Recording Rules for expensive queries.",
      ],
    },
    {
      id: "sre-m3",
      code: "S.3",
      level: "Intermediate",
      titleEn: "Track 4: Structured Logging & PII/Secret Redaction",
      titleMy: "JSON Structured Logs, Correlation IDs, Loki Pipelines & Field-Level PII/Secret Redaction",
      summaryMy: "Unstructured plain text logs များကို regex လိုက်ရှာရခက်ခဲသည်။ **JSON structured logs** + `request_id`/`trace_id` correlation နှင့် strict PII redaction သည် production standard ဖြစ်သည်။",
      deepDiveMy: [
        "**Structured JSON + Correlation ID:** Log line တိုင်းတွင် `timestamp`, `level`, `service`, `trace_id`, `msg`, `latency_ms` ပါဝင်စေ၍ distributed request တစ်ခုလုံးကို services အားလုံးကြား ချိတ်ဆက်ရှာနိုင်သည်။",
        "**Field-Level Redaction (Security):** `Authorization`, `Cookie`, passwords, API keys, နှင့် user PII များ logs ထဲ မဝင်စေရန် **allowlist** ဦးစားပေးပြီး app logger + Collector နှစ်နေရာလုံးတွင် redact/drop လုပ်ကာ seeded secret test ဖြင့် verify လုပ်ပါ။",
      ],
      keyPointsMy: [
        "Emit JSON logs with correlation/trace IDs to stdout (12-Factor XI).",
        "Redact auth headers, tokens, and PII at source and ingest; encrypt log storage at rest.",
      ],
    },
    {
      id: "sre-m4",
      code: "S.4",
      level: "Intermediate",
      titleEn: "Tracks 5 & 6: OpenTelemetry Collector & Distributed Tracing",
      titleMy: "Unified Traces/Metrics/Logs, OTel Collector (`receivers`/`processors`/`exporters`), W3C Trace Context, Sampling & Jaeger/Tempo",
      summaryMy: "**OpenTelemetry** သည် vendor lock-in မရှိဘဲ Traces, Metrics, နှင့် Logs ကို Collector pipeline တစ်ခုတည်းဖြင့် စုဆောင်း၍ **Jaeger/Tempo** တွင် request latency bottlenecks များကို မြင်သာစေသည်။",
      deepDiveMy: [
        "**OTel Collector Pipeline:** `receivers` (OTLP gRPC/HTTP with Bearer/OIDC auth) → `processors` (`batch`, `memory_limiter`, `attributes` PII redaction) → `exporters` (mTLS to Prometheus/Loki/Tempo)။",
        "**Distributed Tracing & Propagation:** Request တစ်ခုကို **Trace** တစ်ခုအဖြစ် မှတ်ပြီး service hop တိုင်းကို **Span** အဖြစ် **W3C Trace Context** (`traceparent` HTTP header) ဖြင့် propagate လုပ်သည်။",
        "**Sampling Strategies:** 100% traces သိမ်းလျှင် cost ကြီး၍ **Head-based** (probabilistic 5% at entry) သို့ **Tail-based** (100% of error & slow >500ms traces + 5% normal traces) sampling သုံးပါ။",
      ],
      keyPointsMy: [
        "Authenticate OTel Collector endpoints, enforce mTLS to backends, and strip secrets in processors.",
        "Use W3C `traceparent` propagation and tail-based sampling to keep all slow/error traces affordably.",
      ],
    },
    {
      id: "sre-m5",
      code: "S.5",
      level: "Intermediate",
      titleEn: "Tracks 7 & 8: Grafana Dashboards-as-Code & Alertmanager Burn-Rate Alerting",
      titleMy: "Grafana RBAC & Provisioned Dashboards, Alertmanager Routing/Inhibition/Silencing & Multi-Window Multi-Burn-Rate Alerts",
      summaryMy: "Dashboards များကို UI မှာ လက်ဖြင့် မဆွဲဘဲ Git ထဲ JSON/Helm dashboards-as-code ထားပြီး **Alertmanager** တွင် multi-window **Burn Rate** alerts ဖြင့် precision alerting လုပ်ရမည်။",
      diagram: () => <SreIncidentBurnRateDiagram />,
      deepDiveMy: [
        "**Grafana Security & As-Code:** Provisioned JSON dashboards in Git (zero secrets in dashboard JSON!), least-privilege Viewer/Editor **RBAC**, နှင့် scoped data-source permissions။",
        "**Alertmanager:** Routing tree (critical → PagerDuty, warning → Slack), Inhibition rules (cluster down ဖြစ်လျှင် individual pod alerts များ mute), နှင့် **audited silences** (ဘယ်သူက ဘာကြောင့် alert ကို silence လုပ်လိုက်သလဲ immutable log ကျန်)။",
        "**Multi-Window Multi-Burn-Rate (SRE Workbook Ch.5):** 5m + 1h window တွင် 14.4x burn rate (2% monthly budget in 1h) ကျော်မှ immediate page လုပ်ခြင်းဖြင့် ခဏတာ glitch များကြောင့် false-positive pages မဖြစ်စေပါ။",
      ],
      keyPointsMy: [
        "Manage Grafana dashboards as code in Git with strict RBAC and zero embedded credentials.",
        "Use multi-window multi-burn-rate alerts and maintain an immutable audit trail of alert silences.",
      ],
    },
    {
      id: "sre-m6",
      code: "S.6",
      level: "Advanced",
      titleEn: "Tracks 9, 10 & 11: SLI/SLO/Error Budgets, On-Call & Incident Management",
      titleMy: "SLI vs SLO vs Error Budget Policy, Sustainable On-Call Rotations & Incident Command Structure",
      summaryMy: "**100% reliability သည် target မဟုတ်ပါ** — **Error Budget** သည် product velocity နှင့် system stability ကို objective data ဖြင့် ညှိပေးသော SRE ၏ core science ဖြစ်သည်။",
      deepDiveMy: [
        "**SLI / SLO / Error Budget (SRE Book Ch.4):** **SLI** = `(good requests / total valid requests) * 100%`; **SLO** = `99.9%` over 30d; **Error Budget** = `0.1%` (~43.2 minutes downtime/month)။ Budget ကျန်နေလျှင် feature releases ဆက်တင်ပြီး budget ကုန်သွားလျှင် reliability/bugfix work ကိုသာ ဦးစားပေး (feature freeze)။",
        "**Managing Toil (*Becoming SRE* Ch 9 & SRE Book Ch 5):** **Toil** ဆိုသည်မှာ *manual, repetitive, automatable, tactical, enduring value မရှိ, နှင့် service growth အလိုက် linearly တိုးလာသော* အလုပ်များဖြစ်သည်။ SRE သည် toil ကို အလုပ်ချိန် `< 50%` အောက် ထိန်းထားမှ ကျန်အချိန်တွင် automation နှင့် reliability engineering လုပ်နိုင်မည်။",
        "**Sustainable On-Call (SRE Book Ch.11):** Escalation tiers (Primary → Secondary → Manager), handoff notes, နှင့် shift တစ်ခုလျှင် actionable pages နည်းအောင် toil/noisy alerts များ ဖယ်ရှားခြင်း။",
        "**Incident Management (SRE Book Ch.14):** Roles ခွဲထားပါ — **Incident Commander (IC)** (coordinates, does NOT SSH debug), **Operations Lead** (mitigates/rollbacks), **Communications Lead** (status page updates every 15–30m)။ Mitigate first (rollback/failover), deep root-cause later!",
      ],
      keyPointsMy: [
        "Error Budget (`100% - SLO`) objectively balances release speed and reliability.",
        "During outages, mitigate user impact first under clear Incident Commander roles.",
      ],
    },
    {
      id: "sre-m7",
      code: "S.7",
      level: "Advanced",
      titleEn: "Tracks 12 & 13: Blameless Postmortems & DORA Metrics",
      titleMy: "Blameless RCA Structure, Concrete Action Items (Owner + Deadline) & DORA Elite Benchmarks",
      summaryMy: "Incident တိုင်းသည် system ကို ပိုခိုင်မာစေမည့် သင်ခန်းစာဖြစ်သည်။ လူကို အပြစ်မတင်ဘဲ **Blameless Postmortem** ဖြင့် systemic weakness ကို အပြီးတိုင် ပြင်ဆင်ရမည်။",
      deepDiveMy: [
        "**Blameless Culture & Psychological Safety (*Becoming SRE* Ch 3 & 10, SRE Book Ch 15):** Engineer တစ်ဦး မှား run မိလျှင် \"ဘယ်သူမှားလဲ\" မမေးဘဲ \"ဘာကြောင့် system/guardrail က ဒီအမှားကို ခွင့်ပြုခဲ့တာလဲ\" ဟု မေး၍ guardrails (CI gate, confirmation, canary) ထည့်ပါ။ **Psychological safety** ရှိမှသာ အဖွဲ့သားများက near-misses နှင့် အမှားများကို မဖုံးကွယ်ဘဲ ပွင့်ပွင့်လင်းလင်း မျှဝေ၍ system တစ်ခုလုံး ပိုခိုင်မာလာမည်။",
        "**Postmortem Sections:** Impact summary, Root Cause Analysis (5 Whys), exact UTC Timeline, What went well / What went poorly, နှင့် **Priority Action Items (every item MUST have a single owner + due date + tracking ticket)**။",
        "**DORA Metrics Feedback Loop (Track 13):** Deploy on demand, Lead Time < 1 day, CFR < 5%, MTTR < 1 hour ဖြစ်/မဖြစ် postmortems နှင့် pipeline metrics များဖြင့် စဉ်ဆက်မပြတ် တိုင်းတာပါ။",
      ],
      keyPointsMy: [
        "Blameless postmortems fix systems and guardrails, never punish individuals.",
        "Every postmortem must produce tracked action items with clear owners and deadlines.",
      ],
    },
  ],
  traces: [
    {
      id: "trace.sre.slo",
      command: "python3 -c \"slo=99.9; print(f'ErrorBudget={30*24*60*(1-slo/100):.1f} min/30d')\"",
      sectionRef: "S.6",
      steps: [
        {
          layer: "user",
          whatMy: "30-day rolling window အတွက် SLO percentage မှ allowable Error Budget minutes ကို တိကျစွာ တွက်ချက်သည်။",
          whyMy: "Engineering team နှင့် product owners ကြား concrete reliability budget သတ်မှတ်နိုင်ရန်။",
          verifyWith: "python3 -c \"print(round(30*24*60*0.001, 1))\"",
          beyondBook: false,
        },
      ],
    },
  ],
  labs: [
    {
      id: "LS.1",
      titleMy: "Telemetry PII/Secret Redaction Audit & Error Budget Calculator",
      sectionRefs: ["S.3", "S.6"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LS.1.1",
          titleMy: "JSON Log Stream မှ Authorization Bearer Token ကို Redact လုပ်ပြီး Seeded Secret မကျန်ကြောင်း Verify လုပ်ပါ",
          setup: "rm -rf /tmp/lt_sre_1 && mkdir -p /tmp/lt_sre_1 && printf '{\"level\":\"info\",\"authorization\":\"Bearer SECRET_JWT_999\",\"path\":\"/api/v1\"}\\n' > /tmp/lt_sre_1/raw.log",
          command: "python3 -c \"import json; d=json.load(open('/tmp/lt_sre_1/raw.log')); d['authorization']='[REDACTED]'; open('/tmp/lt_sre_1/clean.log','w').write(json.dumps(d)+'\\n')\" && ! grep -q 'SECRET_JWT_999' /tmp/lt_sre_1/clean.log && grep -q 'REDACTED' /tmp/lt_sre_1/clean.log && echo 'TELEMETRY_REDACTED_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Cleaned JSON log ထဲတွင် `SECRET_JWT_999` လုံးဝမကျန်ဘဲ `[REDACTED]` ဖြစ်သွားကြောင်း `TELEMETRY_REDACTED_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "TELEMETRY_REDACTED_OK", hintMy: "Seeded secret token ကို redact လုပ်ပြီးဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:TELEMETRY_REDACTED_OK",
            failHintMy: "Seeded secret token ကို redact လုပ်ပြီးဖြစ်ရမည်။",
            passTraceMy: "Gate pass — 30-day rolling window အတွက် SLO percentage မှ allowable Error Budget minutes ကို တိကျစွာ တွက်ချက်သည်။",
          },
          traceId: "trace.sre.slo",
          animation: { scene: "SreTelemetrySlo2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_sre_1"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LS.2",
      titleMy: "PromQL Golden Signals (p99 & 5xx Ratio) + Multi-Window Burn-Rate Alert Rule Lab",
      sectionRefs: ["S.1", "S.2", "S.5"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LS.2.1",
          titleMy: "Noisy CPU alert ကို 99.9% SLO Multi-Window Burn-Rate (5m + 1h > 14.4 * 0.001) နှင့် p99 latency PromQL recording rule အဖြစ် ပြောင်းလဲစစ်ဆေးပါ",
          setup: "rm -rf /var/tmp/lt_sre_2 && mkdir -p /var/tmp/lt_sre_2 && printf 'alert: HighCPU\\nexpr: node_cpu > 80\\n' > /var/tmp/lt_sre_2/alerts.yaml",
          command: "cat <<'EOF' > /var/tmp/lt_sre_2/alerts.yaml\ngroups:\n  - name: api-slo-rules\n    rules:\n      - record: api:http_request_duration_seconds:p99\n        expr: histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))\n      - alert: ApiHighErrorBudgetBurnFast\n        expr: |\n          (sum(rate(http_requests_total{status=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m])) > (14.4 * 0.001))\n          and\n          (sum(rate(http_requests_total{status=~\"5..\"}[1h])) / sum(rate(http_requests_total[1h])) > (14.4 * 0.001))\n        for: 2m\n        labels: { severity: page }\nEOF\ngrep -q 'histogram_quantile(0.99' /var/tmp/lt_sre_2/alerts.yaml && grep -q '14.4 \\* 0.001' /var/tmp/lt_sre_2/alerts.yaml && grep -q '\\[1h\\]' /var/tmp/lt_sre_2/alerts.yaml && echo 'SRE_BURN_RATE_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "p99 histogram_quantile recording rule နှင့် 5m+1h multi-window burn-rate alert rule မှန်ကန်ပြီး `SRE_BURN_RATE_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "SRE_BURN_RATE_OK", hintMy: "histogram_quantile(0.99) နှင့် 5m+1h multi-window 14.4x burn rate ပါဝင်ရမည်။" }],
          gate: {
            validator: "contains:SRE_BURN_RATE_OK",
            failHintMy: "histogram_quantile(0.99) နှင့် 5m+1h multi-window 14.4x burn rate ပါဝင်ရမည်။",
            passTraceMy: "Gate pass — 30-day rolling window အတွက် SLO percentage မှ allowable Error Budget minutes ကို တိကျစွာ တွက်ချက်သည်။",
          },
          traceId: "trace.sre.slo",
          animation: { scene: "SreTelemetrySlo2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_sre_2"],
          capturedOn: "Rocky Linux 9/10 (PromQL rule audit)",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LS.3",
      titleMy: "OpenTelemetry `trace_id` Log-Span Correlation & Blameless Incident Postmortem Lab",
      sectionRefs: ["S.4", "S.7"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LS.3.1",
          titleMy: "Slow request `trace_id` ဖြင့် structured log နှင့် OTel span ကို correlate လုပ်ပြီး owner + due_date ပါ blameless postmortem JSON ကို validate လုပ်ပါ",
          setup: "rm -rf /var/tmp/lt_sre_3 && mkdir -p /var/tmp/lt_sre_3 && printf '{\"trace_id\":\"tr-991\",\"service\":\"api\",\"status\":504,\"msg\":\"db pool timeout\"}\\n' > /var/tmp/lt_sre_3/logs.jsonl && printf '{\"trace_id\":\"tr-991\",\"span\":\"pgx.query\",\"duration_ms\":3120}\\n' > /var/tmp/lt_sre_3/spans.jsonl",
          command: "python3 - <<'PY'\nimport json\nlog = json.load(open('/var/tmp/lt_sre_3/logs.jsonl'))\nspan = json.load(open('/var/tmp/lt_sre_3/spans.jsonl'))\nassert log['trace_id'] == span['trace_id'] and span['duration_ms'] > 3000\npm = {\n  'incident_id': 'INC-2026-042',\n  'blameless': True,\n  'correlated_trace_id': log['trace_id'],\n  'mitigation': 'Rolled back v2.4 and increased pgxpool MaxConns',\n  'action_items': [{'task': 'Add connection pool saturation alert', 'owner': 'sre-team', 'due_date': '2026-12-20'}]\n}\nassert pm['blameless'] and pm['action_items'][0]['owner'] and pm['action_items'][0]['due_date']\nprint('OTEL_CORRELATED_POSTMORTEM_OK')\nPY",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "`trace_id` correlation နှင့် owner + due_date ပါ blameless postmortem validation အောင်မြင်၍ `OTEL_CORRELATED_POSTMORTEM_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "OTEL_CORRELATED_POSTMORTEM_OK", hintMy: "Log+span trace_id ကိုက်ညီပြီး action item တွင် owner + due_date ပါရမည်။" }],
          gate: {
            validator: "contains:OTEL_CORRELATED_POSTMORTEM_OK",
            failHintMy: "Log+span trace_id ကိုက်ညီပြီး action item တွင် owner + due_date ပါရမည်။",
            passTraceMy: "Gate pass — 30-day rolling window အတွက် SLO percentage မှ allowable Error Budget minutes ကို တိကျစွာ တွက်ချက်သည်။",
          },
          traceId: "trace.sre.slo",
          animation: { scene: "SreTelemetrySlo2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_sre_3"],
          capturedOn: "Rocky Linux 9/10 (OTel & postmortem verification)",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QS.1",
      type: "mcq",
      conceptIds: ["sre.slo.error-budget"],
      sectionRef: "S.6",
      promptMy: "30-day rolling window အတွက် Service တစ်ခု၏ Availability **SLO** ကို `99.9%` သတ်မှတ်ထားပါက ၎င်း၏ **Error Budget** (allowable downtime) မှာ ခန့်မှန်းခြေ မည်မျှနည်း။",
      options: [
        "0.1% (~43.2 minutes per 30 days)",
        "10% (~72 hours per 30 days)",
        "0 seconds (zero downtime allowed ever)",
        "50% (15 days)"
      ],
      answer: "0.1% (~43.2 minutes per 30 days)",
      explainMy: "`30 days × 24h × 60m = 43,200 minutes`; `0.1%` သည် `43.2 minutes` ဖြစ်သည်။",
      distractorWhyMy: {
        "10% (~72 hours per 30 days)": "၎င်းသည် 90% SLO အတွက်သာ ဖြစ်သည်။",
        "0 seconds (zero downtime allowed ever)": "100% SLO သည် မဖြစ်နိုင်ဘဲ innovation ကို ရပ်တန့်စေသည်။",
        "50% (15 days)": "50% availability သည် unusable service ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QS.2",
      type: "mcq",
      conceptIds: ["sre.metrics.cardinality"],
      sectionRef: "S.2",
      promptMy: "Prometheus metric labels များထဲတွင် `user_id` သို့ `email` ကဲ့သို့ unbounded values များကို အဘယ်ကြောင့် ဘယ်တော့မှ မထည့်သင့်သနည်း။",
      options: [
        "Unique label combination တိုင်းက time-series အသစ်တစ်ခု ဖန်တီးသဖြင့် high-cardinality explosion ဖြစ်ပြီး Prometheus TSDB RAM OOM crash ဖြစ်စေသောကြောင့်",
        "Prometheus သည် string labels ကို မပံ့ပိုးသောကြောင့်",
        "Grafana သည် 2 labels ထက်ပို မပြနိုင်သောကြောင့်",
        "PromQL သည် lowercase letters ကိုသာ ဖတ်နိုင်သောကြောင့်"
      ],
      answer: "Unique label combination တိုင်းက time-series အသစ်တစ်ခု ဖန်တီးသဖြင့် high-cardinality explosion ဖြစ်ပြီး Prometheus TSDB RAM OOM crash ဖြစ်စေသောကြောင့်",
      explainMy: "High-cardinality user IDs များကို metrics labels အစား structured logs နှင့် distributed traces ထဲတွင်သာ (redacted/hashed) ထားရသည်။",
      distractorWhyMy: {
        "Prometheus သည် string labels ကို မပံ့ပိုးသောကြောင့်": "Labels အားလုံးသည် strings ဖြစ်သော်လည်း low-cardinality (bounded set) ဖြစ်ရမည်။",
        "Grafana သည် 2 labels ထက်ပို မပြနိုင်သောကြောင့်": "Grafana က labels များစွာ ပြနိုင်သည်။",
        "PromQL သည် lowercase letters ကိုသာ ဖတ်နိုင်သောကြောင့်": "Case sensitivity နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QS.3",
      type: "mcq",
      conceptIds: ["sre.incident.blameless-postmortem"],
      sectionRef: "S.7",
      promptMy: "Google SRE **Blameless Postmortem** ၏ အဓိက ရည်ရွယ်ချက်မှာ အဘယ်နည်း။",
      options: [
        "လူကို အပြစ်မတင်ဘဲ အမှားဖြစ်ခွင့်ပေးခဲ့သော systemic weakness/guardrail ကို ရှာဖွေပြင်ဆင်ပြီး owner + deadline ပါ concrete action items ချမှတ်ရန်",
        "အမှားလုပ်မိသော engineer ကို အလုပ်ထုတ်ရန်",
        "Incident ဖြစ်ခဲ့ကြောင်း ဖုံးကွယ်ထားရန်",
        "Monitoring alerts အားလုံး ပိတ်ပစ်ရန်"
      ],
      answer: "လူကို အပြစ်မတင်ဘဲ အမှားဖြစ်ခွင့်ပေးခဲ့သော systemic weakness/guardrail ကို ရှာဖွေပြင်ဆင်ပြီး owner + deadline ပါ concrete action items ချမှတ်ရန်",
      explainMy: "Blameless culture သည် engineers များကို အမှန်အတိုင်း မြန်မြန် report လုပ်ရဲစေပြီး system resilience ကို တကယ်တိုးတက်စေသည်။",
      distractorWhyMy: {
        "အမှားလုပ်မိသော engineer ကို အလုပ်ထုတ်ရန်": "Punitive culture သည် အမှားဖုံးကွယ်မှုနှင့် ထပ်တလဲလဲ outages ကိုသာ ဖြစ်စေသည်။",
        "Incident ဖြစ်ခဲ့ကြောင်း ဖုံးကွယ်ထားရန်": "Transparency နှင့် learning သည် SRE ၏ အခြေခံဖြစ်သည်။",
        "Monitoring alerts အားလုံး ပိတ်ပစ်ရန်": "Outages ကို မမြင်ရတော့ဘဲ ပိုဆိုးစေမည်။"
      },
      difficulty: "core",
    },
    {
      id: "QS.4",
      type: "mcq",
      conceptIds: ["sre.monitoring.golden-signals"],
      sectionRef: "S.1",
      promptMy: "Google SRE **Four Golden Signals** တွင် ပါဝင်သော signals ၄ ခုနှင့် average latency ထက် p95/p99 tail latency ကို ဘာကြောင့် ဦးစားပေးကြည့်ရသနည်း။",
      options: [
        "Latency, Traffic, Errors, Saturation — average latency သည် slow outlier requests (1–5% users ခံစားနေရသော 3s timeout) ကို ဖုံးကွယ်ထားတတ်၍ p95/p99 percentiles ဖြင့်သာ မြင်နိုင်သည်",
        "CPU, RAM, Disk, Uptime — average latency သည် အမြဲတမ်း အတိကျဆုံးဖြစ်သည်",
        "Git commits, PR size, Lines of code, Build time",
        "Firewall rules, SSH keys, TLS certs, DNS TTL"
      ],
      answer: "Latency, Traffic, Errors, Saturation — average latency သည် slow outlier requests (1–5% users ခံစားနေရသော 3s timeout) ကို ဖုံးကွယ်ထားတတ်၍ p95/p99 percentiles ဖြင့်သာ မြင်နိုင်သည်",
      explainMy: "Requests 99% က 20ms ဖြစ်ပြီး 1% က 5,000ms ကြာနေလျှင် average သည် ~70ms သာ ပြနေမည်ဖြစ်သော်လည်း p99 latency က 5,000ms user pain ကို ချက်ချင်း ဖော်ထုတ်ပေးသည်။",
      distractorWhyMy: {
        "CPU, RAM, Disk, Uptime — average latency သည် အမြဲတမ်း အတိကျဆုံးဖြစ်သည်": "Host resource utilization သည် cause-based metric ဖြစ်ပြီး Golden Signals (user-facing symptoms) မဟုတ်ပါ။",
        "Git commits, PR size, Lines of code, Build time": "Development activity metrics များသာ ဖြစ်သည်။",
        "Firewall rules, SSH keys, TLS certs, DNS TTL": "Security/network configuration items များ ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QS.5",
      type: "mcq",
      conceptIds: ["sre.alerting.burn-rate"],
      sectionRef: "S.5",
      promptMy: "On-call engineer များ alert fatigue မဖြစ်စေရန် `CPU > 80% for 1m` paging alert အစား **Multi-Window SLO Burn-Rate Alerting** ကို ဘာကြောင့် သုံးသင့်သနည်း။",
      options: [
        "CPU မြင့်သော်လည်း user latency/error မထိခိုက်လျှင် ညဘက် page မလုပ်ဘဲ၊ error budget ကို မြန်မြန်ကုန်စေသည့် တကယ့် user-impacting outage (short + long window နှစ်ခုလုံး burn rate မြင့်မှ) တွင်သာ page လုပ်သောကြောင့်",
        "Burn-rate alerts များသည် Prometheus မလိုဘဲ အလုပ်လုပ်သောကြောင့်",
        "CPU > 80% သည် Linux server များတွင် ဘယ်တော့မှ မဖြစ်နိုင်သောကြောင့်",
        "Error budget ကို အမြဲ 100% ဖြစ်အောင် အလိုအလျောက် ပြင်ပေးသောကြောင့်"
      ],
      answer: "CPU မြင့်သော်လည်း user latency/error မထိခိုက်လျှင် ညဘက် page မလုပ်ဘဲ၊ error budget ကို မြန်မြန်ကုန်စေသည့် တကယ့် user-impacting outage (short + long window နှစ်ခုလုံး burn rate မြင့်မှ) တွင်သာ page လုပ်သောကြောင့်",
      explainMy: "Symptom-based multi-window burn-rate alerts (e.g., 5m & 1h burn rate > 14.4x) သည် fast detection နှင့် low false-positive rate နှစ်ခုလုံးကို တစ်ပြိုင်နက် ပေးစွမ်းသည်။",
      distractorWhyMy: {
        "Burn-rate alerts များသည် Prometheus မလိုဘဲ အလုပ်လုပ်သောကြောင့်": "Prometheus recording/alerting rules ဖြင့် တွက်ချက်လေ့ရှိသည်။",
        "CPU > 80% သည် Linux server များတွင် ဘယ်တော့မှ မဖြစ်နိုင်သောကြောင့်": "Batch jobs/GC spikes များတွင် ခဏတာ မြင့်တတ်ပြီး user impact မရှိဘဲ noisy page ဖြစ်စေတတ်သည်။",
        "Error budget ကို အမြဲ 100% ဖြစ်အောင် အလိုအလျောက် ပြင်ပေးသောကြောင့်": "Alerting သည် outage ကို ဖော်ထုတ်ပေးရုံသာဖြစ်ပြီး auto-fix မဟုတ်ပါ။"
      },
      difficulty: "deep",
    },
    {
      id: "QS.6",
      type: "spot-the-bug",
      conceptIds: ["sre.promql.latency-errors"],
      sectionRef: "S.2",
      promptMy: "PromQL query `histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m]))` ကို multi-pod API service ပေါ် run ရာ cluster တစ်ခုလုံး၏ aggregate p99 မရဘဲ instance တစ်ခုချင်းစီ ခွဲထွက်နေသည်။ မည်သည့် aggregation clause လိုအပ်သနည်း။",
      options: [
        "`sum by (le) (rate(http_request_duration_seconds_bucket[5m]))` ဖြင့် `le` bucket label ကို ချန်၍ pods အားလုံးကို အရင်ပေါင်း (sum) ပြီးမှ `histogram_quantile` တွက်ရသည်",
        "`avg(http_request_duration_seconds_bucket)` ဖြင့် `le` label ကို ဖျက်ပစ်ရသည်",
        "`rate()` ကို ဖယ်ပြီး raw counter ကို တိုက်ရိုက်ထည့်ရသည်",
        "`user_id` label ကို `by (user_id)` ထည့်ပေးရသည်"
      ],
      answer: "`sum by (le) (rate(http_request_duration_seconds_bucket[5m]))` ဖြင့် `le` bucket label ကို ချန်၍ pods အားလုံးကို အရင်ပေါင်း (sum) ပြီးမှ `histogram_quantile` တွက်ရသည်",
      explainMy: "Prometheus histogram quantiles ကို pods အများကြီးပေါ် aggregate လုပ်ရန် `le` (less-than-or-equal bucket) label ကို ထိန်းထားပြီး `sum by (le)` လုပ်မှ မှန်ကန်သော p99 ရသည်။",
      distractorWhyMy: {
        "`avg(http_request_duration_seconds_bucket)` ဖြင့် `le` label ကို ဖျက်ပစ်ရသည်": "`le` label ပျောက်သွားလျှင် `histogram_quantile` တွက်မရပါ။",
        "`rate()` ကို ဖယ်ပြီး raw counter ကို တိုက်ရိုက်ထည့်ရသည်": "Cumulative counter ပေါ် rate window မသုံးလျှင် process start ကတည်းက ပျမ်းမျှသာ ဖြစ်သွားမည်။",
        "`user_id` label ကို `by (user_id)` ထည့်ပေးရသည်": "High-cardinality explosion ဖြစ်စေမည်။"
      },
      difficulty: "deep",
    },
    {
      id: "QS.7",
      type: "output-interpret",
      conceptIds: ["sre.tracing.otel-correlation"],
      sectionRef: "S.4",
      promptMy: "User checkout request တစ်ခု 3.2s ကြာသွားသည်ကို debug လုပ်ရာ API log တွင် `trace_id=tr-991` ပါပြီး OpenTelemetry trace waterfall တွင် `api-handler (3200ms) → pgx.query (3120ms)` ဟု ပြနေသည်။ ဘယ်အလွှာကို အရင် troubleshoot လုပ်သင့်သနည်း။",
      options: [
        "Database query / connection pool (`pgx.query` က 3120ms/3200ms = 97.5% latency ယူနေ၍ slow SQL/index/pool contention ကို အရင်စစ်ရမည်)",
        "Frontend CSS rendering ကို အရင်ပြင်ရမည်",
        "DNS TTL ကို ပြောင်းရမည်",
        "TLS certificate သက်တမ်းကို တိုးရမည်"
      ],
      answer: "Database query / connection pool (`pgx.query` က 3120ms/3200ms = 97.5% latency ယူနေ၍ slow SQL/index/pool contention ကို အရင်စစ်ရမည်)",
      explainMy: "Distributed tracing နှင့် log `trace_id` correlation သည် request latency ၏ critical path bottleneck (`pgx.query` 97.5%) ကို စက္ကန့်ပိုင်းအတွင်း တိကျစွာ ညွှန်ပြပေးသည်။",
      distractorWhyMy: {
        "Frontend CSS rendering ကို အရင်ပြင်ရမည်": "Server-side DB span latency နှင့် မဆိုင်ပါ။",
        "DNS TTL ကို ပြောင်းရမည်": "Bottleneck သည် `pgx.query` span ထဲတွင် ဖြစ်နေသည်။",
        "TLS certificate သက်တမ်းကို တိုးရမည်": "Certificate expiry နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QS.8",
      type: "command-fill",
      conceptIds: ["sre.slo.error-budget"],
      sectionRef: "S.6",
      promptMy: "30-day window (43,200 minutes) အတွက် Availability SLO `99.95%` သတ်မှတ်ပါက ခွင့်ပြုထားသော Error Budget သည် မိနစ်မည်မျှ (`minutes`) ဖြစ်သနည်း (ဂဏန်းဖြင့်သာ ဖြေပါ)။",
      answer: "21.6",
      acceptableAnswers: ["21.6 minutes", "21.6m", "21.6 min"],
      explainMy: "`43,200 × (1 - 0.9995) = 43,200 × 0.0005 = 21.6 minutes` ဖြစ်သည်။ (`99.9%` ၏ 43.2m ထက် တစ်ဝက်တိတိ နည်းသွားသည်)။",
      difficulty: "core",
    },
    {
      id: "QS.9",
      type: "mcq",
      conceptIds: ["sre.logging.pii-redaction"],
      sectionRef: "S.3",
      promptMy: "Production structured JSON logs များကို centralized log backend (Loki/CloudWatch) သို့ မပို့မီ OpenTelemetry Collector / logging middleware တွင် မဖြစ်မနေ လုပ်ရမည့် security step မှာ အဘယ်နည်း။",
      options: [
        "`Authorization` headers, JWTs, API keys, passwords, နှင့် PII fields များကို ingest pipeline တွင် automated redaction/scrubbing လုပ်ပြီး seeded secret test ဖြင့် စစ်ဆေးခြင်း",
        "Debug mode ဖွင့်ပြီး raw HTTP request bodies အားလုံးကို plaintext သိမ်းထားခြင်း",
        "Log များကို JSON အစား unstructured multi-line print ဖြင့်သာ ထုတ်ခြင်း",
        "Log retention ကို ဖျက်ပစ်ပြီး logging လုံးဝ ပိတ်ထားခြင်း"
      ],
      answer: "`Authorization` headers, JWTs, API keys, passwords, နှင့် PII fields များကို ingest pipeline တွင် automated redaction/scrubbing လုပ်ပြီး seeded secret test ဖြင့် စစ်ဆေးခြင်း",
      explainMy: "Unredacted centralized logs များသည် high-impact credential/PII breach vector ဖြစ်၍ pipeline-level redaction နှင့် automated negative tests မဖြစ်မနေ လိုအပ်သည်။",
      distractorWhyMy: {
        "Debug mode ဖွင့်ပြီး raw HTTP request bodies အားလုံးကို plaintext သိမ်းထားခြင်း": "Passwords နှင့် tokens များ log storage ထဲ ပေါက်ကြားစေမည်။",
        "Log များကို JSON အစား unstructured multi-line print ဖြင့်သာ ထုတ်ခြင်း": "Structured JSON သည် field-level redaction နှင့် `trace_id` query အတွက် ပိုကောင်းသည်။",
        "Log retention ကို ဖျက်ပစ်ပြီး logging လုံးဝ ပိတ်ထားခြင်း": "Observability နှင့် security audit trail ပျောက်ဆုံးသွားမည်။"
      },
      difficulty: "core",
    },
  ],
  mockExam: {
    id: "exam-sre-1",
    code: "SRE-01",
    title: "Observability & SRE Mock Exam — PromQL SLO Alert, Telemetry PII Redaction & Blameless Postmortem",
    durationMinutes: 60,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Offline YAML/JSON Telemetry & SRE Verification)",
    overviewEn:
      "Blind performance-based SRE exam. Write a Prometheus 5xx error-rate alert rule, redact seeded PII/tokens from a structured log pipeline, and produce a structured blameless postmortem JSON spec with owner and deadline.",
    tasks: [
      {
        id: "ES-T1",
        title: "Author Symptom-Based High 5xx Error Rate Prometheus Alert Rule",
        points: 35,
        domain: "Prometheus & Alerting (S.2 / S.5)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create /var/tmp/sre_exam_1/alerts.yml defining an alert `HighErrorRate` using `rate(` on `http_requests_total` with `for: 5m` and `severity: critical`.",
        requirementsEn: [
          "Contains alert: HighErrorRate, rate(, http_requests_total, for: 5m, and severity: critical",
        ],
        setupCmd: "rm -rf /var/tmp/sre_exam_1 && mkdir -p /var/tmp/sre_exam_1",
        gradeCmd:
          "F=/var/tmp/sre_exam_1/alerts.yml; grep -q 'HighErrorRate' \"$F\" && grep -q 'rate(' \"$F\" && grep -q 'http_requests_total' \"$F\" && grep -q 'for: *5m' \"$F\" && grep -q 'severity: *critical' \"$F\" && echo 'PASS: ES-T1 (35/35)' || echo 'FAIL: ES-T1'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/sre_exam_1/alerts.yml\ngroups:\n  - name: slo-alerts\n    rules:\n      - alert: HighErrorRate\n        expr: sum(rate(http_requests_total{status=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m])) > 0.05\n        for: 5m\n        labels:\n          severity: critical\nEOF",
        cleanCmd: "rm -rf /var/tmp/sre_exam_1",
      },
      {
        id: "ES-T2",
        title: "Redact Seeded API Keys & PII from Structured JSON Logs",
        points: 35,
        domain: "Telemetry Security (S.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "Process /var/tmp/sre_exam_2/in.log and write sanitized valid JSON to /var/tmp/sre_exam_2/out.log so that `api_key` and `email` values are replaced with `[REDACTED]` while preserving `trace_id`.",
        requirementsEn: [
          "out.log is valid JSON preserving trace_id='tr-42'",
          "Zero occurrences of 'sk_live_9999' or 'alice@corp.io' in out.log",
        ],
        setupCmd:
          "rm -rf /var/tmp/sre_exam_2 && mkdir -p /var/tmp/sre_exam_2 && printf '{\"trace_id\":\"tr-42\",\"api_key\":\"sk_live_9999\",\"email\":\"alice@corp.io\"}\\n' > /var/tmp/sre_exam_2/in.log",
        gradeCmd:
          "python3 -c \"import json; d=json.load(open('/var/tmp/sre_exam_2/out.log')); assert d['trace_id']=='tr-42' and d['api_key']=='[REDACTED]' and d['email']=='[REDACTED]'\" 2>/dev/null && echo 'PASS: ES-T2 (35/35)' || echo 'FAIL: ES-T2'",
        solutionCmd:
          "python3 -c \"import json; d=json.load(open('/var/tmp/sre_exam_2/in.log')); d['api_key']='[REDACTED]'; d['email']='[REDACTED]'; json.dump(d, open('/var/tmp/sre_exam_2/out.log','w'))\"",
        cleanCmd: "rm -rf /var/tmp/sre_exam_2",
      },
      {
        id: "ES-T3",
        title: "Write SLO & Error Budget Specification JSON (99.9% / 30d)",
        points: 30,
        domain: "SLI / SLO Design (S.6)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create /var/tmp/sre_exam_3/slo.json containing `{\"service\": \"fastapi\", \"slo_percent\": 99.9, \"window_days\": 30, \"error_budget_minutes\": 43.2}`.",
        requirementsEn: [
          "Valid JSON with slo_percent == 99.9, window_days == 30, and error_budget_minutes == 43.2",
        ],
        setupCmd: "rm -rf /var/tmp/sre_exam_3 && mkdir -p /var/tmp/sre_exam_3",
        gradeCmd:
          "python3 -c \"import json; d=json.load(open('/var/tmp/sre_exam_3/slo.json')); assert d['slo_percent']==99.9 and d['window_days']==30 and abs(d['error_budget_minutes']-43.2)<0.1\" 2>/dev/null && echo 'PASS: ES-T3 (30/30)' || echo 'FAIL: ES-T3'",
        solutionCmd:
          "printf '{\"service\":\"fastapi\",\"slo_percent\":99.9,\"window_days\":30,\"error_budget_minutes\":43.2}\\n' > /var/tmp/sre_exam_3/slo.json",
        cleanCmd: "rm -rf /var/tmp/sre_exam_3",
      },
    ],
  },
};
