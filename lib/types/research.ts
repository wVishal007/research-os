import { z } from "zod";

// ============================================================
// PRIMITIVE / DOMAIN TYPES
// ============================================================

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
  | "validating"
  | "checking_plagiarism"
  | "rewriting"
  | "computing_trust_score"
  | "formatting_output"
  | "debate_mode"
  | "complete"
  | "error";

export type ReliabilityLevel = "low" | "medium" | "high";

// ============================================================
// GRAPH TYPES
// ============================================================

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

// ============================================================
// SOURCE TYPES
// ============================================================

export interface Source {
  title: string;
  url: string;
  snippet?: string;
}

// ============================================================
// RESEARCH SECTION
// ============================================================

export interface ResearchSection {
  heading: string;
  content: string;
  keyPoints?: string[];
}

// ============================================================
// REPORT TYPES
// ============================================================

export interface ReportOutput {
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
  sections: ResearchSection[];
}

// ============================================================
// DEBATE TYPES
// ============================================================

/** @deprecated Use DebateArgument */
export type Argument = DebateArgument;

export interface DebateArgument {
  claim: string;
  evidence: string;
  source?: string;
}

export interface JudgeVerdict {
  verdict: string;
  reasoning: string;
  winner: "pro" | "con" | "neutral";
  score: { pro: number; con: number };
  keyInsights: string[];
  confidence: number;
}

export interface DebateSectionOutput {
  pro: DebateArgument[];
  con: DebateArgument[];
  judge: JudgeVerdict;
  balancedConclusion: string;
}

export interface DebateOutput {
  pro: DebateArgument[];
  con: DebateArgument[];
  judge: JudgeVerdict;
  balancedConclusion: string;
  timestamp: string;
}

// ============================================================
// DISSERTATION, SYNOPSIS, PROGRESS
// ============================================================

export interface DissertationData {
  title: string;
  chapters: Array<{ number: number; title: string; content: string }>;
  references: string[];
  totalChapters: number;
  wordCount: number;
  abstract?: string;
  introduction?: string;
  literatureReview?: string;
  methodology?: string;
  results?: string;
  discussion?: string;
  conclusion?: string;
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

// ============================================================
// CANONICAL RESEARCH OUTPUT — THE SINGLE SOURCE OF TRUTH
// ============================================================

/** The one and only canonical type for completed research results. */
export interface ResearchOutput {
  id?: string;
  query?: string;
  success?: boolean;
  report: ReportOutput;
  dissertation: DissertationData | null;
  synopsis: SynopsisData | null;
  progressReports: ProgressReport | null;
  debate: DebateSectionOutput;
  sources: Source[];
  trustScore: number;
  confidenceScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  executionTime: number;
  graphData: GraphData;
}

/** Frontend alias — use ResearchOutput directly. */
export type ResearchResult = ResearchOutput;

// ============================================================
// LEGACY RAW DATA (for normalizer's consumption only)
// ============================================================

export interface RawResearchData {
  query?: string;
  depth?: string;
  confidenceScore?: number;
  executionTime?: number;
  graphData?: any;

  reportResult?: {
    title?: string;
    executiveSummary?: string;
    sections?: any[];
    keyFindings?: any[];
    detailedAnalysis?: any;
    implications?: any;
    limitations?: any;
    conclusion?: string;
    references?: any[];
    markdown?: string;
    introduction?: string;
  } | null;

  dissertationResult?: any;
  synopsisResult?: any;
  progressReports?: any;

  debateResult?: {
    forPosition?: { arguments?: any[] };
    againstPosition?: { arguments?: any[] };
    judgeAnalysis?: {
      winner?: string;
      reasoning?: string;
      score?: { pro?: number; con?: number };
      keyInsights?: string[];
    };
    balancedConclusion?: string;
  } | null;

  researchResult?: {
    webResults?: any[];
    findings?: any[];
  } | null;

  factCheckResult?: {
    overallReliability?: number;
  } | null;

  contradictionResult?: {
    contradictions?: any[];
  } | null;

