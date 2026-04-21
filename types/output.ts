export interface Section {
  title: string;
  content: string;
}

export interface Source {
  id: number;
  title: string;
  url?: string;
  authors?: string[];
  year?: number;
  reliability?: number;
}

export interface Argument {
  claim: string;
  evidence: string;
  source?: string;
}

export interface JudgeVerdict {
  verdict: string;
  reasoning: string;
  winner: "pro" | "con" | "neutral";
  score: {
    pro: number;
    con: number;
  };
  keyInsights: string[];
}

export interface DebateOutput {
  pro: Argument[];
  con: Argument[];
  judge: JudgeVerdict;
  balancedConclusion: string;
  timestamp: string;
}

export interface ResearchOutput {
  title: string;
  summary: string;
  sections: Section[];
  sources: Source[];
  trustScore: number;
  plagiarismScore: number;
  confidenceScore: number;
  keyFindings: string[];
  limitations?: string;
  implications?: string;
  conclusion?: string;
  debate?: DebateOutput;
}

export interface FlaggedSection {
  text: string;
  startIndex: number;
  endIndex: number;
  similarity: number;
  matchedSource?: string;
}

export interface PlagiarismOutput {
  plagiarismScore: number;
  semanticScore: number;
  lexicalScore: number;
  citationCoverage: number;
  flaggedSections: FlaggedSection[];
  needsRewrite: boolean;
}

export interface TrustScoreOutput {
  trustScore: number;
  reliability: "low" | "medium" | "high";
  factors: Array<{
    name: string;
    score: number;
    description: string;
  }>;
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

export function serializeOutput(output: unknown): string {
  if (output === null || output === undefined) {
    return "";
  }

  if (typeof output === "string") {
    return output;
  }

  if (typeof output === "number" || typeof output === "boolean") {
    return String(output);
  }

  if (Array.isArray(output)) {
    return output.map(serializeOutput).filter(Boolean).join("\n\n");
  }

  if (typeof output === "object") {
    const sanitized = sanitizeForSerialization(output as Record<string, unknown>);
    return JSON.stringify(sanitized, null, 2);
  }

  return String(output);
}

function sanitizeForSerialization(obj: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (value === null || value === undefined) {
      continue;
    }

    const safeKey = key.replace(/[^a-zA-Z0-9_]/g, "_");

    if (typeof value === "string") {
      sanitized[safeKey] = value
        .replace(/\[object Object\]/g, "{}")
        .replace(/\[object Array\]/g, "[]")
        .replace(/undefined/g, "")
        .replace(/null(?!\w)/g, "");
      continue;
    }

    if (typeof value === "number" || typeof value === "boolean") {
      sanitized[safeKey] = value;
      continue;
    }

    if (Array.isArray(value)) {
      sanitized[safeKey] = value
        .map((item) => {
          if (typeof item === "string") {
            return item
              .replace(/\[object Object\]/g, "{}")
              .replace(/\[object Array\]/g, "[]");
          }
          if (typeof item === "object" && item !== null) {
            return sanitizeForSerialization(item as Record<string, unknown>);
          }
          return item;
        })
        .filter((item) => item !== null && item !== undefined && item !== "");
      continue;
    }

    if (typeof value === "object") {
      sanitized[safeKey] = sanitizeForSerialization(value as Record<string, unknown>);
      continue;
    }

    sanitized[safeKey] = value;
  }

  return sanitized;
}

export function isValidSection(section: unknown): section is Section {
  return (
    section !== null &&
    typeof section === "object" &&
    typeof (section as Section).title === "string" &&
    typeof (section as Section).content === "string"
  );
}

export function isValidSource(source: unknown): source is Source {
  return (
    source !== null &&
    typeof source === "object" &&
    (typeof (source as Source).title === "string" || typeof (source as Source).url === "string")
  );
}

export function isValidResearchOutput(output: unknown): output is ResearchOutput {
  if (!output || typeof output !== "object") return false;
  const r = output as Record<string, unknown>;
  return (
    typeof r.title === "string" &&
    typeof r.summary === "string" &&
    Array.isArray(r.sections) &&
    Array.isArray(r.sources)
  );
}

export function createSafeOutput(output: Partial<ResearchOutput>): ResearchOutput {
  return {
    title: output.title || "",
    summary: output.summary || "",
    sections: Array.isArray(output.sections) ? output.sections : [],
    sources: Array.isArray(output.sources) ? output.sources : [],
    trustScore: output.trustScore || 0,
    plagiarismScore: output.plagiarismScore || 0,
    confidenceScore: output.confidenceScore || 0,
    keyFindings: Array.isArray(output.keyFindings) ? output.keyFindings : [],
    limitations: output.limitations || "",
    implications: output.implications || "",
    conclusion: output.conclusion || "",
    debate: output.debate,
  };
}