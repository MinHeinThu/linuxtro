import type { ReactNode } from "react";
import type { CommandTrace, Layer, Phase, TraceStep } from "../../schema";
import { BeyondBookBadge } from "../../components/BeyondBook";
import { SectionRef } from "../../components/SectionRef";
import { StepPlayer } from "../StepPlayer";

export interface TraceReplayProps {
  trace: CommandTrace;
  phases?: Phase[];
  renderScene?: (
    activeLayer: Layer,
    step: TraceStep,
    index: number
  ) => ReactNode;
}

/**
 * Plays behind-the-scenes kernel/shell trace steps in sync with StepPlayer (§7.2).
 */
export function TraceReplay({ trace, phases, renderScene }: TraceReplayProps) {
  return (
    <div className="trace-replay" data-testid="trace-replay">
      <div className="pill-row">
        <span className="pill accent">Trace: {trace.command}</span>
        <SectionRef section={trace.sectionRef} />
        {phases?.map((phase) => (
          <span key={phase} className="pill">
            phase: {phase}
          </span>
        ))}
      </div>

      <StepPlayer totalSteps={trace.steps.length} label={`Trace replay for ${trace.command}`}>
        {({ currentStep }) => {
          const step = trace.steps[currentStep];
          if (!step) return null;
          return (
            <div>
              {renderScene ? renderScene(step.layer, step, currentStep) : null}
              <div className="trace-panel">
                <div className="pill-row" style={{ marginBottom: 8 }}>
                  <span className="pill accent">layer: {step.layer}</span>
                  {step.beyondBook ? <BeyondBookBadge /> : null}
                </div>
                <div style={{ fontWeight: 600 }}>{step.whatMy}</div>
                <div style={{ color: "var(--fg-2)", marginTop: 4 }}>
                  {step.whyMy}
                </div>
                {step.evidence ? (
                  <div className="trace-evidence">evidence: {step.evidence}</div>
                ) : null}
                {step.verifyWith ? (
                  <div className="trace-verify">verifyWith: {step.verifyWith}</div>
                ) : null}
              </div>
            </div>
          );
        }}
      </StepPlayer>
    </div>
  );
}
