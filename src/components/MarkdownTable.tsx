import type { ComponentPropsWithoutRef } from "react";

/**
 * GFM tables need a scroll container so wide comparison tables stay
 * side-by-side and readable on small screens. MDX maps every Markdown
 * table to this component via MDXProvider.
 */
export function MarkdownTable({
  children,
  ...props
}: ComponentPropsWithoutRef<"table">) {
  return (
    <div className="table-scroll">
      <table {...props}>{children}</table>
    </div>
  );
}
