import type {
  ResearchOutput,
  ReportOutput,
  DebateSectionOutput,
  Source,
} from "./schema";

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
  | "complete"
  | "error";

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

export interface DebateData {
  pro: Array<{ claim: string; evidence: string; source?: string }>;
  con: Array<{ claim: string; evidence: string; source?: string }>;
  judge: {
    verdict: string;
    reasoning: string;
    winner: "pro" | "con" | "neutral";
    score: { pro: number; con: number };
    keyInsights: string[];
    confidence: number;
  };
  balancedConclusion: string;
}

export interface ReportData {
  title: string;
  executiveSummary: string;
  introduction: string;
  keyFindings: string[];
  detailedAnalysis: string;
  implications: string;
  limitations: string;
  conclusion: string;
  references: string[];
  markdown: string;
}

export interface DissertationData {
  title: string;
  chapters: Array<{ number: number; title: string; content: string }>;
  references: string[];
  totalChapters: number;
  wordCount: number;
}

export interface SynopsisData {
  title: string;
  introduction: string;
  objectives: string[];
  methodology: string;
  chapterPlan: Array<{ chapter: string; title: string; description: string }>;
  expectedOutcomes: string[];
  references: string[];
}

export interface ProgressReport {
  reports: Array<{
    reportNumber: number;
    title: string;
    period: string;
    status: string;
    sections?: Array<{ heading: string; content: string }>;
    completedTasks?: string[];
    pendingTasks?: string[];
    overallProgress: number;
  }>;
  totalProgress: number;
  currentPhase: string;
  estimatedCompletion: string;
}

export interface SourceItem {
  title: string;
  url: string;
  snippet?: string;
}

export interface ResearchResult {
  report: ReportData | null;
  dissertation: DissertationData | null;
  synopsis: SynopsisData | null;
  progressReports: ProgressReport | null;
  debate: DebateData | null;
  confidenceScore: number;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  sources: SourceItem[];
  graphData: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
  executionTime: number;
}

export interface StatusStep {
  key: AgentStatus;
  label: string;
}

/** Convert canonical ResearchOutput to frontend-facing ResearchResult */
export function toResearchResult(output: ResearchOutput): ResearchResult {
  return {
    report: output.report,
    dissertation: output.dissertation as ResearchResult["dissertation"],
    synopsis: output.synopsis as ResearchResult["synopsis"],
    progressReports: output.progressReports as ResearchResult["progressReports"],
    debate: output.debate ? {
      pro: output.debate.pro,
      con: output.debate.con,
      judge: output.debate.judge,
      balancedConclusion: output.debate.balancedConclusion || "",
    } : null,
    confidenceScore: output.confidenceScore,
    trustScore: output.trustScore,
    plagiarismScore: output.plagiarismScore,
    sourceReliability: output.sourceReliability,
    contradictionCount: output.contradictionCount,
    sources: output.sources,
    graphData: output.graphData,
    executionTime: output.executionTime,
  };
}
