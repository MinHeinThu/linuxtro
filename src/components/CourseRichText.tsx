import { Fragment, type ReactNode } from "react";
import { TermTooltip } from "./TermTooltip";
import {
  GLOSSARY_REGEX,
  lookupGlossaryTerm,
  type GlossaryEntry,
} from "../courses/courseGlossary";

/**
 * Replaces known technical terms in plain text with interactive <TermTooltip>.
 * Never runs inside backtick `code` spans (respecting AGENTS.md §3.4).
 */
function injectTooltips(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = new RegExp(GLOSSARY_REGEX.source, "g");
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let count = 0;

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIdx) {
      out.push(text.slice(lastIdx, match.index));
    }
    const matchedText = match[1];
    const entry = lookupGlossaryTerm(matchedText);
    if (entry) {
      out.push(
        <TermTooltip
          key={`${keyPrefix}-tt-${count++}`}
          term={matchedText}
          meaningMy={entry.meaningMy}
          sectionRef={entry.sectionRef}
        />
      );
    } else {
      out.push(matchedText);
    }
    lastIdx = match.index + matchedText.length;
  }

  if (lastIdx < text.length) {
    out.push(text.slice(lastIdx));
  }
  return out;
}

/**
 * Renders lightweight inline Markdown (**bold**, `code`) and automatically
 * attaches <TermTooltip> to technical terms in prose.
 */
export function CourseRichText({ text }: { text: string }) {
  // Split by **bold** or `code` tokens
  const tokenRe = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(tokenRe);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
          return <code key={`c-${idx}`}>{part.slice(1, -1)}</code>;
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
          const inner = part.slice(2, -2);
          // Handle inline code nested inside bold (e.g. **`git add`**)
          const innerParts = inner.split(/(`[^`]+`)/g);
          return (
            <strong key={`b-${idx}`}>
              {innerParts.map((ip, j) =>
                ip.startsWith("`") && ip.endsWith("`") && ip.length >= 2 ? (
                  <code key={`bc-${j}`}>{ip.slice(1, -1)}</code>
                ) : (
                  <Fragment key={`bt-${j}`}>{injectTooltips(ip, `b-${idx}-${j}`)}</Fragment>
                )
              )}
            </strong>
          );
        }
        return <Fragment key={`t-${idx}`}>{injectTooltips(part, `t-${idx}`)}</Fragment>;
      })}
    </>
  );
}

/**
 * Compact glossary strip showing all technical terms explained in a chapter
 * so beginners can hover/tap any term immediately.
 */
export function CourseTermsBar({ terms }: { terms: GlossaryEntry[] }) {
  if (terms.length === 0) return null;
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "6px 12px",
        padding: "10px 14px",
        margin: "12px 0 18px",
        border: "1px solid var(--line)",
        borderRadius: "var(--radius-sm)",
        background: "var(--bg-2)",
        fontSize: "0.88rem",
      }}
    >
      <span
        style={{
          fontFamily: "var(--mono)",
          fontSize: "0.72rem",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "var(--fg-2)",
          fontWeight: 600,
        }}
      >
        Key Terms (Hover/Tap):
      </span>
      {terms.map((t) => (
        <TermTooltip
          key={t.term}
          term={t.term}
          meaningMy={t.meaningMy}
          sectionRef={t.sectionRef}
        />
      ))}
    </div>
  );
}
