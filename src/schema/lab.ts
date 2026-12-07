import { z } from "zod";
import { Phase } from "./trace";

export { Phase };

/**
 * Command safety classification (R5).
 */
export const Risk = z.enum([
  "safe", // read-only
  "modifies-files", // user home / tmp only
  "needs-root",
  "loop-device-only", // destructive if misused; strictly /dev/loop* only
]);
export type Risk = z.infer<typeof Risk>;

/**
 * VM capability tier required by a lab or step (§5.3, §7.3).
 */
export const LabEnvTier = z.enum([
  "A", // Any standard VM
  "B", // root + loop device (+ systemd / netns / container runtime)
  "C", // Full VM with own boot/hardware; falls back to simulated-only
]);
export type LabEnvTier = z.infer<typeof LabEnvTier>;

/**
 * Allowed capability/package tokens in Lab.requires (§5.5 #4).
 */
export const ALLOWED_LAB_REQUIRES = [
  "loop",
  "root",
  "systemd",
  "netns",
  "strace",
  "gcc",
  "clang",
  "lsscsi",
  "sysstat",
  "nc",
  "docker",
  "podman",
  "fuse",
  "ssh",
  "xvfb",
  "xdotool",
  "cups",
  "dbus",
  "grub",
  "tcpdump",
  "nmap",
  "network",
] as const;

export const LabRequirement = z.enum(ALLOWED_LAB_REQUIRES);
export type LabRequirement = z.infer<typeof LabRequirement>;

export const LabExpectRule = z.object({
  kind: z.enum(["regex", "contains", "exitCode"]),
  value: z.string(),
  hintMy: z.string().min(1),
});
export type LabExpectRule = z.infer<typeof LabExpectRule>;

/**
 * Single interactive step inside a Lab (§5.3, §7.1).
 */
export const LabStep = z.object({
  id: z.string().min(1),
  titleMy: z.string().min(1),
  setup: z.string().min(1).optional(), // Phase 1 (Red Hat style): breaks or prepares VM state
  command: z.string().min(1), // Phase 2: solve & verify command
  runAs: z.enum(["user", "root"]),
  risk: Risk,
  tier: LabEnvTier.optional(), // Inherits Lab.tier when omitted
  needsNetwork: z.boolean().default(false),
  installHintMy: z.string().optional(), // e.g. Rocky Linux dnf / Debian apt hint
  predictPromptMy: z.string().min(1),
  expect: z.array(LabExpectRule),
  traceId: z.string().min(1),
  animation: z.object({
    scene: z.string().min(1),
    phases: z.array(Phase).min(1),
  }),
  breakItMy: z.string().optional(),
  cleanup: z.array(z.string()).default([]),
  capturedOn: z.string().min(1), // e.g. "Rocky Linux 9.4, kernel 5.14.0" (R8)
  beyondBook: z.boolean().default(false),
});
export type LabStep = z.infer<typeof LabStep>;

/**
 * Hands-on VM Lab container (§5.3).
 */
export const Lab = z.object({
  id: z.string().min(1),
  titleMy: z.string().min(1),
  sectionRefs: z.array(z.string().min(1)).min(1),
  tier: LabEnvTier, // Highest tier among all steps
  requires: z.array(LabRequirement),
  steps: z.array(LabStep).min(1),
  simulatedFallback: z.boolean().default(false),
});
export type Lab = z.infer<typeof Lab>;

export const LabsFile = z.array(Lab);
export type LabsFile = z.infer<typeof LabsFile>;
