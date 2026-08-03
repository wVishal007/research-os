import { z } from "zod";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";
import { validateAndCleanOutput } from "../utils";
import { composeMarkdownReport } from "@/lib/report/markdown";

export { composeMarkdownReport };

const ReportResultSchema = z.object({
  title: z.string().default(""),
  executiveSummary: z.string().default(""),
  executive_summary: z.string().optional(),
  introduction: z.string().default(""),
  keyFindings: z.array(z.string().catch("")).default([]),
  key_findings: z.array(z.string().catch("")).optional(),
  detailedAnalysis: z.string().catch("").default(""),
  detailed_analysis: z.string().catch("").optional(),
  implications: z.string().default(""),
  limitations: z.string().default(""),
  conclusion: z.string().default(""),
  references: z.array(z.string()).default([]),
  markdown: z.string().optional(),
  originalityScore: z.number().catch(75).optional(),
  originality_score: z.number().catch(75).optional(),
  citationMap: z.record(z.string()).catch({}).optional(),
  citation_map: z.record(z.string()).catch({}).optional(),
});

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.6);
  }
  return model;
}

const reportPrompt = ChatPromptTemplate.fromTemplate(
  `Write an EXTREMELY DETAILED, comprehensive research report about: {query}.

IMPORTANT ACADEMIC INTEGRITY RULES:
1. NEVER copy directly from sources - ALWAYS paraphrase deeply (change words, structure, sentence flow)
2. Use multi-source synthesis - combine ideas from multiple sources, not single sources
3. Add numbered citations [1], [2], etc. for specific claims
4. Include a references array with all sources used

ACADEMIC INTEGRITY NOTICE (must include in report):
"This report is generated via multi-source synthesis and deep paraphrasing. All information has been reworded and synthesized from multiple sources to ensure originality."

CRITICAL — STRICT MINIMUM LENGTH REQUIREMENTS for every field:
- executive_summary: 300-500 words covering scope, methodology, key findings, and recommendations
- introduction: 400-600 words with context, background, and research objectives
- Each key_finding: 150-250 words with specific data and evidence
- detailed_analysis: 600-1000 words of thorough examination with examples
- implications: 300-500 words covering multiple stakeholder perspectives
- limitations: 200-400 words with specific methodological constraints
- conclusion: 300-500 words synthesizing all findings
- references: minimum 10-15 specific, real citations with URLs
TOTAL CONTENT MUST EXCEED 4000 WORDS. Write with academic rigor and specific evidence.

Use this research data: {synthesisContent}.
Return ONLY JSON format with title, executive_summary, introduction, key_findings (array of 5-8 plain strings, NOT objects — each string is a detailed 150-250 word finding), detailed_analysis, implications, limitations, conclusion, references array, originality_score (0-100), citation_map (object mapping [n] to source URL or name), and markdown.

IMPORTANT — the markdown field MUST be a complete, standalone Markdown document of the full report, rendered for direct HTML preview:
- Start with a "# " H1 title
- Use "## " H2 for each major section (Executive Summary, Introduction, Key Findings, Detailed Analysis, Implications, Limitations, Conclusion, References)
- Use "### " H3 for subheadings inside sections
- Emphasize important terms with **bold**
- Use numbered or bulleted lists where enumerating items
- Add [n] inline citations tied to the references list
- Use blank lines between paragraphs and sections (proper line breaks)
The markdown must reproduce the ENTIRE report content, not a summary.`
);

export interface ReportResult {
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
  originalityScore: number;
  citationMap: Record<string, string>;
}

export async function reportAgent(
  query: string,
  depth: string,
  synthesisContent: string,
  factCheckSummary: { overallReliability: number; validatedClaims: unknown[] },
  contradictionSummary: { overallConsistency: number; contradictions: unknown[] },
): Promise<ReportResult> {
  try {
    const chatModel = getModel();
    const chain = reportPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({
      query,
      depth,
      synthesisContent: synthesisContent.slice(0, 3000),
      factCheckSummary: `Reliability: ${factCheckSummary.overallReliability}%`,
      contradictionSummary: `Consistency: ${contradictionSummary.overallConsistency}%`,
    });

    const reportParsed = parseReportResult(result, query);
    const reportWords = [reportParsed.executiveSummary, reportParsed.introduction, reportParsed.detailedAnalysis, reportParsed.conclusion].join(" ").split(/\s+/).length;
    console.log(`[Report] ${reportParsed.keyFindings.length} findings, ~${reportWords}w, ${reportParsed.references.length} refs`);

    return reportParsed;
  } catch (error) {
    console.error("Report agent error:", error);
    return {
      title: query,
      executiveSummary: "Report generation failed",
      introduction: "",
      keyFindings: [],
      detailedAnalysis: "Unable to generate analysis",
      implications: "",
      limitations: "Error during generation",
      conclusion: "Unable to generate",
      references: [],
      markdown: "# Report Generation Failed",
      originalityScore: 0,
      citationMap: {},
    };
  }
}

