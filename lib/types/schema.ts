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
  report: {
    title: string;
    executiveSummary: string;
    introduction?: string;
    keyFindings: string[];
    detailedAnalysis: string;
    implications: string;
    limitations: string;
    conclusion: string;
    references: string[];
    markdown: string;
    sections: any[];
  };

  dissertation?: any;
  synopsis?: any;
  progressReports?: any;

  debate: {
    pro: { claim: string; evidence: string }[];
    con: { claim: string; evidence: string }[];
    judge: {
      winner: string;
      verdict: string;
      reasoning: string;
      confidence: number;
      score: { pro: number; con: number };
      keyInsights: string[];
    };
  };

  sources: {
    title: string;
    url: string;
    snippet?: string;
  }[];

  trustScore: number;
  confidenceScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;

  executionTime: number;

  graphData: {
    nodes: any[];
    edges: any[];
  };
}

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
  };
  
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
  };
  
  researchResult?: {
    webResults?: any[];
    findings?: any[];
  };
  
  factCheckResult?: {
    overallReliability?: number;
  };
  
  contradictionResult?: {
    contradictions?: any[];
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
    report: {
      title: "",
      executiveSummary: "",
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
    },
    balancedConclusion: "",
    timestamp: new Date().toISOString(),
  };
}