/**
 * Unified API Types for ResearchOS
 * References canonical types from @/lib/types/schema
 */

export type ResearchDepth = "basic" | "medium" | "deep";

export type AgentStatus =
  | "idle"
  | "planning"
  | "researching"
  | "fact_checking"
  | "analyzing_contradictions"
  | "reflecting"
  | "synthesizing"
  | "generating_report"
  | "generating_diagrams"
  | "generating_extras"
  | "validating"
  | "checking_plagiarism"
  | "rewriting"
  | "computing_trust_score"
  | "formatting_output"
  | "debate_mode"
  | "complete"
  | "error";

export interface ResearchRequest {
  query: string;
  depth: ResearchDepth;
  useCache?: boolean;
}

export interface GraphNode {
  id: string;
  label: string;
  status: "pending" | "active" | "complete" | "error" | "skipped";
  duration?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export type StreamEventType =
  | "stage"
  | "progress"
  | "sources"
  | "graph"
  | "complete"
  | "flow_complete"
  | "error";

export interface StreamEvent {
  type: StreamEventType;
  data: unknown;
}

import type {
  ResearchOutput,
  ReportOutput,
  DebateSectionOutput,
  Source,
} from "@/lib/types/schema";

export interface ResearchResponse {
  success: boolean;
  query?: string;
  report: ReportOutput | null;
  dissertation: {
    title: string;
    chapters: Array<{ number: number; title: string; content: string }>;
    references: string[];
    totalChapters: number;
    wordCount: number;
  } | null;
  synopsis: {
    title: string;
    introduction: string;
    objectives: string[];
    methodology: string;
    chapterPlan: Array<{ chapter: string; title: string; description: string }>;
    expectedOutcomes: string[];
    references: string[];
  } | null;
  progressReports: {
    reports: Array<{
      reportNumber: number;
      title: string;
      period: string;
      status: string;
      sections: Array<{ heading: string; content: string }>;
      completedTasks: string[];
      pendingTasks: string[];
      overallProgress: number;
    }>;
    totalProgress: number;
    currentPhase: string;
    estimatedCompletion: string;
  } | null;
  debate: DebateSectionOutput | null;
  confidenceScore: number;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  sources: Source[];
  graphData: GraphData;
  executionTime: number;
  error?: string;
}

export type InsightType = "pattern" | "trend" | "anomaly" | "summary" | "recommendation";
export type ChartType = "bar" | "line" | "scatter" | "area" | "pie" | "histogram";

export interface AIInsight {
  id: string;
  type: InsightType;
  title: string;
  description: string;
  confidence: number;
  relatedColumns: string[];
}

export interface ChartConfig {
  id: string;
  type: ChartType;
  title: string;
  description?: string;
  data: unknown[];
  config: Record<string, unknown>;
}

export interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
