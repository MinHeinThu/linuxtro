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
 * 2-Part Practical Lab classification:
 * - guided-build: Part 1 — multi-step hands-on build from scratch
 * - problem-solving: Part 2 — unguided multi-fault incident troubleshooting (solution hidden by default)
 */
export const LabKind = z.enum(["guided-build", "problem-solving"]);
export type LabKind = z.infer<typeof LabKind>;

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
 * Validator kinds allowed inside a mandatory LabStep gate.
 * A gate validator expression is one or more `kind:value` segments joined by `;`,
 * e.g. `contains:UNMOUNT_OK` or `regex:/dev/loop\\d+;exitCode:0`.
 */
export const GATE_VALIDATOR_KINDS = [
  "regex",
  "contains",
  "exitCode",
  "state",
  "config",
] as const;

export const LabGateValidatorKind = z.enum(GATE_VALIDATOR_KINDS);
export type LabGateValidatorKind = z.infer<typeof LabGateValidatorKind>;

const GATE_VALIDATOR_SEGMENT_RE =
  /^(?:regex|contains|exitCode|state|config):[\s\S]+$/;

/**
 * True when every `;`-separated segment of a gate validator uses a supported kind.
 */
export function isValidGateValidatorExpression(validator: string): boolean {
  const segments = validator
    .split(";")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0);
  if (segments.length === 0) return false;
  return segments.every((segment) => GATE_VALIDATOR_SEGMENT_RE.test(segment));
}

/**
 * Mandatory sequential checkpoint gate for a lab step (§7.1).
 * Step N+1 stays locked until step N passes this gate.
 */
export const LabGate = z.strictObject({
  validator: z
    .string()
    .min(3)
    .refine(isValidGateValidatorExpression, {
      message:
        "gate.validator must be one or more `kind:value` segments using regex|contains|exitCode|state|config, joined by `;`",
    }),
  failHintMy: z.string().min(1),
  passTraceMy: z.string().min(1),
});
export type LabGate = z.infer<typeof LabGate>;

/**
 * Single interactive step inside a Lab (§5.3, §7.1).
 */
export const LabStep = z.object({
  id: z.string().min(1),
  titleMy: z.string().min(1),
  setup: z.string().min(1).optional(), // Phase 1 (Red Hat style): breaks or prepares VM state
  command: z.string().min(1), // Phase 2: solve & verify command (hidden as reference solution in problem-solving mode)
  verifyCommand: z.string().min(1).optional(), // Read-only end-state verification command shown in problem-solving mode
  runAs: z.enum(["user", "root"]),
  risk: Risk,
  tier: LabEnvTier.optional(), // Inherits Lab.tier when omitted
  needsNetwork: z.boolean().default(false),
  installHintMy: z.string().optional(), // e.g. Rocky Linux dnf / Debian apt hint
  predictPromptMy: z.string().min(1),
  expect: z.array(LabExpectRule),
  gate: LabGate,
  traceId: z.string().min(1),
  animation: z.object({
    scene: z.string().min(1),
    phases: z.array(Phase).min(1),
  }),
  breakItMy: z.string().optional(),
  /**
   * Set when this step intentionally leaves state for the next lab in a
   * shared-state chain. The chapter must still clean up at the end of the
   * chain; this field documents why this step has no per-step cleanup.
   */
  stateCarryOverMy: z.string().min(1).optional(),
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
  kind: LabKind.optional(),
  scenarioMy: z.string().min(1).optional(),
  sectionRefs: z.array(z.string().min(1)).min(1),
  tier: LabEnvTier, // Highest tier among all steps
  requires: z.array(LabRequirement),
  steps: z.array(LabStep).min(1),
  simulatedFallback: z.boolean().default(false),
});
export type Lab = z.infer<typeof Lab>;

export const LabsFile = z.array(Lab);
export type LabsFile = z.infer<typeof LabsFile>;
