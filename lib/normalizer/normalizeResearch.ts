import { ResearchOutputSchema, validateResearchOutput, createDefaultResearchOutput } from "@/lib/types/schema";
import type { ResearchOutput, RawResearchData, Source } from "@/lib/types/schema";

// ============================================================
// SAFE PARSING HELPERS
// ============================================================

function safeParse(value: unknown): unknown {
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

function looksLikeJSON(str: string): boolean {
  const trimmed = str.trim();
  return (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
         (trimmed.startsWith("{") && trimmed.endsWith("}"));
}

function safeNumber(val: unknown, fallback = 0): number {
  if (typeof val === "number" && !isNaN(val)) return val;
  const num = Number(val);
  return isNaN(num) ? fallback : num;
}

function safeString(val: unknown, fallback = ""): string {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  return fallback;
}

function cleanArray(arr: unknown[]): unknown[] {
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

function ensureString(value: unknown, fallback: string = ""): string {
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
      if (nested.length > 0) parts.push(nested);
    } else {
      parts.push(`${readableKey}: ${String(val)}`);
    }
  }
  return parts.join("\n");
}

function cleanTitle(title: string): string {
  let cleaned = title.trim();
  cleaned = cleaned.replace(/^"\s*:\s*"/, "");
  cleaned = cleaned.replace(/^"?\s*:\s*/, "");
  cleaned = cleaned.replace(/",?\s*$/, "").replace(/"\s*$/, "").replace(/,\s*$/, "");
  return cleaned.trim();
}

// ============================================================
// NORMALIZERS
// ============================================================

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
        if (typeof finding === "string" && finding.trim().length > 0) return finding.trim();
        return null;
      }
      return null;
    })
    .filter((f): f is string => f !== null);
}

function normalizeSources(webResults: unknown): Source[] {
  if (!Array.isArray(webResults)) return [];
  return webResults.slice(0, 20).map((s: any) => {
    if (typeof s === "string") {
      return { title: s, url: s, snippet: "" };
    }
    return {
      title: ensureString(s.title || s.name || s.heading || s.linkText, ""),
      url: ensureString(s.url || s.link || s.href || s.source || "", ""),
      snippet: ensureString(s.snippet || s.description || s.content || s.summary || s.text, ""),
    };
  }).filter((s: Source) => s.title || s.url);
}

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

function normalizeReport(reportResult: RawResearchData["reportResult"]): ResearchOutput["report"] {
  if (!reportResult) {
    return {
      title: "", executiveSummary: "", introduction: "", keyFindings: [],
      detailedAnalysis: "", implications: "", limitations: "", conclusion: "",
      references: [], markdown: "", sections: [],
    };
  }

  const keyFindings = normalizeKeyFindings(reportResult.keyFindings || []);
  const fields = ["executiveSummary", "detailedAnalysis", "implications", "limitations", "conclusion", "introduction"] as const;
  const normalized: Record<string, string> = {};

  for (const field of fields) {
    let val = ensureString((reportResult as any)[field]);
    if (val && looksLikeJSON(val)) {
      const parsed = safeParse(val);
      val = ensureString(parsed);
    }
    normalized[field] = val;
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
  ).filter((r: unknown): r is string => typeof r === "string" && r.length > 0);

  const existingSections = normalizeSectionsArray(reportResult.sections || []);
  const builtSections: { heading: string; content: string }[] = [];

  if (keyFindings.length > 0) {
    builtSections.push({ heading: "Key Findings", content: keyFindings.join("\n") });
  }
  if (normalized.detailedAnalysis.length > 0) {
    builtSections.push({ heading: "Detailed Analysis", content: normalized.detailedAnalysis });
  }
  if (normalized.implications.length > 0) {
    builtSections.push({ heading: "Implications", content: normalized.implications });
  }
  if (normalized.limitations.length > 0) {
    builtSections.push({ heading: "Limitations", content: normalized.limitations });
  }
  if (normalized.conclusion.length > 0) {
    builtSections.push({ heading: "Conclusion", content: normalized.conclusion });
  }

  const sections = existingSections.length > 0 ? existingSections : builtSections;

  console.log("[Normalizer] Report normalized:", {
    hasTitle: !!ensureString(reportResult.title),
    keyFindingsCount: keyFindings.length,
    sectionsCount: sections.length,
  });

  return {
    title: ensureString(reportResult.title, ""),
    executiveSummary: normalized.executiveSummary,
    introduction: normalized.introduction,
    keyFindings,
    detailedAnalysis: normalized.detailedAnalysis,
    implications: normalized.implications,
    limitations: normalized.limitations,
    conclusion: normalized.conclusion,
    references,
    markdown: ensureString(reportResult.markdown),
    sections,
  };
}

