import {
  AreaBox,
  CommitNode,
  FileChip,
  FlowArrow,
  RefTag,
  SvgArrowDefs,
} from "../../git/svgPrimitives";
import type { GitDiagramSpec } from "../../git/types";

export const ADVANCED_CICD_DIAGRAMS: Record<string, GitDiagramSpec> = {
  "ci15-progressive-release": {
    id: "ci15-progressive-release",
    title: "Production Release — Feature Flag Kill-Switch & Blue/Green vs Canary",
    sectionRef: "CI.15.2–CI.15.3",
    ariaLabel: "Decoupling deployment from release with Feature Flags and comparing Blue-Green versus metric-gated OIDC Canary rollouts",
    legend: ["Blue = Deployed dark code", "Green = Progressive exposure / standby", "Red = Instant kill-switch / rollback"],
    steps: [
      {
        shortLabel: "1. Deploy ≠ Release (Feature Flags)",
        command: "flags['checkout_v2']['enabled'] = False  # 0% exposure in seconds, zero redeploy!",
        captionMy: "Code ကို Production ပေါ် deploy တင်ခြင်းနှင့် Users များထံ release ဖွင့်ပြခြင်းကို Feature Flag ဖြင့် ခွဲထုတ်သည်။ Consistent SHA-256 hash ဖြင့် 10% စမ်းဖွင့်ပြီး incident ဖြစ်ပါက redeploy မလိုဘဲ Kill-Switch ဖြင့် စက္ကန့်ပိုင်းအတွင်း 0% ပိတ်ချနိုင်သည်။",
        takeawayMy: "Dark launch (`enabled: false`) ကြောင့် Friday night war-room deploy မလိုတော့ဘဲ daytime safe rollout လုပ်နိုင်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={82} y={84} label="1. Deploy Dark" sub="enabled: false" tone="accent" w={136} h={52} />
            <FlowArrow prefix={p} x1={150} y1={84} x2={212} y2={84} tone="accent" label="QA list" />
            <CommitNode x={294} y={84} label="2. Staff Only" sub="allowlist: QA" tone="ok" w={156} h={52} />
            <FlowArrow prefix={p} x1={372} y1={84} x2={434} y2={84} tone="ok" label="10%" />
            <CommitNode x={516} y={84} label="3. Gradual" sub="Sticky SHA bucket" tone="ok" w={156} h={52} />
            <FlowArrow prefix={p} x1={594} y1={84} x2={644} y2={84} tone="danger" label="fail!" />
            <RefTag x={698} y={84} label="KILL=0%" tone="danger" solid w={88} />

            <AreaBox x={24} y={138} w={712} h={58} title="Decoupling Deployment from Release (Zero-Redeploy Rollback)" tone="ok">
              <text x={356} y={46} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--ok)">
                Master kill-switch runs BEFORE allowlist → instant 0% fallback without waiting for CI rebuild!
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Blue/Green vs OIDC Canary",
        command: "OIDC JWT (id-token: write) → 15m Temp Creds → Canary 5% → 25% → 100%",
        captionMy: "Blue/Green သည် Warm Standby ဖြင့် instant cutover/rollback ပေးပြီး Canary သည် 5% → 25% → 100% traffic ကို telemetry (error rate + p99) စောင့်ကြည့်၍ တဖြည်းဖြည်း လွှဲပေးသည်။ နှစ်မျိုးလုံးကို static cloud key မပါဘဲ OIDC ဖြင့် deploy သည်။",
        takeawayMy: "Blue/Green နှင့် Canary နှစ်မျိုးလုံးတွင် DB schema သည် v1 နှင့် v2 နှစ်ခုလုံးနှင့် Expand-Contract ကိုက်ညီနေရမည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={18} w={354} h={178} title="Blue/Green Deployment" subtitle="Instant atomic LB cutover" tone="accent">
              <FileChip x={10} y={50} w={334} name="Blue v1.4 (Warm Standby)" badge="0%" tone="muted" />
              <FileChip x={10} y={88} w={334} name="Green v1.5 (Smoke Verified)" badge="100%" tone="ok" />
              <FileChip x={10} y={126} w={334} name="Rollback: flip LB back in 1s" badge="FAST" tone="accent" />
            </AreaBox>

            <AreaBox x={390} y={18} w={354} h={178} title="Canary + Keyless OIDC" subtitle="Minimal blast radius · Auto-rollback" tone="ok" active>
              <FileChip x={10} y={50} w={334} name="OIDC JWT → Short-Lived STS" badge="NO KEY" tone="beyond" />
              <FileChip x={10} y={88} w={334} name="v1 (95%) + v2 Canary (5%→100%)" badge="GATED" tone="ok" />
              <FileChip x={10} y={126} w={334} name="Error/p99 spike → Auto-Revert" badge="SAFE" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci16-iac-strategies": {
    id: "ci16-iac-strategies",
    title: "Infrastructure As Code — Snowflakes vs Sync vs Immutable & Idempotency",
    sectionRef: "CI.16.1–CI.16.3",
    ariaLabel: "Comparing manual snowflakes, naive configuration sync deletion traps, and immutable infrastructure with idempotent provisioning",
    legend: ["Red = Drift & orphaned packages", "Green = Clean immutable & idempotent"],
    steps: [
      {
        shortLabel: "1. Deletion Trap vs Immutable",
        command: "IMMUTABLE_MATCHES_DESIRED: True  # zero orphaned telnetd / port 2222!",
        captionMy: "Manual ClickOps သည် ပြန်ဆောက်မရသော Snowflake ဖြစ်စေပြီး Naive Config Sync သည် ဖျက်လိုက်သော package/port များကို orphan အဖြစ် ချန်ထားတတ်သည်။ Immutable Infrastructure သည် deploy တိုင်း Git spec မှ သန့်ရှင်းစွာ ပြန်တည်ဆောက်၍ drift ကို အမြစ်ဖြတ်သည်။",
        takeawayMy: "Infrastructure သည် App ၏ အဓိက Dependency ဖြစ်၍ Infra ပြောင်းလဲမှုတိုင်း Deployment Pipeline မှသာ ဖြတ်သန်းရမည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={20} w={224} h={174} title="1. Manual Snowflake" subtitle="SSH / Console ClickOps" tone="danger">
              <FileChip x={10} y={54} w={204} name="Unique pet server" tone="danger" />
              <FileChip x={10} y={92} w={204} name="Cannot reproduce!" tone="danger" />
              <FileChip x={10} y={130} w={204} name="Hours of downtime" tone="warn" />
            </AreaBox>

            <AreaBox x={256} y={20} w={236} h={174} title="2. Naive Config Sync" subtitle="Converges in-place" tone="warn">
              <FileChip x={10} y={54} w={216} name="Ensures nginx present" tone="ok" />
              <FileChip x={10} y={92} w={216} name="Orphan: telnetd left!" tone="danger" />
              <FileChip x={10} y={130} w={216} name="Orphan: port 2222!" tone="danger" />
            </AreaBox>

            <AreaBox x={510} y={20} w={236} h={174} title="3. Immutable Infra ✓" subtitle="Recreate from Git Spec" tone="ok" active>
              <FileChip x={10} y={54} w={216} name="Only nginx + port 443" tone="ok" />
              <FileChip x={10} y={92} w={216} name="Zero orphaned drift" tone="ok" />
              <FileChip x={10} y={130} w={216} name="Disposable (Cattle)" tone="accent" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Idempotent & Ephemeral CI",
        command: "./provision_service_cfg.sh && test \"$H1\" = \"$H2\"  # IDEMPOTENT_OK",
        captionMy: "Atomic tmp→mv ရေးသားမှုဖြင့် script ကို ၁ ကြိမ် run run ၁၀ ကြိမ် run run SHA-256 checksum တူညီ (Idempotent) စေပြီး၊ Ephemeral CI runner တွင် trivy config / checkov ဖြင့် misconfig PR များကို apply မလုပ်မီ ပိတ်ဆို့သည်။",
        takeawayMy: "Self-hosted runner များကို persistent မထားဘဲ ephemeral ထားပြီး public fork PR များကို ဘယ်တော့မှ run ခွင့်မပေးပါနှင့်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={86} y={96} label="IaC PR" sub="Git versioned" tone="accent" w={128} h={52} />
            <FlowArrow prefix={p} x1={150} y1={96} x2={208} y2={96} tone="warn" label="scan" />
            <CommitNode x={286} y={96} label="Trivy / Checkov" sub="Block 0.0.0.0/0" tone="warn" w={152} h={52} />
            <FlowArrow prefix={p} x1={362} y1={96} x2={420} y2={96} tone="ok" label="apply" />
            <CommitNode x={500} y={96} label="Atomic Config" sub="Run 1 == Run 2" tone="ok" w={156} h={52} />
            <FlowArrow prefix={p} x1={578} y1={96} x2={624} y2={96} tone="ok" />
            <RefTag x={686} y={96} label="SHA Match ✓" tone="ok" solid w={106} />
          </svg>
        ),
      },
    ],
  },

  "ci17-continuous-compliance": {
    id: "ci17-continuous-compliance",
    title: "Continuous Compliance — Why CAB Fails & The Knight Capital $440M Lesson",
    sectionRef: "CI.17.1–CI.17.2",
    ariaLabel: "Comparing slow quarterly manual CAB batches against automated Continuous Compliance pipelines and illustrating the Knight Capital fleet drift failure",
    legend: ["Red = CAB batch risk / Server #8 drift", "Green = Automated parity & SLSA L3"],
    steps: [
      {
        shortLabel: "1. Manual CAB vs Continuous Compliance",
        command: "Quarterly CAB: 240 commits = 28,680 interactions vs Small-Batch: 2 commits = 1",
        captionMy: "DORA သုတေသနအရ external Manual CAB သည် stability ကို မတိုးတက်စေဘဲ batch size ကို 240 commits (28,680 interactions!) အထိ ကြီးမားစေပြီး backdoor hotfix များ ဖြစ်စေသည်။ Continuous Compliance သည် Pairing + Automated Policy Gates + SLSA L3 ဖြင့် စက္ကန့်ပိုင်းအတွင်း audit proof ထုတ်ပေးသည်။",
        takeawayMy: "Small blast radius + automated evidence trail သည် rubber-stamp CAB အစည်းအဝေးထက် အဆပေါင်းများစွာ ပိုလုံခြုံသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={18} w={354} h={178} title="✕ Quarterly Manual CAB" subtitle="DORA: Worse than no approval!" tone="danger">
              <FileChip x={10} y={50} w={334} name="240 commits → 28,680 risks" badge="HUGE" tone="danger" />
              <FileChip x={10} y={88} w={334} name="Wait: 336 hours (14 days)" badge="SLOW" tone="danger" />
              <FileChip x={10} y={126} w={334} name="Rubber-stamp + SSH bypass" badge="SUBVERT" tone="warn" />
            </AreaBox>

            <AreaBox x={390} y={18} w={354} h={178} title="✓ Continuous Compliance" subtitle="LMAX FCA-Regulated Model" tone="ok" active>
              <FileChip x={10} y={50} w={334} name="2 commits → 1 interaction" badge="TINY" tone="ok" />
              <FileChip x={10} y={88} w={334} name="Pairing + 6 Auto Policy Gates" badge="0h WAIT" tone="ok" />
              <FileChip x={10} y={126} w={334} name="SLSA L3 + Machine Audit Log" badge="PROVEN" tone="beyond" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Knight Capital ($440M) Parity Gate",
        command: "FLEET_PARITY_FAILED: trade-08:digest_mismatch; forbidden_legacy(power-peg) → exit 2",
        captionMy: "2012 Knight Capital တွင် manual deploy လုပ်ရင်း Server #8 တစ်လုံး ကျန်ခဲ့ပြီး ၈ နှစ်ဟောင်း dead code (Power Peg) ပြန်နိုးသွား၍ ၄၅ မိနစ်အတွင်း $440M ဆုံးရှုံးဒေဝါလီခံခဲ့ရသည်။ Automated Fleet Digest Parity Gate က ဤကွာဟမှုကို ချက်ချင်း block ပေးသည်။",
        takeawayMy: "Immutable automated deploy + fleet SHA-256 verification သည် manual partial-deploy ကပ်ဘေးကို အမြစ်ဖြတ်တားဆီးသည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={20} w={426} h={174} title="8-Server Trading Fleet (Manual Copy Failure)" tone="warn">
              <FileChip x={10} y={48} w={406} name="trade-01 .. trade-07: sha256:4f2c9a..." badge="v2.0 ✓" tone="ok" />
              <FileChip x={10} y={92} w={406} name="trade-08: sha256:0000...deadbeef (FORGOTTEN!)" badge="DRIFT!" tone="danger" />
              <FileChip x={10} y={136} w={406} name="trade-08 legacy module: power-peg awake!" badge="$440M!" tone="danger" />
            </AreaBox>

            <FlowArrow prefix={p} x1={442} y1={107} x2={526} y2={107} tone="danger" label="parity chk" />

            <AreaBox x={530} y={28} w={214} h={158} title="Automated Fleet Gate" subtitle="Fail-Closed (exit 2)" tone="ok" active>
              <CommitNode x={107} y={96} label="BLOCK CUTOVER" sub="100% SHA match req" tone="danger" w={178} h={52} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci18-dora-virtuous-circle": {
    id: "ci18-dora-virtuous-circle",
    title: "Measuring Success — DORA Four Keys, AARRR Purpose & Virtuous Circle",
    sectionRef: "CI.18.1–CI.18.2",
    ariaLabel: "Balanced DORA Four Key Metrics paired with AARRR business purpose, contrasting the large-batch vicious spiral with the small-batch virtuous circle",
    legend: ["Blue = Throughput (DF, Lead Time)", "Green = Stability (CFR, MTTR)", "Purple = Business Purpose (AARRR)"],
    steps: [
      {
        shortLabel: "1. DORA 4 Keys + Purpose (AARRR)",
        command: "DF=1.43/day | MedianLT=40m | CFR=10% | MTTR=18m | + AARRR Activation/Retention",
        captionMy: "LOC သို့ commit count ကဲ့သို့ Vanity Metrics အစား (1) Efficiency: Deployment Frequency + Lead Time, (2) Quality: CFR + MTTR ၄ ခုလုံးကို တွဲတိုင်းပြီး Production AARRR (Activation, Retention, Revenue) နှင့် ချိတ်ဆက်ဆုံးဖြတ်ရမည်။",
        takeawayMy: "Green CI pipeline ≠ Business Success — Lead Time <1h ရှိမှ v1.9.0 ကဲ့သို့ business regression ကို နာရီပိုင်းအတွင်း ပြန်လှည့်နိုင်မည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={18} w={236} h={182} title="Efficiency (Throughput)" subtitle="Elite CD Targets" tone="accent" active>
              <FileChip x={10} y={56} w={216} name="1. Deploy Freq" badge="ON-DEMAND" tone="accent" />
              <FileChip x={10} y={102} w={216} name="2. Lead Time" badge="< 1 HOUR" tone="accent" />
            </AreaBox>

            <AreaBox x={264} y={18} w={236} h={182} title="Quality (Stability)" subtitle="NO Trade-Off! Rises Together" tone="ok" active>
              <FileChip x={10} y={56} w={216} name="3. Change Fail" badge="0% – 5%" tone="ok" />
              <FileChip x={10} y={102} w={216} name="4. Recovery MTTR" badge="< 1 HOUR" tone="ok" />
            </AreaBox>

            <AreaBox x={514} y={18} w={232} h={182} title="Purpose (AARRR)" subtitle="Real User Value" tone="beyond" active>
              <FileChip x={10} y={52} w={212} name="Activation &amp; Retention" tone="beyond" />
              <FileChip x={10} y={92} w={212} name="Revenue &amp; Referral" tone="beyond" />
              <FileChip x={10} y={132} w={212} name="Zero Vanity LOC!" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Vicious vs Virtuous Spiral",
        command: "Small Batches (1-3 commits) → Fast Isolate → Low MTTR → Higher Speed & Stability",
        captionMy: "Monthly 200-commit batch သည် CFR နှင့် MTTR မြင့်၍ manual QA/CAB ထပ်တိုးမိကာ အဆိုးသံသရာ (Vicious Spiral) လည်စေသည်။ Daily 1–3 commit batch သည် blast radius သေး၍ <18m rollback နိုင်ပြီး မြန်လေ တည်ငြိမ်လေ (Virtuous Circle) ဖြစ်လာသည်။",
        takeawayMy: "Lead Time ကို deploy job duration မှ မတွက်ဘဲ မူရင်း code commit timestamp မှစတွက်ပါ (Median + p90 သုံးပါ)။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={14} w={728} h={84} title="✕ Vicious Large-Batch Spiral (Monthly Releases)" tone="danger">
              <CommitNode x={96} y={58} label="200 Commits" sub="Huge batch" tone="danger" w={144} h={38} />
              <FlowArrow prefix={p} x1={168} y1={58} x2={228} y2={58} tone="danger" />
              <CommitNode x={304} y={58} label="High CFR 33%" sub="Hard to isolate" tone="danger" w={148} h={38} />
              <FlowArrow prefix={p} x1={378} y1={58} x2={438} y2={58} tone="danger" />
              <CommitNode x={516} y={58} label="Add More CAB" sub="2-week freeze" tone="warn" w={152} h={38} />
              <FlowArrow prefix={p} x1={592} y1={58} x2={636} y2={58} tone="danger" />
              <RefTag x={688} y={58} label="Slower!" tone="danger" w={84} />
            </AreaBox>

            <AreaBox x={16} y={110} w={728} h={90} title="✓ Virtuous Small-Batch Circle (Elite CD Performers)" tone="ok" active>
              <CommitNode x={96} y={60} label="1–3 Commits" sub="Daily small step" tone="ok" w={144} h={42} />
              <FlowArrow prefix={p} x1={168} y1={60} x2={228} y2={60} tone="ok" />
              <CommitNode x={304} y={60} label="Tiny Blast" sub="CFR < 5%" tone="ok" w={148} h={42} />
              <FlowArrow prefix={p} x1={378} y1={60} x2={438} y2={60} tone="ok" />
              <CommitNode x={516} y={60} label="MTTR 17m" sub="Instant rollback" tone="ok" w={152} h={42} />
              <FlowArrow prefix={p} x1={592} y1={60} x2={636} y2={60} tone="ok" />
              <RefTag x={688} y={60} label="Elite ✓" tone="ok" solid w={84} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci19-lmax-pipeline": {
    id: "ci19-lmax-pipeline",
    title: "The LMAX Case Study — 57-Min Definitive Releasability & Disruptor DSL",
    sectionRef: "CI.19.1–CI.19.3",
    ariaLabel: "LMAX 57-minute financial exchange deployment pipeline architecture and Disruptor plus DSL decoupling",
    legend: ["Blue = 4m Commit Stage", "Green = 40m Parallel Grid (57m total)", "Purple = Disruptor Replay + DSL"],
    steps: [
      {
        shortLabel: "1. 57-Min Definitive Pipeline",
        command: "Commit (4m · 38k units) → Parallel Grid (40m · 18.5k specs) → 57m FCA Decision",
        captionMy: "နေ့စဉ် £100B အရောင်းအဝယ်လုပ်ပြီး FCA ကြီးကြပ်ခံ LMAX သည် ~100,000 automated tests ကို 4m Commit + 40m Parallel Server Grid ဖြင့် 57 မိနစ်အတွင်း အပြီးသတ် Releasability ဆုံးဖြတ်နိုင်ပြီး External CAB = 0 ဖြစ်သည်။",
        takeawayMy: "Day 1 တွင် ၂–၃ ပတ်စာ bare-bones pipeline ဖြင့် စတင်ပြီး ၅ နှစ်အတွင်း တဖြည်းဖြည်း ချဲ့ထွင်ခဲ့ခြင်းဖြစ်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={86} y={84} label="1. Commit" sub="4m · 38k units" tone="accent" w={138} h={52} />
            <FlowArrow prefix={p} x1={155} y1={84} x2={198} y2={84} tone="ok" />
            <CommitNode x={282} y={84} label="2. Accept Grid" sub="40m · 40-50 nodes" tone="ok" w={164} h={52} />
            <FlowArrow prefix={p} x1={364} y1={84} x2={406} y2={84} tone="ok" />
            <CommitNode x={486} y={84} label="3. Perf Replay" sub="µs Disruptor" tone="beyond" w={156} h={52} />
            <FlowArrow prefix={p} x1={564} y1={84} x2={606} y2={84} tone="ok" />
            <CommitNode x={678} y={84} label="4. Release" sub="57m · 0 CAB!" tone="ok" w={138} h={52} />

            <AreaBox x={24} y={136} w={712} h={60} title="LMAX Financial Scale (£100B/day · ~30 Engineers · FCA Regulated)" tone="ok">
              <text x={356} y={48} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--ok)">
                Story-ID commit tags → automated FCA audit trail + release notes · 5–10m weekend prod cutover
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Disruptor Replay & DSL Power",
        command: "ExchangeDSL (WHAT) → Swappable Driver (InMemory / FIX / gRPC) → Ring Buffer",
        captionMy: "Tools များ (Cruise Control → Jenkins → GitHub Actions) ပြောင်းသွားသော်လည်း Patterns များ တာရှည်ခံသည်။ Modular Design + Acceptance DSL ကြောင့် Commercial RDBMS ကို ၁ ရက်အတွင်း အစားထိုးနိုင်ခဲ့ပြီး Single-Thread Disruptor ကြောင့် 100% deterministic replay ရသည်။",
        takeawayMy: "Tools များထက် Design Patterns (Modular Architecture, DSL Decoupling, Trunk CI, Deterministic Replay) က ပိုအရေးကြီးသည်။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 214">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={16} y={24} w={218} h={166} title="ExchangeDSL (WHAT)" subtitle="18.5k stable specs" tone="accent" active>
              <FileChip x={10} y={58} w={198} name="place_limit_order()" tone="accent" />
              <FileChip x={10} y={98} w={198} name="assert_trade_executed()" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={234} y1={107} x2={288} y2={107} tone="warn" label="driver" />

            <AreaBox x={292} y={24} w={198} h={166} title="Protocol Driver" subtitle="Swappable Adapter" tone="warn">
              <FileChip x={10} y={54} w={178} name="InMemory (Commit)" tone="ok" />
              <FileChip x={10} y={92} w={178} name="FIX / REST / gRPC" tone="accent" />
              <FileChip x={10} y={130} w={178} name="RDBMS swap < 1d!" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={490} y1={107} x2={536} y2={107} tone="beyond" />

            <AreaBox x={540} y={24} w={204} h={166} title="LMAX Disruptor" subtitle="Lock-Free Ring Buffer" tone="beyond" active>
              <FileChip x={10} y={58} w={184} name="Single-Thread Core" tone="beyond" />
              <FileChip x={10} y={98} w={184} name="100% Audit Replay" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "ci20-unified-architecture": {
    id: "ci20-unified-architecture",
    title: "The Role of the Pipeline — End-to-End Hardened Reference Architecture",
    sectionRef: "CI.20.1–CI.20.2",
    ariaLabel: "End-to-end hardened four-stage CI/CD reference architecture combining GitHub Actions, SLSA 1.2, OIDC, SBOM, and Canary rollback with zero bypass gaps",
    legend: ["Blue = Commit & Source Trust", "Purple = SLSA 1.2 + OIDC Keyless", "Green = Single Path to Prod"],
    steps: [
      {
        shortLabel: "1. 4-Stage Hardened Reference",
        command: "permissions: {} → 40-char SHA → SBOM+Trivy+SLSA → Expand DB+p99 → OIDC Canary",
        captionMy: "CI.1 မှ CI.19 အားလုံးကို ပေါင်းစည်းထားသော Production Reference Architecture — Stage 1 Least-Privilege Commit → Stage 2 Build-Once + SBOM + Trivy + SLSA 1.2 → Stage 3 Ephemeral Acceptance + Expand-Only DB + p99 → Stage 4 OIDC Keyless Canary + Auto-Rollback။",
        takeawayMy: "Job တစ်ခုချင်းစီတွင် လိုအပ်သည့် permission တစ်ခုတည်းသာ ပေးပြီး env: indirection ဖြင့် script injection ကို ပိတ်ဆို့ပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={18} w={172} h={184} title="1. Commit (<5m)" subtitle="permissions: read" tone="accent" active>
              <FileChip x={8} y={54} w={156} name="40-char SHA pin" tone="accent" />
              <FileChip x={8} y={92} w={156} name="env: safe PR" tone="ok" />
              <FileChip x={8} y={130} w={156} name="npm ci + audit" tone="ok" />
            </AreaBox>

            <FlowArrow prefix={p} x1={186} y1={110} x2={208} y2={110} tone="accent" />

            <AreaBox x={212} y={18} w={172} h={184} title="2. Attest (SLSA)" subtitle="Build Once" tone="beyond" active>
              <FileChip x={8} y={54} w={156} name="SHA-256 artifact" tone="beyond" />
              <FileChip x={8} y={92} w={156} name="Syft SBOM + CVE" tone="warn" />
              <FileChip x={8} y={130} w={156} name="SLSA 1.2 L3" tone="beyond" />
            </AreaBox>

            <FlowArrow prefix={p} x1={384} y1={110} x2={406} y2={110} tone="beyond" />

            <AreaBox x={410} y={18} w={164} h={184} title="3. Verify (NFR)" subtitle="Ephemeral Env" tone="ok" active>
              <FileChip x={8} y={54} w={148} name="4-Layer Accept" tone="ok" />
              <FileChip x={8} y={92} w={148} name="Expand-Only DB" tone="ok" />
              <FileChip x={8} y={130} w={148} name="p99 Perf Gate" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={574} y1={110} x2={596} y2={110} tone="ok" />

            <AreaBox x={600} y={18} w={146} h={184} title="4. Prod Canary" subtitle="OIDC Keyless" tone="ok" active>
              <FileChip x={8} y={54} w={130} name="OIDC STS Role" tone="beyond" />
              <FileChip x={8} y={92} w={130} name="5%→25%→100%" tone="ok" />
              <FileChip x={8} y={130} w={130} name="Auto-Rollback" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Nervous System (Zero Bypass)",
        command: "grep -rnE 'write-all|pull_request_target|continue-on-error|\\|\\| true' .github/workflows/",
        captionMy: "Deployment Pipeline သည် build script သက်သက်မဟုတ်ဘဲ Idea မှ User ထံသို့ ချိတ်ဆက်ပေးသော အဖွဲ့အစည်း၏ Nervous System နှင့် Forcing-Function ဖြစ်သည်။ Fragmented point-tools နှင့် bypass gaps အားလုံးကို ပိတ်၍ Single Path တစ်ခုတည်း ထားရမည်။",
        takeawayMy: "Bypass ၁ ခု (manual SSH, || true, :latest, pull_request_target) ရှိနေသရွေ့ ကျန် security gates အားလုံး အချည်းနှီးဖြစ်နိုင်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 236">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={14} y={12} w={456} h={212} title="5 Unified Layers — Single Path to Production (CI.1–CI.20)" tone="ok" active>
              <FileChip x={10} y={38} w={436} name="L1 Source &amp; Dev: Trunk, Rulesets, TDD, Parity" badge="CI.1-7" tone="accent" />
              <FileChip x={10} y={72} w={436} name="L2 Supply Chain: <5m Commit, @sha256, SBOM" badge="CI.8-9" tone="beyond" />
              <FileChip x={10} y={106} w={436} name="L3 Verification: Accept, Perf, NFR, Expand DB" badge="CI.10-14" tone="ok" />
              <FileChip x={10} y={140} w={436} name="L4 Delivery: OIDC, Canary, IaC, SLSA L3" badge="CI.15-17" tone="ok" />
              <FileChip x={10} y={174} w={436} name="L5 Telemetry: DORA 4 Keys, AARRR, LMAX Replay" badge="CI.18-20" tone="accent" />
            </AreaBox>

            <FlowArrow prefix={p} x1={470} y1={118} x2={534} y2={118} tone="danger" label="blocks" dashed />

            <AreaBox x={538} y={37} w={208} h={162} title="Closed Bypass Gaps" subtitle="Zero shortcuts allowed!" tone="danger">
              <FileChip x={10} y={50} w={188} name="✕ write-all / pwn PR" tone="danger" />
              <FileChip x={10} y={86} w={188} name="✕ || true / fail-open" tone="danger" />
              <FileChip x={10} y={122} w={188} name="✕ Manual Prod SSH" tone="danger" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },
};
