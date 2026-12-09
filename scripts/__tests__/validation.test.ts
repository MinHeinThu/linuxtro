import { describe, expect, it } from "vitest";
import { evaluateChapterCoverage } from "../check-coverage";
import {
  validateChapterContent,
  validateCommandSafety,
  validateCourseQuizzes,
  validatePracticalExams,
  type ChapterContentInput,
} from "../validate-content";
import { ExamsFile, type PracticalExam, type SceneMeta } from "../../src/schema";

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
            titleMy: "Mount tracked loop partition",
            command: "LOOP=$(losetup -j /var/tmp/lt_test/disk.img | head -n1 | cut -d: -f1); sudo mount \"${LOOP}p1\" /mnt/lt_test",
            runAs: "root",
            risk: "loop-device-only",
            needsNetwork: false,
            predictPromptMy: "ဘာဖြစ်မည်ထင်သနည်း?",
            expect: [
              {
                kind: "exitCode",
                value: "0",
                hintMy: "loop device နှင့် /mnt/lt_test ရှိမရှိ စစ်ပါ",
              },
            ],
            gate: {
              validator: "exitCode:0",
              failHintMy: "Mount command မအောင်မြင်သေးပါ။",
              passTraceMy: "Gate pass — VFS mount table တွင် ချိတ်ဆက်ပြီးဖြစ်သည်။",
            },
            traceId: "trace.ch04.mount",
            animation: {
              scene: "MountTheater",
              phases: ["shell-parse", "syscalls", "kernel-path"],
            },
            cleanup: ["sudo umount /mnt/lt_test 2>/dev/null || true"],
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

  it("rejects unsafe commands in setup, command, and cleanup regardless of risk label", () => {
    expect(
      validateCommandSafety("[test]", "L4.11/L4.11.1", "cleanup[0]", "sudo losetup -D", "needs-root").length
    ).toBeGreaterThan(0);

    expect(
      validateCommandSafety("[test]", "L4.10/L4.10.1", "command", "echo x | sudo tee -a /etc/fstab", "needs-root").length
    ).toBeGreaterThan(0);

    expect(
      validateCommandSafety("[test]", "L6.7/L6.7.1", "setup", "sudo tee /etc/systemd/system/foo.service", "needs-root").length
    ).toBeGreaterThan(0);

    expect(
      validateCommandSafety("[test]", "L4.4/L4.4.1", "command", "sudo mount /dev/loop1p1 /mnt", "loop-device-only").length
    ).toBeGreaterThan(0);

    expect(
      validateCommandSafety("[test]", "L4.1/L4.1.1", "cleanup[0]", "sudo losetup -d /dev/loop0", "loop-device-only").length
    ).toBeGreaterThan(0);

    expect(
      validateCommandSafety("[test]", "L4.3/L4.3.1", "setup", "sudo mkfs.ext4 /dev/nvme0n1p2", "needs-root").length
    ).toBeGreaterThan(0);

    expect(
      validateCommandSafety("[test]", "L1.1/L1.1.1", "cleanup[0]", "sudo rm -rf /etc", "modifies-files").length
    ).toBeGreaterThan(0);
  });

  it("detects unsafe setup command inside validateChapterContent", () => {
    const ch = makeValidChapter();
    const labs = ch.labs as Array<{ steps: Array<{ setup?: string }> }>;
    labs[0].steps[0].setup = "sudo mkfs.ext4 /dev/sda1";
    const errors = validateChapterContent(ch, mockScenes);
    expect(errors.some((e) => e.includes("[setup]"))).toBe(true);
  });

  it("rejects lab steps without a mandatory sequential gate", () => {
    const ch = makeValidChapter();
    const labs = ch.labs as Array<{ steps: Array<{ gate?: unknown }> }>;
    delete labs[0].steps[0].gate;
    const errors = validateChapterContent(ch, mockScenes);
    expect(
      errors.some((e) => e.includes("missing the mandatory sequential gate"))
    ).toBe(true);
  });

  it("rejects gate objects with empty hints or unsupported validator kinds", () => {
    const ch = makeValidChapter();
    const labs = ch.labs as Array<{
      steps: Array<{ gate: { validator: string; failHintMy: string; passTraceMy: string } }>;
    }>;
    labs[0].steps[0].gate.validator = "skip:everything";
    labs[0].steps[0].gate.failHintMy = "";
    const errors = validateChapterContent(ch, mockScenes);
    expect(errors.some((e) => e.includes("gate.failHintMy is required"))).toBe(
      true
    );
    expect(
      errors.some((e) => e.includes("gate.validator") && e.includes("regex|contains"))
    ).toBe(true);
  });
});

