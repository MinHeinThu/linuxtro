import { describe, expect, it } from "vitest";
import { evaluateChapterCoverage } from "../check-coverage";
import {
  validateChapterContent,
  type ChapterContentInput,
} from "../validate-content";
import type { SceneMeta } from "../../src/schema";

const mockScenes = new Map<string, SceneMeta>([
  [
    "MountTheater",
    {
      id: "MountTheater",
      kind: "2d",
      chapter: 4,
      layers: ["shell", "syscall", "vfs", "user"],
      supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff"],
      descriptionMy: "Mount operation 2D animation",
    },
  ],
]);

function makeValidChapter(): ChapterContentInput {
  return {
    chapterDir: "ch04-disks-and-filesystems",
    meta: {
      chapter: 4,
      titleEn: "Disks and Filesystems",
      bookEdition: "3rd",
      threeD: {
        tier: "hero",
        rationale: "Layered disk and LVM internals",
        sceneIds: ["DiskAnatomy3D"],
      },
      scenes2d: ["MountTheater", "InodeWalk", "LinkCount"],
    },
    checklist: {
      chapter: 4,
      reconciledWithBook: true,
      sections: [
        { id: "4.2.3", title: "Mounting a Filesystem", hasWarning: false, deep: false },
        { id: "4.2.10", title: "Checking Filesystems (fsck)", hasWarning: true, deep: false },
      ],
    },
    concepts: [
      {
        id: "ch04.mount.mountpoint",
        sectionRef: "4.2.3",
        termEn: "mount point",
        summaryMy: "Filesystem ကို directory tree တွင် ချိတ်ဆက်ရာနေရာ",
        mustKeep: ["Copy ကူးခြင်းမဟုတ်ဘဲ VFS mapping ဖြစ်သည်"],
        warnings: [],
        beyondBook: false,
      },
      {
        id: "ch04.fsck.safety",
        sectionRef: "4.2.10",
        termEn: "fsck",
        summaryMy: "Filesystem consistency စစ်ဆေးသည့် tool",
        mustKeep: ["Mounted filesystem တွင် မသုံးရ"],
        warnings: ["Mount လုပ်ထားစဉ် fsck မrun ရ"],
        beyondBook: false,
      },
    ],
    traces: [
      {
        id: "trace.ch04.mount",
        command: "mount /dev/loop0p1 /mnt",
        sectionRef: "4.2.3",
        steps: [
          {
            layer: "vfs",
            whatMy: "VFS mount table တွင် ချိတ်သည်",
            whyMy: "Filesystem tree ထဲ မြင်ရစေရန်",
            verifyWith: "findmnt /mnt",
            beyondBook: false,
          },
        ],
      },
    ],
    labs: [
      {
        id: "L4.4",
        titleMy: "Loop partition mount စမ်းသပ်ခြင်း",
        sectionRefs: ["4.2.3"],
        tier: "B",
        requires: ["loop", "root"],
        simulatedFallback: false,
        steps: [
          {
            id: "L4.4.1",
            titleMy: "Mount /dev/loop0p1",
            command: "sudo mount /dev/loop0p1 /mnt",
            runAs: "root",
            risk: "loop-device-only",
            needsNetwork: false,
            predictPromptMy: "ဘာဖြစ်မည်ထင်သနည်း?",
            expect: [
              {
                kind: "exitCode",
                value: "0",
                hintMy: "loop device နှင့် /mnt ရှိမရှိ စစ်ပါ",
              },
            ],
            traceId: "trace.ch04.mount",
            animation: {
              scene: "MountTheater",
              phases: ["shell-parse", "syscalls", "kernel-path"],
            },
            cleanup: ["sudo umount /mnt"],
            capturedOn: "Rocky Linux 9.4",
            beyondBook: true,
          },
        ],
      },
    ],
    quiz: [
      {
        id: "q4.1",
        type: "mcq",
        conceptIds: ["ch04.mount.mountpoint"],
        sectionRef: "4.2.3",
        promptMy: "Mount လုပ်လျှင် file များ copy ကူးသလား?",
        options: ["A. ကူးသည်", "B. မကူးပါ"],
        answer: "B. မကူးပါ",
        explainMy: "VFS mapping သာ ဖြစ်သည်။",
        distractorWhyMy: { "A. ကူးသည်": "Copy မဟုတ်ပါ" },
        difficulty: "core",
      },
    ],
  };
}

describe("check-coverage", () => {
  it("passes when every checklist section has a matching concept", () => {
    const ch = makeValidChapter();
    const res = evaluateChapterCoverage(ch.chapterDir, ch.checklist, ch.concepts);
    expect(res.errors).toEqual([]);
    expect(res.coveredSections).toBe(2);
  });

  it("fails when a checklist section is missing from concepts", () => {
    const ch = makeValidChapter();
    const concepts = (ch.concepts as Array<{ sectionRef: string }>).filter(
      (c) => c.sectionRef !== "4.2.10"
    );
    const res = evaluateChapterCoverage(ch.chapterDir, ch.checklist, concepts);
    expect(res.missingSectionIds).toEqual(["4.2.10"]);
    expect(res.errors.length).toBeGreaterThan(0);
  });
});

describe("validate-content", () => {
  it("passes on a valid chapter content set", () => {
    const errors = validateChapterContent(makeValidChapter(), mockScenes);
    expect(errors).toEqual([]);
  });

  it("fails when loop-device-only touches /dev/sda or /dev/nvme", () => {
    const ch = makeValidChapter();
    const labs = ch.labs as Array<{ steps: Array<{ command: string }> }>;
    labs[0].steps[0].command = "sudo mkfs.ext4 /dev/sda1";
    const errors = validateChapterContent(ch, mockScenes);
    expect(errors.some((e) => e.includes("Safety violation (R5)"))).toBe(true);
  });

  it("fails when hasWarning checklist section has no warnings in linked concept", () => {
    const ch = makeValidChapter();
    const concepts = ch.concepts as Array<{ sectionRef: string; warnings: string[] }>;
    concepts[1].warnings = [];
    const errors = validateChapterContent(ch, mockScenes);
    expect(errors.some((e) => e.includes("hasWarning=true"))).toBe(true);
  });

  it("fails when lab step references missing traceId or unregistered scene", () => {
    const ch = makeValidChapter();
    const labs = ch.labs as Array<{
      steps: Array<{ traceId: string; animation: { scene: string; phases: string[] } }>;
    }>;
    labs[0].steps[0].traceId = "trace.missing";
    labs[0].steps[0].animation.scene = "UnknownScene";
    const errors = validateChapterContent(ch, mockScenes);
    expect(errors.some((e) => e.includes("missing traceId"))).toBe(true);
    expect(errors.some((e) => e.includes("unregistered scene"))).toBe(true);
  });

  it("fails when quiz references missing conceptId", () => {
    const ch = makeValidChapter();
    const quiz = ch.quiz as Array<{ conceptIds: string[] }>;
    quiz[0].conceptIds = ["ch04.does.not.exist"];
    const errors = validateChapterContent(ch, mockScenes);
    expect(errors.some((e) => e.includes("missing conceptId"))).toBe(true);
  });

  it("fails when lab tier is lower than a step tier", () => {
    const ch = makeValidChapter();
    const labs = ch.labs as Array<{ tier: string; steps: Array<{ tier?: string }> }>;
    labs[0].tier = "A";
    labs[0].steps[0].tier = "B";
    const errors = validateChapterContent(ch, mockScenes);
    expect(errors.some((e) => e.includes("highest tier"))).toBe(true);
  });
});
