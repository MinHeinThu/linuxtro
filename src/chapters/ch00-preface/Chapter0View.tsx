import { useMemo, useState } from "react";
import { LabRunner, StraceImporterView } from "../../engine/lab";
import { QuizEngine } from "../../engine/quiz";
import type { CommandTrace, Lab, Question } from "../../schema";
import Ch00Content from "./content.mdx";
import labsRaw from "./labs.json";
import quizRaw from "./quiz.json";
import tracesRaw from "./traces.json";

export function Chapter0View() {
  const [tab, setTab] = useState<"explain" | "lab" | "quiz">("explain");

  const tracesById = useMemo(() => {
    const map = new Map<string, CommandTrace>();
    for (const t of tracesRaw as CommandTrace[]) {
      map.set(t.id, t);
    }
    return map;
  }, []);

  const labs = labsRaw as Lab[];
  const questions = quizRaw as unknown as Question[];

  return (
    <div>
      <div className="pill-row" style={{ marginBottom: 18 }}>
        {(
          [
            ["explain", "1. Preface Guide"],
            ["lab", "2. Rocky Preflight & Strace"],
            ["quiz", `3. Safety Quiz (${questions.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`btn btn-ghost${tab === id ? " active-toggle" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "explain" ? (
        <article className="card">
          <Ch00Content />
        </article>
      ) : null}

      {tab === "lab" ? (
        <div style={{ display: "grid", gap: 20 }}>
          {labs.map((lab) => (
            <LabRunner key={lab.id} lab={lab} tracesById={tracesById} />
          ))}
          <StraceImporterView />
        </div>
      ) : null}

      {tab === "quiz" ? (
        <QuizEngine
          questions={questions}
          title="Chapter 0 Safety & Convention Quiz"
        />
      ) : null}
    </div>
  );
}
