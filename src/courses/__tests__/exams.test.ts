import { describe, expect, it } from "vitest";
import { COURSE_MANIFESTS } from "../../curriculum";
import {
  getPracticalExam,
  getPracticalExams,
  PRACTICAL_EXAMS,
  PRACTICAL_EXAMS_BY_COURSE,
} from "../exams";

describe("practical exam registry", () => {
  it("loads all 30 standalone exams", () => {
    expect(PRACTICAL_EXAMS).toHaveLength(30);
    expect(new Set(PRACTICAL_EXAMS.map((exam) => exam.id)).size).toBe(30);
  });

  it("groups exams by every non-Linux course", () => {
    const courseIds = COURSE_MANIFESTS.map((manifest) => manifest.id);
    for (const exam of PRACTICAL_EXAMS) {
      expect(courseIds).toContain(exam.courseId);
    }
    expect(PRACTICAL_EXAMS_BY_COURSE.size).toBe(10);
    expect(getPracticalExams("git")).toHaveLength(3);
    expect(getPracticalExams("linux")).toHaveLength(3);
  });

  it("keeps every existing exam end-state graded (no MCQ/solution fields)", () => {
    for (const exam of PRACTICAL_EXAMS) {
      expect("options" in exam).toBe(false);
      expect("answer" in exam).toBe(false);
      expect("solutionCmd" in exam).toBe(false);
      expect(exam.milestones.length).toBeGreaterThanOrEqual(2);
      for (const milestone of exam.milestones) {
        expect(milestone.gates.length).toBeGreaterThanOrEqual(1);
        expect(milestone.verifyCmd.length).toBeGreaterThan(0);
      }
    }
  });

  it("looks up an exam by id", () => {
    expect(getPracticalExam("git-pex-01")?.courseId).toBe("git");
    expect(getPracticalExam("GIT-PEX-01")?.courseId).toBe("git");
    expect(getPracticalExam("does-not-exist")).toBeUndefined();
  });
});
