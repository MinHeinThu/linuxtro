import { SceneMeta, type Phase } from "../../schema";

/**
 * Authoritative metadata registry for all 2D and 3D scenes (§5.5).
 * Kept free of WebGL/DOM imports so Node validation scripts can import it directly.
 */
export const SCENE_REGISTRY: SceneMeta[] = [
  {
    id: "SiteTour2D",
    kind: "2d",
    chapter: 0,
    layers: ["shell", "user"],
    supportsPhases: ["shell-parse", "state-diff", "evidence"],
    descriptionMy: "Chapter 0 site tour နှင့် Rocky Linux preflight orientation",
  },
  {
    id: "KernelStack2D",
    kind: "2d",
    chapter: 1,
    layers: ["shell", "user", "syscall", "vfs", "kernel", "driver", "hardware", "network"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Hardware မှ Kernel နှင့် User space အထိ အလွှာလိုက် 2D diagram",
  },
  {
    id: "KernelStackScene",
    kind: "3d",
    chapter: 1,
    layers: ["shell", "user", "syscall", "vfs", "kernel", "driver", "hardware", "network"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Hardware, Kernel, User space ၃ ထပ်ကို 3D slab များဖြင့် ပြသခြင်း",
    fallbackSceneId: "KernelStack2D",
  },
  {
    id: "ContextSwitchTimeline",
    kind: "2d",
    chapter: 1,
    layers: ["kernel", "hardware", "user"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "CPU time slice နှင့် context switch အဆင့်များကို timeline အဖြစ် ပြသခြင်း",
  },
  {
    id: "ForkExecFlow",
    kind: "2d",
    chapter: 1,
    layers: ["shell", "user", "syscall", "kernel"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "shell မှ fork() ပြီး exec() ဖြင့် ls run သည့် process flow",
  },
  {
    id: "MMUTranslation",
    kind: "2d",
    chapter: 1,
    layers: ["kernel", "hardware", "user"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Virtual address ကို MMU/page table ဖြင့် physical memory သို့ translate လုပ်ပုံ",
  },
  {
    id: "UserSpaceLayers",
    kind: "2d",
    chapter: 1,
    layers: ["user", "kernel", "hardware"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Hardware/Kernel/User space/services/users အလွှာများ overview",
  },
  {
    id: "DriverStack2D",
    kind: "2d",
    chapter: 3,
    layers: ["user", "kernel", "driver", "hardware"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Storage device မှ driver stack ဖြတ်၍ /dev node ပေါ်လာပုံ 2D diagram",
  },
  {
    id: "DriverStack3D",
    kind: "3d",
    chapter: 3,
    layers: ["user", "kernel", "driver", "hardware"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Hardware/transport/SCSI/top layer stack ကို 3D ဖြင့် ပြသခြင်း",
    fallbackSceneId: "DriverStack2D",
  },
  {
    id: "UeventFlow",
    kind: "2d",
    chapter: 3,
    layers: ["kernel", "driver", "user"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Kernel uevent မှ udev rules ဖြတ်ပြီး /dev node/symlink ဖြစ်ပေါ်ပုံ",
  },
  {
    id: "UdevRuleSimulator",
    kind: "2d",
    chapter: 3,
    layers: ["kernel", "user"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Udev rule match/assignment ကို step-by-step simulate ပြခြင်း",
  },
  {
    id: "MajorMinorMap",
    kind: "2d",
    chapter: 3,
    layers: ["user", "kernel", "driver"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Device file major/minor numbers က driver/instance သို့ mapping ဖြစ်ပုံ",
  },
  {
    id: "SysfsPathDecode",
    kind: "2d",
    chapter: 3,
    layers: ["user", "kernel", "driver"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "/dev name မှ sysfs attributes/stable symlink သို့ ချိတ်ကြည့်ပုံ",
  },
  {
    id: "MountTheater",
    kind: "2d",
    chapter: 4,
    layers: ["shell", "syscall", "vfs", "user"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Filesystem ကို directory tree ပေါ် copy မကူးဘဲ ချိတ်ဆက်ပုံ 2D scene",
  },
  {
    id: "InodeWalk",
    kind: "2d",
    chapter: 4,
    layers: ["vfs", "kernel"],
    supportsPhases: ["kernel-path", "state-diff", "evidence"],
    descriptionMy: "Root inode 2 မှစ၍ path resolve လုပ်ပုံ ၇ ဆင့်",
  },
  {
    id: "LinkCount",
    kind: "2d",
    chapter: 4,
    layers: ["syscall", "vfs"],
    supportsPhases: ["syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Hard link နှင့် unlink link count ပြောင်းလဲပုံ",
  },
  {
    id: "FsckPasses",
    kind: "2d",
    chapter: 4,
    layers: ["user", "vfs", "driver"],
    supportsPhases: ["kernel-path", "state-diff", "evidence"],
    descriptionMy: "fsck ၏ Pass 1 မှ Pass 5 အထိ စစ်ဆေးပုံ",
  },
  {
    id: "FstabAnatomy",
    kind: "2d",
    chapter: 4,
    layers: ["user", "vfs"],
    supportsPhases: ["kernel-path", "state-diff", "evidence"],
    descriptionMy: "/etc/fstab column ၆ ခု၏ အဓိပ္ပာယ်",
  },
  {
    id: "WriteBuffer",
    kind: "2d",
    chapter: 4,
    layers: ["user", "syscall", "kernel", "driver"],
    supportsPhases: ["syscalls", "kernel-path", "state-diff"],
    descriptionMy: "Page cache buffering နှင့် sync flush လုပ်ငန်းစဉ်",
  },
  {
    id: "PartitionTableEdit",
    kind: "2d",
    chapter: 4,
    layers: ["user", "syscall", "kernel", "driver"],
    supportsPhases: ["syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "fdisk နှင့် parted partition table ရေးသားပုံ ကွာခြားချက်",
  },
  {
    id: "DiskAnatomy2D",
    kind: "2d",
    chapter: 4,
    layers: ["kernel", "driver", "hardware"],
    supportsPhases: ["kernel-path", "state-diff", "evidence"],
    descriptionMy: "Disk partition နှင့် filesystem အလွှာများ 2D fallback",
  },
  {
    id: "DiskAnatomy3D",
    kind: "3d",
    chapter: 4,
    layers: ["kernel", "driver", "hardware"],
    supportsPhases: ["kernel-path", "state-diff", "evidence"],
    descriptionMy: "Disk partition နှင့် filesystem အလွှာများ 3D Hero scene",
    fallbackSceneId: "DiskAnatomy2D",
  },
  {
    id: "LvmPool2D",
    kind: "2d",
    chapter: 4,
    layers: ["user", "kernel", "driver"],
    supportsPhases: ["kernel-path", "state-diff", "evidence"],
    descriptionMy: "LVM PV/VG/LV နှင့် dmsetup table 2D fallback",
  },
  {
    id: "LvmPool3D",
    kind: "3d",
    chapter: 4,
    layers: ["user", "kernel", "driver"],
    supportsPhases: ["kernel-path", "state-diff", "evidence"],
    descriptionMy: "LVM PV/VG/LV extent pooling 3D Hero scene",
    fallbackSceneId: "LvmPool2D",
  },
  {
    id: "ShellExpansion",
    kind: "2d",
    chapter: 2,
    layers: ["shell", "user"],
    supportsPhases: ["shell-parse", "state-diff", "evidence"],
    descriptionMy: "Shell globbing နှင့် quoting expansion 2D stage",
  },
  {
    id: "FdPlumbing",
    kind: "2d",
    chapter: 2,
    layers: ["shell", "syscall", "user"],
    supportsPhases: ["shell-parse", "syscalls", "state-diff", "evidence"],
    descriptionMy: "stdin/stdout/stderr (fd 0/1/2) redirection 2D stage",
  },
  {
    id: "PathLookup",
    kind: "2d",
    chapter: 2,
    layers: ["shell", "user"],
    supportsPhases: ["shell-parse", "evidence"],
    descriptionMy: "$PATH directory lookup order နှင့် cd builtin",
  },
  {
    id: "PermBits",
    kind: "2d",
    chapter: 2,
    layers: ["syscall", "vfs"],
    supportsPhases: ["syscalls", "state-diff", "evidence"],
    descriptionMy: "rwx permission bits နှင့် octal chmod ပြောင်းလဲပုံ",
  },
  {
    id: "SignalDelivery",
    kind: "2d",
    chapter: 2,
    layers: ["user", "syscall", "kernel"],
    supportsPhases: ["syscalls", "kernel-path", "state-diff"],
    descriptionMy: "kill SIGSTOP/SIGCONT/SIGTERM signal delivery lifecycle",
  },
  {
    id: "DirectoryTree2D",
    kind: "2d",
    chapter: 2,
    layers: ["vfs", "user"],
    supportsPhases: ["state-diff", "evidence"],
    descriptionMy: "FHS root directory hierarchy 2D fallback",
  },
  {
    id: "DirectoryTree3D",
    kind: "3d",
    chapter: 2,
    layers: ["vfs", "user"],
    supportsPhases: ["state-diff", "evidence"],
    descriptionMy: "FHS root directory hierarchy 3D Hero-lite scene",
    fallbackSceneId: "DirectoryTree2D",
  },
  {
    id: "KernelInitSteps",
    kind: "2d",
    chapter: 5,
    layers: ["hardware", "kernel", "vfs", "user"],
    supportsPhases: ["kernel-path", "state-diff", "evidence"],
    descriptionMy: "Linux kernel initialization အဆင့် ၇ ဆင့်",
  },
  {
    id: "CmdlineDecoder",
    kind: "2d",
    chapter: 5,
    layers: ["kernel", "vfs", "user"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "/proc/cmdline kernel parameters ခွဲခြမ်းစိတ်ဖြာပုံ",
  },
  {
    id: "GrubCliSimulator",
    kind: "2d",
    chapter: 5,
    layers: ["hardware", "kernel"],
    supportsPhases: ["shell-parse", "state-diff", "evidence"],
    descriptionMy: "GRUB 2 command line (grub>) စမ်းသပ်ခန်း",
  },
  {
    id: "MbrVsUefi",
    kind: "2d",
    chapter: 5,
    layers: ["hardware", "kernel"],
    supportsPhases: ["kernel-path", "state-diff", "evidence"],
    descriptionMy: "Legacy BIOS/MBR နှင့် Modern UEFI/ESP နှိုင်းယှဉ်ပုံ",
  },
  {
    id: "BootTower2D",
    kind: "2d",
    chapter: 5,
    layers: ["hardware", "kernel", "vfs", "user"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Firmware -> GRUB -> Kernel -> Root FS -> PID 1 2D fallback",
  },
  {
    id: "BootTower3D",
    kind: "3d",
    chapter: 5,
    layers: ["hardware", "kernel", "vfs", "user"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Firmware -> GRUB -> Kernel -> Root FS -> PID 1 3D boot tower",
    fallbackSceneId: "BootTower2D",
  },
  {
    id: "ServiceTypeCompare",
    kind: "2d",
    chapter: 6,
    layers: ["user", "kernel"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "systemd Service Types (simple, forking, oneshot, notify, dbus, idle) နှိုင်းယှဉ်ပုံ",
  },
  {
    id: "SocketActivationTimeline",
    kind: "2d",
    chapter: 6,
    layers: ["user", "syscall", "kernel"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Socket activation ဖြင့် on-demand နှင့် parallelized boot လုပ်ဆောင်ပုံ",
  },
  {
    id: "ShutdownEightSteps",
    kind: "2d",
    chapter: 6,
    layers: ["user", "syscall", "vfs", "kernel"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "shutdown ၏ SIGTERM -> SIGKILL -> sync -> unmount -> reboot(2) အဆင့် ၈ ဆင့်",
  },
  {
    id: "InitramfsPivot",
    kind: "2d",
    chapter: 6,
    layers: ["hardware", "kernel", "vfs", "user"],
    supportsPhases: ["kernel-path", "state-diff", "evidence"],
    descriptionMy: "initramfs (dracut) storage drivers load ပြီး တကယ့် / သို့ pivot_root ပြောင်းပုံ",
  },
  {
    id: "UnitGraph2D",
    kind: "2d",
    chapter: 6,
    layers: ["user", "kernel"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "default.target မှ sysinit/basic/multi-user/graphical အထိ Unit Dependency Graph 2D fallback",
  },
  {
    id: "UnitGraph3D",
    kind: "3d",
    chapter: 6,
    layers: ["user", "kernel"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "systemd Unit Dependency Graph 3D Hero scene",
    fallbackSceneId: "UnitGraph2D",
  },
  {
    id: "JournalFilterPipeline",
    kind: "2d",
    chapter: 7,
    layers: ["user", "vfs", "kernel"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "journald collection နှင့် journalctl (-S/-u/-b/-p/-f) filtering pipeline",
  },
  {
    id: "LogRotationRename",
    kind: "2d",
    chapter: 7,
    layers: ["user", "vfs"],
    supportsPhases: ["shell-parse", "state-diff", "evidence"],
    descriptionMy: "logrotate rename sequence နှင့် open file descriptor inode အပြုအမူ",
  },
  {
    id: "CronFieldMatcher",
    kind: "2d",
    chapter: 7,
    layers: ["user", "kernel"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "5-field cron, /etc/crontab user field နှင့် systemd OnCalendar timer",
  },
  {
    id: "UidSwitching",
    kind: "2d",
    chapter: 7,
    layers: ["user", "syscall", "kernel"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Real UID, Effective UID နှင့် Saved UID ပြောင်းလဲပုံ (setuid / sudo)",
  },
  {
    id: "PamGates2D",
    kind: "2d",
    chapter: 7,
    layers: ["user", "kernel"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "PAM stacked authentication gates (sufficient/requisite/required) 2D fallback",
  },
  {
    id: "PamGates3D",
    kind: "3d",
    chapter: 7,
    layers: ["user", "kernel"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "PAM stacked authentication gates 3D scene",
    fallbackSceneId: "PamGates2D",
  },
  {
    id: "StraceLineAnatomy",
    kind: "2d",
    chapter: 8,
    layers: ["user", "syscall", "kernel"],
    supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "strace syscall line (execve, openat = 3, -1 ENOENT) ခွဲခြမ်းစိတ်ဖြာပုံ",
  },
  {
    id: "PageFaultDecision",
    kind: "2d",
    chapter: 8,
    layers: ["user", "kernel", "hardware"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "MMU hit, Minor Page Fault (RAM) နှင့် Major Page Fault (Disk/Swap) ဆုံးဖြတ်ပုံ",
  },
  {
    id: "LoadAverageRunQueue",
    kind: "2d",
    chapter: 8,
    layers: ["user", "kernel", "hardware"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "uptime load average ready-to-run queue နှင့် CPU cores / thrashing နှိုင်းယှဉ်ပုံ",
  },
  {
    id: "CgroupV1VsV2",
    kind: "2d",
    chapter: 8,
    layers: ["user", "vfs", "kernel"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "cgroups v1 vs cgroups v2 unified hierarchy နှင့် leaf-only rule",
  },
  {
    id: "VirtualMemory2D",
    kind: "2d",
    chapter: 8,
    layers: ["user", "kernel", "hardware"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Virtual Address Space -> MMU -> Physical RAM -> Disk/Swap 2D fallback",
  },
  {
    id: "VirtualMemory3D",
    kind: "3d",
    chapter: 8,
    layers: ["user", "kernel", "hardware"],
    supportsPhases: ["shell-parse", "kernel-path", "state-diff", "evidence"],
    descriptionMy: "Virtual Memory, Demand Paging & Swap 3D Hero scene",
    fallbackSceneId: "VirtualMemory2D",
  },
];

export function validateSceneRegistry(
  scenes: readonly SceneMeta[]
): Map<string, SceneMeta> {
  const map = new Map<string, SceneMeta>();
  for (const raw of scenes) {
    const parsed = SceneMeta.parse(raw);
    if (map.has(parsed.id)) {
      throw new Error(`Duplicate SceneMeta id in registry: "${parsed.id}"`);
    }
    map.set(parsed.id, parsed);
  }
  for (const scene of map.values()) {
    if (scene.kind === "3d" && scene.fallbackSceneId) {
      const fb = map.get(scene.fallbackSceneId);
      if (!fb || fb.kind !== "2d") {
        throw new Error(
          `3D scene "${scene.id}" fallbackSceneId "${scene.fallbackSceneId}" must reference a registered 2D scene`
        );
      }
    }
  }
  return map;
}

export function getSceneMeta(
  id: string,
  scenes: readonly SceneMeta[] = SCENE_REGISTRY
): SceneMeta | undefined {
  return scenes.find((s) => s.id === id);
}

export function sceneSupportsPhases(
  scene: SceneMeta,
  phases: readonly Phase[]
): boolean {
  return phases.every((p) => scene.supportsPhases.includes(p));
}
