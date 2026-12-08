import { useCallback, useEffect, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "../StepPlayer";

export interface StageKpi {
  label: string;
  value: string;
  tone?: "default" | "accent" | "ok" | "danger";
}

export interface StageDiff {
  kind: "add" | "mod" | "err";
  symbol: "+" | "~" | "-" | "!";
  text: string;
}

export interface DiagramStageStep {
  shortLabel: string;
  tag: string;
  tagTone?: "accent" | "ok" | "danger";
  heading: string;
  bodyMy: string;
  kpis: StageKpi[];
  diffs: StageDiff[];
  callout?: {
    tone: "good-to-know" | "watch-out" | "beyond";
    label: string;
    textMy: string;
  };
}

export interface DiagramStageProps {
  title: string;
  sectionRef?: string;
  steps: readonly DiagramStageStep[];
  legend?: readonly string[];
  renderDiagram: (stepIndex: number, step: DiagramStageStep) => ReactNode;
  intervalMs?: number;
}

/**
 * Designed-to-Scale split visual stage:
 * - Left/center dot-grid architectural SVG canvas + KPI tiles + ONLY 2 buttons (Replay, Play/Pause)
 * - Right synchronized Burmese narrative + WHAT CHANGED diff + Back/Next
 * - Bottom single-row horizontal step rail
 */
export function DiagramStage({
  title,
  sectionRef,
  steps,
  legend,
  renderDiagram,
  intervalMs = 1800,
}: DiagramStageProps) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const stopPlay = useCallback(() => setPlaying(false), []);

  useEffect(() => {
    if (!playing || steps.length <= 1) return;
    if (idx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setInterval(() => {
      setIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, reducedMotion ? intervalMs * 1.4 : intervalMs);
    return () => window.clearInterval(id);
  }, [idx, intervalMs, playing, reducedMotion, steps.length]);

  const step = steps[idx] ?? steps[0];
  if (!step) return null;

  const handleTogglePlay = () => {
    if (playing) {
      stopPlay();
      return;
    }
    if (idx >= steps.length - 1) {
      setIdx(0);
    }
    setPlaying(true);
  };

  const handleReplay = () => {
    stopPlay();
    setIdx(0);
  };

  const nextStep = idx < steps.length - 1 ? steps[idx + 1] : undefined;

  return (
    <section
      className="dts-block"
      aria-label={title}
      tabIndex={0}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement | null;
        const isInteractiveEl =
          target &&
          (target.tagName === "BUTTON" ||
            target.tagName === "A" ||
            target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT");

        if (e.key === "ArrowRight" && idx < steps.length - 1) {
          e.preventDefault();
          e.stopPropagation();
          stopPlay();
          setIdx((p) => Math.min(steps.length - 1, p + 1));
        } else if (e.key === "ArrowLeft" && idx > 0) {
          e.preventDefault();
          e.stopPropagation();
          stopPlay();
          setIdx((p) => Math.max(0, p - 1));
        } else if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          e.stopPropagation();
          handleReplay();
        } else if (e.key === " " && !isInteractiveEl) {
          e.preventDefault();
          e.stopPropagation();
          handleTogglePlay();
        }
      }}
    >
      <div className="dts-header-row">
        <h3 style={{ margin: 0 }}>{title}</h3>
        {sectionRef ? (
          <span className="pill section-ref">
            {sectionRef.startsWith("§") ? sectionRef : `§${sectionRef}`}
          </span>
        ) : null}
      </div>

      <div className="dts-stage">
        <div className="dts-canvas-wrap">
          <div className="dts-canvas-top">
            <div className="dts-kpis">
              {step.kpis.map((kpi) => (
                <div key={kpi.label} className="kpi-tile">
                  <div className="kpi-label">{kpi.label}</div>
                  <div className={`kpi-val ${kpi.tone ?? ""}`}>{kpi.value}</div>
                </div>
              ))}
            </div>
            <div className="dts-playback">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleReplay}
                aria-label="Replay diagram"
              >
                ↺ Replay
              </button>
              <button
                type="button"
                className="btn"
                onClick={handleTogglePlay}
                aria-label={playing ? "Pause diagram" : "Play diagram"}
              >
                {playing ? "⏸ Pause" : "▶ Play"}
              </button>
            </div>
          </div>

          <div className="dts-svg-slot">{renderDiagram(idx, step)}</div>

          {legend && legend.length > 0 ? (
            <div className="dts-legend">
              {legend.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="dts-narrative">
          <div>
            <div className="step-meta-row">
              <span>
                STEP {idx + 1} / {steps.length}
              </span>
              <span className={`status-tag ${step.tagTone ?? ""}`}>
                {step.tag}
              </span>
            </div>

            <h4 style={{ margin: "8px 0 6px", fontSize: "1.02rem" }}>
              {step.heading}
            </h4>
            <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--fg-2)" }}>
              {step.bodyMy}
            </p>

            {step.diffs.length > 0 ? (
              <div style={{ marginTop: 12 }}>
                <div className="kpi-label">WHAT CHANGED</div>
                <ul className="diff-list">
                  {step.diffs.map((d, i) => (
                    <li key={`${d.text}-${i}`}>
                      <span className={`diff-badge ${d.kind}`}>{d.symbol}</span>
                      <span>{d.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {step.callout ? (
              <div
                className={`callout ${step.callout.tone}`}
                style={{ margin: "12px 0 0", fontSize: "0.86rem" }}
              >
                <div className="callout-title">{step.callout.label}</div>
                <div>{step.callout.textMy}</div>
              </div>
            ) : null}
          </div>

          <div className="dts-nav-footer">
            <div className="dts-nav-buttons">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={idx === 0}
                onClick={() => {
                  stopPlay();
                  setIdx((p) => Math.max(0, p - 1));
                }}
              >
                ← Back
              </button>
              <button
                type="button"
                className="btn"
                disabled={!nextStep}
                onClick={() => {
                  stopPlay();
                  setIdx((p) => Math.min(steps.length - 1, p + 1));
                }}
              >
                {nextStep ? `Next: ${nextStep.shortLabel} →` : "Done ✓"}
              </button>
            </div>
            <div className="kbd-hint">← → step · Space play/pause · R replay</div>
          </div>
        </div>
      </div>

      <div
        className="step-rail"
        style={{
          gridTemplateColumns: `repeat(${Math.min(steps.length, 6)}, minmax(0, 1fr))`,
        }}
        role="tablist"
        aria-label={`${title} steps`}
      >
        {steps.map((s, i) => (
          <button
            key={s.shortLabel}
            type="button"
            role="tab"
            aria-selected={i === idx}
            className={`rail-node${i === idx ? " active" : ""}`}
            onClick={() => {
              stopPlay();
              setIdx(i);
            }}
          >
            {s.shortLabel}
          </button>
        ))}
      </div>
    </section>
  );
}
