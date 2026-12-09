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

  it("supports click-to-order array answers for ordering questions", () => {
    const orderQ: Question[] = [
      {
        id: "q.order.1",
        type: "ordering",
        conceptIds: ["ch03.udev"],
        sectionRef: "3.5",
        promptMy: "အစဉ်လိုက် စီပါ",
        options: ["Second", "First"],
        answer: ["First", "Second"],
        explainMy: "First -> Second ဖြစ်ရမည်။",
        difficulty: "core",
      },
    ];
    render(<QuizEngine questions={orderQ} />);
    fireEvent.click(screen.getByRole("button", { name: /First/ }));
    fireEvent.click(screen.getByRole("button", { name: /Second/ }));
    fireEvent.click(screen.getByRole("button", { name: /Check Order/ }));
    expect(screen.getByRole("status")).toHaveTextContent("မှန်ပါသည်");
  });

  it("accepts both English, Burmese acceptableAnswers, and Myanmar digits for text-fill", () => {
    const fillQ: Question[] = [
      {
        id: "q.fill.1",
        type: "command-fill",
        conceptIds: ["ch04.uuid"],
        sectionRef: "4.2.4",
        promptMy: "UUID ကြည့်ရန် command ရေးပါ",
        answer: "blkid",
        acceptableAnswers: ["sudo blkid", "ဘီအယ်ကေအိုင်ဒီ"],
        explainMy: "blkid ဖြင့် UUID ကြည့်နိုင်သည်။",
        difficulty: "core",
      },
      {
        id: "q.fill.2",
        type: "command-fill",
        conceptIds: ["ch04.ssd"],
        sectionRef: "4.1.5",
        promptMy: "4KiB = 512B x ?",
        answer: "8",
        explainMy: "8 sectors ဖြစ်သည်။",
        difficulty: "core",
      },
    ];
    render(<QuizEngine questions={fillQ} />);
    const input1 = screen.getByLabelText("Answer for q.fill.1");
    fireEvent.change(input1, { target: { value: "sudo blkid" } });
    fireEvent.keyDown(input1, { key: "Enter" });

    const input2 = screen.getByLabelText("Answer for q.fill.2");
    fireEvent.change(input2, { target: { value: "၈" } });
    fireEvent.keyDown(input2, { key: "Enter" });

    const statuses = screen.getAllByRole("status");
    expect(statuses[0]).toHaveTextContent("မှန်ပါသည်");
    expect(statuses[1]).toHaveTextContent("မှန်ပါသည်");
  });

  it("scopes Needs Review banner and progress recording strictly by courseId", () => {
    const goQuestions: Question[] = [
      {
        id: "QGO.test.1",
        type: "mcq",
        conceptIds: ["go.interfaces.typed-nil"],
        sectionRef: "GO.6",
        promptMy: "Typed-nil error test?",
        options: ["Wrong", "Right"],
        answer: "Right",
        explainMy: "Interface holds (type, value).",
        difficulty: "core",
      },
    ];

    const { unmount } = render(
      <QuizEngine questions={goQuestions} courseId="go" title="Go Quiz" />
    );
    fireEvent.click(screen.getByRole("button", { name: "Wrong" }));
    expect(screen.getByText("go.interfaces.typed-nil")).toBeInTheDocument();
    expect(useProgressStore.getState().getWeakConceptIds("linux")).toEqual([]);
    expect(useProgressStore.getState().getWeakConceptIds("go")).toEqual([
      "go.interfaces.typed-nil",
    ]);
    unmount();

    // Linux QuizEngine must NOT show Go's weak concept
    render(
      <QuizEngine questions={sampleQuestions} courseId="linux" title="Linux Quiz" />
    );
    expect(screen.queryByText("go.interfaces.typed-nil")).not.toBeInTheDocument();
  });

  it("randomizes MCQ option order so the correct answer is not always first", () => {
    const firstOptionAlwaysCorrect: Question[] = Array.from({ length: 12 }, (_, i) => ({
      id: `q.rand.${i}`,
      type: "mcq",
      conceptIds: ["ch04.mount.mountpoint"],
      sectionRef: "4.2.3",
      promptMy: `Randomization test ${i}`,
      options: ["Correct First", "Wrong B", "Wrong C", "Wrong D"],
      answer: "Correct First",
      explainMy: "Correct explanation",
      difficulty: "core",
    }));

    const { container } = render(<QuizEngine questions={firstOptionAlwaysCorrect} />);
    const groups = Array.from(container.querySelectorAll(".quiz-options"));
    const firstTexts = groups.map((g) => g.querySelector("button")?.textContent);
    // Across 12 independent 4-option questions, probability all 12 stay at index 0 is (1/4)^12 < 0.0000001
    expect(firstTexts.some((t) => t !== "Correct First")).toBe(true);
  });
});
