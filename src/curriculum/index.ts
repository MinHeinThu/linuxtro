import {
  CourseManifest,
  type CourseId,
} from "../schema/curriculum";
import awsRaw from "./aws.json";
import capstoneRaw from "./capstone.json";
import cicdRaw from "./cicd.json";
import dockerRaw from "./docker.json";
import gitRaw from "./git.json";
import goRaw from "./go.json";
import iacRaw from "./iac.json";
import k8sRaw from "./k8s.json";
import linuxRaw from "./linux.json";
import sreRaw from "./sre.json";

/**
 * Canonical curriculum manifests (AGENTS.md v4 §3, §8.2).
 *
 * Node-safe: no Vite / DOM imports. The browser registry and the content audit
 * script both consume this module.
 */
const RAW_MANIFESTS: readonly unknown[] = [
  linuxRaw,
  gitRaw,
  dockerRaw,
  cicdRaw,
  awsRaw,
  iacRaw,
  k8sRaw,
  sreRaw,
  goRaw,
  capstoneRaw,
];

function parseManifest(raw: unknown, index: number): CourseManifest {
  const parsed = CourseManifest.safeParse(raw);
  if (!parsed.success) {
    throw new Error(
      `Invalid curriculum manifest at index ${index}: ${parsed.error.message}`
    );
  }
  return parsed.data;
}

export const COURSE_MANIFESTS: readonly CourseManifest[] = RAW_MANIFESTS.map(
  parseManifest
);

export const COURSE_MANIFEST_BY_ID = new Map<CourseId, CourseManifest>(
  COURSE_MANIFESTS.map((manifest) => [manifest.id, manifest])
);

export function getCourseManifest(id: CourseId): CourseManifest {
  const manifest = COURSE_MANIFEST_BY_ID.get(id);
  if (!manifest) {
    throw new Error(`Unknown course manifest: "${id}"`);
  }
  return manifest;
}

export const CURRICULUM_SCHEMA_VERSION = 4 as const;
