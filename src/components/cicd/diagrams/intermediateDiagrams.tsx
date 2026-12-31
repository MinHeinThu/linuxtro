import {
  AreaBox,
  CommitNode,
  FileChip,
  FlowArrow,
  RefTag,
  SvgArrowDefs,
} from "../../git/svgPrimitives";
import type { GitDiagramSpec } from "../../git/types";

export const INTERMEDIATE_CICD_DIAGRAMS: Record<string, GitDiagramSpec> = {
  "ci8-commit-cycle": {
    id: "ci8-commit-cycle",
    title: "The Commit Cycle — 4-Step Fast Gate (<5m) & Parallel Matrix Sharding",
    sectionRef: "CI.8.1–CI.8.2",
    ariaLabel: "Four fail-closed steps of the Commit Stage and parallel sharded CI execution under the 5-minute feedback budget",
    legend: ["Blue = Q1 fast checks", "Green = Immutable RC packaged", "Red = Fail-closed halt"],
    steps: [
      {
        shortLabel: "1. 4-Step Commit Gate (<5m)",
        command: "./commit-stage.sh  # compile → unit (no I/O) → SAST → tar + sha256",
        captionMy: "Commit Stage သည် Pipeline ၏ အဝင်တံခါးဝဖြစ်သည်။ (1) Compile/Typecheck → (2) Fast Unit Tests (99%, no DB/net/disk) → (3) Static/SAST Gate အားလုံး အောင်မြင်မှသာ (4) Immutable Release Candidate ထုပ်ပိုးသည်။",
        takeawayMy: "အဆင့် ၁–၃ တစ်ခုခု ကျရှုံးပါက set -euo pipefail ဖြင့် ချက်ချင်းရပ်ပြီး RC artifact လုံးဝမထုတ်ပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={82} y={84} label="1. Compile" sub="py_compile / tsc" tone="accent" w={132} h={52} />
            <FlowArrow prefix={p} x1={148} y1={84} x2={198} y2={84} tone="ok" label="pass" />
            <CommitNode x={274} y={84} label="2. Unit (99%)" sub="No DB/Net/Disk" tone="ok" w={144} h={52} />
            <FlowArrow prefix={p} x1={346} y1={84} x2={396} y2={84} tone="ok" label="pass" />
            <CommitNode x={468} y={84} label="3. SAST/Lint" sub="eslint + audit" tone="warn" w={136} h={52} />
            <FlowArrow prefix={p} x1={536} y1={84} x2={586} y2={84} tone="ok" label="pack" />
            <CommitNode x={664} y={84} label="4. Package RC" sub="rc.tar.gz+sha256" tone="beyond" w={148} h={52} />

            <AreaBox x={24} y={136} w={712} h={60} title="5-Minute Feedback Rule (Q1: Technology-Facing, Supporting Programming)" tone="accent">
              <text x={356} y={48} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--fg-2)">
                Any single failure → exit 1 immediately · Red-build discipline: stop-the-line &amp; fix/revert first!
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Parallel Shards & Cache",
        command: "strategy: { fail-fast: true, matrix: { shard: [1, 2, 3, 4] } }",
        captionMy: "Codebase ကြီးလာချိန် wall-clock time ကို ၅ မိနစ်အောက် ထိန်းနိုင်ရန် Unit tests များကို parallel shards 4 ခုခွဲ၍ SAST/Lint job နှင့် ပြိုင်တူ run ပြီး dependency caching + permissions: {} တွဲသုံးသည်။",
        takeawayMy: "fail-fast: true နှင့် timeout-minutes: 5 ဖြင့် hung runners နှင့် wasted compute ကို ကာကွယ်ပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={76} y={107} label="Git Push" sub="permissions: {}" tone="accent" w={118} h={52} />
            <FlowArrow prefix={p} x1={135} y1={74} x2={214} y2={58} tone="ok" label="parallel" />
            <FlowArrow prefix={p} x1={135} y1={140} x2={214} y2={156} tone="warn" label="parallel" labelDy={16} />

            <AreaBox x={218} y={16} w={308} h={86} title="Unit Test Matrix (4 Ephemeral Runners)" tone="ok" active>
              <RefTag x={54} y={62} label="Shard 1" tone="ok" w={66} />
              <RefTag x={128} y={62} label="Shard 2" tone="ok" w={66} />
              <RefTag x={202} y={62} label="Shard 3" tone="ok" w={66} />
              <RefTag x={270} y={62} label="Shard 4" tone="ok" w={60} />
            </AreaBox>

            <AreaBox x={218} y={114} w={308} h={84} title="Static Analysis Job (timeout: 5m)" tone="warn">
              <FileChip x={12} y={40} w={284} name="tsc + eslint + npm audit" badge="HIGH" tone="warn" />
            </AreaBox>

            <FlowArrow prefix={p} x1={526} y1={62} x2={590} y2={92} tone="ok" />
            <FlowArrow prefix={p} x1={526} y1={154} x2={590} y2={122} tone="ok" />

            <CommitNode x={666} y={107} label="RC Ready" sub="< 5 min total!" tone="ok" w={144} h={56} />
          </svg>
        ),
      },
    ],
  },

  "ci9-artifact-repo": {
    id: "ci9-artifact-repo",
    title: "The Artifact Repository — Version of Truth & 1-Byte Tamper Detection",
    sectionRef: "CI.9.1–CI.9.2",
    ariaLabel: "Storing immutable content-addressable SHA-256 artifacts once and catching 1-byte tampering before promotion",
    legend: ["Purple = Immutable blob store", "Green = Verified digest promotion", "Red = 1-byte tamper rejected"],
    steps: [
      {
        shortLabel: "1. Immutable Version of Truth",
        command: "ghcr.io/org/orders-api@sha256:9f86d081...  # Never :latest, Never Rebuild",
        captionMy: "Commit job တစ်ခုတည်းက packages: write ဖြင့် environment-agnostic artifact ကို တစ်ကြိမ်သာ build ပြီး read-only blob (0444) + index.json ထဲ သိမ်းသည်။ Downstream stages များက exact @sha256 digest ကိုသာ ဆွဲသုံးသည်။",
        takeawayMy: "Config/secrets ကို build artifact ထဲ မမြှုပ်ဘဲ runtime တွင်သာ ထိုးသွင်းမှ staging နှင့် prod တူညီသော binary ဖြစ်မည်။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={28} w={172} h={158} title="commit-build" subtitle="packages: write" tone="accent">
              <FileChip x={10} y={58} w={152} name="Build ONCE" tone="accent" />
              <FileChip x={10} y={96} w={152} name="Compute SHA256" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={186} y1={107} x2={244} y2={107} tone="beyond" label="push" />

            <AreaBox x={248} y={22} w={232} h={170} title="Artifact Repository" subtitle="Version of Truth (0444 RO)" tone="beyond" active>
              <FileChip x={10} y={52} w={212} name="blobs/sha256_9f86..." badge="RO" tone="beyond" />
              <FileChip x={10} y={90} w={212} name="metadata/index.json" badge="MAP" tone="accent" />
              <FileChip x={10} y={128} w={212} name="SBOM + SLSA 1.2" badge="ATT" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={480} y1={74} x2={560} y2={62} tone="ok" label="@sha256" />
            <FlowArrow prefix={p} x1={480} y1={142} x2={560} y2={152} tone="ok" label="@sha256" labelDy={16} />

            <CommitNode x={652} y={60} label="Acceptance Env" sub="contents: read only" tone="ok" w={176} h={48} />
            <CommitNode x={652} y={154} label="Production Env" sub="Exact verified bytes" tone="ok" w={176} h={48} />
          </svg>
        ),
      },
      {
        shortLabel: "2. 1-Byte Tamper Catch",
        command: "printf ' ' >> tampered.tar && verify_digest  # DIGEST_MISMATCH exit 1",
        captionMy: "Sticky note ကဲ့သို့ ပြောင်းကပ်နိုင်သော :latest tag အစား SHA-256 content digest ကို စစ်ဆေးခြင်းဖြင့် artifact ထဲ space 1 byte တိုးရုံမျှဖြင့် hash တစ်ခုလုံးပြောင်းသွားပြီး deploy မတိုင်မီ ချက်ချင်း fail-closed တားဆီးသည်။",
        takeawayMy: "Artifact Integrity Gate မပါဘဲ registry မှ ဆွဲတင်လျှင် compromised mirror / tag-overwrite attack ကို မဖမ်းနိုင်ပါ။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={24} w={296} h={166} title="Downloaded Artifact vs Index" tone="warn">
              <FileChip x={10} y={50} w={276} name="Expected: sha256:4a9c7d..." badge="INDEX" tone="ok" />
              <FileChip x={10} y={90} w={276} name="Tampered (+1 space byte!)" badge="MOD" tone="danger" />
              <FileChip x={10} y={130} w={276} name="Actual:   sha256:e10b82..." badge="DIFF!" tone="danger" />
            </AreaBox>

            <FlowArrow prefix={p} x1={312} y1={107} x2={386} y2={107} tone="danger" label="compare" />

            <AreaBox x={390} y={24} w={354} h={166} title="Pre-Deploy Digest Gate (Fail-Closed)" tone="danger" active>
              <CommitNode x={177} y={76} label="DIGEST_MISMATCH" sub="sys.exit(1) — Deploy Aborted!" tone="danger" w={290} h={48} />
              <FileChip x={14} y={120} w={326} name="Production never sees modified bytes" badge="SAFE ✓" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci10-acceptance-four-layer": {
    id: "ci10-acceptance-four-layer",
    title: "The Acceptance Stage — 4 Standard Steps & Four-Layer Test Architecture",
    sectionRef: "CI.10.1–CI.10.2",
    ariaLabel: "Four repeatable steps of the Acceptance Stage and Dave Farley's Four-Layer Acceptance Testing Architecture",
    legend: ["Blue = WHAT (Domain language)", "Amber = HOW (Protocol driver isolated)", "Green = Real deployed SUT"],
    steps: [
      {
        shortLabel: "1. 4 Standard Stage Steps",
        command: "sha256sum -c rc.sha256 && deploy && curl -sfS http://127.0.0.1:18081/health",
        captionMy: "Acceptance Stage သည် Manual UAT မဟုတ်ဘဲ automated external-user စစ်ဆေးမှုဖြစ်သည်။ Deploy တိုင်း (1) Ephemeral env ပြင် (synthetic data only!) → (2) Exact RC တင် → (3) curl -sf smoke check → (4) Acceptance specs run သည်။",
        takeawayMy: "curl တွင် -f (--fail) မပါလျှင် HTTP 503 error ကိုပင် exit 0 (Pass!) ဟု မှားပြတတ်သဖြင့် -sfS အမြဲသုံးပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={82} y={84} label="1. Configure" sub="Synthetic fixtures" tone="accent" w={132} h={52} />
            <FlowArrow prefix={p} x1={148} y1={84} x2={192} y2={84} tone="ok" />
            <CommitNode x={264} y={84} label="2. Deploy RC" sub="Verify SHA-256" tone="beyond" w={136} h={52} />
            <FlowArrow prefix={p} x1={332} y1={84} x2={376} y2={84} tone="ok" />
            <CommitNode x={448} y={84} label="3. Smoke Test" sub="curl -sfS /health" tone="warn" w={136} h={52} />
            <FlowArrow prefix={p} x1={516} y1={84} x2={560} y2={84} tone="ok" />
            <CommitNode x={648} y={84} label="4. Accept Specs" sub="External user flow" tone="ok" w={168} h={52} />

            <AreaBox x={24} y={136} w={712} h={60} title="Security-by-Default in Acceptance Stage" tone="danger">
              <text x={356} y={48} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--danger)">
                ✕ Zero prod PII dumps or live secrets in staging  |  ✕ Zero test back-doors inside the RC binary!
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Four-Layer Architecture",
        command: "Executable Specs (WHAT) → Domain DSL → Protocol Driver (HOW) → Deployed SUT",
        captionMy: "UI button ID သို့မဟုတ် API route (/v1 → /v2) ပြောင်းတိုင်း test ၁၅၀ လုံး မကျိုးစေရန် WHAT (Specs/DSL) နှင့် HOW (Protocol Driver) ကို အလွှာ ၄ ထပ် ခွဲထုတ်ထားသည်။ Route ပြောင်းလျှင် Layer 3 တစ်ဖိုင်တည်းသာ ပြင်ရသည်။",
        takeawayMy: "Test များသည် SUT ၏ public interface မှသာ ဆက်သွယ်ရပြီး test တစ်ခုနှင့်တစ်ခု data မမျှဝေဘဲ Atomic ဖြစ်ရမည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={12} w={712} h={196} title="Dave Farley's Four-Layer Acceptance Testing Architecture" tone="accent" active>
              <FileChip x={16} y={38} w={680} h={32} name="L1 Executable Specs (WHAT): should_confirm_order_when_payment_succeeds()" badge="DOMAIN" tone="accent" />
              <FileChip x={16} y={78} w={680} h={32} name="L2 Domain Specific Language (DSL): shop.place_order() · confirm_receipt()" badge="VERBS" tone="ok" />
              <FileChip x={16} y={118} w={680} h={32} name="L3 Protocol Driver (HOW): POST /v2/orders + Bearer token (ONLY file knowing HTTP)" badge="1 FILE" tone="warn" />
              <FileChip x={16} y={158} w={680} h={32} name="L4 System Under Test (SUT): Deployed Immutable RC + Contract-Verified Fakes" badge="PUBLIC API" tone="beyond" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci11-exploratory-preview": {
    id: "ci11-exploratory-preview",
    title: "Manual Exploratory Testing — Acceptance Gate & Self-Service Previews",
    sectionRef: "CI.11.1–CI.11.2",
    ariaLabel: "Filtering only acceptance-passed Release Candidates into self-service ephemeral preview environments for human exploratory testing",
    legend: ["Red = Failed RCs blocked from humans", "Green = Ephemeral self-service preview"],
    steps: [
      {
        shortLabel: "1. Acceptance-Passed Filter",
        command: "eligible = [r for r in records if r['commit_passed'] and r['acceptance_passed']]",
        captionMy: "Manual regression clicking ကို စက် (Commit + Acceptance) က အစားထိုးပြီး Acceptance Stage အောင်မြင်ပြီးသား RCs များကိုသာ လူသား QA/UX/Security testers များ၏ Exploratory Testing catalog ထဲ ဝင်ခွင့်ပြုသည်။",
        takeawayMy: "Functional test မအောင်သေးသော build အပျက်ကို လူသား tester ထံ ပို့ခြင်းသည် အဖိုးတန် လူသားအချိန်ကို ဖြုန်းတီးခြင်းဖြစ်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={22} w={268} h={168} title="RC Registry Catalog" tone="default">
              <FileChip x={10} y={48} w={248} name="rc-101 (accept=false)" badge="DROP" tone="danger" />
              <FileChip x={10} y={88} w={248} name="rc-102 (both=true)" badge="PASS ✓" tone="ok" />
              <FileChip x={10} y={128} w={248} name="rc-103 (commit=false)" badge="DROP" tone="danger" />
            </AreaBox>

            <FlowArrow prefix={p} x1={284} y1={106} x2={364} y2={106} tone="ok" label="filter" />

            <AreaBox x={368} y={22} w={376} h={168} title="Human Exploratory Testing (High-Value)" subtitle="Non-blocking · Parallel to pipeline" tone="ok" active>
              <FileChip x={12} y={54} w={352} name="UX usability &amp; fuzzy pattern matching" badge="HUMAN" tone="ok" />
              <FileChip x={12} y={92} w={352} name="Adversarial business-logic &amp; edge cases" badge="SEC" tone="accent" />
              <FileChip x={12} y={130} w={352} name="Found bug → add new automated test!" badge="LOOP" tone="beyond" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Self-Service Preview (2 Choices)",
        command: "workflow_dispatch → rc_digest + preview_slot → curl -sf -i /health",
        captionMy: "Ops ticket မစောင့်ဘဲ QA/PM ကိုယ်တိုင် (1) RC digest နှင့် (2) Preview slot ၂ ခုသာ ရွေးချယ်၍ Acceptance deploy mechanism အတိုင်း Ephemeral Preview (noindex + loopback/auth) ကို ၂ မိနစ်အတွင်း ဖွင့်စမ်းနိုင်သည်။",
        takeawayMy: "Preview env တွင် X-Robots-Tag: noindex, nofollow နှင့် auto-TTL teardown ပါရမည် — shared QA server dirty state ကို ဖျောက်ပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={26} w={204} h={160} title="Tester 2 Choices" subtitle="workflow_dispatch" tone="accent">
              <FileChip x={10} y={58} w={184} name="1. rc-102 (@sha256)" tone="ok" />
              <FileChip x={10} y={102} w={184} name="2. preview-ux-1" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={220} y1={106} x2={278} y2={106} tone="accent" label="re-use" />

            <AreaBox x={282} y={26} w={268} h={160} title="Same Deploy Mechanism" subtitle="4 Automated Steps" tone="ok" active>
              <FileChip x={10} y={56} w={248} name="Configure + Deploy RC" badge="AUTO" tone="ok" />
              <FileChip x={10} y={96} w={248} name="curl -sf /health + noindex" badge="200 OK" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={550} y1={106} x2={598} y2={106} tone="ok" />
            <CommitNode x={672} y={106} label="Explore!" sub="Auto-TTL wipe" tone="beyond" w={140} h={56} />
          </svg>
        ),
      },
    ],
  },

  "ci12-perf-percentiles": {
    id: "ci12-perf-percentiles",
    title: "Performance Gates — Why Averages Lie (p95/p99) & k6 Thresholds",
    sectionRef: "CI.12.1–CI.12.2",
    ariaLabel: "Comparing deceptive mean latency against p95 and p99 tail latency with error-rate pass-fail gates",
    legend: ["Red = Mean hides tail spike / fast 500s", "Green = Automated percentile + error gate"],
    steps: [
      {
        shortLabel: "1. Mean Lies vs p99 Gate",
        command: "mean=44.5ms (green?) vs p99=1450ms > 500ms → PERF_GATE_FAIL (exit 1)",
        captionMy: "Request 98 ခုက 20ms ဖြစ်ပြီး 2 ခုက DB lock မိ၍ 1,450ms ကြာလျှင် Average (Mean) သည် 44.5ms သာပြ၍ လိမ်ညာတတ်သည်။ p95/p99 tail latency + error_rate တွဲစစ်မှ pipeline က ချက်ချင်း fail-closed ဖမ်းမိမည်။",
        takeawayMy: "Error rate (<1%) ကို အမြဲတွဲစစ်ပါ — 1ms အတွင်း HTTP 500 ပြန်သော server သည် latency gate ကို လိမ်ပြီး pass ဖြစ်နိုင်သည်!",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={20} w={332} h={174} title="Sample of 100 Requests" subtitle="98 fast + 2 DB-lock outliers" tone="warn">
              <FileChip x={10} y={50} w={312} name="Mean (Average): 44.5 ms" badge="DECEPTIVE!" tone="danger" />
              <FileChip x={10} y={88} w={312} name="p50: 20 ms · p95: 35 ms" badge="OK" tone="ok" />
              <FileChip x={10} y={126} w={312} name="p99: 1450 ms (> 500ms budget)" badge="SPIKE!" tone="danger" />
            </AreaBox>

            <FlowArrow prefix={p} x1={348} y1={107} x2={426} y2={107} tone="danger" label="evaluate" />

            <AreaBox x={430} y={20} w={314} h={174} title="Fail-Closed Perf Thresholds" subtitle="k6 exit 99 · Python exit 1" tone="danger" active>
              <FileChip x={10} y={50} w={294} name="p95 <= 200ms &amp; p99 <= 500ms" badge="FAIL" tone="danger" />
              <FileChip x={10} y={88} w={294} name="http_req_failed < 1%" badge="MUST CHK" tone="warn" />
              <FileChip x={10} y={126} w={294} name="Throughput >= 50 RPS" badge="FLOOR" tone="accent" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Component Isolation & Action",
        command: "k6 run --vus 20 --duration 30s perf/checkout-gate.js",
        captionMy: "Hot-path modules (pricing, JWT, serializer) ကို network/DB noise မပါဘဲ isolated component bench စစ်ပြီး system usability/load ကို k6 ဖြင့် gate ချသည်။ Fail ဖြစ်လျှင် Revert, Redesign, သို့ documented trade-off ၃ ခုထဲမှ ရွေးပါ။",
        takeawayMy: "Variance များနေလျှင် threshold ကို မျက်စိမှိတ်မလျှော့ဘဲ test environment variables ကို အရင်ထိန်းချုပ်ပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={24} w={218} h={166} title="1. Isolated Component" subtitle="Zero network/DB noise" tone="ok">
              <FileChip x={10} y={56} w={198} name="perf_counter_ns()" badge="µs" tone="ok" />
              <FileChip x={10} y={96} w={198} name="Warmup + 2000 runs" badge="CLEAN" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={234} y1={107} x2={278} y2={107} tone="accent" />

            <AreaBox x={282} y={24} w={212} h={166} title="2. System Load (k6)" subtitle="Production-like env" tone="accent" active>
              <FileChip x={10} y={56} w={192} name="Usability DSL flows" tone="accent" />
              <FileChip x={10} y={96} w={192} name="Load + Soak (leaks)" tone="warn" />
            </AreaBox>

            <FlowArrow prefix={p} x1={494} y1={107} x2={548} y2={107} tone="danger" label="fail" />

            <AreaBox x={552} y={24} w={192} h={166} title="3 Valid Choices" tone="warn">
              <FileChip x={10} y={50} w={172} name="1. Revert commit" tone="danger" />
              <FileChip x={10} y={86} w={172} name="2. Optimize code" tone="ok" />
              <FileChip x={10} y={122} w={172} name="3. Document limit" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci13-nfr-resilience-audit": {
    id: "ci13-nfr-resilience-audit",
    title: "Non-Functional Gates — Fault Injection Resilience & 6-Point Audit Trail",
    sectionRef: "CI.13.1–CI.13.2",
    ariaLabel: "Testing downstream 503 fault injection recovery and generating an automated six-point compliance audit record",
    legend: ["Amber = Injected failure", "Green = Graceful fallback & recovery", "Purple = Automated audit proof"],
    steps: [
      {
        shortLabel: "1. Fault Injection & Recovery",
        command: "python3 resilience_demo.py  # Healthy → Inject 503 → Degraded 200 → Auto-Heal",
        captionMy: "Happy path တစ်ခုတည်းမစမ်းဘဲ downstream inventory ကို တမင် HTTP 503 ပျက်စေ (fault injection) ၍ စနစ်က 500 crash မဖြစ်ဘဲ cached fallback ပြန်ပေးပြီး ပြန်တက်ချိန် auto-recover ဖြစ်ကြောင်း pipeline ထဲ assert သည်။",
        takeawayMy: "5×–100× scalability stress tests များကို commit တိုင်းမဟုတ်ဘဲ nightly/weekly schedule ဖြင့် run ၍ commit stage ကို မြန်အောင်ထိန်းပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={82} y={86} label="1. Healthy" sub="200 · cache warm" tone="ok" w={132} h={52} />
            <FlowArrow prefix={p} x1={148} y1={86} x2={226} y2={86} tone="danger" label="inject 503" />
            <CommitNode x={306} y={86} label="2. Degraded OK" sub="200 cached_snap" tone="warn" w={152} h={52} />
            <FlowArrow prefix={p} x1={382} y1={86} x2={446} y2={86} tone="ok" label="heal" />
            <CommitNode x={528} y={86} label="3. Recovered" sub="200 live stock" tone="ok" w={156} h={52} />
            <FlowArrow prefix={p} x1={606} y1={86} x2={644} y2={86} tone="ok" />
            <RefTag x={694} y={86} label="PASS ✓" tone="ok" solid w={84} />

            <AreaBox x={24} y={138} w={712} h={58} title="NFR Failure Principle (Farley Ch 13 + Chaos Engineering)" tone="accent">
              <text x={356} y={46} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--fg-2)">
                Downstream failures are inevitable → verify graceful degradation &amp; recovery automatically in CI!
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. 6-Point Automated Audit Trail",
        command: "audit-record.json → signed SHA + ticket + digest + NFRs + zero human SSH",
        captionMy: "Manual Word/Excel compliance အစား pipeline ကိုယ်တိုင်က (1) Signed Author/Ticket, (2) Tests Run, (3) Results, (4) Ephemeral Env, (5) Promoted Digest နှင့် (6) Rejected RCs + Zero Human Prod SSH ကို သက်သေထုတ်ပေးသည်။",
        takeawayMy: "Production သို့ လူသား SSH write access ပွင့်နေသရွေ့ မည်သည့် compliance audit trail မျှ ယုံကြည်စိတ်ချ၍မရပါ။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={18} w={480} h={178} title="Automated Pipeline Compliance Proofs (6 Points)" tone="beyond" active>
              <FileChip x={12} y={42} w={224} name="1. Signed SHA + Ticket" badge="WHO" tone="accent" />
              <FileChip x={244} y={42} w={224} name="2. SAST/SCA/IaC/DAST" badge="TESTS" tone="ok" />
              <FileChip x={12} y={84} w={224} name="3. SARIF / Pass Logs" badge="PROOF" tone="ok" />
              <FileChip x={244} y={84} w={224} name="4. Ephemeral Env SHA" badge="ENV" tone="accent" />
              <FileChip x={12} y={126} w={224} name="5. Promoted @sha256" badge="PROD" tone="beyond" />
              <FileChip x={244} y={126} w={224} name="6. Rejected RCs + Why" badge="FAILS" tone="warn" />
            </AreaBox>

            <FlowArrow prefix={p} x1={496} y1={107} x2={560} y2={107} tone="ok" label="verify" />

            <AreaBox x={564} y={32} w={180} h={150} title="Audit Gate" subtitle="No Prod SSH Write!" tone="ok">
              <CommitNode x={90} y={96} label="COMPLIANT" sub="Ready for auditors" tone="ok" w={152} h={52} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci14-expand-contract-migration": {
    id: "ci14-expand-contract-migration",
    title: "Zero-Downtime Data Migrations — Expand-Contract & PII Scrubbing",
    sectionRef: "CI.14.1–CI.14.3",
    ariaLabel: "Three-phase expand and contract backward-compatible schema migration and scrubbing PII inside the production boundary before test rehearsal",
    legend: ["Blue = Expand (backward-compatible)", "Green = Safe switch & rollback", "Red = Prod PII never leaks to test"],
    steps: [
      {
        shortLabel: "1. Expand-Contract (Zero Downtime)",
        command: "ALTER TABLE ADD full_name → Dual-Write + Idempotent Backfill → Switch v2 → Contract",
        captionMy: "Old column ကို တန်း drop မလုပ်ဘဲ (1) Expand (column အသစ်ထပ်တိုး + idempotent backfill — v1 ရော v2 ပါ အလုပ်လုပ်!) → (2) Switch (v2 deploy) → (3) Contract (v1 လုံးဝမရှိတော့မှ column အဟောင်းဖြုတ်) ၃ ဆင့်ဖြင့် safe rollback ရသည်။",
        takeawayMy: "Migration script များကို Commit Stage တွင် synthetic edge cases (NULL, Unicode) + 2x run idempotency စစ်ပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={24} w={224} h={166} title="Phase 1: EXPAND" subtitle="v1 &amp; v2 both work ✓" tone="accent" active>
              <FileChip x={10} y={56} w={204} name="ADD full_name (NULL)" tone="accent" />
              <FileChip x={10} y={94} w={204} name="Dual-write + Backfill" tone="ok" />
              <FileChip x={10} y={132} w={204} name="Safe instant rollback!" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={238} y1={107} x2={278} y2={107} tone="ok" />

            <AreaBox x={282} y={24} w={212} h={166} title="Phase 2: SWITCH" subtitle="Zero downtime rollout" tone="ok" active>
              <FileChip x={10} y={56} w={192} name="Deploy App v2" tone="ok" />
              <FileChip x={10} y={94} w={192} name="Reads full_name" tone="ok" />
              <FileChip x={10} y={132} w={192} name="Verify smoke checks" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={494} y1={107} x2={534} y2={107} tone="warn" />

            <AreaBox x={538} y={24} w={208} h={166} title="Phase 3: CONTRACT" subtitle="After v1 is 100% gone" tone="warn">
              <FileChip x={10} y={56} w={188} name="Stop writing v1 cols" tone="warn" />
              <FileChip x={10} y={94} w={188} name="DROP old columns" tone="warn" />
              <FileChip x={10} y={132} w={188} name="Version N → N+1" tone="accent" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Scrub PII Inside Prod Boundary",
        command: "Prod Clone → Anonymise INSIDE Prod → Copy Scrubbed DB → Rehearsal Stage",
        captionMy: "Production database dump ကို test environment ထဲ တိုက်ရိုက်မကူးရ! Production boundary အတွင်းမှာပင် automated anonymizer ဖြင့် customer PII နှင့် secrets အားလုံးကို scrub လုပ်ပြီးမှ rehearsal stage ဆီ ကူးယူရမည်။",
        takeawayMy: "Migration logic စစ်ရန် အဓိကနေရာမှာ synthetic edge-case unit tests (:memory:) ဖြစ်ပြီး rehearsal stage သည် ရှုပ်ထွေးသော overhaul အတွက်သာ ဖြစ်သည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={24} w={390} h={166} title="Production Security Boundary (PII NEVER Leaves!)" tone="danger" active>
              <CommitNode x={86} y={102} label="Prod DB" sub="Real PII data" tone="danger" w={128} h={52} />
              <FlowArrow prefix={p} x1={150} y1={102} x2={206} y2={102} tone="warn" label="clone" />
              <CommitNode x={294} y={102} label="Anonymizer" sub="Scrub PII + keys!" tone="ok" w={164} h={52} />
            </AreaBox>

            <FlowArrow prefix={p} x1={406} y1={107} x2={492} y2={107} tone="ok" label="scrubbed" />

            <AreaBox x={496} y={24} w={248} h={166} title="Migration Rehearsal Stage" subtitle="Zero real customer PII ✓" tone="ok" active>
              <FileChip x={10} y={56} w={228} name="Deploy RC + Delta SQL" badge="RUN" tone="accent" />
              <FileChip x={10} y={96} w={228} name="Post-migration smoke" badge="OK" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },
};