function parseReportResult(text: string, fallbackQuery: string): ReportResult {
  let originalityScore = 75;
  let citationMap: Record<string, string> = {};
  
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const cleaned = validateAndCleanOutput(parsed as Record<string, unknown>) as Record<string, unknown>;
      
      const zodResult = ReportResultSchema.safeParse(cleaned);
      if (zodResult.success) {
        const d = zodResult.data;
        originalityScore = d.originalityScore ?? d.originality_score ?? 75;
        citationMap = d.citationMap ?? d.citation_map ?? {};
        const title = d.title || fallbackQuery;
        const executiveSummary = d.executiveSummary || d.executive_summary || "";
        const introduction = d.introduction || "";
        const keyFindings = d.keyFindings.length > 0 ? d.keyFindings : (d.key_findings || []);
        const detailedAnalysis = d.detailedAnalysis || d.detailed_analysis || "";
        const implications = d.implications || "";
        const limitations = d.limitations || "";
        const conclusion = d.conclusion || "";
        const references = d.references || [];
        return {
          title,
          executiveSummary,
          introduction,
          keyFindings,
          detailedAnalysis,
          implications,
          limitations,
          conclusion,
          references,
          markdown: d.markdown || composeMarkdownReport({
            title,
            executiveSummary,
            introduction,
            keyFindings,
            detailedAnalysis,
            implications,
            limitations,
            conclusion,
            references,
          }),
          originalityScore,
          citationMap,
        };
      }
      console.warn("[Agent] Report Zod validation failed, falling back:", zodResult.error.issues.slice(0, 3).map(i => i.path.join(".")).join(", "));
      
      if (cleaned.originality_score !== undefined) {
        originalityScore = typeof cleaned.originality_score === 'number' ? cleaned.originality_score : 75;
      } else if (cleaned.originalityScore !== undefined) {
        originalityScore = typeof cleaned.originalityScore === 'number' ? cleaned.originalityScore : 75;
      }
      
      if (cleaned.citation_map && typeof cleaned.citation_map === 'object') {
        citationMap = cleaned.citation_map as Record<string, string>;
      } else if (cleaned.citationMap && typeof cleaned.citationMap === 'object') {
        citationMap = cleaned.citationMap as Record<string, string>;
      }
      
      const title = (cleaned.title as string) || fallbackQuery;
      const executiveSummary = (cleaned.executive_summary as string) || (cleaned.executiveSummary as string) || "";
      const introduction = (cleaned.introduction as string) || "";
      const keyFindings = Array.isArray(cleaned.key_findings) ? cleaned.key_findings as string[] : Array.isArray(cleaned.keyFindings) ? cleaned.keyFindings as string[] : [];
      const detailedAnalysis = (cleaned.detailed_analysis as string) || (cleaned.detailedAnalysis as string) || "";
      const implications = (cleaned.implications as string) || "";
      const limitations = (cleaned.limitations as string) || "";
      const conclusion = (cleaned.conclusion as string) || "";
      const references = Array.isArray(cleaned.references) ? cleaned.references as string[] : [];
      const markdown = typeof cleaned.markdown === "string" && cleaned.markdown.trim()
        ? cleaned.markdown
        : composeMarkdownReport({
            title,
            executiveSummary,
            introduction,
            keyFindings,
            detailedAnalysis,
            implications,
            limitations,
            conclusion,
            references,
          });
      return {
        title,
        executiveSummary,
        introduction,
        keyFindings,
        detailedAnalysis,
        implications,
        limitations,
        conclusion,
        references,
        markdown,
        originalityScore,
        citationMap,
      };
    }
  } catch (e) {
    // Fall through to old parser
  }

  // Fallback to old parser with originality calculation
  const titleMatch = text.match(/TITLE:\s*(.+)/i);
  const title = titleMatch ? titleMatch[1].trim() : fallbackQuery;

  const execMatch = text.match(/EXECUTIVE_SUMMARY:\s*([\s\S]*?)(?=INTRODUCTION)/i);
  const executiveSummary = execMatch ? execMatch[1].trim().slice(0, 600) : text.slice(0, 400);

  const introMatch = text.match(/INTRODUCTION:\s*([\s\S]*?)(?=KEY_FINDINGS)/i);
  const introduction = introMatch ? introMatch[1].trim().slice(0, 1000) : "";

  const findingsMatch = text.match(/KEY_FINDINGS:\s*([\s\S]*?)(?=DETAILED_ANALYSIS)/i);
  const keyFindings = findingsMatch
    ? findingsMatch[1].split("\n").filter(l => l.trim().startsWith("[")).map(l => l.replace(/^\[\d+\]\s*/, "").trim()).filter(Boolean)
    : text.slice(0, 500).split(".").filter(Boolean).slice(0, 5).map(s => s.trim() + ".");

  const analysisMatch = text.match(/DETAILED_ANALYSIS:\s*([\s\S]*?)(?=IMPLICATIONS|LIMITATIONS|CONCLUSION)/i);
  const detailedAnalysis = analysisMatch ? analysisMatch[1].trim().slice(0, 2000) : text.slice(0, 1000);

  const implMatch = text.match(/IMPLICATIONS:\s*([\s\S]*?)(?=LIMITATIONS|CONCLUSION)/i);
  const implications = implMatch ? implMatch[1].trim().slice(0, 500) : "";

  const limitMatch = text.match(/LIMITATIONS:\s*([\s\S]*?)(?=CONCLUSION)/i);
  const limitations = limitMatch ? limitMatch[1].trim().slice(0, 500) : "";

  const concMatch = text.match(/CONCLUSION:\s*([\s\S]*?)(?=REFERENCES)/i);
  const conclusion = concMatch ? concMatch[1].trim().slice(0, 600) : "";

  const refsMatch = text.match(/REFERENCES:\s*([\s\S]*?)$/i);
  const references = refsMatch
    ? refsMatch[1].split(",").map(r => r.replace(/^\[\d+\]\s*/, "").trim()).filter(Boolean).slice(0, 10)
    : [];

  originalityScore = calculateOriginalityScore(text, references.length);
  
  const citationMatches = text.match(/\[\d+\]/g) || [];
  const uniqueCitations = Array.from(new Set(citationMatches));
  uniqueCitations.forEach((cit, idx) => {
    citationMap[cit] = references[idx] || `Source ${idx + 1}`;
  });

  return {
    title,
    executiveSummary: executiveSummary || text.slice(0, 400),
    introduction: introduction || text.slice(0, 800),
    keyFindings: keyFindings.length > 0 ? keyFindings : ["Comprehensive findings from research analysis"],
    detailedAnalysis: detailedAnalysis || text.slice(0, 1500),
    implications: implications || "Research has significant implications for practice and policy.",
    limitations: limitations || "Limitations include scope and available data.",
    conclusion: conclusion || "Further research is needed to explore these findings.",
    references,
    markdown: composeMarkdownReport({
      title,
      executiveSummary: executiveSummary || text.slice(0, 400),
      introduction: introduction || text.slice(0, 800),
      keyFindings: keyFindings.length > 0 ? keyFindings : ["Comprehensive findings from research analysis"],
      detailedAnalysis: detailedAnalysis || text.slice(0, 1500),
      implications: implications || "Research has significant implications for practice and policy.",
      limitations: limitations || "Limitations include scope and available data.",
      conclusion: conclusion || "Further research is needed to explore these findings.",
      references,
    }),
    originalityScore,
    citationMap,
  };
}

function calculateOriginalityScore(text: string, referenceCount: number): number {
  const wordCount = text.split(/\s+/).length;
  const uniqueWordCount = new Set(text.toLowerCase().split(/\s+/)).size;
  const repetitionRatio = uniqueWordCount / Math.max(wordCount, 1);
  
  const citationDensity = (text.match(/\[\d+\]/g) || []).length / Math.max(wordCount, 1);
  
  let score = 50;
  score += repetitionRatio * 30;
  score += Math.min(citationDensity * 100, 15);
  score += Math.min(referenceCount * 2, 10);
  
  return Math.min(Math.max(Math.round(score), 0), 100);
}