import { useId, useState } from "react";
import { GIT_DIAGRAMS } from "./diagrams";

export interface GitDiagramProps {
  id: string;
}

/**
 * Inline 2D step-by-step Git illustration component for MDX chapters.
 * Strictly 2D SVG (no 3D), styled with flat Systems Monograph tokens.
 * Single-step specs render as a static figure; multi-step specs render
 * with Prev/Next and clickable step pills so learners step alongside commands.
 */
export function GitDiagram({ id }: GitDiagramProps) {
  const spec = GIT_DIAGRAMS[id];
  const [stepIdx, setStepIdx] = useState(0);
  const rawUid = useId();
  const prefix = `gd-${rawUid.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  if (!spec || spec.steps.length === 0) {
    return null;
  }

  const safeIdx = Math.min(stepIdx, spec.steps.length - 1);
  const step = spec.steps[safeIdx] ?? spec.steps[0];
  const isMulti = spec.steps.length > 1;
  const nextStep = safeIdx < spec.steps.length - 1 ? spec.steps[safeIdx + 1] : undefined;
  const stripNum = (label: string) => label.replace(/^\d+\.\s*/, "");

  return (
    <figure
      className="git-illus"
      aria-label={spec.title}
      data-testid={`git-diagram-${spec.id}`}
      tabIndex={isMulti ? 0 : undefined}
      onKeyDown={
        isMulti
          ? (e) => {
              if (e.key === "ArrowRight" && safeIdx < spec.steps.length - 1) {
                e.preventDefault();
                setStepIdx((p) => Math.min(spec.steps.length - 1, p + 1));
              } else if (e.key === "ArrowLeft" && safeIdx > 0) {
                e.preventDefault();
                setStepIdx((p) => Math.max(0, p - 1));
              }
            }
          : undefined
      }
    >
      <div className="git-illus-header">
        <div className="git-illus-title-group">
          <span className="git-illus-kicker">
            {isMulti ? `STEP-BY-STEP VISUAL · ${safeIdx + 1} / ${spec.steps.length}` : "2D ILLUSTRATION"}
          </span>
          <span className="git-illus-title">{spec.title}</span>
        </div>
        {spec.sectionRef ? (
          <span className="pill section-ref">
            {spec.sectionRef.startsWith("§") ? spec.sectionRef : `§${spec.sectionRef}`}
          </span>
        ) : null}
      </div>

      {isMulti ? (
        <div className="git-illus-rail" role="tablist" aria-label={`${spec.title} steps`}>
          {spec.steps.map((s, i) => (
            <button
              key={`${spec.id}-step-${i}`}
              type="button"
              role="tab"
              aria-selected={i === safeIdx}
              className={`git-illus-step-btn${i === safeIdx ? " active" : ""}`}
              onClick={() => setStepIdx(i)}
            >
              <span className="git-illus-step-num">{i + 1}</span>
              <span>{stripNum(s.shortLabel)}</span>
            </button>
          ))}
        </div>
      ) : null}

      {step.command ? (
        <div className="git-illus-cmd-bar">
          <span className="git-illus-cmd-prompt">$</span>
          <code>{step.command}</code>
        </div>
      ) : null}

      <div className="git-illus-canvas" role="img" aria-label={`${spec.ariaLabel} — ${step.shortLabel}`}>
        {step.render(prefix)}
      </div>

      <figcaption className="git-illus-caption">
        <p className="git-illus-caption-text">{step.captionMy}</p>
        {step.takeawayMy ? (
          <p className={`git-illus-takeaway${step.tone ? ` tone-${step.tone}` : ""}`}>
            {step.takeawayMy}
          </p>
        ) : null}
      </figcaption>

      {(isMulti || (spec.legend && spec.legend.length > 0)) ? (
        <div className="git-illus-footer">
          {spec.legend && spec.legend.length > 0 ? (
            <div className="git-illus-legend">
              {spec.legend.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          ) : <div />}

          {isMulti ? (
            <div className="git-illus-nav">
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                disabled={safeIdx === 0}
                onClick={() => setStepIdx((p) => Math.max(0, p - 1))}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={!nextStep}
                onClick={() => setStepIdx((p) => Math.min(spec.steps.length - 1, p + 1))}
              >
                {nextStep ? `Next: ${stripNum(nextStep.shortLabel)} →` : "Done ✓"}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </figure>
  );
}
