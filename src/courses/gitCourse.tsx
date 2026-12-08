import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const GIT_OBJ_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Blob & Tree",
    tag: "CONTENT ADDR",
    tagTone: "accent",
    heading: "Git သည် Diff မသိမ်းဘဲ Content-Addressed Snapshots (Blob + Tree) သိမ်းသည်",
    bodyMy: "ဖိုင်တစ်ခုကို `git add` လုပ်လိုက်သည်နှင့် content ကို SHA-1/256 hash တွက်၍ `.git/objects/` ထဲတွင် **Blob** အဖြစ် သိမ်းပြီး directory structure နှင့် filenames များကို **Tree** object ထဲ သိမ်းသည်။",
    kpis: [{ label: "File Data", value: "Blob Object" }, { label: "Directory", value: "Tree Object", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "git cat-file -t / -p <hash> ဖြင့် .git/objects အတွင်းပိုင်းကို တိုက်ရိုက်ကြည့်နိုင်သည်" }],
  },
  {
    shortLabel: "2. Commit & Refs",
    tag: "DAG POINTER",
    tagTone: "ok",
    heading: "Commit Object သည် Root Tree + Parent Commit Hash ကို ညွှန်ပြီး Branch သည် 41-Byte Pointer မျှသာ!",
    bodyMy: "Branch တစ်ခုဖန်တီးခြင်းသည် ဖိုင်များကူးခြင်းမဟုတ်ဘဲ `.git/refs/heads/<branch>` ထဲတွင် commit hash ၁ ကြောင်း ရေးလိုက်ရုံသာ ဖြစ်၍ instant ဖြစ်သည်။ `HEAD` သည် လက်ရှိ active branch ကို ညွှန်သည်။",
    kpis: [{ label: "Branch", value: "41-byte Hash File", tone: "ok" }, { label: "HEAD", value: "ref: refs/heads/main" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Commit တိုင်းသည် parent hash ကို ညွှန်၍ immutable Directed Acyclic Graph (DAG) ဖြစ်သည်" }],
  },
];

function GitObjectsDiagram() {
  return (
    <DiagramStage
      title="GitObjectsDiagram — Content-Addressed .git/objects (Commit -> Tree -> Blob)"
      sectionRef="G.1"
      steps={GIT_OBJ_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="Git commit, tree, and blob object graph">
          {[
            { t: "HEAD -> main", s: ".git/refs/heads/main", x: 20, hi: step === 1 },
            { t: "Commit Object", s: "tree + parent + msg", x: 205, hi: step === 1 },
            { t: "Tree Object", s: "mode · name · hash", x: 390, hi: step === 0 },
            { t: "Blob Object", s: "zlib compressed file", x: 575, hi: step === 0 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 50)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="46" x2="185" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const THREE_TREES_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. add & commit",
    tag: "FORWARD",
    tagTone: "ok",
    heading: "Working Directory ──git add──▶ Staging Index ──git commit──▶ HEAD Repository",
    bodyMy: "Staging Area (`.git/index`) ရှိနေခြင်းကြောင့် working directory ထဲမှ ပြင်ထားသော ဖိုင်များအနက် commit တစ်ခုစီအတွက် သက်ဆိုင်ရာ hunks များကိုသာ (`git add -p`) သပ်ရပ်စွာ ခွဲထုတ် commit လုပ်နိုင်သည်။",
    kpis: [{ label: "Stage", value: "git add -p" }, { label: "Inspect", value: "git diff --staged", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "git restore --staged <file> ဖြင့် staging မှ ဘေးကင်းစွာ ပြန်ချနိုင်သည်" }],
  },
  {
    shortLabel: "2. reset Modes",
    tag: "SOFT / MIXED / HARD",
    tagTone: "danger",
    heading: "git reset --soft (HEAD only) vs --mixed (+Index) vs --hard (+Working Tree!)",
    bodyMy: "`--soft` သည် HEAD pointer ကိုသာ ရွှေ့သည်; `--mixed` (default) သည် staging index ကိုပါ reset လုပ်သည်; **`--hard`** သည် uncommitted working tree changes များကိုပါ ဖျက်ပစ်သဖြင့် အထူးသတိထားရမည် (committed data ကိုမူ `git reflog` ဖြင့် ပြန်ကယ်နိုင်)။",
    kpis: [{ label: "Safe Undo", value: "git revert <sha>" }, { label: "Recovery", value: "git reflog", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "Shared/pushed branch ပေါ်တွင် reset --hard + force push မသုံးဘဲ git revert ကိုသာ သုံးပါ" }],
  },
];

function GitThreeTreesDiagram() {
  return (
    <DiagramStage
      title="GitThreeTreesDiagram — Working Directory, Staging Index & HEAD (reset Modes)"
      sectionRef="G.2"
      steps={THREE_TREES_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="Git three trees architecture">
          {[
            { t: "1. Working Tree", s: step === 1 ? "--hard overwrites!" : "Editable files", x: 24, danger: step === 1 },
            { t: "2. Staging Index", s: step === 1 ? "--mixed resets" : "git add -> .git/index", x: 274, danger: false },
            { t: "3. HEAD (Repo)", s: step === 1 ? "--soft moves HEAD" : "git commit snapshot", x: 524, danger: false },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="212" height="96" rx="8" fill="var(--bg-2)" stroke={b.danger ? "#dc2626" : "var(--accent)"} strokeWidth={b.danger ? 2 : 1.5} />
              <text x="106" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill={b.danger ? "#dc2626" : "var(--fg)"}>{b.t}</text>
              <text x="106" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill={b.danger ? "#dc2626" : "var(--accent)"}>{b.s}</text>
              {i < 2 ? <line x1="212" y1="48" x2="250" y2="48" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const REBASE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. 3-Way Merge",
    tag: "PRESERVES HISTORY",
    tagTone: "ok",
    heading: "git merge: Merge Commit အသစ်ဖန်တီး၍ မူရင်း Branch History ကို မပြောင်းဘဲ ထိန်းသိမ်းသည်",
    bodyMy: "Shared branches (`main`, `release`) များတွင် merge commit သည် ဘယ် feature branch ကို ဘယ်အချိန် ပေါင်းလိုက်သလဲ exact audit trail ချန်ထားပေးပြီး commit hashes များကို မပြောင်းလဲပါ။",
    kpis: [{ label: "Hashes", value: "Unchanged (Safe)", tone: "ok" }, { label: "Use On", value: "Shared / Public Branches" }],
    diffs: [{ kind: "add", symbol: "+", text: "Fast-forward merge သည် main မရွေ့သေးလျှင် pointer ရှေ့တိုးရုံသာ လုပ်သည်" }],
  },
  {
    shortLabel: "2. Rebase (Linear)",
    tag: "REWRITES HASHES",
    tagTone: "danger",
    heading: "git rebase: Feature Commits များကို Main ထိပ်ပေါ် အသစ်ပြန် Replay လုပ်သည် (Golden Rule!)",
    bodyMy: "Rebase သည် clean linear history နှင့် interactive squash (`git rebase -i`) ပေးသော်လည်း **commit hashes အသစ်များ** ဖန်တီးပစ်သဖြင့် **Golden Rule: အခြားသူများ pull ပြီးသား public/shared branch ကို ဘယ်တော့မှ rebase မလုပ်ပါနှင့်**။",
    kpis: [{ label: "History", value: "Clean Linear" }, { label: "Golden Rule", value: "Local Branch Only!", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "Rebase ပြီးနောက် personal PR branch ကို push လျှင် --force-with-lease ကိုသာ သုံးပါ" }],
  },
];

function GitRebaseVsMergeDiagram() {
  return (
    <DiagramStage
      title="GitRebaseVsMergeDiagram — 3-Way Merge vs Rebase Golden Rule"
      sectionRef="G.3"
      steps={REBASE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Git merge versus rebase comparison">
          <g transform="translate(24, 34)">
            <rect width="340" height="126" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">git merge (Non-Destructive)</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--accent)">C1 -- C2 -- C3 -- M (2 parents)</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">Preserves exact branch topology &amp; hashes</text>
          </g>
          <g transform="translate(396, 34)">
            <rect width="340" height="126" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "#dc2626" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">git rebase (Linear Rewrite)</text>
            <text x="170" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill={step === 1 ? "#dc2626" : "var(--fg-2)"}>C1 -- C2 -- C3 -- F1&apos; -- F2&apos;</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">New commit SHAs · Never rebase public main!</text>
          </g>
        </svg>
      )}
    />
  );
}

const BISECT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Binary Search",
    tag: "O(log N)",
    tagTone: "ok",
    heading: "git bisect: Commit 1,000 ခုကြားမှ Bug စဖြစ်သော Commit ကို ~10 Steps ဖြင့် ရှာတွေ့သည်",
    bodyMy: "`git bisect start`, `git bisect bad HEAD`, `git bisect good <known-good-tag>` ပြီးနောက် `git bisect run ./test.sh` run လိုက်ရုံဖြင့် binary search ဖြင့် bug စထည့်မိသော commit ကို အလိုအလျောက် ထုတ်ပေးသည်။",
    kpis: [{ label: "1000 Commits", value: "~10 Steps (O(log N))", tone: "ok" }, { label: "Automate", value: "git bisect run ./test.sh" }],
    diffs: [{ kind: "add", symbol: "+", text: "ရှာပြီးလျှင် git bisect reset ဖြင့် မူလ HEAD သို့ ပြန်သွားရမည်" }],
  },
];

function GitBisectDiagram() {
  return (
    <DiagramStage
      title="GitBisectDiagram — Automated Binary Search Bug Hunting (git bisect run)"
      sectionRef="G.4"
      steps={BISECT_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 185" role="img" aria-label="Git bisect binary search across commits">
          {[
            { t: "v1.0 (good)", x: 24, c: "var(--ok)" },
            { t: "C2 (good)", x: 170, c: "var(--ok)" },
            { t: "C3 (BAD!)", x: 316, c: "#dc2626" },
            { t: "C4 (bad)", x: 462, c: "#dc2626" },
            { t: "HEAD (bad)", x: 608, c: "#dc2626" },
          ].map((n, i) => (
            <g key={n.t} transform={`translate(${n.x}, 56)`}>
              <rect width="128" height="68" rx="8" fill="var(--bg-2)" stroke={n.c} strokeWidth="2" />
              <text x="64" y="39" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fontWeight="700" fill={n.c}>{n.t}</text>
              {i < 4 ? <line x1="128" y1="34" x2="146" y2="34" stroke="var(--line)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

export const GIT_COURSE: CourseTrack = {
  id: "git",
  number: "02",
  slug: "git",
  titleEn: "Git & GitHub (Beginner to Advanced)",
  titleMy: "Git/GitHub အခြေခံ (Clone, Commit, PR) မှ Internals, Rebase, Reflog & Security Hardening အထိ",
  referenceBook: "Pro Git (2nd Ed., Scott Chacon & Ben Straub) & GitHub Docs",
  subtitleMy: "လုံးဝအစကနေ စတင်သူများအတွက် Git vs GitHub, Pull Requests, Forks မှစ၍ .git object graph, 3-way merge, rebase, reflog recovery, bisect နှင့် SSH commit signing အထိ အဆင့်ဆင့် သင်ယူရန်။",
  modules: [
    {
      id: "git-m0",
      code: "G.0",
      level: "Beginner",
      titleEn: "Git & GitHub Fundamentals (First Repo, Push & Pull Request)",
      titleMy: "Git နှင့် GitHub ကွာခြားချက်၊ ပထမဆုံး Repository, Commit, Branch, Fork & Pull Request",
      summaryMy: "**Git** သည် သင့်စက်ပေါ်တွင် အလုပ်လုပ်သော distributed version control tool ဖြစ်ပြီး၊ **GitHub** သည် ထို Git Repository များကို cloud ပေါ်တွင် host လုပ်၍ team နှင့် Pull Request / Issues / Actions တွဲသုံးသော platform ဖြစ်သည်။",
      deepDiveMy: [
        "**First-Time Identity Setup:** Commit တိုင်းတွင် author အမည်နှင့် email မှတ်တမ်းဝင်ရန် `git config --global user.name` နှင့် `user.email` ကို ပထမဆုံး တစ်ကြိမ် သတ်မှတ်ရသည်။",
        "**Daily Beginner Loop:** `git clone <url>` (GitHub repo ကူး) → `git switch -c feat/login` (Branch အသစ်ခွဲ) → ဖိုင်ပြင် → `git status` → `git add <file>` (Staging Index ထဲထည့်) → `git commit -m '...'` (Snapshot သိမ်း) → `git push -u origin feat/login` (GitHub ပေါ်တင်)။",
        "**GitHub Collaboration (Fork & Pull Request):** Team project တွင် `main` သို့ တိုက်ရိုက် push မလုပ်ဘဲ feature Branch မှ **Pull Request** ဖွင့်၍ teammate code review + automated CI tests pass မှ merge လုပ်သည်။ Open-source repo များတွင် အရင် **Fork** လုပ်ပြီးမှ PR တင်ရသည်။",
        "**SSH Key Auth (No Passwords):** GitHub သည် password push မပေးတော့သဖြင့် `ssh-keygen -t ed25519` ဖြင့် SSH key ထုတ်ကာ `.pub` key ကို GitHub Settings → SSH Keys ထဲ ထည့်သုံးပါ။",
      ],
      commands: [
        { cmd: "git config --global user.name 'Your Name' && git config --global user.email 'you@example.com' && git config --global init.defaultBranch main", noteMy: "Git ပထမဆုံး စတင်အသုံးပြုရန် global identity နှင့် default branch သတ်မှတ်ခြင်း" },
        { cmd: "git init && git add README.md && git commit -m 'docs: initial commit'", noteMy: "Repository အသစ်ဖန်တီးပြီး ပထမဆုံး Commit snapshot သိမ်းဆည်းခြင်း" },
        { cmd: "git switch -c feat/first-pr && git push -u origin feat/first-pr", noteMy: "Feature Branch အသစ်ခွဲ၍ GitHub သို့ Pull Request ဖွင့်ရန် push လုပ်ခြင်း" },
      ],
      warningMy: "Never push `.env`, API keys, or private SSH keys (`id_ed25519`) to GitHub — always create a `.gitignore` file BEFORE your first `git add .`!",
      beyondMy: "Beginner အများစုသည် `git pull` ကို မျက်စိမှိတ် run တတ်ကြသည်။ `git fetch` (remote ပြောင်းလဲမှုကို ကြည့်ရုံသာ) နှင့် `git pull --ff-only` ကို အကျင့်လုပ်ထားလျှင် မမျှော်လင့်သော merge commits များ မဖြစ်တော့ပါ။",
      keyPointsMy: [
        "Git runs locally on your machine; GitHub hosts remote Repositories and Pull Request workflows.",
        "Follow the loop: switch branch → edit → `git add` → `git commit` → `git push` → open Pull Request.",
        "Always configure `.gitignore` and SSH keys (`ed25519`) from day one.",
      ],
    },
    {
      id: "git-m1",
      code: "G.1",
      level: "Intermediate",
      titleEn: "Git Internals: Content-Addressed Object Store",
      titleMy: ".git Directory အတွင်းပိုင်း (Blobs, Trees, Commits နှင့် Branch Refs)",
      summaryMy: "Git သည် ဖိုင် diffs များကို သိမ်းသော VCS မဟုတ်ဘဲ content-addressed key-value database (`.git/objects`) ဖြစ်သည်။ File content တူလျှင် hash တူပြီး blob တစ်ခုတည်းကိုသာ မျှဝေသိမ်းသည်။",
      diagram: () => <GitObjectsDiagram />,
      deepDiveMy: [
        "Blob object သည် file contents သက်သက်ကိုသာ zlib compress လုပ်သိမ်းပြီး filename မပါဝင်ပါ။",
        "Tree object သည် directory snapshot ဖြစ်ပြီး file permissions (100644/100755), object type, SHA hash, နှင့် filename များကို သိမ်းသည်။",
        "Commit object သည် root tree hash, parent commit hash(es), author/committer timestamp, နှင့် commit message ကို သိမ်း၍ immutable DAG တည်ဆောက်သည်။",
        "Branch သည် `.git/refs/heads/<name>` ဖိုင်ထဲရှိ 41-byte commit hash pointer သက်သက်ဖြစ်ပြီး `HEAD` (`.git/HEAD`) သည် active branch ကို ညွှန်သော symbolic ref ဖြစ်သည်။",
      ],
      commands: [
        { cmd: "git cat-file -t HEAD && git cat-file -p HEAD", noteMy: "HEAD commit object ၏ type နှင့် raw content (tree, parent, author) ကို ကြည့်ခြင်း" },
        { cmd: "git rev-parse HEAD && cat .git/HEAD", noteMy: "HEAD symbolic ref မှ commit hash အတိအကျသို့ resolve လုပ်ခြင်း" },
      ],
      beyondMy: "Production repos များတွင် `git gc` သည် loose objects များကို delta-compressed `.pack` files များအဖြစ် `.git/objects/pack/` ထဲသို့ အလိုအလျောက် ချုံ့သိမ်းပေးသည်။",
      keyPointsMy: [
        "Git stores snapshots (Commit -> Tree -> Blob), not line diffs.",
        "Branches are cheap 41-byte pointers; detached HEAD means HEAD points directly to a commit SHA.",
      ],
    },
    {
      id: "git-m2",
      code: "G.2",
      level: "Beginner",
      titleEn: "The Three Trees, Staging & Reset vs Revert",
      titleMy: "Working Tree, Staging Index, HEAD နှင့် Reset/Revert ကွာခြားချက်",
      summaryMy: "Git ၏ နေ့စဉ် workflow တစ်ခုလုံးသည် Working Directory, Staging Index (`.git/index`), နှင့် HEAD Repository ဟူသော trees ၃ ခုကြား data ရွှေ့ပြောင်းခြင်းသာ ဖြစ်သည်။",
      diagram: () => <GitThreeTreesDiagram />,
      deepDiveMy: [
        "`git add -p` (patch mode) ဖြင့် ဖိုင်တစ်ခုတည်းထဲမှ မတူသော ပြင်ဆင်ချက်များကို atomic commits များအဖြစ် ခွဲထုတ်နိုင်သည်။",
        "`git reset --soft <ref>` = HEAD only; `--mixed` = HEAD + Index; `--hard` = HEAD + Index + Working Tree (uncommitted changes ပျက်သွားမည်!)။",
        "`git revert <sha>` သည် history မဖျက်ဘဲ ပြောင်းပြန်ပြင်ဆင်သော commit အသစ် ထပ်တင်ပေးသဖြင့် shared `main` branch ပေါ်တွင် 100% ဘေးကင်းသည်။",
      ],
      commands: [
        { cmd: "git status -sb && git diff --staged", noteMy: "Short status နှင့် commit လုပ်တော့မည့် staged diff ကို စစ်ဆေးခြင်း" },
        { cmd: "git revert --no-edit <bad-commit-sha>", noteMy: "Shared branch history မပျက်စေဘဲ bad commit ကို ဘေးကင်းစွာ undo လုပ်ခြင်း" },
      ],
      warningMy: "Push လုပ်ပြီးသား shared branch (`main`, `develop`) ပေါ်တွင် `git reset --hard` + `git push --force` ဘယ်တော့မှ မသုံးပါနှင့် — teammate များ၏ local history အားလုံး diverged ဖြစ်ကုန်မည်။",
      keyPointsMy: [
        "Use `git revert` on shared branches; use `git reset` only on unpushed local commits.",
        "Use `git restore` / `git switch` instead of overloaded legacy `git checkout`.",
      ],
    },
    {
      id: "git-m3",
      code: "G.3",
      level: "Intermediate",
      titleEn: "Merging, Rebase, Cherry-Pick & Reflog Recovery",
      titleMy: "3-Way Merge Conflicts, Interactive Rebase နှင့် git reflog ဖြင့် Data ပြန်ကယ်နည်း",
      summaryMy: "Branch ၂ ခု ပေါင်းစပ်ရာတွင် 3-way merge နှင့် rebase တို့၏ trade-offs ကို နားလည်ပြီး၊ မတော်တဆ `reset --hard` သို့ branch ဖျက်မိလျှင် `git reflog` ဖြင့် ပြန်ကယ်နိုင်ရမည်။",
      diagram: () => <GitRebaseVsMergeDiagram />,
      deepDiveMy: [
        "3-way merge conflict တွင် `<<<<<<< HEAD`, `=======`, `>>>>>>> branch` markers များကို ရှင်းလင်းပြီး `git add <file> && git commit` လုပ်ရသည်။",
        "`git rebase -i main` ဖြင့် PR မတင်မီ messy WIP commits များကို `squash`/`fixup` လုပ်၍ သန့်ရှင်းသော linear history ဖန်တီးနိုင်သည်။",
        "`git cherry-pick <sha>` သည် အခြား branch မှ hotfix commit တစ်ခုတည်းကိုသာ လက်ရှိ branch ပေါ် ကူးယူပေးသည်။",
        "`git reflog` သည် local `HEAD` ရွေ့လျားမှုတိုင်းကို ရက် ၃၀–၉၀ အထိ မှတ်ထားသဖြင့် `git reset --hard` မှားလုပ်မိသော commit ကို `git checkout -b rescue HEAD@{1}` ဖြင့် ပြန်ကယ်နိုင်သည်။",
      ],
      commands: [
        { cmd: "git reflog -n 10 && git branch rescue HEAD@{1}", noteMy: "ပျောက်သွားသော commit ကို reflog မှ ရှာ၍ branch အသစ်ဖြင့် ပြန်ကယ်ခြင်း" },
        { cmd: "git push --force-with-lease origin feat/my-pr", noteMy: "Rebase ပြီးနောက် personal PR branch ကို safe force push လုပ်ခြင်း" },
      ],
      warningMy: "Never rebase commits that have already been pushed to a shared branch. Always prefer `--force-with-lease` over raw `--force` so you never overwrite a teammate's new commits.",
      keyPointsMy: [
        "Merge preserves history; rebase creates new commit SHAs for linear history.",
        "Committed work is almost never lost locally — `git reflog` is your safety net.",
      ],
    },
    {
      id: "git-m4",
      code: "G.4",
      level: "Advanced",
      titleEn: "Debugging with git bisect, Hooks & Signed Commits",
      titleMy: "git bisect Bug Hunting, Git Hooks နှင့် SSH Commit Signing",
      summaryMy: "Production outage ဖြစ်ချိန် ဘယ် commit က bug စထည့်လိုက်မှန်း မိနစ်ပိုင်းအတွင်း ရှာပေးသော `git bisect` နှင့် supply-chain security အတွက် commit signing ဖြစ်သည်။",
      diagram: () => <GitBisectDiagram />,
      deepDiveMy: [
        "`git bisect run <script>` သည် script exit code `0` (good) vs `1` (bad) ကို ကြည့်၍ commit ထောင်ချီကြားမှ regression commit ကို O(log N) ဖြင့် အလိုအလျောက် ရှာပေးသည်။",
        "Git Hooks (`.git/hooks/pre-commit`, `pre-push`) ဖြင့် secret leak (`gitleaks`), linter, နှင့် tests များကို commit/push မတိုင်မီ အလိုအလျောက် စစ်ဆေးနိုင်သည်။",
        "SSH key signing (`git config gpg.format ssh` + `commit.gpgsign true`) ဖြင့် GitHub/GitLab တွင် Verified commits များ တင်နိုင်သည်။",
      ],
      commands: [
        { cmd: "git bisect start HEAD v1.0 && git bisect run ./verify.sh && git bisect reset", noteMy: "Regression commit ကို binary search ဖြင့် အလိုအလျောက် ရှာဖွေခြင်း" },
        { cmd: "git log --oneline --graph --decorate -n 15", noteMy: "Branch topology နှင့် tags များကို visual graph ဖြင့် ကြည့်ခြင်း" },
      ],
      beyondMy: "DevOps/SRE repos များတွင် `pre-commit` framework + `gitleaks` hook တွဲသုံးခြင်းဖြင့် AWS keys/passwords များ Git history ထဲ မတော်တဆ မဝင်အောင် ကာကွယ်ကြသည်။",
      keyPointsMy: [
        "`git bisect run` automates root-cause regression discovery in O(log N) steps.",
        "Never commit secrets — once pushed to Git history, rotate the credential immediately.",
      ],
    },
    {
      id: "git-m5",
      code: "G.5",
      level: "Advanced",
      titleEn: "Worktrees, Submodules, Stash & Release Tagging",
      titleMy: "git worktree, Submodules, Annotated Tags နှင့် Multi-Branch Context Switching",
      summaryMy: "Production hotfix လုပ်နေစဉ် feature branch အလုပ်မပျက်စေရန် `git worktree` နှင့် semantic release versioning (`v1.2.0` annotated tags) ကို စနစ်တကျ သုံးနည်း။",
      deepDiveMy: [
        "**`git worktree add ../hotfix-dir main`:** Repo ကို ထပ် clone မလုပ်ဘဲ branch ၂ ခုကို directory ၂ ခုတွင် တစ်ပြိုင်နက် ဖွင့်အလုပ်လုပ်နိုင်သည် (`git stash` ထက် ပိုသန့်ရှင်းသည်)။",
        "**Annotated vs Lightweight Tags:** Production release များအတွက် author/date/message/signature ပါသော annotated tag (`git tag -a v1.2.0 -m 'Release 1.2.0'`) ကိုသာ သုံးပါ။",
        "**Submodules (`git submodule update --init --recursive`):** အခြား repo ၏ exact commit SHA ကို ချိတ်သုံးနိုင်သော်လည်း CI clone တွင် `--recursive` မေ့တတ်၍ သတိထားရမည်။",
      ],
      commands: [
        { cmd: "git worktree add ../repo-hotfix main && git worktree list", noteMy: "Main branch ကို သီးခြား working directory တွင် ဖွင့်၍ hotfix လုပ်ခြင်း" },
        { cmd: "git tag -a v1.0.0 -m 'Production release 1.0.0' && git push origin v1.0.0", noteMy: "Annotated release tag ဖန်တီးပြီး remote သို့ push လုပ်ခြင်း" },
      ],
      keyPointsMy: [
        "Use `git worktree` for parallel branch work without stashing.",
        "Always use annotated (`-a`) or signed (`-s`) tags for production releases.",
      ],
    },
    {
      id: "git-m6",
      code: "G.6",
      level: "Advanced",
      titleEn: "Git Security Hardening (Signing, Branch Protection & Secret Scrubbing)",
      titleMy: "SSH/GPG Commit Signing, Branch Protection Rules နှင့် Secret Leak Prevention/Rotation",
      summaryMy: "Git သည် supply-chain security ၏ ပထမဆုံးခံတပ်ဖြစ်သည်။ Unsigned commits, unreviewed pushes to `main`, နှင့် leaked API keys များကို စနစ်တကျ ပိတ်ဆို့ကာကွယ်ရမည်။",
      deepDiveMy: [
        "**SSH Commit & Tag Signing:** `git config --global gpg.format ssh`, `user.signingkey ~/.ssh/id_ed25519.pub`, `commit.gpgsign true` ဖွင့်ထားခြင်းဖြင့် commit author spoofing ကို ကာကွယ်နိုင်သည်။",
        "**Branch Protection Rules (`main`):** Direct push ပိတ်, PR approval ≥ 1, CI status checks pass, force-push & deletion block, နှင့် signed commits require ဖွင့်ထားရမည်။",
        "**Secret Leak Response:** Secret တစ်ခု `git push` ပါသွားပါက (1) **ချက်ချင်း credential revoke/rotate လုပ်ပါ** (history ဖျက်ရုံဖြင့် မလုံခြုံ!), (2) ထို့နောက် `git filter-repo --invert-paths` ဖြင့် history သန့်ရှင်းပြီး `gitleaks` pre-commit hook တပ်ဆင်ပါ။",
      ],
      commands: [
        { cmd: "git config --global gpg.format ssh && git config --global commit.gpgsign true", noteMy: "SSH key ဖြင့် commit တိုင်းကို အလိုအလျောက် cryptographic sign လုပ်ခြင်း" },
        { cmd: "git log --show-signature -n 5", noteMy: "Commits များ၏ cryptographic signature မှန်ကန်မှု စစ်ဆေးခြင်း" },
      ],
      warningMy: "Deleting a leaked AWS key or password in a new commit does NOT remove it from Git history — attackers scan public/private git blobs continuously. ALWAYS revoke/rotate the leaked credential FIRST!",
      beyondMy: "Enterprise SRE teams enforce `CODEOWNERS` on `.github/workflows/`, `terraform/`, and `k8s/` directories so security-critical infrastructure changes require senior platform review.",
      keyPointsMy: [
        "Enable SSH/GPG commit signing and enforce branch protection + CODEOWNERS on `main`.",
        "If a secret is pushed to Git, consider it permanently compromised: revoke & rotate immediately.",
      ],
    },
  ],
  traces: [
    {
      id: "trace.git.objects",
      command: "git cat-file -t HEAD && git cat-file -p HEAD",
      sectionRef: "G.1",
      steps: [
        {
          layer: "user",
          whatMy: "`git cat-file` သည် `.git/objects/` ထဲမှ zlib-compressed commit object ကို ဖတ်၍ root `tree` hash နှင့် `parent` commit hash ကို ပြသသည်။",
          whyMy: "Git သည် content-addressed object database ဖြစ်ကြောင်း တိုက်ရိုက်မြင်ရန်။",
          verifyWith: "git cat-file -t HEAD",
          beyondBook: false,
        },
      ],
    },
    {
      id: "trace.git.reflog",
      command: "git reflog -n 5 && git reset --hard HEAD@{1}",
      sectionRef: "G.3",
      steps: [
        {
          layer: "user",
          whatMy: "`git reflog` သည် `.git/logs/HEAD` မှ local pointer history ကို ဖတ်၍ `reset --hard` လုပ်မိသော orphaned commit hash ကို ပြန်ညွှန်ပေးသည်။",
          whyMy: "Accidentally reset/deleted commits များကို zero data loss ဖြင့် ပြန်ကယ်နိုင်ရန်။",
          verifyWith: "git reflog -n 5",
          beyondBook: false,
        },
      ],
    },
  ],
  labs: [
    {
      id: "LG.1",
      titleMy: "Inspecting .git/objects (Commit -> Tree -> Blob Internals)",
      sectionRefs: ["G.1"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LG.1.1",
          titleMy: "Temp Repo ဖန်တီးပြီး HEAD Commit မှ Tree နှင့် Blob Content ကို git cat-file ဖြင့် တိုက်ရိုက်ဖတ်ပါ",
          setup: "rm -rf /tmp/lt_git_obj && mkdir -p /tmp/lt_git_obj && cd /tmp/lt_git_obj && git init -q && git config user.name Lab && git config user.email lab@local && printf 'HELLO_BLOB\\n' > app.txt && git add app.txt && git commit -qm 'init'",
          command: "cd /tmp/lt_git_obj && TREE=$(git cat-file -p HEAD | awk '/^tree /{print $2}') && BLOB=$(git cat-file -p \"$TREE\" | awk '{print $3}') && echo \"TYPE=$(git cat-file -t \"$BLOB\") CONTENT=$(git cat-file -p \"$BLOB\")\"",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "`HEAD` commit ထဲမှ `tree` hash → `blob` hash ကို လိုက်ဖတ်လိုက်လျှင် `TYPE=blob CONTENT=HELLO_BLOB` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "TYPE=blob CONTENT=HELLO_BLOB", hintMy: "Blob object ထဲတွင် app.txt ၏ content ရှိရမည်။" }],
          traceId: "trace.git.objects",
          animation: { scene: "PathLookup", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_git_obj"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LG.2",
      titleMy: "Recovering a 'Lost' Commit After git reset --hard via git reflog",
      sectionRefs: ["G.2", "G.3"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LG.2.1",
          titleMy: "reset --hard မှားလုပ်၍ ပျောက်သွားသော Important Feature Commit ကို git reflog ဖြင့် ပြန်ကယ်ပါ",
          setup: "rm -rf /tmp/lt_git_ref && mkdir -p /tmp/lt_git_ref && cd /tmp/lt_git_ref && git init -q && git config user.name Lab && git config user.email lab@local && echo v1 > f.txt && git add . && git commit -qm 'c1' && echo CRITICAL_FIX > f.txt && git add . && git commit -qm 'critical-fix' && git reset --hard HEAD~1 >/dev/null",
          command: "cd /tmp/lt_git_ref && LOST=$(git reflog --format='%h %gs' | awk '/commit: critical-fix/{print $1; exit}') && git reset --hard \"$LOST\" >/dev/null && cat f.txt",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "`git reset --hard HEAD~1` ပြီးနောက် `f.txt` သည် `v1` ဖြစ်နေသော်လည်း `git reflog` မှ `critical-fix` commit hash ကို ရှာ၍ ပြန်ကယ်နိုင်မည်လား။",
          expect: [{ kind: "contains", value: "CRITICAL_FIX", hintMy: "Reflog recovery ပြီးနောက် f.txt ထဲ CRITICAL_FIX ပြန်ရောက်ရမည်။" }],
          traceId: "trace.git.reflog",
          animation: { scene: "PathLookup", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_git_ref"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LG.3",
      titleMy: "Resolving a Real 3-Way Merge Conflict Cleanly",
      sectionRefs: ["G.3"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LG.3.1",
          titleMy: "Main နှင့် Feature Branch ကြား Merge Conflict ကို ဖြေရှင်းပြီး Merge Commit ပြီးမြောက်အောင် လုပ်ပါ",
          setup: "rm -rf /tmp/lt_git_mc && mkdir -p /tmp/lt_git_mc && cd /tmp/lt_git_mc && git init -q -b main && git config user.name Lab && git config user.email lab@local && echo 'PORT=80' > cfg.env && git add . && git commit -qm 'base' && git checkout -qb feat && echo 'PORT=8443' > cfg.env && git commit -qam 'feat-tls' && git checkout -q main && echo 'PORT=8080' > cfg.env && git commit -qam 'main-http' && (git merge feat || true)",
          command: "cd /tmp/lt_git_mc && echo 'PORT=8443' > cfg.env && git add cfg.env && git commit --no-edit -q && git log --oneline --merges -n 1 && cat cfg.env",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Conflict ကို `PORT=8443` ရွေးဖြေရှင်းပြီး `git add` + `git commit` လုပ်ပြီးနောက် merge commit နှင့် `PORT=8443` ရမည်လား။",
          expect: [{ kind: "contains", value: "PORT=8443", hintMy: "Resolved config တွင် PORT=8443 ရှိရမည်။" }],
          traceId: "trace.git.objects",
          animation: { scene: "PathLookup", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_git_mc"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LG.4",
      titleMy: "Automated Regression Hunting with git bisect run",
      sectionRefs: ["G.4"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LG.4.1",
          titleMy: "Commits 6 ခုကြားမှ Bug စထည့်မိသော Commit ကို git bisect run ဖြင့် အလိုအလျောက် ရှာဖွေပါ",
          setup: "rm -rf /tmp/lt_git_bi && mkdir -p /tmp/lt_git_bi && cd /tmp/lt_git_bi && git init -q && git config user.name Lab && git config user.email lab@local && echo OK > state && git add . && git commit -qm 'c1-good' && git tag v1 && echo OK > state && git commit --allow-empty -qm 'c2' && echo BROKEN > state && git commit -qam 'c3-bug-introduced' && echo BROKEN > state && git commit --allow-empty -qm 'c4' && echo BROKEN > state && git commit --allow-empty -qm 'c5'",
          command: "cd /tmp/lt_git_bi && git bisect start HEAD v1 >/dev/null && git bisect run grep -qx OK state | grep 'is the first bad commit' && git bisect reset >/dev/null",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "`git bisect run grep -qx OK state` သည် `c3-bug-introduced` ကို first bad commit အဖြစ် အလိုအလျောက် ထုတ်ပေးမည်လား။",
          expect: [{ kind: "contains", value: "is the first bad commit", hintMy: "git bisect သည် first bad commit ကို ရှာတွေ့ရမည်။" }],
          traceId: "trace.git.reflog",
          animation: { scene: "PathLookup", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_git_bi"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QG.1",
      type: "mcq",
      conceptIds: ["ch11.basics"],
      sectionRef: "G.1",
      promptMy: "Git ၏ `.git/objects/` database ထဲတွင် ဖိုင် content ကိုယ်တိုင်နှင့် directory/filename mapping တို့ကို မည်သည့် object types များအဖြစ် သိမ်းဆည်းသနည်း။",
      options: [
        "File content = Blob object, Directory/Filenames = Tree object, Snapshot + Parent = Commit object",
        "Line diffs များကို plain text ဖြင့်သာ သိမ်းသည်",
        "Branch တစ်ခုဖွင့်တိုင်း repository ဖိုင်အားလုံးကို copy ကူးသိမ်းသည်",
        "Filename ကို Blob object ထဲတွင် သိမ်းသည်"
      ],
      answer: "File content = Blob object, Directory/Filenames = Tree object, Snapshot + Parent = Commit object",
      explainMy: "Git သည် content-addressed object store ဖြစ်ပြီး Blob (content), Tree (names/modes), Commit (root tree + parent) ဟူ၍ သိမ်းသည်။",
      distractorWhyMy: {
        "Line diffs များကို plain text ဖြင့်သာ သိမ်းသည်": "Git သည် commit တိုင်းအတွက် full tree snapshots ကို သိမ်းသည် (packfiles တွင်သာ delta compress လုပ်)။",
        "Branch တစ်ခုဖွင့်တိုင်း repository ဖိုင်အားလုံးကို copy ကူးသိမ်းသည်": "Branch သည် 41-byte commit hash pointer မျှသာ ဖြစ်သည်။",
        "Filename ကို Blob object ထဲတွင် သိမ်းသည်": "Filename ကို Tree object ထဲတွင်သာ သိမ်းသည်။"
      },
      difficulty: "core",
    },
    {
      id: "QG.2",
      type: "mcq",
      conceptIds: ["ch11.basics"],
      sectionRef: "G.2",
      promptMy: "Push လုပ်ပြီးသား shared `main` branch ပေါ်မှ bad commit တစ်ခုကို teammate များ၏ history မပျက်စေဘဲ undo လုပ်ရန် အကောင်းဆုံး command မှာ အဘယ်နည်း။",
      options: [
        "git revert <sha>",
        "git reset --hard HEAD~1 && git push --force",
        "rm -rf .git",
        "git rebase -i HEAD~5"
      ],
      answer: "git revert <sha>",
      explainMy: "`git revert <sha>` သည် မူလ history ကို မဖျက်ဘဲ ပြောင်းပြန်ပြင်ဆင်သော commit အသစ် ထပ်တင်ပေးသဖြင့် shared branch တွင် 100% ဘေးကင်းသည်။",
      distractorWhyMy: {
        "git reset --hard HEAD~1 && git push --force": "Shared history ကို rewrite လုပ်ပစ်သဖြင့် teammate များ၏ repo များ diverged ဖြစ်ကုန်မည်။",
        "rm -rf .git": "Repository history တစ်ခုလုံး ပျက်သွားမည်။",
        "git rebase -i HEAD~5": "Public/shared commits များကို rebase မလုပ်ရ (Golden Rule)။"
      },
      difficulty: "core",
    },
    {
      id: "QG.3",
      type: "command-fill",
      conceptIds: ["ch11.basics"],
      sectionRef: "G.3",
      promptMy: "Local တွင် `git reset --hard` မှားလုပ်မိ၍ ပျောက်သွားသော commit hash ကို ပြန်ရှာရန် မည်သည့် Git command ကို run ရမည်နည်း။",
      answer: "git reflog",
      acceptableAnswers: ["git reflog", "git reflog -n 10"],
      explainMy: "`git reflog` သည် local `HEAD` ရွေ့လျားမှု history အားလုံးကို သိမ်းထားသဖြင့် orphaned commit hash ကို ရှာ၍ ပြန်ကယ်နိုင်သည်။",
      difficulty: "core",
    },
    {
      id: "QG.4",
      type: "mcq",
      conceptIds: ["ch11.basics"],
      sectionRef: "G.4",
      promptMy: "Commits 1,000 ခုကြားမှ automated test ကျရှုံးစေသော regression commit ကို O(log N) (~10 steps) ဖြင့် အလိုအလျောက် ရှာဖွေပေးသော command မှာ အဘယ်နည်း။",
      options: [
        "git bisect run ./test.sh",
        "git blame HEAD",
        "git gc --aggressive",
        "git stash pop"
      ],
      answer: "git bisect run ./test.sh",
      explainMy: "`git bisect` သည် good နှင့် bad commit ကြား binary search လုပ်ပေးပြီး `git bisect run` ဖြင့် script exit code အလိုက် အလိုအလျောက် ရှာနိုင်သည်။",
      distractorWhyMy: {
        "git blame HEAD": "ဖိုင်တစ်ခု၏ စာကြောင်းတိုင်းကို နောက်ဆုံးပြင်ခဲ့သူကိုသာ ပြသည်။",
        "git gc --aggressive": "Garbage collection & packfile compression သာ လုပ်သည်။",
        "git stash pop": "Stashed changes များကို ပြန်ထုတ်ခြင်းသာ ဖြစ်သည်။"
      },
      difficulty: "core",
    },
  ],
  mockExam: {
    id: "exam-git-1",
    code: "GIT-01",
    title: "Git Mock Exam — Internals, Conflict Resolution, Reflog Rescue & Bisect",
    durationMinutes: 60,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Git CLI)",
    overviewEn:
      "Blind performance-based Git certification exam. Solve 4 realistic production incidents: rescue an accidentally reset commit, resolve a 3-way merge conflict, cleanly cherry-pick a hotfix onto release without merging unfinished work, and locate a regression commit with git bisect.",
    tasks: [
      {
        id: "EG-T1",
        title: "Rescue Lost Production Commit via git reflog",
        points: 25,
        domain: "Git Recovery (G.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "In /var/tmp/git_exam_1, a developer accidentally ran `git reset --hard HEAD~1` wiping out the commit containing 'PROD_CONFIG_V2' in app.cfg. Recover that exact commit back onto the 'main' branch.",
        requirementsEn: [
          "Branch 'main' in /var/tmp/git_exam_1 points to the rescued commit",
          "/var/tmp/git_exam_1/app.cfg contains 'PROD_CONFIG_V2'",
        ],
        setupCmd:
          "rm -rf /var/tmp/git_exam_1 && mkdir -p /var/tmp/git_exam_1 && cd /var/tmp/git_exam_1 && git init -q -b main && git config user.name Exam && git config user.email exam@local && echo 'PROD_CONFIG_V1' > app.cfg && git add . && git commit -qm 'v1' && echo 'PROD_CONFIG_V2' > app.cfg && git commit -qam 'v2-prod' && git reset --hard HEAD~1 >/dev/null",
        gradeCmd:
          "cd /var/tmp/git_exam_1 && [ \"$(git branch --show-current)\" = 'main' ] && grep -qx 'PROD_CONFIG_V2' app.cfg && echo 'PASS: EG-T1 (25/25)' || echo 'FAIL: EG-T1'",
        solutionCmd:
          "cd /var/tmp/git_exam_1 && SHA=$(git reflog --format='%h %gs' | awk '/v2-prod/{print $1; exit}') && git reset --hard \"$SHA\"",
        cleanCmd: "rm -rf /var/tmp/git_exam_1",
      },
      {
        id: "EG-T2",
        title: "Resolve 3-Way Merge Conflict Keeping TLS Setting",
        points: 25,
        domain: "Branching & Merging (G.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "In /var/tmp/git_exam_2, merge branch 'feat/tls' into 'main'. Resolve the conflict in server.conf so that `TLS=true` is kept, no conflict markers remain, and the merge commit is completed cleanly.",
        requirementsEn: [
          "Current branch is 'main' with clean working tree",
          "server.conf contains 'TLS=true' and zero '<<<<<<<' markers",
          "HEAD is a merge commit (2 parents)",
        ],
        setupCmd:
          "rm -rf /var/tmp/git_exam_2 && mkdir -p /var/tmp/git_exam_2 && cd /var/tmp/git_exam_2 && git init -q -b main && git config user.name Exam && git config user.email exam@local && echo 'TLS=unset' > server.conf && git add . && git commit -qm 'init' && git checkout -qb feat/tls && echo 'TLS=true' > server.conf && git commit -qam 'enable-tls' && git checkout -q main && echo 'TLS=false' > server.conf && git commit -qam 'disable-tls'",
        gradeCmd:
          "cd /var/tmp/git_exam_2 && [ \"$(git branch --show-current)\" = 'main' ] && grep -qx 'TLS=true' server.conf && ! grep -q '<<<' server.conf && [ \"$(git rev-list --parents -n 1 HEAD | wc -w)\" -eq 3 ] && echo 'PASS: EG-T2 (25/25)' || echo 'FAIL: EG-T2'",
        solutionCmd:
          "cd /var/tmp/git_exam_2 && (git merge feat/tls || true) && echo 'TLS=true' > server.conf && git add server.conf && git commit --no-edit",
        cleanCmd: "rm -rf /var/tmp/git_exam_2",
      },
      {
        id: "EG-T3",
        title: "Cherry-Pick Single Security Hotfix onto release Branch",
        points: 25,
        domain: "History Manipulation (G.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "In /var/tmp/git_exam_3, branch 'dev' has two commits: 'wip-unstable' and 'sec-hotfix'. Apply ONLY 'sec-hotfix' onto branch 'release' without bringing in 'wip-unstable'.",
        requirementsEn: [
          "Branch 'release' contains security.txt ('PATCHED')",
          "Branch 'release' does NOT contain wip.txt",
        ],
        setupCmd:
          "rm -rf /var/tmp/git_exam_3 && mkdir -p /var/tmp/git_exam_3 && cd /var/tmp/git_exam_3 && git init -q -b release && git config user.name Exam && git config user.email exam@local && echo base > README && git add . && git commit -qm 'base' && git checkout -qb dev && echo WIP > wip.txt && git add . && git commit -qm 'wip-unstable' && echo PATCHED > security.txt && git add . && git commit -qm 'sec-hotfix' && git checkout -q release",
        gradeCmd:
          "cd /var/tmp/git_exam_3 && [ \"$(git branch --show-current)\" = 'release' ] && grep -qx 'PATCHED' security.txt && [ ! -e wip.txt ] && echo 'PASS: EG-T3 (25/25)' || echo 'FAIL: EG-T3'",
        solutionCmd:
          "cd /var/tmp/git_exam_3 && SHA=$(git log dev --grep='sec-hotfix' --format='%H' -n 1) && git cherry-pick \"$SHA\"",
        cleanCmd: "rm -rf /var/tmp/git_exam_3",
      },
      {
        id: "EG-T4",
        title: "Find Regression Commit with git bisect & Record Hash",
        points: 25,
        domain: "Debugging & Bisect (G.4)",
        risk: "modifies-files",
        ticketPromptEn:
          "In /var/tmp/git_exam_4, tag 'v1.0' passes `grep -qx GOOD status.txt`, while HEAD fails. Use git bisect to find the exact first bad commit, write its short hash (7 chars) to /var/tmp/git_exam_4_culprit.txt, and ensure the repo is reset back to HEAD.",
        requirementsEn: [
          "/var/tmp/git_exam_4_culprit.txt matches the short hash of the 'introduce-bug' commit",
          "Repository is not left in bisect state",
        ],
        setupCmd:
          "rm -rf /var/tmp/git_exam_4 /var/tmp/git_exam_4_culprit.txt && mkdir -p /var/tmp/git_exam_4 && cd /var/tmp/git_exam_4 && git init -q -b main && git config user.name Exam && git config user.email exam@local && echo GOOD > status.txt && git add . && git commit -qm 'ok-1' && git tag v1.0 && git commit --allow-empty -qm 'ok-2' && echo BAD > status.txt && git commit -qam 'introduce-bug' && git commit --allow-empty -qm 'later-1'",
        gradeCmd:
          "cd /var/tmp/git_exam_4 && EXP=$(git log --grep='introduce-bug' --format='%h' -n 1) && [ \"$(cat /var/tmp/git_exam_4_culprit.txt 2>/dev/null)\" = \"$EXP\" ] && [ ! -f .git/BISECT_START ] && echo 'PASS: EG-T4 (25/25)' || echo 'FAIL: EG-T4'",
        solutionCmd:
          "cd /var/tmp/git_exam_4 && git bisect start HEAD v1.0 && git bisect run grep -qx GOOD status.txt && git rev-parse --short refs/bisect/bad > /var/tmp/git_exam_4_culprit.txt && git bisect reset",
        cleanCmd: "rm -rf /var/tmp/git_exam_4 /var/tmp/git_exam_4_culprit.txt",
      },
    ],
  },
};
