import {
  AreaBox,
  CommitNode,
  FileChip,
  FlowArrow,
  RefTag,
  SvgArrowDefs,
} from "../svgPrimitives";
import type { GitDiagramSpec } from "../types";

export const ADVANCED_GIT_DIAGRAMS: Record<string, GitDiagramSpec> = {
  "g8-attributes-filters": {
    id: "g8-attributes-filters",
    title: ".gitattributes Clean / Smudge Filter Pipeline & Export Controls",
    sectionRef: "G.8.4",
    ariaLabel: "How Git clean filters run on staging and smudge filters run on checkout",
    legend: ["clean = Worktree → Blob (git add)", "smudge = Blob → Worktree (checkout/restore)"],
    steps: [
      {
        shortLabel: "1. Clean & Smudge",
        command: "git config filter.redact.clean \"sed 's/^API_TOKEN=.*/API_TOKEN=REDACTED/'\"",
        captionMy: "git add (stage) လုပ်ချိန်တွင် clean filter က working tree မှ secret သို့ large binary ကို ပြောင်းလဲသိမ်းပေးပြီး checkout/restore လုပ်ချိန်တွင် smudge filter က ပြန်ဖော်ပေးသည်။",
        takeawayMy: "Git LFS သည် ဤ clean/smudge pipeline ဖြင့် 500MB binary ကို 130-byte pointer အဖြစ် သိမ်းပေးခြင်းဖြစ်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={24} w={200} h={154} title="Working Tree" subtitle="config/app.conf" tone="warn">
              <FileChip x={12} y={56} w={176} h={26} name="API_TOKEN=real_dev" tone="warn" />
              <text x={100} y={114} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--fg-2)">
                Local editable file
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={220} y1={70} x2={276} y2={70} tone="accent" label="git add" />
            <CommitNode x={378} y={70} label="clean filter" sub="redact / LFS ptr" tone="accent" w={196} h={46} />
            <FlowArrow prefix={p} x1={476} y1={70} x2={534} y2={70} tone="accent" />

            <FlowArrow prefix={p} x1={534} y1={138} x2={478} y2={138} tone="ok" label="checkout" labelDy={16} />
            <CommitNode x={378} y={138} label="smudge filter" sub="expand / fetch LFS" tone="ok" w={196} h={46} />
            <FlowArrow prefix={p} x1={280} y1={138} x2={222} y2={138} tone="ok" />

            <AreaBox x={538} y={24} w={202} h={154} title=".git Object Store" subtitle="Committed Blob" tone="ok" active>
              <FileChip x={12} y={56} w={178} h={26} name="API_TOKEN=REDACTED" tone="ok" />
              <text x={101} y={114} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--ok)">
                Safe snapshot in Git DB
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. EOL & Archive Export",
        command: "git check-attr -a scripts/deploy.sh && git archive --format=tar HEAD",
        captionMy: ".gitattributes သည် repo နှင့်အတူ clone ပါသွား၍ Windows ပေါ်၌ပင် *.sh ကို LF အတိအကျ ထိန်းပေးပြီး git archive ထုတ်ချိန် tests/ ကို export-ignore ဖြင့် ချန်ထားပေးသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={20} w={344} h={150} title=".gitattributes (Tracked in Repo)" tone="accent" active>
              <FileChip x={14} y={44} w={316} h={24} name="*.sh       text eol=lf" badge="No CRLF bug!" tone="ok" />
              <FileChip x={14} y={76} w={316} h={24} name="*.png      binary (-diff -merge -text)" tone="accent" />
              <FileChip x={14} y={108} w={316} h={24} name="tests/     export-ignore" badge="Excluded tar" tone="warn" />
            </AreaBox>
            <FlowArrow prefix={p} x1={368} y1={95} x2={428} y2={95} tone="ok" label="git archive" />
            <AreaBox x={432} y={20} w={304} h={150} title="Clean Release Tarball" tone="ok">
              <FileChip x={14} y={48} w={276} h={26} name="scripts/deploy.sh (LF only ✓)" tone="ok" />
              <FileChip x={14} y={82} w={276} h={26} name="BUILD_INFO (commit SHA injected)" tone="accent" />
              <FileChip x={14} y={116} w={276} h={24} name="tests/ & .github/ stripped ✓" tone="muted" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g8-hooks-lifecycle": {
    id: "g8-hooks-lifecycle",
    title: "Git Hooks Trust Boundary — Client Fast Feedback vs Server Gate",
    sectionRef: "G.8.5",
    ariaLabel: "Execution order and trust boundary separating client-side hooks from server-side hooks",
    legend: ["Client hooks = bypassable with --no-verify", "Server hooks = unbypassable policy wall"],
    steps: [
      {
        shortLabel: "1. Client Hooks (Feedback)",
        command: "git commit  →  pre-commit → prepare-commit-msg → commit-msg → post-commit",
        captionMy: "Client-side hooks များသည် developer စက်ပေါ်တွင် fast feedback ပေးသော်လည်း git clone တွင် ကူးမလာသလို --no-verify ဖြင့် ကျော်သွားနိုင်သဖြင့် Security Boundary မဟုတ်ပါ!",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 195">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={18} w={720} h={158} title="Developer Machine — Client-Side Hooks (Bypassable via --no-verify!)" tone="warn" active>
              <CommitNode x={102} y={96} label="pre-commit" sub="lint / secret" tone="warn" w={132} h={46} />
              <FlowArrow prefix={p} x1={168} y1={96} x2={204} y2={96} tone="warn" />
              <CommitNode x={274} y={96} label="commit-msg" sub="[ref: 123]?" tone="warn" w={132} h={46} />
              <FlowArrow prefix={p} x1={340} y1={96} x2={376} y2={96} tone="warn" />
              <CommitNode x={446} y={96} label="post-commit" sub="local notify" tone="default" w={132} h={46} />
              <FlowArrow prefix={p} x1={512} y1={96} x2={548} y2={96} tone="warn" />
              <CommitNode x={626} y={96} label="pre-push" sub="run tests" tone="warn" w={144} h={46} />
              <text x={360} y={154} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--danger)">
                Bypass warning: git commit --no-verify skips pre-commit &amp; commit-msg!
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Server Hooks (Hard Wall)",
        command: "git push  →  Server: receive.* + pre-receive → update → post-receive",
        captionMy: "Server-side hooks (pre-receive, update) နှင့် Repository Rulesets များသည် Git server ပေါ်တွင် run ၍ --no-verify ဖြင့် လုံးဝကျော်၍မရသော တကယ့် Security Gate ဖြစ်သည်။",
        takeawayMy: "receive.denyNonFastForwards + receive.denyDeletes နှစ်ခုလုံး တွဲဖွင့်မှ delete+recreate bypass ကိုပါ ပိတ်နိုင်မည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 198">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={86} y={98} label="git push" sub="(--no-verify)" tone="danger" w={118} h={48} />
            <FlowArrow prefix={p} x1={145} y1={98} x2={192} y2={98} tone="danger" />
            <AreaBox x={196} y={16} w={544} h={164} title="Git Server / Forge — Hard Security Boundary (Unbypassable ✓)" tone="ok" active>
              <CommitNode x={96} y={94} label="receive.*" sub="fsck + no-ff" tone="ok" w={132} h={48} />
              <FlowArrow prefix={p} x1={162} y1={94} x2={196} y2={94} tone="ok" />
              <CommitNode x={268} y={94} label="pre-receive" sub="atomic gate" tone="ok" w={136} h={48} />
              <FlowArrow prefix={p} x1={336} y1={94} x2={370} y2={94} tone="ok" />
              <CommitNode x={446} y={94} label="update + post" sub="ACL &amp; CI" tone="accent" w={144} h={48} />
              <text x={272} y={152} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--ok)">
                Blocks secrets, bad commit format, force-push &amp; ref deletion atomically
              </text>
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g9-svn-vs-git": {
    id: "g9-svn-vs-git",
    title: "Git DAG vs SVN Linear Ledger — Why git svn dcommit Rewrites SHAs",
    sectionRef: "G.9.2",
    ariaLabel: "How git svn dcommit flattens merge commits and rewrites local commit SHAs by adding git-svn-id",
    steps: [
      {
        shortLabel: "1. Model Mismatch",
        captionMy: "Git သည် multi-parent Commit DAG (branches + merges) ဖြစ်ပြီး SVN သည် r1 → r2 → r3 တစ်ကြောင်းတည်း စီထားသော Centralized Linear Ledger ဖြစ်သည်။",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={18} w={342} h={154} title="Git Local Commit DAG" tone="accent">
              <CommitNode x={68} y={98} label="C1" w={56} />
              <CommitNode x={170} y={66} label="C2" tone="accent" w={56} />
              <CommitNode x={170} y={132} label="C3" tone="beyond" w={56} />
              <CommitNode x={276} y={98} label="M" sub="2 parents" tone="ok" w={72} />
              <FlowArrow prefix={p} x1={140} y1={72} x2={98} y2={92} />
              <FlowArrow prefix={p} x1={140} y1={126} x2={98} y2={106} />
              <FlowArrow prefix={p} x1={238} y1={90} x2={200} y2={70} />
              <FlowArrow prefix={p} x1={238} y1={108} x2={200} y2={128} />
            </AreaBox>
            <AreaBox x={394} y={18} w={342} h={154} title="SVN Centralized Linear Ledger" tone="warn">
              <CommitNode x={76} y={98} label="r75" w={62} />
              <CommitNode x={172} y={98} label="r76" w={62} />
              <CommitNode x={268} y={98} label="r77" tone="warn" w={62} />
              <FlowArrow prefix={p} x1={140} y1={98} x2={108} y2={98} />
              <FlowArrow prefix={p} x1={236} y1={98} x2={204} y2={98} />
              <text x={171} y={146} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--warn)">
                Sequential numbers only · No DAG merges
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. dcommit SHA Rewrite",
        command: "git svn dcommit   # 4af61fd → 95e0222 (+ git-svn-id: ...@77)",
        captionMy: "git svn dcommit လုပ်လိုက်သည်နှင့် SVN က r77 ပြန်ပေးပြီး commit message ထဲ git-svn-id: ထည့်လိုက်သဖြင့် local SHA 4af61fd သည် 95e0222 အဖြစ် ပြောင်းလဲသွားသည်!",
        takeawayMy: "ထို့ကြောင့် git svn နှင့် parallel Git remote ကို တစ်ပြိုင်တည်း ပူးပေါင်းမသုံးရ — SHA ကွဲပြီး conflict storm ဖြစ်မည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={32} w={204} h={124} title="Before dcommit" tone="accent">
              <FileChip x={12} y={48} w={180} h={24} name="SHA: 4af61fd..." tone="accent" />
              <FileChip x={12} y={80} w={180} h={24} name="docs: retry policy" />
            </AreaBox>
            <FlowArrow prefix={p} x1={228} y1={94} x2={310} y2={94} tone="warn" label="svn dcommit" />
            <CommitNode x={380} y={94} label="SVN Server" sub="assigns r77" tone="warn" w={132} h={52} />
            <FlowArrow prefix={p} x1={446} y1={94} x2={520} y2={94} tone="danger" label="SHA rewritten!" />
            <AreaBox x={524} y={24} w={214} h={140} title="After dcommit" tone="danger" active>
              <FileChip x={12} y={46} w={190} h={24} name="NEW SHA: 95e0222..." tone="danger" />
              <FileChip x={12} y={76} w={190} h={24} name="docs: retry policy" />
              <FileChip x={12} y={106} w={190} h={22} name="+ git-svn-id: ...@77" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g9-migration-pipeline": {
    id: "g9-migration-pipeline",
    title: "Clean One-Way Migration Pipeline (Freeze → Import → Scrub → Harden)",
    sectionRef: "G.9.4",
    ariaLabel: "Four-phase one-way migration pipeline from legacy VCS to hardened Git server",
    steps: [
      {
        shortLabel: "Migration Pipeline",
        command: "freeze → fast-import / --no-metadata → ref cleanup → filter-repo → hardened bare push",
        captionMy: "Bidirectional bridge အစား တစ်ကြိမ်တည်း သန့်ရှင်းစွာ ပြောင်းရွှေ့ပါ — first push မတိုင်မီ legacy secrets/binaries များကို git filter-repo ဖြင့် အပြီး scrub လုပ်ပြီး bare server pre-receive gate ဖြင့် စစ်ဆေးပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 195">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={96} y={78} label="1. Freeze" sub="users.txt map" tone="warn" w={144} h={52} />
            <FlowArrow prefix={p} x1={168} y1={78} x2={200} y2={78} tone="accent" />
            <CommitNode x={282} y={78} label="2. Import" sub="fast-import / svn" tone="accent" w={156} h={52} />
            <FlowArrow prefix={p} x1={360} y1={78} x2={392} y2={78} tone="accent" />
            <CommitNode x={476} y={78} label="3. Cleanup+Scrub" sub="tags + filter-repo" tone="danger" w={162} h={52} />
            <FlowArrow prefix={p} x1={557} y1={78} x2={589} y2={78} tone="ok" />
            <CommitNode x={666} y={78} label="4. Bare Push" sub="pre-receive gate" tone="ok" w={148} h={52} />
            <FileChip x={74} y={136} w={612} h={32} name="CRITICAL: After fast-import, run git reset --hard main to populate Working Tree · Revoke active secrets BEFORE scrubbing!" tone="warn" />
          </svg>
        ),
      },
    ],
  },

  "g9-scale-tools": {
    id: "g9-scale-tools",
    title: "Modern Git Monorepo Scale — Partial Clone + Sparse-Checkout + LFS",
    sectionRef: "G.9.6",
    ariaLabel: "How blobless partial clone, cone-mode sparse-checkout, and Git LFS replace legacy Perforce/SVN scaling",
    steps: [
      {
        shortLabel: "Monorepo Scale",
        command: "git clone --filter=blob:none --no-checkout <url>  →  git sparse-checkout set services/api",
        captionMy: "Blobless partial clone သည် commits & trees ကိုသာ အရင်ဆွဲပြီး Cone-mode sparse-checkout က သင်လိုအပ်သော services/api folder ၏ blobs များကိုသာ on-demand ဖော်ပေးသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={18} w={250} h={168} title="Monorepo Server (50 GB)" tone="accent">
              <FileChip x={14} y={44} w={222} h={26} name="services/api/ (20 MB)" tone="ok" />
              <FileChip x={14} y={78} w={222} h={26} name="services/web/ (4 GB)" tone="muted" />
              <FileChip x={14} y={112} w={222} h={26} name="ml-models/*.onnx (45 GB)" badge="LFS" tone="warn" />
              <FileChip x={14} y={146} w={222} h={24} name="uploadpack.allowFilter=true" />
            </AreaBox>
            <FlowArrow prefix={p} x1={270} y1={102} x2={370} y2={102} tone="ok" label="--filter=blob:none" />
            <AreaBox x={374} y={18} w={366} h={168} title="Developer Machine (Fast & Tiny!)" subtitle="Cone-Mode Sparse-Checkout + LFS Pointers" tone="ok" active>
              <FileChip x={14} y={50} w={338} h={26} name="services/api/app.py  (downloaded ✓)" tone="ok" />
              <FileChip x={14} y={84} w={338} h={26} name="services/web/        (? promised — NOT fetched)" tone="muted" />
              <FileChip x={14} y={118} w={338} h={26} name="model.onnx → 130-byte Git LFS text pointer" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g10-dotgit-anatomy": {
    id: "g10-dotgit-anatomy",
    title: "Inside .git/ — The 4 Vital Organs of a Git Repository",
    sectionRef: "G.10.1",
    ariaLabel: "Directory anatomy of .git showing objects, refs, HEAD, and staging index",
    steps: [
      {
        shortLabel: ".git/ Anatomy",
        command: "ls -F1 .git",
        captionMy: "Git repository တစ်ခုလုံး၏ အသက်သွေးကြောမှာ ၄ ခုသာဖြစ်သည် — objects/ (immutable data), refs/ (branch/tag pointers), HEAD (active pointer), နှင့် index (binary staging area)။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={16} w={712} h={180} title=".git/ Directory (Content-Addressable Key-Value Engine)" tone="accent" active>
              <AreaBox x={16} y={44} w={162} h={120} title="objects/" subtitle="Key-Value DB" tone="ok">
                <FileChip x={10} y={48} w={142} h={22} name="83/baae... (loose)" tone="ok" />
                <FileChip x={10} y={76} w={142} h={22} name="pack/*.pack + .idx" tone="accent" />
              </AreaBox>
              <AreaBox x={190} y={44} w={162} h={120} title="refs/" subtitle="Pointers (41B)" tone="accent">
                <FileChip x={10} y={48} w={142} h={22} name="heads/main" tone="accent" />
                <FileChip x={10} y={76} w={142} h={22} name="tags/ &amp; remotes/" />
              </AreaBox>
              <AreaBox x={364} y={44} w={162} h={120} title="HEAD" subtitle="Symbolic Ref" tone="warn">
                <FileChip x={10} y={48} w={142} h={22} name="ref: refs/heads/main" tone="warn" />
                <FileChip x={10} y={76} w={142} h={22} name="or raw SHA (detach)" />
              </AreaBox>
              <AreaBox x={538} y={44} w={158} h={120} title="index" subtitle="Staging Area" tone="beyond">
                <FileChip x={10} y={48} w={140} h={22} name="binary file list" tone="beyond" />
                <FileChip x={10} y={76} w={140} h={22} name="next Tree blueprint" />
              </AreaBox>
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g10-plumbing-chain": {
    id: "g10-plumbing-chain",
    title: "Building a Git Commit from Scratch with Plumbing Commands Only",
    sectionRef: "G.10.2",
    ariaLabel: "Four-step plumbing workflow from hash-object to write-tree, commit-tree, and update-ref",
    legend: ["No git add!", "No git commit!", "100% low-level plumbing commands"],
    steps: [
      {
        shortLabel: "1. hash-object (Blob)",
        command: "printf 'version 1\\n' | git hash-object -w --stdin   # → 83baae61...",
        captionMy: "Git သည် 'blob 10\\0version 1\\n' ကို SHA-1 တွက်၍ zlib ချုံ့ကာ .git/objects/83/baae61... ထဲ သိမ်းလိုက်သည်။ ဖိုင်နာမည် မပါသေးပါ!",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 185">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={36} w={216} h={112} title="Raw Bytes Input" tone="default">
              <FileChip x={14} y={44} w={188} name="blob 10\0version 1\n" />
            </AreaBox>
            <FlowArrow prefix={p} x1={240} y1={92} x2={342} y2={92} tone="warn" label="SHA-1 + zlib" />
            <AreaBox x={346} y={24} w={390} h={136} title="Blob Object Saved in .git/objects/" subtitle="First 2 chars = dir · Rest 38 chars = file" tone="warn" active>
              <FileChip x={14} y={54} w={362} h={28} name=".git/objects/83/baae61804e65cc73a720..." tone="warn" />
              <FileChip x={14} y={90} w={362} h={26} name="Content: 'version 1' (NO filename yet!)" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. write-tree (Tree)",
        command: "git update-index --add --cacheinfo 100644,83baae...,app.conf && git write-tree",
        captionMy: "git update-index + git write-tree က ဖိုင်နာမည် (app.conf), mode (100644), နှင့် blob hash (83baae...) ကို ချိတ်ဆက်ထားသော Tree object ကို ဖန်တီးသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 185">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={28} w={340} h={128} title="Tree Object (TREE1: fbc784a...)" tone="ok" active>
              <FileChip x={14} y={52} w={312} h={28} name="100644  blob  83baae61...  app.conf" tone="ok" />
              <text x={170} y={108} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">
                Directory snapshot entry (mode + type + SHA + name)
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={364} y1={92} x2={446} y2={92} tone="warn" label="points to" />
            <AreaBox x={450} y={36} w={286} h={112} title="Blob Object (83baae61...)" tone="warn">
              <FileChip x={14} y={48} w={258} h={28} name="version 1" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "3. commit-tree (Commit)",
        command: "C1=$(printf 'Initial snapshot\\n' | git commit-tree $TREE1)",
        captionMy: "git commit-tree က Tree hash + author/timestamp + parent (-p) + commit message ကို ပေါင်းစည်း၍ immutable Commit object ဖန်တီးသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={22} w={232} h={146} title="Commit Object (C1)" tone="accent" active>
              <FileChip x={12} y={44} w={208} h={24} name="tree fbc784a..." tone="ok" />
              <FileChip x={12} y={74} w={208} h={24} name="author Learner ..." />
              <FileChip x={12} y={104} w={208} h={24} name="Initial snapshot" />
            </AreaBox>
            <FlowArrow prefix={p} x1={252} y1={94} x2={296} y2={94} tone="ok" />
            <AreaBox x={300} y={36} w={206} h={118} title="Tree (fbc784a)" tone="ok">
              <FileChip x={12} y={48} w={182} h={26} name="100644 app.conf" tone="ok" />
            </AreaBox>
            <FlowArrow prefix={p} x1={506} y1={94} x2={550} y2={94} tone="warn" />
            <AreaBox x={554} y={36} w={186} h={118} title="Blob (83baae6)" tone="warn">
              <FileChip x={12} y={48} w={162} h={26} name="version 1" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "4. update-ref (Branch!)",
        command: "git update-ref refs/heads/main $C2 && git symbolic-ref HEAD refs/heads/main",
        captionMy: "နောက်ဆုံး git update-ref ဖြင့် main branch pointer တပ်ပြီး symbolic-ref ဖြင့် HEAD ချိတ်လိုက်သည်နှင့် 100% အစစ်အမှန် Git history ဖြစ်သွားပြီ!",
        takeawayMy: "နေ့စဉ် သင် run နေသော git add + git commit သည် နောက်ကွယ်တွင် ဤ ၄ ဆင့်ကို အတိအကျ လုပ်နေခြင်းဖြစ်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <RefTag x={100} y={96} label="HEAD" tone="ok" solid />
            <FlowArrow prefix={p} x1={134} y1={96} x2={176} y2={96} tone="ok" />
            <RefTag x={246} y={96} label="refs/heads/main" tone="accent" w={132} />
            <FlowArrow prefix={p} x1={314} y1={96} x2={364} y2={96} tone="accent" />
            <CommitNode x={430} y={96} label="C2" sub="TREE2" tone="accent" w={116} h={46} />
            <FlowArrow prefix={p} x1={488} y1={96} x2={548} y2={96} label="-p parent" />
            <CommitNode x={622} y={96} label="C1" sub="TREE1" tone="default" w={116} h={46} />
          </svg>
        ),
      },
    ],
  },

  "g10-packfile-delta": {
    id: "g10-packfile-delta",
    title: "Packfiles & Reverse Delta Compression (git gc)",
    sectionRef: "G.10.4",
    ariaLabel: "Comparison of loose objects before git gc and reverse-delta packfiles after git gc",
    steps: [
      {
        shortLabel: "1. Before git gc (Loose)",
        captionMy: "44 KB ဖိုင် big.txt ကို စာကြောင်းတစ်ကြောင်းတည်း တိုးပြင်လိုက်လျှင် Loose object အနေဖြင့် v1 (44 KB) နှင့် v2 (44 KB) နှစ်ခုလုံး အပြည့်သိမ်းထားသည်။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 185">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={40} y={24} w={680} h={138} title=".git/objects/ (Loose Objects — Full Copy Per Version)" tone="warn">
              <FileChip x={24} y={54} w={300} h={34} name="big.txt v1 (older)" badge="44,800 bytes" tone="warn" />
              <FileChip x={356} y={54} w={300} h={34} name="big.txt v2 (newest)" badge="44,832 bytes" tone="accent" />
              <text x={340} y={118} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--fg-2)">
                Total uncompressed = ~89.6 KB (duplicates almost entire file)
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. After git gc (Reverse Delta)",
        command: "git gc && git verify-pack -v .git/objects/pack/pack-*.idx",
        captionMy: "git gc လုပ်လိုက်လျှင် Git သည် အသစ်ဆုံး v2 ကို Full Base အဖြစ် သိမ်းပြီး အဟောင်း v1 ကိုသာ v2 မှ နောက်ပြန် 18-byte delta အဖြစ် သိမ်းပေးသည်!",
        takeawayMy: "Reverse Delta ကြောင့် HEAD (v2) ကို checkout/read လုပ်တိုင်း delta ပြန်ဖြည်စရာမလိုဘဲ အမြန်ဆုံး ဖတ်နိုင်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={20} w={218} h={148} title="pack-*.idx" subtitle="O(log N) lookup" tone="accent">
              <FileChip x={12} y={52} w={194} h={24} name="SHA(v2) → offset 1420" tone="accent" />
              <FileChip x={12} y={84} w={194} h={24} name="SHA(v1) → offset 3765" tone="ok" />
            </AreaBox>
            <FlowArrow prefix={p} x1={242} y1={94} x2={292} y2={94} tone="accent" />
            <AreaBox x={296} y={20} w={440} h={148} title="pack-*.pack (Reverse Delta Compressed!)" tone="ok" active>
              <CommitNode x={124} y={96} label="v2 (NEWEST)" sub="FULL BASE (2.3 KB)" tone="ok" w={172} h={48} />
              <FlowArrow prefix={p} x1={284} y1={96} x2={214} y2={96} tone="accent" label="base" />
              <CommitNode x={352} y={96} label="v1 (older)" sub="DELTA: 18 bytes!" tone="accent" w={132} h={48} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g10-refspec-protocol": {
    id: "g10-refspec-protocol",
    title: "Refspec Mapping & Smart Wire Protocol v2 (ls-refs)",
    sectionRef: "G.10.5",
    ariaLabel: "Git refspec syntax and Wire Protocol v2 server-side ref filtering",
    steps: [
      {
        shortLabel: "1. Refspec [+]<src>:<dst>",
        command: "fetch = +refs/heads/qa/*:refs/remotes/origin/qa/*",
        captionMy: "Optional '+' သည် non-fast-forward ကို ခွင့်ပြုပြီး ':' ရှေ့က <src> ကို ':' နောက်က <dst> ဆီ map လုပ်ပေးသည်။ Push တွင် <src> ဗလာထား (:refs/heads/qa/old) လျှင် remote branch ဖျက်ခြင်းဖြစ်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 185">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={92} y={76} label="+" sub="force ok" tone="warn" w={92} h={46} />
            <CommitNode x={296} y={76} label="refs/heads/qa/*" sub="Source (<src>)" tone="accent" w={224} h={46} />
            <text x={432} y={82} textAnchor="middle" fontFamily="var(--mono)" fontSize="22" fontWeight="700" fill="var(--fg)">
              :
            </text>
            <CommitNode x={596} y={76} label="refs/remotes/origin/qa/*" sub="Destination (<dst>)" tone="ok" w={268} h={46} />
            <FileChip x={110} y={132} w={540} h={30} name="Delete refspec: git push origin :refs/heads/qa/old  (= --delete)" tone="danger" />
          </svg>
        ),
      },
      {
        shortLabel: "2. Wire Protocol v2",
        command: "GIT_TRACE_PACKET=1 git -c protocol.version=2 ls-remote <url> refs/heads/main",
        captionMy: "Protocol v2 တွင် server သည် branch သိန်းချီ အကုန်မကြေညာတော့ဘဲ client တောင်းသော ref-prefix (refs/heads/main) ကိုသာ server-side filter လုပ်ပြီး thin packfile ပို့ပေးသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 198">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={18} w={172} h={160} title="Git Client" subtitle="fetch-pack" tone="accent" />
            <AreaBox x={564} y={18} w={172} h={160} title="Git Server" subtitle="upload-pack" tone="ok" />
            <FlowArrow prefix={p} x1={562} y1={58} x2={198} y2={58} tone="ok" label="1. git< version 2 · capabilities (ls-refs, filter)" />
            <FlowArrow prefix={p} x1={198} y1={102} x2={562} y2={102} tone="accent" label="2. git> command=ls-refs · ref-prefix refs/heads/main" />
            <FlowArrow prefix={p} x1={562} y1={146} x2={198} y2={146} tone="ok" label="3. git< ONLY matching SHA + thin packfile (0000)" />
          </svg>
        ),
      },
    ],
  },
};
