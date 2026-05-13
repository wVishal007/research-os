/**
 * OUTPUT TYPES — Backward-compatibility layer.
 * All new code should import from @/lib/types/schema directly.
 */

import type { ResearchOutput as CanonicalOutput } from "@/lib/types/schema";

// Re-export canonical types for convenience
export type {
  ResearchOutput,
  DebateOutput,
  Source,
  Argument,
  JudgeVerdict,
  TrustScoreResult,
  PlagiarismResult,
  FlaggedSection,
} from "@/lib/types/schema";

export function createSafeOutput(output: Partial<CanonicalOutput>): CanonicalOutput {
  return {
    report: output.report || {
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
    debate: output.debate || {
      pro: [],
      con: [],
      judge: { winner: "neutral", verdict: "", reasoning: "", confidence: 0, score: { pro: 0, con: 0 }, keyInsights: [] },
      balancedConclusion: "",
    },
    dissertation: output.dissertation ?? null,
    synopsis: output.synopsis ?? null,
    progressReports: output.progressReports ?? null,
    sources: Array.isArray(output.sources) ? output.sources : [],
    trustScore: output.trustScore || 0,
    plagiarismScore: output.plagiarismScore || 0,
    confidenceScore: output.confidenceScore || 0,
    sourceReliability: output.sourceReliability || 0,
    contradictionCount: output.contradictionCount || 0,
    executionTime: output.executionTime || 0,
    graphData: output.graphData || { nodes: [], edges: [] },
  };
}

export function isValidResearchOutput(output: unknown): output is CanonicalOutput {
  if (!output || typeof output !== "object") return false;
  const r = output as Record<string, unknown>;
  return typeof r.report === "object" && r.report !== null;
}

export function serializeOutput(output: unknown): string {
  if (output === null || output === undefined) return "";
  if (typeof output === "string") return output;
  if (typeof output === "number" || typeof output === "boolean") return String(output);
  if (Array.isArray(output)) return output.map(serializeOutput).filter(Boolean).join("\n\n");
  if (typeof output === "object") {
    try {
      return JSON.stringify(output, null, 2);
    } catch {
      return String(output);
    }
  }
  return String(output);
}

export interface Section {
  title: string;
  content: string;
}

export function isValidSection(section: unknown): section is Section {
  return section !== null && typeof section === "object" && typeof (section as Section).title === "string" && typeof (section as Section).content === "string";
}

export function isValidSource(source: unknown): boolean {
  return source !== null && typeof source === "object" && (typeof (source as any).title === "string" || typeof (source as any).url === "string");
}

export interface PipelineMetadata {
  query: string;
  depth: string;
  executionTime: number;
  timestamp: string;
  pluginsRun: string[];
  validationPassed: boolean;
}

export interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: PipelineMetadata;
}
