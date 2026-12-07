import { useState } from "react";
import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";
import { StepPlayer } from "../../engine/StepPlayer";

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
 * Designed-to-Scale split stage with architectural block nodes inside the SVG.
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
export function InodeWalk() {
  const steps = [
    { title: "1. Start at root inode", desc: "Path resolution ကို `/` (root directory) မှ စတင်သည်။ Root directory ၏ inode number သည် 2 ဖြစ်သည်။", active: "root", result: "Current inode = 2 (directory)." },
    { title: "2. Read root directory data", desc: "inode 2 ၏ data blocks ကို ဖတ်ပြီး filename → inode mapping ကို ရှာသည်။ `dir_1` entry က inode 104 ကို ညွှန်နေသည်။", active: "dirent", result: "Found: dir_1 -> inode 104." },
    { title: "3. Load dir_1 inode", desc: "inode table ထဲမှ inode 104 ကို ဖတ်သည်။ ၎င်းက directory ဖြစ်ပြီး permission/size/data pointers ပါသည်။", active: "inode104", result: "Current inode = 104 (directory)." },
    { title: "4. Read dir_1 entries", desc: "inode 104 ၏ data block ထဲမှ `file_2` entry ကို ရှာသည်။ entry က inode 518 ကို ညွှန်နေသည်။", active: "fileent", result: "Found: file_2 -> inode 518." },
    { title: "5. Load file_2 inode", desc: "inode 518 ကို ဖတ်၍ regular file metadata (mode, owner, size, timestamps, link count) နှင့် data pointers ကို ရယူသည်။", active: "inode518", result: "Current inode = 518 (regular file)." },
    { title: "6. Follow data pointers/extents", desc: "inode 518 ထဲက block pointers/extents က file content ရှိသော data blocks များကို ညွှန်ပေးသည်။", active: "blocks", result: "Data block locations identified." },
    { title: "7. Read file data", desc: "Kernel/VFS က data pool မှ blocks များကို ဖတ်ပြီး application ထံ file content အဖြစ် ပြန်ပေးသည်။", active: "data", result: "Result: dir_1/file_2 content resolved and read." },
  ] as const;
  const active = (name: string, cur: string) => cur === name ? "mt-node active" : "mt-node";

  return (
    <div className="card" data-testid="scene-inode-walk">
      <h3 style={{ marginTop: 0 }}>Inode Walk — Resolving dir_1/file_2 (§4.6.1)</h3>
      <p className="scene-desc">Filename က data ကို တိုက်ရိုက်မညွှန်ဘဲ inode number မှတစ်ဆင့် metadata/data blocks ကို ရောက်သွားပုံ</p>
      <StepPlayer totalSteps={steps.length} label="Inode Walk">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div>
              <div className="inode-walk-grid">
                <div className="iw-col">
                  <div className="box-title">Directory entries</div>
                  <div className={active("root", s.active)}>/ (inode 2)</div>
                  <div className={active("dirent", s.active)} style={{ marginTop: 10 }}>dir_1  →  inode 104</div>
                  <div className={active("fileent", s.active)} style={{ marginTop: 10 }}>file_2 →  inode 518</div>
                </div>
                <div className="iw-col">
                  <div className="box-title">Inode table</div>
                  <div className={active("root", s.active)}>inode 2: dir, ptrs…</div>
                  <div className={active("inode104", s.active)} style={{ marginTop: 10 }}>inode 104: dir, ptrs…</div>
                  <div className={active("inode518", s.active)} style={{ marginTop: 10 }}>inode 518: file, size, nlink, ptrs…</div>
                </div>
                <div className="iw-col">
                  <div className="box-title">Data pool</div>
                  <div className={active("dirent", s.active)}>dir data: [dir_1, ...]</div>
                  <div className={active("blocks", s.active)} style={{ marginTop: 10 }}>dir_1 data: [file_2, ...]</div>
                  <div className={active("data", s.active)} style={{ marginTop: 10 }}>file_2 content blocks</div>
                </div>
              </div>
              <div className="trace-panel">
                <strong>{s.title}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div>
                <div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>What changed: </span><span>{s.result}</span></div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

/* ---------- 3. LinkCount (§4.6.1) ---------- */
export function LinkCount() {
  const steps = [
    { cmd: "touch a", nlink: 1, a: true, b: false, alive: true, desc: "`a` directory entry အသစ် ဖန်တီးပြီး inode 300 ကို ညွှန်သည်။ inode 300 ၏ link count = 1။", result: "a -> inode 300 (nlink 1)" },
    { cmd: "ln a b", nlink: 2, a: true, b: true, alive: true, desc: "`ln a b` က file data ကို copy မလုပ်ဘဲ `b` entry ကို inode 300 ဆီပဲ ထပ်ညွှန်သည်။ link count = 2။", result: "a,b -> same inode 300 (nlink 2)" },
    { cmd: "rm a", nlink: 1, a: false, b: true, alive: true, desc: "`rm` သည် `a` entry ကို unlink လုပ်ပြီး link count လျှော့သည်။ inode 300 ကို `b` က masih reference လုပ်နေ၍ data မဖျက်သေး။", result: "b -> inode 300 (nlink 1), data still exists" },
    { cmd: "rm b", nlink: 0, a: false, b: false, alive: false, desc: "နောက်ဆုံး link ကို unlink လုပ်သဖြင့် nlink = 0 ဖြစ်သည်။ reference မကျန်တော့မှ kernel က inode/blocks ကို free လုပ်နိုင်သည်။", result: "nlink 0 -> inode 300 and data blocks freed" },
  ];
  return (
    <div className="card" data-testid="scene-link-count">
      <h3 style={{ marginTop: 0 }}>Link Count &amp; Unlink (§4.6.1)</h3>
      <p className="scene-desc">Hard link သည် inode တူတူကို နာမည်ထပ်ပေးခြင်းဖြစ်ပြီး `rm` သည် data ကို မဖျက်ဘဲ link ကိုသာ ဖြုတ်သည်</p>
      <StepPlayer totalSteps={steps.length} label="Link Count">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div>
              <svg className="mount-svg" viewBox="0 0 760 180" role="img" aria-label="Hard link and unlink diagram">
                <rect x="30" y="25" width="240" height="130" rx="10" className="mt-box" />
                <text x="50" y="52" className="mt-title">Directory entries</text>
                <text x="60" y="92" className={s.a ? "mt-ok" : "mt-muted"} style={{ fontSize: 14, fontFamily: "var(--mono)" }}>{s.a ? "a  ─────────▶" : "a  (removed)"}</text>
                <text x="60" y="126" className={s.b ? "mt-ok" : "mt-muted"} style={{ fontSize: 14, fontFamily: "var(--mono)" }}>{s.b ? "b  ─────────▶" : "b  (removed)"}</text>

                <rect x="330" y="45" width="170" height="90" rx="10" className="mt-box" style={{ stroke: s.alive ? "var(--ok)" : "var(--line)" }} />
                <text x="350" y="72" className="mt-title">inode 300</text>
                <text x="350" y="96" className={s.alive ? "mt-text" : "mt-muted"} style={{ fontSize: 13, fontFamily: "var(--mono)" }}>type: regular file</text>
                <text x="350" y="118" className={s.alive ? "mt-accent" : "mt-danger"} style={{ fontSize: 13, fontFamily: "var(--mono)" }}>link count = {s.nlink}</text>

                <rect x="560" y="45" width="170" height="90" rx="10" className="mt-box" style={{ opacity: s.alive ? 1 : 0.35 }} />
                <text x="580" y="72" className="mt-title">Data blocks</text>
                <text x="580" y="100" className={s.alive ? "mt-text" : "mt-muted"} style={{ fontSize: 13, fontFamily: "var(--mono)" }}>{s.alive ? "file content..." : "(freed)"}</text>
                <line x1="500" y1="90" x2="560" y2="90" stroke={s.alive ? "var(--ok)" : "var(--line)"} strokeWidth="2" />
              </svg>
              <div className="trace-panel">
                <div className="pill-row"><span className="pill accent">$ {s.cmd}</span><span className="pill">st_nlink = {s.nlink}</span></div>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div>
                <div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>What changed: </span><span>{s.result}</span></div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

/* ---------- 4. FsckPasses (§4.2.11) ---------- */
export function FsckPasses() {
  const passes = [
    { name: "Pass 1: Blocks/inodes", desc: "inode metadata, block pointers, sizes များကို စစ်ဆေးသည်။ duplicate/invalid blocks ကို ရှာဖွေသည်။", changes: "bad block references ကို flag/repair လုပ်နိုင်သည်။" },
    { name: "Pass 2: Directory structure", desc: "directory inode များ၏ structure (entries format, '.' '..' စသည်) မှန်ကန်မှုကို စစ်ဆေးသည်။", changes: "ပျက်စီးနေသော directory entry များကို ပြင်နိုင်သည်။" },
    { name: "Pass 3: Directory connectivity", desc: "directory tree အားလုံး root မှ ဆက်နိုင်မှုရှိ/မရှိ စစ်သည်။ parent မရှိသော orphan dir များကို lost+found သို့ ချိတ်နိုင်သည်။", changes: "orphaned directories reconnect (lost+found) ဖြစ်နိုင်သည်။" },
    { name: "Pass 4: Reference counts", desc: "inode link counts နှင့် directory references အရေအတွက် ကိုက်ညီမှုကို စစ်ဆေးသည်။", changes: "link count mismatch များကို ပြင်နိုင်သည်။" },
    { name: "Pass 5: Cylinder/group summaries", desc: "block/inode bitmap နှင့် summary counts များကို ကိုက်ညီအောင် စစ်ဆေး/ပြန်တွက်သည်။", changes: "free-space summaries/bitmaps update ဖြစ်နိုင်သည်။" },
  ];
  return (
    <div className="card" data-testid="scene-fsck-passes">
      <h3 style={{ marginTop: 0 }}>fsck 5 Passes (§4.2.11)</h3>
      <p className="scene-desc">fsck သည် mounted filesystem ပေါ်တွင် မလုပ်ရဘဲ unmounted image/partition ပေါ်တွင် pass အစဉ်လိုက် စစ်ဆေးသည်</p>
      <StepPlayer totalSteps={passes.length} label="fsck passes">
        {({ currentStep }) => (
          <div>
            <div className="pass-track">
              {passes.map((p, i) => (
                <div key={p.name} className={`pass-node ${i === currentStep ? "active" : ""} ${i < currentStep ? "done" : ""}`}>
                  <span className="pass-num">{i + 1}</span>
                  <span className="pass-name">{p.name.replace(/^Pass \d+: /, "")}</span>
                </div>
              ))}
            </div>
            <div className="trace-panel">
              <strong>{passes[currentStep].name}</strong>
              <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{passes[currentStep].desc}</div>
              <div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>What changed: </span><span>{passes[currentStep].changes}</span></div>
            </div>
          </div>
        )}
      </StepPlayer>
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
    <div className="card" data-testid="scene-fstab-anatomy">
      <h3 style={{ marginTop: 0 }}>/etc/fstab 6-Field Anatomy (§4.2.8)</h3>
      <p className="scene-desc">fstab line တစ်ကြောင်းသည် "ဘာကို / ဘယ်မှာ / ဘယ်လို" mount လုပ်မလဲဆိုသော declarative mapping ဖြစ်သည်</p>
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
export function WriteBuffer() {
  const steps = [
    { title: "1. App calls write()", desc: "Application က write(2) syscall ဖြင့် data ကို kernel ထံ ပို့သည်။", app: true, cache: false, disk: false, state: "Data is in app -> kernel syscall path." },
    { title: "2. Data lands in page cache (dirty)", desc: "Kernel က data ကို RAM page cache (buffer cache) ထဲတွင် dirty page အဖြစ် သိမ်းထားပြီး write call ကို ချက်ချင်း ပြန်နိုင်သည်။", app: false, cache: true, disk: false, state: "Dirty data in RAM; disk not updated yet." },
    { title: "3. sync / umount / flush", desc: "sync, umount, memory pressure, သို့မဟုတ် kernel flush policy ကြောင့် dirty pages များကို disk သို့ ရေးချသည်။", app: false, cache: true, disk: true, state: "Flush in progress: RAM dirty pages -> disk blocks." },
    { title: "4. Durable on disk", desc: "Data ကို disk ပေါ် ရေးပြီးသည့်နောက် dirty flag ပြေလည်သွားပြီး power loss ဖြစ်လည်း data ပိုတည်တံ့သည်။", app: false, cache: false, disk: true, state: "Result: data persisted on disk." },
  ];
  return (
    <div className="card" data-testid="scene-write-buffer">
      <h3 style={{ marginTop: 0 }}>Write Buffering &amp; sync (§4.2.5)</h3>
      <p className="scene-desc">write() ပြီးတာနဲ့ disk ပေါ်ချက်ချင်း ရောက်သည်ဟု မယူဆသင့် — kernel page cache က buffering လုပ်သည်</p>
      <StepPlayer totalSteps={steps.length} label="Write buffer">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div>
              <svg className="mount-svg" viewBox="0 0 760 170" role="img" aria-label="Write buffering flow">
                <rect x="40" y="45" width="160" height="80" rx="10" className="mt-box" style={{ stroke: s.app ? "var(--accent)" : "var(--line)" }} />
                <text x="72" y="78" className="mt-title">Application</text>
                <text x="72" y="102" className={s.app ? "mt-accent" : "mt-muted"} style={{ fontSize: 13, fontFamily: "var(--mono)" }}>write(2)</text>
                <line x1="200" y1="85" x2="300" y2="85" stroke={s.app || s.cache ? "var(--accent)" : "var(--line)"} strokeWidth="2" />
                <rect x="300" y="45" width="170" height="80" rx="10" className="mt-box" style={{ stroke: s.cache ? "var(--warn)" : "var(--line)" }} />
                <text x="330" y="78" className="mt-title">RAM page cache</text>
                <text x="330" y="102" className={s.cache ? "mt-accent" : "mt-muted"} style={{ fontSize: 13, fontFamily: "var(--mono)" }}>{s.cache ? "dirty buffer" : "clean/empty"}</text>
                <line x1="470" y1="85" x2="560" y2="85" stroke={s.disk && (currentStep >= 2) ? "var(--ok)" : "var(--line)"} strokeWidth="2" strokeDasharray={currentStep === 2 ? "6 4" : "none"} />
                <rect x="560" y="45" width="160" height="80" rx="10" className="mt-box" style={{ stroke: s.disk && currentStep === 3 ? "var(--ok)" : "var(--line)" }} />
                <text x="605" y="78" className="mt-title">Disk</text>
                <text x="590" y="102" className={currentStep === 3 ? "mt-ok" : "mt-muted"} style={{ fontSize: 13, fontFamily: "var(--mono)" }}>{currentStep === 3 ? "persisted" : "old/stale"}</text>
              </svg>
              <div className="trace-panel">
                <strong>{s.title}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div>
                <div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>What changed: </span><span>{s.state}</span></div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

/* ---------- 7. PartitionTableEdit (§4.1.2) ---------- */
export function PartitionTableEdit() {
  const steps = [
    { title: "1. fdisk edits in memory first", tool: "fdisk", desc: "fdisk သည် interactive ဖြစ်ပြီး partition changes များကို in-memory table ထဲတွင်သာ ယာယီထားသည်။ disk မပြောင်းသေးပါ။", mem: true, disk: false, kernel: false, note: "Safe staging: review before write." },
    { title: "2. fdisk writes on 'w'", tool: "fdisk", desc: "သုံးစွဲသူက `w` ကို အတည်ပြုမှသာ partition table ကို disk ပေါ်ရေးသည်။ မရေးခင် ပြန်စဉ်းစားနိုင်သည်။", mem: true, disk: true, kernel: false, note: "Disk updated only after explicit write." },
    { title: "3. parted writes immediately", tool: "parted", desc: "parted သည် command တစ်ခုချင်းစီ (mkpart/rm စသည်) ကို disk ပေါ်သို့ ချက်ချင်း apply လုပ်တတ်သည်။", mem: false, disk: true, kernel: false, note: "Immediate write: extra caution required." },
    { title: "4. Kernel rereads partition table", tool: "kernel", desc: "table ပြောင်းပြီးနောက် kernel က partition mappings ကို reread လုပ်ရသည် (reboot, partprobe, သို့မဟုတ် block ioctl path).", mem: false, disk: true, kernel: true, note: "Result: /proc/partitions and /dev nodes reflect new layout." },
  ];
  return (
    <div className="card" data-testid="scene-partition-edit">
      <h3 style={{ marginTop: 0 }}>fdisk vs parted (§4.1.2)</h3>
      <p className="scene-desc">Partition table edit သည် data-loss risk ရှိနိုင်သဖြင့် tool behavior (buffered vs immediate) ကို နားလည်ရမည်</p>
      <StepPlayer totalSteps={steps.length} label="Partition table edit">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div>
              <svg className="mount-svg" viewBox="0 0 760 170" role="img" aria-label="Partition table edit flow">
                <rect x="40" y="45" width="180" height="80" rx="10" className="mt-box" style={{ stroke: s.mem ? "var(--accent)" : "var(--line)" }} />
                <text x="68" y="76" className="mt-title">Tool session</text>
                <text x="68" y="102" className={s.mem ? "mt-accent" : "mt-muted"} style={{ fontSize: 13, fontFamily: "var(--mono)" }}>{s.tool === "fdisk" ? "fdisk (buffered)" : s.tool === "parted" ? "parted (direct)" : "done"}</text>
                <line x1="220" y1="85" x2="320" y2="85" stroke={s.disk ? "var(--warn)" : "var(--line)"} strokeWidth="2" />
                <rect x="320" y="45" width="160" height="80" rx="10" className="mt-box" style={{ stroke: s.disk ? "var(--warn)" : "var(--line)" }} />
                <text x="350" y="76" className="mt-title">Disk table</text>
                <text x="350" y="102" className={s.disk ? "mt-accent" : "mt-muted"} style={{ fontSize: 13, fontFamily: "var(--mono)" }}>{s.disk ? "written" : "unchanged"}</text>
                <line x1="480" y1="85" x2="560" y2="85" stroke={s.kernel ? "var(--ok)" : "var(--line)"} strokeWidth="2" />
                <rect x="560" y="45" width="160" height="80" rx="10" className="mt-box" style={{ stroke: s.kernel ? "var(--ok)" : "var(--line)" }} />
                <text x="592" y="76" className="mt-title">Kernel view</text>
                <text x="588" y="102" className={s.kernel ? "mt-ok" : "mt-muted"} style={{ fontSize: 13, fontFamily: "var(--mono)" }}>{s.kernel ? "re-read" : "old/new?"}</text>
              </svg>
              <div className="trace-panel">
                <strong>{s.title}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div>
                <div style={{ marginTop: 8, fontSize: "0.86rem" }}><span style={{ color: "var(--accent)" }}>What changed: </span><span>{s.note}</span></div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}