function normalizeDebate(debateResult: RawResearchData["debateResult"]): ResearchOutput["debate"] {
  if (!debateResult) {
    return {
      pro: [], con: [],
      judge: { winner: "neutral", verdict: "", reasoning: "", confidence: 0, score: { pro: 0, con: 0 }, keyInsights: [] },
      balancedConclusion: "",
    };
  }

  const extractArguments = (args: unknown[] = []) => {
    return cleanArray(args)
      .slice(0, 10)
      .map((arg: any) => ({
        claim: ensureString(arg.claim || arg.argument || arg.point || arg.text, ""),
        evidence: ensureString(arg.evidence || arg.support || arg.reasoning, ""),
        source: arg.source
          ? ensureString(arg.source)
          : Array.isArray(arg.sources) && arg.sources.length > 0
            ? ensureString(arg.sources[0])
            : undefined,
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

  const keyInsights = cleanArray(
    (debateResult.judgeAnalysis?.keyInsights || []).map((i: unknown) => ensureString(i))
  ).filter((i: unknown): i is string => typeof i === "string");

  const balancedConclusion = safeString((debateResult as any).balancedConclusion, "");

  console.log("[Normalizer] Debate normalized:", { proCount: pro.length, conCount: con.length, winner, keyInsightsCount: keyInsights.length, hasBalancedConclusion: !!balancedConclusion });

  return {
    pro, con,
    judge: {
      winner: winner as "pro" | "con" | "neutral",
      verdict: ensureString(debateResult.judgeAnalysis?.reasoning),
      reasoning: ensureString(debateResult.judgeAnalysis?.reasoning),
      confidence,
      score: { pro: safeNumber(judgeScore.pro, 0), con: safeNumber(judgeScore.con, 0) },
      keyInsights,
    },
    balancedConclusion,
  };
}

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
    totalChapters: safeNumber(obj.totalChapters, 0),
    wordCount: safeNumber(obj.wordCount, 0),
  };
}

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
      : item.challenges ? [ensureString(item.challenges)] : [],
    overallProgress: safeNumber(item.overallProgress, 0),
  });

  if (typeof progressReports === "object") {
    const obj = progressReports as Record<string, unknown>;
    if (Array.isArray(obj.reports) || obj.totalProgress !== undefined) {
      return {
        reports: Array.isArray(obj.reports) ? obj.reports.map(normalizeReportItem) : [],
        totalProgress: safeNumber(obj.totalProgress, 0),
        currentPhase: typeof obj.currentPhase === "string" ? obj.currentPhase : "",
        estimatedCompletion: typeof obj.estimatedCompletion === "string" ? obj.estimatedCompletion : "",
      };
    }
  }
  const arr = Array.isArray(progressReports) ? progressReports : [];
  return { reports: arr.map(normalizeReportItem), totalProgress: 0, currentPhase: "", estimatedCompletion: "" };
}

// ============================================================
// DERIVED METRICS
// ============================================================

function calculateConfidenceScore(params: {
  trustScore: number;
  sourceReliability: number;
  plagiarismScore: number;
}): number {
  const { trustScore, sourceReliability, plagiarismScore } = params;
  const score = 0.5 * (trustScore || 0) + 0.3 * (sourceReliability || 0) + 0.2 * (100 - (plagiarismScore || 0));
  return Math.max(0, Math.min(100, Math.round(score)));
}

// ============================================================
// MAIN ENTRY POINT
// ============================================================

