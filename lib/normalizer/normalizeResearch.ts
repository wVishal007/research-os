import { ResearchOutput, RawResearchData } from "@/lib/types/schema";

/**
 * Safe JSON parser - tries to parse a value that might be a JSON string or already parsed
 */
export function safeParse(value: unknown): unknown {
  if (value === null || value === undefined) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

/**
 * Checks if a string looks like a JSON array or object
 */
function looksLikeJSON(str: string): boolean {
  const trimmed = str.trim();
  return (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
         (trimmed.startsWith("{") && trimmed.endsWith("}"));
}

/**
 * Cleans an array by removing empty, null, undefined, or whitespace-only values
 */
export function cleanArray(arr: unknown[]): unknown[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter(item => item !== null && item !== undefined)
    .map(item => {
      if (typeof item === "string") {
        const trimmed = item.trim();
        return trimmed.length > 0 ? trimmed : null;
      }
      return item;
    })
    .filter(item => item !== null);
}

/**
 * Ensures a value is a string, converting objects/arrays to readable text
 */
export function ensureString(value: unknown, fallback: string = ""): string {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.length === 0) return fallback;
    
    if (looksLikeJSON(trimmed)) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.filter((item: any) => item && typeof item === "string" && item.trim().length > 0).join("\n");
        }
        if (typeof parsed === "object" && parsed !== null) {
          return extractTextFromObject(parsed);
        }
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }
  if (Array.isArray(value)) {
    const cleaned = cleanArray(value);
    if (cleaned.length === 0) return fallback;
    return cleaned.map(item => ensureString(item)).filter(s => s.length > 0).join("\n");
  }
  if (typeof value === "object") {
    return extractTextFromObject(value as Record<string, unknown>);
  }
  return String(value) || fallback;
}

/**
 * Extracts readable text from an object (handles nested structures)
 */
function extractTextFromObject(obj: Record<string, unknown>): string {
  const parts: string[] = [];
  
  for (const [key, val] of Object.entries(obj)) {
    if (val === null || val === undefined) continue;
    
    const readableKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    
    if (typeof val === "string" && val.trim().length > 0) {
      parts.push(`${readableKey}: ${val.trim()}`);
    } else if (Array.isArray(val)) {
      const cleaned = cleanArray(val.map(v => typeof v === "string" ? v.trim() : v));
      if (cleaned.length > 0) {
        parts.push(`${readableKey}: ${cleaned.join(", ")}`);
      }
    } else if (typeof val === "object") {
      const nested = extractTextFromObject(val as Record<string, unknown>);
      if (nested.length > 0) {
        parts.push(nested);
      }
    } else {
      parts.push(`${readableKey}: ${String(val)}`);
    }
  }
  
  return parts.join("\n");
}

/**
 * Normalizes key findings - removes empty strings and validates
 */
function normalizeKeyFindings(findings: unknown[]): string[] {
  if (!Array.isArray(findings)) return [];
  
  return findings
    .map(f => {
      if (f === null || f === undefined) return null;
      if (typeof f === "string") {
        const trimmed = f.trim();
        return trimmed.length > 0 ? trimmed : null;
      }
      if (typeof f === "object") {
        const obj = f as Record<string, unknown>;
        const finding = obj.finding || obj.text || obj.content || obj.description || obj.point || obj.item;
        if (typeof finding === "string" && finding.trim().length > 0) {
          return finding.trim();
        }
        return null;
      }
      return null;
    })
    .filter((f): f is string => f !== null);
}

/**
 * Normalizes source entries to consistent format
 */
function normalizeSources(webResults: unknown): ResearchOutput["sources"] {
  const results = Array.isArray(webResults) ? webResults : [];
  
  return results.slice(0, 20).map((s: any) => {
    const title = ensureString(s?.title || s?.name || s?.heading || s?.linkText, "");
    const url = ensureString(s?.url || s?.link || s?.href || s?.source || "", "");
    const snippet = ensureString(s?.snippet || s?.description || s?.content || s?.summary || s?.text, "");
    
    return { title, url, snippet };
  }).filter((s: any) => s.title || s.url);
}

/**
 * Normalizes sections array - ensures content is plain text, not JSON
 */
function normalizeSectionsArray(sections: unknown[]): { heading: string; content: string }[] {
  if (!Array.isArray(sections)) return [];
  
  return sections
    .map(section => {
      if (!section) return null;
      
      const obj = section as Record<string, unknown>;
      let heading = ensureString(obj.heading || obj.title || obj.name, "");
      let content = ensureString(obj.content || obj.text || obj.body || obj.main, "");
      
      if (!heading && !content) return null;
      if (!heading) heading = "Section";
      
      return { heading, content };
    })
    .filter((s): s is { heading: string; content: string } => s !== null);
}

