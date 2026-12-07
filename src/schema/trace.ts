import { z } from "zod";

/**
 * Execution layers highlighted in 3D KernelStack / 2D TraceReplay (§5.2).
 */
export const Layer = z.enum([
  "shell",
  "user",
  "syscall",
  "vfs",
  "kernel",
  "driver",
  "hardware",
  "network",
]);
export type Layer = z.infer<typeof Layer>;

/**
 * TraceReplay animation phases shared across labs and registered scenes (§5.3, §5.5).
 */
export const Phase = z.enum([
  "shell-parse",
  "syscalls",
  "kernel-path",
  "state-diff",
  "evidence",
]);
export type Phase = z.infer<typeof Phase>;

/**
 * Single step inside a command's behind-the-scenes trace (§5.2).
 */
export const TraceStep = z.object({
  layer: Layer,
  whatMy: z.string().min(1),
  whyMy: z.string().min(1),
  evidence: z.string().optional(),
  verifyWith: z.string().optional(),
  beyondBook: z.boolean().default(false),
});
export type TraceStep = z.infer<typeof TraceStep>;

/**
 * Full behind-the-scenes trace linked by lab steps via traceId (§5.2).
 */
export const CommandTrace = z.object({
  id: z.string().min(1),
  command: z.string().min(1),
  sectionRef: z.string().min(1),
  steps: z.array(TraceStep).min(1),
});
export type CommandTrace = z.infer<typeof CommandTrace>;

export const TracesFile = z.array(CommandTrace);
export type TracesFile = z.infer<typeof TracesFile>;
