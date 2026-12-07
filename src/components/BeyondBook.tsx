import type { ReactNode } from "react";

/**
 * Compact badge rendered whenever content or a lab step is beyond the book (R3).
 */
export function BeyondBookBadge() {
  return (
    <span className="pill beyond" data-testid="beyond-book-badge">
      Beyond book
    </span>
  );
}

export interface BeyondBookProps {
  title?: string;
  inline?: boolean;
  children?: ReactNode;
}

/**
 * Distinguishes supplemental material (e.g. Rocky Linux hints, loop-device safety)
 * from the book's authoritative content (R3).
 */
export function BeyondBook({
  title = "Beyond book",
  inline = false,
  children,
}: BeyondBookProps) {
  if (inline || !children) {
    return <BeyondBookBadge />;
  }

  return (
    <aside className="callout beyond" role="note" aria-label={title}>
      <div className="callout-header">
        <BeyondBookBadge />
        {title !== "Beyond book" ? (
          <span className="callout-title">{title}</span>
        ) : null}
      </div>
      <div className="callout-body">{children}</div>
    </aside>
  );
}
