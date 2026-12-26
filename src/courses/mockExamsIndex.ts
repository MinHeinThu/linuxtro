import type { MockExam } from "../data/mockExams";
import awsMock from "./aws-book/mock-exam.json";
import capstoneMock from "./capstone-book/mock-exam.json";
import cicdMock from "./cicd-book/mock-exam.json";
import dockerMock from "./docker-book/mock-exam.json";
import gitMock from "./git-book/mock-exam.json";
import goMock from "./go-book/mock-exam.json";
import iacMock from "./iac-book/mock-exam.json";
import k8sMock from "./k8s-book/mock-exam.json";
import sreMock from "./sre-book/mock-exam.json";

export const COURSE_MOCK_EXAMS: MockExam[] = [
  gitMock as MockExam,
  dockerMock as MockExam,
  cicdMock as MockExam,
  awsMock as MockExam,
  iacMock as MockExam,
  k8sMock as MockExam,
  sreMock as MockExam,
  goMock as MockExam,
  capstoneMock as MockExam,
];
