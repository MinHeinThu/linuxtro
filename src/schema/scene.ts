import { z } from "zod";
import { Layer, Phase } from "./trace";

/**
 * Scene registry entry used by TraceReplay and build-time validation (§5.5).
 */
export const SceneMeta = z
  .object({
    id: z.string().min(1),
    kind: z.enum(["2d", "3d"]),
    chapter: z.number().int().min(0).max(17),
    courseId: z.string().min(1).optional(),
    layers: z.array(Layer).default([]),
    supportsPhases: z.array(Phase).min(1),
    descriptionMy: z.string().min(1), // R9 — text description
    fallbackSceneId: z.string().min(1).optional(), // Required for 3D scenes (R9)
    reuseOf: z.string().min(1).optional(), // Original scene id for Reuse tier
  })
  .refine((s) => s.kind !== "3d" || !!s.fallbackSceneId, {
    message: "3D scene တိုင်းမှာ 2D fallback လို (R9)",
  });
export type SceneMeta = z.infer<typeof SceneMeta>;
