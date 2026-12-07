import { useState } from "react";
import { BeyondBookBadge } from "../../components/BeyondBook";
import { StepPlayer } from "../../engine/StepPlayer";

/**
 * 1. Flagship 2D Scene: MountTheater (§4.2.3)
 */
export function MountTheater() {
  const [busyMode, setBusyMode] = useState(false);

  const normalSteps = [
    { title: "1. Device Node Ready", desc: "/dev/loop0p1 တွင် ext4 filesystem ရှိနေပြီး မချိတ်ဆက်ရသေးပါ။", attached: false, busy: false },
    { title: "2. mount(2) Syscall", desc: "mount /dev/loop0p1 /mnt သည် kernel VFS ထံ mapping တောင်းဆိုသည်။", attached: false, busy: false },
    { title: "3. VFS Attachment (No Copy)", desc: "ဖိုင်များကို copy မကူးဘဲ /mnt directory ကို loop0p1 ၏ root inode (2) သို့ ချိတ်ဆက်သည်။", attached: true, busy: false },
    { title: "4. Visible Under /mnt", desc: "ယခု /mnt ထဲတွင် readme.txt နှင့် logs/ တို့ကို မြင်တွေ့နိုင်ပြီဖြစ်သည်။", attached: true, busy: false },
  ];

  const busySteps = [
    { title: "1. Process Holds /mnt", desc: "Shell process (PID 4120) သည် cd /mnt ဖြင့် /mnt ကို ဖွင့်ထားဆဲဖြစ်သည်။", attached: true, busy: true },
    { title: "2. umount /mnt -> EBUSY", desc: "Process က ကိုင်ထားဆဲဖြစ်၍ kernel က 'target is busy' ဖြင့် umount ကို ငြင်းပယ်သည်။", attached: true, busy: true },
    { title: "3. Exit /mnt & Retry", desc: "cd ~ ဖြင့် ထွက်ပြီး umount /mnt ပြန် run မှသာ clean unmount ဖြစ်မည်။", attached: false, busy: false },
  ];

  const steps = busyMode ? busySteps : normalSteps;

  return (
    <div className="card" data-testid="scene-mount-theater">
      <div className="scene-viewport-header">
        <div>
          <h3 style={{ margin: 0 }}>Mount Theater (§4.2.3)</h3>
          <p className="scene-desc">
            Device filesystem ကို directory tree ပေါ်သို့ copy မကူးဘဲ ချိတ်ဆက်ပုံ
          </p>
        </div>
        <button
          type="button"
          className={`btn btn-ghost${busyMode ? " active-toggle" : ""}`}
          onClick={() => setBusyMode((b) => !b)}
        >
          {busyMode ? "Mode: Busy umount" : "Switch to Busy umount"}
          <BeyondBookBadge />
        </button>
      </div>

      <StepPlayer totalSteps={steps.length} label="Mount Theater playback">
        {({ currentStep }) => {
          const s = steps[currentStep] ?? steps[0];
          return (
            <div>
              <div className="theater-grid">
                <div className="tree-box">
                  <div className="box-title">Directory Tree (VFS)</div>
                  <div>/</div>
                  <div className="muted">├── bin/</div>
                  <div className={s.attached ? "node attached" : "node highlight"}>
                    ├── mnt/ {s.attached ? "[MOUNTED]" : "(empty)"}
                  </div>
                  {s.attached ? (
                    <>
                      <div className="node attached">│   ├── readme.txt</div>
                      <div className="node attached">│   └── logs/</div>
                    </>
                  ) : null}
                  <div className="muted">└── usr/</div>
                </div>
                <div className="tree-box">
                  <div className="box-title">Block Device (/dev/loop0p1)</div>
                  <div>ext4 filesystem (root inode = 2)</div>
                  <div className="muted">├── superblock</div>
                  <div className="muted">├── inode table</div>
                  <div className="muted">└── data pool</div>
                  {s.busy ? (
                    <div className="pill danger" style={{ marginTop: 8 }}>
                      EBUSY: process cwd = /mnt
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="trace-panel">
                <strong>{s.title}</strong>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{s.desc}</div>
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

/**
 * 2. InodeWalk: 7-step path resolution for dir_1/file_2 (§4.6.1)
 */
export function InodeWalk() {
  const steps = [
    "1. Start at root directory '/' (always inode 2)",
    "2. Read inode 2 data block -> lookup entry 'dir_1' -> inode 104",
    "3. Read inode table entry #104 (type=directory)",
    "4. Read inode 104 data block -> lookup entry 'file_2' -> inode 518",
    "5. Read inode table entry #518 (type=regular file, size, permissions)",
    "6. Inspect extents / block pointers inside inode 518",
    "7. Fetch actual file data blocks from disk data pool",
  ];
  return (
    <div className="card" data-testid="scene-inode-walk">
      <h3 style={{ marginTop: 0 }}>Inode Walk — Resolving dir_1/file_2 (§4.6.1)</h3>
      <StepPlayer totalSteps={steps.length} label="Inode Walk">
        {({ currentStep }) => (
          <div className="trace-panel">
            <strong>{steps[currentStep]}</strong>
          </div>
        )}
      </StepPlayer>
    </div>
  );
}

/**
 * 3. LinkCount: hard link creation & unlink (§4.6.1)
 */
export function LinkCount() {
  const steps = [
    { cmd: "touch a", nlink: 1, status: "Inode 300 ဖန်တီးပြီး entry 'a' -> 300 (link count = 1)" },
    { cmd: "ln a b", nlink: 2, status: "Entry 'b' -> 300 ထပ်ထည့်သည် (copy မဟုတ်, link count = 2)" },
    { cmd: "rm a", nlink: 1, status: "'a' ကို unlink လုပ်သည်; link count = 1 ကျန်သေး၍ data မပျက်" },
    { cmd: "rm b", nlink: 0, status: "link count = 0 ဖြစ်မှ kernel က inode 300 နှင့် blocks ကို ဖျက်သည်" },
  ];
  return (
    <div className="card" data-testid="scene-link-count">
      <h3 style={{ marginTop: 0 }}>Link Count &amp; Unlink (§4.6.1)</h3>
      <StepPlayer totalSteps={steps.length} label="Link Count">
        {({ currentStep }) => {
          const s = steps[currentStep];
          return (
            <div className="trace-panel">
              <div className="pill-row">
                <span className="pill accent">$ {s.cmd}</span>
                <span className="pill">st_nlink = {s.nlink}</span>
              </div>
              <div>{s.status}</div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}

/**
 * 4. FsckPasses: 5 passes of fsck (§4.2.11)
 */
export function FsckPasses() {
  const passes = [
    "Pass 1: Inodes, blocks, and sizes ကို စစ်ဆေးခြင်း",
    "Pass 2: Directory structure များကို စစ်ဆေးခြင်း",
    "Pass 3: Directory connectivity (orphans -> lost+found) စစ်ဆေးခြင်း",
    "Pass 4: Reference counts (link counts) ကိုက်ညီမှု စစ်ဆေးခြင်း",
    "Pass 5: Group summary information နှင့် bitmaps ကို စစ်ဆေးခြင်း",
  ];
  return (
    <div className="card" data-testid="scene-fsck-passes">
      <h3 style={{ marginTop: 0 }}>fsck 5 Passes (§4.2.11)</h3>
      <StepPlayer totalSteps={passes.length} label="fsck passes">
        {({ currentStep }) => (
          <div className="trace-panel">
            <strong>{passes[currentStep]}</strong>
          </div>
        )}
      </StepPlayer>
    </div>
  );
}

/**
 * 5. FstabAnatomy: 6 fields interactive breakdown (§4.2.8)
 */
export function FstabAnatomy() {
  const fields = [
    { name: "1. Device / UUID", val: "UUID=9a4f-...", desc: "Mount လုပ်မည့် device သို့မဟုတ် UUID" },
    { name: "2. Mount Point", val: "/mnt/data", desc: "Directory tree ထဲ ချိတ်ဆက်မည့် နေရာ" },
    { name: "3. Filesystem Type", val: "ext4 / xfs", desc: "Filesystem format (သို့ auto)" },
    { name: "4. Mount Options", val: "defaults,noauto", desc: "ro/rw, noauto, noexec, user စသည်" },
    { name: "5. Dump", val: "0", desc: "dump backup utility အတွက် (ခေတ်သစ်တွင် 0)" },
    { name: "6. fsck Pass", val: "2", desc: "Boot fsck အစီအစဉ် (root=1, others=2, skip=0)" },
  ];
  const [selected, setSelected] = useState(0);

  return (
    <div className="card" data-testid="scene-fstab-anatomy">
      <h3 style={{ marginTop: 0 }}>/etc/fstab 6-Field Anatomy (§4.2.8)</h3>
      <div className="pill-row">
        {fields.map((f, i) => (
          <button
            key={f.name}
            type="button"
            className={`btn btn-ghost${selected === i ? " active-toggle" : ""}`}
            onClick={() => setSelected(i)}
          >
            {f.val}
          </button>
        ))}
      </div>
      <div className="trace-panel">
        <strong>{fields[selected].name}</strong>
        <div style={{ color: "var(--fg-2)", marginTop: 4 }}>{fields[selected].desc}</div>
      </div>
    </div>
  );
}

/**
 * 6. WriteBuffer: write -> RAM buffer -> sync/umount -> disk (§4.2.5)
 */
export function WriteBuffer() {
  const steps = [
    "1. Application မှ write(2) syscall ဖြင့် data ရေးသားသည်",
    "2. Kernel သည် disk ထံ ချက်ချင်းမပို့ဘဲ RAM Page Cache (dirty buffer) ထဲ သိမ်းထားသည်",
    "3. sync သို့မဟုတ် umount ခေါ်ချိန်တွင် dirty buffers များကို block driver မှတစ်ဆင့် disk ပေါ် flush လုပ်သည်",
  ];
  return (
    <div className="card" data-testid="scene-write-buffer">
      <h3 style={{ marginTop: 0 }}>Write Buffering &amp; sync (§4.2.5)</h3>
      <StepPlayer totalSteps={steps.length} label="Write buffer">
        {({ currentStep }) => (
          <div className="trace-panel">{steps[currentStep]}</div>
        )}
      </StepPlayer>
    </div>
  );
}

/**
 * 7. PartitionTableEdit: fdisk (buffered) vs parted (immediate) (§4.1.2)
 */
export function PartitionTableEdit() {
  const steps = [
    "fdisk: Changes stay in RAM buffer until 'w' command is explicitly confirmed.",
    "parted: Every mkpart / rm command writes to the partition table immediately!",
    "After commit: Kernel runs ioctl(BLKRRPART) to refresh /proc/partitions.",
  ];
  return (
    <div className="card" data-testid="scene-partition-edit">
      <h3 style={{ marginTop: 0 }}>fdisk vs parted (§4.1.2)</h3>
      <StepPlayer totalSteps={steps.length} label="Partition table edit">
        {({ currentStep }) => (
          <div className="trace-panel">{steps[currentStep]}</div>
        )}
      </StepPlayer>
    </div>
  );
}
