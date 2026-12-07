import { useMemo, useState } from "react";
import { LabRunner } from "../../engine/lab";
import { QuizEngine } from "../../engine/quiz";
import type { CommandTrace, Lab, Question } from "../../schema";
import Ch04Content from "./content.mdx";
import labsRaw from "./labs.json";
import quizRaw from "./quiz.json";
import { Chapter4HeroScenes } from "./scenes";
import {
  FsckPasses,
  FstabAnatomy,
  InodeWalk,
  LinkCount,
  MountTheater,
  PartitionTableEdit,
  WriteBuffer,
} from "./scenes2d";
import tracesRaw from "./traces.json";

type SectionTab = "explain" | "visuals" | "labs" | "quiz";

export function Chapter4View() {
  const [tab, setTab] = useState<SectionTab>("explain");

  const tracesById = useMemo(() => {
    const map = new Map<string, CommandTrace>();
    for (const t of tracesRaw as CommandTrace[]) {
      map.set(t.id, t);
    }
    return map;
  }, []);

  const labs = labsRaw as Lab[];
  const questions = quizRaw as Question[];

  return (
    <div>
      <div className="pill-row" style={{ marginBottom: 18 }}>
        {(
          [
            ["explain", "1. Explanation"],
            ["visuals", "2. 3D & 2D Scenes"],
            ["labs", `3. Rocky Labs (${labs.length})`],
            ["quiz", `4. Quiz (${questions.length})`],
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
          <Ch04Content />
        </article>
      ) : null}

      {tab === "visuals" ? (
        <div style={{ display: "grid", gap: 18 }}>
          <Chapter4HeroScenes />
          <MountTheater />
          <InodeWalk />
          <LinkCount />
          <FsckPasses />
          <FstabAnatomy />
          <WriteBuffer />
          <PartitionTableEdit />
        </div>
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
          title="Chapter 4 Diagnostic Quiz (40 Questions)"
        />
      ) : null}
    </div>
  );
}
