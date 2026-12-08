import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { COURSE_MOCK_EXAMS } from "../../courses";
import { MOCK_EXAMS } from "../mockExams";

const ALL_EXAMS = [...MOCK_EXAMS, ...COURSE_MOCK_EXAMS];
const MYANMAR_UNICODE_RE = /[\u1000-\u109F]/;

describe("Mock Exams — Correctness, Safety & English-Only Policy", () => {
  it("preserves all 12 mock exams and 49 tasks with unique IDs", () => {
    expect(ALL_EXAMS.length).toBe(12);
    const allTasks = ALL_EXAMS.flatMap((e) => e.tasks);
    expect(allTasks.length).toBe(49);
    const ids = new Set(allTasks.map((t) => t.id));
    expect(ids.size).toBe(allTasks.length);
  });

  it("keeps every mock exam prompt, requirement, and grader strictly in English", () => {
    for (const exam of ALL_EXAMS) {
      expect(MYANMAR_UNICODE_RE.test(exam.title)).toBe(false);
      expect(MYANMAR_UNICODE_RE.test(exam.overviewEn)).toBe(false);
      for (const task of exam.tasks) {
        expect(MYANMAR_UNICODE_RE.test(task.title)).toBe(false);
        expect(MYANMAR_UNICODE_RE.test(task.ticketPromptEn)).toBe(false);
        for (const req of task.requirementsEn) {
          expect(MYANMAR_UNICODE_RE.test(req)).toBe(false);
        }
        expect(task.gradeCmd).toContain(`PASS: ${task.id}`);
        expect(task.gradeCmd).toContain(`FAIL: ${task.id}`);
      }
    }
  });

  it("enforces complete requirement verification in E1-T1 grader (VG PE, LV name/size, XFS, mounted source, rw, ready.txt)", () => {
    const e1t1 = MOCK_EXAMS[0].tasks.find((t) => t.id === "E1-T1")!;
    expect(e1t1.gradeCmd).toContain("vg_extent_size");
    expect(e1t1.gradeCmd).toContain("16.00m");
    expect(e1t1.gradeCmd).toContain("vg_exam1/lv_data");
    expect(e1t1.gradeCmd).toContain(">= 160");
    expect(e1t1.gradeCmd).toContain("FSTYPE");
    expect(e1t1.gradeCmd).toContain("readlink -f");
    expect(e1t1.gradeCmd).toContain("grep -qw rw");
    expect(e1t1.gradeCmd).toContain("/mnt/exam1_data/ready.txt");
  });

  it("uses safe non-destructive setup and backup-restoring cleanup across all Linux exams", () => {
    const linuxTasks = MOCK_EXAMS.flatMap((e) => e.tasks);
    for (const task of linuxTasks) {
      expect(task.setupCmd).not.toMatch(/losetup\s+-D/);
      expect(task.cleanCmd).not.toMatch(/losetup\s+-D/);
    }

    const e1t2 = MOCK_EXAMS[0].tasks.find((t) => t.id === "E1-T2")!;
    expect(e1t2.setupCmd).toContain("created_group");
    expect(e1t2.setupCmd).toContain("created_dir");
    expect(e1t2.cleanCmd).toContain("orig_meta");

    const e1t3 = MOCK_EXAMS[0].tasks.find((t) => t.id === "E1-T3")!;
    expect(e1t3.setupCmd).toContain("orig.service");
    expect(e1t3.cleanCmd).toContain("orig.service");

    const e1t5 = MOCK_EXAMS[0].tasks.find((t) => t.id === "E1-T5")!;
    expect(e1t5.setupCmd).toContain("orig.$ext");
    expect(e1t5.cleanCmd).toContain("orig.$ext");

    const e2t4 = MOCK_EXAMS[1].tasks.find((t) => t.id === "E2-T4")!;
    expect(e2t4.setupCmd).toContain("had_runtime");
    expect(e2t4.setupCmd).toContain("had_perm");
    expect(e2t4.cleanCmd).toContain("had_perm");

    const e2t6 = MOCK_EXAMS[1].tasks.find((t) => t.id === "E2-T6")!;
    expect(e2t6.setupCmd).toContain("hosts.orig");
    expect(e2t6.cleanCmd).toContain("cp -p /var/tmp/lt_exam2_t6/hosts.orig /etc/hosts");
    expect(e2t6.cleanCmd).not.toContain("sed -i");
  });

  it("executes real non-root grader lifecycle (setup -> FAIL with diagnostic -> solve -> PASS -> clean) for E3-T4", () => {
    const e3t4 = MOCK_EXAMS[2].tasks.find((t) => t.id === "E3-T4")!;
    try {
      execFileSync("bash", ["-c", e3t4.setupCmd], { encoding: "utf8" });

      const failOut = execFileSync("bash", ["-c", e3t4.gradeCmd], {
        encoding: "utf8",
      });
      expect(failOut).toContain("FAIL: E3-T4");
      expect(failOut).toContain("forbidden dotfile pitfall");

      execFileSync("bash", ["-c", e3t4.solutionCmd], { encoding: "utf8" });

      const passOut = execFileSync("bash", ["-c", e3t4.gradeCmd], {
        encoding: "utf8",
      });
      expect(passOut).toContain("PASS: E3-T4");
    } finally {
      execFileSync("bash", ["-c", e3t4.cleanCmd], { encoding: "utf8" });
    }
  });
});
