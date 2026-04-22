export type ReliabilityLevel = "low" | "medium" | "high";

export interface Argument {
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
}

export interface DebateOutput {
  pro: Argument[];
  con: Argument[];
  judge: JudgeVerdict;
  balancedConclusion: string;
  timestamp: string;
}

export interface ResearchSection {
  heading: string;
  content: string;
  keyPoints?: string[];
}

export interface Source {
  url: string;
  title?: string;
  reliability?: number;
  accessedAt?: string;
}

export interface ResearchOutput {
  title: string;
  summary: string;
  sections: ResearchSection[];
  sources: Source[];
  trustScore: number;
  plagiarismScore: number;
  confidenceScore: number;
  keyFindings: string[];
  limitations?: string;
  implications?: string;
  conclusion?: string;
  metadata?: {
    query: string;
    depth: string;
    executionTime: number;
    agentsUsed: string[];
  };
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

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

export function isValidResearchOutput(output: unknown): output is ResearchOutput {
  if (!output || typeof output !== "object") return false;
  const r = output as Record<string, unknown>;
  return (
    typeof r.title === "string" &&
    typeof r.summary === "string" &&
    Array.isArray(r.sections) &&
    Array.isArray(r.sources) &&
    typeof r.trustScore === "number" &&
    typeof r.plagiarismScore === "number"
  );
}

export function createDefaultResearchOutput(): ResearchOutput {
  return {
    title: "",
    summary: "",
    sections: [],
    sources: [],
    trustScore: 0,
    plagiarismScore: 0,
    confidenceScore: 0,
    keyFindings: [],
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
    },
    balancedConclusion: "",
    timestamp: new Date().toISOString(),
  };
}