import { AWS_COURSE } from "./awsCourse";
import { CAPSTONE_COURSE } from "./capstoneCourse";
import { CICD_COURSE } from "./cicdCourse";
import { DOCKER_COURSE } from "./dockerCourse";
import { GIT_COURSE } from "./gitCourse";
import { GO_COURSE } from "./goCourse";
import { IAC_COURSE } from "./iacCourse";
import { K8S_COURSE } from "./k8sCourse";
import { SRE_COURSE } from "./sreCourse";
import type { CourseTrack } from "./types";

export const COURSE_TRACKS: CourseTrack[] = [
  GIT_COURSE,
  DOCKER_COURSE,
  CICD_COURSE,
  AWS_COURSE,
  IAC_COURSE,
  K8S_COURSE,
  SRE_COURSE,
  GO_COURSE,
  CAPSTONE_COURSE,
];

export const COURSE_MOCK_EXAMS = COURSE_TRACKS.map((c) => c.mockExam);
export type { CourseModule, CourseTrack } from "./types";
