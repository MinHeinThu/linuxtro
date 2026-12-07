import { useEffect, useId, useRef, useState } from "react";
import { BeyondBookBadge } from "./BeyondBook";
import { SectionRef } from "./SectionRef";

export interface TermTooltipProps {
  term: string;
  meaningMy: string;
  sectionRef?: string;
  beyondBook?: boolean;
}

/**
 * Interactive English-term pill/underline with Burmese definition on hover, focus, or tap.
 */
export function TermTooltip({
  term,
  meaningMy,
  sectionRef,
  beyondBook = false,
}: TermTooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;

    const onDocPointerDown = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onDocPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <span
      ref={wrapperRef}
      className="term-wrap"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="term-trigger"
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        {term}
      </button>
      {open ? (
        <span id={tooltipId} role="tooltip" className="term-popover">
          <span className="term-popover-head">
            <strong>{term}</strong>
            {sectionRef ? <SectionRef section={sectionRef} /> : null}
            {beyondBook ? <BeyondBookBadge /> : null}
          </span>
          <span className="term-popover-body">{meaningMy}</span>
        </span>
      ) : null}
    </span>
  );
}
