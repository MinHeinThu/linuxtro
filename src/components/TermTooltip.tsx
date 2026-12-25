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
 * Clicking/tapping pins the definition centered on screen so it is never clipped on small viewports.
 */
export function TermTooltip({
  term,
  meaningMy,
  sectionRef,
  beyondBook = false,
}: TermTooltipProps) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = pinned || hovered;
  const tooltipId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;

    const onDocPointerDown = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setPinned(false);
        setHovered(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinned(false);
        setHovered(false);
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
      onMouseEnter={() => {
        if (!pinned) setHovered(true);
      }}
      onMouseLeave={() => {
        if (!pinned) setHovered(false);
      }}
    >
      <button
        type="button"
        className="term-trigger"
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={(e) => {
          e.preventDefault();
          setPinned((prev) => {
            const next = !prev;
            if (!next) setHovered(false);
            return next;
          });
        }}
        onFocus={() => {
          if (!pinned) setHovered(true);
        }}
        onBlur={() => {
          if (!pinned) setHovered(false);
        }}
      >
        {term}
      </button>
      {pinned ? (
        <span
          className="term-backdrop"
          aria-hidden="true"
          data-testid="term-tooltip-backdrop"
          onClick={() => {
            setPinned(false);
            setHovered(false);
          }}
        />
      ) : null}
      {open ? (
        <span
          id={tooltipId}
          role="tooltip"
          className={`term-popover${pinned ? " term-popover-centered" : ""}`}
        >
          <span className="term-popover-head">
            <strong>{term}</strong>
            {sectionRef ? <SectionRef section={sectionRef} /> : null}
            {beyondBook ? <BeyondBookBadge /> : null}
            {pinned ? (
              <button
                type="button"
                className="term-popover-close"
                aria-label="Close definition"
                onClick={(e) => {
                  e.stopPropagation();
                  setPinned(false);
                  setHovered(false);
                }}
              >
                ×
              </button>
            ) : null}
          </span>
          <span className="term-popover-body">{meaningMy}</span>
        </span>
      ) : null}
    </span>
  );
}
