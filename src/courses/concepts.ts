export type NonLinuxCourseId =
  | "git"
  | "docker"
  | "cicd"
  | "aws"
  | "iac"
  | "k8s"
  | "sre"
  | "go"
  | "capstone";

export type ProgressCourseId = "linux" | NonLinuxCourseId;

export interface CourseConcept {
  id: string;
  courseId: NonLinuxCourseId;
  moduleCode: string;
  titleEn: string;
  summaryMy: string;
}

/**
 * Authoritative concept registry for all non-Linux courses (Node CLI & browser safe).
 * Every non-Linux quiz question MUST reference concept IDs belonging strictly to its own course.
 */
export const COURSE_CONCEPT_REGISTRY: readonly CourseConcept[] = [
  // ── 02. Git ──
  {
    id: "git.objects",
    courseId: "git",
    moduleCode: "G.1",
    titleEn: "Git Object Store (Blob, Tree, Commit, Tag)",
    summaryMy: "`.git/objects/` ထဲတွင် content ကို blob၊ directory mapping ကို tree၊ snapshot ကို commit အဖြစ် content-addressable hash ဖြင့် သိမ်းဆည်းပုံ။",
  },
  {
    id: "git.repo.config-scopes",
    courseId: "git",
    moduleCode: "G.1",
    titleEn: "Git Config Scope Hierarchy (system → global → local)",
    summaryMy: "`--system`, `--global`, `--local` config သုံးဆင့်ကို နောက်ဆုံးဆင့်က အနိုင်ရအောင် ဖတ်ပြီး `--show-origin` ဖြင့် ဘယ်ဖိုင်မှ လာသည်ကို စစ်ဆေးခြင်း။",
  },
  {
    id: "git.repo.three-state",
    courseId: "git",
    moduleCode: "G.1",
    titleEn: "Working Tree, Staging Index & Repository",
    summaryMy: "ဖိုင်တစ်ခုသည် Working Tree → Staging Index (`git add`) → Repository (`git commit`) သို့ ရွေ့လျားပုံနှင့် `git status -sb` ၏ XY column အနက်ဖွင့်။",
  },
  {
    id: "git.ignore.secrets",
    courseId: "git",
    moduleCode: "G.1",
    titleEn: "Secret Hygiene with .gitignore and git rm --cached",
    summaryMy: "`.env`, key, credential များကို ပထမ commit မတိုင်မီ ပိတ်ခြင်းနှင့် already-tracked secret ကို `git rm --cached` ဖြင့် tracking မှ ဖြုတ်ခြင်း။",
  },
  {
    id: "git.workflow.atomic",
    courseId: "git",
    moduleCode: "G.1",
    titleEn: "Atomic Commit Workflow (status → diff → add -p → commit)",
    summaryMy: "Logical change တစ်ခုလျှင် commit တစ်ခုဖြစ်အောင် status/diff/add -p/diff --staged/commit အစဉ်လိုက် လုပ်ခြင်း။",
  },
  {
    id: "git.undo.revert",
    courseId: "git",
    moduleCode: "G.2",
    titleEn: "Safe Shared-Branch Undo (git revert vs reset)",
    summaryMy: "Push ပြီးသား shared branch တွင် history မဖျက်ဘဲ `git revert` ဖြင့် inverse commit ဖန်တီးခြင်း။",
  },
  {
    id: "git.undo.restore",
    courseId: "git",
    moduleCode: "G.2",
    titleEn: "git restore for Working Tree and Staging Index",
    summaryMy: "`git restore <file>` ဖြင့် working tree ပြင်ဆင်ချက်ကို ဖျက်ခြင်းနှင့် `git restore --staged` ဖြင့် index မှ unstage လုပ်ခြင်း။",
  },
  {
    id: "git.reset.modes",
    courseId: "git",
    moduleCode: "G.2",
    titleEn: "git reset --soft, --mixed, --hard Semantics",
    summaryMy: "`--soft` က commit pointer သာ၊ `--mixed` က index ပါ၊ `--hard` က working tree ပါ ပြန်ချခြင်း — local-only history အတွက်သာ။",
  },
  {
    id: "git.revision.selection",
    courseId: "git",
    moduleCode: "G.2",
    titleEn: "Revision Selection (~, ^, ranges)",
    summaryMy: "`HEAD~N` သည် first-parent အတိုင်း N ဆင့်၊ `HEAD^N` သည် Nth parent ကို ညွှန်ပြီး `A..B`/`A...B` range များဖြင့် commit စုစည်းမှုကို ရွေးခြင်း။",
  },
  {
    id: "git.merge.diff3",
    courseId: "git",
    moduleCode: "G.3",
    titleEn: "3-Way Merge Conflicts & diff3",
    summaryMy: "`merge.conflictstyle diff3` ဖြင့် common ancestor base code ကိုပါ ယှဉ်ကြည့်ပြီး conflict မှန်ကန်စွာ ဖြေရှင်းခြင်း။",
  },
  {
    id: "git.server.bare-repo",
    courseId: "git",
    moduleCode: "G.4",
    titleEn: "Bare Repository for Git Servers",
    summaryMy: "Working tree မပါဘဲ objects/refs/hooks ကိုသာ သိမ်းသော repository။ Server ပေါ်တွင် push လက်ခံရန် `git init --bare` ဖြင့် ဖန်တီးသည်။",
  },
  {
    id: "git.server.protocols",
    courseId: "git",
    moduleCode: "G.4",
    titleEn: "Git Transport Protocols (SSH, HTTPS, git, file)",
    summaryMy: "SSH/HTTPS/git/file protocol များ၏ authentication, encryption, firewall, နှင့် use-case ကွာခြားချက်။",
  },
  {
    id: "git.server.ssh-access",
    courseId: "git",
    moduleCode: "G.4",
    titleEn: "SSH Access and git-shell",
    summaryMy: "`authorized_keys` နှင့် `git-shell` ဖြင့် Git command များကိုသာ ခွင့်ပြုပြီး server shell ကို ကန့်သတ်ခြင်း။",
  },
  {
    id: "git.server.hooks",
    courseId: "git",
    moduleCode: "G.4",
    titleEn: "Server-Side Hooks and Push Policy",
    summaryMy: "`pre-receive`/`update` hook ဖြင့် branch protection, secret scanning, နှင့် commit policy ကို push မလက်ခံမီ စစ်ဆေးခြင်း။",
  },
  {
    id: "git.branch.pointer",
    courseId: "git",
    moduleCode: "G.3",
    titleEn: "Branch as a Movable Commit Pointer",
    summaryMy: "Branch သည် commit hash ကို ညွှန်သော movable ref ဖြစ်ပြီး commit လုပ်တိုင်း လက်ရှိ branch pointer သာ ရွေ့သွားခြင်း။",
  },
  {
    id: "git.merge.fast-forward",
    courseId: "git",
    moduleCode: "G.3",
    titleEn: "Fast-Forward vs 3-Way Merge",
    summaryMy: "Base branch တွင် commit အသစ်မရှိပါက pointer ရှေ့တိုးရုံ (fast-forward) နှင့် နှစ်ဖက်လုံး ရှိပါက 3-way merge commit ဖန်တီးခြင်း။",
  },
  {
    id: "git.rebase.interactive",
    courseId: "git",
    moduleCode: "G.3",
    titleEn: "Interactive Rebase and the Golden Rule",
    summaryMy: "`git rebase -i` ဖြင့် commit များကို reword/squash/fixup/drop လုပ်ခြင်းနှင့် shared/pushed branch ကို rebase မလုပ်ရခြင်း။",
  },
  {
    id: "git.branch.remote",
    courseId: "git",
    moduleCode: "G.3",
    titleEn: "Remote-Tracking Branches and Upstream",
    summaryMy: "`origin/main` ကဲ့သို့သော remote-tracking ref သည် နောက်ဆုံး fetch လုပ်ချိန် remote state ကို ပြပြီး `-u` ဖြင့် upstream သတ်မှတ်ခြင်း။",
  },
  {
    id: "git.distributed.fork-upstream",
    courseId: "git",
    moduleCode: "G.5",
    titleEn: "Fork, Upstream, and Pull Request Collaboration",
    summaryMy: "`origin` (သင့် fork) နှင့် `upstream` (မူရင်း) ကို ခွဲခြားပြီး fork sync, feature branch, နှင့် PR review လုပ်ခြင်း။",
  },
  {
    id: "git.distributed.patch-workflow",
    courseId: "git",
    moduleCode: "G.5",
    titleEn: "Patch-Based Contribution (format-patch/am/request-pull)",
    summaryMy: "`git format-patch` ဖြင့် commit ကို patch ဖိုင်အဖြစ် ထုတ်ပြီး `git am` ဖြင့် apply လုပ်ကာ `git request-pull` ဖြင့် summary ပေးခြင်း။",
  },
  {
    id: "git.distributed.maintainer",
    courseId: "git",
    moduleCode: "G.5",
    titleEn: "Maintainer Integration and Release Workflow",
    summaryMy: "Contributor branch/patch ကို စစ်ဆေးပေါင်းစည်းခြင်း၊ signed tag/release notes ထုတ်ခြင်း၊ နှင့် backport စီမံခြင်း။",
  },
  {
    id: "git.recovery.reflog",
    courseId: "git",
    moduleCode: "G.5",
    titleEn: "HEAD Recovery with git reflog",
    summaryMy: "`git reset --hard` မှားလုပ်မိသည့်တိုင် local HEAD movement log (`git reflog`) မှတစ်ဆင့် commit ပြန်ကယ်ခြင်း။",
  },
  {
    id: "git.debug.bisect",
    courseId: "git",
    moduleCode: "G.5",
    titleEn: "Binary Search Regression Isolation (git bisect)",
    summaryMy: "Commit များစွာကြားမှ bug စတင်ဝင်သည့် commit ကို O(log N) binary search ဖြင့် ရှာဖွေခြင်း။",
  },
  {
    id: "git.history.cherry-pick",
    courseId: "git",
    moduleCode: "G.5",
    titleEn: "Hotfix Backporting (git cherry-pick -x)",
    summaryMy: "Release branch သို့ hotfix ကူးတင်ရာတွင် `-x` ဖြင့် မူရင်း commit provenance မှတ်တမ်းချန်ထားခြင်း။",
  },
  {
    id: "git.github.pull-request",
    courseId: "git",
    moduleCode: "G.6",
    titleEn: "GitHub Pull Request Workflow",
    summaryMy: "Issue → branch → commit → PR → review → merge လုပ်ငန်းစဉ်၊ PR template, CODEOWNERS, နှင့် merge strategy။",
  },
  {
    id: "git.github.actions",
    courseId: "git",
    moduleCode: "G.6",
    titleEn: "GitHub Actions Permissions and Security",
    summaryMy: "Workflow `permissions`, `GITHUB_TOKEN`, OIDC, action SHA pinning, နှင့် `pull_request_target` အန္တရာယ်။",
  },
  {
    id: "git.github.protection",
    courseId: "git",
    moduleCode: "G.6",
    titleEn: "Branch Protection, Rulesets, and Secret Scanning",
    summaryMy: "Protected branch, required checks/reviews, signed commits, Dependabot, နှင့် push protection ဖြင့် repository ကို ကာကွယ်ခြင်း။",
  },
  {
    id: "git.security.secret-rotation",
    courseId: "git",
    moduleCode: "G.8",
    titleEn: "Leaked Secret Incident Response (Revoke First)",
    summaryMy: "Repository ထဲ credential ပေါက်ကြားလျှင် history rewrite ထက် အရင်ဆုံး key revoke/rotate လုပ်ရခြင်း။",
  },
  {
    id: "git.security.hooks-enforcement",
    courseId: "git",
    moduleCode: "G.8",
    titleEn: "Client Hooks vs Server-Side/CI Policy Enforcement",
    summaryMy: "Local pre-commit hook ကို `--no-verify` ဖြင့် ကျော်နိုင်၍ server-side push protection နှင့် CI gate မဖြစ်မနေ လိုအပ်ခြင်း။",
  },
  {
    id: "git.workflow.force-with-lease",
    courseId: "git",
    moduleCode: "G.4",
    titleEn: "Safe Force Push (--force-with-lease vs --force)",
    summaryMy: "Feature branch rebase ပြီး push လုပ်ရာတွင် teammate ၏ push အသစ်ကို မဖျက်မိစေရန် `--force` အစား `--force-with-lease` သုံးခြင်း။",
  },
  {
    id: "git.worktrees.hotfix",
    courseId: "git",
    moduleCode: "G.6",
    titleEn: "Parallel Branch Checkouts with git worktree",
    summaryMy: "WIP feature branch ကို stash/commit မလုပ်ဘဲ production hotfix branch ကို သီးခြား directory (`git worktree add`) ဖြင့် ပြိုင်တူ ဖွင့်ပြင်ခြင်း။",
  },
  {
    id: "git.tools.stash",
    courseId: "git",
    moduleCode: "G.7",
    titleEn: "Stash Stack, Apply vs Pop, and Recovery",
    summaryMy: "`git stash push -u`, `apply`/`pop` ကွာခြားချက်၊ conflict ဖြစ်ပါက `stash branch` ဖြင့် ပြန်ကယ်ခြင်းနှင့် WIP ကို မဆုံးရှုံးစေရန် စီမံခြင်း။",
  },
  {
    id: "git.tools.clean",
    courseId: "git",
    moduleCode: "G.7",
    titleEn: "Safe Destructive Cleanup (git clean -n vs -f vs -x)",
    summaryMy: "`git clean -n` dry-run ဖြင့် ကြိုစစ်ပြီး `-f`, `-d`, `-x`, `-X` ကွာခြားချက်ကို နားလည်ကာ ignored `.env` ကဲ့သို့ local state ကို မဖျက်မိစေရန် စီမံခြင်း။",
  },
  {
    id: "git.tools.bundle",
    courseId: "git",
    moduleCode: "G.7",
    titleEn: "Offline Repository Transfer with git bundle",
    summaryMy: "`git bundle create --all`, `git bundle verify`, bundle မှ clone/fetch လုပ်ခြင်းနှင့် incremental bundle ၏ prerequisite commit လိုအပ်ချက်။",
  },
  {
    id: "git.tools.submodule",
    courseId: "git",
    moduleCode: "G.7",
    titleEn: "Submodule Gitlink Pinning and Update Discipline",
    summaryMy: "Parent tree ထဲတွင် mode `160000` gitlink အဖြစ် exact SHA ကို pin လုပ်ခြင်း၊ `.gitmodules` mapping၊ `update --init --recursive` နှင့် pointer drift အန္တရာယ်။",
  },
  {
    id: "git.tools.rerere",
    courseId: "git",
    moduleCode: "G.7",
    titleEn: "Conflict Resolution Reuse (git rerere)",
    summaryMy: "`rerere.enabled` ဖြင့် conflict preimage/postimage ကို မှတ်ထားပြီး တူညီသော conflict ကို ပြန်သုံးခြင်း၊ `rerere status/diff/forget` ဖြင့် stale resolution ကို စစ်ဆေးခြင်း။",
  },
  {
    id: "git.custom.include-if",
    courseId: "git",
    moduleCode: "G.8",
    titleEn: "Conditional Git Config Includes (includeIf)",
    summaryMy: "Directory/Remote အလိုက် Config ခွဲဖတ်သော Conditional Includes (`includeIf`)။",
  },
  {
    id: "git.custom.gitattributes",
    courseId: "git",
    moduleCode: "G.8",
    titleEn: "Git Attributes (.gitattributes): Line Endings, Binary, Filters & Export",
    summaryMy: "`.gitattributes` ဖြင့် Line Endings, Binary Diffs, Clean/Smudge Filters နှင့် Archive Export စီမံခြင်း။",
  },
  {
    id: "git.custom.server-receive",
    courseId: "git",
    moduleCode: "G.8",
    titleEn: "Bare Server Hardening (receive.fsckObjects, denyNonFastForwards, denyDeletes)",
    summaryMy: "Bare Server တွင် Object Integrity, Force-Push Block နှင့် Branch Delete Block တွဲဖက်ဖွင့်လှစ်ခြင်း။",
  },
  {
    id: "git.custom.config-rce",
    courseId: "git",
    moduleCode: "G.8",
    titleEn: "Untrusted .git/config RCE Vectors & safe.directory Hardening",
    summaryMy: "Untrusted `.git/config` RCE Keys (`core.hooksPath`, `core.fsmonitor`, `filter.*`) နှင့် `safe.directory` ကာကွယ်ရေး။",
  },
  {
    id: "git.interop.bridges",
    courseId: "git",
    moduleCode: "G.9",
    titleEn: "Bidirectional VCS Bridges (git-svn, git-remote-hg, git-p4)",
    summaryMy: "Git ကို SVN/Hg/Perforce client အဖြစ် သုံးသော bidirectional bridge များ၏ linear-history ကန့်သတ်ချက်နှင့် SHA rewrite အန္တရာယ်။",
  },
  {
    id: "git.migration.fast-import",
    courseId: "git",
    moduleCode: "G.9",
    titleEn: "One-Way Migration & Custom git fast-import Streams",
    summaryMy: "SVN/Hg/Perforce/backup snapshot များကို `git fast-import` (`mark`, `from`, `data <bytes>`, `deleteall`) နှင့် post-import ref cleanup ဖြင့် Git သို့ တစ်ကြိမ်တည်း ပြောင်းရွှေ့ခြင်း။",
  },
  {
    id: "git.migration.scrub-mailmap",
    courseId: "git",
    moduleCode: "G.9",
    titleEn: "Pre-Push History Scrubbing (git filter-repo) & Author Normalization (.mailmap)",
    summaryMy: "Migration repo ကို ပထမဆုံး push မလုပ်မီ secrets/binaries/legacy metadata ကို `git filter-repo` ဖြင့် ရှင်းလင်းပြီး `.mailmap` ဖြင့် author identity ညှိခြင်း။",
  },
  {
    id: "git.scale.partial-sparse-lfs",
    courseId: "git",
    moduleCode: "G.9",
    titleEn: "Modern Large-Repo Scale (Partial Clone, Sparse-Checkout, Scalar & Git LFS)",
    summaryMy: "Monorepo နှင့် large binary assets များအတွက် `--filter=blob:none` partial clone, cone-mode `sparse-checkout`, `scalar`, နှင့် Git LFS အသုံးချခြင်း။",
  },
  {
    id: "git.internals.packfiles",
    courseId: "git",
    moduleCode: "G.10",
    titleEn: "Git Plumbing Inspection (git cat-file -p & Packfiles)",
    summaryMy: "`git cat-file -p` ဖြင့် raw commit/tree/blob objects များကို စစ်ဆေးခြင်းနှင့် loose objects များကို delta-compressed packfiles အဖြစ် သိမ်းဆည်းပုံ။",
  },
  {
    id: "git.internals.plumbing",
    courseId: "git",
    moduleCode: "G.10",
    titleEn: "Plumbing vs Porcelain & Content-Addressable Object Graph",
    summaryMy: "Plumbing နှင့် Porcelain ခွဲခြားမှုနှင့် Content-Addressable Object Graph (Blob/Tree/Commit/Tag)။",
  },
  {
    id: "git.internals.refs-refspec",
    courseId: "git",
    moduleCode: "G.10",
    titleEn: "Git References, Packed-Refs, Symbolic HEAD & Refspecs",
    summaryMy: "Git References, Packed-Refs, Symbolic HEAD နှင့် Refspec (`[+]<src>:<dst>`) Mapping။",
  },
  {
    id: "git.internals.transfer-protocols",
    courseId: "git",
    moduleCode: "G.10",
    titleEn: "Dumb/Smart Transfer Protocols & Wire Protocol v2",
    summaryMy: "Dumb HTTP နှင့် Smart Protocol (`upload-pack`/`receive-pack`, pkt-line, Wire Protocol v2)။",
  },
  {
    id: "git.internals.recovery-gc",
    courseId: "git",
    moduleCode: "G.10",
    titleEn: "Forensic Dangling Object Recovery, Maintenance & Secret Purging",
    summaryMy: "Reflog မဲ့ Dangling Object Recovery (`git fsck --full`), Maintenance နှင့် Secret Blob ရှင်းထုတ်ခြင်း။",
  },
  {
    id: "git.internals.security-fsck",
    courseId: "git",
    moduleCode: "G.10",
    titleEn: "Object Integrity (fsckObjects), SHA-256 & /.git Exposure Defense",
    summaryMy: "Object Integrity Hardening (`transfer.fsckObjects`), SHA-256/SHA-1DC နှင့် `/.git` Exposure ကာကွယ်ခြင်း။",
  },

  // ── 03. Docker ──
  {
    id: "docker.orientation.app-vs-system",
    courseId: "docker",
    moduleCode: "D.0",
    titleEn: "Application Containers vs System Containers & Immutability",
    summaryMy: "Application container နှင့် System container ကွာခြားချက်၊ minimal immutable artifact မူနှင့် production တွင် SSH/live mutation ရှောင်ကြဉ်ခြင်း။",
  },
  {
    id: "docker.orientation.runtime-stack",
    courseId: "docker",
    moduleCode: "D.0",
    titleEn: "Container Runtime Stack (Docker Daemon vs Rootless Podman & CRI)",
    summaryMy: "Docker daemon stack (`dockerd → containerd → runc`), daemonless rootless Podman (`conmon + crun`) နှင့် Kubernetes CRI နှိုင်းယှဉ်ချက်။",
  },
  {
    id: "docker.orientation.cli-lifecycle",
    courseId: "docker",
    moduleCode: "D.0",
    titleEn: "Core Container CLI Lifecycle (run, ps, logs, exec, inspect, stats, rm)",
    summaryMy: "Container CLI lifecycle (`run`, `ps`, `logs`, `exec`, `inspect`, `stats`, `rm`) ဖြင့် service run, observe, debug နှင့် teardown ပြုလုပ်ခြင်း။",
  },
  {
    id: "docker.orientation.loopback-port-safety",
    courseId: "docker",
    moduleCode: "D.0",
    titleEn: "Loopback Port Binding (-p 127.0.0.1) & Firewall Bypass Defense",
    summaryMy: "`-p 8080:80` ၏ `0.0.0.0` exposure နှင့် firewall NAT bypass ကို ရှောင်ရန် `-p 127.0.0.1:8080:80` loopback binding အမြဲသုံးခြင်း။",
  },
  {
    id: "docker.threats.risk-threat-mitigation",
    courseId: "docker",
    moduleCode: "D.1",
    titleEn: "Risk, Threat, Mitigation & Container Threat Modeling",
    summaryMy: "Risk (ထိခိုက်မှု), Threat (တိုက်ခိုက်လမ်းကြောင်း), နှင့် Mitigation (ကာကွယ်မှု) ခွဲခြားပြီး container threat modeling ပြုလုပ်ခြင်း။",
  },
  {
    id: "docker.threats.attack-vectors",
    courseId: "docker",
    moduleCode: "D.1",
    titleEn: "Container Lifecycle Attack Vectors & Threat Actors",
    summaryMy: "Container lifecycle တစ်လျှောက် (code, image, supply chain, misconfig, host, network, secrets, runtime) attack vectors နှင့် threat actors များကို မြေပုံဆွဲခြင်း။",
  },
  {
    id: "docker.threats.security-boundaries",
    courseId: "docker",
    moduleCode: "D.1",
    titleEn: "Containers as Weak Security Boundaries & Chained Escapes",
    summaryMy: "Shared-kernel container ၏ security boundary အားနည်းချက်နှင့် App CVE → escape → host root chained attack path ကို နားလည်ကာကွယ်ခြင်း။",
  },
  {
    id: "docker.threats.multitenancy",
    courseId: "docker",
    moduleCode: "D.1",
    titleEn: "Container Multitenancy, VMs & Kubernetes Namespace Limits",
    summaryMy: "Untrusted multitenancy အတွက် VM/dedicated node ခွဲခြားမှုနှင့် Kubernetes Namespace/RBAC သည် host-level escape ကို မတားနိုင်ကြောင်း နားလည်ခြင်း။",
  },
  {
    id: "docker.threats.security-principles",
    courseId: "docker",
    moduleCode: "D.1",
    titleEn: "Least Privilege, Defense in Depth, Attack Surface & Blast Radius",
    summaryMy: "Least Privilege, Defense in Depth, Attack Surface Reduction, Blast Radius Limiting နှင့် Segregation of Duties ၅ ချက်ကို လက်တွေ့အသုံးချခြင်း။",
  },
  {
    id: "docker.kernel.syscalls",
    courseId: "docker",
    moduleCode: "D.2",
    titleEn: "Linux System Calls & Shared Kernel Attack Surface",
    summaryMy: "User-space container process များက shared host Linux kernel ဆီ syscalls ခေါ်ဆိုပုံကို `strace` ဖြင့် စစ်ဆေးပြီး syscall attack surface ကို နားလည်ခြင်း။",
  },
  {
    id: "docker.permissions.dac-suid",
    courseId: "docker",
    moduleCode: "D.2",
    titleEn: "Linux DAC File Permissions, SUID/SGID & UID Reset",
    summaryMy: "Linux DAC `rwx` ဖိုင်ခွင့်ပြုချက်များ၊ SUID/SGID bit ၏ privilege escalation အန္တရာယ်နှင့် modern interpreter UID reset ယန္တရား။",
  },
  {
    id: "docker.capabilities.sets",
    courseId: "docker",
    moduleCode: "D.2",
    titleEn: "Linux Capabilities, Five Capability Sets & Least-Privilege Dropping",
    summaryMy: "Linux capabilities နှင့် capability sets ၅ မျိုး (Effective, Permitted, Inheritable, Bounding, Ambient) ကို စစ်ဆေးပြီး `--cap-drop=ALL` ဖြင့် ကန့်သတ်ခြင်း။",
  },
  {
    id: "docker.security.priv-esc",
    courseId: "docker",
    moduleCode: "D.2",
    titleEn: "Container Privilege Escalation & no-new-privileges Defense",
    summaryMy: "SUID binaries, excessive capabilities (`CAP_SYS_ADMIN`), နှင့် host bind mounts မှ privilege escalation ကို `--security-opt=no-new-privileges:true` ဖြင့် ပိတ်ဆို့ခြင်း။",
  },
  {
    id: "docker.cgroups.v2-hierarchy",
    courseId: "docker",
    moduleCode: "D.3",
    titleEn: "cgroups v2 Unified Hierarchy & Resource Controllers",
    summaryMy: "Rocky Linux 9/10 ၏ cgroups v2 unified hierarchy (`/sys/fs/cgroup`) နှင့် resource controllers (`memory`, `cpu`, `pids`, `io`) တည်ဆောက်ပုံ။",
  },
  {
    id: "docker.cgroups.memory-cpu-limits",
    courseId: "docker",
    moduleCode: "D.3",
    titleEn: "Container Memory, Swap & CPU Quota Limits",
    summaryMy: "Container `memory.max`, `memory.swap.max` (`--memory-swap`), နှင့် `cpu.max` (`--cpus`) quota ကန့်သတ်ချက်များကို သတ်မှတ်စစ်ဆေးခြင်း။",
  },
  {
    id: "docker.cgroups.pids-forkbomb",
    courseId: "docker",
    moduleCode: "D.3",
    titleEn: "PIDs Limit (--pids-limit) & Fork Bomb DoS Defense",
    summaryMy: "`--pids-limit` (`pids.max`) ဖြင့် fork bomb DoS attack ကို `EAGAIN` ဖြင့် ပိတ်ဆို့ခြင်းနှင့် `cgroup.kill` ဖြင့် atomic teardown ပြုလုပ်ခြင်း။",
  },
  {
    id: "docker.cgroups.security-hardening",
    courseId: "docker",
    moduleCode: "D.3",
    titleEn: "Cgroup Resource Hardening & Noisy-Neighbor Prevention",
    summaryMy: "Production containers များတွင် cgroup limits အပြည့်သတ်မှတ်ပြီး `/sys/fs/cgroup:rw` mount ရှောင်ကြဉ်ကာ noisy-neighbor starvation ကာကွယ်ခြင်း။",
  },
  {
    id: "docker.isolation.namespaces-overview",
    courseId: "docker",
    moduleCode: "D.4",
    titleEn: "Linux Namespaces (8 Types) & Process Visibility Isolation",
    summaryMy: "Linux Namespaces ၈ မျိုး (`UTS`, `PID`, `Mount`, `Network`, `User`, `IPC`, `Cgroup`, `Time`) ဖြင့် container process visibility ကို ခွဲထုတ်ကန့်သတ်ပုံ။",
  },
  {
    id: "docker.isolation.pid-mount-pivot",
    courseId: "docker",
    moduleCode: "D.4",
    titleEn: "PID Namespace (--fork, /proc), Mount Namespace & pivot_root vs chroot",
    summaryMy: "PID Namespace (`--fork` + `--mount-proc`) နှင့် Mount Namespace တွဲဖက်၍ `chroot` အစား `pivot_root` ဖြင့် host rootfs ကို အပြီးဖြုတ်ချပုံ။",
  },
  {
    id: "docker.isolation.netns-veth",
    courseId: "docker",
    moduleCode: "D.4",
    titleEn: "Network Namespace & Virtual Ethernet (veth) Pairs",
    summaryMy: "Network Namespace အတွင်း သီးခြား loopback/routing table ဖန်တီးပြီး `veth` pairs ဖြင့် host သို့ ချိတ်ဆက်ပုံ။",
  },
  {
    id: "docker.isolation.userns-rootless",
    courseId: "docker",
    moduleCode: "D.4",
    titleEn: "User Namespace Remapping (/proc/pid/uid_map, /etc/subuid) & Rootless Containers",
    summaryMy: "User Namespace UID remapping (`/proc/<pid>/uid_map`, `/etc/subuid`) ဖြင့် container UID 0 ကို unprivileged host UID သို့ ချိတ်ဆက်ကာ rootless isolation တည်ဆောက်ခြင်း။",
  },
  {
    id: "docker.isolation.oci-pods-hardening",
    courseId: "docker",
    moduleCode: "D.4",
    titleEn: "OCI config.json Namespaces, Pod Sharing, Host Perspective & Isolation Hardening",
    summaryMy: "OCI `config.json` namespaces, Kubernetes Pod ၏ Network/IPC မျှဝေမှု၊ host-shared namespace (`--pid=host`/`--net=host`) အန္တရာယ်နှင့် isolation hardening။",
  },
  {
    id: "docker.vm.rings-vmm",
    courseId: "docker",
    moduleCode: "D.5",
    titleEn: "CPU Privilege Rings & VMM Types (Type 1, Type 2, KVM)",
    summaryMy: "CPU Privilege Rings (Ring 0/3/-1) နှင့် VMM အမျိုးအစားများ (Type 1 bare-metal, Type 2 hosted, Linux KVM + QEMU) ၏ အလုပ်လုပ်ပုံ။",
  },
  {
    id: "docker.vm.trap-hardware-virt",
    courseId: "docker",
    moduleCode: "D.5",
    titleEn: "Trap-and-Emulate, Hardware Virtualization (VT-x/AMD-V) & Nested VMs",
    summaryMy: "Trap-and-Emulate၊ Non-Virtualizable Instructions ဖြေရှင်းနည်း ၃ မျိုး၊ Intel VT-x / AMD-V (`VMX root mode`) နှင့် Nested Virtualization/KubeVirt။",
  },
  {
    id: "docker.vm.isolation-attack-surface",
    courseId: "docker",
    moduleCode: "D.5",
    titleEn: "Hypervisor vs Shared-Kernel Attack Surface & MicroVMs",
    summaryMy: "Hypervisor (~50k LOC) နှင့် Linux Kernel (>20M LOC) attack surface နှိုင်းယှဉ်ချက်၊ CPU side-channel mitigations နှင့် Firecracker/Kata microVMs။",
  },
  {
    id: "docker.vm.security-hardening",
    courseId: "docker",
    moduleCode: "D.5",
    titleEn: "VM Boundary Selection, /dev/kvm Permissions & CPU Side-Channel Hardening",
    summaryMy: "Untrusted multitenancy အတွက် VM/microVM boundary ရွေးချယ်ခြင်း၊ `/dev/kvm` (`0660 root:kvm`) ကာကွယ်ခြင်းနှင့် `mitigations=off` မပိတ်မိစေရန် စစ်ဆေးခြင်း။",
  },
  {
    id: "docker.images.rootfs-config-oci",
    courseId: "docker",
    moduleCode: "D.6",
    titleEn: "Container Image Anatomy (RootFS, Config JSON, OCI Spec & Runtime Bundle)",
    summaryMy: "Container image တည်ဆောက်ပုံ — immutable Root Filesystem (`rootfs`), Image Configuration JSON (`USER`/`ENV`/`CMD`/`diff_ids`), OCI Spec နှင့် runtime bundle (`config.json` + `rootfs/`)။",
  },
  {
    id: "docker.images.build-security-rootless",
    courseId: "docker",
    moduleCode: "D.6",
    titleEn: "Rootless Image Builds, Multi-Stage Dockerfiles & Docker Socket Build Risk",
    summaryMy: "Rootful `/var/run/docker.sock` build access ၏ host-root အန္တရာယ်ကို ရှောင်၍ rootless Podman/Buildah, BuildKit, multi-stage Dockerfile နှင့် `.dockerignore` ဖြင့် လုံခြုံစွာ image တည်ဆောက်ခြင်း။",
  },
  {
    id: "docker.images.layers-whiteout-secrets",
    courseId: "docker",
    moduleCode: "D.6",
    titleEn: "Immutable Image Layers, Whiteout Files & BuildKit Ephemeral Secret Mounts",
    summaryMy: "Immutable image layers တွင် `RUN rm` လုပ်ရုံဖြင့် OverlayFS whiteout သာ ထည့်ပြီး secret ကျန်နေနိုင်သဖြင့် BuildKit `RUN --mount=type=secret` ကိုသာ သုံးခြင်း။",
  },
  {
    id: "docker.images.multiplatform-registry",
    courseId: "docker",
    moduleCode: "D.6",
    titleEn: "Multi-Platform OCI Image Index & Private Registry Storage Hardening",
    summaryMy: "Multi-platform OCI Image Index (`amd64`/`arm64`) ၏ architecture တစ်ခုစီကို သီးခြားစစ်ဆေးခြင်းနှင့် private VPC registry backing storage ကို လုံခြုံအောင် ပိတ်ဆို့ခြင်း။",
  },
  {
    id: "docker.images.tags-vs-digests",
    courseId: "docker",
    moduleCode: "D.6",
    titleEn: "Mutable Tags vs Immutable SHA-256 Digests & Tag Immutability",
    summaryMy: "Mutable tag (`:latest`, `:3.21`) အစား immutable `@sha256:<digest>` pin လုပ်ခြင်းနှင့် registry tag immutability ဖြင့် tag hijacking / TOCTOU bypass ကာကွယ်ခြင်း။",
  },
  {
    id: "docker.supplychain.slsa-provenance",
    courseId: "docker",
    moduleCode: "D.7",
    titleEn: "SLSA Levels & Build Provenance Attestations",
    summaryMy: "SLSA အဆင့်များ (Level 1–3) နှင့် in-toto Build Provenance Attestations ဖြင့် image ကို ဘယ် isolated CI platform တွင် မည်သို့တည်ဆောက်ခဲ့ကြောင်း cryptographically သက်သေပြခြင်း။",
  },
  {
    id: "docker.supplychain.minimal-base-hadolint",
    courseId: "docker",
    moduleCode: "D.7",
    titleEn: "Minimal Base Images, Dockerfile Hardening & Dependency Confusion",
    summaryMy: "Distroless/Wolfi/UBI-micro ကဲ့သို့ minimal base images, Hadolint lint checks နှင့် dependency confusion / slopsquatting ကာကွယ်ခြင်း။",
  },
  {
    id: "docker.supplychain.admission-digest-verify",
    courseId: "docker",
    moduleCode: "D.7",
    titleEn: "Digest Pinning, OCI Referrers & Admission Control Verification",
    summaryMy: "Immutable `@sha256:` digest pinning, OCI v1.1 Referrers API (`oras discover`) နှင့် Kyverno/OPA Admission Control ဖြင့် deploy-time signature/provenance စစ်ဆေးခြင်း။",
  },
  {
    id: "docker.vuln.cve-distro-advisories",
    courseId: "docker",
    moduleCode: "D.8",
    titleEn: "CVE, NVD & Distribution Backport Security Advisories",
    summaryMy: "MITRE/CNA CVE နှင့် NVD တစ်ခုတည်းမဟုတ်ဘဲ RHEL/Rocky/Ubuntu backport advisories (OVAL / Security Data API) တွဲဖက်စစ်ဆေးခြင်း။",
  },
  {
    id: "docker.vuln.vex-risk-triage",
    courseId: "docker",
    moduleCode: "D.8",
    titleEn: "Vulnerability Risk Management, Reachability & OpenVEX Triage",
    summaryMy: "Library reachability စိစစ်ခြင်းနှင့် OpenVEX (`affected`, `not_affected`, `fixed`, `under_investigation`) ဖြင့် auditable false-positive triage ပြုလုပ်ခြင်း။",
  },
  {
    id: "docker.vuln.immutability-rescan",
    courseId: "docker",
    moduleCode: "D.8",
    titleEn: "Immutable Container Scanning & Continuous 24h Rescanning",
    summaryMy: "Running container ထဲ live patch မလုပ်ဘဲ `--read-only` immutability ထိန်းခြင်းနှင့် Heartbleed ကဲ့သို့ အသစ်ပေါ်လာမည့် CVEs များအတွက် 24h SBOM/registry rescanning လုပ်ခြင်း။",
  },
  {
    id: "docker.vuln.scanner-variance",
    courseId: "docker",
    moduleCode: "D.8",
    titleEn: "Scanner Discrepancies, Static Binaries & Multiplatform Scanning",
    summaryMy: "Advisory feeds, won't fix, subpackages (`bind9-doc`), source/binary names (`shadow` → `passwd`), Go `.note.go.buildinfo` နှင့် `--platform` multiplatform scanning ကွာခြားချက်များ။",
  },
  {
    id: "docker.vuln.cicd-gate-patching",
    courseId: "docker",
    moduleCode: "D.8",
    titleEn: "CI/CD Fail-Closed Vulnerability Gates, Admission Control & Rapid Patching",
    summaryMy: "Trivy/Grype fail-closed gate (`--severity HIGH,CRITICAL --exit-code 1`), Kyverno/OPA admission control နှင့် Mandiant 5-day exploit window အောက် မြန်ဆန်သော rebuild/rolling patching။",
  },
  {
    id: "docker.vuln.zero-day-defense",
    courseId: "docker",
    moduleCode: "D.8",
    titleEn: "Zero-Day Vulnerabilities & Layered Blast-Radius Containment",
    summaryMy: "CVE scanners များ မမြင်နိုင်သော Zero-Day (~70% exploits) ကို minimal image, non-root, `--read-only`, `--cap-drop=ALL`, seccomp/SELinux နှင့် eBPF runtime detection ဖြင့် ကာကွယ်ခြင်း။",
  },
  {
    id: "docker.build.layer-cache",
    courseId: "docker",
    moduleCode: "D.2",
    titleEn: "Dockerfile Layer Caching Order",
    summaryMy: "Dependency manifest (`package.json`) ကို source code ထက်အရင် `COPY` လုပ်၍ BuildKit layer cache အသုံးချခြင်း။",
  },
  {
    id: "docker.build.buildkit-secrets",
    courseId: "docker",
    moduleCode: "D.2",
    titleEn: "BuildKit Ephemeral Build Secrets",
    summaryMy: "`RUN --mount=type=secret` သုံးခြင်းဖြင့် private token များ image layer နှင့် `docker history` ထဲ မကျန်အောင် ကာကွယ်ခြင်း။",
  },
  {
    id: "docker.runtime.exec-form",
    courseId: "docker",
    moduleCode: "D.2",
    titleEn: "CMD/ENTRYPOINT Exec Form & PID 1 SIGTERM",
    summaryMy: "Exec form (`[\"/app/server\"]`) သုံးမှ app ကိုယ်တိုင် PID 1 ဖြစ်ပြီး `SIGTERM` graceful shutdown ရရှိခြင်း။",
  },
  {
    id: "docker.compose.secrets",
    courseId: "docker",
    moduleCode: "D.5",
    titleEn: "Compose File-Based Secrets vs Env Vars",
    summaryMy: "Plaintext env vars အစား `/run/secrets/*` tmpfs mount သုံး၍ `docker inspect` / crash dump leak လျှော့ချခြင်း။",
  },
  {
    id: "docker.security.privileged-socket",
    courseId: "docker",
    moduleCode: "D.6",
    titleEn: "Host Escape Risks (--privileged & docker.sock)",
    summaryMy: "`--privileged` နှင့် `/var/run/docker.sock` mount သည် host root-equivalent access ဖြစ်၍ production တွင် ရှောင်ကြဉ်ခြင်း။",
  },
  {
    id: "docker.ops.oom-exit137",
    courseId: "docker",
    moduleCode: "D.6",
    titleEn: "Diagnosing Exit Code 137 & OOMKilled",
    summaryMy: "Container memory limit (`cgroup`) ကျော်လွန်၍ kernel OOM killer က `SIGKILL` (128+9=137) ပို့ခြင်းကို စစ်ဆေးခြင်း။",
  },
  {
    id: "docker.podman.selinux-relabel",
    courseId: "docker",
    moduleCode: "D.8",
    titleEn: "Rootless Podman & SELinux Bind Mount Relabeling",
    summaryMy: "SELinux Enforcing Rocky Linux တွင် bind mount ကို `:Z` (private) သို့ `:z` (shared) label ဖြင့် ခွင့်ပြုခြင်း။",
  },
  {
    id: "docker.network.bridge-internal",
    courseId: "docker",
    moduleCode: "D.3",
    titleEn: "User-Defined Bridge DNS & Internal Tier Segmentation",
    summaryMy: "Default `bridge` တွင် automatic DNS မပါ၍ user-defined bridge နှင့် `internal: true` backend network ဖြင့် DB tier ကို internet မှ ခွဲထုတ်ခြင်း။",
  },
  {
    id: "docker.storage.volumes-backup",
    courseId: "docker",
    moduleCode: "D.4",
    titleEn: "Persistent Named Volumes & Consistent Database Backup",
    summaryMy: "Container writable layer သည် ephemeral ဖြစ်၍ named volume နှင့် consistent `pg_dump` / volume tarball backup ပြုလုပ်ခြင်း။",
  },
  {
    id: "docker.supplychain.sbom-cosign",
    courseId: "docker",
    moduleCode: "D.7",
    titleEn: "OCI SBOM Generation, Trivy Scanning & Cosign Verification",
    summaryMy: "Image build တိုင်း SBOM (`syft`), vulnerability scan (`trivy`), နှင့် cryptographic signature (`cosign`) ဖြင့် supply-chain integrity စစ်ဆေးခြင်း။",
  },

  // ── 04. CI/CD ──
  {
    id: "cicd.dora.metrics",
    courseId: "cicd",
    moduleCode: "CI.1",
    titleEn: "DORA Four Key Delivery Metrics",
    summaryMy: "Deployment Frequency, Lead Time for Changes, Change Failure Rate, နှင့် Time to Restore Service (MTTR)။",
  },
  {
    id: "cicd.security.script-injection",
    courseId: "cicd",
    moduleCode: "CI.3",
    titleEn: "Workflow Script Injection Defense",
    summaryMy: "Untrusted GitHub context (`pull_request.title`) ကို shell ထဲ တိုက်ရိုက်မထည့်ဘဲ `env:` variable မှတစ်ဆင့် safely pass လုပ်ခြင်း။",
  },
  {
    id: "cicd.security.oidc",
    courseId: "cicd",
    moduleCode: "CI.3",
    titleEn: "OIDC Short-Lived Cloud Federation",
    summaryMy: "Static long-lived AWS keys အစား OIDC JWT token ဖြင့် short-lived IAM role credentials ယူခြင်း။",
  },
  {
    id: "cicd.deploy.canary",
    courseId: "cicd",
    moduleCode: "CI.4",
    titleEn: "Progressive Canary Rollouts",
    summaryMy: "Production traffic အနည်းငယ် (5%) ကိုသာ အရင်လွှဲပြီး error rate/latency စောင့်ကြည့်ကာ တဖြည်းဖြည်း တိုးခြင်း။",
  },
  {
    id: "cicd.deploy.feature-flags",
    courseId: "cicd",
    moduleCode: "CI.4",
    titleEn: "Decoupling Deployment from Release (Feature Flags)",
    summaryMy: "Code deploy နှင့် user-facing release ကို feature flag ဖြင့် ခွဲထုတ်ပြီး redeploy မလိုဘဲ instant kill-switch လုပ်နိုင်ခြင်း။",
  },
  {
    id: "cicd.security.pr-target",
    courseId: "cicd",
    moduleCode: "CI.6",
    titleEn: "pull_request_target & Untrusted Checkout Risk",
    summaryMy: "`pull_request_target` သည် base repo write token/secrets ရရှိ၍ fork PR head code ကို checkout+run လုပ်လျှင် Pwn Request ဖြစ်နိုင်ခြင်း။",
  },
  {
    id: "cicd.security.sha-pinning",
    courseId: "cicd",
    moduleCode: "CI.6",
    titleEn: "Immutable Full Commit SHA Action Pinning",
    summaryMy: "Mutable tag (`@v4`) အစား immutable 40-char commit SHA ဖြင့် third-party actions များကို supply-chain attack မှ ကာကွယ်ခြင်း။",
  },
  {
    id: "cicd.supplychain.sbom-trivy",
    courseId: "cicd",
    moduleCode: "CI.2",
    titleEn: "SBOM Artifact Provenance & Vulnerability Gating",
    summaryMy: "CI build တွင် SBOM ထုတ်၍ CRITICAL CVE များကို fail-closed gate ဖြင့် block ပြီး immutable `@sha256` digest ကိုသာ promote လုပ်ခြင်း။",
  },
  {
    id: "cicd.deploy.rollback-approval",
    courseId: "cicd",
    moduleCode: "CI.4",
    titleEn: "Environment Approval Gates & Automated Canary Rollback",
    summaryMy: "Production deploy မတိုင်မီ manual approval + canary error-rate threshold ကျော်လျှင် automated rollback trigger ချိတ်ဆက်ခြင်း။",
  },
  {
    id: "cicd.ops.telemetry-logs",
    courseId: "cicd",
    moduleCode: "CI.5",
    titleEn: "Post-Deploy Verification & 12-Factor Telemetry Hygiene",
    summaryMy: "Deploy ပြီးနောက် smoke/health checks နှင့် `stdout` structured JSON logs (zero secrets) ဖြင့် release ကျန်းမာရေး အတည်ပြုခြင်း။",
  },

  // ── 05. AWS ──
  {
    id: "aws.iam.explicit-deny",
    courseId: "aws",
    moduleCode: "A.1",
    titleEn: "IAM Policy Evaluation & SCP Explicit Deny",
    summaryMy: "AWS policy evaluation တွင် မည်သည့် policy/SCP ၌မဆိုပါသော Explicit Deny သည် Allow အားလုံးကို အမြဲ override လုပ်ခြင်း။",
  },
  {
    id: "aws.vpc.gateway-endpoint",
    courseId: "aws",
    moduleCode: "A.2",
    titleEn: "VPC Gateway Endpoint for S3",
    summaryMy: "Private subnet မှ S3 သို့ NAT Gateway data processing fee မကျဘဲ AWS backbone ပေါ်မှ အခမဲ့ တိုက်ရိုက်ချိတ်ဆက်ခြင်း။",
  },
  {
    id: "aws.ec2.imdsv2",
    courseId: "aws",
    moduleCode: "A.3",
    titleEn: "EC2 IMDSv2 SSRF Defense",
    summaryMy: "`HttpTokens=required` (IMDSv2) ဖြင့် PUT session token တောင်းစေပြီး GET-based SSRF credential theft ကို ကာကွယ်ခြင်း။",
  },
  {
    id: "aws.ec2.ssm-session",
    courseId: "aws",
    moduleCode: "A.3",
    titleEn: "Private Access via SSM Session Manager",
    summaryMy: "Public IP, port 22, နှင့် Bastion host မလိုဘဲ IAM-authenticated, audited session ဖြင့် private EC2 ဝင်ရောက်ခြင်း။",
  },
  {
    id: "aws.db.multiaz-vs-replica",
    courseId: "aws",
    moduleCode: "A.5",
    titleEn: "RDS Multi-AZ (HA) vs Read Replicas (Scaling)",
    summaryMy: "Multi-AZ သည် synchronous replication ဖြင့် automatic failover (HA) အတွက်ဖြစ်ပြီး Read Replica သည် asynchronous read scaling အတွက်ဖြစ်ခြင်း။",
  },
  {
    id: "aws.iam.permission-boundary",
    courseId: "aws",
    moduleCode: "A.8",
    titleEn: "IAM Permission Boundaries",
    summaryMy: "Delegated IAM role creators များက မိမိခွင့်ပြုချက်ထက် ကျော်လွန်သော privilege escalation မလုပ်နိုင်အောင် maximum ceiling သတ်မှတ်ခြင်း။",
  },
  {
    id: "aws.governance.cloudtrail",
    courseId: "aws",
    moduleCode: "A.10",
    titleEn: "CloudTrail Control-Plane Audit Logging",
    summaryMy: "AWS account အတွင်း ဘယ် identity က ဘယ် API call ကို ဘယ်အချိန် ခေါ်ခဲ့သလဲ မှတ်တမ်းတင် စစ်ဆေးခြင်း။",
  },
  {
    id: "aws.finops.spot-instances",
    courseId: "aws",
    moduleCode: "A.10",
    titleEn: "EC2 Spot Instances for Fault-Tolerant Batch",
    summaryMy: "2-minute interruption ခံနိုင်သော stateless batch jobs များအတွက် EC2 cost အများဆုံး လျှော့ချနိုင်သော purchasing option။",
  },
  {
    id: "aws.vpc.sg-vs-nacl",
    courseId: "aws",
    moduleCode: "A.2",
    titleEn: "Stateful Security Groups vs Stateless NACLs (Ephemeral Ports)",
    summaryMy: "Security Group သည် stateful (return traffic auto-allowed) ဖြစ်ပြီး NACL သည် stateless ဖြစ်၍ return ephemeral ports (`1024–65535`) ဖွင့်ပေးရခြင်း။",
  },
  {
    id: "aws.storage.s3-ebs-efs",
    courseId: "aws",
    moduleCode: "A.4",
    titleEn: "Choosing S3 (Object), EBS (Single-AZ Block) & EFS (Multi-AZ POSIX)",
    summaryMy: "Object storage (S3), single-AZ low-latency block volume (EBS gp3), နှင့် multi-AZ shared NFS filesystem (EFS) တို့၏ architecture ရွေးချယ်မှု။",
  },
  {
    id: "aws.ha.elb-rto-rpo",
    courseId: "aws",
    moduleCode: "A.6",
    titleEn: "ALB Multi-AZ Failover & Disaster Recovery (RTO vs RPO)",
    summaryMy: "RTO (recovery speed target) နှင့် RPO (max acceptable data loss) အပေါ်အခြေခံပြီး Backup/Restore, Pilot Light, Warm Standby, Active-Active ရွေးချယ်ခြင်း။",
  },
  {
    id: "aws.security.kms-envelope",
    courseId: "aws",
    moduleCode: "A.9",
    titleEn: "KMS Envelope Encryption, TLS & Secrets Manager Rotation",
    summaryMy: "KMS Customer Managed Key ဖြင့် Data Encryption Key (DEK) ကို wrap လုပ်သည့် envelope encryption နှင့် automated secret rotation။",
  },

  // ── 06. IaC (Terraform) ──
  {
    id: "iac.hcl.sensitive-state",
    courseId: "iac",
    moduleCode: "TF.2",
    titleEn: "Terraform sensitive = true vs State File Plaintext",
    summaryMy: "`sensitive = true` သည် CLI output တွင်သာ ဖုံးပေးပြီး state file ထဲ plaintext ကျန်နေနိုင်၍ encrypted remote state + secret manager လိုအပ်ခြင်း။",
  },
  {
    id: "iac.state.locking",
    courseId: "iac",
    moduleCode: "TF.3",
    titleEn: "Remote State Locking & Concurrency Protection",
    summaryMy: "Engineer နှစ်ဦး တစ်ပြိုင်နက် `terraform apply` run ၍ remote state file corrupt ဖြစ်ခြင်းကို state lock ဖြင့် ကာကွယ်ခြင်း။",
  },
  {
    id: "iac.state.moved-block",
    courseId: "iac",
    moduleCode: "TF.5",
    titleEn: "Zero-Downtime Refactoring with moved Blocks",
    summaryMy: "Declarative `moved {}` block သုံး၍ production resource ကို destroy/recreate မဖြစ်စေဘဲ module address ပြောင်းရွှေ့ခြင်း။",
  },
  {
    id: "iac.ops.drift-detection",
    courseId: "iac",
    moduleCode: "TF.6",
    titleEn: "Configuration Drift Detection & Reconciliation",
    summaryMy: "Console မှ manual ပြင်ဆင်မှုကြောင့် IaC state နှင့် real infra ကွဲလွဲခြင်း (drift) ကို `terraform plan` ဖြင့် စစ်ဆေးညှိနှိုင်းခြင်း။",
  },
  {
    id: "iac.workflow.saved-plan",
    courseId: "iac",
    moduleCode: "TF.1",
    titleEn: "Immutable Plan Artifact (terraform plan -out=tfplan)",
    summaryMy: "CI/CD review ပြီးမှ apply လုပ်ချိန် plan-to-apply drift မဖြစ်စေရန် `terraform plan -out=tfplan` ဖြင့် saved plan file ကိုသာ apply လုပ်ခြင်း။",
  },
  {
    id: "iac.modules.version-pinning",
    courseId: "iac",
    moduleCode: "TF.4",
    titleEn: "Supply-Chain Module Version & SHA Pinning",
    summaryMy: "Third-party Terraform module များကို mutable branch (`?ref=main`) အစား exact semantic version သို့ commit SHA ဖြင့် pin လုပ်ခြင်း။",
  },
  {
    id: "iac.state.plan-replacement",
    courseId: "iac",
    moduleCode: "TF.1",
    titleEn: "Interpreting Plan `# forces replacement` (-/+)",
    summaryMy: "`terraform plan` output တွင် `-/+ destroy and then create replacement` (`# forces replacement`) ကို ဖတ်ရှုပြီး production downtime ကြိုတင်ကာကွယ်ခြင်း။",
  },
  {
    id: "iac.state.inspection-recovery",
    courseId: "iac",
    moduleCode: "TF.5",
    titleEn: "Safe State Backup, Inspection & Lock Recovery",
    summaryMy: "State edit မလုပ်မီ `terraform state pull > backup.tfstate` ယူခြင်းနှင့် active CI run မရှိကြောင်း အတည်ပြုပြီးမှသာ `force-unlock` သုံးခြင်း။",
  },

  // ── 07. Kubernetes ──
  {
    id: "k8s.probes.readiness-liveness",
    courseId: "k8s",
    moduleCode: "K.2",
    titleEn: "readinessProbe vs livenessProbe",
    summaryMy: "readinessProbe fail လျှင် Service Endpoints မှ ဖယ်ရှားပြီး livenessProbe fail လျှင် kubelet က container ကို restart လုပ်ခြင်း။",
  },
  {
    id: "k8s.security.pss-restricted",
    courseId: "k8s",
    moduleCode: "K.5",
    titleEn: "Pod Security Standards (Restricted Profile)",
    summaryMy: "`runAsNonRoot`, `allowPrivilegeEscalation: false`, `capabilities.drop: [ALL]`, နှင့် `RuntimeDefault` seccomp profile သတ်မှတ်ခြင်း။",
  },
  {
    id: "k8s.rbac.auth-can-i",
    courseId: "k8s",
    moduleCode: "K.6",
    titleEn: "RBAC Least-Privilege Verification (auth can-i)",
    summaryMy: "`kubectl auth can-i --as=system:serviceaccount:<ns>:<sa>` ဖြင့် ServiceAccount ၏ တကယ့် RBAC permission ကို စစ်ဆေးခြင်း။",
  },
  {
    id: "k8s.gitops.argocd-pull",
    courseId: "k8s",
    moduleCode: "K.9",
    titleEn: "Pull-Based GitOps (ArgoCD) Security Model",
    summaryMy: "External CI သို့ cluster-admin credentials မပေးဘဲ cluster အတွင်းရှိ controller က Git state ကို pull-reconcile လုပ်ခြင်း။",
  },
  {
    id: "k8s.network.default-deny",
    courseId: "k8s",
    moduleCode: "K.3",
    titleEn: "Default-Deny NetworkPolicy East-West Segmentation",
    summaryMy: "Kubernetes default တွင် pods အားလုံး အချင်းချင်း ချိတ်ဆက်ခွင့်ရှိနေ၍ default-deny NetworkPolicy ဖြင့် lateral movement ကို ပိတ်ဆို့ခြင်း။",
  },
  {
    id: "k8s.ops.etcd-backup",
    courseId: "k8s",
    moduleCode: "K.7",
    titleEn: "etcd Snapshot Backup & Cluster Recovery",
    summaryMy: "Cluster object state အားလုံး သိမ်းဆည်းရာ etcd ကို `etcdctl snapshot save` ဖြင့် backup ယူပြီး disaster recovery ပြန်တင်ခြင်း။",
  },
  {
    id: "k8s.troubleshoot.crashloop-oom",
    courseId: "k8s",
    moduleCode: "K.1",
    titleEn: "Diagnosing CrashLoopBackOff, OOMKilled (137) & Previous Logs",
    summaryMy: "`kubectl describe pod` နှင့် `kubectl logs --previous` ဖြင့် Exit Code 137 (`OOMKilled`) နှင့် application crash (Exit 1) ကို ခွဲခြားစစ်ဆေးခြင်း။",
  },
  {
    id: "k8s.network.service-dns",
    courseId: "k8s",
    moduleCode: "K.3",
    titleEn: "Service Selector/Endpoints & CoreDNS Egress",
    summaryMy: "Service selector mismatch ကြောင့် Endpoints empty ဖြစ်ခြင်းနှင့် Default-Deny NetworkPolicy တွင် UDP/TCP 53 DNS egress ဖွင့်ပေးရန် လိုအပ်ခြင်း။",
  },
  {
    id: "k8s.storage.pvc-binding",
    courseId: "k8s",
    moduleCode: "K.4",
    titleEn: "PVC Pending Diagnosis & ReadWriteOnce Access Mode",
    summaryMy: "PVC `Pending` ဖြစ်ရခြင်း (StorageClass mismatch / WaitForFirstConsumer) နှင့် `ReadWriteOnce` volume ကို multi-node pods တွင် attach မရခြင်း။",
  },
  {
    id: "k8s.packaging.helm-kustomize",
    courseId: "k8s",
    moduleCode: "K.8",
    titleEn: "Helm Charts vs Kustomize Overlays",
    summaryMy: "Versioned third-party packages အတွက် Helm (`helm template` + `--atomic`) နှင့် template-free environment patches အတွက် Kustomize ရွေးချယ်ခြင်း။",
  },

  // ── 08. SRE & Observability ──
  {
    id: "sre.metrics.cardinality",
    courseId: "sre",
    moduleCode: "S.2",
    titleEn: "Prometheus Metric Label Cardinality Control",
    summaryMy: "`user_id`/`email` ကဲ့သို့ unbounded labels ကြောင့် time-series cardinality explosion နှင့် Prometheus OOM မဖြစ်အောင် ကာကွယ်ခြင်း။",
  },
  {
    id: "sre.slo.error-budget",
    courseId: "sre",
    moduleCode: "S.6",
    titleEn: "SLI, SLO & Error Budget Calculation",
    summaryMy: "30-day 99.9% availability SLO ၏ error budget (0.1% ≈ 43.2 minutes) နှင့် release velocity vs reliability trade-off။",
  },
  {
    id: "sre.incident.blameless-postmortem",
    courseId: "sre",
    moduleCode: "S.7",
    titleEn: "Blameless Postmortems & Systemic Fixes",
    summaryMy: "လူကို အပြစ်တင်ခြင်းထက် system/process/guardrail အားနည်းချက်ကို ရှာဖွေပြင်ဆင်ပြီး ထပ်မဖြစ်အောင် ကာကွယ်ခြင်း။",
  },
  {
    id: "sre.monitoring.golden-signals",
    courseId: "sre",
    moduleCode: "S.1",
    titleEn: "Four Golden Signals (Latency, Traffic, Errors, Saturation)",
    summaryMy: "User-facing system health ကို အခြေခံတိုင်းတာသော Google SRE Golden Signals 4 ခုနှင့် tail latency (p95/p99) ၏ အရေးပါမှု။",
  },
  {
    id: "sre.alerting.burn-rate",
    courseId: "sre",
    moduleCode: "S.5",
    titleEn: "Multi-Window SLO Burn-Rate Alerting",
    summaryMy: "Noisy CPU spike alert အစား error budget ကုန်ဆုံးနှုန်း (burn rate) ပေါ်အခြေခံပြီး user impact တကယ်ရှိမှ page လုပ်ခြင်း။",
  },
  {
    id: "sre.promql.latency-errors",
    courseId: "sre",
    moduleCode: "S.2",
    titleEn: "PromQL Rate, Error Ratio & p99 Histogram Quantiles",
    summaryMy: "Counter metrics အပေါ် `rate()` သုံးပြီး 5xx error ratio နှင့် `histogram_quantile(0.99, sum by (le) (...))` p99 latency တွက်ချက်ခြင်း။",
  },
  {
    id: "sre.logging.pii-redaction",
    courseId: "sre",
    moduleCode: "S.3",
    titleEn: "Structured JSON Logging & Telemetry PII Redaction",
    summaryMy: "Centralized log pipeline သို့ မပို့မီ Authorization tokens, passwords, နှင့် PII fields များကို processor/middleware တွင် scrub လုပ်ခြင်း။",
  },
  {
    id: "sre.tracing.otel-correlation",
    courseId: "sre",
    moduleCode: "S.4",
    titleEn: "OpenTelemetry Collector & Trace-Log Correlation",
    summaryMy: "W3C `traceparent` မှ `trace_id`/`span_id` ကို structured logs ထဲ inject လုပ်၍ latency spike request ကို logs + spans တစ်ပြိုင်နက် ခြေရာခံခြင်း။",
  },

  // ── 09. Go ──
  {
    id: "go.types.strings-runes",
    courseId: "go",
    moduleCode: "GO.2",
    titleEn: "UTF-8 Byte Length vs Unicode Rune Count",
    summaryMy: "`len(s)` သည် UTF-8 byte count ဖြစ်ပြီး မြန်မာစာ/Unicode character အရေအတွက်အတွက် `utf8.RuneCountInString(s)` သုံးရခြင်း။",
  },
  {
    id: "go.interfaces.typed-nil",
    courseId: "go",
    moduleCode: "GO.6",
    titleEn: "Interface (type, value) Pair & Typed-Nil Error Gotcha",
    summaryMy: "Concrete nil pointer ကို `error` interface အဖြစ် return ပြန်လျှင် `(type=*MyErr, val=nil)` ဖြစ်၍ `err != nil` ဖြစ်သွားပုံ။",
  },
  {
    id: "go.errors.wrap-is-as",
    courseId: "go",
    moduleCode: "GO.7",
    titleEn: "Error Wrapping (%w) & errors.Is / errors.As",
    summaryMy: "`%w` ဖြင့် wrap ထားမှ underlying sentinel/typed error chain ကို `errors.Is` / `errors.As` ဖြင့် စစ်ဆေးနိုင်ခြင်း (`%v` သည် string သာ)။",
  },
  {
    id: "go.concurrency.race-detector",
    courseId: "go",
    moduleCode: "GO.10",
    titleEn: "Go Data Race Detection (go test -race)",
    summaryMy: "Concurrent goroutine access များကြောင့် ဖြစ်တတ်သော data races များကို CI တွင် `go test -race ./...` ဖြင့် ဖမ်းယူခြင်း။",
  },
  {
    id: "go.http.patch-pointer",
    courseId: "go",
    moduleCode: "GO.14",
    titleEn: "Partial PATCH Structs with Pointer Fields (*bool)",
    summaryMy: "JSON PATCH တွင် omitted field (`nil`) နှင့် explicit `false` ကို ခွဲခြားနိုင်ရန် pointer field (`*bool`) အသုံးပြုခြင်း။",
  },
  {
    id: "go.lifecycle.run-defer-exit",
    courseId: "go",
    moduleCode: "GO.17",
    titleEn: "main() vs run() Pattern for defer Cleanup",
    summaryMy: "`os.Exit(1)` သည် `defer` များကို မ run ပေး၍ `run() error` ထဲတွင် `defer` cleanup များထားပြီး return ပြီးမှ `main()` က exit လုပ်ခြင်း။",
  },
  {
    id: "go.cleancode.race-detector-scope",
    courseId: "go",
    moduleCode: "GO.19",
    titleEn: "Dynamic Scope & Limitations of go test -race",
    summaryMy: "`go test -race` သည် runtime dynamic detector ဖြစ်၍ test အတွင်း တကယ် execute ဖြစ်သော concurrent paths များတွင်သာ data race ကို ဖမ်းနိုင်ခြင်း။",
  },
  {
    id: "go.cleancode.interfaces-tradeoffs",
    courseId: "go",
    moduleCode: "GO.19",
    titleEn: "Contextual Trade-offs: Accept Interfaces, Return Structs",
    summaryMy: "Consumer-side interface ဖြင့် decoupling/testing လွယ်ကူစေခြင်းနှင့် `error`/`io.ReadCloser`/`http.Handler` ကဲ့သို့ interface return ပြန်သင့်သော valid exceptions များ။",
  },
  {
    id: "go.cleancode.goroutine-ownership",
    courseId: "go",
    moduleCode: "GO.19",
    titleEn: "Goroutine Ownership, Deterministic Exit & Handle-Once Errors",
    summaryMy: "Goroutine တိုင်းတွင် deterministic stop path (`ctx.Done()`, channel close, `WaitGroup`) သတ်မှတ်ခြင်းနှင့် error ကို log+return နှစ်ခါမလုပ်ဘဲ handle-once လိုက်နာခြင်း။",
  },
  {
    id: "go.control.defer-loop",
    courseId: "go",
    moduleCode: "GO.3",
    titleEn: "defer Function-Scope Execution & Loop FD Leak Avoidance",
    summaryMy: "`defer` သည် loop iteration အဆုံးမဟုတ်ဘဲ function return မှ run ၍ loop ထဲ file များစွာဖွင့်လျှင် helper function ခွဲထုတ်ပြီး ချက်ချင်း close လုပ်ရခြင်း။",
  },
  {
    id: "go.slices.shared-backing-array",
    courseId: "go",
    moduleCode: "GO.4",
    titleEn: "Slice Shared Backing Array & Full Slice Expression (s[low:high:max])",
    summaryMy: "Sub-slice သည် underlying array ကို မျှဝေထား၍ `append` လုပ်ချိန် မူရင်း slice overwrite မဖြစ်စေရန် `s[low:high:max]` သို့ `slices.Clone` သုံးခြင်း။",
  },
  {
    id: "go.concurrency.worker-context",
    courseId: "go",
    moduleCode: "GO.9",
    titleEn: "Bounded Worker Pool & Context Cancellation",
    summaryMy: "Fixed N workers + `select { case <-ctx.Done(): ... }` + `sync.WaitGroup` ဖြင့် goroutine leak နှင့် memory exhaustion ကို ကာကွယ်ခြင်း။",
  },
  {
    id: "go.testing.table-benchmark",
    courseId: "go",
    moduleCode: "GO.12",
    titleEn: "Table-Driven Tests, t.Run Subtests & Benchmarks",
    summaryMy: "`[]struct{...}` table-driven tests + `go test -race -bench=. -benchmem` ဖြင့် correctness နှင့် heap allocation နှစ်မျိုးလုံး စစ်ဆေးခြင်း။",
  },
  {
    id: "go.http.middleware-chain",
    courseId: "go",
    moduleCode: "GO.15",
    titleEn: "Middleware Execution Order (RequestID -> Logging -> Recover)",
    summaryMy: "`RequestID` အပြင်ဆုံး → `Logging` → `Recover` အတွင်းဆုံး စီမှ handler panic ဖြစ်လျှင် 500 JSON + `request_id` ကို log ဖမ်းမိခြင်း။",
  },
  {
    id: "go.db.pgx-sql-tx",
    courseId: "go",
    moduleCode: "GO.16",
    titleEn: "pgx/v5 Parameterized SQL ($1) & Transaction Rollback",
    summaryMy: "SQL injection ကာကွယ်ရန် `$1` placeholders သုံးခြင်းနှင့် multi-step write တွင် `defer tx.Rollback(ctx)` + `tx.Commit(ctx)` သုံးခြင်း။",
  },

  // ── 10. Capstone ──
  {
    id: "capstone.k8s.security-evidence",
    courseId: "capstone",
    moduleCode: "CAP.4",
    titleEn: "Kubernetes Workload Security Evidence Contract",
    summaryMy: "Non-root, readOnlyRootFilesystem, drop ALL capabilities, နှင့် default-deny NetworkPolicy တို့ကို evidence ဖြင့် သက်သေပြခြင်း။",
  },
  {
    id: "capstone.dr.failover-drill",
    courseId: "capstone",
    moduleCode: "CAP.5",
    titleEn: "DR Failover Drill & RTO/RPO Verification",
    summaryMy: "Production DR failover စမ်းသပ်ပြီး တကယ်တိုင်းတာရရှိသော RTO/RPO ကို target နှင့် နှိုင်းယှဉ်ကာ postmortem မှတ်တမ်းတင်ခြင်း။",
  },
  {
    id: "capstone.supplychain.digest-promotion",
    courseId: "capstone",
    moduleCode: "CAP.3",
    titleEn: "Immutable Image Digest Promotion & Cosign Verification",
    summaryMy: "Mutable tag (`:latest`) အစား build-once immutable digest (`@sha256:...`) နှင့် Cosign signature စစ်ဆေးပြီး staging → prod promote လုပ်ခြင်း။",
  },
  {
    id: "capstone.arch.e2e-integration",
    courseId: "capstone",
    moduleCode: "CAP.1",
    titleEn: "End-to-End 3-Tier Integration & Security Contract",
    summaryMy: "App + Go sidecar + hardened container + Terraform + OIDC CI + K8s + SRE observability ကို single auditable release contract အဖြစ် ချိတ်ဆက်ခြင်း။",
  },
  {
    id: "capstone.iac.aws-deploy",
    courseId: "capstone",
    moduleCode: "CAP.2",
    titleEn: "Single-Region AWS Terraform Provisioning & Drift Gate",
    summaryMy: "VPC/IAM/RDS infrastructure ကို encrypted locked remote state ဖြင့် provision ပြီး cross-layer blast radius ထိန်းသိမ်းခြင်း။",
  },
  {
    id: "capstone.ops.cold-fix-triage",
    courseId: "capstone",
    moduleCode: "CAP.6",
    titleEn: "Multi-Layer Cold-Fix Production Incident Triage",
    summaryMy: "Linux disk/cgroup, container OOM/secret, Kubernetes NetPol/RBAC, နှင့် Go/DB latency များကို cold incident အဖြစ် စနစ်တကျ triage လုပ်ခြင်း။",
  },
];

