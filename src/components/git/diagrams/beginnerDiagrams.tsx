import {
  AreaBox,
  CommitNode,
  CurvedArrow,
  FileChip,
  FlowArrow,
  RefTag,
  SvgArrowDefs,
} from "../svgPrimitives";
import type { GitDiagramSpec } from "../types";

export const BEGINNER_GIT_DIAGRAMS: Record<string, GitDiagramSpec> = {
  "g1-vcs-evolution": {
    id: "g1-vcs-evolution",
    title: "Local VCS vs Centralized VCS vs Distributed VCS (Git)",
    sectionRef: "G.1.1",
    ariaLabel: "Comparison of Local, Centralized, and Distributed Version Control architectures",
    legend: ["Blue = Full History Database", "Red = Single Point of Failure", "Green = Local Offline Speed"],
    steps: [
      {
        shortLabel: "1. Local VCS",
        captionMy: "Local VCS (ဥပမာ RCS) သည် သင့်စက်တစ်လုံးတည်းပေါ်ရှိ local database ထဲတွင် patch sets များကိုသာ သိမ်းသည်။",
        takeawayMy: "အခြား developer များနှင့် ပူးပေါင်းရန် မလွယ်ကူဘဲ disk ပျက်လျှင် history တစ်ခုလုံး ဆုံးရှုံးနိုင်သည်။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 210">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={210} y={18} w={340} h={174} title="Single Developer Machine" subtitle="Local Disk Only">
              <FileChip x={22} y={56} w={132} name="app.py" badge="edit" tone="accent" />
              <FlowArrow prefix={p} x1={154} y1={70} x2={186} y2={70} tone="accent" />
              <AreaBox x={188} y={48} w={130} h={110} title="Local DB" tone="warn">
                <FileChip x={10} y={36} w={110} h={22} name="v1 patch" />
                <FileChip x={10} y={64} w={110} h={22} name="v2 patch" />
              </AreaBox>
              <text x={88} y={138} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--danger)">
                No team sync · Disk crash = data loss
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Centralized VCS",
        captionMy: "Centralized VCS (SVN, Perforce) တွင် version history အားလုံးကို central server တစ်လုံးတည်းပေါ်တွင် သိမ်းပြီး developer များက လက်ရှိဖိုင်ကိုသာ ဆွဲယူသည်။",
        takeawayMy: "Central server down သွားလျှင် သို့မဟုတ် network ပြတ်လျှင် commit လုပ်မရ၊ history မကြည့်နိုင် (Single Point of Failure)။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={255} y={14} w={250} h={84} title="Central VCS Server" subtitle="ALL History Lives Here Only" tone="danger" active>
              <FileChip x={18} y={48} w={214} h={24} name="v1 → v2 → v3 (Single Point of Failure)" tone="danger" />
            </AreaBox>
            <FlowArrow prefix={p} x1={315} y1={98} x2={165} y2={136} tone="default" label="network required" labelDy={-8} />
            <FlowArrow prefix={p} x1={445} y1={98} x2={595} y2={136} tone="default" label="network required" labelDy={-8} />
            <AreaBox x={50} y={138} w={230} h={68} title="Dev A Laptop">
              <FileChip x={16} y={34} w={198} h={24} name="Working Copy (v3 only)" />
            </AreaBox>
            <AreaBox x={480} y={138} w={230} h={68} title="Dev B Laptop">
              <FileChip x={16} y={34} w={198} h={24} name="Working Copy (v3 only)" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "3. Distributed (Git)",
        captionMy: "Git (DVCS) တွင် Developer တိုင်း၏ စက်ထဲ၌ working files သာမက full repository history (.git/) အပြည့်အစုံ ကိုယ်စီရှိနေသည်။",
        takeawayMy: "commit, branch, log, diff အားလုံး offline တွင် millisecond ပိုင်းအတွင်း run နိုင်ပြီး server ပျက်လျှင်ပင် clone တစ်ခုခုမှ ပြန် recover လုပ်နိုင်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 226">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={255} y={12} w={250} h={74} title="Remote Git Server (origin)" subtitle="Full Mirror (.git)" tone="accent">
              <FileChip x={18} y={44} w={214} h={22} name="C1 ← C2 ← C3 (all snapshots)" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={310} y1={86} x2={180} y2={122} tone="accent" label="fetch / push" labelDy={-6} />
            <FlowArrow prefix={p} x1={450} y1={86} x2={580} y2={122} tone="accent" label="fetch / push" labelDy={-6} />
            <AreaBox x={42} y={124} w={270} h={90} title="Dev A Machine (Offline OK)" tone="ok" active>
              <FileChip x={14} y={34} w={242} h={22} name="Working Tree (app.py)" />
              <FileChip x={14} y={60} w={242} h={22} name=".git/ Full History (C1 ← C2 ← C3)" tone="ok" />
            </AreaBox>
            <AreaBox x={448} y={124} w={270} h={90} title="Dev B Machine (Offline OK)" tone="ok" active>
              <FileChip x={14} y={34} w={242} h={22} name="Working Tree (app.py)" />
              <FileChip x={14} y={60} w={242} h={22} name=".git/ Full History (C1 ← C2 ← C3)" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g1-config-layers": {
    id: "g1-config-layers",
    title: "Git 3-Level Config Precedence (Lowest → Highest)",
    sectionRef: "G.1.2",
    ariaLabel: "Git system, global, and local configuration precedence hierarchy",
    legend: ["Lower layer overrides upper layer", "Use git config --list --show-origin to trace"],
    steps: [
      {
        shortLabel: "Config Precedence",
        command: "git config --show-origin --get user.email",
        captionMy: "Git သည် --system → --global → --local အစဉ်အတိုင်း ဖတ်သွားပြီး နောက်ဆုံး (အတိကျဆုံး) --local layer က အပေါ် layer များကို override လုပ်သည်။",
        takeawayMy: "Personal laptop ပေါ်တွင် work repo တစ်ခုတည်းအတွက် --local user.email သီးသန့်ပေးထားခြင်းဖြင့် personal email မပေါက်ကြားအောင် ခွဲထိန်းနိုင်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={24} w={210} h={146} title="1. --system (Lowest)" subtitle="/etc/gitconfig" tone="muted">
              <FileChip x={14} y={54} w={182} name="core.autocrlf = input" />
              <text x={105} y={118} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">
                All OS users on machine
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={234} y1={96} x2={272} y2={96} tone="default" label="override" />
            <AreaBox x={274} y={24} w={212} h={146} title="2. --global (Default)" subtitle="~/.gitconfig" tone="accent">
              <FileChip x={14} y={54} w={184} name="user.name = Ops Eng" tone="accent" />
              <FileChip x={14} y={88} w={184} name="user.email = ops@home" tone="muted" />
              <FileChip x={14} y={118} w={184} h={20} name="init.defaultBranch = main" />
            </AreaBox>
            <FlowArrow prefix={p} x1={486} y1={96} x2={524} y2={96} tone="ok" label="WINS!" />
            <AreaBox x={526} y={24} w={210} h={146} title="3. --local (Highest)" subtitle="<repo>/.git/config" tone="ok" active>
              <FileChip x={14} y={54} w={182} name="user.email" badge="ACTIVE" tone="ok" />
              <FileChip x={14} y={88} w={182} name="oncall@prod.example" tone="ok" />
              <text x={105} y={132} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--ok)">
                This repository only
              </text>
            </AreaBox>
            <text x={380} y={198} textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">
              Effective user.email → oncall@prod.example (from file:.git/config)
            </text>
          </svg>
        ),
      },
    ],
  },

  "g1-three-areas": {
    id: "g1-three-areas",
    title: "The 3 Areas of Git & the MM (Staged + Modified) Trap",
    sectionRef: "G.1.3",
    ariaLabel: "Step-by-step walkthrough of Working Directory, Staging Index, and Git Repository",
    legend: ["Working Tree = Disk files", "Staging Index = Next commit box", ".git/ = Permanent snapshots"],
    steps: [
      {
        shortLabel: "1. Create File",
        command: "printf 'v1: hello\\n' > app.txt && git status -sb",
        captionMy: "ဖိုင်အသစ် app.txt ကို Working Directory ထဲတွင် ဖန်တီးလိုက်ချိန် Git က မသိသေးသဖြင့် Untracked (??) အဖြစ်သာ ပြသည်။",
        takeawayMy: "Staging Index နှင့် .git/ Repository နှစ်ခုလုံးထဲတွင် app.txt မရှိသေးပါ။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={20} w={215} h={160} title="1. Working Directory" subtitle="Editable project files" tone="warn" active>
              <FileChip x={14} y={56} w={187} name="app.txt (v1)" badge="??" tone="warn" />
              <text x={107} y={114} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--warn)">
                Untracked new file
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={235} y1={100} x2={270} y2={100} tone="muted" dashed />
            <AreaBox x={272} y={20} w={215} h={160} title="2. Staging Area (Index)" subtitle=".git/index">
              <text x={107} y={102} textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">
                (empty)
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={487} y1={100} x2={522} y2={100} tone="muted" dashed />
            <AreaBox x={524} y={20} w={215} h={160} title="3. Git Directory" subtitle=".git/objects/">
              <text x={107} y={102} textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">
                (no commits yet)
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. git add",
        command: "git add app.txt && git status -sb",
        captionMy: "git add app.txt run လိုက်သည်နှင့် လက်ရှိ v1 content ကို Staging Index (.git/index) ထဲသို့ ကူးထည့်လိုက်ပြီး A  (Staged) ဖြစ်သွားသည်။",
        takeawayMy: "git add သည် 'နောက် commit snapshot ထဲ ဒီ v1 content ကို ထည့်မယ်' ဟု ကြိုတင်ရွေးချယ်လိုက်ခြင်းဖြစ်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={20} w={215} h={160} title="1. Working Directory" subtitle="Editable project files">
              <FileChip x={14} y={56} w={187} name="app.txt (v1)" badge="disk" />
            </AreaBox>
            <FlowArrow prefix={p} x1={235} y1={100} x2={270} y2={100} tone="accent" label="git add" />
            <AreaBox x={272} y={20} w={215} h={160} title="2. Staging Area (Index)" subtitle=".git/index" tone="accent" active>
              <FileChip x={14} y={56} w={187} name="app.txt (v1)" badge="A " tone="accent" />
              <text x={107} y={114} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--accent)">
                Ready for next commit
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={487} y1={100} x2={522} y2={100} tone="muted" dashed />
            <AreaBox x={524} y={20} w={215} h={160} title="3. Git Directory" subtitle=".git/objects/">
              <text x={107} y={102} textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">
                (no commits yet)
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "3. git commit",
        command: 'git commit -m "feat: add app.txt"',
        captionMy: "git commit လုပ်လိုက်သောအခါ Staging Index ထဲရှိ v1 snapshot ကို .git/objects/ ထဲသို့ အမြဲတမ်း Commit C1 အဖြစ် သိမ်းလိုက်သည်။",
        takeawayMy: "ယခု Working Tree, Index နှင့် HEAD သုံးခုလုံး v1 တူညီသွားသဖြင့် git status တွင် clean ဖြစ်နေပြီ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={20} w={215} h={160} title="1. Working Directory" subtitle="Clean">
              <FileChip x={14} y={56} w={187} name="app.txt (v1)" badge="clean" tone="ok" />
            </AreaBox>
            <FlowArrow prefix={p} x1={235} y1={100} x2={270} y2={100} tone="muted" dashed />
            <AreaBox x={272} y={20} w={215} h={160} title="2. Staging Area (Index)" subtitle="Matches HEAD">
              <FileChip x={14} y={56} w={187} name="app.txt (v1)" badge="clean" tone="ok" />
            </AreaBox>
            <FlowArrow prefix={p} x1={487} y1={100} x2={522} y2={100} tone="ok" label="commit" />
            <AreaBox x={524} y={20} w={215} h={160} title="3. Git Directory" subtitle=".git/objects/" tone="ok" active>
              <CommitNode x={107} y={76} label="C1" sub="app.txt v1" tone="ok" w={120} h={38} />
              <RefTag x={107} y={132} label="HEAD → main" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "4. Edit + Stage",
        command: "printf 'v2: staged\\n' >> app.txt && git add app.txt",
        captionMy: "app.txt ကို v2 သို့ ပြင်ပြီး git add ပြန်လုပ်လိုက်လျှင် Index ထဲသို့ v2 ဝင်သွားပြီး HEAD (C1) တွင်မူ v1 သာ ရှိနေသေးသည်။",
        takeawayMy: "git status -sb တွင် 'M  app.txt' (ဘယ် column X=M, ညာ column Y=clean) ဟု ပြမည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={20} w={215} h={160} title="1. Working Directory" subtitle="Disk = v2">
              <FileChip x={14} y={56} w={187} name="app.txt (v2)" badge="disk" />
            </AreaBox>
            <FlowArrow prefix={p} x1={235} y1={100} x2={270} y2={100} tone="accent" label="git add" />
            <AreaBox x={272} y={20} w={215} h={160} title="2. Staging Area (Index)" subtitle="Index = v2" tone="accent" active>
              <FileChip x={14} y={56} w={187} name="app.txt (v2)" badge="M " tone="accent" />
              <text x={107} y={114} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--accent)">
                Differs from HEAD (v1)
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={487} y1={100} x2={522} y2={100} tone="muted" dashed />
            <AreaBox x={524} y={20} w={215} h={160} title="3. Git Directory" subtitle="HEAD = v1">
              <CommitNode x={107} y={76} label="C1" sub="app.txt v1" tone="default" w={120} h={38} />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "5. MM Trap!",
        command: "printf 'v3: forgot add!\\n' >> app.txt && git status -sb",
        captionMy: "Commit မလုပ်သေးဘဲ app.txt ကို v3 ထပ်ပြင်လိုက်လျှင် ဧရိယာ ၃ ခုလုံးတွင် version မတူတော့ဘဲ MM (Staged v2 + Unstaged v3) ဖြစ်သွားသည်!",
        takeawayMy: "ယခုချက်ချင်း git commit လုပ်မိပါက v2 သာ commit ဝင်သွားပြီး v3 ကျန်နေခဲ့မည် — v3 ပါလိုလျှင် git add app.txt ထပ် run ပါ။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={16} w={215} h={150} title="1. Working Directory" subtitle="Disk = v3 (unstaged)" tone="danger" active>
              <FileChip x={14} y={54} w={187} name="app.txt (v3)" badge=" M" tone="danger" />
              <text x={107} y={108} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--danger)">
                Not in Index yet!
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={235} y1={90} x2={270} y2={90} tone="danger" dashed label="?" />
            <AreaBox x={272} y={16} w={215} h={150} title="2. Staging Area (Index)" subtitle="Index = v2 (staged)" tone="warn" active>
              <FileChip x={14} y={54} w={187} name="app.txt (v2)" badge="M " tone="warn" />
              <text x={107} y={108} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--warn)">
                git commit saves THIS!
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={487} y1={90} x2={522} y2={90} tone="muted" dashed />
            <AreaBox x={524} y={16} w={215} h={150} title="3. Git Directory" subtitle="HEAD = v1">
              <CommitNode x={107} y={76} label="C1" sub="app.txt v1" tone="default" w={120} h={38} />
            </AreaBox>
            <text x={380} y={194} textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fontWeight="700" fill="var(--danger)">
              git status -sb → MM app.txt (X=M staged v2, Y=M unstaged v3)
            </text>
          </svg>
        ),
      },
    ],
  },

  "g1-snapshot-objects": {
    id: "g1-snapshot-objects",
    title: "Inside .git/objects/ — Snapshots & Commit → Tree → Blob",
    sectionRef: "G.1.4",
    ariaLabel: "Git snapshot model and Commit to Tree to Blob object linkage",
    legend: ["Commit = metadata + root Tree", "Tree = filenames + permissions", "Blob = raw file bytes only"],
    steps: [
      {
        shortLabel: "1. Deltas vs Snapshots",
        captionMy: "SVN ကဲ့သို့ VCS များက ဖိုင်တစ်ခုချင်း၏ line-by-line delta များသိမ်းသော်လည်း Git သည် Commit တိုင်းအတွက် project snapshot ကို သိမ်းပြီး မပြောင်းသောဖိုင်ကို pointer link ပြန်ညွှန်သည်။",
        takeawayMy: "မပြောင်းသောဖိုင်များကို ထပ်မကူးသဖြင့် space မဖြုန်းသလို commit တိုင်းကို mini-filesystem ကဲ့သို့ ချက်ချင်း ဖွင့်ကြည့်နိုင်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={18} y={16} w={724} h={186} title="Git Snapshot Stream (Unchanged files share pointer links)" tone="accent">
              {[
                { x: 96, c: "Commit 1", a: "A1", b: "B1", aTone: "ok" as const, bTone: "ok" as const },
                { x: 380, c: "Commit 2", a: "A2 (edited)", b: "→ B1 (link)", aTone: "accent" as const, bTone: "muted" as const },
                { x: 644, c: "Commit 3", a: "→ A2 (link)", b: "B2 (edited)", aTone: "muted" as const, bTone: "accent" as const },
              ].map((col, idx) => (
                <g key={col.c}>
                  <CommitNode x={col.x} y={66} label={col.c} tone={idx === 2 ? "accent" : "default"} w={106} h={30} />
                  <FileChip x={col.x - 66} y={96} w={132} h={28} name={`README: ${col.a}`} tone={col.aTone} />
                  <FileChip x={col.x - 66} y={134} w={132} h={28} name={`app.txt: ${col.b}`} tone={col.bTone} />
                </g>
              ))}
              <FlowArrow prefix={p} x1={154} y1={66} x2={322} y2={66} tone="default" />
              <FlowArrow prefix={p} x1={438} y1={66} x2={586} y2={66} tone="default" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Commit → Tree → Blob",
        command: "git cat-file -p HEAD",
        captionMy: "သင်လုပ်လိုက်သော commit တစ်ခုသည် Commit object → Root Tree object → Blob object ၃ ဆင့် ချိတ်ဆက်ထားသည်။",
        takeawayMy: "သတိပြုပါ — filename (app.txt) သည် Blob ထဲတွင် မရှိဘဲ Tree object ထဲတွင်သာ ရှိသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <RefTag x={66} y={68} label="HEAD" tone="accent" solid />
            <FlowArrow prefix={p} x1={100} y1={68} x2={132} y2={68} tone="accent" />
            <AreaBox x={136} y={24} w={184} h={168} title="Commit Object" subtitle="9a4f21c..." tone="accent" active>
              <FileChip x={12} y={50} w={160} h={24} name="tree 81be337" tone="ok" />
              <FileChip x={12} y={82} w={160} h={24} name="author Ops Eng" />
              <FileChip x={12} y={114} w={160} h={24} name="msg: add app.txt" />
            </AreaBox>
            <FlowArrow prefix={p} x1={320} y1={86} x2={364} y2={86} tone="ok" label="tree" />
            <AreaBox x={368} y={24} w={186} h={168} title="Tree Object" subtitle="81be337..." tone="ok" active>
              <FileChip x={12} y={54} w={162} h={26} name="100644 app.txt" tone="warn" />
              <text x={93} y={100} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--ok)">
                blob → 4056cd0...
              </text>
              <text x={93} y={136} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--fg-2)">
                Stores names &amp; modes
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={554} y1={91} x2={592} y2={91} tone="warn" label="blob" />
            <AreaBox x={596} y={24} w={148} h={168} title="Blob Object" subtitle="4056cd0..." tone="warn" active>
              <FileChip x={12} y={54} w={124} h={28} name="HELLO_BLOB" tone="warn" />
              <text x={74} y={114} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--fg-2)">
                Raw content only!
              </text>
              <text x={74} y={132} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--fg-2)">
                (No filename here)
              </text>
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g2-file-lifecycle": {
    id: "g2-file-lifecycle",
    title: "The 4 File Lifecycle States in Git",
    sectionRef: "G.2.2",
    ariaLabel: "Transitions between Untracked, Unmodified, Modified, and Staged file states",
    legend: ["git add snapshots current file into Index", "git commit seals Index into HEAD"],
    steps: [
      {
        shortLabel: "1. Untracked → Staged",
        command: "git add README.md",
        captionMy: "ဖိုင်အသစ်သည် Untracked (??) ဖြစ်ပြီး git add လုပ်မှ Staged (A ) အဆင့်သို့ ရောက်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={92} y={76} label="Untracked" sub="?? new file" tone="warn" w={126} h={46} />
            <CommitNode x={282} y={76} label="Unmodified" sub="matches HEAD" tone="muted" w={126} h={46} />
            <CommitNode x={472} y={76} label="Modified" sub=" M unstaged" tone="muted" w={126} h={46} />
            <CommitNode x={662} y={76} label="Staged" sub="A  in Index" tone="accent" w={126} h={46} />
            <CurvedArrow prefix={p} d="M 92 52 Q 377 -6 662 52" tone="accent" />
            <text x={377} y={18} textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fontWeight="700" fill="var(--accent)">
              git add (Add new file to Staging Index)
            </text>
          </svg>
        ),
      },
      {
        shortLabel: "2. Staged → Unmodified",
        command: 'git commit -m "feat: initial commit"',
        captionMy: "git commit လုပ်လိုက်သည်နှင့် Staged ဖိုင်အားလုံး snapshot ဝင်သွားပြီး Unmodified (clean) အခြေအနေသို့ ပြန်ရောက်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={92} y={76} label="Untracked" sub="??" tone="muted" w={126} h={46} />
            <CommitNode x={282} y={76} label="Unmodified" sub="clean (HEAD)" tone="ok" w={126} h={46} />
            <CommitNode x={472} y={76} label="Modified" sub=" M" tone="muted" w={126} h={46} />
            <CommitNode x={662} y={76} label="Staged" sub="A / M" tone="ok" w={126} h={46} />
            <CurvedArrow prefix={p} d="M 662 100 Q 472 166 282 100" tone="ok" />
            <text x={472} y={154} textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fontWeight="700" fill="var(--ok)">
              git commit (All staged changes become Unmodified)
            </text>
          </svg>
        ),
      },
      {
        shortLabel: "3. Edit → Stage Loop",
        command: "edit config.yaml → git add config.yaml",
        captionMy: "Tracked ဖိုင်ကို ပြင်လိုက်လျှင် Unmodified → Modified ( M) ဖြစ်သွားပြီး git add လုပ်မှ Staged (M ) ထဲ ပြန်ဝင်သည်။",
        takeawayMy: "Tracked ဖိုင်ကို tracking မှ ဖြုတ်လိုလျှင် git rm --cached <file> ဖြင့် Untracked သို့ ပြန်ချနိုင်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={92} y={76} label="Untracked" sub="??" tone="muted" w={126} h={46} />
            <CommitNode x={282} y={76} label="Unmodified" sub="clean" tone="default" w={126} h={46} />
            <CommitNode x={472} y={76} label="Modified" sub=" M edited" tone="warn" w={126} h={46} />
            <CommitNode x={662} y={76} label="Staged" sub="M  ready" tone="accent" w={126} h={46} />
            <FlowArrow prefix={p} x1={346} y1={76} x2={406} y2={76} tone="warn" label="edit" />
            <FlowArrow prefix={p} x1={536} y1={76} x2={596} y2={76} tone="accent" label="git add" />
            <FlowArrow prefix={p} x1={218} y1={76} x2={158} y2={76} tone="danger" dashed label="rm --cached" labelDy={18} />
          </svg>
        ),
      },
    ],
  },

  "g2-diff-zones": {
    id: "g2-diff-zones",
    title: "Which Two Areas Does Each git diff Command Compare?",
    sectionRef: "G.2.2",
    ariaLabel: "Comparison targets of git diff, git diff --staged, and git diff HEAD",
    steps: [
      {
        shortLabel: "Diff Map",
        command: "git diff  |  git diff --staged  |  git diff HEAD",
        captionMy: "git diff ရိုးရိုးသည် မ-stage ရသေးသော Working Tree vs Index ကိုသာ ပြသည်။ Commit ထဲ တကယ်ဝင်မည့် diff ကို စစ်ရန် git diff --staged ကို အမြဲသုံးပါ။",
        takeawayMy: "git add အကုန်လုပ်ပြီးသွားလျှင် git diff သည် ဘာမှမထွက်တော့ပါ — git diff --staged ဖြင့်သာ မြင်ရမည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={28} y={66} w={190} h={92} title="Working Directory" subtitle="Disk edits" tone="warn" />
            <AreaBox x={285} y={66} w={190} h={92} title="Staging Index" subtitle="git add snapshot" tone="accent" />
            <AreaBox x={542} y={66} w={190} h={92} title="HEAD Commit" subtitle="Last committed" tone="ok" />

            <line x1={123} y1={66} x2={123} y2={42} stroke="var(--warn)" strokeWidth="2" />
            <line x1={355} y1={66} x2={355} y2={42} stroke="var(--warn)" strokeWidth="2" />
            <line x1={123} y1={42} x2={355} y2={42} stroke="var(--warn)" strokeWidth="2" />
            <RefTag x={239} y={24} label="git diff (unstaged)" tone="warn" w={162} />

            <line x1={405} y1={66} x2={405} y2={42} stroke="var(--accent)" strokeWidth="2" />
            <line x1={637} y1={66} x2={637} y2={42} stroke="var(--accent)" strokeWidth="2" />
            <line x1={405} y1={42} x2={637} y2={42} stroke="var(--accent)" strokeWidth="2" />
            <RefTag x={521} y={24} label="git diff --staged" tone="accent" w={156} />

            <line x1={123} y1={158} x2={123} y2={182} stroke="var(--fg-2)" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1={637} y1={158} x2={637} y2={182} stroke="var(--fg-2)" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1={123} y1={182} x2={637} y2={182} stroke="var(--fg-2)" strokeWidth="1.5" strokeDasharray="4 3" />
            <RefTag x={380} y={196} label="git diff HEAD (all uncommitted changes)" tone="default" w={290} />
          </svg>
        ),
      },
    ],
  },

  "g2-undo-matrix": {
    id: "g2-undo-matrix",
    title: "Undo Visual Map — restore vs amend vs reset vs revert",
    sectionRef: "G.2.3",
    ariaLabel: "Step-by-step comparison of Git undo commands across Working Tree, Index, HEAD, and Shared Remote",
    legend: ["Red highlight = Modified/Rewritten", "Green = Safe on shared branches"],
    steps: [
      {
        shortLabel: "1. restore (worktree)",
        command: "git restore config.yaml",
        captionMy: "git restore <file> သည် Staging Index (သို့ HEAD) မှ content ကို Working Directory ပေါ် ပြန်ကူးချပြီး uncommitted edit များကို ဖျက်ပစ်သည်။",
        takeawayMy: "သတိ: Commit မလုပ်ရသေးသော edit များ ပြန်မရနိုင်အောင် ပျက်သွားမည်။ History လုံးဝမထိပါ။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={24} w={210} h={136} title="Working Tree" subtitle="OVERWRITTEN" tone="danger" active>
              <FileChip x={14} y={64} w={182} name="config.yaml" badge="reverted" tone="danger" />
            </AreaBox>
            <FlowArrow prefix={p} x1={274} y1={92} x2={236} y2={92} tone="danger" label="restore" />
            <AreaBox x={276} y={24} w={210} h={136} title="Staging Index" subtitle="Unchanged (source)" tone="accent">
              <FileChip x={14} y={64} w={182} name="config.yaml" badge="clean" tone="accent" />
            </AreaBox>
            <AreaBox x={526} y={24} w={210} h={136} title="HEAD (History)" subtitle="Untouched">
              <CommitNode x={105} y={84} label="C2" tone="default" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. restore --staged",
        command: "git restore --staged config.yaml",
        captionMy: "git restore --staged <file> သည် Working Tree ထဲက သင့် code ကို မထိဘဲ Staging Index တစ်ခုတည်းကိုသာ HEAD အတိုင်း ပြန်ချပေးသည်။",
        takeawayMy: "100% safe — မှား git add လုပ်မိလျှင် code မပျက်ဘဲ unstage ပြန်လုပ်နိုင်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={24} w={210} h={136} title="Working Tree" subtitle="100% SAFE (kept)" tone="ok">
              <FileChip x={14} y={64} w={182} name="config.yaml (edit)" badge=" M" tone="ok" />
            </AreaBox>
            <AreaBox x={276} y={24} w={210} h={136} title="Staging Index" subtitle="Reset to HEAD" tone="accent" active>
              <FileChip x={14} y={64} w={182} name="config.yaml (HEAD)" badge="unstaged" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={524} y1={92} x2={488} y2={92} tone="accent" label="--staged" />
            <AreaBox x={526} y={24} w={210} h={136} title="HEAD (History)" subtitle="Source (Untouched)">
              <CommitNode x={105} y={84} label="C2" tone="default" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "3. commit --amend",
        command: 'git commit --amend -m "fix: clearer msg"',
        captionMy: "git commit --amend သည် C2 ကို edit လုပ်ခြင်းမဟုတ်ဘဲ parent တူညီသော commit အသစ် C2' (SHA အသစ်) ဖန်တီး၍ branch pointer ကို ရွှေ့ပေးသည်။",
        takeawayMy: "SHA ပြောင်းသွားသဖြင့် unpushed local commit တွင်သာ သုံးပါ — push ပြီးသား shared branch တွင် မသုံးရ။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={130} y={96} label="C1" />
            <CommitNode x={340} y={56} label="C2 (old)" tone="muted" dashed w={96} />
            <CommitNode x={340} y={136} label="C2' (new)" tone="warn" w={96} />
            <FlowArrow prefix={p} x1={290} y1={56} x2={166} y2={88} tone="muted" dashed />
            <FlowArrow prefix={p} x1={290} y1={136} x2={166} y2={104} tone="warn" />
            <RefTag x={520} y={136} label="HEAD → main" tone="warn" />
            <FlowArrow prefix={p} x1={462} y1={136} x2={392} y2={136} tone="warn" />
            <text x={555} y={60} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--fg-2)">
              Old C2 orphaned (new SHA!)
            </text>
          </svg>
        ),
      },
      {
        shortLabel: "4. reset (Local Only)",
        command: "git reset --soft | --mixed | --hard HEAD~1",
        captionMy: "git reset သည် branch pointer ကို နောက်ပြန်ရွှေ့သည်။ --soft (HEAD သာ), --mixed (+Index), --hard (+Working Tree ပါ ဖျက်ချ) ဟု ၃ ဆင့်ရှိသည်။",
        takeawayMy: "Local unpushed history ရှင်းရန်သာ သုံးပါ — shared branch တွင် history rewrite မလုပ်ရ။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={160} y={66} label="C1" tone="accent" />
            <CommitNode x={320} y={66} label="C2" tone="muted" dashed />
            <FlowArrow prefix={p} x1={284} y1={66} x2={196} y2={66} tone="muted" dashed />
            <RefTag x={160} y={24} label="HEAD → main (rewound!)" tone="danger" w={175} />
            <AreaBox x={40} y={108} w={215} h={80} title="--soft" subtitle="Moves HEAD only" tone="ok">
              <text x={107} y={64} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--ok)">
                Changes stay Staged
              </text>
            </AreaBox>
            <AreaBox x={272} y={108} w={215} h={80} title="--mixed (default)" subtitle="Moves HEAD + Index" tone="warn">
              <text x={107} y={64} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--warn)">
                Changes stay in Worktree
              </text>
            </AreaBox>
            <AreaBox x={504} y={108} w={215} h={80} title="--hard (DANGER)" subtitle="HEAD + Index + Worktree" tone="danger" active>
              <text x={107} y={64} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--danger)">
                Wipes uncommitted edits!
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "5. revert (Shared Safe!)",
        command: "git revert C2",
        captionMy: "git revert သည် C2 ကို မဖျက်ဘဲ C2 ၏ ပြောင်းပြန် (inverse patch) ပါသော Commit အသစ် C3 ကို ထိပ်ပေါ်ထပ်တင်ပေးသည်။",
        takeawayMy: "History မပျက်၊ SHA မပြောင်းသဖြင့် remote သို့ push ပြီးသား main/release branch တွင် 100% ဘေးကင်းသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={120} y={96} label="C1" />
            <CommitNode x={290} y={96} label="C2 (bug)" tone="danger" w={92} />
            <CommitNode x={480} y={96} label="C3 (revert C2)" tone="ok" w={128} />
            <FlowArrow prefix={p} x1={242} y1={96} x2={156} y2={96} />
            <FlowArrow prefix={p} x1={414} y1={96} x2={338} y2={96} tone="ok" />
            <RefTag x={480} y={42} label="HEAD → main" tone="ok" solid />
            <FlowArrow prefix={p} x1={480} y1={56} x2={480} y2={76} tone="ok" />
            <text x={652} y={92} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--ok)">
              Safe to git push!
            </text>
            <text x={652} y={110} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--fg-2)">
              C2 stays in audit log
            </text>
          </svg>
        ),
      },
    ],
  },

  "g2-revision-graph": {
    id: "g2-revision-graph",
    title: "Ancestry Syntax (HEAD~ vs HEAD^) & Detached HEAD",
    sectionRef: "G.2.9",
    ariaLabel: "Git commit parent traversal with tilde and caret and detached HEAD state",
    steps: [
      {
        shortLabel: "1. ~ vs ^ Parents",
        command: "git log --oneline HEAD~2..HEAD",
        captionMy: "Tilde (~n) သည် ပထမ parent လမ်းကြောင်းအတိုင်း n ဆင့် နောက်ဆုတ်သွားပြီး Caret (^2) သည် Merge Commit ၏ ဒုတိယ (merged-in) parent ဘက်သို့ ခွဲဝင်သည်။",
        takeawayMy: "Merge commit ကို revert လုပ်ရာတွင် git revert -m 1 (main ဘက် HEAD^1 ကို ထိန်း) ဆိုသည်မှာ ဤ parent နံပါတ် 1 နှင့် 2 ကို ညွှန်းခြင်းဖြစ်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 210">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={110} y={108} label="C1" sub="HEAD~2" w={82} />
            <CommitNode x={290} y={64} label="C2 (main)" sub="HEAD~1 / ^1" tone="accent" w={106} h={40} />
            <CommitNode x={290} y={154} label="C3 (feat)" sub="HEAD^2" tone="beyond" w={106} h={40} />
            <CommitNode x={500} y={108} label="M (merge)" sub="HEAD" tone="ok" w={106} h={40} />
            <RefTag x={662} y={108} label="HEAD → main" tone="ok" solid />
            <FlowArrow prefix={p} x1={236} y1={72} x2={152} y2={100} />
            <FlowArrow prefix={p} x1={236} y1={146} x2={152} y2={116} />
            <FlowArrow prefix={p} x1={446} y1={98} x2={346} y2={70} tone="accent" label="1st parent (^1)" labelDy={-8} />
            <FlowArrow prefix={p} x1={446} y1={118} x2={346} y2={148} tone="beyond" label="2nd parent (^2)" labelDy={16} />
            <FlowArrow prefix={p} x1={604} y1={108} x2={556} y2={108} tone="ok" />
          </svg>
        ),
      },
      {
        shortLabel: "2. Detached HEAD",
        command: "git switch --detach HEAD~1  →  git switch -c rescue",
        captionMy: "Branch အမည်မဟုတ်ဘဲ commit SHA (သို့ tag) ကို တိုက်ရိုက် switch လုပ်လိုက်လျှင် HEAD သည် branch ကို မညွှန်တော့ဘဲ commit ကို တိုက်ရိုက်ညွှန်သော Detached HEAD ဖြစ်သွားသည်။",
        takeawayMy: "Detached HEAD တွင် commit အသစ် (C_exp) လုပ်ပြီး branch မဖွဲ့ဘဲ main ပြန်ကူးလျှင် C_exp သည် orphan ဖြစ်ကျန်မည် — git switch -c rescue ဖြင့် ချက်ချင်း branch တပ်သိမ်းပါ။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 210">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={130} y={96} label="C1" />
            <CommitNode x={300} y={96} label="C2" tone="warn" />
            <CommitNode x={480} y={96} label="C3" />
            <CommitNode x={480} y={168} label="C_exp" sub="unattached!" tone="danger" dashed w={92} />
            <FlowArrow prefix={p} x1={264} y1={96} x2={166} y2={96} />
            <FlowArrow prefix={p} x1={444} y1={96} x2={336} y2={96} />
            <FlowArrow prefix={p} x1={432} y1={164} x2={334} y2={112} tone="danger" dashed />
            <RefTag x={480} y={36} label="main" tone="accent" />
            <FlowArrow prefix={p} x1={480} y1={50} x2={480} y2={76} tone="accent" />
            <RefTag x={636} y={168} label="HEAD (detached!)" tone="danger" solid w={144} />
            <FlowArrow prefix={p} x1={562} y1={168} x2={528} y2={168} tone="danger" />
          </svg>
        ),
      },
    ],
  },

  "g3-branch-pointers": {
    id: "g3-branch-pointers",
    title: "What a Git Branch Really Is — 41-Byte Pointer + HEAD",
    sectionRef: "G.3.1",
    ariaLabel: "Step-by-step demonstration of Git branch pointers and HEAD movement",
    legend: ["Branch = 41-byte file in .git/refs/heads/", "HEAD = .git/HEAD active bookmark"],
    steps: [
      {
        shortLabel: "1. Only main",
        command: "cat .git/HEAD  # → ref: refs/heads/main",
        captionMy: "အစတွင် main branch pointer သည် နောက်ဆုံး commit C1 ကို ညွှန်နေပြီး HEAD က main ကို ညွှန်ထားသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={160} y={128} label="C0" sub="base" />
            <CommitNode x={320} y={128} label="C1" sub="config" tone="accent" />
            <FlowArrow prefix={p} x1={284} y1={128} x2={196} y2={128} />
            <RefTag x={320} y={74} label="main" tone="accent" />
            <FlowArrow prefix={p} x1={320} y1={86} x2={320} y2={108} tone="accent" />
            <RefTag x={320} y={28} label="HEAD" tone="ok" solid />
            <FlowArrow prefix={p} x1={320} y1={40} x2={320} y2={60} tone="ok" />
          </svg>
        ),
      },
      {
        shortLabel: "2. switch -c feat/tls",
        command: "git switch -c feat/tls",
        captionMy: "git switch -c feat/tls run လိုက်လျှင် folder တွေ ကော်ပီမကူးဘဲ C1 ကို ညွှန်သော 41-byte pointer အသစ် feat/tls ဖန်တီးပြီး HEAD ကို feat/tls ဆီ ရွှေ့လိုက်သည်။",
        takeawayMy: "ယခု main နှင့် feat/tls နှစ်ခုလုံး C1 ကို ညွှန်နေပြီး HEAD သည် feat/tls ပေါ်တွင် ရပ်နေပြီ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 210">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={160} y={110} label="C0" sub="base" />
            <CommitNode x={320} y={110} label="C1" sub="config" tone="accent" />
            <FlowArrow prefix={p} x1={284} y1={110} x2={196} y2={110} />
            <RefTag x={320} y={46} label="main" tone="accent" />
            <FlowArrow prefix={p} x1={320} y1={58} x2={320} y2={90} tone="accent" />
            <RefTag x={320} y={170} label="feat/tls" tone="ok" />
            <FlowArrow prefix={p} x1={320} y1={158} x2={320} y2={130} tone="ok" />
            <RefTag x={450} y={170} label="HEAD" tone="ok" solid />
            <FlowArrow prefix={p} x1={418} y1={170} x2={364} y2={170} tone="ok" />
          </svg>
        ),
      },
      {
        shortLabel: "3. Commit on feat/tls",
        command: 'git commit -m "feat: enable TLS"',
        captionMy: "feat/tls ပေါ်တွင် commit အသစ် C2 လုပ်လိုက်သောအခါ HEAD ညွှန်နေသော feat/tls pointer သာ ရှေ့တိုးသွားပြီး main သည် C1 တွင် မထိမခိုက် ကျန်နေခဲ့သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 210">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={160} y={110} label="C0" sub="base" />
            <CommitNode x={320} y={110} label="C1" sub="config" />
            <CommitNode x={480} y={110} label="C2" sub="TLS" tone="ok" />
            <FlowArrow prefix={p} x1={284} y1={110} x2={196} y2={110} />
            <FlowArrow prefix={p} x1={444} y1={110} x2={356} y2={110} tone="ok" />
            <RefTag x={320} y={46} label="main (untouched)" tone="accent" w={132} />
            <FlowArrow prefix={p} x1={320} y1={58} x2={320} y2={90} tone="accent" />
            <RefTag x={480} y={170} label="feat/tls" tone="ok" />
            <FlowArrow prefix={p} x1={480} y1={158} x2={480} y2={130} tone="ok" />
            <RefTag x={612} y={170} label="HEAD" tone="ok" solid />
            <FlowArrow prefix={p} x1={580} y1={170} x2={524} y2={170} tone="ok" />
          </svg>
        ),
      },
      {
        shortLabel: "4. switch main",
        command: "git switch main",
        captionMy: "git switch main လုပ်လိုက်လျှင် (၁) HEAD သည် main ဆီ ပြန်ညွှန်ပြီး (၂) Working Directory ဖိုင်များကို C1 snapshot အတိုင်း ပြန်ခင်းပေးသည်။",
        takeawayMy: "C2 သည် ပျောက်မသွားပါ — feat/tls branch ပေါ်တွင် ဘေးကင်းစွာ သိမ်းထားဆဲဖြစ်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 210">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={160} y={110} label="C0" sub="base" />
            <CommitNode x={320} y={110} label="C1" sub="active disk!" tone="accent" w={84} />
            <CommitNode x={480} y={110} label="C2" sub="TLS" />
            <FlowArrow prefix={p} x1={276} y1={110} x2={196} y2={110} />
            <FlowArrow prefix={p} x1={444} y1={110} x2={364} y2={110} />
            <RefTag x={320} y={48} label="main" tone="accent" />
            <FlowArrow prefix={p} x1={320} y1={60} x2={320} y2={90} tone="accent" />
            <RefTag x={440} y={48} label="HEAD" tone="accent" solid />
            <FlowArrow prefix={p} x1={408} y1={48} x2={354} y2={48} tone="accent" />
            <RefTag x={480} y={170} label="feat/tls" tone="muted" />
            <FlowArrow prefix={p} x1={480} y1={158} x2={480} y2={130} tone="muted" />
          </svg>
        ),
      },
    ],
  },

  "g3-branch-merge-story": {
    id: "g3-branch-merge-story",
    title: "Hotfix + Feature Walkthrough — Fast-Forward vs 3-Way Merge",
    sectionRef: "G.3.2",
    ariaLabel: "Six-step Pro Git branching and merging walkthrough showing fast-forward and 3-way merge",
    legend: ["Fast-Forward = pointer slides ahead", "3-Way Merge = combines Base + Ours + Theirs into 2-parent commit"],
    steps: [
      {
        shortLabel: "1. Start",
        command: "git log --oneline --graph",
        captionMy: "Production site သည် main branch ပေါ်ရှိ commit C2 တွင် အလုပ်လုပ်နေသည်။",
        render: (p) => (
          <svg viewBox="0 0 760 215">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={90} y={110} label="C0" />
            <CommitNode x={200} y={110} label="C1" />
            <CommitNode x={310} y={110} label="C2" tone="accent" />
            <FlowArrow prefix={p} x1={164} y1={110} x2={126} y2={110} />
            <FlowArrow prefix={p} x1={274} y1={110} x2={236} y2={110} />
            <RefTag x={310} y={56} label="main" tone="accent" />
            <FlowArrow prefix={p} x1={310} y1={68} x2={310} y2={90} tone="accent" />
            <RefTag x={310} y={18} label="HEAD" tone="accent" solid />
            <FlowArrow prefix={p} x1={310} y1={30} x2={310} y2={44} tone="accent" />
          </svg>
        ),
      },
      {
        shortLabel: "2. Feature C3",
        command: 'git switch -c feat/tls && git commit -m "feat: start TLS"',
        captionMy: "Feature အသစ်အတွက် feat/tls branch ခွဲထုတ်ပြီး C3 commit တင်လိုက်သည်။ main သည် C2 တွင် ငြိမ်နေဆဲဖြစ်သည်။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 215">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={90} y={96} label="C0" />
            <CommitNode x={200} y={96} label="C1" />
            <CommitNode x={310} y={96} label="C2" />
            <CommitNode x={430} y={160} label="C3" sub="TLS wip" tone="beyond" />
            <FlowArrow prefix={p} x1={164} y1={96} x2={126} y2={96} />
            <FlowArrow prefix={p} x1={274} y1={96} x2={236} y2={96} />
            <FlowArrow prefix={p} x1={394} y1={152} x2={342} y2={112} tone="beyond" />
            <RefTag x={310} y={42} label="main" tone="accent" />
            <FlowArrow prefix={p} x1={310} y1={54} x2={310} y2={76} tone="accent" />
            <RefTag x={556} y={160} label="feat/tls" tone="beyond" />
            <FlowArrow prefix={p} x1={514} y1={160} x2={468} y2={160} tone="beyond" />
            <RefTag x={662} y={160} label="HEAD" tone="beyond" solid />
            <FlowArrow prefix={p} x1={628} y1={160} x2={600} y2={160} tone="beyond" />
          </svg>
        ),
      },
      {
        shortLabel: "3. Urgent Hotfix",
        command: 'git switch main && git switch -c hotfix/email && git commit -m "fix: email"',
        captionMy: "Production bug အရေးပေါ်ဝင်လာ၍ main သို့ ပြန်ကူးပြီး hotfix/email branch ခွဲကာ C4 commit ဖြင့် ပြင်လိုက်သည်။ ယခု history နှစ်ခွ ကွဲသွားပြီ!",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 215">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={90} y={96} label="C0" />
            <CommitNode x={200} y={96} label="C1" />
            <CommitNode x={310} y={96} label="C2" />
            <CommitNode x={430} y={54} label="C4" sub="hotfix" tone="warn" />
            <CommitNode x={430} y={160} label="C3" sub="TLS wip" tone="beyond" />
            <FlowArrow prefix={p} x1={164} y1={96} x2={126} y2={96} />
            <FlowArrow prefix={p} x1={274} y1={96} x2={236} y2={96} />
            <FlowArrow prefix={p} x1={394} y1={62} x2={344} y2={88} tone="warn" />
            <FlowArrow prefix={p} x1={394} y1={152} x2={344} y2={110} tone="beyond" />
            <RefTag x={310} y={156} label="main" tone="accent" />
            <FlowArrow prefix={p} x1={310} y1={144} x2={310} y2={116} tone="accent" />
            <RefTag x={566} y={54} label="hotfix/email" tone="warn" w={106} />
            <FlowArrow prefix={p} x1={511} y1={54} x2={468} y2={54} tone="warn" />
            <RefTag x={682} y={54} label="HEAD" tone="warn" solid />
            <FlowArrow prefix={p} x1={650} y1={54} x2={622} y2={54} tone="warn" />
            <RefTag x={548} y={160} label="feat/tls" tone="beyond" />
            <FlowArrow prefix={p} x1={506} y1={160} x2={468} y2={160} tone="beyond" />
          </svg>
        ),
      },
      {
        shortLabel: "4. Fast-Forward!",
        command: "git switch main && git merge --ff-only hotfix/email && git branch -d hotfix/email",
        captionMy: "C4 သည် main (C2) ၏ တိုက်ရိုက်ရှေ့တွင် ရှိနေသဖြင့် merge commit အသစ် မဖန်တီးဘဲ main pointer ကို C4 ဆီ ရှေ့တိုး (Fast-Forward) လိုက်ရုံသာ လုပ်သည်။",
        takeawayMy: "Hotfix deploy ပြီးပြီမို့ hotfix/email pointer ကို git branch -d ဖြင့် သန့်ရှင်းစွာ ဖျက်လိုက်နိုင်ပြီ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 215">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={90} y={96} label="C0" />
            <CommitNode x={200} y={96} label="C1" />
            <CommitNode x={310} y={96} label="C2" />
            <CommitNode x={430} y={54} label="C4" sub="hotfix" tone="ok" />
            <CommitNode x={430} y={160} label="C3" sub="TLS wip" tone="beyond" />
            <FlowArrow prefix={p} x1={164} y1={96} x2={126} y2={96} />
            <FlowArrow prefix={p} x1={274} y1={96} x2={236} y2={96} />
            <FlowArrow prefix={p} x1={394} y1={62} x2={344} y2={88} tone="ok" />
            <FlowArrow prefix={p} x1={394} y1={152} x2={344} y2={110} tone="beyond" />
            <RefTag x={556} y={54} label="HEAD → main" tone="ok" solid w={106} />
            <FlowArrow prefix={p} x1={501} y1={54} x2={468} y2={54} tone="ok" />
            <text x={556} y={86} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--ok)">
              Fast-forwarded C2 → C4
            </text>
            <RefTag x={548} y={160} label="feat/tls" tone="beyond" />
            <FlowArrow prefix={p} x1={506} y1={160} x2={468} y2={160} tone="beyond" />
          </svg>
        ),
      },
      {
        shortLabel: "5. Finish Feature",
        command: 'git switch feat/tls && git commit -m "feat: finish TLS"',
        captionMy: "feat/tls ဆီ ပြန်ကူးပြီး C5 commit ဖြင့် အလုပ်အပြီးသတ်လိုက်သည်။ ယခု main (C4) နှင့် feat/tls (C5) နှစ်ဖက်လုံး C2 မှ ခွဲထွက် diverged ဖြစ်နေပြီ။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 215">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={80} y={96} label="C0" />
            <CommitNode x={184} y={96} label="C1" />
            <CommitNode x={288} y={96} label="C2" sub="base!" tone="warn" />
            <CommitNode x={408} y={54} label="C4" sub="ours" tone="accent" />
            <CommitNode x={408} y={160} label="C3" />
            <CommitNode x={526} y={160} label="C5" sub="theirs" tone="beyond" />
            <FlowArrow prefix={p} x1={148} y1={96} x2={116} y2={96} />
            <FlowArrow prefix={p} x1={252} y1={96} x2={220} y2={96} />
            <FlowArrow prefix={p} x1={372} y1={62} x2={322} y2={88} tone="accent" />
            <FlowArrow prefix={p} x1={372} y1={152} x2={322} y2={110} />
            <FlowArrow prefix={p} x1={490} y1={160} x2={444} y2={160} tone="beyond" />
            <RefTag x={526} y={54} label="main" tone="accent" />
            <FlowArrow prefix={p} x1={494} y1={54} x2={446} y2={54} tone="accent" />
            <RefTag x={656} y={160} label="HEAD → feat/tls" tone="beyond" solid w={132} />
            <FlowArrow prefix={p} x1={588} y1={160} x2={562} y2={160} tone="beyond" />
          </svg>
        ),
      },
      {
        shortLabel: "6. 3-Way Merge (C6)",
        command: "git switch main && git merge feat/tls",
        captionMy: "Fast-forward မဖြစ်နိုင်တော့သဖြင့် Git (ort strategy) က Common Ancestor (C2) + Ours (C4) + Theirs (C5) ၃ ခုကို နှိုင်းယှဉ်ပေါင်းစပ်ပြီး parent 2 ခုပါသော Merge Commit C6 ကို ဖန်တီးသည်။",
        takeawayMy: "C6 တွင် parent 2 ခု (C4 နှင့် C5) ရှိပြီး နှစ်ဖက်လုံး၏ ပြင်ဆင်ချက်များ အပြည့်အစုံ ပေါင်းစည်းသွားပြီ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={72} y={102} label="C0" />
            <CommitNode x={168} y={102} label="C1" />
            <CommitNode x={264} y={102} label="C2" sub="base" tone="warn" />
            <CommitNode x={380} y={56} label="C4" tone="accent" />
            <CommitNode x={380} y={164} label="C3" />
            <CommitNode x={494} y={164} label="C5" tone="beyond" />
            <CommitNode x={622} y={102} label="C6" sub="2 parents" tone="ok" w={78} h={38} />
            <FlowArrow prefix={p} x1={132} y1={102} x2={108} y2={102} />
            <FlowArrow prefix={p} x1={228} y1={102} x2={204} y2={102} />
            <FlowArrow prefix={p} x1={344} y1={64} x2={298} y2={92} />
            <FlowArrow prefix={p} x1={344} y1={154} x2={298} y2={114} />
            <FlowArrow prefix={p} x1={458} y1={164} x2={416} y2={164} />
            <FlowArrow prefix={p} x1={582} y1={94} x2={416} y2={60} tone="ok" />
            <FlowArrow prefix={p} x1={582} y1={114} x2={530} y2={156} tone="ok" />
            <RefTag x={622} y={36} label="HEAD → main" tone="ok" solid w={106} />
            <FlowArrow prefix={p} x1={622} y1={50} x2={622} y2={80} tone="ok" />
            <RefTag x={494} y={204} label="feat/tls (safe to -d)" tone="muted" w={146} h={22} />
          </svg>
        ),
      },
    ],
  },

  "g3-conflict-diff3": {
    id: "g3-conflict-diff3",
    title: "Merge Conflict Anatomy with diff3 (Base vs Ours vs Theirs)",
    sectionRef: "G.3.4",
    ariaLabel: "How diff3 shows the common ancestor during a Git merge conflict",
    steps: [
      {
        shortLabel: "1. Same Line Edited",
        command: "git merge feat/tls  # → CONFLICT in cfg.env",
        captionMy: "Common ancestor (Base: PORT=80) ၏ တူညီသော စာကြောင်းကို main က PORT=8080 ပြင်ပြီး feat/tls က PORT=8443 ပြင်ထား၍ Git က pause လုပ်လိုက်သည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 200">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={26} y={56} w={176} h={86} title="Base (merge-base)" subtitle="C2" tone="warn">
              <FileChip x={14} y={48} w={148} h={26} name="PORT=80" tone="warn" />
            </AreaBox>
            <FlowArrow prefix={p} x1={202} y1={84} x2={256} y2={58} tone="accent" />
            <FlowArrow prefix={p} x1={202} y1={114} x2={256} y2={140} tone="beyond" />
            <AreaBox x={258} y={16} w={194} h={76} title="Ours (HEAD → main)" tone="accent">
              <FileChip x={14} y={38} w={166} h={26} name="PORT=8080" tone="accent" />
            </AreaBox>
            <AreaBox x={258} y={108} w={194} h={76} title="Theirs (feat/tls)" tone="beyond">
              <FileChip x={14} y={38} w={166} h={26} name="PORT=8443" tone="beyond" />
            </AreaBox>
            <FlowArrow prefix={p} x1={452} y1={56} x2={514} y2={88} tone="danger" />
            <FlowArrow prefix={p} x1={452} y1={146} x2={514} y2={114} tone="danger" />
            <AreaBox x={516} y={42} w={218} h={116} title="Merge Paused!" subtitle=".git/MERGE_HEAD active" tone="danger" active>
              <FileChip x={14} y={50} w={190} h={26} name="UU cfg.env" badge="CONFLICT" tone="danger" />
              <text x={109} y={100} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--danger)">
                Git waits for your decision
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Read diff3 & Resolve",
        command: "git restore --conflict=diff3 cfg.env → edit → git add cfg.env && git commit --no-edit",
        captionMy: "diff3 ဖွင့်ထားသဖြင့် ||||||| base (PORT=80) ကိုပါ မြင်ရပြီး TLS port 8443 ကို ရွေးကာ markers အားလုံး ရှင်းပြီး git add + git commit ဖြင့် အဆုံးသတ်သည်။",
        takeawayMy: "မသေချာလျှင် git merge --abort ဖြင့် merge မစမီ အခြေအနေသို့ 100% ဘေးကင်းစွာ ပြန်ဆုတ်နိုင်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={16} w={330} h={172} title="cfg.env with diff3 markers" tone="warn">
              <FileChip x={14} y={38} w={302} h={24} name="<<<<<<< HEAD  →  PORT=8080" tone="accent" />
              <FileChip x={14} y={68} w={302} h={24} name="||||||| base  →  PORT=80" tone="warn" />
              <FileChip x={14} y={98} w={302} h={24} name="=======  /  PORT=8443  (>>>>>>> feat/tls)" tone="beyond" />
              <text x={165} y={152} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">
                Remove all 4 marker lines &amp; keep final value
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={354} y1={102} x2={418} y2={102} tone="ok" label="add + commit" />
            <AreaBox x={422} y={24} w={314} h={156} title="Resolved 3-Way Merge Commit" subtitle=".git/MERGE_HEAD removed" tone="ok" active>
              <FileChip x={16} y={54} w={282} h={28} name="cfg.env → PORT=8443" badge="clean" tone="ok" />
              <CommitNode x={157} y={122} label="C6 (2 parents)" tone="ok" w={140} h={34} />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g3-remote-tracking": {
    id: "g3-remote-tracking",
    title: "Local Branch vs origin/main Remote-Tracking Branch",
    sectionRef: "G.3.6",
    ariaLabel: "How local main, origin/main, and remote server main diverge and sync during fetch and push",
    legend: ["origin/main = local read-only bookmark", "git fetch updates origin/main ONLY (never touches your code)"],
    steps: [
      {
        shortLabel: "1. Right After Clone",
        command: "git clone <url>",
        captionMy: "Clone လုပ်ပြီးစတွင် Remote server ၏ main, သင့်စက်ထဲက read-only bookmark (origin/main) နှင့် သင့် local main သုံးခုလုံး C2 တွင် တူညီနေသည်။",
        render: (p) => (
          <svg viewBox="0 0 760 210">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={16} w={330} h={176} title="Remote Server (origin)" tone="accent">
              <CommitNode x={90} y={110} label="C1" />
              <CommitNode x={210} y={110} label="C2" tone="accent" />
              <FlowArrow prefix={p} x1={174} y1={110} x2={126} y2={110} />
              <RefTag x={210} y={62} label="main" tone="accent" />
              <FlowArrow prefix={p} x1={210} y1={74} x2={210} y2={90} tone="accent" />
            </AreaBox>
            <AreaBox x={406} y={16} w={330} h={176} title="Your Laptop (Local Repo)" tone="ok">
              <CommitNode x={90} y={110} label="C1" />
              <CommitNode x={210} y={110} label="C2" tone="ok" />
              <FlowArrow prefix={p} x1={174} y1={110} x2={126} y2={110} />
              <RefTag x={210} y={62} label="main" tone="ok" />
              <RefTag x={210} y={158} label="origin/main" tone="accent" w={98} />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Diverged Work",
        command: 'git commit -m "local work"  # (meanwhile teammate pushed C3)',
        captionMy: "Teammate က remote server ပေါ်သို့ C3 push လိုက်ချိန် သင်က local တွင် C4 commit လုပ်လိုက်သည်။ Network မချိတ်သေးသဖြင့် သင့် origin/main သည် C2 တွင်သာ ကျန်နေသေးသည်။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 210">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={16} w={330} h={176} title="Remote Server (origin)" tone="accent">
              <CommitNode x={66} y={110} label="C1" w={56} />
              <CommitNode x={160} y={110} label="C2" w={56} />
              <CommitNode x={260} y={110} label="C3" sub="team" tone="warn" w={64} />
              <FlowArrow prefix={p} x1={130} y1={110} x2={96} y2={110} />
              <FlowArrow prefix={p} x1={226} y1={110} x2={190} y2={110} tone="warn" />
              <RefTag x={260} y={60} label="main" tone="warn" />
            </AreaBox>
            <AreaBox x={406} y={16} w={330} h={176} title="Your Laptop (Stale origin/main)" tone="ok">
              <CommitNode x={66} y={110} label="C1" w={56} />
              <CommitNode x={160} y={110} label="C2" w={56} />
              <CommitNode x={260} y={110} label="C4" sub="you" tone="ok" w={64} />
              <FlowArrow prefix={p} x1={130} y1={110} x2={96} y2={110} />
              <FlowArrow prefix={p} x1={226} y1={110} x2={190} y2={110} tone="ok" />
              <RefTag x={260} y={60} label="main" tone="ok" />
              <RefTag x={160} y={160} label="origin/main" tone="muted" w={98} />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "3. git fetch origin",
        command: "git fetch --prune origin",
        captionMy: "git fetch သည် remote မှ C3 ကို local database ထဲ ဆွဲချပြီး origin/main bookmark ကို C3 ဆီ ရွှေ့ပေးသည် — သင့် local main (C4) နှင့် working files ကို လုံးဝ မထိပါ!",
        takeawayMy: "ယခု git log HEAD..origin/main ဖြင့် teammate ၏ C3 ကို စိတ်ချလက်ချ ကြိုဖတ်စစ်နိုင်ပြီ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={20} w={230} h={176} title="Remote Server" tone="accent">
              <CommitNode x={60} y={110} label="C2" w={54} />
              <CommitNode x={162} y={110} label="C3" tone="warn" w={58} />
              <FlowArrow prefix={p} x1={132} y1={110} x2={88} y2={110} />
              <RefTag x={162} y={62} label="main" tone="warn" />
            </AreaBox>
            <FlowArrow prefix={p} x1={254} y1={110} x2={316} y2={110} tone="accent" label="git fetch" />
            <AreaBox x={318} y={20} w={418} h={176} title="Your Laptop (C3 downloaded, NOT merged yet)" tone="accent" active>
              <CommitNode x={74} y={112} label="C2" w={58} />
              <CommitNode x={208} y={76} label="C4" sub="your main" tone="ok" w={78} />
              <CommitNode x={208} y={148} label="C3" sub="fetched" tone="warn" w={78} />
              <FlowArrow prefix={p} x1={168} y1={82} x2={104} y2={104} tone="ok" />
              <FlowArrow prefix={p} x1={168} y1={142} x2={104} y2={120} tone="warn" />
              <RefTag x={336} y={76} label="HEAD → main" tone="ok" w={106} />
              <RefTag x={336} y={148} label="origin/main" tone="warn" w={106} />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "4. Merge / Rebase & Push",
        command: "git merge origin/main && git push origin main",
        captionMy: "Local တွင် origin/main ကို merge (သို့ rebase) ဖြင့် ပေါင်းပြီးမှ git push လုပ်လိုက်လျှင် remote main, origin/main နှင့် local main သုံးခုလုံး C5 တွင် ပြန်ညီသွားသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 210">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={18} w={712} h={172} title="Synced After Integrate + Push (Local = origin/main = Remote)" tone="ok" active>
              <CommitNode x={96} y={108} label="C2" />
              <CommitNode x={236} y={74} label="C4" />
              <CommitNode x={236} y={144} label="C3" />
              <CommitNode x={400} y={108} label="C5 (synced)" tone="ok" w={104} />
              <FlowArrow prefix={p} x1={200} y1={80} x2={132} y2={100} />
              <FlowArrow prefix={p} x1={200} y1={138} x2={132} y2={116} />
              <FlowArrow prefix={p} x1={346} y1={100} x2={272} y2={78} tone="ok" />
              <FlowArrow prefix={p} x1={346} y1={116} x2={272} y2={140} tone="ok" />
              <RefTag x={580} y={78} label="HEAD → main" tone="ok" solid w={120} />
              <RefTag x={580} y={114} label="origin/main" tone="accent" w={120} />
              <RefTag x={580} y={150} label="remote main" tone="accent" w={120} />
              <FlowArrow prefix={p} x1={518} y1={108} x2={456} y2={108} tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g3-rebase-vs-merge": {
    id: "g3-rebase-vs-merge",
    title: "git merge vs git rebase & The Golden Rule",
    sectionRef: "G.3.7",
    ariaLabel: "Step-by-step comparison of 3-way merge, linear rebase replay, and why rebasing shared commits is dangerous",
    legend: ["C3' = NEW commit with a DIFFERENT SHA", "Never rebase pushed/shared branches!"],
    steps: [
      {
        shortLabel: "1. Diverged Branches",
        captionMy: "main (C4) နှင့် သင့် local feat/tls (C3) တို့သည် C2 မှ ခွဲထွက်နေသည်။ ၎င်းတို့ကို ပေါင်းစပ်ရန် နည်း ၂ မျိုးရှိသည် — Merge သို့မဟုတ် Rebase။",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={130} y={96} label="C1" />
            <CommitNode x={260} y={96} label="C2" sub="base" tone="warn" />
            <CommitNode x={400} y={56} label="C4" tone="accent" />
            <CommitNode x={400} y={142} label="C3" tone="beyond" />
            <FlowArrow prefix={p} x1={224} y1={96} x2={166} y2={96} />
            <FlowArrow prefix={p} x1={364} y1={64} x2={296} y2={88} tone="accent" />
            <FlowArrow prefix={p} x1={364} y1={134} x2={296} y2={106} tone="beyond" />
            <RefTag x={516} y={56} label="main" tone="accent" />
            <FlowArrow prefix={p} x1={484} y1={56} x2={438} y2={56} tone="accent" />
            <RefTag x={528} y={142} label="HEAD → feat/tls" tone="beyond" solid w={128} />
            <FlowArrow prefix={p} x1={462} y1={142} x2={438} y2={142} tone="beyond" />
          </svg>
        ),
      },
      {
        shortLabel: "2. Option A: Merge",
        command: "git switch main && git merge feat/tls",
        captionMy: "Merge သည် မူလ C3 နှင့် C4 SHA များကို မပြောင်းလဲဘဲ 2-parent merge commit M အသစ်တစ်ခု ဖန်တီး၍ branch သမိုင်းအတိအကျကို ထိန်းသိမ်းသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={110} y={96} label="C1" />
            <CommitNode x={230} y={96} label="C2" />
            <CommitNode x={360} y={54} label="C4" tone="accent" />
            <CommitNode x={360} y={140} label="C3" tone="beyond" />
            <CommitNode x={500} y={96} label="M" sub="2 parents" tone="ok" w={82} />
            <FlowArrow prefix={p} x1={194} y1={96} x2={146} y2={96} />
            <FlowArrow prefix={p} x1={324} y1={62} x2={266} y2={88} />
            <FlowArrow prefix={p} x1={324} y1={132} x2={266} y2={106} />
            <FlowArrow prefix={p} x1={458} y1={88} x2={396} y2={58} tone="ok" />
            <FlowArrow prefix={p} x1={458} y1={104} x2={396} y2={136} tone="ok" />
            <RefTag x={636} y={96} label="HEAD → main" tone="ok" solid w={116} />
            <FlowArrow prefix={p} x1={576} y1={96} x2={544} y2={96} tone="ok" />
          </svg>
        ),
      },
      {
        shortLabel: "3. Option B: Rebase",
        command: "git switch feat/tls && git rebase main && git switch main && git merge --ff-only feat/tls",
        captionMy: "Rebase သည် C3 ၏ patch ကို C4 ထိပ်ပေါ်သို့ C3' (SHA အသစ်!) အဖြစ် ပြန် replay တင်ပေးပြီး main ကို fast-forward လုပ်၍ သပ်ရပ်သော linear history ဖြစ်စေသည်။",
        takeawayMy: "မူလ C3 သည် orphaned ဖြစ်ကျန်ခဲ့ပြီး C3' သည် content တူသော်လည်း commit SHA အသစ်ဖြစ်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 200">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={110} y={84} label="C1" />
            <CommitNode x={230} y={84} label="C2" />
            <CommitNode x={360} y={84} label="C4" tone="accent" />
            <CommitNode x={496} y={84} label="C3'" sub="NEW SHA!" tone="ok" w={84} />
            <CommitNode x={360} y={160} label="C3 (old)" tone="muted" dashed w={84} />
            <FlowArrow prefix={p} x1={194} y1={84} x2={146} y2={84} />
            <FlowArrow prefix={p} x1={324} y1={84} x2={266} y2={84} />
            <FlowArrow prefix={p} x1={452} y1={84} x2={396} y2={84} tone="ok" />
            <FlowArrow prefix={p} x1={316} y1={154} x2={264} y2={102} tone="muted" dashed />
            <CurvedArrow prefix={p} d="M 404 156 Q 486 156 496 106" tone="ok" dashed />
            <RefTag x={636} y={84} label="HEAD → main" tone="ok" solid w={116} />
            <FlowArrow prefix={p} x1={576} y1={84} x2={540} y2={84} tone="ok" />
          </svg>
        ),
      },
      {
        shortLabel: "4. Golden Rule Trap!",
        command: "NEVER rebase commits already pushed & shared with teammates!",
        captionMy: "Teammate က C3 ပေါ်အခြေခံပြီး C5 ရေးထားချိန် သင်က C3 ကို C3' အဖြစ် rebase + force-push လုပ်မိလျှင် တူညီသော code ၂ ခါ (C3 နှင့် C3') ဖြစ်ပြီး history ပျက်ကုန်မည်!",
        takeawayMy: "Local unpushed PR branch ကိုသာ rebase လုပ်ပါ။ Push လိုလျှင် --force-with-lease --force-if-includes ကိုသာ သုံးပါ။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={100} y={102} label="C2" />
            <CommitNode x={230} y={60} label="C4" />
            <CommitNode x={370} y={60} label="C3' (force-pushed)" tone="danger" w={144} />
            <CommitNode x={230} y={150} label="C3 (teammate)" tone="warn" w={122} />
            <CommitNode x={392} y={150} label="C5 (team work)" tone="warn" w={122} />
            <CommitNode x={580} y={104} label="DUPLICATE!" sub="C3 + C3' clash" tone="danger" w={124} h={42} />
            <FlowArrow prefix={p} x1={194} y1={66} x2={136} y2={94} />
            <FlowArrow prefix={p} x1={296} y1={60} x2={266} y2={60} tone="danger" />
            <FlowArrow prefix={p} x1={168} y1={144} x2={136} y2={112} tone="warn" />
            <FlowArrow prefix={p} x1={328} y1={150} x2={294} y2={150} tone="warn" />
            <FlowArrow prefix={p} x1={516} y1={94} x2={444} y2={66} tone="danger" dashed />
            <FlowArrow prefix={p} x1={516} y1={116} x2={456} y2={144} tone="danger" dashed />
          </svg>
        ),
      },
    ],
  },
};
