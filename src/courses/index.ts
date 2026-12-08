import { AWS_COURSE } from "./awsCourse";
import { CICD_COURSE } from "./cicdCourse";
import { DOCKER_COURSE } from "./dockerCourse";
import { GIT_COURSE } from "./gitCourse";
import type { CourseTrack } from "./types";

export const COURSE_TRACKS: CourseTrack[] = [
  GIT_COURSE,
  DOCKER_COURSE,
  CICD_COURSE,
  AWS_COURSE,
];

export const COURSE_MOCK_EXAMS = COURSE_TRACKS.map((c) => c.mockExam);
export type { CourseModule, CourseTrack } from "./types";
