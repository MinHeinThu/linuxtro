import type { GitDiagramSpec } from "../types";
import { BEGINNER_GIT_DIAGRAMS } from "./beginnerDiagrams";
import { INTERMEDIATE_GIT_DIAGRAMS } from "./intermediateDiagrams";
import { ADVANCED_GIT_DIAGRAMS } from "./advancedDiagrams";

export const GIT_DIAGRAMS: Record<string, GitDiagramSpec> = {
  ...BEGINNER_GIT_DIAGRAMS,
  ...INTERMEDIATE_GIT_DIAGRAMS,
  ...ADVANCED_GIT_DIAGRAMS,
};