describe("validatePracticalExams", () => {
  function makeValidExam(): PracticalExam {
    return {
      id: "exam.ch04.1",
      code: "PEX-01",
      courseId: "linux",
      titleMy: "Broken Mount & fstab ပြုပြင်ခြင်း Practical Exam",
      titleEn: "Broken Mount & fstab Repair",
      durationMinutes: 60,
      passPercent: 70,
      targetDistro: "Rocky Linux 9 (disposable VM)",
      overviewMy: "Broken loop mount နှင့် fstab entry ကို ကိုယ်တိုင်ပြုပြင်ပါ။",
      brokenStateMy: "Loop-backed ext4 mount ပျက်နေပြီး fstab entry တွင် typo ရှိသည်။",
      setupCmd: "mkdir -p /var/tmp/lt_pex1",
      milestones: [
        {
          id: "PEX1-M1",
          titleMy: "Loop-backed mount ကို ပြန်တည်ဆောက်ပါ",
          objectiveMy: "Tracked loop image ကို mount လုပ်ပြီး rw ဖြင့် ပြန်ရယူပါ။",
          brokenStateMy: "/mnt/lt_pex1 သည် mount မဖြစ်တော့ပါ။",
          runAs: "root",
          risk: "loop-device-only",
          setupCmd: "mkdir -p /var/tmp/lt_pex1/loop && dd if=/dev/zero of=/var/tmp/lt_pex1/img bs=1M count=8 status=none",
          verifyCmd: "findmnt -no TARGET,FSTYPE,OPTIONS /mnt/lt_pex1",
          gates: [
            {
              id: "PEX1-M1-G1",
              kind: "regex",
              value: "/mnt/lt_pex1\\s+ext4\\s+.*\\brw\\b",
              labelMy: "ext4 mounted rw",
              failHintMy: "findmnt output တွင် ext4 + rw mount မတွေ့ရသေးပါ။",
              passTraceMy: "Gate pass — mount table တွင် ext4 rw ပြန်ပေါ်လာသည်။",
            },
          ],
          points: 40,
          cleanup: [],
          beyondBook: false,
        },
        {
          id: "PEX1-M2",
          titleMy: "fstab entry ကို valid ဖြစ်အောင် ပြင်ပါ",
          objectiveMy: "UUID-based fstab entry ကို columns 6 ခုဖြင့် ပြင်ပါ။",
          brokenStateMy: "Staged fstab တွင် /dev/sdb1 နှင့် defualts ရှိနေသည်။",
          runAs: "user",
          risk: "modifies-files",
          setupCmd: "printf '/dev/sdb1 /mnt/lt_pex1 ext4 defualts 0 0\\n' > /var/tmp/lt_pex1/test.fstab",
          verifyCmd: "findmnt --verify --tab-file /var/tmp/lt_pex1/test.fstab",
          gates: [
            {
              id: "PEX1-M2-G1",
              kind: "absent",
              value: "defualts",
              labelMy: "no option typo",
              failHintMy: "defualts typo ကျန်နေသေးသည်။",
              passTraceMy: "Gate pass — option typo မရှိတော့ပါ။",
            },
            {
              id: "PEX1-M2-G2",
              kind: "contains",
              value: "defaults,nofail",
              labelMy: "safe options",
              failHintMy: "defaults,nofail မပါသေးပါ။",
              passTraceMy: "Gate pass — nofail safety option ပါဝင်သည်။",
            },
          ],
          points: 60,
          cleanup: [],
          beyondBook: false,
        },
      ],
      cleanup: ["rm -rf /var/tmp/lt_pex1"],
    };
  }

  it("accepts a valid multi-milestone end-state exam", () => {
    expect(validatePracticalExams("[test]", [makeValidExam()])).toEqual([]);
  });

  it("rejects MCQ-style payloads and shallow milestone plans", () => {
    const exam = makeValidExam() as unknown as Record<string, unknown>;
    exam.options = ["A. rm -rf /", "B. mount"];
    const parsed = ExamsFile.safeParse([exam]);
    expect(parsed.success).toBe(false);

    const shallow = makeValidExam();
    shallow.milestones = [shallow.milestones[0]];
    const errors = validatePracticalExams("[test]", [shallow]);
    expect(errors.some((e) => e.includes("at least 2 milestones"))).toBe(true);
  });

  it("rejects duplicate gate ids and invalid regex gates", () => {
    const exam = makeValidExam();
    exam.milestones[1].gates[1].id = exam.milestones[1].gates[0].id;
    exam.milestones[0].gates[0].value = "([";
    const errors = validatePracticalExams("[test]", [exam]);
    expect(errors.some((e) => e.includes("duplicate gate id"))).toBe(true);
    expect(errors.some((e) => e.includes("invalid regex"))).toBe(true);
  });

  it("rejects unsafe exam setup commands against real disks", () => {
    const exam = makeValidExam();
    exam.milestones[0].setupCmd = "sudo mkfs.ext4 /dev/sda1";
    const errors = validatePracticalExams("[test]", [exam]);
    expect(errors.some((e) => e.includes("Safety violation (R5)"))).toBe(true);
  });
});

describe("validateCourseQuizzes", () => {
  it("passes when course quizzes reference valid concepts owned by the same course", () => {
    const errors = validateCourseQuizzes("go", [
      { id: "QGO.1", conceptIds: ["go.types.strings-runes"] },
      { id: "QGO.2", conceptIds: ["go.interfaces.typed-nil"] },
    ]);
    expect(errors).toEqual([]);
  });

  it("rejects cross-course Linux concept IDs, cross-course sibling concepts, unknown concepts, and empty mappings", () => {
    const errors = validateCourseQuizzes("git", [
      { id: "QG.bad.linux", conceptIds: ["ch11.basics"] },
      { id: "QG.bad.docker", conceptIds: ["docker.build.layer-cache"] },
      { id: "QG.bad.unknown", conceptIds: ["git.deleted.concept"] },
      { id: "QG.bad.empty", conceptIds: [] },
    ]);
    expect(errors.some((e) => e.includes("Linux conceptId"))).toBe(true);
    expect(errors.some((e) => e.includes('belonging to course "docker"'))).toBe(true);
    expect(errors.some((e) => e.includes("unknown or deleted"))).toBe(true);
    expect(errors.some((e) => e.includes("no conceptIds"))).toBe(true);
  });
});
