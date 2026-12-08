import { useRef, type ReactNode } from "react";
import { useStepPlayer, type StepPlayerControls } from "./useStepPlayer";

export interface StepPlayerProps {
  totalSteps: number;
  initialStep?: number;
  stepIndex?: number;
  onStepChange?: (nextIndex: number) => void;
  baseIntervalMs?: number;
  enableKeyboard?: boolean;
  label?: string;
  children?: (controls: StepPlayerControls) => ReactNode;
}

/**
 * Minimal playback toolbar aligned with AGENTS.md §3 & preview.html.
 * Controls: Back, Play/Pause, Next, Replay + quiet step counter & keyboard hint.
 */
export function StepPlayer({
  totalSteps,
  initialStep,
  stepIndex,
  onStepChange,
  baseIntervalMs,
  enableKeyboard = true,
  label = "Step player",
  children,
}: StepPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controls = useStepPlayer({
    totalSteps,
    initialStep,
    stepIndex,
    onStepChange,
    baseIntervalMs,
    enableKeyboard,
    containerRef,
  });

  return (
    <div ref={containerRef} className="step-player" role="region" aria-label={label}>
      {children ? <div className="step-player-stage">{children(controls)}</div> : null}

      <div className="player-bar">
        <div className="player-controls">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={controls.prev}
            disabled={!controls.canPrev}
            aria-label="Previous step"
          >
            ← Back
          </button>
          <button
            type="button"
            className="btn"
            onClick={controls.togglePlay}
            disabled={totalSteps <= 1}
            aria-label={controls.isPlaying ? "Pause playback" : "Play steps"}
          >
            {controls.isPlaying ? "⏸ Pause" : "▶ Play"}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={controls.next}
            disabled={!controls.canNext}
            aria-label="Next step"
          >
            Next →
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={controls.reset}
            aria-label="Reset to first step"
          >
            ↺ Replay
          </button>
        </div>

        <div className="player-meta">
          <span className="kbd-hint">← → step · R replay</span>
          <span className="player-counter" aria-live="polite">
            Step {totalSteps === 0 ? 0 : controls.currentStep + 1} / {totalSteps}
          </span>
        </div>
      </div>

      {controls.prefersReducedMotion ? (
        <div className="player-reduced-note">
          Reduced motion enabled — use Back/Next or ←/→.
        </div>
      ) : null}
    </div>
  );
}