const CONCEPT_BY_ID = new Map<string, CourseConcept>(
  COURSE_CONCEPT_REGISTRY.map((c) => [c.id, c])
);

export function getCourseConcept(conceptId: string): CourseConcept | undefined {
  return CONCEPT_BY_ID.get(conceptId);
}

export function getCourseConceptMap(): ReadonlyMap<string, CourseConcept> {
  return CONCEPT_BY_ID;
}

export function getConceptsForCourse(
  courseId: NonLinuxCourseId
): CourseConcept[] {
  return COURSE_CONCEPT_REGISTRY.filter((c) => c.courseId === courseId);
}

/**
 * Infers which course owns a concept ID.
 * - Linux chapters use `ch00.*` .. `ch17.*`
 * - Non-Linux courses use their registered `courseId.*` namespace
 */
export function inferCourseIdFromConceptId(conceptId: string): ProgressCourseId {
  const registered = CONCEPT_BY_ID.get(conceptId);
  if (registered) return registered.courseId;
  if (/^ch\d{2}\./.test(conceptId)) return "linux";
  const prefix = conceptId.split(".")[0];
  if (
    prefix === "git" ||
    prefix === "docker" ||
    prefix === "cicd" ||
    prefix === "aws" ||
    prefix === "iac" ||
    prefix === "k8s" ||
    prefix === "sre" ||
    prefix === "go" ||
    prefix === "capstone"
  ) {
    return prefix;
  }
  return "linux";
}
