import type { GitDiagramSpec } from "../../git/types";
import { BEGINNER_CICD_DIAGRAMS } from "./beginnerDiagrams";
import { INTERMEDIATE_CICD_DIAGRAMS } from "./intermediateDiagrams";
import { ADVANCED_CICD_DIAGRAMS } from "./advancedDiagrams";

export const CICD_DIAGRAMS: Record<string, GitDiagramSpec> = {
  ...BEGINNER_CICD_DIAGRAMS,
  ...INTERMEDIATE_CICD_DIAGRAMS,
  ...ADVANCED_CICD_DIAGRAMS,
};
