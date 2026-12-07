import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Question } from "../../../schema";
import { useProgressStore } from "../../store/progressStore";
import { QuizEngine } from "../QuizEngine";

beforeEach(() => {
  localStorage.clear();
  useProgressStore.getState().resetProgress();
});

afterEach(() => {
  cleanup();
});

const sampleQuestions: Question[] = [
  {
    id: "q.test.1",
    type: "mcq",
    conceptIds: ["ch04.mount.mountpoint"],
    sectionRef: "4.2.3",
    promptMy: "Mount လုပ်ခြင်းသည် copy ကူးခြင်းလား?",
    options: ["A. ကူးသည်", "B. မကူးပါ"],
    answer: "B. မကူးပါ",
    explainMy: "VFS mapping ဖန်တီးခြင်းသာ ဖြစ်သည်။",
    distractorWhyMy: {
      "A. ကူးသည်": "File များကို memory သို့ copy မကူးပါ။",
    },
    difficulty: "core",
  },
];

describe("QuizEngine", () => {
  it("shows distractorWhyMy when wrong and records weak concept", () => {
    render(<QuizEngine questions={sampleQuestions} />);

    fireEvent.click(screen.getByRole("button", { name: "A. ကူးသည်" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "File များကို memory သို့ copy မကူးပါ။"
    );
    expect(useProgressStore.getState().getWeakConceptIds()).toEqual([
      "ch04.mount.mountpoint",
    ]);

    fireEvent.click(screen.getByRole("button", { name: "B. မကူးပါ" }));
    expect(screen.getByRole("status")).toHaveTextContent("မှန်ပါသည်");
    expect(useProgressStore.getState().getWeakConceptIds()).toEqual([]);
  });
});
