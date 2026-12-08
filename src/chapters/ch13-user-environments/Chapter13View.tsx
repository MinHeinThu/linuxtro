import { useMemo, useState } from "react";
import { LabRunner } from "../../engine/lab";
import { QuizEngine } from "../../engine/quiz";
import type { CommandTrace, Lab, Question } from "../../schema";
import Ch13Content from "./content.mdx";
import labsRaw from "./labs.json";
import quizRaw from "./quiz.json";
import tracesRaw from "./traces.json";

type SectionTab = "read" | "labs" | "quiz";

export function Chapter13View() {
  const [tab, setTab] = useState<SectionTab>("read");
  const tracesById = useMemo(() => {
    const map = new Map<string, CommandTrace>();
    for (const t of tracesRaw as CommandTrace[]) map.set(t.id, t);
    return map;
  }, []);
  const labs = labsRaw as unknown as Lab[];
  const questions = quizRaw as unknown as Question[];

  return (
    <div>
      <div className="chapter-tabs" role="tablist" aria-label="Chapter 13 sections">
        {(
          [
            ["read", "Read & Visuals"],
            ["labs", `Rocky Labs (${labs.length})`],
            ["quiz", `Quiz (${questions.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`chapter-tab${tab === id ? " active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "read" ? (
        <article className="chapter-prose">
          <Ch13Content />
        </article>
      ) : null}

      {tab === "labs" ? (
        <div style={{ display: "grid", gap: 20 }}>
          {labs.map((lab) => (
            <LabRunner key={lab.id} lab={lab} tracesById={tracesById} />
          ))}
        </div>
      ) : null}

      {tab === "quiz" ? (
        <QuizEngine
          questions={questions}
          title={`Chapter 13 Diagnostic Quiz (${questions.length} Questions)`}
        />
      ) : null}
    </div>
  );
}
