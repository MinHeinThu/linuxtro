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
