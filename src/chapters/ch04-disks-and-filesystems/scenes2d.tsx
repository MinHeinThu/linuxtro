import { useState } from "react";
import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const MOUNT_THEATER_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Unmounted",
    tag: "SETUP",
    heading: "1. Unmounted Device",
    bodyMy:
      "/dev/loop0p1 ပေါ်တွင် ext4 filesystem ရှိနေသော်လည်း directory tree နှင့် မချိတ်ဆက်ရသေးပါ။",
    kpis: [
      { label: "Active Layer", value: "user", tone: "accent" },
      { label: "Syscall", value: "none" },
      { label: "/mnt State", value: "empty" },
    ],
    diffs: [
      { kind: "mod", symbol: "~", text: "/mnt is an empty directory on root fs" },
      { kind: "mod", symbol: "~", text: "/dev/loop0p1 superblock not attached" },
    ],
    callout: {
      tone: "good-to-know",
      label: "Good to Know",
      textMy: "Device file ရှိနေရုံဖြင့် အထဲက file များကို ls ဖြင့် ကြည့်၍မရသေးပါ။",
    },
  },
  {
    shortLabel: "2 mount(2)",
    tag: "SYSCALL",
    heading: "2. mount(2) Syscall",
    bodyMy:
      "sudo mount /dev/loop0p1 /mnt သည် kernel privilege (CAP_SYS_ADMIN) ဖြင့် mount(2) syscall ပေးပို့သည်။",
    kpis: [
      { label: "Active Layer", value: "syscall", tone: "accent" },
      { label: "Syscall", value: "mount(2)", tone: "accent" },
      { label: "/mnt State", value: "resolving", tone: "accent" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: 'mount("/dev/loop0p1", "/mnt", "ext4")' },
      { kind: "mod", symbol: "~", text: "verifyWith: strace -e trace=mount" },
    ],
    callout: {
      tone: "good-to-know",
      label: "Good to Know",
      textMy: "User space မှ mount table ကို တိုက်ရိုက်မပြင်နိုင်ဘဲ kernel ထံ syscall တောင်းရသည်။",
    },
  },
  {
    shortLabel: "3 VFS Bind",
    tag: "VFS BIND",
    heading: "3. VFS Mount Table Binding",
    bodyMy:
      "Kernel VFS သည် ext4 superblock ကို ဖတ်ပြီး /mnt ကို loop0p1 ၏ root inode (2) သို့ ချိတ်ဆက်သည်။",
    kpis: [
      { label: "Active Layer", value: "vfs", tone: "accent" },
      { label: "Syscall", value: "ext4_fill_super" },
      { label: "/mnt State", value: "binding", tone: "accent" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "/proc/self/mountinfo entry added" },
      { kind: "mod", symbol: "~", text: "Zero files copied — pointer mapping only" },
    ],
    callout: {
      tone: "good-to-know",
      label: "Core Concept",
      textMy: "Mounting သည် ဖိုင်များ copy ကူးခြင်း မဟုတ်ဘဲ VFS pointer mapping သာ ဖြစ်သည်။",
    },
  },
  {
    shortLabel: "4 Mounted",
    tag: "ACTIVE",
    tagTone: "ok",
    heading: "4. Files Visible Under /mnt",
    bodyMy:
      "ယခု ls /mnt ခေါ်တိုင်း kernel VFS က /dev/loop0p1 ထဲရှိ readme.txt နှင့် logs/ ဆီသို့ လမ်းကြောင်းလွှဲပေးသည်။",
    kpis: [
      { label: "Active Layer", value: "user", tone: "ok" },
      { label: "Syscall", value: "0 (OK)", tone: "ok" },
      { label: "/mnt State", value: "mounted", tone: "ok" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "/mnt/readme.txt & /mnt/logs visible" },
      { kind: "add", symbol: "+", text: "verifyWith: findmnt /mnt" },
    ],
    callout: {
      tone: "good-to-know",
      label: "Good to Know",
      textMy: "မူလ /mnt ထဲ ဖိုင်ရှိခဲ့လျှင် ဖျက်မပစ်ဘဲ ယာယီဖုံးအုပ်ထားပြီး umount လုပ်မှ ပြန်မြင်ရမည်။",
    },
  },
  {
    shortLabel: "5 Busy umount",
    tag: "WATCH OUT",
    tagTone: "danger",
    heading: "5. Busy Target on umount",
    bodyMy:
      "Shell process က cd /mnt ဝင်ထားဆဲ umount /mnt run လျှင် kernel က EBUSY (target is busy) ဖြင့် တားသည်။",
    kpis: [
      { label: "Active Layer", value: "syscall", tone: "danger" },
      { label: "Syscall", value: "umount2 -> EBUSY", tone: "danger" },
      { label: "/mnt State", value: "busy", tone: "danger" },
    ],
    diffs: [
      { kind: "err", symbol: "!", text: 'umount2("/mnt") = -1 EBUSY' },
      { kind: "mod", symbol: "~", text: "Fix: cd ~ && sudo umount /mnt" },
    ],
    callout: {
      tone: "watch-out",
      label: "Watch Out · Beyond book",
      textMy: "Process တစ်ခုခုက /mnt ကို ကိုင်ထားလျှင် lsof +D /mnt ဖြင့် ရှာပြီးမှ umount လုပ်ပါ။",
    },
  },
];

