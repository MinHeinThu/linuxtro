import { useState, type ReactNode } from "react";
import type { CommandTrace, Lab, LabStep, Layer, TraceStep } from "../../schema";
import { BeyondBookBadge } from "../../components/BeyondBook";
import { SectionRef } from "../../components/SectionRef";
import { useProgressStore } from "../store/progressStore";
import { validateLabOutput } from "./OutputValidator";
import { TraceReplay } from "./TraceReplay";

export interface LabRunnerProps {
  lab: Lab;
  tracesById: ReadonlyMap<string, CommandTrace>;
  renderScene?: (
    sceneId: string,
    activeLayer: Layer,
    step: TraceStep,
    index: number
  ) => ReactNode;
}

function LabStepCard({
  lab,
  step,
  trace,
  renderScene,
}: {
  lab: Lab;
  step: LabStep;
  trace?: CommandTrace;
  renderScene?: LabRunnerProps["renderScene"];
}) {
  const recordLabStep = useProgressStore((s) => s.recordLabStep);
  const saved = useProgressStore((s) => s.labSteps[step.id]);

  const [prediction, setPrediction] = useState("");
  const [unlocked, setUnlocked] = useState(Boolean(saved));
  const [predictedFlag, setPredictedFlag] = useState(saved?.predicted ?? false);
  const [pastedOutput, setPastedOutput] = useState(saved?.lastOutput ?? "");
  const [validation, setValidation] = useState<{
    passed: boolean;
    hints: string[];
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const effectiveTier = step.tier ?? lab.tier;
  const promptChar = step.runAs === "root" ? "#" : "$";

  const handleConfirmPredict = () => {
    setPredictedFlag(true);
    setUnlocked(true);
    recordLabStep(step.id, {
      predicted: true,
      completed: saved?.completed ?? false,
      simulated: lab.simulatedFallback,
      lastOutput: pastedOutput || undefined,
    });
  };

  const handleSkipPredict = () => {
    setPredictedFlag(false);
    setUnlocked(true);
    recordLabStep(step.id, {
      predicted: false,
      completed: saved?.completed ?? false,
      simulated: lab.simulatedFallback,
      lastOutput: pastedOutput || undefined,
    });
  };

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(step.command);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const handleValidate = () => {
    const res = validateLabOutput(pastedOutput, step.expect);
    setValidation(res);
    if (res.passed) {
      recordLabStep(step.id, {
        predicted: predictedFlag,
        completed: true,
        simulated: lab.simulatedFallback,
        lastOutput: pastedOutput,
      });
    }
  };

  return (
    <article className="card lab-step-card">
      <div className="pill-row">
        <span className="pill accent">Tier {effectiveTier}</span>
        <span
          className={`pill ${
            step.risk === "loop-device-only" || step.risk === "needs-root"
              ? "danger"
              : step.risk === "modifies-files"
                ? "warn"
                : "ok"
          }`}
        >
          risk: {step.risk}
        </span>
        <span className="pill">capturedOn: {step.capturedOn}</span>
        {step.beyondBook ? <BeyondBookBadge /> : null}
        {lab.simulatedFallback ? (
          <span className="pill warn">simulated-only</span>
        ) : null}
      </div>

      <h3>{step.titleMy}</h3>

      {/* 1-2. Brief & Predict */}
      <div className="lab-predict-box">
        <p style={{ marginTop: 0 }}>
          <strong>Predict:</strong> {step.predictPromptMy}
        </p>
        <input
          type="text"
          className="lab-input"
          placeholder="မြန်မာ သို့မဟုတ် English ဖြင့် သင်ထင်မြင်ချက် ရေးပြီး Enter နှိပ်ပါ..."
          value={prediction}
          onChange={(e) => setPrediction(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && prediction.trim()) {
              handleConfirmPredict();
            }
          }}
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <button
            type="button"
            className="btn"
            disabled={!prediction.trim()}
            onClick={handleConfirmPredict}
          >
            ✓ Confirm Prediction &amp; Unlock
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleSkipPredict}
          >
            Skip Predict (marks predicted: false)
          </button>
        </div>
      </div>

      {/* 3-5. Run, Paste, Validate */}
      <div style={{ marginTop: 14 }}>
        <div className="code-line">
          <code>
            {promptChar} {step.command}
          </code>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={!unlocked}
            onClick={handleCopy}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        {step.installHintMy ? (
          <p style={{ fontSize: "0.84rem", color: "var(--fg-2)", margin: "6px 0 0" }}>
            Install hint: <code>{step.installHintMy}</code>
          </p>
        ) : null}

        <textarea
          className="terminal-input"
          disabled={!unlocked}
          value={pastedOutput}
          onChange={(e) => setPastedOutput(e.target.value)}
          placeholder={
            unlocked
              ? "Rocky Linux VM မှ output ကို ဤနေရာတွင် paste လုပ်ပါ..."
              : "အပေါ်မှ Predict ဖြေ (သို့) Skip Predict နှိပ်ပြီးမှ Output ထည့်နိုင်ပါမည်..."
          }
        />

        <div className="card-footer">
          <div style={{ fontFamily: "var(--mono)", fontSize: "0.78rem", color: "var(--fg-2)" }}>
            {step.cleanup.length > 0
              ? `cleanup: ${step.cleanup.join(" ; ")}`
              : "cleanup: none (read-only)"}
          </div>
          <button
            type="button"
            className="btn"
            disabled={!unlocked}
            onClick={handleValidate}
          >
            Validate Output
          </button>
        </div>

        {validation ? (
          <div
            role="status"
            style={{
              marginTop: 10,
              color: validation.passed ? "var(--ok)" : "var(--warn)",
            }}
          >
            {validation.passed
              ? "✓ Output မှန်ကန်ပါသည်။"
              : `✗ ${validation.hints.join(" | ")}`}
          </div>
        ) : null}
      </div>

      {/* 6. Animate (TraceReplay) */}
      {unlocked && trace ? (
        <div style={{ marginTop: 18 }}>
          <TraceReplay
            trace={trace}
            phases={step.animation.phases}
            renderScene={
              renderScene
                ? (layer, tStep, idx) =>
                    renderScene(step.animation.scene, layer, tStep, idx)
                : undefined
            }
          />
        </div>
      ) : null}

      {/* 7. Break it */}
      {step.breakItMy ? (
        <div className="callout warning" style={{ marginBottom: 0 }}>
          <div className="callout-title">Break It Experiment</div>
          <div>{step.breakItMy}</div>
        </div>
      ) : null}
    </article>
  );
}

/**
 * 8-step interactive VM lab runner (§7.1).
 */
export function LabRunner({ lab, tracesById, renderScene }: LabRunnerProps) {
  return (
    <section className="lab-runner" aria-label={lab.titleMy}>
      <div className="pill-row">
        <span className="pill accent">Lab {lab.id}</span>
        {lab.sectionRefs.map((ref) => (
          <SectionRef key={ref} section={ref} />
        ))}
        <span className="pill">requires: {lab.requires.join(", ") || "none"}</span>
      </div>
      <h3>{lab.titleMy}</h3>
      <div style={{ display: "grid", gap: 16 }}>
        {lab.steps.map((step) => (
          <LabStepCard
            key={step.id}
            lab={lab}
            step={step}
            trace={tracesById.get(step.traceId)}
            renderScene={renderScene}
          />
        ))}
      </div>
    </section>
  );
}
