import { z } from "zod";

/**
 * Concept contract (§5.1): ties each Burmese explanation unit back to a
 * book sectionRef so coverage checks (R1) can enforce zero missed sections.
 */
export const Concept = z.object({
  id: z.string().min(1), // e.g. "ch04.mount.mountpoint"
  sectionRef: z.string().min(1), // e.g. "4.2.3"
  termEn: z.string().min(1), // e.g. "mount point"
  summaryMy: z.string().min(1), // Own-words Burmese explanation (R2)
  mustKeep: z.array(z.string().min(1)).min(1), // Core author points rewritten in Burmese
  warnings: z.array(z.string().min(1)).default([]),
  beyondBook: z.boolean().default(false),
});

export type Concept = z.infer<typeof Concept>;

export const ConceptsFile = z.array(Concept);
export type ConceptsFile = z.infer<typeof ConceptsFile>;