export function normalizeResearch(raw: RawResearchData | null | undefined): ResearchOutput {
  const corrections: string[] = [];

  console.log("[Normalizer] Input received:", {
    hasRaw: !!raw,
    hasReportResult: !!raw?.reportResult,
    hasDebateResult: !!raw?.debateResult,
    hasWebResults: !!raw?.researchResult?.webResults,
  });

  if (!raw) {
    console.warn("[Normalizer] Null/undefined input, returning defaults");
    return createDefaultResearchOutput();
  }

  // --- Normalize each section ---
  const report = normalizeReport(raw.reportResult);
  const debate = normalizeDebate(raw.debateResult);
  const sources = normalizeSources(raw.researchResult?.webResults);
  const dissertation = normalizeDissertation(raw.dissertationResult);
  const synopsis = normalizeSynopsis(raw.synopsisResult);
  const progressReports = normalizeProgressReports(raw.progressReports);

  // --- Derive scores with fallback chain ---
  const trustScore = raw.trustScore ?? (raw as any).factCheckResult?.overallReliability ?? 0;
  if (!raw.trustScore && (raw as any).factCheckResult?.overallReliability) {
    corrections.push("trustScore derived from factCheckResult.overallReliability");
  }

  const plagiarismScore = raw.plagiarismScore ?? (raw as any).reportResult?.originalityScore ?? 0;
  if (!raw.plagiarismScore && (raw as any).reportResult?.originalityScore) {
    corrections.push("plagiarismScore derived from reportResult.originalityScore");
  }

  const sourceReliability = raw.sourceReliability ?? (raw as any).factCheckResult?.overallReliability ?? 0;

  const contradictionCount = raw.contradictionCount ?? (Array.isArray((raw as any).contradictionResult?.contradictions)
    ? (raw as any).contradictionResult.contradictions.length
    : 0);
  if (raw.contradictionCount === undefined && (raw as any).contradictionResult?.contradictions) {
    corrections.push(`contradictionCount derived from contradiction array length: ${contradictionCount}`);
  }

  const confidenceScore = raw.confidenceScore ?? calculateConfidenceScore({ trustScore, sourceReliability, plagiarismScore });

  // --- Build output ---
  const normalized: ResearchOutput = {
    report,
    dissertation,
    synopsis,
    progressReports,
    debate,
    sources,
    trustScore: safeNumber(trustScore, 0),
    confidenceScore: safeNumber(confidenceScore, 0),
    plagiarismScore: safeNumber(plagiarismScore, 0),
    sourceReliability: safeNumber(sourceReliability, 0),
    contradictionCount: safeNumber(contradictionCount, 0),
    executionTime: safeNumber(raw.executionTime, 0),
    graphData: raw.graphData || { nodes: [], edges: [] },
  };

  // --- Validate with Zod ---
  const validation = validateResearchOutput(normalized);

  if (!validation.valid) {
    console.warn("[Normalizer] Zod validation found issues:", validation.errors);
    console.log("[Normalizer] Returning corrected output from validateResearchOutput");
    return validation.data;
  }

  if (validation.corrections.length > 0) {
    console.warn("[Normalizer] Corrections applied:", validation.corrections);
  }

  console.log("[Normalizer] Output ready:", {
    hasReport: !!report.title,
    debateProCount: debate.pro.length,
    debateConCount: debate.con.length,
    sourcesCount: sources.length,
    trustScore: normalized.trustScore,
    confidenceScore: normalized.confidenceScore,
  });

  return validation.data;
}

export function createDefaultOutput(): ResearchOutput {
  return createDefaultResearchOutput();
}

export function toFlatSources(normalized: ResearchOutput): string[] {
  return normalized.sources.map(s => s.title || s.url).filter(s => s.length > 0);
}

export function validateNormalized(output: ResearchOutput): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  if (!output.report) issues.push("Missing report object");
  else {
    if (!Array.isArray(output.report.keyFindings)) issues.push("report.keyFindings is not an array");
    if (typeof output.report.detailedAnalysis !== "string") issues.push("report.detailedAnalysis is not a string");
  }
  if (!output.sources || !Array.isArray(output.sources)) issues.push("sources is not an array");
  return { valid: issues.length === 0, issues };
}