/**
 * Normalizes a single report result with all defensive parsing
 */
function normalizeReport(reportResult: RawResearchData["reportResult"]): ResearchOutput["report"] {
  const defaultReport = {
    title: "",
    executiveSummary: "",
    introduction: "",
    keyFindings: [] as string[],
    detailedAnalysis: "",
    implications: "",
    limitations: "",
    conclusion: "",
    references: [] as string[],
    markdown: "",
    sections: [] as { heading: string; content: string }[],
  };
  
  if (!reportResult) return defaultReport;
  
  const keyFindings = normalizeKeyFindings(reportResult.keyFindings || []);
  
  let executiveSummary = ensureString(reportResult.executiveSummary);
  if (executiveSummary && looksLikeJSON(executiveSummary)) {
    const parsed = safeParse(executiveSummary);
    executiveSummary = ensureString(parsed);
  }
  
  let detailedAnalysis = ensureString(reportResult.detailedAnalysis);
  if (detailedAnalysis && looksLikeJSON(detailedAnalysis)) {
    const parsed = safeParse(detailedAnalysis);
    detailedAnalysis = ensureString(parsed);
  }
  
  let implications = ensureString(reportResult.implications);
  if (implications && looksLikeJSON(implications)) {
    const parsed = safeParse(implications);
    implications = ensureString(parsed);
  }
  
  let limitations = ensureString(reportResult.limitations);
  if (limitations && looksLikeJSON(limitations)) {
    const parsed = safeParse(limitations);
    limitations = ensureString(parsed);
  }
  
  let conclusion = ensureString(reportResult.conclusion);
  if (conclusion && looksLikeJSON(conclusion)) {
    const parsed = safeParse(conclusion);
    conclusion = ensureString(parsed);
  }
  
  const references = cleanArray(
    (reportResult.references || []).map((r: any) => {
      if (typeof r === "string") return r.trim();
      if (typeof r === "object" && r !== null) {
        return (r as Record<string, unknown>).title || 
               (r as Record<string, unknown>).name || 
               (r as Record<string, unknown>).url || 
               (r as Record<string, unknown>).citation || "";
      }
      return String(r);
    })
  ).filter((r: unknown) => typeof r === "string" && r.length > 0) as string[];
  
  const existingSections = normalizeSectionsArray(reportResult.sections || []);
  
  const builtSections: { heading: string; content: string }[] = [];
  if (keyFindings.length > 0) {
    builtSections.push({
      heading: "Key Findings",
      content: keyFindings.join("\n"),
    });
  }
  if (detailedAnalysis.length > 0) {
    builtSections.push({ heading: "Detailed Analysis", content: detailedAnalysis });
  }
  if (implications.length > 0) {
    builtSections.push({ heading: "Implications", content: implications });
  }
  if (limitations.length > 0) {
    builtSections.push({ heading: "Limitations", content: limitations });
  }
  if (conclusion.length > 0) {
    builtSections.push({ heading: "Conclusion", content: conclusion });
  }
  
  const sections = existingSections.length > 0 ? existingSections : builtSections;
  
  return {
    title: ensureString(reportResult.title, ""),
    executiveSummary,
    introduction: ensureString((reportResult as any).introduction),
    keyFindings,
    detailedAnalysis,
    implications,
    limitations,
    conclusion,
    references,
    markdown: ensureString(reportResult.markdown),
    sections,
  };
}

/**
 * Normalizes debate results
 */
function normalizeDebate(debateResult: RawResearchData["debateResult"]): ResearchOutput["debate"] {
  const defaultDebate = {
    pro: [] as { claim: string; evidence: string; source?: string }[],
    con: [] as { claim: string; evidence: string; source?: string }[],
    judge: {
      winner: "neutral" as const,
      verdict: "",
      reasoning: "",
      confidence: 0,
      score: { pro: 0, con: 0 },
      keyInsights: [] as string[],
    },
  };
  
  if (!debateResult) return defaultDebate;
  
  const extractArguments = (args: unknown[] = []) => {
    return cleanArray(args)
      .slice(0, 10)
      .map((arg: any) => ({
        claim: ensureString(arg.claim || arg.argument || arg.point || arg.text, ""),
        evidence: ensureString(arg.evidence || arg.support || arg.reasoning, ""),
        source: arg.source ? ensureString(arg.source) : undefined,
      }))
      .filter(a => a.claim.length > 0);
  };
  
  const pro = extractArguments(debateResult.forPosition?.arguments || (debateResult as any).pro);
  const con = extractArguments(debateResult.againstPosition?.arguments || (debateResult as any).con);
  
  const judgeScore = debateResult.judgeAnalysis?.score || { pro: 0, con: 0 };
  const confidence = Math.round(((judgeScore.pro || 0) + (judgeScore.con || 0)) / 2);
  
  let winner = debateResult.judgeAnalysis?.winner || "neutral";
  if (winner === "tie") winner = "neutral";
  if (!["pro", "con", "neutral"].includes(winner)) winner = "neutral";
  
  return {
    pro,
    con,
    judge: {
      winner,
      verdict: ensureString(debateResult.judgeAnalysis?.reasoning),
      reasoning: ensureString(debateResult.judgeAnalysis?.reasoning),
      confidence,
      score: {
        pro: typeof judgeScore.pro === "number" ? judgeScore.pro : 0,
        con: typeof judgeScore.con === "number" ? judgeScore.con : 0,
      },
      keyInsights: cleanArray(
        (debateResult.judgeAnalysis?.keyInsights || []).map((i: unknown) => ensureString(i))
      ).filter((i: unknown): i is string => typeof i === "string"),
    },
  };
}

