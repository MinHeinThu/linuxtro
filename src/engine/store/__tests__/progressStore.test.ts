import { beforeEach, describe, expect, it } from "vitest";
import { useProgressStore } from "../progressStore";

describe("useProgressStore", () => {
  beforeEach(() => {
    localStorage.clear();
    useProgressStore.getState().resetProgress();
  });

  it("tracks lab steps including skipped predictions (predicted: false)", () => {
    useProgressStore.getState().recordLabStep("L4.4.1", {
      predicted: false,
      completed: true,
      simulated: false,
      lastOutput: "/mnt /dev/loop0p1 ext4",
    });

    const step = useProgressStore.getState().labSteps["L4.4.1"];
    expect(step.predicted).toBe(false);
    expect(step.completed).toBe(true);
    expect(step.lastOutput).toContain("/dev/loop0p1");
  });

  it("schedules spaced repetition 1 -> 3 -> 7 days and tracks weak concepts", () => {
    const day0 = new Date("2026-12-01T00:00:00.000Z");

    useProgressStore
      .getState()
      .recordQuizResult("q4.1", false, ["ch04.mount.mountpoint"], day0);

    let q = useProgressStore.getState().quizHistory["q4.1"];
    expect(q.intervalDays).toBe(1);
    expect(q.nextReviewAt).toBe("2026-12-02T00:00:00.000Z");
    expect(useProgressStore.getState().getWeakConceptIds()).toEqual([
      "ch04.mount.mountpoint",
    ]);

    const day1 = new Date("2026-12-02T00:00:00.000Z");
    expect(useProgressStore.getState().getDueReviewQuestionIds(day1)).toEqual([
      "q4.1",
    ]);

    useProgressStore
      .getState()
      .recordQuizResult("q4.1", true, ["ch04.mount.mountpoint"], day1);
    q = useProgressStore.getState().quizHistory["q4.1"];
    expect(q.intervalDays).toBe(3);
    expect(useProgressStore.getState().getWeakConceptIds()).toEqual([]);

    const day4 = new Date("2026-12-05T00:00:00.000Z");
    useProgressStore
      .getState()
      .recordQuizResult("q4.1", true, ["ch04.mount.mountpoint"], day4);
    expect(useProgressStore.getState().quizHistory["q4.1"].intervalDays).toBe(7);
  });

  it("exports and imports progress JSON safely", () => {
    useProgressStore.getState().markConceptCompleted("ch04.mount.mountpoint", true);
    const exported = useProgressStore.getState().exportProgressJson();

    useProgressStore.getState().resetProgress();
    expect(useProgressStore.getState().completedConcepts).toEqual({});

    const ok = useProgressStore.getState().importProgressJson(exported);
    expect(ok).toEqual({ ok: true });
    expect(
      useProgressStore.getState().completedConcepts["ch04.mount.mountpoint"]
    ).toBe(true);

    const bad = useProgressStore.getState().importProgressJson('{"version": 99}');
    expect(bad.ok).toBe(false);
  });

  it("isolates non-Linux course quiz weak concepts from Linux weak concepts", () => {
    const day0 = new Date("2026-12-01T00:00:00.000Z");

    useProgressStore
      .getState()
      .recordQuizResult("QG.1", false, ["git.objects"], day0, "git");
    useProgressStore
      .getState()
      .recordQuizResult("QGO.1", false, ["go.types.strings-runes"], day0, "go");

    // Failing Git and Go quizzes MUST NOT pollute Linux weak concepts
    expect(useProgressStore.getState().getWeakConceptIds("linux")).toEqual([]);
    expect(useProgressStore.getState().getWeakConceptIds("git")).toEqual([
      "git.objects",
    ]);
    expect(useProgressStore.getState().getWeakConceptIds("go")).toEqual([
      "go.types.strings-runes",
    ]);

    const grouped = useProgressStore.getState().getWeakConceptsByCourse();
    expect(grouped.linux).toEqual([]);
    expect(grouped.git).toEqual(["git.objects"]);
    expect(grouped.go).toEqual(["go.types.strings-runes"]);
  });
});
