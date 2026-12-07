import type { ReactNode } from "react";
import { SectionRef } from "./SectionRef";

export interface WarningProps {
  title?: string;
  sectionRef?: string;
  children: ReactNode;
}

/**
 * Preserves Brian Ward's safety and pitfall warnings from the book (R5).
 */
export function Warning({ title = "Warning", sectionRef, children }: WarningProps) {
  return (
    <aside className="callout warning" role="note" aria-label={title}>
      <div className="callout-header">
        <span className="callout-title">{title}</span>
        {sectionRef ? <SectionRef section={sectionRef} /> : null}
      </div>
      <div className="callout-body">{children}</div>
    </aside>
  );
}
