import type { ReactNode } from "react";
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

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

/**
 * Accessible playback toolbar shared by 2D/3D scenes and TraceReplay (§6, R9).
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
  const controls = useStepPlayer({
    totalSteps,
    initialStep,
    stepIndex,
    onStepChange,
    baseIntervalMs,
    enableKeyboard,
  });

  return (
    <div className="step-player" role="region" aria-label={label}>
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
            ⏮ Prev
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
            ⏭ Next
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={controls.reset}
            aria-label="Reset to first step"
          >
            🔁 Reset
          </button>
          <button
            type="button"
            className={`btn btn-ghost${controls.slowMo ? " active-toggle" : ""}`}
            aria-pressed={controls.slowMo}
            onClick={controls.toggleSlowMo}
            title="Slow-mo step-by-step playback"
          >
            Slow-mo
          </button>
        </div>

        <div className="player-meta">
          <label className="player-speed">
            <span>Speed</span>
            <select
              aria-label="Playback speed"
              value={controls.speed}
              disabled={controls.slowMo}
              onChange={(e) => controls.setSpeed(Number(e.target.value))}
            >
              {SPEED_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}x
                </option>
              ))}
            </select>
          </label>
          <span className="player-counter" aria-live="polite">
            Step {totalSteps === 0 ? 0 : controls.currentStep + 1} / {totalSteps}
          </span>
        </div>
      </div>

      {controls.prefersReducedMotion ? (
        <div className="player-reduced-note">
          Reduced motion enabled — transitions simplified (use Prev/Next or ←/→).
        </div>
      ) : null}
    </div>
  );
}
