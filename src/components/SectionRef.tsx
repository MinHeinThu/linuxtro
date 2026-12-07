export interface SectionRefProps {
  section: string;
}

/**
 * Displays book section reference (e.g. §4.2.3) without page numbers (§0 rule 3).
 */
export function SectionRef({ section }: SectionRefProps) {
  const normalized = section.startsWith("§") ? section : `§${section}`;
  return (
    <span className="pill section-ref" title={`Book section ${normalized}`}>
      {normalized}
    </span>
  );
}