  trustScore?: number;
  sourceReliability?: number;
  plagiarismScore?: number;
  contradictionCount?: number;
}

// ============================================================
// STREAMING EVENT TYPES
// ============================================================

export type StreamEventType =
  | "stage"
  | "progress"
  | "sources"
  | "graph"
  | "partial_result"
  | "complete"
  | "error";

export interface StageData {
  status: AgentStatus;
  message: string;
  detail?: string;
}

export interface ProgressData {
  progress: number;
}

export interface SourcesData {
  count: number;
  detail?: string;
}

export interface StreamEvent {
  type: StreamEventType;
  data: StageData | ProgressData | SourcesData | GraphData | ResearchOutput | { message: string };
}

// ============================================================
// ERROR / VALIDATION TYPES
// ============================================================

export interface ValidationError {
  field: string;
  message: string;
  severity: "error";
}

export interface ValidationWarning {
  field: string;
  message: string;
  severity: "warning";
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

// ============================================================
// PLUGIN TYPES
// ============================================================

export interface PlagiarismResult {
  plagiarismScore: number;
  flaggedSections: FlaggedSection[];
  needsRewrite: boolean;
}

export interface FlaggedSection {
  text: string;
  startIndex: number;
  endIndex: number;
  similarity: number;
  matchedSource?: string;
}

export interface TrustScoreResult {
  trustScore: number;
  sourceReliability: number;
  sourceCount: number;
  contradictionCount: number;
  factors: TrustFactor[];
  reliability: ReliabilityLevel;
}

export interface TrustFactor {
  name: string;
  score: number;
  weight: number;
  description: string;
}

export interface Plugin {
  name: string;
  purpose?: string;
  execute(context: PluginContext): Promise<PluginResult>;
}

export interface PluginContext {
  query: string;
  depth: string;
  input?: unknown;
  output?: unknown;
  metadata?: Record<string, unknown>;
}

export interface PluginResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: Record<string, unknown>;
}

// ============================================================
// STATUS STEP FOR UI
// ============================================================

export interface StatusStep {
  key: AgentStatus;
  label: string;
}

// ============================================================
// ZOD SCHEMAS — Runtime validation
// ============================================================

export const SourceSchema = z.object({
  title: z.string().default(""),
  url: z.string().default(""),
  snippet: z.string().optional().default(""),
});

export const ReportSchema = z.object({
  title: z.string().default(""),
  executiveSummary: z.string().default(""),
  introduction: z.string().default(""),
  keyFindings: z.array(z.string()).default([]),
  detailedAnalysis: z.string().default(""),
  implications: z.string().default(""),
  limitations: z.string().default(""),
  conclusion: z.string().default(""),
  references: z.array(z.string()).default([]),
  markdown: z.string().default(""),
  sections: z.array(z.object({
    heading: z.string(),
    content: z.string(),
  })).default([]),
});

const DebateArgSchema = z.object({
  claim: z.string().default(""),
  evidence: z.string().default(""),
  source: z.string().optional(),
});

const DebateJudgeSchema = z.object({
  winner: z.enum(["pro", "con", "neutral"]).default("neutral"),
  verdict: z.string().default(""),
  reasoning: z.string().default(""),
  confidence: z.number().default(0),
  score: z.object({ pro: z.number().default(0), con: z.number().default(0) }),
  keyInsights: z.array(z.string()).default([]),
});

const DebateSectionSchema = z.object({
  pro: z.array(DebateArgSchema).default([]),
  con: z.array(DebateArgSchema).default([]),
  judge: DebateJudgeSchema,
  balancedConclusion: z.string().default(""),
});

export const GraphDataSchema = z.object({
  nodes: z.array(z.any()).default([]),
  edges: z.array(z.any()).default([]),
});

export const ResearchOutputSchema = z.object({
  query: z.string().optional(),
  success: z.boolean().optional(),
  report: ReportSchema,
  dissertation: z.any().nullable().optional(),
  synopsis: z.any().nullable().optional(),
  progressReports: z.any().nullable().optional(),
  debate: DebateSectionSchema,
  sources: z.array(SourceSchema).default([]),
  trustScore: z.number().default(0),
  confidenceScore: z.number().default(0),
  plagiarismScore: z.number().default(0),
  sourceReliability: z.number().default(0),
  contradictionCount: z.number().default(0),
  executionTime: z.number().default(0),
  graphData: GraphDataSchema,
});

// ============================================================
// VALIDATION HELPERS
// ============================================================

function toSafeNumber(val: unknown, fallback = 0): number {
  if (typeof val === "number" && !isNaN(val)) return val;
  const num = Number(val);
  return isNaN(num) ? fallback : num;
}

export function isValidResearchOutput(output: unknown): output is ResearchOutput {
  try {
    const result = ResearchOutputSchema.safeParse(output);
    return result.success;
  } catch {
    return false;
  }
}

export function mapLegacyDebate(debateResult: any): any {
  const pro = debateResult.forPosition?.arguments || debateResult.pro || [];
  const con = debateResult.againstPosition?.arguments || debateResult.con || [];
  const judge = debateResult.judgeAnalysis || debateResult.judge || {};
  const winner = judge.winner === "tie" ? "neutral" : judge.winner || "neutral";
  const score = judge.score || { pro: 0, con: 0 };
  const confidence = Math.round(((score.pro || 0) + (score.con || 0)) / 2);
  const balancedConclusion = debateResult.balancedConclusion || "";

  return {
    pro: Array.isArray(pro) ? pro.map((a: any) => ({
      claim: a.claim || a.argument || "",
      evidence: a.evidence || a.support || "",
      source: a.source || (Array.isArray(a.sources) ? a.sources[0] : undefined),
    })) : [],
    con: Array.isArray(con) ? con.map((a: any) => ({
      claim: a.claim || a.argument || "",
      evidence: a.evidence || a.support || "",
      source: a.source || (Array.isArray(a.sources) ? a.sources[0] : undefined),
    })) : [],
    judge: {
      winner,
      verdict: judge.reasoning || judge.verdict || "",
      reasoning: judge.reasoning || "",
      confidence,
      score: { pro: toSafeNumber(score.pro, 0), con: toSafeNumber(score.con, 0) },
      keyInsights: Array.isArray(judge.keyInsights) ? judge.keyInsights : [],
    },
    balancedConclusion,
  };
}

export function validateResearchOutput(data: unknown): {
  valid: boolean;
  data: ResearchOutput;
  errors: string[];
  corrections: string[];
} {
  const result = ResearchOutputSchema.safeParse(data);
  if (result.success) {
    return { valid: true, data: result.data as ResearchOutput, errors: [], corrections: [] };
  }

  const corrections: string[] = [];
  const corrected = createDefaultResearchOutput();

  if (data && typeof data === "object") {
    const input = data as Record<string, unknown>;
    if (input.report && typeof input.report === "object") {
      const reportResult = ReportSchema.safeParse(input.report);
      if (!reportResult.success) corrections.push("report repaired with defaults");
      corrected.report = reportResult.success ? reportResult.data as any : corrected.report;
    } else if (input.reportResult && typeof input.reportResult === "object") {
      const reportResult = ReportSchema.safeParse(input.reportResult);
      if (!reportResult.success) corrections.push("reportResult repaired with defaults");
      corrected.report = reportResult.success ? reportResult.data as any : corrected.report;
    } else {
      corrections.push("report missing, using defaults");
    }

    if (input.debate && typeof input.debate === "object") {
      const debateResult = DebateSectionSchema.safeParse(input.debate);
      if (!debateResult.success) corrections.push("debate repaired");
      corrected.debate = debateResult.success ? debateResult.data as any : corrected.debate;
    } else if (input.debateResult && typeof input.debateResult === "object") {
      const mapped = mapLegacyDebate(input.debateResult as any);
      const debateResult = DebateSectionSchema.safeParse(mapped);
      if (!debateResult.success) corrections.push("debateResult repaired");
      corrected.debate = debateResult.success ? debateResult.data as any : corrected.debate;
    } else {
      corrections.push("debate missing, using defaults");
    }

    if (input.sources) {
      if (Array.isArray(input.sources)) {
        const mappedSources = input.sources.map((s: any) => {
          if (typeof s === "string") return { title: s, url: s, snippet: "" };
          return SourceSchema.parse(s);
        });
        corrected.sources = mappedSources;
      }
    }

    corrected.trustScore = toSafeNumber(input.trustScore);
    corrected.confidenceScore = toSafeNumber(input.confidenceScore);
    corrected.plagiarismScore = toSafeNumber(input.plagiarismScore);
    corrected.sourceReliability = toSafeNumber(input.sourceReliability);
    corrected.contradictionCount = toSafeNumber(input.contradictionCount);
    corrected.executionTime = toSafeNumber(input.executionTime);
    corrected.query = typeof input.query === "string" ? input.query : undefined;
    corrected.success = typeof input.success === "boolean" ? input.success : undefined;

    if (input.graphData && typeof input.graphData === "object") {
      const gd = input.graphData as Record<string, unknown>;
      corrected.graphData = {
        nodes: Array.isArray(gd.nodes) ? gd.nodes : [],
        edges: Array.isArray(gd.edges) ? gd.edges : [],
      };
    }

    if (input.dissertation !== undefined) corrected.dissertation = input.dissertation as any;
    if (input.synopsis !== undefined) corrected.synopsis = input.synopsis as any;
    if (input.progressReports !== undefined) corrected.progressReports = input.progressReports as any;
  } else {
    corrections.push("input was null/undefined, using defaults");
  }

  return { valid: result.success, data: corrected, errors: result.error?.issues.map(i => `${i.path.join(".")}: ${i.message}`) ?? [], corrections };
}

export function createDefaultResearchOutput(): ResearchOutput {
  return {
    report: {
      title: "",
      executiveSummary: "",
      introduction: "",
      keyFindings: [],
      detailedAnalysis: "",
      implications: "",
      limitations: "",
      conclusion: "",
      references: [],
      markdown: "",
      sections: [],
    },
    dissertation: null,
    synopsis: null,
    progressReports: null,
    debate: {
      pro: [],
      con: [],
      judge: {
        verdict: "",
        reasoning: "",
        winner: "neutral",
        score: { pro: 0, con: 0 },
        keyInsights: [],
        confidence: 0,
      },
      balancedConclusion: "",
    },
    sources: [],
    trustScore: 0,
    plagiarismScore: 0,
    confidenceScore: 0,
    sourceReliability: 0,
    contradictionCount: 0,
    executionTime: 0,
    graphData: { nodes: [], edges: [] },
  };
}

export function createDefaultDebateOutput(): DebateOutput {
  return {
    pro: [],
    con: [],
    judge: {
      verdict: "",
      reasoning: "",
      winner: "neutral",
      score: { pro: 0, con: 0 },
      keyInsights: [],
      confidence: 0,
    },
    balancedConclusion: "",
    timestamp: new Date().toISOString(),
  };
}

/** Convert canonical ResearchOutput to frontend-facing ResearchResult (identity — types are unified). */
export function toResearchResult(output: ResearchOutput): ResearchResult {
  return output;
}
