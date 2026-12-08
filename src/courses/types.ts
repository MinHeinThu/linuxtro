import type { ComponentType, LazyExoticComponent, ReactNode } from "react";
import type { CommandTrace, Lab, Question } from "../schema";
import type { MockExam } from "../data/mockExams";

export type ModuleLevel = "Beginner" | "Intermediate" | "Advanced";

export interface CourseModule {
  id: string;
  code: string;
  level?: ModuleLevel;
  titleEn: string;
  titleMy: string;
  summaryMy: string;
  keyPointsMy: string[];
  deepDiveMy: string[];
  commands?: { cmd: string; noteMy: string }[];
  warningMy?: string;
  beyondMy?: string;
  diagram?: () => ReactNode;
  contentMdx?: LazyExoticComponent<ComponentType> | ComponentType;
}

export interface CourseTrack {
  id:
    | "git"
    | "docker"
    | "cicd"
    | "aws"
    | "iac"
    | "k8s"
    | "sre"
    | "go"
    | "capstone";
  number: string;
  slug: string;
  titleEn: string;
  titleMy: string;
  referenceBook: string;
  subtitleMy: string;
  modules: CourseModule[];
  labs: Lab[];
  traces: CommandTrace[];
  quizzes: Question[];
  mockExam: MockExam;
}