/**
 * Normalizes dissertation result
 */
/**
 * Cleans malformed synopsis titles that have JSON artifacts like `": "title""`
 */
function cleanTitle(title: string): string {
  let cleaned = title.trim();
  cleaned = cleaned.replace(/^"\s*:\s*"/, "");
  cleaned = cleaned.replace(/^"?\s*:\s*/, "");
  cleaned = cleaned.replace(/",?\s*$/, "").replace(/"\s*$/, "").replace(/,\s*$/, "");
  return cleaned.trim();
}

/**
 * Normalizes synopsis result
 */
function normalizeSynopsis(synopsis: unknown): any {
  if (!synopsis) return null;

  const obj = synopsis as Record<string, unknown>;

  let title = ensureString(obj.title, "");
  if (title) title = cleanTitle(title);

  let introduction = ensureString(obj.introduction, "");
  if (introduction) introduction = cleanTitle(introduction);

  return {
    title: title || "",
    introduction: introduction || "",
    objectives: Array.isArray(obj.objectives) ? cleanArray(obj.objectives).map((o: any) => ensureString(o)).filter(Boolean) : [],
    methodology: ensureString(obj.methodology, ""),
    chapterPlan: Array.isArray(obj.chapterPlan) ? obj.chapterPlan.map((ch: any) => ({
      chapter: ch?.chapter || "",
      title: ch?.title || "",
      description: ch?.description || "",
    })).filter((ch: any) => ch.title || ch.chapter) : [],
    expectedOutcomes: Array.isArray(obj.expectedOutcomes) ? cleanArray(obj.expectedOutcomes).map((o: any) => ensureString(o)).filter(Boolean) : [],
    references: Array.isArray(obj.references) ? cleanArray(obj.references).map((r: any) => ensureString(r)).filter((r: unknown): r is string => typeof r === "string") : [],
  };
}

function normalizeDissertation(dissertation: unknown): any {
  if (!dissertation) return null;
  
  const obj = dissertation as Record<string, unknown>;
  
  let chapters = obj.chapters;
  if (chapters && typeof chapters === "string" && looksLikeJSON(chapters)) {
    chapters = safeParse(chapters);
  }
  if (Array.isArray(chapters)) {
    chapters = chapters.map((ch: any, idx: number) => {
      const normalized = {
        title: ensureString(ch.title || ch.name || ch.heading, ""),
        content: ensureString(ch.content || ch.text || ch.body, ""),
        number: typeof ch.number === "number" ? ch.number : (typeof ch.order === "number" ? ch.order : idx + 1),
      };
      return normalized;
    }).filter((ch: any) => ch.title || ch.content);
  }
  
  return {
    title: ensureString(obj.title, ""),
    chapters: Array.isArray(chapters) ? chapters : [],
    references: Array.isArray(obj.references) 
      ? obj.references.map((r: any) => ensureString(r)).filter((r: unknown): r is string => typeof r === "string")
      : [],
    totalChapters: typeof obj.totalChapters === "number" ? obj.totalChapters : 0,
    wordCount: typeof obj.wordCount === "number" ? obj.wordCount : 0,
  };
}

/**
 * Normalizes progress reports
 */
function normalizeProgressReports(progressReports: RawResearchData["progressReports"]): any {
  if (!progressReports) return null;

  const normalizeReportItem = (item: any, idx: number) => ({
    reportNumber: item.reportNumber ?? (idx + 1),
    title: item.title || item.phase || "",
    period: item.period || item.date || "",
    status: item.status || "IN PROGRESS",
    sections: item.sections
      ? item.sections.map((s: any) => ({ heading: ensureString(s.heading, ""), content: ensureString(s.content, "") }))
      : item.progress
        ? [{ heading: "Progress", content: ensureString(item.progress) }]
        : [],
    completedTasks: Array.isArray(item.completedTasks) ? item.completedTasks.map((t: any) => ensureString(t)).filter(Boolean) : [],
    pendingTasks: Array.isArray(item.pendingTasks)
      ? item.pendingTasks.map((t: any) => ensureString(t)).filter(Boolean)
      : item.challenges
        ? [ensureString(item.challenges)]
        : [],
    overallProgress: item.overallProgress ?? 0,
  });

  if (typeof progressReports === "object") {
    const obj = progressReports as Record<string, unknown>;
    if (Array.isArray(obj.reports) || obj.totalProgress !== undefined) {
      return {
        reports: Array.isArray(obj.reports) ? obj.reports.map(normalizeReportItem) : [],
        totalProgress: typeof obj.totalProgress === "number" ? obj.totalProgress : 0,
        currentPhase: typeof obj.currentPhase === "string" ? obj.currentPhase : "",
        estimatedCompletion: typeof obj.estimatedCompletion === "string" ? obj.estimatedCompletion : "",
      };
    }
  }
  const arr = Array.isArray(progressReports) ? progressReports : [];
  return { reports: arr.map(normalizeReportItem), totalProgress: 0, currentPhase: "", estimatedCompletion: "" };
}

/**
 * Calculates overall confidence score
 */
function calculateConfidenceScore(params: {
  trustScore: number;
  sourceReliability: number;
  plagiarismScore: number;
}): number {
  const { trustScore, sourceReliability, plagiarismScore } = params;
  
  const score = 
    0.5 * (trustScore || 0) +
    0.3 * (sourceReliability || 0) +
    0.2 * (100 - (plagiarismScore || 0));
  
  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Main normalization function - ensures consistent schema across all research results
 * Treats LLM output as untrusted input
 */
export function normalizeResearch(raw: RawResearchData | null | undefined): ResearchOutput {
  if (!raw) {
    return createDefaultOutput();
  }
  
  const report = normalizeReport(raw.reportResult);
  const debate = normalizeDebate(raw.debateResult);
  const sources = normalizeSources(raw.researchResult?.webResults);
  const dissertation = normalizeDissertation(raw.dissertationResult);
  const synopsis = normalizeSynopsis(raw.synopsisResult);
  const progressReports = normalizeProgressReports(raw.progressReports);
  
  const trustScore = raw.factCheckResult?.overallReliability || 0;
  const plagiarismScore = (raw.reportResult as any)?.originalityScore || 0;
  const sourceReliability = raw.factCheckResult?.overallReliability || 0;
  const contradictionCount = Array.isArray(raw.contradictionResult?.contradictions) 
    ? raw.contradictionResult.contradictions.length 
    : 0;
  
  const confidenceScore = calculateConfidenceScore({
    trustScore,
    sourceReliability,
    plagiarismScore,
  });
  
  const normalized: ResearchOutput = {
    report,
    dissertation,
    synopsis,
    progressReports,
    debate,
    sources,
    trustScore,
    confidenceScore,
    plagiarismScore,
    sourceReliability,
    contradictionCount,
    executionTime: raw.executionTime || 0,
    graphData: raw.graphData || { nodes: [], edges: [] },
  };
  
  return normalized;
}

/**
 * Creates a default ResearchOutput with safe fallback values
 */
export function createDefaultOutput(): ResearchOutput {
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
        winner: "neutral",
        verdict: "",
        reasoning: "",
        confidence: 0,
        score: { pro: 0, con: 0 },
        keyInsights: [],
      },
    },
    sources: [],
    trustScore: 0,
    confidenceScore: 0,
    plagiarismScore: 0,
    sourceReliability: 0,
    contradictionCount: 0,
    executionTime: 0,
    graphData: { nodes: [], edges: [] },
  };
}

/**
 * Converts sources to flat array of strings
 */
export function toFlatSources(normalized: ResearchOutput): string[] {
  return normalized.sources.map(s => s.title || s.url).filter(s => s.length > 0);
}

/**
 * Validates normalized output and returns any issues
 */
export function validateNormalized(output: ResearchOutput): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  
  if (!output.report) {
    issues.push("Missing report object");
  } else {
    if (!Array.isArray(output.report.keyFindings)) {
      issues.push("report.keyFindings is not an array");
    }
    if (typeof output.report.detailedAnalysis !== "string") {
      issues.push("report.detailedAnalysis is not a string");
    }
    if (typeof output.report.implications !== "string") {
      issues.push("report.implications is not a string");
    }
  }
  
  if (!output.sources || !Array.isArray(output.sources)) {
    issues.push("sources is not an array");
  }
  
  return {
    valid: issues.length === 0,
    issues,
  };
}