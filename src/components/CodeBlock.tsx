import { isValidElement, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function detectLanguage(children: ReactNode): string {
  if (isValidElement<{ className?: string }>(children)) {
    const match = children.props.className?.match(/language-([\w-]+)/);
    if (match) return match[1].toLowerCase();
  }
  return "";
}

const SHELL_LANGS = new Set(["bash", "sh", "shell", "zsh", "console"]);

/**
 * MDX <pre> wrapper that labels runnable terminal commands and adds a 1-click Copy button.
 */
export function CodeBlock({
  children,
  ...rest
}: ComponentPropsWithoutRef<"pre">) {
  const [copied, setCopied] = useState(false);
  const lang = detectLanguage(children);
  const isRunnable = SHELL_LANGS.has(lang);

  const handleCopy = () => {
    const text = extractText(children).trim();
    if (!text) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mdx-code-wrap" data-testid="mdx-code-block">
      <div className="mdx-code-bar">
        <span className={`mdx-code-tag${isRunnable ? " runnable" : ""}`}>
          {isRunnable
            ? `▶ RUN IN TERMINAL (${lang})`
            : lang
              ? lang.toUpperCase()
              : "CODE"}
        </span>
        <button
          type="button"
          className="mdx-code-copy"
          onClick={handleCopy}
          aria-label="Copy code"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre {...rest}>{children}</pre>
    </div>
  );
}
