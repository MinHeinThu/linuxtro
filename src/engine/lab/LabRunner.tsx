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

type LabMode = "guided" | "exam";

function LabStepCard({
  lab,
  step,
  trace,
  mode,
  locked,
  lockedByTitle,
  renderScene,
}: {
  lab: Lab;
  step: LabStep;
  trace?: CommandTrace;
  mode: LabMode;
  locked: boolean;
  lockedByTitle?: string;
  renderScene?: LabRunnerProps["renderScene"];
}) {
  const recordLabStep = useProgressStore((s) => s.recordLabStep);
  const saved = useProgressStore((s) => s.labSteps[step.id]);

  const [prediction, setPrediction] = useState("");
  const [unlocked, setUnlocked] = useState(Boolean(saved));
  const [predictedFlag, setPredictedFlag] = useState(saved?.predicted ?? false);
  const [pastedOutput, setPastedOutput] = useState(saved?.lastOutput ?? "");
  const [diagHintRevealed, setDiagHintRevealed] = useState(false);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [validation, setValidation] = useState<{
    passed: boolean;
    hints: string[];
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [setupCopied, setSetupCopied] = useState(false);
  const [verifyCopied, setVerifyCopied] = useState(false);
  const [cleanCopied, setCleanCopied] = useState(false);

  const effectiveTier = step.tier ?? lab.tier;
  const promptChar = step.runAs === "root" ? "#" : "$";
  const isExam = mode === "exam";
  const isProblemSolving = lab.kind === "problem-solving";
  const canSubmitOutput = !locked && (isExam || unlocked);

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

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(step.command);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const handleCopySetup = () => {
    if (!step.setup) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(step.setup);
    }
    setSetupCopied(true);
    window.setTimeout(() => setSetupCopied(false), 1200);
  };

  const handleCopyVerify = () => {
    if (!step.verifyCommand) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(step.verifyCommand);
    }
    setVerifyCopied(true);
    window.setTimeout(() => setVerifyCopied(false), 1200);
  };

  const cleanupCmds = Array.isArray(step.cleanup) ? step.cleanup : [];

  const handleCopyClean = () => {
    if (cleanupCmds.length === 0) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(cleanupCmds.join(" && "));
    }
    setCleanCopied(true);
    window.setTimeout(() => setCleanCopied(false), 1200);
  };

  const handleValidate = () => {
    const res = validateLabOutput(pastedOutput, step.expect);
    setValidation(res);
    if (res.passed) {
      recordLabStep(step.id, {
        predicted: isExam ? true : predictedFlag,
        completed: true,
        simulated: lab.simulatedFallback,
        lastOutput: pastedOutput,
      });
    }
  };

  // Sequential checkpoint gate: no step may run before the previous step's gate passes.
  if (locked) {
    return (
      <article
        className="card lab-step-card"
        data-testid="lab-step-locked"
        style={{ opacity: 0.55 }}
      >
        <div className="pill-row">
          <span className="pill">STEP · {step.id}</span>
          <span className="pill warn">🔒 locked</span>
        </div>
        <h3>{step.titleMy}</h3>
        <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--fg-2)" }}>
          {lockedByTitle
            ? `"${lockedByTitle}" ၏ gate ကို အောင်မြင်ပြီးမှသာ ဤ step ကို ဖွင့်မည်။`
            : "ယခင် step ၏ gate ကို အောင်မြင်ပြီးမှသာ ဤ step ကို ဖွင့်မည်။"}{" "}
          Skip ခွင့် မရှိပါ — gate validator ကို အတည်ပြုပြီးမှ ဆက်လုပ်နိုင်မည်။
        </p>
      </article>
    );
  }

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
        <span className="pill">runAs: {step.runAs}</span>
        <span className="pill">capturedOn: {step.capturedOn}</span>
        {step.beyondBook ? <BeyondBookBadge /> : null}
        {lab.simulatedFallback ? (
          <span className="pill warn">simulated-only</span>
        ) : null}
        {isExam ? (
          <span className="pill danger">
            {isProblemSolving ? "PROBLEM SOLVING · No Spoiler" : "EXAM MODE · No Command"}
          </span>
        ) : null}
      </div>

      <h3>{step.titleMy}</h3>

      <div
        className="callout"
        data-testid="lab-gate-contract"
        style={{ marginTop: 8, marginBottom: 12 }}
      >
        <div className="callout-title">Sequential Gate · {step.id}</div>
        <p style={{ margin: 0, fontFamily: "var(--mono)", fontSize: "0.8rem" }}>
          validator: {step.gate.validator}
        </p>
        <p style={{ margin: "4px 0 0", fontSize: "0.82rem", color: "var(--fg-2)" }}>
          Gate ဤနေရာတွင် အောင်မြင်ပြီးမှသာ နောက် step ကို ဖွင့်မည်။ Skip လုပ်ခွင့် မရှိပါ။
        </p>
      </div>

      {/* Phase 1: Setup (Red Hat 3-phase lab — always visible even in Exam Mode) */}
      {step.setup ? (
        <div style={{ marginBottom: 12 }} data-testid="lab-setup-phase">
          <div style={{ fontFamily: "var(--mono)", fontSize: "0.76rem", color: "var(--accent)", marginBottom: 4 }}>
            PHASE 1 · SETUP (VM တွင် အရင် run ၍ lab အခြေအနေ ပြင်ဆင်/ဖျက်ပါ)
          </div>
          <div className="code-line">
            <code>
              {promptChar} {step.setup}
            </code>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleCopySetup}
            >
              {setupCopied ? "Copied" : "Copy Setup"}
            </button>
          </div>
        </div>
      ) : null}

      {/* Phase 2: Solve — Guided Mode (Predict -> Unlock) or Exam Mode (No Spoilers) */}
      {!isExam ? (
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
          {!unlocked ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
              <button
                type="button"
                className="btn"
                disabled={!prediction.trim()}
                onClick={handleConfirmPredict}
              >
                ✓ Confirm Prediction &amp; Unlock
              </button>
            </div>
          ) : (
            <div
              className="callout good-to-know"
              style={{ marginTop: 10, marginBottom: 0, padding: "12px 14px", display: "grid", gap: 6 }}
              data-testid="lab-unlocked-banner"
            >
              <div>
                <strong>✓ Unlocked (Prediction မှတ်တမ်းတင်ပြီး)</strong>
              </div>
              {predictedFlag && prediction.trim() ? (
                <div style={{ fontSize: "0.9rem" }}>
                  <strong>သင့်ခန့်မှန်းချက်:</strong> {prediction.trim()}
                </div>
              ) : null}
              <div style={{ fontSize: "0.9rem" }} data-testid="lab-prediction-reveal">
                <strong>တကယ်ဖြစ်မည့်အရာ (Expected Outcome):</strong>{" "}
                {step.expect.map((e) => e.hintMy).filter(Boolean).join(" · ")}
              </div>
              {trace?.steps?.[0] ? (
                <div style={{ fontSize: "0.88rem", color: "var(--fg-2)" }}>
                  <strong>Under the hood:</strong> {trace.steps[0].whatMy}{" "}
                  {trace.steps[0].whyMy ? `(${trace.steps[0].whyMy})` : ""}
                </div>
              ) : null}
              <div style={{ fontSize: "0.84rem", color: "var(--fg-2)" }}>
                သင့်ခန့်မှန်းချက်နှင့် အထက်ပါ expected behavior ကို နှိုင်းယှဉ်ပြီး အောက်ပါ command ကို Rocky Linux VM တွင် လက်တွေ့ run ၍ terminal output ကို Validate Output ဖြင့် အတည်ပြုပါ။
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="callout" style={{ marginTop: 8, marginBottom: 12 }}>
          <div className="callout-title">
            {isProblemSolving
              ? "Phase 2 · Diagnose & Fix Yourself (Solution Hidden)"
              : "Hands-On Exam Objective (Command Hidden)"}
          </div>
          <p style={{ margin: "4px 0 0" }}>
            {step.predictPromptMy}
          </p>
          <p style={{ margin: "6px 0 0", fontSize: "0.84rem", color: "var(--fg-2)" }}>
            {step.verifyCommand
              ? "အဖြေ command ကို မကြည့်ဘဲ သင့် Rocky Linux VM တွင် ကိုယ်တိုင် diagnose နှင့် fix လုပ်ပြီးနောက် အောက်ပါ Verify Command ကို run ၍ output ကို paste လုပ်ပါ။"
              : "Command အပြည့်အစုံ မကြည့်ဘဲ သင့် Rocky Linux VM ပေါ်တွင် ကိုယ်တိုင်စဉ်းစား run ပြီး ရလာသော terminal output ကို အောက်တွင် paste လုပ်ကာ Validate Output နှိပ်၍ စစ်ဆေးပါ။"}
          </p>
        </div>
      )}

      {/* Run, Paste, Validate */}
      <div style={{ marginTop: 14 }}>
        {!isExam || hintRevealed ? (
          <div className="code-line">
            <code>
              {promptChar} {step.command}
            </code>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={!canSubmitOutput}
              onClick={handleCopy}
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            <div className="code-line" data-testid="exam-hidden-cmd">
              <code style={{ color: "var(--fg-2)" }}>
                {promptChar}{" "}
                {isProblemSolving
                  ? "[Reference solution hidden — diagnose & fix in your VM first]"
                  : "[Command hidden in Exam Mode — solve on your Rocky Linux VM]"}
              </code>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setDiagHintRevealed((v) => !v)}
                >
                  {diagHintRevealed ? "Hide Hint" : "Show Hint"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setHintRevealed(true)}
                >
                  {isProblemSolving ? "Reveal Reference Solution" : "Reveal Command Hint"}
                </button>
              </div>
            </div>
            {diagHintRevealed ? (
              <div
                className="callout good-to-know"
                data-testid="lab-diagnostic-hint"
                style={{ margin: 0, padding: "10px 12px", fontSize: "0.86rem" }}
              >
                <strong>Diagnostic Hint:</strong> {step.gate.failHintMy}
              </div>
            ) : null}
          </div>
        )}

        {step.verifyCommand ? (
          <div style={{ marginTop: 10 }} data-testid="lab-verify-cmd">
            <div
              style={{
                fontFamily: "var(--mono)",
                fontSize: "0.76rem",
                color: "var(--ok)",
                marginBottom: 4,
              }}
            >
              VERIFY END-STATE (ပြင်ပြီးနောက် ဤ command ကို run ၍ output ကို အောက်တွင် paste လုပ်ပါ)
            </div>
            <div className="code-line">
              <code>
                {promptChar} {step.verifyCommand}
              </code>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCopyVerify}
              >
                {verifyCopied ? "Copied" : "Copy Verify"}
              </button>
            </div>
          </div>
        ) : null}

        {step.installHintMy ? (
          <p style={{ fontSize: "0.84rem", color: "var(--fg-2)", margin: "6px 0 0" }}>
            Install hint: <code>{step.installHintMy}</code>
          </p>
        ) : null}

        <textarea
          className="terminal-input"
          disabled={!canSubmitOutput}
          value={pastedOutput}
          onChange={(e) => setPastedOutput(e.target.value)}
          placeholder={
            canSubmitOutput
              ? "Rocky Linux VM မှ output ကို ဤနေရာတွင် paste လုပ်ပါ..."
              : "အပေါ်မှ Predict ဖြေပြီးမှ Output ထည့်နိုင်ပါမည် (Skip မရပါ)..."
          }
        />

        <div className="card-footer">
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontFamily: "var(--mono)", fontSize: "0.78rem", color: "var(--fg-2)" }}>
            <span>
              {cleanupCmds.length > 0
                ? `PHASE 3 · CLEAN: ${cleanupCmds.join(" && ")}`
                : "PHASE 3 · CLEAN: none (read-only)"}
            </span>
            {cleanupCmds.length > 0 ? (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: "2px 8px", fontSize: "0.74rem" }}
                onClick={handleCopyClean}
              >
                {cleanCopied ? "Copied" : "Copy Clean"}
              </button>
            ) : null}
          </div>
          <button
            type="button"
            className="btn"
            disabled={!canSubmitOutput}
            onClick={handleValidate}
          >
            Validate Output
          </button>
        </div>

        {validation ? (
          <div
            role="status"
            data-testid="lab-gate-status"
            style={{
              marginTop: 10,
              color: validation.passed ? "var(--ok)" : "var(--warn)",
              display: "grid",
              gap: 4,
            }}
          >
            {validation.passed ? (
              <>
                <strong>
                  {isExam
                    ? hintRevealed
                      ? "✓ Output မှန်ကန်ပါသည်။ Gate passed — (Exam Pass with command hint)"
                      : "✓ Output မှန်ကန်ပါသည်။ Gate passed — (Exam Pass: solved independently!)"
                    : "✓ Output မှန်ကန်ပါသည်။ Gate passed — နောက် step ကို ဖွင့်ပြီးပါပြီ။"}
                </strong>
                <span style={{ fontSize: "0.86rem" }}>{step.gate.passTraceMy}</span>
              </>
            ) : (
              <>
                <strong>✗ Gate မအောင်မြင်ပါ — နောက် step ကို မဖွင့်ရသေးပါ။</strong>
                <span style={{ fontSize: "0.86rem" }}>
                  {step.gate.failHintMy}
                </span>
                {validation.hints.length > 0 ? (
                  <span style={{ fontSize: "0.86rem" }}>
                    {validation.hints.join(" | ")}
                  </span>
                ) : null}
              </>
            )}
          </div>
        ) : null}
      </div>

      {/* Animate (TraceReplay) — shown after unlock in Guided Mode, or after passing in Exam Mode */}
      {((!isExam && unlocked) || (isExam && validation?.passed)) && trace ? (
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

      {/* Break it */}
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
 * Interactive Rocky Linux Lab Runner with Guided Mode (Predict -> Run -> Validate -> TraceReplay)
 * and Certification-Style Exam Mode (hides commands so learners solve independently).
 */
export function LabRunner({ lab, tracesById, renderScene }: LabRunnerProps) {
  const [mode, setMode] = useState<LabMode>(
    lab.kind === "problem-solving" ? "exam" : "guided"
  );
  const labSteps = useProgressStore((s) => s.labSteps);

  // Sequential checkpoints: the first step without a passed gate is the active one.
  const firstIncompleteIndex = lab.steps.findIndex(
    (step) => !labSteps[step.id]?.completed
  );
  const passedGateCount = lab.steps.filter(
    (step) => labSteps[step.id]?.completed
  ).length;

  return (
    <section className="lab-runner" aria-label={lab.titleMy}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 8,
        }}
      >
        <div className="pill-row" style={{ marginBottom: 0 }}>
          <span className="pill accent">Lab {lab.id}</span>
          {lab.kind === "guided-build" ? (
            <span className="pill ok" data-testid="lab-part-badge">
              PART 1 · HANDS-ON BUILD
            </span>
          ) : lab.kind === "problem-solving" ? (
            <span className="pill warn" data-testid="lab-part-badge">
              PART 2 · PROBLEM SOLVING
            </span>
          ) : null}
          {lab.sectionRefs.map((ref) => (
            <SectionRef key={ref} section={ref} />
          ))}
          <span className="pill">requires: {lab.requires.join(", ") || "none"}</span>
          <span className="pill" data-testid="lab-gate-progress">
            gates: {passedGateCount}/{lab.steps.length}
          </span>
        </div>

        <div className="player-controls" role="group" aria-label="Lab mode">
          <button
            type="button"
            className={`btn btn-ghost${mode === "guided" ? " active-toggle" : ""}`}
            onClick={() => setMode("guided")}
          >
            Guided Lab
          </button>
          <button
            type="button"
            className={`btn btn-ghost${mode === "exam" ? " active-toggle" : ""}`}
            onClick={() => setMode("exam")}
          >
            {lab.kind === "problem-solving"
              ? "Challenge Mode (No Solution)"
              : "Exam Mode (No Command)"}
          </button>
        </div>
      </div>

      <h3>{lab.titleMy}</h3>
      {lab.scenarioMy ? (
        <div
          className={`callout ${lab.kind === "problem-solving" ? "warning" : "good-to-know"}`}
          data-testid="lab-scenario"
          style={{ marginTop: 6, marginBottom: 14 }}
        >
          <div className="callout-title">
            {lab.kind === "problem-solving"
              ? "Incident Ticket & Objective"
              : "Hands-On Build Goal"}
          </div>
          <p style={{ margin: "4px 0 0" }}>{lab.scenarioMy}</p>
        </div>
      ) : null}
      <div style={{ display: "grid", gap: 16 }}>
        {lab.steps.map((step, index) => (
          <LabStepCard
            key={step.id}
            lab={lab}
            step={step}
            trace={tracesById.get(step.traceId)}
            mode={mode}
            locked={firstIncompleteIndex !== -1 && index > firstIncompleteIndex}
            lockedByTitle={
              firstIncompleteIndex === -1
                ? undefined
                : lab.steps[firstIncompleteIndex]?.titleMy
            }
            renderScene={renderScene}
          />
        ))}
      </div>
    </section>
  );
}
