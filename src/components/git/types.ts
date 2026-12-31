import type { ReactNode } from "react";

export interface GitDiagramStep {
  shortLabel: string;
  command?: string;
  captionMy: string;
  takeawayMy?: string;
  tone?: "accent" | "ok" | "warn" | "danger" | "beyond";
  render: (prefix: string) => ReactNode;
}

export interface GitDiagramSpec {
  id: string;
  title: string;
  sectionRef?: string;
  ariaLabel: string;
  legend?: readonly string[];
  steps: readonly GitDiagramStep[];
}
