import type { ReactNode } from "react";

export interface TryAlongProps {
  step?: string;
  title: string;
  dir?: string;
  verify?: string;
  children: ReactNode;
}

/**
 * Inline hands-on practice block embedded directly inside Git lessons
 * so learners run commands alongside each concept and illustration.
 * Styled strictly in flat Systems Monograph tokens (no box-shadow, no gradients).
 */
export function TryAlong({
  step = "TRY IT",
  title,
  dir,
  verify,
  children,
}: TryAlongProps) {
  return (
    <section
      className="try-along"
      aria-label={`${step}: ${title}`}
      data-testid="try-along"
    >
      <div className="try-along-header">
        <div className="try-along-title-row">
          <span className="try-along-badge">{step}</span>
          <strong className="try-along-title">{title}</strong>
        </div>
        {dir ? (
          <code className="try-along-dir" title="Practice working directory">
            {dir}
          </code>
        ) : null}
      </div>
      <div className="try-along-body">{children}</div>
      {verify ? (
        <div className="try-along-verify">
          <span className="try-along-verify-label">CHECK</span>
          <span>{verify}</span>
        </div>
      ) : null}
    </section>
  );
}
