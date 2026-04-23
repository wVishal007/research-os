import { ResearchOutput, RawResearchData } from "@/lib/types/schema";

export function normalizeResearch(raw: RawResearchData | null | undefined): ResearchOutput {
  console.log("RAW:", JSON.stringify(raw, null, 2));

  if (!raw) {
    return createDefaultOutput();
  }

  const report = normalizeReport(raw.reportResult);
  const debate = normalizeDebate(raw.debateResult);
  const sources = normalizeSources(raw.researchResult?.webResults);
  const dissertation = raw.dissertationResult;
  const synopsis = raw.synopsisResult;
  const progressReports = normalizeProgressReports(raw.progressReports);

  const trustScore = raw.factCheckResult?.overallReliability || 0;
  const plagiarismScore = raw.reportResult?.originalityScore || 0;
  const sourceReliability = raw.factCheckResult?.overallReliability || 0;
  const contradictionCount = raw.contradictionResult?.contradictions?.length || 0;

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

  console.log("NORMALIZED:", JSON.stringify(normalized, null, 2));

  return normalized;
}

function normalizeReport(reportResult: RawResearchData["reportResult"]): ResearchOutput["report"] {
  if (!reportResult) {
    return { title: "", executiveSummary: "", introduction: "", keyFindings: [], detailedAnalysis: "", implications: "", limitations: "", conclusion: "", references: [], markdown: "", sections: [] };
  }

  const keyFindings = (reportResult.keyFindings || []).map((f: any) => 
    typeof f === "string" ? f : f.finding || ""
  );

  const sections = buildSections(reportResult, keyFindings);

  const parseText = (val: any) => typeof val === "string" ? val : val ? JSON.stringify(val) : "";

  return {
    title: reportResult.title || "",
    executiveSummary: reportResult.executiveSummary || "",
    introduction: reportResult.introduction || "",
    keyFindings,
    detailedAnalysis: parseText(reportResult.detailedAnalysis),
    implications: parseText(reportResult.implications),
    limitations: parseText(reportResult.limitations),
    conclusion: reportResult.conclusion || "",
    references: (reportResult.references || []).map((r: any) => typeof r === "string" ? r : r.title || r.url || ""),
    markdown: reportResult.markdown || "",
    sections,
  };
}

function buildSections(
  reportResult: RawResearchData["reportResult"],
  keyFindings: string[]
): { heading: string; content: string }[] {
  const sections: { heading: string; content: string }[] = [];

  if (keyFindings.length > 0) {
    sections.push({
      heading: "Key Findings",
      content: keyFindings.join("\n"),
    });
  }

  if (reportResult.detailedAnalysis) {
    const analysis = typeof reportResult.detailedAnalysis === "string"
      ? reportResult.detailedAnalysis
      : JSON.stringify(reportResult.detailedAnalysis);
    sections.push({ heading: "Detailed Analysis", content: analysis });
  }

  if (reportResult.implications) {
    const impl = typeof reportResult.implications === "string"
      ? reportResult.implications
      : JSON.stringify(reportResult.implications);
    sections.push({ heading: "Implications", content: impl });
  }

  if (reportResult.limitations) {
    const limit = typeof reportResult.limitations === "string"
      ? reportResult.limitations
      : JSON.stringify(reportResult.limitations);
    sections.push({ heading: "Limitations", content: limit });
  }

  if (reportResult.conclusion) {
    sections.push({ heading: "Conclusion", content: reportResult.conclusion });
  }

  return sections;
}

function normalizeDebate(debateResult: RawResearchData["debateResult"]): ResearchOutput["debate"] {
  if (!debateResult) {
    return {
      pro: [],
      con: [],
      judge: { winner: "neutral", verdict: "", reasoning: "", confidence: 0, score: { pro: 0, con: 0 }, keyInsights: [] },
    };
  }

  const pro = (debateResult.forPosition?.arguments || []).slice(0, 10).map((arg: any) => ({
    claim: arg.claim || arg.argument || "",
    evidence: arg.evidence || "",
    source: arg.source,
  }));

  const con = (debateResult.againstPosition?.arguments || []).slice(0, 10).map((arg: any) => ({
    claim: arg.claim || arg.argument || "",
    evidence: arg.evidence || "",
    source: arg.source,
  }));

  const judgeScore = debateResult.judgeAnalysis?.score || { pro: 0, con: 0 };
  const confidence = Math.round((judgeScore.pro + judgeScore.con) / 2);

  return {
    pro,
    con,
    judge: {
      winner: debateResult.judgeAnalysis?.winner === "tie" ? "neutral" : debateResult.judgeAnalysis?.winner || "neutral",
      verdict: debateResult.judgeAnalysis?.reasoning || "",
      reasoning: debateResult.judgeAnalysis?.reasoning || "",
      confidence,
      score: judgeScore,
      keyInsights: debateResult.judgeAnalysis?.keyInsights || [],
    },
  };
}

function normalizeSources(webResults: RawResearchData["researchResult"]["webResults"]): ResearchOutput["sources"] {
  if (!webResults || !Array.isArray(webResults)) {
    return [];
  }

  return webResults.slice(0, 20).map((s: any) => ({
    title: s.title || s.name || "",
    url: s.url || s.link || "",
    snippet: s.snippet || s.description || s.content,
  }));
}

function normalizeProgressReports(progressReports: RawResearchData["progressReports"]): any[] {
  if (!progressReports) return [];
  if (Array.isArray(progressReports)) return progressReports;
  if (progressReports.reports) return progressReports.reports;
  return [];
}

function calculateConfidenceScore(params: {
  trustScore: number;
  sourceReliability: number;
  plagiarismScore: number;
}): number {
  const { trustScore, sourceReliability, plagiarismScore } = params;

  const score = 
    0.5 * trustScore +
    0.3 * sourceReliability +
    0.2 * (100 - plagiarismScore);

  return Math.max(0, Math.min(100, Math.round(score)));
}

function createDefaultOutput(): ResearchOutput {
  return {
    report: { title: "", executiveSummary: "", introduction: "", keyFindings: [], detailedAnalysis: "", implications: "", limitations: "", conclusion: "", references: [], markdown: "", sections: [] },
    debate: {
      pro: [],
      con: [],
      judge: { winner: "neutral", verdict: "", reasoning: "", confidence: 0, score: { pro: 0, con: 0 }, keyInsights: [] },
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

export function toFlatSources(normalized: ResearchOutput): string[] {
  return normalized.sources.map(s => s.title || s.url);
}