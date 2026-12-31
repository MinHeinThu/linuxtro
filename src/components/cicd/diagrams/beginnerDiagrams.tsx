import {
  AreaBox,
  CommitNode,
  FileChip,
  FlowArrow,
  RefTag,
  SvgArrowDefs,
} from "../../git/svgPrimitives";
import type { GitDiagramSpec } from "../../git/types";

export const BEGINNER_CICD_DIAGRAMS: Record<string, GitDiagramSpec> = {
  "ci1-cd-feedback-loops": {
    id: "ci1-cd-feedback-loops",
    title: "CI vs Continuous Delivery vs Continuous Deployment & Feedback Loops",
    sectionRef: "CI.1.2–CI.1.3",
    ariaLabel: "Comparing Continuous Integration, Continuous Delivery, and Continuous Deployment stages plus multi-layered falsification feedback loops",
    legend: ["Blue = Automated CI/Staging", "Amber = Human release decision (CD)", "Green = Auto production deploy"],
    steps: [
      {
        shortLabel: "1. CI vs Delivery vs Deployment",
        command: "Commit → CI (Test/Build) → Staging (CD Ready) → Prod (Manual Click vs Auto)",
        captionMy: "CI သည် commit တိုင်းကို build+test စစ်ပေးသည်၊ Continuous Delivery (CD) သည် staging/acceptance အောင်ပြီး 1-click production တင်နိုင်အောင် အမြဲအသင့်ထားသည်၊ Continuous Deployment သည် human click မလိုဘဲ auto deploy လုပ်သည်။",
        takeawayMy: "Continuous Delivery သည် regulated fintech/enterprise တွင် release timing ကို business က ရွေးနိုင်ပြီး နည်းပညာအရ အမြဲ releasable ဖြစ်နေစေသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={66} y={108} label="Git Push" sub="small batch" tone="default" w={100} h={48} />
            <FlowArrow prefix={p} x1={116} y1={108} x2={156} y2={108} tone="accent" />

            <AreaBox x={160} y={24} w={172} h={168} title="1. CI (Minutes)" subtitle="Fast automated gate" tone="accent" active>
              <FileChip x={10} y={54} w={152} name="Lint + Unit Test" tone="accent" />
              <FileChip x={10} y={90} w={152} name="SAST + Secrets" tone="accent" />
              <FileChip x={10} y={126} w={152} name="Build Artifact" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={332} y1={108} x2={372} y2={108} tone="ok" />

            <AreaBox x={376} y={24} w={164} h={168} title="2. Delivery (CD)" subtitle="Always Releasable" tone="warn">
              <FileChip x={10} y={54} w={144} name="Staging Deploy" tone="ok" />
              <FileChip x={10} y={90} w={144} name="Acceptance OK" tone="ok" />
              <FileChip x={10} y={126} w={144} name="1-Click Approve" tone="warn" />
            </AreaBox>

            <FlowArrow prefix={p} x1={540} y1={78} x2={610} y2={70} tone="warn" label="CD click" />
            <FlowArrow prefix={p} x1={540} y1={138} x2={610} y2={148} tone="ok" label="Auto CD" labelDy={16} />

            <CommitNode x={678} y={66} label="Prod (CD)" sub="Business timing" tone="warn" w={128} h={48} />
            <CommitNode x={678} y={150} label="Prod (Auto)" sub="Zero manual gate" tone="ok" w={128} h={48} />
          </svg>
        ),
      },
      {
        shortLabel: "2. Falsification & Fail-Closed",
        command: "bash -c 'set -euo pipefail; false | tee /dev/null'  # exit 1!",
        captionMy: "Deployment pipeline သည် 'bug မရှိကြောင်း သက်သေပြရန်' မဟုတ်ဘဲ ချို့ယွင်းချက် ၁ ခုတွေ့သည်နှင့် Release Candidate ကို ချက်ချင်းပယ်ချသော (Falsification) fail-closed ယန္တရားဖြစ်သည်။",
        takeawayMy: "CI script တိုင်းတွင် set -euo pipefail သုံးပါ — default bash သည် pipe failure ကို ဖုံးကွယ်ပြီး exit 0 လိမ်ပြတတ်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={18} w={462} h={184} title="Multi-Layered Feedback Loops (Fail Earliest & Cheapest)" tone="accent" active>
              <FileChip x={12} y={42} w={438} name="1. IDE / Local TDD (Seconds)" badge="CHEAPEST" tone="ok" />
              <FileChip x={12} y={78} w={438} name="2. Commit Stage CI (< 5 min: unit + SAST)" badge="FAST" tone="accent" />
              <FileChip x={12} y={114} w={438} name="3. Acceptance / NFR Stage (10–30 min)" badge="DEEP" tone="warn" />
              <FileChip x={12} y={150} w={438} name="4. Production Telemetry & Users (Continuous)" badge="REAL" tone="beyond" />
            </AreaBox>

            <FlowArrow prefix={p} x1={478} y1={72} x2={554} y2={66} tone="danger" label="1 fail" />
            <FlowArrow prefix={p} x1={478} y1={146} x2={554} y2={152} tone="ok" label="all 0" />

            <AreaBox x={558} y={24} w={186} h={78} title="Exit Code != 0" tone="danger">
              <RefTag x={93} y={54} label="REJECT RC" tone="danger" solid w={120} />
            </AreaBox>

            <AreaBox x={558} y={114} w={186} h={84} title="Exit Code == 0" tone="ok">
              <RefTag x={93} y={58} label="PROMOTE RC" tone="ok" solid w={126} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci2-deployment-pipeline": {
    id: "ci2-deployment-pipeline",
    title: "Deployment Pipeline — Build Once, SHA-256 Verify & Test Pyramid",
    sectionRef: "CI.2.1–CI.2.2",
    ariaLabel: "Four stages of a deployment pipeline promoting one immutable SHA-256 artifact and balancing the Test Pyramid",
    legend: ["Blue = Build Once", "Green = Exact SHA-256 verified promotion", "Red = Rebuild anti-pattern blocked"],
    steps: [
      {
        shortLabel: "1. Build Once → Promote Same Bytes",
        command: "sha256sum -c release-candidate.sha256  # verify before staging & prod",
        captionMy: "Commit Stage တွင် Release Candidate ကို တစ်ကြိမ်တည်း build ထုတ်၍ SHA-256 digest မှတ်ပြီး Artifact Repository ထဲ သိမ်းသည်။ Staging နှင့် Production တွင် ပြန်မ build ဘဲ ထို byte အတိအကျကိုသာ verify လုပ်၍ promote သည်။",
        takeawayMy: "Single Path to Production — out-of-band manual SSH hotfix သည် drift နှင့် security gap ဖြစ်စေ၍ လုံးဝပိတ်ထားရမည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={86} y={84} label="1. Commit" sub="<5m · Build Once" tone="accent" w={138} h={52} />
            <FlowArrow prefix={p} x1={155} y1={84} x2={205} y2={84} tone="accent" label="push" />
            <CommitNode x={282} y={84} label="2. Artifact Repo" sub="rc.tar.gz + sha256" tone="beyond" w={146} h={52} />
            <FlowArrow prefix={p} x1={355} y1={84} x2={415} y2={84} tone="ok" label="verify" />
            <CommitNode x={492} y={84} label="3. Acceptance" sub="Prod-like + NFR" tone="ok" w={146} h={52} />
            <FlowArrow prefix={p} x1={565} y1={84} x2={615} y2={84} tone="ok" label="same" />
            <CommitNode x={682} y={84} label="4. Production" sub="NO rebuild!" tone="ok" w={126} h={52} />

            <AreaBox x={24} y={136} w={712} h={64} title="Build-Once Integrity Contract (12-Factor V)" tone="ok">
              <text x={356} y={50} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--ok)">
                sha256(Commit RC) == sha256(Staging RC) == sha256(Prod RC)  |  ✕ Never rebuild per environment!
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Test Pyramid Speed vs Confidence",
        command: "Unit (70% · ms) → Integration (20% · sec) → Acceptance (10% · mins)",
        captionMy: "Fast Feedback (< 5m) နှင့် High Confidence နှစ်ခုလုံးရရန် မြန်ဆန်သော Unit tests အများစုကို အောက်ခြေတွင်ထားပြီး နှေးသော End-to-End/Acceptance tests များကို အပေါ်ဆုံးတွင် ချိန်ညှိထားသည်။",
        takeawayMy: "Ice-Cream Cone anti-pattern (manual/UI tests အများကြီး + unit tests နည်းနည်း) သည် pipeline ကို နှေးပြီး flaky ဖြစ်စေသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={16} w={460} h={186} title="Healthy Test Pyramid (Fast Fail at Base)" tone="accent" active>
              <FileChip x={114} y={44} w={232} name="10% Acceptance / E2E" badge="MINS" tone="warn" />
              <FileChip x={64} y={88} w={332} name="20% Integration & Contract Tests" badge="SECS" tone="accent" />
              <FileChip x={16} y={132} w={428} name="70% Fast Deterministic Unit Tests (Commit)" badge="MS" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={484} y1={109} x2={540} y2={109} tone="ok" label="yields" />

            <AreaBox x={544} y={30} w={198} h={158} title="Sweet-Spot Outcome" tone="ok">
              <FileChip x={10} y={44} w={178} name="<5m Commit Gate" tone="ok" />
              <FileChip x={10} y={80} w={178} name="High Confidence" tone="ok" />
              <FileChip x={10} y={116} w={178} name="Zero Flake Noise" tone="accent" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci3-walking-skeleton": {
    id: "ci3-walking-skeleton",
    title: "Walking Skeleton (Day 1) & Jump-to-Newest RC Concurrency",
    sectionRef: "CI.3.1–CI.3.3",
    ariaLabel: "Building an end-to-end walking skeleton pipeline on Day 1 and avoiding acceptance queue backlogs by jumping to the newest Release Candidate",
    legend: ["Blue = Day-1 minimal slice", "Red = FIFO queue backlog trap", "Green = Jump-to-newest RC"],
    steps: [
      {
        shortLabel: "1. Day-1 Walking Skeleton",
        command: "python3 -m unittest discover -s tests && tar -czf artifacts/rc-001.tar.gz app db scripts",
        captionMy: "၃ လကြာ Big-Bang pipeline မစောင့်ဘဲ Day 1 မှာပင် အသေးဆုံး UI/Logic/DB slice (Walking Skeleton) ကို Commit → Artifact → Acceptance → Deploy လမ်းကြောင်းတစ်ခုလုံး ဖြတ်သန်းစေသည်။",
        takeawayMy: "Folder convention (tests/test_*.py) နှင့် db/init.sql ကို Day 1 ကတည်းက တူညီသော repo ထဲ ထားခြင်းဖြင့် အလိုအလျောက် scale နိုင်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 216">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={24} w={218} h={168} title="Walking Skeleton Repo" subtitle="1 tiny end-to-end slice" tone="accent" active>
              <FileChip x={10} y={52} w={198} name="app/orders.py" badge="LOGIC" tone="accent" />
              <FileChip x={10} y={88} w={198} name="db/init.sql" badge="DATA" tone="ok" />
              <FileChip x={10} y={124} w={198} name="tests/test_*.py" badge="AUTO" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={234} y1={108} x2={288} y2={108} tone="accent" label="Day 1" />

            <AreaBox x={292} y={24} w={452} h={168} title="Minimal 4-Stage Pipeline Running From Commit #1" tone="ok">
              <CommitNode x={62} y={96} label="Commit" sub="unittest" tone="accent" w={92} h={48} />
              <FlowArrow prefix={p} x1={108} y1={96} x2={132} y2={96} tone="ok" />
              <CommitNode x={178} y={96} label="Store" sub="rc-001" tone="beyond" w={84} h={48} />
              <FlowArrow prefix={p} x1={220} y1={96} x2={244} y2={96} tone="ok" />
              <CommitNode x={298} y={96} label="Accept" sub="WHAT spec" tone="ok" w={100} h={48} />
              <FlowArrow prefix={p} x1={348} y1={96} x2={372} y2={96} tone="ok" />
              <RefTag x={410} y={96} label="Prod" tone="ok" solid w={60} />
              <text x={226} y={152} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">
                Iterate &amp; harden step-by-step · NEVER wait 3 months for Big-Bang!
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Jump-to-Newest (No Backlog)",
        command: "concurrency: { group: acceptance-${{ github.ref }}, cancel-in-progress: true }",
        captionMy: "Slow Acceptance Stage တွင် RC အဟောင်းတိုင်းကို FIFO တန်းစီစစ်လျှင် backlog ကြီးထွားလာမည်။ Pre-prod တွင် cancel-in-progress: true ဖြင့် အသစ်ဆုံး RC (rc-006) ဆီ တန်းခုန်စစ်ပြီး Prod deploy တွင်သာ false ထားပါ။",
        takeawayMy: "Production deploy job တွင် cancel-in-progress: true ဘယ်တော့မှ မသုံးပါနှင့် — partial deploy ပျက်စီးနိုင်သည်။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 216">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={14} w={728} h={84} title="✕ FIFO Queue Anti-Pattern (Growing Backlog)" tone="danger">
              <CommitNode x={86} y={58} label="rc-002" tone="muted" w={76} h={32} />
              <FlowArrow prefix={p} x1={124} y1={58} x2={156} y2={58} tone="danger" />
              <CommitNode x={198} y={58} label="rc-003" tone="muted" w={76} h={32} />
              <FlowArrow prefix={p} x1={236} y1={58} x2={268} y2={58} tone="danger" />
              <CommitNode x={310} y={58} label="rc-004" tone="muted" w={76} h={32} />
              <FlowArrow prefix={p} x1={348} y1={58} x2={380} y2={58} tone="danger" />
              <CommitNode x={422} y={58} label="rc-005" tone="muted" w={76} h={32} />
              <text x={596} y={62} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--danger)">
                Hours of stale lag!
              </text>
            </AreaBox>

            <AreaBox x={16} y={110} w={728} h={92} title="✓ Jump-to-Newest RC Polling (Pre-Prod: cancel-in-progress: true)" tone="ok" active>
              <CommitNode x={96} y={60} label="rc-002..005" sub="superseded" tone="muted" dashed w={132} h={42} />
              <FlowArrow prefix={p} x1={162} y1={60} x2={252} y2={60} tone="ok" label="skip old" />
              <CommitNode x={324} y={60} label="rc-006" sub="NEWEST RC" tone="ok" w={136} h={42} />
              <FlowArrow prefix={p} x1={392} y1={60} x2={472} y2={60} tone="ok" label="run now" />
              <CommitNode x={592} y={60} label="Prod Deploy" sub="cancel-in-progress: false!" tone="warn" w={224} h={42} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci4-tdd-cycle": {
    id: "ci4-tdd-cycle",
    title: "Test-Driven Development — Red → Green → Refactor & Dependency Inversion",
    sectionRef: "CI.4.1–CI.4.4",
    ariaLabel: "Three-step TDD Red-Green-Refactor loop and decoupling business logic from external dependencies using Test Doubles",
    legend: ["Red = Test fails first (proves test works)", "Green = Minimal passing code", "Blue = Refactor & Test Doubles"],
    steps: [
      {
        shortLabel: "1. RED (Test the Test)",
        command: "python3 -m unittest -v test_gate.py  # EXIT_CODE=1 (proves test catches bug)",
        captionMy: "Production code မရေးမီ လိုချင်သော behavior အတွက် failing test ၁ ခု အရင်ရေးပြီး run ကြည့်သည်။ EXIT_CODE=1 ထွက်မှသာ ဤ test သည် bug ကို အမှန်တကယ် ဖမ်းနိုင်ကြောင်း သေချာသည်။",
        takeawayMy: "Code မရေးရသေးဘဲ test စိမ်းနေလျှင် test assertion ကိုယ်တိုင် မှားနေကြောင်း ချက်ချင်းသိနိုင်သည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 206">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={118} y={96} label="1. RED" sub="Write failing test" tone="danger" w={164} h={58} />
            <FlowArrow prefix={p} x1={200} y1={96} x2={292} y2={96} tone="danger" label="EXIT=1 ✓" />
            <CommitNode x={380} y={96} label="2. GREEN" sub="Minimal code" tone="muted" dashed w={164} h={58} />
            <FlowArrow prefix={p} x1={462} y1={96} x2={554} y2={96} tone="muted" dashed />
            <CommitNode x={642} y={96} label="3. REFACTOR" sub="Clean &amp; decouple" tone="muted" dashed w={164} h={58} />
            <text x={380} y={172} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--danger)">
              Double-Entry Verification: Intent written from caller/test side first!
            </text>
          </svg>
        ),
      },
      {
        shortLabel: "2. GREEN (Minimal Pass)",
        command: "return 1 <= changed_files <= 20  # EXIT_CODE=0",
        captionMy: "Fail နေသော test စိမ်းသွားစေရန် အသေးငယ်ဆုံး code ကိုသာ အမြန်ရေးပြီး unittest ပြန် run သည်။ Test နှင့် Implementation ၂ ဖက် assertion တွင် ကိုက်ညီသွားပြီ။",
        takeawayMy: "Over-engineering မလုပ်ဘဲ test စိမ်းအောင် အရင်လုပ်ပြီးမှ Refactor အဆင့်တွင် သန့်စင်ပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 206">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={118} y={96} label="1. RED" sub="Test verified" tone="muted" w={164} h={58} />
            <FlowArrow prefix={p} x1={200} y1={96} x2={292} y2={96} tone="ok" label="implement" />
            <CommitNode x={380} y={96} label="2. GREEN" sub="EXIT_CODE=0 ✓" tone="ok" w={164} h={58} />
            <FlowArrow prefix={p} x1={462} y1={96} x2={554} y2={96} tone="accent" label="next" />
            <CommitNode x={642} y={96} label="3. REFACTOR" sub="Safe on green" tone="muted" dashed w={164} h={58} />
            <text x={380} y={172} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--ok)">
              All tests green → fast safety net ready for fearless refactoring!
            </text>
          </svg>
        ),
      },
      {
        shortLabel: "3. REFACTOR & Test Doubles",
        command: "go test -race -count=1 ./...  # fast deterministic isolated unit tests",
        captionMy: "Test စိမ်းနေချိန်တွင် code သန့်စင်ပြီး real DB/clock/network ကို hard-code မလုပ်ဘဲ Dependency Inversion ဖြင့် Test Double ထည့်စမ်းနိုင်အောင် ခွဲထုတ်သည်။",
        takeawayMy: "Unit test ရေးရခက်နေခြင်းသည် code တွင် coupling များလွန်းနေကြောင်း ပြသသော design signal ဖြစ်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={18} y={24} w={218} h={164} title="Business Logic (Pure)" subtitle="No hard-coded I/O" tone="accent" active>
              <CommitNode x={109} y={104} label="OrderService" sub="accepts interface" tone="accent" w={172} h={50} />
            </AreaBox>

            <FlowArrow prefix={p} x1={236} y1={72} x2={346} y2={64} tone="ok" label="In CI / Unit" />
            <FlowArrow prefix={p} x1={236} y1={142} x2={346} y2={150} tone="beyond" label="In Production" labelDy={16} />

            <AreaBox x={350} y={18} w={392} h={80} title="Test Double (Fake Clock / In-Memory Store)" tone="ok" active>
              <FileChip x={12} y={38} w={368} name="Deterministic · 0ms · Zero external flakes" badge="UNIT OK" tone="ok" />
            </AreaBox>

            <AreaBox x={350} y={110} w={392} h={84} title="Real Infrastructure Adapter (Postgres / Stripe)" tone="beyond">
              <FileChip x={12} y={40} w={368} name="Verified separately in Acceptance Stage" badge="PROD" tone="beyond" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci5-automation-gates": {
    id: "ci5-automation-gates",
    title: "Automate Nearly Everything — Unified Makefile & Same-Mechanism Deploy",
    sectionRef: "CI.5.1–CI.5.4",
    ariaLabel: "Unified Makefile entrypoint running deterministic npm ci, tests, idempotent migrations, and same-mechanism deployment across all environments",
    legend: ["Blue = Single entrypoint", "Green = Deterministic & Idempotent", "Red = Manual drift eliminated"],
    steps: [
      {
        shortLabel: "1. Unified Fail-Closed Makefile",
        command: "make ci  # .SHELLFLAGS := -euo pipefail -c",
        captionMy: "Developer laptop နှင့် CI runner နှစ်ဖက်လုံးက Makefile target တစ်ခုတည်း (make ci) ကို run ခြင်းဖြင့် npm ci --ignore-scripts (SHA-512 lockfile), tests, idempotent migrations နှင့် secret gate တို့ တစ်ထပ်တည်း ဖြစ်စေသည်။",
        takeawayMy: "CI တွင် npm install မသုံးဘဲ lockfile drift တွေ့လျှင် exit 1 ချပေးသော npm ci --ignore-scripts ကိုသာ အမြဲသုံးပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={24} w={162} h={164} title="Same Entrypoint" tone="accent">
              <FileChip x={10} y={50} w={142} name="Dev Laptop" tone="default" />
              <FileChip x={10} y={92} w={142} name="CI Runner" tone="accent" />
              <RefTag x={81} y={144} label="make ci" tone="accent" solid w={96} />
            </AreaBox>

            <FlowArrow prefix={p} x1={178} y1={106} x2={228} y2={106} tone="accent" label="run" />

            <AreaBox x={232} y={24} w={512} h={164} title="Fail-Closed Pipeline Chain (.SHELLFLAGS := -euo pipefail -c)" tone="ok" active>
              <CommitNode x={66} y={96} label="1. npm ci" sub="SHA-512 lock" tone="accent" w={106} h={50} />
              <FlowArrow prefix={p} x1={119} y1={96} x2={142} y2={96} tone="ok" />
              <CommitNode x={192} y={96} label="2. Test" sub="unit suite" tone="ok" w={92} h={50} />
              <FlowArrow prefix={p} x1={238} y1={96} x2={260} y2={96} tone="ok" />
              <CommitNode x={318} y={96} label="3. Migrate" sub="idempotent" tone="ok" w={110} h={50} />
              <FlowArrow prefix={p} x1={373} y1={96} x2={394} y2={96} tone="ok" />
              <CommitNode x={450} y={96} label="4. Secret" sub="fail-closed" tone="warn" w={104} h={50} />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Same-Mechanism Deploy",
        command: "./scripts/deploy.sh --env staging|production --artifact dist/app-rc42.tar.gz",
        captionMy: "Staging ကို script ဖြင့် deploy ပြီး Production ကို manual SSH/SQL မလုပ်ရ! Environment config သာ ကွဲပြီး dev, staging, production အားလုံးတွင် တူညီသော deploy.sh + idempotent migration runner ကိုသာ သုံးသည်။",
        takeawayMy: "Production deploy မရောက်မီ ထို deploy mechanism ကို dev/staging တွင် အကြိမ်များစွာ စမ်းသပ်အောင်မြင်ပြီးသား ဖြစ်နေမည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={32} w={236} h={148} title="Single Deploy Mechanism" subtitle="scripts/deploy.sh + migrations" tone="accent" active>
              <FileChip x={10} y={58} w={216} name="1. Verify RC sha256sum" tone="ok" />
              <FileChip x={10} y={96} w={216} name="2. Idempotent SQL migrate" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={252} y1={68} x2={346} y2={52} tone="accent" label="env=dev" />
            <FlowArrow prefix={p} x1={252} y1={106} x2={346} y2={106} tone="ok" label="env=stage" />
            <FlowArrow prefix={p} x1={252} y1={144} x2={346} y2={160} tone="ok" label="env=prod" labelDy={14} />

            <FileChip x={350} y={34} w={390} h={34} name="Dev Environment (tested 100x)" badge="SAME SCRIPT" tone="accent" />
            <FileChip x={350} y={88} w={390} h={34} name="Staging Environment (verified)" badge="SAME SCRIPT" tone="ok" />
            <FileChip x={350} y={142} w={390} h={34} name="Production (zero manual SSH/SQL!)" badge="PROVEN ✓" tone="ok" />
          </svg>
        ),
      },
    ],
  },

  "ci6-trunk-vs-gitflow": {
    id: "ci6-trunk-vs-gitflow",
    title: "Everything-in-VCS Boundary & Trunk-Based Development vs GitFlow",
    sectionRef: "CI.6.1–CI.6.3",
    ariaLabel: "Files belonging in version control versus secrets excluded, and comparing Trunk-Based Development against legacy GitFlow",
    legend: ["Green = Tracked in Git / Trunk-Based", "Red = Must stay out / GitFlow drag"],
    steps: [
      {
        shortLabel: "1. Everything-in-VCS Boundary",
        command: "git check-ignore -v .env && git archive HEAD | tar -t",
        captionMy: "App code တစ်ခုတည်းမဟုတ်ဘဲ lockfiles, Dockerfile/IaC, DB migrations, runtime pins နှင့် .github/workflows/ အားလုံး Git ထဲ ရှိရမည်။ Real secrets (.env, *.pem) နှင့် build outputs (dist/) ကိုမူ လုံးဝချန်ထားရမည်။",
        takeawayMy: "git archive HEAD ဖြင့် disposable server အသစ်ပေါ် ဘယ် commit SHA ကိုမဆို အတိအကျ ပြန်တည်ဆောက်နိုင်ရမည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={18} w={368} h={182} title="✓ Track in Git (Control All Variables)" tone="ok" active>
              <FileChip x={10} y={40} w={348} name="src/ + tests/ + migrations/*.sql" badge="CODE" tone="ok" />
              <FileChip x={10} y={76} w={348} name="package-lock.json + .nvmrc" badge="PINS" tone="accent" />
              <FileChip x={10} y={112} w={348} name="Dockerfile + infra/*.tf + nginx" badge="INFRA" tone="ok" />
              <FileChip x={10} y={148} w={348} name=".github/workflows/ + .env.example" badge="CI" tone="accent" />
            </AreaBox>

            <AreaBox x={402} y={18} w={342} h={182} title="✕ NEVER Commit to Git" tone="danger">
              <FileChip x={10} y={48} w={322} name=".env (real DB / API keys)" badge="SECRET!" tone="danger" />
              <FileChip x={10} y={92} w={322} name="*.pem / *.key / id_ed25519" badge="SECRET!" tone="danger" />
              <FileChip x={10} y={136} w={322} name="node_modules/ + dist/ + *.log" badge="BUILD" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Trunk-Based vs GitFlow",
        command: "main (protected + Rulesets) + short-lived PR branches (< 1 day)",
        captionMy: "Long-lived GitFlow branches (develop, release/*, multi-week feature/*) သည် သတင်းအချက်အလက် ဖုံးကွယ်ထား၍ merge hell နှင့် emergency CVE patching နှောင့်နှေးမှု ဖြစ်စေသည်။ Trunk-Based တွင် main တစ်ခုတည်းပေါ် နေ့စဉ် integrate သည်။",
        takeawayMy: "Branching hides information — Trunk-Based + Feature Flags ဖြင့် emergency CVE patch ကို မိနစ်ပိုင်းအတွင်း prod တင်နိုင်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={14} w={728} h={84} title="✕ Legacy GitFlow (Multi-Week Branches → Merge Hell & Slow CVE Fixes)" tone="danger">
              <CommitNode x={94} y={58} label="feature/*" sub="3 weeks stale" tone="danger" w={132} h={38} />
              <FlowArrow prefix={p} x1={160} y1={58} x2={228} y2={58} tone="danger" label="clash!" />
              <CommitNode x={294} y={58} label="develop" sub="drifted" tone="warn" w={122} h={38} />
              <FlowArrow prefix={p} x1={355} y1={58} x2={422} y2={58} tone="warn" label="freeze" />
              <CommitNode x={494} y={58} label="release/*" sub="cherry-pick" tone="warn" w={134} h={38} />
              <FlowArrow prefix={p} x1={561} y1={58} x2={610} y2={58} tone="danger" />
              <RefTag x={668} y={58} label="Late Prod" tone="danger" w={98} />
            </AreaBox>

            <AreaBox x={16} y={110} w={728} h={94} title="✓ Trunk-Based Development (Short-Lived PRs < 1 Day → Always Releasable main)" tone="ok" active>
              <CommitNode x={98} y={62} label="PR (<1d)" sub="CI + Review" tone="accent" w={132} h={42} />
              <FlowArrow prefix={p} x1={164} y1={62} x2={244} y2={62} tone="ok" label="merge" />
              <CommitNode x={342} y={62} label="main (Trunk)" sub="Rulesets + Signed" tone="ok" w={184} h={42} />
              <FlowArrow prefix={p} x1={434} y1={62} x2={526} y2={62} tone="ok" label="CVE <15m" />
              <CommitNode x={628} y={62} label="Production" sub="Small safe rollout" tone="ok" w={186} h={42} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci7-local-ci-parity": {
    id: "ci7-local-ci-parity",
    title: "Development Environment — Local-CI Parity & Ephemeral Test Doubles",
    sectionRef: "CI.7.1–CI.7.3",
    ariaLabel: "Achieving Local-CI parity with digest-pinned Dev Containers, shared ci-local scripts, and local Test Doubles instead of shared staging servers",
    legend: ["Blue = Pinned runtime & parity script", "Green = Isolated local Test Doubles", "Red = Shared staging PII trap"],
    steps: [
      {
        shortLabel: "1. Dev Container + Parity Script",
        command: "./scripts/ci-local.sh  # exact same check on laptop & GitHub Actions",
        captionMy: ".tool-versions, @sha256: pinned non-root Dev Container နှင့် single-source ./scripts/ci-local.sh တို့ဖြင့် 'Works on my machine' drift ကို အမြစ်ဖြတ်ပြီး onboarding ကို ၃ ရက်မှ ၅ မိနစ်သို့ လျှော့ချသည်။",
        takeawayMy: "Dev Container တွင် :latest သို့ --privileged မသုံးဘဲ @sha256 digest + non-root remoteUser + --cap-drop=ALL ထားပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={20} w={232} h={174} title="Repo Parity Definitions" subtitle="Git-tracked single source" tone="accent">
              <FileChip x={10} y={52} w={212} name=".tool-versions / .nvmrc" tone="accent" />
              <FileChip x={10} y={90} w={212} name="devcontainer (@sha256)" tone="ok" />
              <FileChip x={10} y={128} w={212} name="scripts/ci-local.sh" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={248} y1={72} x2={342} y2={62} tone="ok" label="laptop" />
            <FlowArrow prefix={p} x1={248} y1={142} x2={342} y2={150} tone="accent" label="CI job" labelDy={16} />

            <AreaBox x={346} y={18} w={396} h={80} title="Developer Workstation (macOS / Linux / Win)" tone="ok" active>
              <FileChip x={12} y={38} w={372} name="Non-root Dev Container → ./scripts/ci-local.sh" badge="SAME" tone="ok" />
            </AreaBox>

            <AreaBox x={346} y={110} w={396} h={84} title="GitHub Actions Ephemeral Runner" tone="accent" active>
              <FileChip x={12} y={40} w={372} name="ubuntu-24.04 → ./scripts/ci-local.sh" badge="SAME" tone="accent" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Local Whole-System + Test Doubles",
        command: "APP_BIND_HOST=127.0.0.1 PAYMENT_BACKEND=fake-local python3 service.py",
        captionMy: "Developer ၁၀ ယောက် စုပြုံသုံးသော Shared Staging (နှင့် prod PII dump) အစား မိမိစက်ပေါ်၌ပင် 127.0.0.1 + Test Doubles (fake payment, LocalStack, Mailpit) ဖြင့် whole-system config experiments ကို ဘေးကင်းစွာ စမ်းသပ်နိုင်သည်။",
        takeawayMy: "Production credentials နှင့် customer PII ကို developer laptops ထဲ ဘယ်တော့မှ မကူးပါနှင့်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={22} w={452} h={170} title="Isolated Local Workspace (127.0.0.1 · Zero Prod Secrets)" tone="ok" active>
              <CommitNode x={86} y={102} label="Local App" sub="config override" tone="accent" w={132} h={52} />
              <FlowArrow prefix={p} x1={152} y1={102} x2={214} y2={102} tone="ok" label="offline" />
              <FileChip x={218} y={46} w={222} name="Fake Payment Stub" badge="LOCAL" tone="ok" />
              <FileChip x={218} y={86} w={222} name="LocalStack / Mailpit" badge="MOCK" tone="ok" />
              <FileChip x={218} y={126} w={222} name="Ephemeral Test DB" badge="SYNTH" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={468} y1={107} x2={542} y2={107} tone="danger" label="NEVER" dashed />

            <AreaBox x={546} y={36} w={196} h={142} title="Prod Cloud / PII DB" subtitle="Strictly Isolated!" tone="danger">
              <CommitNode x={98} y={92} label="Prod Secrets" sub="Zero laptop access" tone="danger" w={168} h={50} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },
};
