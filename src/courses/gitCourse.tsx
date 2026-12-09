import { lazy } from "react";
import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const GitCh01 = lazy(() => import("./git-book/g01.mdx"));
const GitCh02 = lazy(() => import("./git-book/g02.mdx"));
const GitCh03 = lazy(() => import("./git-book/g03.mdx"));
const GitCh04 = lazy(() => import("./git-book/g04.mdx"));
const GitCh05 = lazy(() => import("./git-book/g05.mdx"));
const GitCh06 = lazy(() => import("./git-book/g06.mdx"));
const GitCh07 = lazy(() => import("./git-book/g07.mdx"));
const GitCh08 = lazy(() => import("./git-book/g08.mdx"));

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
  titleMy: "Git 3-State Model, Undo, Branching/PRs, Conventional Commits, Reflog, Bisect, Internals နှင့် Security Hardening",
  referenceBook: "Pro Git (2nd Ed.) · Conventional Commits · GitHub Secure-Use · 2026 Curriculum (Tracks 1–21)",
  subtitleMy: "Git core & 3-state model မှစ၍ Undo toolbox, Merge/Rebase/Squash, GitHub Flow/GitFlow/Trunk-Based, Stash, Cherry-pick, Reflog forensic recovery, Bisect, Tags, Submodules/Worktrees, Git Internals နှင့် GPG/SSH Signing + Pre-Commit Secret Hooks အထိ 21 Tracks အပြည့်အစုံ။",
  modules: [
    {
      id: "git-m1",
      code: "G.1",
      contentMdx: GitCh01,
      level: "Beginner",
      titleEn: "Git Core, 3-State Model & Scripting Hygiene (Tracks 1 & 9)",
      titleMy: "Working Directory, Staging Index, Repository, `.gitignore` Secret Hygiene, `git diff`, `git log` & `git blame`",
      summaryMy: "Git ၏ နေ့စဉ် workflow တစ်ခုလုံးသည် **Working Directory**, **Staging Index** (`.git/index`), နှင့် **Repository** (`HEAD`) ဟူသော 3-state model အပေါ် အခြေခံသည်။ ပထမဆုံး commit မလုပ်မီ `.gitignore` ဖြင့် `.env` နှင့် private keys များ မဝင်အောင် ပိတ်ဆို့ရမည်။",
      diagram: () => <GitThreeTreesDiagram />,
      deepDiveMy: [
        "**First-Time Identity & 3 Config Scopes (*Pro Git* Ch 1.6):** `git config --list --show-origin` ဖြင့် config 3 ဆင့် (`--system` `/etc/gitconfig` → `--global` `~/.gitconfig` → `--local` `.git/config`) ကို စစ်ဆေးနိုင်ပြီး `user.name`, `user.email`, `init.defaultBranch main` သတ်မှတ်၍ `git init` ဖြင့် Repository အသစ်ဖန်တီးပါ။",
        "**4 File States & 3-State Daily Loop (*Pro Git* Ch 2.2):** Working directory ဖိုင်များသည် `Untracked → Unmodified → Modified → Staged` ဟူသော lifecycle ၄ ဆင့်ဖြတ်သန်းသည်။ ဖိုင်ပြင် → `git status -sb` စစ် → `git diff` ကြည့် → `git add -p` (atomic patch staging) ဖြင့် Staging Index ထဲထည့် → `git diff --staged` ပြန်စစ် → `git commit -m 'feat: ...'` ဖြင့် snapshot သိမ်းပါ။",
        "**History & Forensics:** `git log --oneline --graph --decorate` ဖြင့် branch topology ကို မြင်ကွင်းရှင်းရှင်း ကြည့်ပြီး၊ `git blame <file>` ဖြင့် ဖိုင်၏ စာကြောင်းတိုင်းကို ဘယ် commit/author က ဘယ်အချိန် ပြင်ခဲ့သလဲ ချက်ချင်း ခြေရာခံနိုင်သည်။",
        "**Bash / Scripting Hygiene (Track 9):** သင့် Linux admin scripts များ (`backup.sh`, `check.sh`) ကို server ပေါ်မှာ ဒီအတိုင်း မထားဘဲ Git Repository အောက်တွင် **Conventional Commits** ဖြင့် version control လုပ်ထားပါ။",
      ],
      commands: [
        { cmd: "git status -sb && git diff --staged", noteMy: "Short status နှင့် commit လုပ်တော့မည့် staged changes များကို စစ်ဆေးခြင်း" },
        { cmd: "git log --oneline --graph --decorate -n 15 && git blame -L 1,10 app.sh", noteMy: "Branch graph ကြည့်ခြင်းနှင့် စာကြောင်း 1–10 ကို နောက်ဆုံးပြင်ခဲ့သူ စစ်ဆေးခြင်း" },
      ],
      warningMy: "NEVER commit `.env`, API keys, `.pem`, or private SSH keys (`id_ed25519`)! Always add them to `.gitignore` BEFORE running `git add`.",
      beyondMy: "Security Evidence Contract (Track 1): `.env` ဖိုင်တစ်ခု ဖန်တီးပြီး `.gitignore` ထဲ `.env` ထည့်ကာ `git status --ignored` ဖြင့် Git က အမှန်တကယ် ignore လုပ်ကြောင်း verify လုပ်ပါ။",
      keyPointsMy: [
        "Master the 3-state model: Working Directory → Staging Index (`git add`) → Repository (`git commit`).",
        "Use `git log --oneline --graph` for topology and `git blame` for line-level audit.",
        "Secrets never enter Git: configure `.gitignore` before your first commit.",
      ],
    },
    {
      id: "git-m2",
      code: "G.2",
      contentMdx: GitCh02,
      level: "Beginner",
      titleEn: "The Undo Toolbox: Restore, Revert, Reset, Amend & Detached HEAD (Track 2)",
      titleMy: "`git restore`, `git revert` (Safe Shared Undo), `git reset` (soft/mixed/hard), `--amend` & Detached HEAD",
      summaryMy: "Git တွင် အမှားပြင်နည်း ၅ မျိုးရှိပြီး **local unpushed work** အတွက် `restore`/`reset`/`amend` သုံးကာ **shared/pushed history** အတွက် `git revert` ကိုသာ အမြဲသုံးရမည်။",
      deepDiveMy: [
        "**`git restore <file>` & `--staged`:** Working Directory ထဲမှ မသိမ်းချင်သော ပြင်ဆင်ချက်ကို ဖျက်ရန် `git restore <file>`, Staging Index မှ ပြန်ချရန် `git restore --staged <file>` သုံးပါ (legacy `git checkout` ထက် ပိုရှင်းသည်)။",
        "**`git revert <sha>` & Reverting a Merge Commit (*Pro Git* Ch 7.8):** History ကို မဖျက်ဘဲ bad commit ၏ ပြောင်းပြန်ပြင်ဆင်ချက်ကို commit အသစ်အဖြစ် ထပ်တင်ပေးသဖြင့် `main` ပေါ်တွင် 100% ဘေးကင်းသည်။ Merge commit ကို revert လုပ်လျှင် `git revert -m 1 <merge-sha>` ဖြင့် mainline parent (`1`) ကို သတ်မှတ်ပေးရပြီး၊ နောက်ပိုင်း ထို feature branch ကို ပြန် merge လိုပါက revert commit ကို အရင် revert ပြန်လုပ်ရမည်။",
        "**`git reset` 3 Modes (Local Only! — *Pro Git* Ch 7.7):** `--soft` (Step 1: HEAD pointer သာ ရွှေ့, staged ကျန်), `--mixed` (Step 1+2 default: HEAD + Index ပြန်ချ, working tree ကျန်), `--hard` (Step 1+2+3: HEAD + Index + Working Tree အားလုံး ဖျက်ချ!)။",
        "**Revision Selection (`~` vs `^` & Ranges — *Pro Git* Ch 7.1):** `HEAD~2` သည် first-parent အတိုင်း ၂ ဆင့်နောက်ဆုတ်ခြင်းဖြစ်ပြီး `HEAD^2` သည် merge commit ၏ **ဒုတိယ parent** ကို ညွှန်သည်။ `main..feat` သည် `feat` ထဲမှာသာ ရှိသော commits များကို ပြပြီး `main...feat` သည် နှစ်ဖက်လုံး၏ symmetric difference ကို ပြသည်။",
        "**`git commit --amend`:** နောက်ဆုံး unpushed commit ၏ message သို့ မေ့ကျန်ခဲ့သော ဖိုင်ကို ပြင်ထည့်နိုင်သည် (commit SHA အသစ်ဖြစ်သွား၍ pushed commit ကို မသုံးရ)။",
        "**Detached `HEAD`:** `git checkout <commit-sha>` လုပ်လိုက်လျှင် `HEAD` သည် branch အစား commit တစ်ခုကို တိုက်ရိုက်ညွှန်နေသည်။ ထိုနေရာမှ commits အသစ်များ မပျောက်စေရန် `git switch -c rescue-branch` ဖြင့် branch အသစ် ချက်ချင်းဖွဲ့ပါ။",
      ],
      commands: [
        { cmd: "git restore --staged app.txt && git restore app.txt", noteMy: "Staged ဖိုင်ကို unstage လုပ်ပြီး working directory ပြင်ဆင်ချက်ကို undo လုပ်ခြင်း" },
        { cmd: "git revert --no-edit <bad-commit-sha>", noteMy: "Shared branch history မပျက်စေဘဲ auditable revert commit အသစ်တင်ခြင်း" },
        { cmd: "git switch -c saved-work", noteMy: "Detached HEAD state တွင် လုပ်ထားသော commits များကို branch အသစ်ဖြင့် သိမ်းဆည်းခြင်း" },
      ],
      warningMy: "NEVER run `git reset --hard` + `git push --force` on shared branches (`main`, `develop`) — use `git revert` so teammates' histories never diverge!",
      keyPointsMy: [
        "Shared history → always `git revert` (auditable, non-destructive).",
        "Local unpushed history → `git restore`, `git commit --amend`, or `git reset`.",
        "Detached HEAD is not broken — run `git switch -c <branch>` to save work.",
      ],
    },
    {
      id: "git-m3",
      code: "G.3",
      contentMdx: GitCh03,
      level: "Intermediate",
      titleEn: "Branching, Merging, Conflict Resolution & Rebase vs Squash (Tracks 3, 4 & 18)",
      titleMy: "Fast-Forward vs 3-Way Merge, Conflict Resolution (`diff3`, `--ours`/`--theirs`, `rerere`) & Merge vs Rebase vs Squash",
      summaryMy: "Branch ၂ ခု ပေါင်းစပ်ရာတွင် Fast-Forward, 3-Way Merge, Rebase, နှင့် Squash တို့၏ trade-offs ကို နားလည်ပြီး၊ merge conflict တက်လာလျှင် တိကျစွာ ဖြေရှင်းနိုင်ရမည်။",
      diagram: () => <GitRebaseVsMergeDiagram />,
      deepDiveMy: [
        "**Fast-Forward vs 3-Way Merge:** Base branch (`main`) တွင် commit အသစ်မရှိလျှင် Git က pointer ကို ရှေ့တိုးရုံ (Fast-Forward) လုပ်သည်။ နှစ်ဖက်လုံး commit အသစ်ရှိလျှင် common ancestor (`merge-base`) ကို ရှာ၍ 3-way merge commit ဖန်တီးသည်။",
        "**Merge Conflict Resolution, `diff3` & `--abort` (*Pro Git* Ch 7.8):** Conflict တွင် `<<<<<<< HEAD`, `=======`, `>>>>>>> branch` markers များကို ရှင်းပြီး `git add <file> && git commit` လုပ်ရသည်။ `git config --global merge.conflictstyle diff3` (သို့ conflict ဖြစ်နေစဉ် `git checkout --conflict=diff3 <file>`) ဖြင့် `||||||| base` (common ancestor) ကို မြင်နိုင်ပြီး၊ merge မှားသွားပါက `git merge --abort` ဖြင့် ဘေးကင်းစွာ နောက်ပြန်ဆုတ်နိုင်သည်။",
        "**`--ours` / `--theirs` & `rerere`:** Conflict ဖိုင်တစ်ခုလုံးကို ကိုယ့်ဘက် သို့ တစ်ဖက်ဘက် ယူလိုလျှင် `git checkout --ours <file>` / `--theirs <file>` သုံးနိုင်သည်။ `rerere` (Reuse Recorded Resolution) သည် ထပ်တူ conflict များ၏ အဖြေကို မှတ်ထားပေးသည်။",
        "**Merge vs Rebase (`--onto`) vs Squash (*Pro Git* Ch 3.6):** **Merge** = full branch topology ထိန်းသိမ်း; **Rebase** (`git rebase -i main`, branch တစ်ခုအောက်မှ နောက်တစ်ခုသို့ ရွှေ့ရန် `git rebase --onto main old-base feat`) = personal feature branch ကို linear history ဖြစ်အောင် ရှင်းလင်း (Golden Rule: **never rebase shared/pushed branches!**); **Squash Merge** = PR တစ်ခုလုံးကို `main` ပေါ်တွင် clean single commit တစ်ခုတည်းအဖြစ် ပေါင်းထည့်သည်။",
      ],
      commands: [
        { cmd: "git config --global merge.conflictstyle diff3", noteMy: "Merge conflict များတွင် common ancestor (base) ကိုပါ မြင်ရအောင် diff3 ဖွင့်ခြင်း" },
        { cmd: "git push --force-with-lease origin feat/my-pr", noteMy: "Personal PR branch rebase ပြီးနောက် safe force-push လုပ်ခြင်း" },
      ],
      warningMy: "Golden Rule of Rebase: NEVER rebase commits already pushed to a shared branch! Always prefer `--force-with-lease` over raw `--force`.",
      keyPointsMy: [
        "Enable `merge.conflictstyle diff3` to always see the common ancestor during conflicts.",
        "Merge preserves history; Squash keeps `main` clean; Rebase linearizes unpushed local branches.",
      ],
    },
    {
      id: "git-m4",
      code: "G.4",
      contentMdx: GitCh04,
      level: "Intermediate",
      titleEn: "Remotes, GitHub Flow, Conventional Commits & Branching Strategies (Tracks 5, 6 & 7)",
      titleMy: "`fetch` vs `pull`, Forks/Upstream, Pull Request Reviews, Conventional Commits & GitHub Flow vs GitFlow vs Trunk-Based",
      summaryMy: "Team environment တွင် Git ကို ကျွမ်းကျင်စွာ သုံးခြင်းဆိုသည်မှာ clean **Conventional Commits**, small scoped **Pull Request** များ, နှင့် team scale အလိုက် မှန်ကန်သော branching strategy ရွေးချယ်ခြင်းဖြစ်သည်။",
      deepDiveMy: [
        "**`git fetch` vs `git pull` & Refspecs (*Pro Git* Ch 10.5):** `git fetch origin` သည် `.git/config` ထဲရှိ refspec (`+refs/heads/*:refs/remotes/origin/*` — `+` သည် non-fast-forward update ခွင့်ပြု) အတိုင်း remote commits များကို download ယူရုံသာဖြစ်ပြီး working tree ကို မထိပါ။ `git pull` = `fetch` + `merge` (သို့ `pull --ff-only` / `pull --rebase`)။ Remote branch ဖျက်ရန် `git push origin --delete <branch>` သုံးပါ။",
        "**Forks & Upstream Remotes:** Open-source / restricted repo တွင် Fork လုပ်ပြီး `git remote add upstream <original-url>` ချိတ်၍ `git fetch upstream && git rebase upstream/main` ဖြင့် sync ထားပါ။",
        "**Conventional Commits & Atomic PRs (Track 6):** `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:` prefixes သုံး၍ logical change တစ်ခုလျှင် commit တစ်ခု (atomic) နှင့် reviewer 10 မိနစ်အတွင်း ဖတ်နိုင်သော small scoped PRs (< 300 lines) တင်ပါ။",
        "**Branching Strategies (Track 7):** **GitHub Flow** (short-lived feature branches → PR → `main` deploy, web/SaaS teams အတွက် အကောင်းဆုံး), **Trunk-Based Development** (tiny PRs + Feature Flags, elite DORA CI/CD teams), **GitFlow** (`main`/`develop`/`release`/`hotfix`, versioned packaged software များအတွက်သာ — web apps တွင် heavy ဖြစ်သည်)။",
      ],
      commands: [
        { cmd: "git fetch origin && git pull --ff-only origin main", noteMy: "Remote changes ကို safe fast-forward ဖြင့်သာ sync လုပ်ခြင်း" },
        { cmd: "git remote -v && git remote add upstream https://github.com/org/repo.git", noteMy: "Forked repo တွင် upstream remote ချိတ်ဆက်ခြင်း" },
      ],
      beyondMy: "Security dimension (Track 5): Pull Request code review သည် least-privilege merge control ဖြစ်ပြီး single-person bypass ကို တားဆီးပေးသည်။",
      keyPointsMy: [
        "Prefer `git fetch` + inspect (or `git pull --ff-only`) over blind `git pull`.",
        "Write atomic Conventional Commits (`feat:`, `fix:`, `chore:`) and keep PRs small and reviewable.",
        "Choose GitHub Flow or Trunk-Based for continuous delivery; reserve GitFlow for multi-version releases.",
      ],
    },
    {
      id: "git-m5",
      code: "G.5",
      contentMdx: GitCh05,
      level: "Intermediate",
      titleEn: "Power Recovery & Debugging: Stash, Cherry-Pick, Reflog & Bisect (Tracks 10–13)",
      titleMy: "`git stash`, `git cherry-pick -x`, `git reflog` Forensic Recovery & `git bisect run`",
      summaryMy: "Senior/Skilled Engineer နှင့် Beginner ကို ခွဲခြားပေးသော tools ၄ ခု — broken repo ကို re-clone မလုပ်ဘဲ `reflog` ဖြင့် ပြန်ကယ်နိုင်ပြီး `bisect` ဖြင့် regression bug ကို မိနစ်ပိုင်းအတွင်း ရှာနိုင်ရမည်။",
      diagram: () => <GitBisectDiagram />,
      deepDiveMy: [
        "**`git stash` (Track 10):** မပြီးသေးသော edits များကို ခေတ္တသိမ်းရန် `git stash push -m 'wip'`, စစ်ရန် `git stash list` & `git stash show -p`, ပြန်ထုတ်ရန် `git stash pop` (သို့ `apply` + `drop`), သီးခြား branch ခွဲထုတ်ရန် `git stash branch <name>`။ **Security:** Stash ထဲတွင် temporary credentials/secrets မေ့ကျန်မနေစေရန် အမြဲ `stash show -p` စစ်ပါ။",
        "**`git cherry-pick -x <sha>` (Track 11):** Hotfix commit တစ်ခု (သို့ range `A..B`) ကို အခြား branch ပေါ် ကူးတင်ပေးသည်။ `-x` flag သည် `(cherry picked from commit <sha>)` audit trail ကို commit message ထဲ ထည့်ပေးပြီး `--no-commit` ဖြင့် commit မလုပ်မီ ပြန်စစ်နိုင်သည်။",
        "**`git reflog` Forensic Recovery (Track 12):** Local `HEAD` ရွေ့လျားမှုတိုင်းကို `.git/logs/HEAD` တွင် ရက် ၃၀–၉၀ (`reflog expire` မဖြစ်မချင်း) သိမ်းထားသည်။ `reset --hard` သို့ branch ဖျက်မိလျှင် `git reflog` မှ hash ရှာ၍ `git switch -c rescued <sha>` (သို့ `ORIG_HEAD`) ဖြင့် ပြန်ကယ်နိုင်သည်။",
        "**`git bisect run <script>` & Code Forensics (*Pro Git* Ch 7.5 & 7.3):** Good commit နှင့် Bad commit ကြား commit 1,000 ရှိလျှင်ပင် O(log N) (~10 steps) ဖြင့် exit code `0` (good) vs `1` (bad) စစ်၍ regression commit ကို ရှာပေးသည်။ သီးခြား string/regex တစ်ခု ဘယ် commit မှာ ထည့်/ဖျက်သွားလဲ ရှာရန် **Pickaxe** `git log -S '<string>'` (သို့ `-G '<regex>'`) နှင့် line-range history `git log -L 10,25:app.go` ကို သုံးပါ။ Untracked ဖိုင်များ ရှင်းလျှင် `git clean -nd` (dry-run) အရင်စစ်ပြီးမှ `-fd` run ပါ။",
      ],
      commands: [
        { cmd: "git stash push -m 'wip-auth' && git stash show -p stash@{0}", noteMy: "Uncommitted work ကို message ဖြင့် stash လုပ်ပြီး contents စစ်ဆေးခြင်း" },
        { cmd: "git cherry-pick -x <hotfix-sha>", noteMy: "Hotfix commit ကို origin audit trail (-x) ပါဝင်အောင် release branch သို့ ကူးတင်ခြင်း" },
        { cmd: "git reflog -n 10 && git switch -c rescue HEAD@{1}", noteMy: "Reset/delete မှားလုပ်မိသော commit ကို reflog မှ ပြန်ကယ်ခြင်း" },
        { cmd: "git bisect start HEAD v1.0 && git bisect run ./verify.sh && git bisect reset", noteMy: "Automated binary search ဖြင့် bug စထည့်မိသော commit ရှာဖွေခြင်း" },
      ],
      keyPointsMy: [
        "Inspect stashes with `git stash show -p` and never forget plaintext secrets in a stash.",
        "Use `git cherry-pick -x` to preserve audit origin on release hotfixes.",
        "Committed local work is almost never lost — `git reflog` and `ORIG_HEAD` are your forensic net.",
      ],
    },
    {
      id: "git-m6",
      code: "G.6",
      contentMdx: GitCh06,
      level: "Advanced",
      titleEn: "Tagging, Worktrees, Submodules & .gitattributes / LFS (Tracks 15, 16, 17 & 20)",
      titleMy: "Annotated & Signed Tags (`git tag -s`, `git describe`), `git worktree`, Submodules & `.gitattributes` / Git LFS",
      summaryMy: "Production releases များကို cryptographic signed tags ဖြင့် အမှတ်အသားပြုခြင်း၊ `git worktree` ဖြင့် multi-branch parallel အလုပ်လုပ်ခြင်း၊ နှင့် `.gitattributes` / Submodules ၏ conceptual rules များ။",
      deepDiveMy: [
        "**Annotated vs Lightweight & Signed Tags (Track 17):** Lightweight tag (`git tag v1.0`) သည် commit pointer သက်သက်သာဖြစ်သည်။ Production release အတွက် author/date/message/signature ပါသော **Annotated (`-a`) သို့ Signed (`-s`) tag** (`git tag -s v1.2.0 -m 'Release 1.2.0'`) ကိုသာ သုံးပြီး `git tag -v v1.2.0` ဖြင့် verify လုပ်ပါ။ `git describe --tags` သည် လက်ရှိ commit ကို နီးစပ်ရာ tag မှ offset ဖြင့် version string ထုတ်ပေးသည်။",
        "**`git worktree` (Track 16 — Conceptual):** `git worktree add ../hotfix-dir main` ဖြင့် repo ကို ထပ် clone မလုပ်ဘဲ branch ၂ ခုကို directory ၂ ခုတွင် တစ်ပြိုင်နက် ဖွင့်အလုပ်လုပ်နိုင်သည် (linked worktree metadata ကို `.git/worktrees/` တွင် သိမ်းသည်)။",
        "**Git Submodules (Track 15 — Conceptual):** အခြား repo ၏ exact commit SHA (gitlink) ကို ချိတ်သုံးနိုင်သည်။ **Security:** Relative URLs သုံးပါ၊ exact commit SHA ကို pin လုပ်ပါ၊ untrusted vendored code နှင့် secrets မပါကြောင်း audit လုပ်ပါ။",
        "**`.gitattributes` & Git LFS (Track 20 — Conceptual):** `* text=auto` ဖြင့် Windows (`CRLF`) vs Linux (`LF`) line-ending conflicts များကို တားဆီးပြီး၊ binary/media ဖိုင်ကြီးများအတွက် **Git LFS** pointer rules သတ်မှတ်နိုင်သည်။",
      ],
      commands: [
        { cmd: "git tag -a v1.0.0 -m 'Production release 1.0.0' && git describe --tags", noteMy: "Annotated release tag ဖန်တီးပြီး identifiable version string စစ်ဆေးခြင်း" },
        { cmd: "git worktree add ../repo-hotfix main && git worktree list", noteMy: "Main branch ကို သီးခြား directory တွင် ဖွင့်၍ hotfix လုပ်ခြင်း" },
      ],
      keyPointsMy: [
        "Always use annotated (`-a`) or cryptographically signed (`-s`) tags for production releases.",
        "Use `git worktree` for parallel branch work without messy stashing.",
        "Configure `* text=auto` in `.gitattributes` and use Git LFS for large binaries.",
      ],
    },
    {
      id: "git-m7",
      code: "G.7",
      contentMdx: GitCh07,
      level: "Advanced",
      titleEn: "Git Internals: Object Store, Plumbing, Packfiles & Merge Algorithms (Track 21)",
      titleMy: "`.git/objects` (Blob, Tree, Commit, Tag), Plumbing Commands, `merge-base`, `ort` vs `recursive` & Packfiles/GC",
      summaryMy: "Git သည် line diffs များကို သိမ်းသော VCS မဟုတ်ဘဲ content-addressed key-value database (`.git/objects`) ဖြစ်သည်။ Internals ကို နားလည်ခြင်းဖြင့် corrupted/broken repo ကို repair လုပ်နိုင်သည်။",
      diagram: () => <GitObjectsDiagram />,
      deepDiveMy: [
        "**4 Object Types & Storage Header (*Pro Git* Ch 10.2):** Object တိုင်းကို `<type> <byte-size>\\0<content>` ဟူသော header ဖြင့် SHA hash တွက်ပြီး ပထမ hex 2 လုံးကို subdirectory၊ ကျန် 38 လုံးကို filename (`.git/objects/ab/cdef...`) အဖြစ် zlib compress လုပ်သိမ်းသည်။ **Blob** (content only — no filename), **Tree** (mode `100644`/`100755`, type, SHA, filename), **Commit** (root tree + parent(s) + author/committer + message → immutable **DAG**), **Tag** (annotated tag object)။",
        "**Plumbing vs Porcelain:** နေ့စဉ် commands (`add`, `commit`, `status`) သည် *porcelain* ဖြစ်ပြီး အောက်ခြေ object store ကို တိုက်ရိုက်ကိုင်တွယ်သော `git cat-file`, `git hash-object`, `git mktree`, `git write-tree`, `git commit-tree` တို့သည် *plumbing* ဖြစ်သည်။",
        "**Refs & Special Refs:** Branches = `refs/heads/*` (41-byte SHA file), Tags = `refs/tags/*`, `HEAD` = symref (`ref: refs/heads/main`), special refs = `ORIG_HEAD`, `FETCH_HEAD`, `MERGE_HEAD`။",
        "**Merge Algorithms & Reverse-Delta Packfiles (*Pro Git* Ch 10.4):** `git merge-base A B` သည် 3-way merge ၏ common ancestor ကို ရှာပေးသည်။ Git 2.33+ တွင် **`ort`** algorithm သည် legacy `recursive` နေရာတွင် default ဖြစ်လာသည်။ `git gc` သည် loose objects များကို **Packfile** (`.pack` + `.idx`) အဖြစ် ချုံ့သိမ်းရာတွင် checkout မြန်စေရန် **newest version ကို အပြည့်ထားပြီး older versions များကို reverse delta** အဖြစ် သိမ်းသည်။ `git fsck --lost-found` ဖြင့် dangling commits များကို ရှာနိုင်သည်။",
      ],
      commands: [
        { cmd: "git cat-file -t HEAD && git cat-file -p HEAD", noteMy: "HEAD commit object ၏ type နှင့် raw tree/parent/author content ကို ဖတ်ခြင်း" },
        { cmd: "git merge-base main HEAD && git fsck --lost-found", noteMy: "Common ancestor ရှာခြင်းနှင့် dangling/unreachable objects များ စစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Git stores snapshots (`Commit → Tree → Blob`) addressed by content SHA hash, not line diffs.",
        "Branches are cheap 41-byte pointers in `.git/refs/heads/`; `HEAD` is a symbolic ref.",
        "`git gc` compacts loose objects into delta-compressed Packfiles; `git fsck --lost-found` locates dangling commits.",
      ],
    },
    {
      id: "git-m8",
      code: "G.8",
      contentMdx: GitCh08,
      level: "Advanced",
      titleEn: "Git Security Hardening: Signing, Branch Protection, Hooks & Secret Scrubbing (Tracks 8, 14 & 19)",
      titleMy: "GPG/SSH Commit & Tag Signing, Branch Protection, `CODEOWNERS`, Client/Server Hooks & Secret Leak Response",
      summaryMy: "Git သည် software supply-chain security ၏ ပထမဆုံးခံတပ်ဖြစ်သည်။ Unsigned commits, unreviewed pushes to `main`, untrusted hooks, နှင့် leaked API keys များကို စနစ်တကျ ပိတ်ဆို့ကာကွယ်ရမည်။",
      deepDiveMy: [
        "**GPG & SSH Commit/Tag Signing (Track 14):** `git commit -S` / `git tag -s` ဖြင့် commits နှင့် release tags များကို cryptographically sign လုပ်ပြီး `git verify-commit HEAD`, `git log --show-signature` ဖြင့် authenticity စစ်ဆေးပါ (GPG သို့ `gpg.format ssh` ဖြင့် ed25519 key သုံးနိုင်သည်)။",
        "**Branch Protection & `CODEOWNERS` (Track 8):** `main` branch တွင် direct push ပိတ်, PR review ≥ 1, required CI status checks, force-push & delete block, signed commits require ဖွင့်ပြီး `.github/workflows/`, `terraform/`, `k8s/` အတွက် `CODEOWNERS` သတ်မှတ်ပါ။",
        "**Client vs Server-Side Hooks (*Pro Git* Ch 8.3):** Client hooks (`.git/hooks/pre-commit`, `pre-commit` framework) သည် AWS keys (`AKIA...`) တွေ့လျှင် `exit 1` ဖြင့် local commit ကို block ပေးသော်လည်း `--no-verify` ဖြင့် ကျော်နိုင်သည်။ ထို့ကြောင့် server-side hooks ၃ မျိုး (**`pre-receive`** = push တစ်ခုလုံးကို reject နိုင်, **`update`** = branch တစ်ခုချင်းစီ policy စစ်နိုင်, **`post-receive`** = push ပြီးနောက် CI/alert trigger) သို့ CI/Branch Protection ဖြင့် အမြဲ enforce လုပ်ပါ။ **Security:** Untrusted repo ၏ `.git/hooks/` သို့ `pre-commit` config ကို မစစ်ဘဲ ဘယ်တော့မှ မ run ပါနှင့်!",
        "**Secret Leak Incident Response:** Secret တစ်ခု `git push` ပါသွားပါက (1) **ချက်ချင်း credential revoke/rotate လုပ်ပါ** (history ဖျက်ရုံဖြင့် မလုံခြုံ!), (2) ထို့နောက် `git filter-repo --invert-paths` ဖြင့် history သန့်ရှင်းပြီး `gitleaks` / GitHub Secret Scanning ဖွင့်ပါ။",
      ],
      commands: [
        { cmd: "git config --global gpg.format ssh && git config --global commit.gpgsign true && git log --show-signature -n 3", noteMy: "SSH key ဖြင့် auto commit signing ဖွင့်ပြီး signature စစ်ဆေးခြင်း" },
        { cmd: "git verify-commit HEAD", noteMy: "HEAD commit ၏ cryptographic signature မှန်ကန်မှု verify လုပ်ခြင်း" },
      ],
      warningMy: "Deleting a leaked AWS key in a new commit does NOT erase it from Git history — ALWAYS revoke and rotate the leaked credential FIRST!",
      beyondMy: "Security Evidence Contract: Write a `.git/hooks/pre-commit` hook that scans staged diffs for `AKIA[0-9A-Z]{16}` and test that committing a fake AWS key exits 1 (blocked).",
      keyPointsMy: [
        "Sign commits (`git commit -S`) and release tags (`git tag -s`), and verify with `git verify-commit`.",
        "Enforce branch protection + `CODEOWNERS` + CI secret scanning (local hooks can be bypassed with `--no-verify`).",
        "Leaked secret in Git = immediately revoke & rotate first, then scrub history.",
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
          gate: {
            validator: "contains:TYPE=blob CONTENT=HELLO_BLOB",
            failHintMy: "Blob object ထဲတွင် app.txt ၏ content ရှိရမည်။",
            passTraceMy: "Gate pass — `git cat-file` သည် `.git/objects/` ထဲမှ zlib-compressed commit object ကို ဖတ်၍ root `tree` hash နှင့် `parent` commit hash ကို ပြသသည်။",
          },
          traceId: "trace.git.objects",
          animation: { scene: "GitCommitGraph2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_git_obj"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LG.2",
      titleMy: "Recovering a 'Lost' Commit After git reset --hard via git reflog",
      sectionRefs: ["G.2", "G.5"],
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
          gate: {
            validator: "contains:CRITICAL_FIX",
            failHintMy: "Reflog recovery ပြီးနောက် f.txt ထဲ CRITICAL_FIX ပြန်ရောက်ရမည်။",
            passTraceMy: "Gate pass — `git reflog` သည် `.git/logs/HEAD` မှ local pointer history ကို ဖတ်၍ `reset --hard` လုပ်မိသော orphaned commit hash ကို ပြန်ညွှန်ပေးသည်။",
          },
          traceId: "trace.git.reflog",
          animation: { scene: "GitCommitGraph2D", phases: ["shell-parse", "state-diff", "evidence"] },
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
          gate: {
            validator: "contains:PORT=8443",
            failHintMy: "Resolved config တွင် PORT=8443 ရှိရမည်။",
            passTraceMy: "Gate pass — `git cat-file` သည် `.git/objects/` ထဲမှ zlib-compressed commit object ကို ဖတ်၍ root `tree` hash နှင့် `parent` commit hash ကို ပြသသည်။",
          },
          traceId: "trace.git.objects",
          animation: { scene: "GitCommitGraph2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_git_mc"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LG.4",
      titleMy: "Automated Regression Hunting with git bisect run",
      sectionRefs: ["G.5"],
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
          gate: {
            validator: "contains:is the first bad commit",
            failHintMy: "git bisect သည် first bad commit ကို ရှာတွေ့ရမည်။",
            passTraceMy: "Gate pass — `git reflog` သည် `.git/logs/HEAD` မှ local pointer history ကို ဖတ်၍ `reset --hard` လုပ်မိသော orphaned commit hash ကို ပြန်ညွှန်ပေးသည်။",
          },
          traceId: "trace.git.reflog",
          animation: { scene: "GitCommitGraph2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_git_bi"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LG.5",
      titleMy: "Pre-Commit Secret Scanning Hook (Block AWS Keys with Hard Exit 1)",
      sectionRefs: ["G.8"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LG.5.1",
          titleMy: "Staged Diff ထဲ AWS Access Key (AKIA...) ပါလျှင် Commit ကို Exit 1 ဖြင့် ပိတ်ဆို့သော Pre-Commit Hook တည်ဆောက်စမ်းသပ်ပါ",
          setup: "rm -rf /tmp/lt_git_hook && mkdir -p /tmp/lt_git_hook && cd /tmp/lt_git_hook && git init -q && git config user.name Lab && git config user.email lab@local",
          command: "cd /tmp/lt_git_hook && cat <<'EOF' > .git/hooks/pre-commit\n#!/bin/sh\nif git diff --cached | grep -qE 'AKIA[0-9A-Z]{16}'; then\n  echo 'BLOCKED_AWS_SECRET'\n  exit 1\nfi\nEOF\nchmod +x .git/hooks/pre-commit && echo 'KEY=AKIAIOSFODNN7EXAMPLE' > leak.env && git add leak.env && (! git commit -m 'test') && echo 'HOOK_ENFORCED'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Fake AWS key ကို commit လုပ်ကြည့်လျှင် pre-commit hook က `BLOCKED_AWS_SECRET` ပြပြီး commit ကို block (`HOOK_ENFORCED`) လုပ်မည်လား။",
          expect: [
            { kind: "contains", value: "BLOCKED_AWS_SECRET", hintMy: "Hook က staged diff ထဲက AKIA pattern ကို ဖမ်းမိရမည်။" },
            { kind: "contains", value: "HOOK_ENFORCED", hintMy: "Commit သည် non-zero exit code ဖြင့် ငြင်းပယ်ခံရမည်။" },
          ],
          gate: {
            validator: "contains:BLOCKED_AWS_SECRET;contains:HOOK_ENFORCED",
            failHintMy: "Hook က staged diff ထဲက AKIA pattern ကို ဖမ်းမိရမည်။",
            passTraceMy: "Gate pass — `git cat-file` သည် `.git/objects/` ထဲမှ zlib-compressed commit object ကို ဖတ်၍ root `tree` hash နှင့် `parent` commit hash ကို ပြသသည်။",
          },
          traceId: "trace.git.objects",
          animation: { scene: "GitCommitGraph2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_git_hook"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LG.6",
      titleMy: "Parallel Production Hotfix with `git worktree` (Zero Stash/Context Loss)",
      sectionRefs: ["G.6", "G.7"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LG.6.1",
          titleMy: "WIP feature branch ကို မထိဘဲ `git worktree add` ဖြင့် hotfix directory ခွဲထုတ်ပြီး commit + `git cat-file -t` စစ်ဆေး၍ worktree ပြန်ဖျက်ပါ",
          setup: "rm -rf /var/tmp/lt_git_wt /var/tmp/lt_git_wt_hotfix && mkdir -p /var/tmp/lt_git_wt && cd /var/tmp/lt_git_wt && git init -q -b main && git config user.name Lab && git config user.email lab@local && echo v1 > app.txt && git add . && git commit -qm 'init' && git checkout -qb feat && echo wip >> app.txt",
          command: "cd /var/tmp/lt_git_wt && git worktree add -q -b hotfix /var/tmp/lt_git_wt_hotfix main && (cd /var/tmp/lt_git_wt_hotfix && echo v1-patched > app.txt && git commit -qam 'hotfix' && git cat-file -t HEAD) && git worktree list && git worktree remove /var/tmp/lt_git_wt_hotfix && grep -q 'wip' /var/tmp/lt_git_wt/app.txt && echo 'GIT_WORKTREE_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Feature branch ထဲက `wip` edit မပျက်ဘဲ separate hotfix worktree တွင် `commit` object ဖန်တီးပြီး `GIT_WORKTREE_OK` ထွက်မည်လား။",
          expect: [
            { kind: "contains", value: "commit", hintMy: "`git cat-file -t HEAD` သည် `commit` ထွက်ရမည်။" },
            { kind: "contains", value: "GIT_WORKTREE_OK", hintMy: "Worktree remove ပြီးနောက် feature WIP ကျန်နေရမည်။" },
          ],
          gate: {
            validator: "contains:commit;contains:GIT_WORKTREE_OK",
            failHintMy: "`git cat-file -t HEAD` သည် `commit` ထွက်ရမည်။",
            passTraceMy: "Gate pass — `git cat-file` သည် `.git/objects/` ထဲမှ zlib-compressed commit object ကို ဖတ်၍ root `tree` hash နှင့် `parent` commit hash ကို ပြသသည်။",
          },
          traceId: "trace.git.objects",
          animation: { scene: "GitCommitGraph2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_git_wt /var/tmp/lt_git_wt_hotfix"],
          capturedOn: "Rocky Linux 9/10 (Git CLI)",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QG.1",
      type: "mcq",
      conceptIds: ["git.objects"],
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
      conceptIds: ["git.undo.revert"],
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
      conceptIds: ["git.recovery.reflog"],
      sectionRef: "G.5",
      promptMy: "Local တွင် `git reset --hard` မှားလုပ်မိ၍ ပျောက်သွားသော commit hash ကို ပြန်ရှာရန် မည်သည့် Git command ကို run ရမည်နည်း။",
      answer: "git reflog",
      acceptableAnswers: ["git reflog", "git reflog -n 10"],
      explainMy: "`git reflog` သည် local `HEAD` ရွေ့လျားမှု history အားလုံးကို သိမ်းထားသဖြင့် orphaned commit hash ကို ရှာ၍ ပြန်ကယ်နိုင်သည်။",
      difficulty: "core",
    },
    {
      id: "QG.4",
      type: "mcq",
      conceptIds: ["git.debug.bisect"],
      sectionRef: "G.5",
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
    {
      id: "QG.5",
      type: "mcq",
      conceptIds: ["git.security.secret-rotation"],
      sectionRef: "G.8",
      promptMy: "Developer တစ်ဦးသည် AWS Secret Access Key ကို GitHub repository သို့ မတော်တဆ `git push` လုပ်မိသွားသည်။ ပထမဆုံးနှင့် အရေးကြီးဆုံး လုပ်ရမည့် security action မှာ အဘယ်နည်း။",
      options: [
        "ထို AWS credential ကို ချက်ချင်း revoke/rotate လုပ်ပြီးမှ Git history ကို scrub လုပ်ခြင်း",
        "Key ကို ဖျက်ပြီး commit အသစ်တစ်ခု ထပ် push လိုက်ရုံသာ",
        "`.gitignore` ထဲ ဖိုင်အမည်ထည့်လိုက်ရုံသာ",
        "`git stash` လုပ်ထားလိုက်ခြင်း"
      ],
      answer: "ထို AWS credential ကို ချက်ချင်း revoke/rotate လုပ်ပြီးမှ Git history ကို scrub လုပ်ခြင်း",
      explainMy: "Git history ထဲ ဝင်သွားပြီးသား secret ကို automated bots များက စက္ကန့်ပိုင်းအတွင်း scan ဖမ်းနိုင်၍ compromised အဖြစ် သတ်မှတ်ကာ ချက်ချင်း revoke/rotate လုပ်ရမည်။",
      distractorWhyMy: {
        "Key ကို ဖျက်ပြီး commit အသစ်တစ်ခု ထပ် push လိုက်ရုံသာ": "Commit ဟောင်း၏ blob object ထဲတွင် key သည် ဆက်ရှိနေမည်။",
        "`.gitignore` ထဲ ဖိုင်အမည်ထည့်လိုက်ရုံသာ": "`.gitignore` သည် already-tracked ဖိုင်များနှင့် history ဟောင်းကို မဖျက်ပေးပါ။",
        "`git stash` လုပ်ထားလိုက်ခြင်း": "Remote ပေါ် ရောက်ပြီးသား secret ကို မဖျက်နိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QG.6",
      type: "mcq",
      conceptIds: ["git.security.hooks-enforcement"],
      sectionRef: "G.8",
      promptMy: "Local `.git/hooks/pre-commit` secret scanner ရှိနေသော်လည်း CI pipeline နှင့် server-side checks များတွင်ပါ အဘယ်ကြောင့် ထပ်မံ enforce လုပ်ရသနည်း။",
      options: [
        "Local client hooks များကို `git commit --no-verify` ဖြင့် အလွယ်တကူ ကျော်သွားနိုင်ပြီး clone လုပ်သူတိုင်းဆီ auto-install မဖြစ်သောကြောင့်",
        "Client hooks များသည် Linux ပေါ်တွင် မအလုပ်လုပ်သောကြောင့်",
        "CI runner သည် ပိုနှေးသောကြောင့်",
        "GitHub က pre-commit hooks ကို ဖျက်ပစ်သောကြောင့်"
      ],
      answer: "Local client hooks များကို `git commit --no-verify` ဖြင့် အလွယ်တကူ ကျော်သွားနိုင်ပြီး clone လုပ်သူတိုင်းဆီ auto-install မဖြစ်သောကြောင့်",
      explainMy: "Client hooks သည် fast developer feedback အတွက်သာဖြစ်ပြီး real security boundary ကို server-side branch protection + CI gates ဖြင့်သာ အာမခံနိုင်သည်။",
      distractorWhyMy: {
        "Client hooks များသည် Linux ပေါ်တွင် မအလုပ်လုပ်သောကြောင့်": "Linux တွင် ပုံမှန်အလုပ်လုပ်သည်။",
        "CI runner သည် ပိုနှေးသောကြောင့်": "Security enforcement reason ဖြစ်သည်။",
        "GitHub က pre-commit hooks ကို ဖျက်ပစ်သောကြောင့်": "`.git/hooks/` သည် repo ထဲ commit မပါဝင်သော local directory သာဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QG.7",
      type: "mcq",
      conceptIds: ["git.merge.diff3"],
      sectionRef: "G.3",
      promptMy: "`git config --global merge.conflictstyle diff3` ဖွင့်ထားခြင်း၏ အဓိက အကျိုးကျေးဇူးမှာ အဘယ်နည်း။",
      options: [
        "Merge conflict တွင် HEAD နှင့် incoming branch အပြင် common ancestor (base) ကိုပါ ပြပေး၍ ဘာပြောင်းသွားမှန်း တိကျစွာ သိနိုင်ခြင်း",
        "Merge conflicts အားလုံးကို အလိုအလျောက် ဖျက်ပစ်ပေးခြင်း",
        "Git repo size ကို 50% လျှော့ချပေးခြင်း",
        "Remote push ကို auto-sign လုပ်ပေးခြင်း"
      ],
      answer: "Merge conflict တွင် HEAD နှင့် incoming branch အပြင် common ancestor (base) ကိုပါ ပြပေး၍ ဘာပြောင်းသွားမှန်း တိကျစွာ သိနိုင်ခြင်း",
      explainMy: "`diff3` သည် `||||||| base` block ကို ထည့်ပြပေးသဖြင့် နှစ်ဖက်လုံးက မူလ code မှ ဘာတွေပြောင်းခဲ့မှန်း ရှင်းရှင်းလင်းလင်း မြင်ရသည်။",
      distractorWhyMy: {
        "Merge conflicts အားလုံးကို အလိုအလျောက် ဖျက်ပစ်ပေးခြင်း": "Manual resolution ကို ပိုတိကျစေရန် context ပြပေးခြင်းသာ ဖြစ်သည်။",
        "Git repo size ကို 50% လျှော့ချပေးခြင်း": "Storage compression နှင့် မဆိုင်ပါ။",
        "Remote push ကို auto-sign လုပ်ပေးခြင်း": "Commit signing နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QG.8",
      type: "mcq",
      conceptIds: ["git.history.cherry-pick"],
      sectionRef: "G.5",
      promptMy: "Release branch ပေါ်သို့ hotfix commit တစ်ခုကို `git cherry-pick -x <sha>` ဖြင့် ကူးတင်ရာတွင် `-x` flag ၏ တာဝန်မှာ အဘယ်နည်း။",
      options: [
        "Commit message ထဲတွင် `(cherry picked from commit <original-sha>)` ဟူသော audit trail ထည့်သွင်းပေးခြင်း",
        "Original branch ကို ဖျက်ပစ်ခြင်း",
        "Conflicts အားလုံးကို ignore လုပ်ခြင်း",
        "Signed GPG tag ဖန်တီးခြင်း"
      ],
      answer: "Commit message ထဲတွင် `(cherry picked from commit <original-sha>)` ဟူသော audit trail ထည့်သွင်းပေးခြင်း",
      explainMy: "Cherry-pick သည် commit SHA အသစ် ဖန်တီးသဖြင့် `-x` flag ဖြင့် မူလ source commit SHA ကို audit trail အဖြစ် မှတ်တမ်းတင်ထားနိုင်သည်။",
      distractorWhyMy: {
        "Original branch ကို ဖျက်ပစ်ခြင်း": "Original branch ကို မထိပါ။",
        "Conflicts အားလုံးကို ignore လုပ်ခြင်း": "Conflict ရှိလျှင် ပုံမှန်အတိုင်း pause ဖြစ်မည်။",
        "Signed GPG tag ဖန်တီးခြင်း": "Tag ဖန်တီးရန် `git tag -s` သုံးရသည်။"
      },
      difficulty: "core",
    },
    {
      id: "QG.9",
      type: "spot-the-bug",
      conceptIds: ["git.workflow.force-with-lease"],
      sectionRef: "G.4",
      promptMy: "Feature branch `feat/pay` ကို rebase လုပ်ပြီးနောက် `git push --force origin feat/pay` run လိုက်ရာ teammate တစ်ဦး လွန်ခဲ့သော ၂ မိနစ်က push ထားသော commit ကို မသိလိုက်ဘဲ ဖျက်ချမိသွားသည်။ မည်သည့် flag ကို သုံးခဲ့သင့်သနည်း။",
      options: [
        "`git push --force-with-lease` — local remote-tracking ref နှင့် remote server tip မကိုက်ညီလျှင် push ကို reject လုပ်၍ teammate ၏ commit ကို ကာကွယ်ပေးသည်",
        "`git push --all --delete`",
        "`git reset --hard origin/main`",
        "`git gc --prune=now`"
      ],
      answer: "`git push --force-with-lease` — local remote-tracking ref နှင့် remote server tip မကိုက်ညီလျှင် push ကို reject လုပ်၍ teammate ၏ commit ကို ကာကွယ်ပေးသည်",
      explainMy: "`--force-with-lease` သည် optimistic lock အနေဖြင့် အလုပ်လုပ်ပြီး အခြားသူ push ထားသည့် commit အသစ်ရှိနေပါက overwrite မလုပ်ဘဲ fail ပေးသည်။",
      distractorWhyMy: {
        "`git push --all --delete`": "Remote branches များကို ဖျက်ပစ်မည့် dangerous command ဖြစ်သည်။",
        "`git reset --hard origin/main`": "Local feature commits များကို ဖျက်ပစ်မည်။",
        "`git gc --prune=now`": "Garbage collection command သာ ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QG.10",
      type: "mcq",
      conceptIds: ["git.worktrees.hotfix"],
      sectionRef: "G.6",
      promptMy: "ကြီးမားသော feature refactor လုပ်နေစဉ် (uncommitted files များစွာ + build cache ရှိနေစဉ်) production `main` တွင် urgent hotfix ပြင်ရန် ပေါ်လာပါက `git stash` ထက် ပိုသန့်ရှင်းသော Git feature မှာ အဘယ်နည်း။",
      options: [
        "`git worktree add ../repo-hotfix -b hotfix/tls main` ဖြင့် shared `.git` object store ကို သုံးသော သီးခြား working directory အသစ်တစ်ခု ဖွင့်ပြင်ခြင်း",
        "Repo တစ်ခုလုံးကို `rm -rf` လုပ်ပြီး အသစ် clone ပြန်လုပ်ခြင်း",
        "Feature code များအားလုံးကို `main` branch ပေါ် တိုက်ရိုက် copy-paste လုပ်ခြင်း",
        "`.git/HEAD` ဖိုင်ကို manual text editor ဖြင့် ဖျက်ခြင်း"
      ],
      answer: "`git worktree add ../repo-hotfix -b hotfix/tls main` ဖြင့် shared `.git` object store ကို သုံးသော သီးခြား working directory အသစ်တစ်ခု ဖွင့်ပြင်ခြင်း",
      explainMy: "`git worktree` သည် WIP feature working tree နှင့် build caches များကို လုံးဝမထိခိုက်စေဘဲ branch ၂ ခုကို ပြိုင်တူ ဖွင့်လုပ်နိုင်စေသည်။",
      distractorWhyMy: {
        "Repo တစ်ခုလုံးကို `rm -rf` လုပ်ပြီး အသစ် clone ပြန်လုပ်ခြင်း": "Uncommitted WIP အားလုံး ပျောက်သွားမည်။",
        "Feature code များအားလုံးကို `main` branch ပေါ် တိုက်ရိုက် copy-paste လုပ်ခြင်း": "Unfinished code များ production ထဲ ရောဝင်သွားမည်။",
        "`.git/HEAD` ဖိုင်ကို manual text editor ဖြင့် ဖျက်ခြင်း": "Repository metadata ကို ပျက်စီးစေမည်။"
      },
      difficulty: "core",
    },
    {
      id: "QG.11",
      type: "command-fill",
      conceptIds: ["git.internals.packfiles"],
      sectionRef: "G.7",
      promptMy: "Git object store ထဲရှိ `HEAD` commit ၏ raw content (`tree`, `parent`, `author`, message) ကို pretty-print ကြည့်ရန် plumbing command ဖြည့်ပါ- `git ______ -p HEAD`",
      answer: "cat-file",
      acceptableAnswers: ["git cat-file -p HEAD", "cat-file -p HEAD"],
      explainMy: "`git cat-file -p <sha>` သည် commit, tree, blob, နှင့် annotated tag objects များ၏ အတွင်းပိုင်း raw structure ကို တိုက်ရိုက်စစ်ဆေးနိုင်သော core plumbing command ဖြစ်သည်။",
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
        domain: "Git Recovery (G.5)",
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
        domain: "History Manipulation (G.5)",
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
        domain: "Debugging & Bisect (G.5)",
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
