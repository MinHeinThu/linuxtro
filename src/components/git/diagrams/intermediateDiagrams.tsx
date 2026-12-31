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

export const INTERMEDIATE_GIT_DIAGRAMS: Record<string, GitDiagramSpec> = {
  "g4-bare-vs-working": {
    id: "g4-bare-vs-working",
    title: "Normal Repo vs Server Bare Repository (core.bare = true)",
    sectionRef: "G.4.1",
    ariaLabel: "Why Git servers require bare repositories without a checked-out working tree",
    legend: ["Normal Repo = Working Tree + .git/", "Bare Repo = .git internals ONLY (no working files)"],
    steps: [
      {
        shortLabel: "1. Non-Bare Push Error",
        command: "git push origin main  # → remote: refusing to update checked out branch!",
        captionMy: "Server ပေါ်တွင် normal repo ထားပြီး main ကို checkout လုပ်ထားချိန် push ဝင်လာပါက HEAD ရွေ့ပြီး disk ဖိုင်များ ဟောင်းကျန်ခဲ့မည်ဖြစ်၍ Git က push ကို ငြင်းပယ်သည်။",
        takeawayMy: "Normal repo သည် လူတစ်ဦးတည်း code ရေးသည့် workstation အတွက်သာ ဖြစ်သည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 200">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={24} w={200} h={146} title="Developer Laptop" subtitle="Normal Repo" tone="accent">
              <FileChip x={14} y={58} w={172} name="C2 (new commit)" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={224} y1={96} x2={316} y2={96} tone="danger" label="git push (REJECTED!)" />
            <AreaBox x={320} y={18} w={416} h={162} title="Non-Bare Server Repo (WRONG!)" subtitle="receive.denyCurrentBranch = refuse" tone="danger" active>
              <AreaBox x={16} y={50} w={184} h={96} title="Working Tree" subtitle="Checked out main (C1)" tone="danger">
                <FileChip x={12} y={54} w={160} h={24} name="app.go (stale C1!)" tone="danger" />
              </AreaBox>
              <AreaBox x={216} y={50} w={184} h={96} title=".git/ Database" subtitle="Would jump to C2" tone="warn">
                <FileChip x={12} y={54} w={160} h={24} name="HEAD → C2 (desync!)" tone="warn" />
              </AreaBox>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Bare Repo (Server Standard)",
        command: "git init --bare -b main --shared=group /srv/git/app.git",
        captionMy: "Bare repository (app.git/) တွင် Working Tree လုံးဝမပါဘဲ HEAD, config, objects/, refs/, hooks/ တို့ကိုသာ root တွင် တိုက်ရိုက်သိမ်းထားသဖြင့် developer အများအပြား push/fetch နိုင်သည်။",
        takeawayMy: "Server ပေါ်ရှိ shared repo အားလုံးကို --bare (chmod 0750) ဖြင့်သာ ဖန်တီးပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={16} w={185} h={74} title="Dev A Laptop" tone="accent">
              <FileChip x={12} y={38} w={161} h={24} name="git push origin main" tone="accent" />
            </AreaBox>
            <AreaBox x={24} y={110} w={185} h={74} title="Dev B Laptop" tone="accent">
              <FileChip x={12} y={38} w={161} h={24} name="git fetch origin" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={209} y1={52} x2={296} y2={88} tone="ok" label="push" />
            <FlowArrow prefix={p} x1={296} y1={120} x2={209} y2={146} tone="accent" label="fetch" />
            <AreaBox x={300} y={16} w={436} h={172} title="Server Bare Repository: app.git/" subtitle="core.bare = true · NO Working Tree · chmod 0750" tone="ok" active>
              <FileChip x={16} y={54} w={194} h={26} name="HEAD → refs/heads/main" tone="ok" />
              <FileChip x={224} y={54} w={194} h={26} name="config (receive.* rules)" tone="ok" />
              <FileChip x={16} y={90} w={194} h={26} name="objects/ (blobs/trees)" tone="accent" />
              <FileChip x={224} y={90} w={194} h={26} name="refs/ (branches/tags)" tone="accent" />
              <FileChip x={16} y={126} w={402} h={26} name="hooks/ (pre-receive, update, post-receive)" tone="warn" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g4-protocols": {
    id: "g4-protocols",
    title: "Git Transport Protocols — Encrypted Production vs Deprecated",
    sectionRef: "G.4.2",
    ariaLabel: "Comparison of Local, SSH, Smart HTTPS, Git Daemon, and Dumb HTTP protocols",
    steps: [
      {
        shortLabel: "Protocol Map",
        captionMy: "Production တွင် encrypted & authenticated ဖြစ်သော SSH (port 22, Ed25519) နှင့် Smart HTTP (port 443, TLS 1.3 + PAT/OIDC) ကိုသာ သုံးပါ။ Cleartext git:// (port 9418) ကို ပိတ်ထားပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 228">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={64} w={144} h={96} title="Git Client" subtitle="Your Machine" tone="accent">
              <FileChip x={12} y={54} w={120} h={26} name="clone/push" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={164} y1={84} x2={252} y2={36} tone="ok" />
            <FlowArrow prefix={p} x1={164} y1={104} x2={252} y2={92} tone="ok" />
            <FlowArrow prefix={p} x1={164} y1={124} x2={252} y2={148} tone="default" />
            <FlowArrow prefix={p} x1={164} y1={144} x2={252} y2={196} tone="danger" dashed />
            <FileChip x={256} y={18} w={484} h={34} name="SSH (port 22 · Ed25519 + git-shell)" badge="RECOMMENDED ✓" tone="ok" />
            <FileChip x={256} y={74} w={484} h={34} name="Smart HTTPS (port 443 · TLS 1.3 + PAT/OIDC)" badge="RECOMMENDED ✓" tone="ok" />
            <FileChip x={256} y={130} w={484} h={34} name="Local / file:// (OS disk permissions)" badge="LAB / BACKUP" tone="default" />
            <FileChip x={256} y={182} w={484} h={34} name="git:// (port 9418) & Dumb HTTP (cleartext)" badge="DEPRECATED / UNSAFE ✗" tone="danger" />
          </svg>
        ),
      },
    ],
  },

  "g4-server-push-hooks": {
    id: "g4-server-push-hooks",
    title: "Server-Side Push Pipeline & pre-receive Policy Gate",
    sectionRef: "G.4.9",
    ariaLabel: "How git-receive-pack runs fsck, pre-receive, update, and post-receive hooks during a push",
    legend: ["Client --no-verify CANNOT bypass server hooks!", "pre-receive exit != 0 rejects entire push"],
    steps: [
      {
        shortLabel: "1. Push Arrives",
        command: "git push origin main",
        captionMy: "Client က packfile နှင့် ref update (<old-oid> <new-oid> refs/heads/main) ကို server ၏ git-receive-pack ဆီ ပို့လိုက်သည်။",
        render: (p) => (
          <svg viewBox="0 0 760 185">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={38} w={156} h={108} title="Client Push" tone="accent" active>
              <FileChip x={12} y={46} w={132} h={24} name="packfile" tone="accent" />
              <FileChip x={12} y={76} w={132} h={22} name="old→new ref" />
            </AreaBox>
            <FlowArrow prefix={p} x1={176} y1={92} x2={224} y2={92} tone="accent" />
            <CommitNode x={294} y={92} label="fsckObjects" sub="integrity" tone="muted" w={132} h={46} />
            <FlowArrow prefix={p} x1={360} y1={92} x2={394} y2={92} tone="muted" />
            <CommitNode x={464} y={92} label="pre-receive" sub="all-or-nothing" tone="muted" w={132} h={46} />
            <FlowArrow prefix={p} x1={530} y1={92} x2={564} y2={92} tone="muted" />
            <CommitNode x={644} y={92} label="Update Refs" sub="+ post-receive" tone="muted" w={152} h={46} />
          </svg>
        ),
      },
      {
        shortLabel: "2. Policy Gate (Block!)",
        command: "hooks/pre-receive  # detects .env secret or branch delete → exit 1",
        captionMy: "Server သည် refs များ မပြောင်းမီ receive.fsckObjects နှင့် pre-receive hook ကို run သည်။ .env secret သို့မဟုတ် main delete တွေ့လျှင် exit 1 ဖြင့် push တစ်ခုလုံးကို atomically ငြင်းပယ်သည်!",
        takeawayMy: "Developer က local တွင် --no-verify သုံးခဲ့လျှင်ပင် server-side pre-receive ကို ကျော်၍မရပါ။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 195">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={96} y={84} label="Client Push" sub="contains .env!" tone="warn" w={136} h={46} />
            <FlowArrow prefix={p} x1={164} y1={84} x2={210} y2={84} tone="ok" />
            <CommitNode x={282} y={84} label="fsckObjects" sub="PASS" tone="ok" w={136} h={46} />
            <FlowArrow prefix={p} x1={350} y1={84} x2={396} y2={84} tone="danger" />
            <CommitNode x={474} y={84} label="pre-receive" sub="EXIT 1 · REJECT!" tone="danger" w={148} h={52} />
            <FlowArrow prefix={p} x1={548} y1={84} x2={592} y2={84} tone="muted" dashed />
            <CommitNode x={668} y={84} label="refs/heads/main" sub="UNTOUCHED" tone="muted" dashed w={144} h={46} />
            <text x={380} y={164} textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fontWeight="700" fill="var(--danger)">
              remote: [POLICY REJECT] .env secret file blocked by server pre-receive hook
            </text>
          </svg>
        ),
      },
      {
        shortLabel: "3. Accepted & Trigger CI",
        command: "pre-receive (exit 0) → update (per ref) → refs updated → post-receive",
        captionMy: "Policy စစ်ဆေးချက်အားလုံး exit 0 အောင်မြင်မှသာ server ၏ refs/heads/main ကို update လုပ်ပြီး post-receive hook က CI/CD pipeline သို့ alert ပို့ပေးသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 185">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={92} y={92} label="fsckObjects" sub="OK" tone="ok" w={122} h={44} />
            <FlowArrow prefix={p} x1={153} y1={92} x2={188} y2={92} tone="ok" />
            <CommitNode x={258} y={92} label="pre-receive" sub="exit 0" tone="ok" w={132} h={44} />
            <FlowArrow prefix={p} x1={324} y1={92} x2={358} y2={92} tone="ok" />
            <CommitNode x={428} y={92} label="update hook" sub="per-branch" tone="ok" w={132} h={44} />
            <FlowArrow prefix={p} x1={494} y1={92} x2={528} y2={92} tone="ok" />
            <CommitNode x={628} y={92} label="Refs Updated" sub="→ post-receive CI" tone="accent" w={188} h={48} />
          </svg>
        ),
      },
    ],
  },

  "g5-workflows": {
    id: "g5-workflows",
    title: "The 3 Distributed Git Workflows (Pro Git Ch 5.1)",
    sectionRef: "G.5.1",
    ariaLabel: "Centralized, Integration-Manager, and Dictator and Lieutenants Git workflow topologies",
    steps: [
      {
        shortLabel: "1. Centralized",
        captionMy: "Small private team တွင် developer အားလုံးက canonical repo တစ်ခုတည်းသို့ တိုက်ရိုက် push နိုင်ပြီး conflict ဖြစ်လျှင် client ဘက်တွင် merge ပြီးမှ push ရသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={265} y={14} w={230} h={64} title="Canonical Server (origin)" tone="accent" active>
              <text x={115} y={48} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill="var(--accent)">
                Shared write access
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={150} y1={134} x2={310} y2={78} tone="accent" label="push/fetch" />
            <FlowArrow prefix={p} x1={380} y1={134} x2={380} y2={80} tone="accent" />
            <FlowArrow prefix={p} x1={610} y1={134} x2={450} y2={78} tone="accent" label="push/fetch" />
            <CommitNode x={140} y={158} label="Dev A" sub="local repo" w={116} h={42} />
            <CommitNode x={380} y={158} label="Dev B" sub="local repo" w={116} h={42} />
            <CommitNode x={620} y={158} label="Dev C" sub="local repo" w={116} h={42} />
          </svg>
        ),
      },
      {
        shortLabel: "2. Integration-Manager",
        captionMy: "Contributor များက ကိုယ်ပိုင် Fork (origin) သို့သာ push ပြီး Pull Request ဖွင့်ကာ Integration Manager (Maintainer) က review စစ်ဆေးပြီးမှ Blessed Repo (upstream) ထဲ ပေါင်းထည့်သည်။",
        takeawayMy: "GitHub / GitLab တွင် အသုံးအများဆုံး ခေတ်သစ် Open-Source & Enterprise PR Workflow ဖြစ်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 218">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={260} y={12} w={240} h={56} title="Blessed Repo (upstream)" tone="ok" active>
              <text x={120} y={44} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--ok)">
                Only Maintainer pushes here
              </text>
            </AreaBox>
            <CommitNode x={135} y={108} label="Maintainer" sub="review & merge" tone="ok" w={132} h={42} />
            <CommitNode x={450} y={108} label="Dev A Fork" sub="origin (PR)" tone="accent" w={122} h={42} />
            <CommitNode x={625} y={108} label="Dev B Fork" sub="origin (PR)" tone="accent" w={122} h={42} />
            <CommitNode x={450} y={184} label="Dev A Local" w={116} h={36} />
            <CommitNode x={625} y={184} label="Dev B Local" w={116} h={36} />
            <FlowArrow prefix={p} x1={201} y1={94} x2={262} y2={56} tone="ok" label="push" />
            <FlowArrow prefix={p} x1={388} y1={108} x2={204} y2={108} tone="accent" label="PR / fetch" />
            <FlowArrow prefix={p} x1={450} y1={164} x2={450} y2={132} tone="accent" />
            <FlowArrow prefix={p} x1={625} y1={164} x2={625} y2={132} tone="accent" />
          </svg>
        ),
      },
      {
        shortLabel: "3. Dictator & Lieutenants",
        captionMy: "Contributor ထောင်ချီရှိသော Linux Kernel ကဲ့သို့ project ကြီးများတွင် Subsystem Lieutenants များက အရင်စုစည်းစစ်ဆေးပြီး Benevolent Dictator က နောက်ဆုံး reference repo သို့ ပေါင်းတင်သည်။",
        tone: "beyond",
        render: (p) => (
          <svg viewBox="0 0 760 220">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={380} y={32} label="Reference Repo (Blessed)" tone="ok" w={224} h={34} />
            <CommitNode x={380} y={92} label="Benevolent Dictator" sub="merges lieutenants" tone="beyond" w={196} h={38} />
            <FlowArrow prefix={p} x1={380} y1={72} x2={380} y2={52} tone="ok" />
            <CommitNode x={190} y={146} label="Lieutenant (Net)" tone="accent" w={156} h={34} />
            <CommitNode x={570} y={146} label="Lieutenant (FS)" tone="accent" w={156} h={34} />
            <FlowArrow prefix={p} x1={266} y1={134} x2={318} y2={112} tone="beyond" />
            <FlowArrow prefix={p} x1={494} y1={134} x2={442} y2={112} tone="beyond" />
            <CommitNode x={100} y={196} label="Dev 1" w={84} h={28} />
            <CommitNode x={230} y={196} label="Dev 2" w={84} h={28} />
            <CommitNode x={530} y={196} label="Dev 3" w={84} h={28} />
            <CommitNode x={660} y={196} label="Dev 4" w={84} h={28} />
            <FlowArrow prefix={p} x1={120} y1={182} x2={165} y2={164} />
            <FlowArrow prefix={p} x1={220} y1={182} x2={205} y2={164} />
            <FlowArrow prefix={p} x1={540} y1={182} x2={555} y2={164} />
            <FlowArrow prefix={p} x1={640} y1={182} x2={595} y2={164} />
          </svg>
        ),
      },
    ],
  },

  "g5-fork-upstream-sync": {
    id: "g5-fork-upstream-sync",
    title: "The Triangle Workflow — upstream vs origin (Your Fork) vs Local",
    sectionRef: "G.5.4",
    ariaLabel: "Step-by-step fork, topic branch PR, and upstream fast-forward sync workflow",
    steps: [
      {
        shortLabel: "1. Triangle Remotes",
        command: "git remote add upstream <canonical-url>",
        captionMy: "upstream = မူရင်း official repo (read/fetch only), origin = သင့် fork (push write access), Local = သင့် laptop။ ဤတြိဂံ ၃ ထောင့်ကို မရောထွေးစေနှင့်။",
        render: (p) => (
          <svg viewBox="0 0 760 212">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={64} y={16} w={236} h={68} title="upstream (Official Repo)" subtitle="Fetch / PR target ONLY" tone="ok" active />
            <AreaBox x={460} y={16} w={236} h={68} title="origin (Your Fork)" subtitle="Push topic branches here" tone="accent" active />
            <AreaBox x={262} y={132} w={236} h={68} title="Your Laptop (Local)" subtitle="git switch -c feat/rate-limit" tone="default" />
            <FlowArrow prefix={p} x1={182} y1={84} x2={295} y2={132} tone="ok" label="git fetch upstream" labelDy={-8} />
            <FlowArrow prefix={p} x1={465} y1={132} x2={578} y2={84} tone="accent" label="git push -u origin" labelDy={-8} />
            <FlowArrow prefix={p} x1={460} y1={50} x2={302} y2={50} tone="beyond" dashed label="Pull Request (PR)" />
          </svg>
        ),
      },
      {
        shortLabel: "2. Sync After PR Merge",
        command: "git fetch upstream && git switch main && git merge --ff-only upstream/main && git push origin main",
        captionMy: "PR merge ပြီးနောက် local main ပေါ် တိုက်ရိုက် commit မလုပ်ထားသဖြင့် --ff-only ဖြင့် upstream/main ကို သန့်ရှင်းစွာ fast-forward ဆွဲပြီး origin main ဆီ ပြန် sync နိုင်သည်။",
        takeawayMy: "Local main ကို အမြဲ clean ထားပြီး feature/fix တိုင်းကို topic branch အသစ်မှသာ စတင်ပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={115} y={96} label="upstream/main" sub="C5 (merged)" tone="ok" w={144} h={46} />
            <FlowArrow prefix={p} x1={187} y1={96} x2={280} y2={96} tone="ok" label="--ff-only" />
            <CommitNode x={375} y={96} label="local main" sub="fast-forwarded!" tone="ok" w={156} h={46} />
            <FlowArrow prefix={p} x1={453} y1={96} x2={546} y2={96} tone="accent" label="git push" />
            <CommitNode x={642} y={96} label="origin/main" sub="fork synced ✓" tone="accent" w={156} h={46} />
          </svg>
        ),
      },
    ],
  },

  "g5-patch-email": {
    id: "g5-patch-email",
    title: "Patch Email Workflow (format-patch → git am) & Triple-Dot Review Diff",
    sectionRef: "G.5.5",
    ariaLabel: "How git format-patch creates mbox patches, git am preserves author metadata, and triple-dot diff compares from merge-base",
    steps: [
      {
        shortLabel: "1. format-patch → git am",
        command: "git format-patch -M -o /tmp/patches main  →  git am -3 /tmp/patches/0001-*.patch",
        captionMy: "format-patch က Author, Date, Commit Message နှင့် Diff အပြည့်ပါသော mbox ဖိုင်ထုတ်ပေးပြီး Maintainer က git am -3 ဖြင့် သွင်းလိုက်လျှင် မူလ Author မပျောက်ဘဲ Committer တွင်သာ Maintainer အမည် ဝင်သည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={32} w={194} h={124} title="Contributor Commit" tone="accent">
              <FileChip x={12} y={44} w={170} h={24} name="Author: Jessica" tone="accent" />
              <FileChip x={12} y={76} w={170} h={24} name="feat: rate limit" />
            </AreaBox>
            <FlowArrow prefix={p} x1={214} y1={94} x2={274} y2={94} tone="accent" label="format-patch" />
            <AreaBox x={278} y={32} w={196} h={124} title="0001-*.patch (mbox)" tone="warn" active>
              <FileChip x={12} y={44} w={172} h={24} name="From: Jessica" tone="warn" />
              <FileChip x={12} y={76} w={172} h={24} name="diff --git a/..." />
            </AreaBox>
            <FlowArrow prefix={p} x1={474} y1={94} x2={534} y2={94} tone="ok" label="git am -3" />
            <AreaBox x={538} y={24} w={202} h={140} title="Maintainer Commit" tone="ok" active>
              <FileChip x={12} y={44} w={178} h={24} name="Author: Jessica ✓" tone="ok" />
              <FileChip x={12} y={74} w={178} h={24} name="Committer: Maint" tone="accent" />
              <FileChip x={12} y={104} w={178} h={22} name="git apply --check OK" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Triple-Dot Diff (...)",
        command: "git diff main...contrib   # compares merge-base (C2) → contrib (C5)!",
        captionMy: "git diff main (2-dot) သည် C4 နှင့် C5 ကို တိုက်ရိုက်နှိုင်း၍ main ပေါ်က C4 code ကို ဖျက်သယောင် မှားပြတတ်သည်။ Maintainer review တိုင်း merge-base C2 မှစသော triple-dot (main...contrib) ကိုသာ သုံးပါ!",
        takeawayMy: "GitHub ၏ Pull Request 'Files Changed' tab သည် ဤ git diff main...contrib ကို အသုံးပြုထားခြင်းဖြစ်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 200">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={110} y={102} label="C1" />
            <CommitNode x={250} y={102} label="C2" sub="merge-base" tone="warn" w={88} h={40} />
            <CommitNode x={430} y={54} label="C4" sub="main (newer)" tone="accent" w={106} h={40} />
            <CommitNode x={430} y={154} label="C5" sub="contrib (PR)" tone="ok" w={106} h={40} />
            <FlowArrow prefix={p} x1={206} y1={102} x2={146} y2={102} />
            <FlowArrow prefix={p} x1={376} y1={62} x2={296} y2={92} />
            <FlowArrow prefix={p} x1={376} y1={146} x2={296} y2={112} tone="ok" />
            <CurvedArrow prefix={p} d="M 272 126 Q 320 176 376 160" tone="ok" />
            <RefTag x={614} y={154} label="git diff main...contrib ✓" tone="ok" solid w={196} />
            <RefTag x={614} y={54} label="git diff main (noisy ✗)" tone="danger" w={196} />
            <FlowArrow prefix={p} x1={514} y1={54} x2={486} y2={54} tone="danger" dashed />
            <FlowArrow prefix={p} x1={514} y1={154} x2={486} y2={154} tone="ok" />
          </svg>
        ),
      },
    ],
  },

  "g6-pr-lifecycle": {
    id: "g6-pr-lifecycle",
    title: "GitHub Pull Request Lifecycle, Hidden PR Refs & Rulesets",
    sectionRef: "G.6.3",
    ariaLabel: "Step-by-step GitHub Pull Request lifecycle with refs/pull/N/head, CODEOWNERS, and Repository Rulesets",
    steps: [
      {
        shortLabel: "1. PR Refs Created",
        command: "git fetch origin refs/pull/42/head:pr-42",
        captionMy: "PR #42 ဖွင့်လိုက်သည်နှင့် GitHub server က refs/pull/42/head (PR tip) နှင့် refs/pull/42/merge (main နှင့် test-merge result) ကို အလိုအလျောက် ဖန်တီးပေးသည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={24} w={215} h={140} title="Contributor Fork" tone="accent">
              <FileChip x={14} y={54} w={187} name="fix/42-slow-blink" tone="accent" />
              <text x={107} y={114} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">
                gh pr create --base main
              </text>
            </AreaBox>
            <FlowArrow prefix={p} x1={239} y1={94} x2={296} y2={94} tone="accent" label="PR #42" />
            <AreaBox x={300} y={18} w={436} h={154} title="GitHub Server Hidden PR Refs" subtitle="Visible via git ls-remote origin 'refs/pull/*'" tone="ok" active>
              <FileChip x={16} y={54} w={404} h={28} name="refs/pull/42/head" badge="Contributor tip SHA" tone="accent" />
              <FileChip x={16} y={92} w={404} h={28} name="refs/pull/42/merge" badge="Synthetic test-merge with main (CI runs this!)" tone="ok" />
              <text x={218} y={140} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">
                Maintainer can fetch &amp; review locally without adding fork remote
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. Ruleset Gatekeepers",
        captionMy: "main branch ကို Repository Rulesets ဖြင့် ကာကွယ်ထားသဖြင့် (1) CI Checks pass, (2) CODEOWNERS approval, (3) Verified Signed Commits, (4) Secret Scanning အားလုံး green ဖြစ်မှ merge ခွင့်ပြုသည်။",
        takeawayMy: "Direct push သို့ --force ကြိုးစားလျှင် GitHub က GH006 / GH013 ဖြင့် server-side မှ ငြင်းပယ်သည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 200">
            <SvgArrowDefs prefix={p} />
            <CommitNode x={86} y={100} label="PR #42" sub="open" tone="accent" w={106} h={46} />
            <FlowArrow prefix={p} x1={139} y1={100} x2={176} y2={100} tone="accent" />
            <AreaBox x={180} y={18} w={370} h={164} title="Repository Rulesets (Server-Side Gate)" tone="ok" active>
              <FileChip x={14} y={42} w={342} h={26} name="1. GitHub Actions CI (pull_request, SHA-pinned)" badge="PASS ✓" tone="ok" />
              <FileChip x={14} y={74} w={342} h={26} name="2. .github/CODEOWNERS Required Approval" badge="APPROVED ✓" tone="ok" />
              <FileChip x={14} y={106} w={342} h={26} name="3. Signed Commits + Secret Push Protection" badge="VERIFIED ✓" tone="ok" />
              <FileChip x={14} y={138} w={342} h={26} name="4. Block Force-Push & Branch Deletion" badge="ENFORCED ✓" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={550} y1={100} x2={598} y2={100} tone="ok" label="merge" />
            <CommitNode x={668} y={100} label="main" sub="deployable ✓" tone="ok" w={132} h={50} />
          </svg>
        ),
      },
    ],
  },

  "g6-webhook-security": {
    id: "g6-webhook-security",
    title: "Secure GitHub Webhook Verification (HMAC-SHA256)",
    sectionRef: "G.6.5",
    ariaLabel: "How a webhook receiver validates X-Hub-Signature-256 with constant-time compare before processing JSON",
    steps: [
      {
        shortLabel: "HMAC Verification",
        command: "hmac.compare_digest(expected_sha256, X-Hub-Signature-256)",
        captionMy: "Public HTTPS endpoint ဖြစ်သဖြင့် JSON parse မလုပ်မီ raw body bytes ကို shared secret ဖြင့် HMAC-SHA256 တွက်ပြီး constant-time compare ဖြင့် မဖြစ်မနေ စစ်ဆေးရမည်။",
        takeawayMy: "Signature မကိုက်လျှင် HTTP 401/403 ဖြင့် ချက်ချင်း ငြင်းပယ်ပြီး X-GitHub-Delivery UUID ဖြင့် replay/duplicate ကို ကာကွယ်ပါ။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={20} y={32} w={194} h={124} title="GitHub Webhook" tone="accent">
              <FileChip x={12} y={44} w={170} h={24} name="POST raw JSON body" tone="accent" />
              <FileChip x={12} y={76} w={170} h={24} name="X-Hub-Signature-256" tone="warn" />
            </AreaBox>
            <FlowArrow prefix={p} x1={214} y1={94} x2={264} y2={94} tone="accent" />
            <AreaBox x={268} y={24} w={236} h={140} title="Receiver Gate" subtitle="BEFORE JSON parse!" tone="warn" active>
              <FileChip x={12} y={50} w={212} h={24} name="HMAC-SHA256(secret, raw)" tone="warn" />
              <FileChip x={12} y={84} w={212} h={24} name="hmac.compare_digest()" tone="ok" />
            </AreaBox>
            <FlowArrow prefix={p} x1={504} y1={66} x2={566} y2={54} tone="ok" label="match" />
            <FlowArrow prefix={p} x1={504} y1={124} x2={566} y2={136} tone="danger" label="mismatch" />
            <CommitNode x={652} y={54} label="200 OK" sub="Trigger deploy" tone="ok" w={156} h={42} />
            <CommitNode x={652} y={136} label="401 / 403" sub="Drop forged POST!" tone="danger" w={156} h={42} />
          </svg>
        ),
      },
    ],
  },

  "g7-stash-worktree": {
    id: "g7-stash-worktree",
    title: "Handling Interruptions — git stash Stack vs Parallel git worktree",
    sectionRef: "G.7.2",
    ariaLabel: "Comparison of saving WIP to refs/stash versus opening a parallel linked git worktree",
    steps: [
      {
        shortLabel: "1. git stash push -u",
        command: 'git stash push -u -m "wip: checkout hotfix"  →  git stash apply stash@{0}',
        captionMy: "git stash push -u သည် Working Tree + Index + untracked WIP များကို refs/stash stack ပေါ် ခေတ္တတင်သိမ်းပြီး working directory ကို clean ပြန်ဖြစ်စေသည်။",
        takeawayMy: "Conflict ဖြစ်နိုင်လျှင် pop အစား apply (entry မဖျက်) သို့မဟုတ် git stash branch ကို သုံးပါ။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 195">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={24} w={218} h={146} title="Working Tree (Dirty)" subtitle="feature/cart" tone="warn" active>
              <FileChip x={14} y={54} w={190} name="cart.ts (WIP)" badge=" M" tone="warn" />
              <FileChip x={14} y={90} w={190} name="draft.tmp" badge="??" tone="warn" />
            </AreaBox>
            <FlowArrow prefix={p} x1={242} y1={74} x2={310} y2={74} tone="accent" label="stash push -u" />
            <FlowArrow prefix={p} x1={310} y1={124} x2={242} y2={124} tone="ok" dashed label="stash apply" labelDy={16} />
            <AreaBox x={314} y={24} w={216} h={146} title="refs/stash Stack" subtitle="Safe temporary shelf" tone="accent" active>
              <FileChip x={14} y={54} w={188} name="stash@{0}: wip cart" tone="accent" />
              <FileChip x={14} y={90} w={188} name="stash@{1}: older wip" tone="muted" />
            </AreaBox>
            <FlowArrow prefix={p} x1={530} y1={96} x2={564} y2={96} tone="ok" />
            <AreaBox x={568} y={36} w={168} h={120} title="Clean Worktree" tone="ok">
              <text x={84} y={78} textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--ok)">
                Ready for
              </text>
              <text x={84} y={96} textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--ok)">
                git switch main
              </text>
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. git worktree add",
        command: "git worktree add /var/tmp/lt_hotfix_wt -b hotfix/tls main",
        captionMy: "Modern Git တွင် WIP ကို stash လုပ်နေစရာမလိုဘဲ .git object database တစ်ခုတည်းကို မျှဝေသုံးသော ဒုတိယ folder (linked worktree) ဖွင့်၍ hotfix ကို တစ်ပြိုင်နက် ပြင်နိုင်သည်!",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={18} w={224} h={168} title="Shared .git/ Store" subtitle="One object DB & refs" tone="accent" active>
              <FileChip x={14} y={56} w={196} name="objects/ (shared)" tone="accent" />
              <FileChip x={14} y={92} w={196} name="refs/heads/feature" />
              <FileChip x={14} y={128} w={196} name="refs/heads/hotfix" tone="ok" />
            </AreaBox>
            <FlowArrow prefix={p} x1={248} y1={68} x2={334} y2={58} tone="warn" />
            <FlowArrow prefix={p} x1={248} y1={134} x2={334} y2={144} tone="ok" />
            <AreaBox x={338} y={16} w={398} h={78} title="Main Folder: /workspace/app" subtitle="Branch: feature/cart (WIP untouched!)" tone="warn">
              <FileChip x={14} y={44} w={370} h={22} name="cart.ts stays half-finished — no stash needed" tone="warn" />
            </AreaBox>
            <AreaBox x={338} y={110} w={398} h={78} title="Linked Worktree: /var/tmp/lt_hotfix_wt" subtitle="Branch: hotfix/tls (clean build & test!)" tone="ok" active>
              <FileChip x={14} y={44} w={370} h={22} name="Fix, test, commit, push → git worktree remove" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },

  "g7-reset-machine": {
    id: "g7-reset-machine",
    title: "The 3-Step git reset Machine (--soft vs --mixed vs --hard) + reflog",
    sectionRef: "G.7.5",
    ariaLabel: "Step-by-step visualization of how git reset soft, mixed, and hard affect HEAD, Index, and Working Tree",
    legend: ["Step 1 = HEAD", "Step 2 = +Index", "Step 3 = +Working Tree (DESTRUCTIVE!)"],
    steps: [
      {
        shortLabel: "1. Before Reset",
        captionMy: "မူလအခြေအနေတွင် HEAD (main), Staging Index, နှင့် Working Tree သုံးခုလုံး commit C2 (v2) တွင် တူညီနေသည်။",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={24} w={218} h={140} title="1. HEAD (main)" tone="accent">
              <CommitNode x={109} y={84} label="C1 ← C2" sub="v2" tone="accent" w={128} h={40} />
            </AreaBox>
            <AreaBox x={271} y={24} w={218} h={140} title="2. Staging Index" tone="accent">
              <FileChip x={14} y={70} w={190} name="app.ts" badge="v2" tone="accent" />
            </AreaBox>
            <AreaBox x={518} y={24} w={218} h={140} title="3. Working Tree" tone="accent">
              <FileChip x={14} y={70} w={190} name="app.ts" badge="v2" tone="accent" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "2. --soft (Step 1)",
        command: "git reset --soft HEAD~1",
        captionMy: "Step 1 တွင် ရပ်သည် — main pointer ကိုသာ C1 ဆီ နောက်ဆုတ်ပြီး Index (v2) နှင့် Working Tree (v2) ကို မထိပါ။ ထို့ကြောင့် v2 changes များသည် Staged (M ) အတိုင်း ကျန်နေသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={24} w={218} h={140} title="1. HEAD (MOVED!)" tone="ok" active>
              <CommitNode x={109} y={84} label="C1 (now)" sub="v1" tone="ok" w={128} h={40} />
            </AreaBox>
            <AreaBox x={271} y={24} w={218} h={140} title="2. Staging Index" subtitle="Untouched (v2)" tone="accent">
              <FileChip x={14} y={70} w={190} name="app.ts (v2)" badge="M " tone="accent" />
            </AreaBox>
            <AreaBox x={518} y={24} w={218} h={140} title="3. Working Tree" subtitle="Untouched (v2)">
              <FileChip x={14} y={70} w={190} name="app.ts (v2)" badge="safe" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "3. --mixed (Step 2)",
        command: "git reset --mixed HEAD~1   # (default mode)",
        captionMy: "Step 2 တွင် ရပ်သည် — HEAD နှင့် Staging Index နှစ်ခုလုံးကို C1 (v1) သို့ ပြန်ညှိသော်လည်း Working Tree (v2) မပျက်ဘဲ Unstaged ( M) အဖြစ် ကျန်နေသည်။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={24} w={218} h={140} title="1. HEAD (MOVED)" tone="warn" active>
              <CommitNode x={109} y={84} label="C1" sub="v1" tone="warn" w={128} h={40} />
            </AreaBox>
            <AreaBox x={271} y={24} w={218} h={140} title="2. Index (RESET!)" tone="warn" active>
              <FileChip x={14} y={70} w={190} name="app.ts (v1)" badge="unstaged" tone="warn" />
            </AreaBox>
            <AreaBox x={518} y={24} w={218} h={140} title="3. Working Tree" subtitle="Kept safe! (v2)" tone="ok">
              <FileChip x={14} y={70} w={190} name="app.ts (v2)" badge=" M" tone="ok" />
            </AreaBox>
          </svg>
        ),
      },
      {
        shortLabel: "4. --hard + reflog Rescue",
        command: "git reset --hard HEAD~1   # Rescue committed C2: git reflog → git branch rescue <C2>",
        captionMy: "Step 3 အဆုံးထိ လုပ်သည် — HEAD, Index, နှင့် Working Tree သုံးခုလုံး C1 (v1) ဖြင့် overwrite ဖြစ်သွားသည်! Uncommitted edits ပျက်သော်လည်း commit လုပ်ပြီးသား C2 ကို git reflog မှ ပြန်ကယ်နိုင်သည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 205">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={16} w={218} h={132} title="1. HEAD (C1)" tone="danger" active>
              <CommitNode x={109} y={80} label="C1" sub="v1" tone="danger" w={116} h={36} />
            </AreaBox>
            <AreaBox x={271} y={16} w={218} h={132} title="2. Index (C1)" tone="danger" active>
              <FileChip x={14} y={66} w={190} name="app.ts (v1)" tone="danger" />
            </AreaBox>
            <AreaBox x={518} y={16} w={218} h={132} title="3. Worktree (WIPED!)" tone="danger" active>
              <FileChip x={14} y={66} w={190} name="app.ts (v1)" badge="OVERWRITTEN" tone="danger" />
            </AreaBox>
            <FileChip x={100} y={162} w={560} h={30} name="Safety Net: git reflog shows HEAD@{1} = C2 → git switch -c rescue <C2-sha>" tone="ok" />
          </svg>
        ),
      },
    ],
  },

  "g7-bisect-search": {
    id: "g7-bisect-search",
    title: "Binary Search Bug Hunting with git bisect (O(log N))",
    sectionRef: "G.7.7",
    ariaLabel: "Four-step binary search across 8 commits showing how git bisect pinpoints the first bad commit",
    legend: ["Green = good (exit 0)", "Red = bad (exit 1)", "Blue = midpoint currently being tested"],
    steps: [
      {
        shortLabel: "1. Mark Bounds",
        command: "git bisect start && git bisect bad C8 && git bisect good C1",
        captionMy: "C1 သည် good ဖြစ်ပြီး C8 တွင် bug ရှိနေသည်။ ကြားထဲက 6 commits ကို တစ်ခုချင်း မစမ်းဘဲ binary search ဖြင့် အလယ်တည့်တည့် C4 ကို စစမ်းမည်။",
        render: (p) => (
          <svg viewBox="0 0 760 150">
            <SvgArrowDefs prefix={p} />
            {["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"].map((c, i) => {
              const x = 62 + i * 90;
              const tone = i === 0 ? "ok" : i === 7 ? "danger" : i === 3 ? "accent" : "default";
              const sub = i === 0 ? "good" : i === 7 ? "bad" : i === 3 ? "test #1?" : "?";
              return (
                <g key={c}>
                  <CommitNode x={x} y={84} label={c} sub={sub} tone={tone} w={68} h={42} />
                  {i > 0 ? <FlowArrow prefix={p} x1={x - 36} y1={84} x2={x - 54} y2={84} /> : null}
                </g>
              );
            })}
            <RefTag x={332} y={28} label="Midpoint #1 (C4)" tone="accent" solid w={132} />
          </svg>
        ),
      },
      {
        shortLabel: "2. C4 = good",
        command: "test script exits 0 on C4 → eliminates C1..C4 immediately!",
        captionMy: "C4 တွင် bug မရှိ (exit 0) သဖြင့် ဘယ်ဘက်တစ်ခြမ်းလုံး (C1–C4) ကို ချက်ချင်း ဖယ်ထုတ်ပြီး ကျန်အလယ် C6 ကို ဆက်စမ်းသည်။",
        tone: "ok",
        render: (p) => (
          <svg viewBox="0 0 760 150">
            <SvgArrowDefs prefix={p} />
            {["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"].map((c, i) => {
              const x = 62 + i * 90;
              const tone = i <= 3 ? "ok" : i === 7 ? "danger" : i === 5 ? "accent" : "default";
              const sub = i <= 3 ? "good" : i === 7 ? "bad" : i === 5 ? "test #2?" : "?";
              return (
                <g key={c}>
                  <CommitNode x={x} y={84} label={c} sub={sub} tone={tone} dashed={i < 3} w={68} h={42} />
                  {i > 0 ? <FlowArrow prefix={p} x1={x - 36} y1={84} x2={x - 54} y2={84} /> : null}
                </g>
              );
            })}
            <RefTag x={512} y={28} label="Midpoint #2 (C6)" tone="accent" solid w={132} />
          </svg>
        ),
      },
      {
        shortLabel: "3. C6 = bad",
        command: "test script exits 1 on C6 → bug started at C5 or C6!",
        captionMy: "C6 တွင် bug တွေ့ (exit 1) သဖြင့် C7, C8 ကို ဖယ်ထုတ်ပြီး နောက်ဆုံးကျန်သော C5 ကို စစ်ဆေးသည်။",
        tone: "warn",
        render: (p) => (
          <svg viewBox="0 0 760 150">
            <SvgArrowDefs prefix={p} />
            {["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"].map((c, i) => {
              const x = 62 + i * 90;
              const tone = i <= 3 ? "ok" : i >= 5 ? "danger" : "accent";
              const sub = i <= 3 ? "good" : i >= 5 ? "bad" : "test #3?";
              return (
                <g key={c}>
                  <CommitNode x={x} y={84} label={c} sub={sub} tone={tone} dashed={i < 3 || i > 5} w={68} h={42} />
                  {i > 0 ? <FlowArrow prefix={p} x1={x - 36} y1={84} x2={x - 54} y2={84} /> : null}
                </g>
              );
            })}
            <RefTag x={422} y={28} label="Final Check (C5)" tone="accent" solid w={132} />
          </svg>
        ),
      },
      {
        shortLabel: "4. Found C5!",
        command: "C5 exits 1 → C5 is the first bad commit! → git bisect reset",
        captionMy: "C5 တွင် bug စဝင်ကြောင်း 3 ကြိမ်တည်းဖြင့် တိကျစွာ ဖော်ထုတ်နိုင်ပြီ! ပြီးသည်နှင့် git bisect reset ဖြင့် မူလ branch သို့ ပြန်သွားပါ။",
        takeawayMy: "Commit 1,000 ကြားတွင်ပင် log2(1000) ≈ 10 ကြိမ်တည်းဖြင့် bug commit ကို ရှာတွေ့နိုင်သည်။",
        tone: "danger",
        render: (p) => (
          <svg viewBox="0 0 760 155">
            <SvgArrowDefs prefix={p} />
            {["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"].map((c, i) => {
              const x = 62 + i * 90;
              const tone = i <= 3 ? "ok" : i === 4 ? "danger" : "muted";
              const sub = i <= 3 ? "good" : i === 4 ? "FIRST BAD!" : "bad";
              return (
                <g key={c}>
                  <CommitNode x={x} y={90} label={c} sub={sub} tone={tone} dashed={i !== 4} w={68} h={42} />
                  {i > 0 ? <FlowArrow prefix={p} x1={x - 36} y1={90} x2={x - 54} y2={90} /> : null}
                </g>
              );
            })}
            <RefTag x={422} y={30} label="CULPRIT FOUND: C5" tone="danger" solid w={156} />
            <FlowArrow prefix={p} x1={422} y1={44} x2={422} y2={66} tone="danger" />
          </svg>
        ),
      },
    ],
  },

  "g7-submodule-gitlink": {
    id: "g7-submodule-gitlink",
    title: "Submodule Internals — Mode 160000 Gitlink Exact SHA Contract",
    sectionRef: "G.7.8",
    ariaLabel: "How a parent Git repository pins a submodule to an exact commit SHA via mode 160000 gitlink",
    steps: [
      {
        shortLabel: "Gitlink Pin",
        command: "git ls-tree HEAD vendor/lib   # → 160000 commit 3f9c2a8... vendor/lib",
        captionMy: "Parent repo သည် submodule ၏ ဖိုင်များကို ကူးမသိမ်းဘဲ Tree object ထဲတွင် mode 160000 gitlink (exact commit SHA) နှင့် .gitmodules URL ကိုသာ pin ထားသည်။",
        takeawayMy: "Submodule folder ထဲ commit အသစ်လုပ်ပြီး parent တွင် git add vendor/lib && git commit မလုပ်ပါက '+' pointer drift ဖြစ်နေမည်။",
        tone: "accent",
        render: (p) => (
          <svg viewBox="0 0 760 190">
            <SvgArrowDefs prefix={p} />
            <AreaBox x={24} y={20} w={322} h={150} title="Parent Repo Tree (HEAD)" tone="accent" active>
              <FileChip x={14} y={44} w={294} h={26} name="100644 blob   app.go" />
              <FileChip x={14} y={76} w={294} h={26} name="100644 blob   .gitmodules (URL)" tone="warn" />
              <FileChip x={14} y={108} w={294} h={28} name="160000 commit 3f9c2a8  vendor/lib" tone="accent" />
            </AreaBox>
            <FlowArrow prefix={p} x1={346} y1={142} x2={428} y2={114} tone="accent" label="pins exact SHA" />
            <AreaBox x={432} y={26} w={304} h={138} title="Submodule Repo (vendor/lib)" subtitle="Independent Git history" tone="ok">
              <CommitNode x={74} y={96} label="a1b2" w={62} />
              <CommitNode x={166} y={96} label="3f9c2a8" sub="PINNED ✓" tone="ok" w={82} h={40} />
              <CommitNode x={256} y={96} label="9d4e" sub="newer (+)" tone="warn" dashed w={68} h={40} />
              <FlowArrow prefix={p} x1={124} y1={96} x2={106} y2={96} />
              <FlowArrow prefix={p} x1={220} y1={96} x2={208} y2={96} tone="warn" dashed />
            </AreaBox>
          </svg>
        ),
      },
    ],
  },
};
