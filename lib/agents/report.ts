import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.6);
  }
  return model;
}

const reportPrompt =
  ChatPromptTemplate.fromTemplate(`You are an expert report generation agent. Transform synthesized research into a polished, professional report.

Query: {query}
Depth: {depth}

Synthesized Research Content:
{synthesisContent}

Fact-Check Summary:
{factCheckSummary}

Contradiction Analysis:
{contradictionSummary}

Generate a professional research report with the following format:

---
TITLE: [Professional title]

EXECUTIVE SUMMARY
[3-4 paragraphs covering the essence of the research]

1. INTRODUCTION
[Background and context]

2. KEY FINDINGS
[Major discoveries organized thematically]

3. DETAILED ANALYSIS
[In-depth exploration of each key area]

4. IMPLICATIONS
[Practical and theoretical implications]

5. LIMITATIONS
[Any constraints on the research]

6. CONCLUSION
[Summary and recommendations]

REFERENCES
[List of sources in academic format]
---

Ensure the report is comprehensive, well-structured, and ready for academic or professional use.`);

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
  contradictionSummary: {
    overallConsistency: number;
    contradictions: unknown[];
  },
): Promise<ReportResult> {
  try {
    const chatModel = getModel();
    const chain = reportPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({
      query,
      depth,
      synthesisContent,
      factCheckSummary: JSON.stringify(factCheckSummary),
      contradictionSummary: JSON.stringify(contradictionSummary),
    });

    return parseReportResult(result);
  } catch (error) {
    console.error("Report agent error:", error);
    return {
      title: query,
      executiveSummary: "Report generation failed",
      introduction: "",
      keyFindings: [],
      detailedAnalysis: "",
      implications: "",
      limitations: "Report generation encountered errors",
      conclusion: "Unable to generate conclusion",
      references: [],
      markdown: "# Report Generation Failed",
    };
  }
}

function parseReportResult(text: string): ReportResult {
  const titleMatch = text.match(/TITLE:\s*(.+)/i) || text.match(/^#\s*(.+)/m);
  const title = titleMatch ? titleMatch[1].trim() : "Research Report";

  const summaryMatch = text.match(
    /EXECUTIVE\s*SUMMARY\s*\n([\s\S]*?)(?=\d+\.|INTRODUCTION)/i,
  );
  const executiveSummary = summaryMatch ? cleanText(summaryMatch[1]) : "";

  const introMatch = text.match(
    /INTRODUCTION\s*\n([\s\S]*?)(?=\d+\.|KEY\s*FINDINGS)/i,
  );
  const introduction = introMatch ? cleanText(introMatch[1]) : "";

  const findingsMatch = text.match(
    /KEY\s*FINDINGS\s*\n([\s\S]*?)(?=\d+\.|DETAILED\s*ANALYSIS)/i,
  );
  const keyFindings = findingsMatch
    ? findingsMatch[1]
        .split("\n")
        .filter((l) => l.trim().startsWith("-") || l.trim().match(/^\d+\./))
        .map((l) => l.replace(/^[-\d.]\s*/, "").trim())
        .filter(Boolean)
    : [];

  const analysisMatch = text.match(
    /DETAILED\s*ANALYSIS\s*\n([\s\S]*?)(?=\d+\.|(?:IMPLICATIONS|LIMITATIONS|CONCLUSION))/i,
  );
  const detailedAnalysis = analysisMatch ? cleanText(analysisMatch[1]) : "";

  const implicationsMatch = text.match(
    /IMPLICATIONS\s*\n([\s\S]*?)(?=\d+\.|LIMITATIONS|CONCLUSION)/i,
  );
  const implications = implicationsMatch ? cleanText(implicationsMatch[1]) : "";

  const limitationsMatch = text.match(
    /LIMITATIONS\s*\n([\s\S]*?)(?=\d+\.|(?:CONCLUSION|REFERENCES))/i,
  );
  const limitations = limitationsMatch ? cleanText(limitationsMatch[1]) : "";

  const conclusionMatch = text.match(
    /CONCLUSION\s*\n([\s\S]*?)(?=REFERENCES|$)/i,
  );
  const conclusion = conclusionMatch ? cleanText(conclusionMatch[1]) : "";

  const referencesMatch = text.match(/REFERENCES\s*\n([\s\S]*?)$/i);
  const references = referencesMatch
    ? referencesMatch[1]
        .split("\n")
        .filter((l) => l.trim())
        .map((l) => l.replace(/^\d+\.\s*/, "").trim())
    : [];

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
    markdown: text,
  };
}

function cleanText(text: string): string {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n\n");
}