/**
 * 1. Flagship 2D Scene: MountTheater (§4.2.3)
 */
export function MountTheater() {
  return (
    <div data-testid="scene-mount-theater">
      <DiagramStage
        title="Mount Theater — VFS Attachment"
        sectionRef="4.2.3"
        steps={MOUNT_THEATER_STEPS}
        legend={[
          "● Blue: active syscall/VFS",
          "● Green: mounted mapping (zero copy)",
          "● Red: busy / blocked",
        ]}
        renderDiagram={(stepIdx) => {
          const attached = stepIdx >= 3;
          const activeLink = stepIdx >= 1;
          const busy = stepIdx === 4;
          const linkColor = busy
            ? "var(--danger)"
            : attached
              ? "var(--ok)"
              : activeLink
                ? "var(--accent)"
                : "var(--line)";
          const vfsSub =
            stepIdx === 0
              ? "idle"
              : stepIdx === 1
                ? "mount(2)..."
                : stepIdx === 2
                  ? "mnt -> inode 2"
                  : stepIdx === 3
                    ? "ACTIVE (ext4)"
                    : "BLOCKED (EBUSY)";
          const mntText =
            stepIdx === 0
              ? "├── mnt/ (empty)"
              : stepIdx === 1
                ? "├── mnt/ (locking)"
                : stepIdx === 2
                  ? "├── mnt/ <- VFS"
                  : stepIdx === 3
                    ? "├── mnt/ [MOUNTED]"
                    : "├── mnt/ [BUSY]";

          return (
            <svg
              viewBox="0 0 660 270"
              role="img"
              aria-label="Mount Theater architectural block diagram"
            >
              <g>
                <rect x="24" y="34" width="212" height="206" rx="10" fill="var(--bg-3)" stroke="var(--line)" strokeWidth="1.2" />
                <rect x="18" y="26" width="212" height="206" rx="10" fill="var(--bg)" stroke="var(--fg)" strokeWidth="1.6" />
                <rect x="18" y="26" width="212" height="32" rx="10" fill="var(--bg-2)" stroke="var(--fg)" strokeWidth="1.6" />
                <text x="32" y="47" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11" fontWeight="600">VFS DIRECTORY TREE</text>
                <text x="34" y="78" fill="var(--fg)" fontFamily="var(--mono)" fontSize="13" fontWeight="600">/</text>
                <text x="34" y="102" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="12">├── bin/</text>
                <rect x="34" y="116" width="184" height="32" rx="6" fill="var(--bg-3)" />
                <rect x="30" y="112" width="184" height="32" rx="6" fill="var(--bg-2)" stroke={attached ? "var(--ok)" : linkColor} strokeWidth="1.5" />
                <text x="40" y="132" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="500">{mntText}</text>
                {attached ? (
                  <g>
                    <rect x="46" y="152" width="164" height="44" rx="6" fill="var(--ok-soft)" stroke="var(--ok)" strokeWidth="1.2" />
                    <text x="56" y="170" fill="var(--ok)" fontFamily="var(--mono)" fontSize="11">├── readme.txt</text>
                    <text x="56" y="187" fill="var(--ok)" fontFamily="var(--mono)" fontSize="11">└── logs/</text>
                  </g>
                ) : null}
                <text x="34" y="218" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="12">└── usr/</text>
              </g>

              <g>
                <polygon points="276,104 334,82 392,104 392,162 334,184 276,162" fill="var(--bg-3)" stroke="var(--line)" strokeWidth="1.2" />
                <polygon points="272,98 330,76 388,98 388,156 330,178 272,156" fill="var(--accent-soft)" stroke={linkColor} strokeWidth="1.8" />
                <polygon points="272,98 330,76 388,98 330,118" fill="var(--bg)" stroke={linkColor} strokeWidth="1.4" />
                <text x="330" y="102" textAnchor="middle" fill={linkColor} fontFamily="var(--mono)" fontSize="10.5" fontWeight="600">KERNEL</text>
                <text x="330" y="136" textAnchor="middle" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">VFS</text>
                <text x="330" y="156" textAnchor="middle" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">{vfsSub}</text>
              </g>

              <line x1="230" y1="128" x2="270" y2="128" stroke={linkColor} strokeWidth="2.2" strokeDasharray="5 4" />
              <line x1="390" y1="128" x2="430" y2="128" stroke={linkColor} strokeWidth="2.2" strokeDasharray="5 4" />
              {activeLink ? (
                <>
                  <circle cx="250" cy="128" r="4" fill={linkColor} />
                  <circle cx="410" cy="128" r="4" fill={linkColor} />
                </>
              ) : null}

              <g>
                <rect x="436" y="34" width="206" height="206" rx="10" fill="var(--bg-3)" stroke="var(--line)" strokeWidth="1.2" />
                <rect x="430" y="26" width="206" height="206" rx="10" fill="var(--bg)" stroke="var(--fg)" strokeWidth="1.6" />
                <rect x="430" y="26" width="206" height="32" rx="10" fill="var(--bg-2)" stroke="var(--fg)" strokeWidth="1.6" />
                <text x="444" y="47" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11" fontWeight="600">/dev/loop0p1 [ext4]</text>

                <rect x="444" y="70" width="178" height="30" rx="6" fill="var(--beyond-soft)" stroke="var(--beyond)" strokeWidth="1.3" />
                <text x="454" y="89" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11">Superblock (UUID)</text>

                <rect x="444" y="108" width="178" height="30" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.3" />
                <text x="454" y="127" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11">Inode Table (root=2)</text>

                <rect x="444" y="146" width="178" height="30" rx="6" fill="var(--ok-soft)" stroke="var(--ok)" strokeWidth="1.3" />
                <text x="454" y="165" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11">Data Pool (files)</text>

                {busy ? (
                  <g>
                    <rect x="444" y="186" width="178" height="30" rx="6" fill="var(--danger-soft)" stroke="var(--danger)" strokeWidth="1.4" />
                    <text x="533" y="205" textAnchor="middle" fill="var(--danger)" fontFamily="var(--mono)" fontSize="11" fontWeight="600">EBUSY · cwd in /mnt</text>
                  </g>
                ) : null}
              </g>
            </svg>
          );
        }}
      />
    </div>
  );
}

