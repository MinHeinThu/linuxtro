import type { CourseTrack } from "./types";

export interface CourseSummary {
  id: string;
  slug: string;
  number: string;
  shortName: string;
  titleEn: string;
  firstModuleId: string;
}

export const COURSE_SUMMARIES: readonly CourseSummary[] = [
  { id: "git", slug: "git", number: "02", shortName: "Git", titleEn: "Git & GitHub", firstModuleId: "git-m1" },
  { id: "docker", slug: "docker", number: "03", shortName: "Docker", titleEn: "Docker, Podman & Container Isolation", firstModuleId: "doc-m0" },
  { id: "cicd", slug: "cicd", number: "04", shortName: "CI/CD", titleEn: "CI/CD & Supply-Chain Security", firstModuleId: "ci-m1" },
  { id: "aws", slug: "aws", number: "05", shortName: "AWS", titleEn: "AWS Cloud Architecture", firstModuleId: "aws-m1" },
  { id: "iac", slug: "iac", number: "06", shortName: "IaC", titleEn: "Infrastructure as Code (Terraform)", firstModuleId: "tf-m1" },
  { id: "k8s", slug: "k8s", number: "07", shortName: "K8s", titleEn: "Kubernetes & GitOps", firstModuleId: "k8s-m1" },
  { id: "sre", slug: "sre", number: "08", shortName: "SRE", titleEn: "Observability & SRE", firstModuleId: "sre-m1" },
  { id: "go", slug: "go", number: "09", shortName: "Go", titleEn: "Go — Basics to Backend", firstModuleId: "go-m0" },
  { id: "capstone", slug: "capstone", number: "10", shortName: "Capstone", titleEn: "Role Certification Gauntlet", firstModuleId: "cap-m1" },
];

const courseCache = new Map<string, CourseTrack>();

export function getCachedCourseTrack(slug: string): CourseTrack | undefined {
  return courseCache.get(slug);
}

/**
 * Dynamically imports a single course bundle on demand so the initial page load
 * never parses or retains all 9 courses' labs/quizzes/traces in Safari RAM.
 */
export async function loadCourseTrack(slug: string): Promise<CourseTrack | undefined> {
  const existing = courseCache.get(slug);
  if (existing) return existing;

  let loaded: CourseTrack | undefined;
  switch (slug) {
    case "git":
      loaded = (await import("./gitCourse")).GIT_COURSE;
      break;
    case "docker":
      loaded = (await import("./dockerCourse")).DOCKER_COURSE;
      break;
    case "cicd":
      loaded = (await import("./cicdCourse")).CICD_COURSE;
      break;
    case "aws":
      loaded = (await import("./awsCourse")).AWS_COURSE;
      break;
    case "iac":
      loaded = (await import("./iacCourse")).IAC_COURSE;
      break;
    case "k8s":
      loaded = (await import("./k8sCourse")).K8S_COURSE;
      break;
    case "sre":
      loaded = (await import("./sreCourse")).SRE_COURSE;
      break;
    case "go":
      loaded = (await import("./goCourse")).GO_COURSE;
      break;
    case "capstone":
      loaded = (await import("./capstoneCourse")).CAPSTONE_COURSE;
      break;
    default:
      return undefined;
  }

  if (loaded) {
    courseCache.set(slug, loaded);
  }
  return loaded;
}
