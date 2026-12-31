import type { GitDiagramSpec } from "../../git/types";
import { BEGINNER_DOCKER_DIAGRAMS } from "./beginnerDiagrams";
import { INTERMEDIATE_DOCKER_DIAGRAMS } from "./intermediateDiagrams";
import { ADVANCED_DOCKER_DIAGRAMS } from "./advancedDiagrams";

export const DOCKER_DIAGRAMS: Record<string, GitDiagramSpec> = {
  ...BEGINNER_DOCKER_DIAGRAMS,
  ...INTERMEDIATE_DOCKER_DIAGRAMS,
  ...ADVANCED_DOCKER_DIAGRAMS,
};