/* ---------- 2. InodeWalk (§4.6.1) ---------- */
const INODE_WALK_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Root (2)",
    tag: "ROOT",
    heading: "1. Start at Root Inode (2)",
    bodyMy: "Path resolution (`/dir_1/file_2`) ကို `/` root directory ၏ inode 2 မှ စတင်သည်။",
    kpis: [
      { label: "Current", value: "inode 2 (dir)", tone: "accent" },
      { label: "Target", value: "dir_1/file_2" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Load inode 2 from Inode Table" }],
  },
  {
    shortLabel: "2 Lookup dir_1",
    tag: "DIRENT",
    heading: "2. Read Root Data → `dir_1 -> 104`",
    bodyMy: "inode 2 ၏ data block ကို ဖတ်ပြီး directory entries ထဲမှ `dir_1` သည် inode 104 ကို ညွှန်နေကြောင်း တွေ့သည်။",
    kpis: [
      { label: "Entry", value: "dir_1 → 104", tone: "accent" },
      { label: "Next", value: "inode 104" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Filename maps to inode number, not raw blocks" }],
  },
  {
    shortLabel: "3 Lookup file_2",
    tag: "DIRENT",
    heading: "3. Read `dir_1` (104) → `file_2 -> 518`",
    bodyMy: "inode 104 ၏ directory data block ထဲတွင် `file_2` entry က inode 518 ကို ညွှန်နေသည်။",
    kpis: [
      { label: "Entry", value: "file_2 → 518", tone: "accent" },
      { label: "Type", value: "regular file" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Load inode 518 metadata (size, nlink, extents)" }],
  },
  {
    shortLabel: "4 Read Data",
    tag: "DATA",
    tagTone: "ok",
    heading: "4. Follow Inode 518 Pointers to Data Pool",
    bodyMy: "inode 518 ထဲရှိ block pointers / extents မှတစ်ဆင့် Data Pool ထဲက ဖိုင်အကြောင်းအရာ blocks များကို ဖတ်ယူသည်။",
    kpis: [
      { label: "Inode", value: "518", tone: "ok" },
      { label: "Result", value: "file bytes read", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Kernel returns file content to user process" }],
  },
];

export function InodeWalk() {
  return (
    <div data-testid="scene-inode-walk">
      <DiagramStage
        title="Inode Walk — Resolving /dir_1/file_2"
        sectionRef="4.6.1"
        steps={INODE_WALK_STEPS}
        legend={["● Blue: active lookup step", "● Green: file data blocks resolved"]}
        renderDiagram={(stepIdx) => {
          const dirOn = stepIdx === 1 || stepIdx === 2;
          const inoOn = stepIdx === 0 || stepIdx === 2;
          const dataOn = stepIdx === 3;
          return (
            <svg viewBox="0 0 660 200" role="img" aria-label="Inode path resolution block diagram">
              {/* Directory Entries */}
              <rect x="24" y="28" width="184" height="146" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="22" width="184" height="146" rx="10" fill={dirOn ? "var(--accent-soft)" : "var(--bg)"} stroke={dirOn ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="32" y="46" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">Directory Entries</text>
              <text x="32" y="76" fill={stepIdx === 0 ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">/ → inode 2</text>
              <text x="32" y="106" fill={stepIdx === 1 ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">dir_1 → inode 104</text>
              <text x="32" y="136" fill={stepIdx === 2 ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">file_2 → inode 518</text>

              <line x1="202" y1="95" x2="238" y2="95" stroke="var(--accent)" strokeWidth="2" />

              {/* Inode Table */}
              <rect x="244" y="28" width="184" height="146" rx="10" fill="var(--bg-3)" />
              <rect x="238" y="22" width="184" height="146" rx="10" fill={inoOn ? "var(--accent-soft)" : "var(--bg)"} stroke={inoOn ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="252" y="46" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">Inode Table</text>
              <text x="252" y="76" fill={stepIdx === 0 ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">#2: dir · ptrs</text>
              <text x="252" y="106" fill={stepIdx === 1 ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">#104: dir · ptrs</text>
              <text x="252" y="136" fill={stepIdx >= 2 ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">#518: file · extents</text>

              <line x1="422" y1="95" x2="458" y2="95" stroke={dataOn ? "var(--ok)" : "var(--line)"} strokeWidth="2" />

              {/* Data Pool */}
              <rect x="464" y="28" width="178" height="146" rx="10" fill="var(--bg-3)" />
              <rect x="458" y="22" width="178" height="146" rx="10" fill={dataOn ? "var(--ok-soft)" : "var(--bg)"} stroke={dataOn ? "var(--ok)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="472" y="46" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">Data Pool</text>
              <text x="472" y="76" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">root dir blocks</text>
              <text x="472" y="106" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">dir_1 blocks</text>
              <text x="472" y="136" fill={dataOn ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11" fontWeight={dataOn ? "600" : "400"}>file_2 content</text>
            </svg>
          );
        }}
      />
    </div>
  );
}

/* ---------- 3. LinkCount (§4.6.1) ---------- */
const LINK_COUNT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 touch a",
    tag: "NLINK=1",
    tagTone: "ok",
    heading: "1. `touch a` Creates Entry → inode 300",
    bodyMy: "`a` directory entry အသစ် ဖန်တီးပြီး inode 300 ကို ညွှန်သည်။ inode 300 ၏ link count = 1။",
    kpis: [
      { label: "Command", value: "touch a" },
      { label: "st_nlink", value: "1", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "a -> inode 300 (data blocks allocated)" }],
  },
  {
    shortLabel: "2 ln a b",
    tag: "NLINK=2",
    tagTone: "ok",
    heading: "2. `ln a b` Adds Second Hard Link",
    bodyMy: "`ln a b` သည် ဖိုင်ဒေတာကို copy မလုပ်ဘဲ `b` entry ကို တူညီသော inode 300 ဆီသို့ ထပ်ချိတ်သည်။ link count = 2။",
    kpis: [
      { label: "Command", value: "ln a b" },
      { label: "st_nlink", value: "2", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "b -> same inode 300 (zero extra data copy)" }],
  },
  {
    shortLabel: "3 rm a",
    tag: "NLINK=1",
    tagTone: "accent",
    heading: "3. `rm a` Unlinks `a` — Data Still Alive",
    bodyMy: "`rm a` သည် `a` entry ကို unlink လုပ်ပြီး link count ကို 1 သို့ လျှော့သည်။ `b` က ဆက်လက် reference လုပ်နေသဖြင့် data ကို မဖျက်သေးပါ။",
    kpis: [
      { label: "Command", value: "rm a" },
      { label: "st_nlink", value: "1", tone: "accent" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "a removed, b still points to inode 300" }],
  },
  {
    shortLabel: "4 rm b",
    tag: "FREED",
    tagTone: "danger",
    heading: "4. `rm b` Drops nlink to 0 → Blocks Freed",
    bodyMy: "နောက်ဆုံး link ကို unlink လုပ်သဖြင့် `st_nlink = 0` ဖြစ်ပြီး open fd မရှိတော့မှ kernel က inode 300 နှင့် data blocks များကို free လုပ်သည်။",
    kpis: [
      { label: "Command", value: "rm b" },
      { label: "st_nlink", value: "0 (freed)", tone: "danger" },
    ],
    diffs: [{ kind: "err", symbol: "!", text: "inode 300 & data blocks returned to free pool" }],
  },
];

export function LinkCount() {
  return (
    <div data-testid="scene-link-count">
      <DiagramStage
        title="Hard Links, Link Count & unlink()"
        sectionRef="4.6.1"
        steps={LINK_COUNT_STEPS}
        legend={["● Green: active reference", "● Red: nlink=0 (blocks freed)"]}
        renderDiagram={(stepIdx) => {
          const hasA = stepIdx === 0 || stepIdx === 1;
          const hasB = stepIdx === 1 || stepIdx === 2;
          const alive = stepIdx < 3;
          const nlink = stepIdx === 0 ? 1 : stepIdx === 1 ? 2 : stepIdx === 2 ? 1 : 0;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="Hard link count and unlink diagram">
              <rect x="24" y="30" width="194" height="130" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="24" width="194" height="130" rx="10" fill="var(--bg)" stroke="var(--fg)" strokeWidth="1.5" />
              <text x="34" y="50" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">Directory Entries</text>
              <text x="34" y="88" fill={hasA ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="12">
                {hasA ? "a ────────▶" : "a (unlinked)"}
              </text>
              <text x="34" y="122" fill={hasB ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="12">
                {hasB ? "b ────────▶" : "b (absent)"}
              </text>

              <rect x="260" y="42" width="166" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="254" y="36" width="166" height="106" rx="10" fill={alive ? "var(--ok-soft)" : "var(--danger-soft)"} stroke={alive ? "var(--ok)" : "var(--danger)"} strokeWidth="1.8" />
              <text x="270" y="64" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">inode 300</text>
              <text x="270" y="90" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">regular file</text>
              <text x="270" y="118" fill={alive ? "var(--ok)" : "var(--danger)"} fontFamily="var(--mono)" fontSize="12" fontWeight="600">
                st_nlink = {nlink}
              </text>

              <line x1="420" y1="89" x2="472" y2="89" stroke={alive ? "var(--ok)" : "var(--line)"} strokeWidth="2" />

              <rect x="478" y="42" width="164" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="472" y="36" width="164" height="106" rx="10" fill={alive ? "var(--bg)" : "var(--bg-2)"} stroke={alive ? "var(--ok)" : "var(--line)"} strokeWidth="1.5" />
              <text x="488" y="64" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Data Blocks</text>
              <text x="488" y="98" fill={alive ? "var(--ok)" : "var(--danger)"} fontFamily="var(--mono)" fontSize="11.5">
                {alive ? "file content" : "(freed)"}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

/* ---------- 4. FsckPasses (§4.2.11) ---------- */
const FSCK_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "Pass 1",
    tag: "INODES",
    heading: "Pass 1: Check Inodes, Blocks & Sizes",
    bodyMy: "inode metadata, block pointers နှင့် sizes များကို စစ်ဆေးပြီး duplicate သို့မဟုတ် invalid block references များကို ရှာဖွေသည်။",
    kpis: [{ label: "Pass", value: "1 / 5", tone: "accent" }, { label: "Target", value: "Unmounted only" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Verifies inode table & block ownership" }],
  },
  {
    shortLabel: "Pass 2",
    tag: "DIRS",
    heading: "Pass 2: Check Directory Structure",
    bodyMy: "Directory entries format (`.` နှင့် `..`) နှင့် filename → inode links များ မှန်ကန်မှုကို စစ်ဆေးသည်။",
    kpis: [{ label: "Pass", value: "2 / 5", tone: "accent" }, { label: "Focus", value: "Dir entries" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Repairs malformed directory entries" }],
  },
  {
    shortLabel: "Pass 3",
    tag: "CONNECTIVITY",
    heading: "Pass 3: Check Directory Connectivity",
    bodyMy: "Directory အားလုံး `/` root မှ ဆက်သွယ်ရောက်နိုင်မှုရှိ/မရှိ စစ်ပြီး parent ပျောက်နေသော orphan များကို `lost+found` သို့ ချိတ်ပေးသည်။",
    kpis: [{ label: "Pass", value: "3 / 5", tone: "accent" }, { label: "Orphans", value: "-> lost+found" }],
    diffs: [{ kind: "add", symbol: "+", text: "Orphaned files reconnected to /lost+found" }],
  },
  {
    shortLabel: "Pass 4",
    tag: "REFS",
    heading: "Pass 4: Check Reference Counts",
    bodyMy: "Inode တစ်ခုချင်းစီ၏ `st_nlink` တန်ဖိုးနှင့် တကယ့် directory references အရေအတွက် ကိုက်ညီမှုကို စစ်ဆေးပြင်ဆင်သည်။",
    kpis: [{ label: "Pass", value: "4 / 5", tone: "accent" }, { label: "Focus", value: "Link counts" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Fixes mismatched inode link counts" }],
  },
  {
    shortLabel: "Pass 5",
    tag: "CLEAN",
    tagTone: "ok",
    heading: "Pass 5: Check Group Summary & Bitmaps",
    bodyMy: "Free block/inode bitmaps နှင့် cylinder/block group summary counts များကို ပြန်လည်ကိုက်ညီစေပြီး filesystem ကို clean state ဖြစ်စေသည်။",
    kpis: [{ label: "Pass", value: "5 / 5", tone: "ok" }, { label: "State", value: "CLEAN", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Bitmaps & free-space summaries synced" }],
    callout: {
      tone: "watch-out",
      label: "Never Run on Mounted FS",
      textMy: "`fsck` ကို mounted filesystem ပေါ် မ run ပါနှင့် — အရင် `umount` လုပ်ပြီးမှ (သို့မဟုတ် read-only `fsck -n`) စစ်ပါ။",
    },
  },
];

export function FsckPasses() {
  return (
    <div data-testid="scene-fsck-passes">
      <DiagramStage
        title="fsck 5-Pass Repair Pipeline (e2fsck)"
        sectionRef="4.2.11"
        steps={FSCK_STEPS}
        legend={["● Blue: active pass", "● Green: completed pass"]}
        renderDiagram={(stepIdx) => {
          const labels = ["1 Inodes", "2 Dir Struct", "3 Connect", "4 Ref Count", "5 Summary"];
          return (
            <svg viewBox="0 0 660 170" role="img" aria-label="fsck five pass pipeline diagram">
              {labels.map((lbl, i) => {
                const x = 18 + i * 126;
                const active = i === stepIdx;
                const done = i < stepIdx;
                const stroke = active ? "var(--accent)" : done ? "var(--ok)" : "var(--line)";
                const fill = active ? "var(--accent-soft)" : done ? "var(--ok-soft)" : "var(--bg)";
                return (
                  <g key={lbl}>
                    <rect x={x + 5} y="46" width="112" height="82" rx="10" fill="var(--bg-3)" />
                    <rect x={x} y="40" width="112" height="82" rx="10" fill={fill} stroke={stroke} strokeWidth={active ? 2 : 1.4} />
                    <text x={x + 56} y="74" textAnchor="middle" fill={active ? "var(--accent)" : done ? "var(--ok)" : "var(--fg)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">
                      {lbl}
                    </text>
                    <text x={x + 56} y="102" textAnchor="middle" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">
                      {done ? "✓ done" : active ? "checking" : "queued"}
                    </text>
                    {i < 4 ? <line x1={x + 112} y1="81" x2={x + 126} y2="81" stroke={done ? "var(--ok)" : "var(--line)"} strokeWidth="2" /> : null}
                  </g>
                );
              })}
            </svg>
          );
        }}
      />
    </div>
  );
}

/* ---------- 5. FstabAnatomy (§4.2.8) ---------- */
export function FstabAnatomy() {
  const fields = [
    { name: "1. Device / UUID", val: "UUID=9a4f-...", desc: "Mount လုပ်မည့် source filesystem ကို သတ်မှတ်သည်။ device name ထက် UUID သည် ပိုတည်ငြိမ်သည်။", why: "kernel/device discovery အစီအစဉ် ပြောင်းလဲသော်လည်း UUID သည် filesystem superblock ထဲက တန်ဖိုးဖြစ်၍ တည်တံ့နိုင်သည်။" },
    { name: "2. Mount point", val: "/mnt/data", desc: "Directory tree ထဲတွင် filesystem ကို ဘယ်နေရာချိတ်မလဲ သတ်မှတ်သည်။ swap အတွက် `none` ဖြစ်နိုင်သည်။", why: "VFS က ဒီ directory ကို target filesystem root နှင့် map လုပ်မည်။" },
    { name: "3. Filesystem type", val: "ext4 / xfs / swap", desc: "Filesystem အမျိုးအစားကို သတ်မှတ်သည် (ext4, xfs, vfat, swap...)။", why: "kernel/ mount helper က မှန်ကန်သော driver/code path ကို ရွေးရန် လိုသည်။" },
    { name: "4. Options", val: "defaults,noauto", desc: "mount behavior ကို ထိန်းသည် (ro/rw, noauto, nosuid, noexec, user...).", why: "security/performance/boot behavior ကို option များဖြင့် သတ်မှတ်နိုင်သည်။" },
    { name: "5. Dump", val: "0", desc: "dump backup utility အတွက် field ဖြစ်သည်။ ခေတ်သစ်စနစ်များတွင် များသောအားဖြင့် 0။", why: "legacy backup tooling hint; modern systems တွင် အရေးမကြီးလေ့။" },
    { name: "6. fsck pass", val: "2", desc: "boot/check အချိန် fsck order ကို သတ်မှတ်သည် (root=1, other=2, 0=skip).", why: "filesystem များကို မှန်ကန်သောအစဉ်ဖြင့် စစ်ရန် (root ကို ဦးစွာ)။" },
  ];
  const [selected, setSelected] = useState(0);
  const s = fields[selected];
  return (
    <div className="card" data-testid="scene-fstab-anatomy" style={{ margin: "1.4rem 0" }}>
      <h3 style={{ marginTop: 0 }}>/etc/fstab 6-Field Anatomy (§4.2.8)</h3>
      <p className="scene-desc">fstab line တစ်ကြောင်းသည် &quot;ဘာကို / ဘယ်မှာ / ဘယ်လို&quot; mount လုပ်မလဲဆိုသော declarative mapping ဖြစ်သည် — field တစ်ခုချင်းကို နှိပ်ကြည့်ပါ</p>
      <div className="fstab-line" aria-label="fstab fields">
        {fields.map((f, i) => (
          <button key={f.name} type="button" className={`fstab-field ${selected === i ? "active" : ""}`} onClick={() => setSelected(i)}>
            <span className="fstab-val">{f.val}</span>
            <span className="fstab-name">{i + 1}</span>
          </button>
        ))}
      </div>
      <div className="trace-panel">
        <strong>{s.name}</strong>
        <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div>
        <div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>Why it matters: </span><span>{s.why}</span></div>
      </div>
    </div>
  );
}

/* ---------- 6. WriteBuffer (§4.2.5) ---------- */
const WRITE_BUFFER_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 write(2)",
    tag: "SYSCALL",
    heading: "1. Application Calls `write(2)`",
    bodyMy: "Application သည် `write(2)` syscall ဖြင့် ဖိုင်ဒေတာကို kernel ထံ ပေးပို့သည်။",
    kpis: [{ label: "Data In", value: "App -> Kernel", tone: "accent" }, { label: "On Disk?", value: "No" }],
    diffs: [{ kind: "add", symbol: "+", text: "write(fd, buf, len) enters kernel" }],
  },
  {
    shortLabel: "2 Dirty Cache",
    tag: "RAM CACHE",
    heading: "2. Lands in RAM Page Cache (Dirty)",
    bodyMy: "Kernel သည် performance မြန်စေရန် data ကို RAM page cache ထဲတွင် dirty page အဖြစ် သိမ်းပြီး `write()` ကို ချက်ချင်း return ပြန်ပေးသည်။",
    kpis: [{ label: "RAM Cache", value: "DIRTY", tone: "danger" }, { label: "On Disk?", value: "Not yet", tone: "danger" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Sudden power loss now would lose dirty pages" }],
  },
  {
    shortLabel: "3 sync / flush",
    tag: "FLUSH",
    heading: "3. `sync` / `umount` Flushes Dirty Pages",
    bodyMy: "`sync`, `umount`, သို့မဟုတ် kernel periodic writeback က RAM ထဲရှိ dirty pages များကို block device သို့ ရေးချပေးသည်။",
    kpis: [{ label: "Action", value: "Flushing", tone: "accent" }, { label: "Target", value: "Block Device" }],
    diffs: [{ kind: "add", symbol: "+", text: "Dirty RAM buffers streaming to disk blocks" }],
  },
  {
    shortLabel: "4 Persisted",
    tag: "DURABLE",
    tagTone: "ok",
    heading: "4. Durable on Disk",
    bodyMy: "Disk ပေါ် ရေးပြီးသည့်နောက် page cache သည် clean ဖြစ်သွားပြီး ပါဝါပြတ်လည်း data မပျောက်တော့ပါ။",
    kpis: [{ label: "RAM Cache", value: "Clean", tone: "ok" }, { label: "On Disk?", value: "Persisted", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Safe to unmount or power off" }],
  },
];

export function WriteBuffer() {
  return (
    <div data-testid="scene-write-buffer">
      <DiagramStage
        title="Kernel Write Buffering & sync"
        sectionRef="4.2.5"
        steps={WRITE_BUFFER_STEPS}
        legend={["● Red: dirty in RAM (not durable)", "● Green: flushed & persisted on disk"]}
        renderDiagram={(stepIdx) => {
          const dirty = stepIdx === 1 || stepIdx === 2;
          const persisted = stepIdx === 3;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="Kernel page cache write buffering diagram">
              <rect x="24" y="42" width="166" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="36" width="166" height="106" rx="10" fill={stepIdx === 0 ? "var(--accent-soft)" : "var(--bg)"} stroke={stepIdx === 0 ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="34" y="66" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Application</text>
              <text x="34" y="96" fill="var(--accent)" fontFamily="var(--mono)" fontSize="11.5">write(2)</text>
              <text x="34" y="120" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">returns fast</text>

              <line x1="184" y1="89" x2="240" y2="89" stroke="var(--accent)" strokeWidth="2" />

              <rect x="246" y="42" width="178" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="240" y="36" width="178" height="106" rx="10" fill={dirty ? "var(--danger-soft)" : persisted ? "var(--ok-soft)" : "var(--bg)"} stroke={dirty ? "var(--danger)" : persisted ? "var(--ok)" : "var(--fg)"} strokeWidth="1.8" />
              <text x="256" y="66" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">RAM Page Cache</text>
              <text x="256" y="96" fill={dirty ? "var(--danger)" : persisted ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">
                {dirty ? "DIRTY PAGES" : persisted ? "CLEAN" : "idle"}
              </text>
              <text x="256" y="120" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">volatile memory</text>

              <line x1="418" y1="89" x2="474" y2="89" stroke={stepIdx >= 2 ? "var(--ok)" : "var(--line)"} strokeWidth="2.2" strokeDasharray={stepIdx === 2 ? "6 4" : undefined} />

              <rect x="480" y="42" width="162" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="474" y="36" width="162" height="106" rx="10" fill={persisted ? "var(--ok-soft)" : "var(--bg)"} stroke={persisted ? "var(--ok)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="490" y="66" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Disk Storage</text>
              <text x="490" y="96" fill={persisted ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">
                {persisted ? "PERSISTED" : stepIdx === 2 ? "writing..." : "stale"}
              </text>
              <text x="490" y="120" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">non-volatile</text>
            </svg>
          );
        }}
      />
    </div>
  );
}

/* ---------- 7. PartitionTableEdit (§4.1.2) ---------- */
const PART_EDIT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 fdisk RAM",
    tag: "BUFFERED",
    heading: "1. `fdisk` Stages Edits in Memory First",
    bodyMy: "`fdisk` သည် interactive ဖြစ်ပြီး partition ပြောင်းလဲမှုများကို memory ထဲတွင်သာ ယာယီထားသည်။ Disk ကို မထိသေးပါ။",
    kpis: [{ label: "Tool", value: "fdisk" }, { label: "Disk", value: "Unchanged", tone: "ok" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Safe preview before committing" }],
  },
  {
    shortLabel: "2 fdisk 'w'",
    tag: "COMMIT",
    heading: "2. `fdisk` Writes Only on `'w'`",
    bodyMy: "User က `w` နှိပ်၍ အတည်ပြုမှသာ partition table ကို disk ပေါ်သို့ ရေးချသည်။ (`q` နှိပ်လျှင် မပြင်ဘဲ ပြန်ထွက်နိုင်သည်။)",
    kpis: [{ label: "Tool", value: "fdisk (w)", tone: "accent" }, { label: "Disk", value: "Written", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "MBR/GPT sectors updated on disk" }],
  },
  {
    shortLabel: "3 parted",
    tag: "IMMEDIATE",
    tagTone: "danger",
    heading: "3. `parted` Writes Immediately",
    bodyMy: "`parted` သည် `mkpart` / `rm` ကဲ့သို့ command တိုင်းကို confirmation မစောင့်ဘဲ disk ပေါ် ချက်ချင်း ရေးချတတ်၍ ပိုသတိထားရမည်။",
    kpis: [{ label: "Tool", value: "parted", tone: "danger" }, { label: "Behavior", value: "Direct write", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "No undo buffer — double-check target device" }],
  },
  {
    shortLabel: "4 Kernel Sync",
    tag: "RE-READ",
    tagTone: "ok",
    heading: "4. Kernel Re-reads Partition Table",
    bodyMy: "Partition table ပြင်ပြီးနောက် kernel က `partprobe` / `ioctl` ဖြင့် ပြန်ဖတ်မှ `/proc/partitions` နှင့် `/dev/loop0p1` nodes များ update ဖြစ်သည်။",
    kpis: [{ label: "Kernel", value: "Synced", tone: "ok" }, { label: "/dev", value: "p1, p2 ready", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "verifyWith: lsblk /dev/loop0" }],
  },
];

export function PartitionTableEdit() {
  return (
    <div data-testid="scene-partition-edit">
      <DiagramStage
        title="Partition Editing: fdisk (Buffered) vs parted (Immediate)"
        sectionRef="4.1.2"
        steps={PART_EDIT_STEPS}
        legend={["● Blue: staged/written", "● Red: immediate direct write", "● Green: kernel synced"]}
        renderDiagram={(stepIdx) => {
          const diskWritten = stepIdx >= 1;
          const isParted = stepIdx === 2;
          const kSynced = stepIdx === 3;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="fdisk vs parted partition table editing diagram">
              <rect x="24" y="42" width="176" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="36" width="176" height="106" rx="10" fill={isParted ? "var(--danger-soft)" : stepIdx <= 1 ? "var(--accent-soft)" : "var(--bg)"} stroke={isParted ? "var(--danger)" : "var(--accent)"} strokeWidth="1.6" />
              <text x="34" y="66" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Tool Session</text>
              <text x="34" y="96" fill={isParted ? "var(--danger)" : "var(--accent)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">
                {stepIdx <= 1 ? "fdisk (buffered)" : isParted ? "parted (direct!)" : "partprobe"}
              </text>
              <text x="34" y="120" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">
                {stepIdx === 0 ? "in-RAM draft" : stepIdx === 1 ? "user pressed 'w'" : isParted ? "writes at once" : "notify kernel"}
              </text>

              <line x1="194" y1="89" x2="244" y2="89" stroke={diskWritten ? (isParted ? "var(--danger)" : "var(--accent)") : "var(--line)"} strokeWidth="2.2" />

              <rect x="250" y="42" width="172" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="244" y="36" width="172" height="106" rx="10" fill={diskWritten ? "var(--accent-soft)" : "var(--bg)"} stroke={diskWritten ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="260" y="66" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Disk Table</text>
              <text x="260" y="96" fill={diskWritten ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11.5">
                {diskWritten ? "WRITTEN" : "unchanged"}
              </text>
              <text x="260" y="120" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">GPT / MBR sectors</text>

              <line x1="416" y1="89" x2="466" y2="89" stroke={kSynced ? "var(--ok)" : "var(--line)"} strokeWidth="2.2" />

              <rect x="472" y="42" width="170" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="466" y="36" width="170" height="106" rx="10" fill={kSynced ? "var(--ok-soft)" : "var(--bg)"} stroke={kSynced ? "var(--ok)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="482" y="66" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Kernel View</text>
              <text x="482" y="96" fill={kSynced ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">
                {kSynced ? "SYNCED" : "stale"}
              </text>
              <text x="482" y="120" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">/proc/partitions</text>
            </svg>
          );
        }}
      />
    </div>
  );
}
