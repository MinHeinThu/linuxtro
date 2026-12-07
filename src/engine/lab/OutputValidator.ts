import type { LabExpectRule } from "../../schema";

export interface ValidationResult {
  passed: boolean;
  hints: string[];
}

/**
 * Validates pasted VM terminal output against a LabStep's expect rules (§7.1).
 */
export function validateLabOutput(
  output: string,
  rules: readonly LabExpectRule[],
  exitCodeInput?: string
): ValidationResult {
  const hints: string[] = [];

  for (const rule of rules) {
    if (rule.kind === "contains") {
      if (!output.includes(rule.value)) {
        hints.push(rule.hintMy);
      }
    } else if (rule.kind === "regex") {
      const re = new RegExp(rule.value, "m");
      if (!re.test(output)) {
        hints.push(rule.hintMy);
      }
    } else if (rule.kind === "exitCode") {
      const actual = (exitCodeInput ?? "0").trim();
      if (actual !== rule.value.trim()) {
        hints.push(rule.hintMy);
      }
    }
  }

  return {
    passed: hints.length === 0,
    hints,
  };
}
