import { z } from "zod";
import { CourseLevel, Role } from "./curriculum";

/**
 * Chapter 3D/2D policy metadata validated at build time (§5.5, §9).
 */
export const ChapterMeta = z
  .object({
    chapter: z.number().int().min(0).max(17),
    titleEn: z.string().min(1),
    bookEdition: z.literal("3rd"),
    /** Mirrors the book-first curriculum manifest (Phase 1+). */
    level: CourseLevel.optional(),
    bookChapter: z
      .union([z.number().int().positive(), z.literal("preface")])
      .optional(),
    roleTags: z.array(Role).default([]),
    bookSections: z.array(z.string().min(1)).default([]),
    threeD: z.object({
      tier: z.enum(["hero", "hero-lite", "reuse", "none"]),
      rationale: z.string().min(1),
      sceneIds: z.array(z.string().min(1)),
    }),
    scenes2d: z.array(z.string().min(1)),
  })
  .refine((m) => m.chapter === 0 || m.scenes2d.length >= 3, {
    message: "Chapter 1–17 တိုင်းမှာ 2D scene ≥ 3 (DoD §11)",
  })
  .refine(
    (m) => (m.threeD.tier === "none" ? m.chapter === 0 : m.threeD.sceneIds.length >= 1),
    { message: "3D tier မှ none ကို Chapter 0 မှာသာ ခွင့်ပြု" }
  );
export type ChapterMeta = z.infer<typeof ChapterMeta>;

/**
 * Authoritative book TOC section entry extracted from dokumen 1.pdf (§0, §5.5).
 */
export const ChecklistSection = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  hasWarning: z.boolean().default(false),
  deep: z.boolean().default(false),
});
export type ChecklistSection = z.infer<typeof ChecklistSection>;

export const Checklist = z.object({
  chapter: z.number().int().min(0).max(17),
  reconciledWithBook: z.boolean().default(false),
  sections: z.array(ChecklistSection).min(1),
});
export type Checklist = z.infer<typeof Checklist>;
