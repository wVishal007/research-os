import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";
import { validateAndCleanOutput } from "../utils";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.6);
  }
  return model;
}

const reportPrompt = ChatPromptTemplate.fromTemplate(
  "Write a comprehensive research report about: {query}. " +
  "Use this research data: {synthesisContent}. " +
  "Return ONLY JSON format with title, executive_summary, introduction, key_findings array, detailed_analysis, implications, limitations, conclusion, and references array."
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

    return parseReportResult(result, query);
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
    };
  }
}

function parseReportResult(text: string, fallbackQuery: string): ReportResult {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const cleaned = validateAndCleanOutput(parsed as Record<string, unknown>) as Record<string, unknown>;
      return {
        title: (cleaned.title as string) || fallbackQuery,
        executiveSummary: (cleaned.executive_summary as string) || (cleaned.executiveSummary as string) || "",
        introduction: (cleaned.introduction as string) || "",
        keyFindings: Array.isArray(cleaned.key_findings) ? cleaned.key_findings as string[] : Array.isArray(cleaned.keyFindings) ? cleaned.keyFindings as string[] : [],
        detailedAnalysis: (cleaned.detailed_analysis as string) || (cleaned.detailedAnalysis as string) || "",
        implications: (cleaned.implications as string) || "",
        limitations: (cleaned.limitations as string) || "",
        conclusion: (cleaned.conclusion as string) || "",
        references: Array.isArray(cleaned.references) ? cleaned.references as string[] : [],
        markdown: text,
      };
    }
  } catch (e) {
    // Fall through to old parser
  }

  // Fallback to old parser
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
    markdown: text,
  };
}