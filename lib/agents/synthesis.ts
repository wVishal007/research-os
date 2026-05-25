import { z } from "zod";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import type { FactCheckResult } from "./factChecker";
import type { ContradictionResult } from "./contradiction";
import type { ReflectionResult } from "./reflection";
import { createFastModel } from "../model";
import { validateAndCleanOutput } from "../utils";

const SynthesisResultSchema = z.object({
  title: z.string().default("Research Report"),
  executiveSummary: z.string().default(""),
  keyInsights: z.array(z.string()).default([]),
  sections: z.array(z.object({ heading: z.string(), content: z.string() })).default([]),
  detailedAnalysis: z.string().default(""),
  implications: z.string().default(""),
  limitations: z.string().default(""),
  conclusion: z.string().default(""),
  references: z.array(z.string()).default([]),
});

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.7);
  }
  return model;
}

const synthesisPrompt = ChatPromptTemplate.fromTemplate(
  "Create an EXTREMELY DETAILED, comprehensive research synthesis about: {query}. " +
  "Depth: {depth}. " +
  "Research data: {researchFindings}. " +
  "CRITICAL — STRICT MINIMUM LENGTH REQUIREMENTS for every field:\n" +
  "- executiveSummary: 300-500 words of dense summary\n" +
  "- Each keyInsight: 50-100 words with specific evidence\n" +
  "- Each section heading+content: 400-600 words of thorough analysis\n" +
  "- detailedAnalysis: 500-800 words of in-depth examination\n" +
  "- implications: 300-500 words covering practical, theoretical, and policy impacts\n" +
  "- limitations: 200-400 words with specific methodological caveats\n" +
  "- conclusion: 300-500 words synthesizing everything\n" +
  "- references: 8-15 specific, real citations\n" +
  "TOTAL CONTENT MUST EXCEED 3000 WORDS. Write with academic rigor, specific examples, and deep analysis.\n" +
  "Return ONLY JSON format with title, executiveSummary, keyInsights array, sections array with heading and content, detailedAnalysis, implications, limitations, conclusion, and references array."
);

export interface SynthesisResult {
  title: string;
  executiveSummary: string;
  keyInsights: string[];
  sections: Array<{
    heading: string;
    content: string;
  }>;
  detailedAnalysis: string;
  implications: string;
  limitations: string;
  conclusion: string;
  references: string[];
  confidenceScore: number;
}

export async function synthesisAgent(
  query: string,
  depth: string,
  plannerOutput: { subQuestions: string[]; searchTerms: string[] },
  researchFindings: string,
  factCheckResults: FactCheckResult,
  contradictionAnalysis: ContradictionResult,
  reflectionResults: ReflectionResult,
): Promise<SynthesisResult> {
  try {
    const chatModel = getModel();
    const chain = synthesisPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({
      query,
      depth,
      plannerOutput: JSON.stringify(plannerOutput),
      researchFindings,
      factCheckResults: JSON.stringify(factCheckResults),
      contradictionAnalysis: JSON.stringify(contradictionAnalysis),
      reflectionResults: JSON.stringify(reflectionResults),
    });

    const parsed = parseSynthesisResult(result);

    const confidenceScore = calculateFinalConfidence(
      factCheckResults.overallReliability,
      contradictionAnalysis.overallConsistency,
      reflectionResults.reflectionScore,
    );

    const wc = (s: string) => s ? s.split(/\s+/).length : 0;
    const words = wc(parsed.executiveSummary) + parsed.sections.reduce((s: number, sec: any) => s + wc(sec.content || ""), 0);
    console.log(`[Synthesis] ${parsed.sections.length} sections, ~${words}w, ${parsed.keyInsights.length} insights`);

    return {
      ...parsed,
      confidenceScore,
    };
  } catch (error) {
    console.error("Synthesis agent error:", error);
    return {
      title: query,
      executiveSummary: "Synthesis incomplete due to error",
      keyInsights: [],
      sections: [],
      detailedAnalysis: "Analysis unavailable",
      implications: "Implications unclear",
      limitations: "Limitations unknown",
      conclusion: "Unable to generate conclusion",
      references: [],
      confidenceScore: 50,
    };
  }
}

function parseSynthesisResult(
  text: string,
): Omit<SynthesisResult, "confidenceScore"> {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const cleaned = validateAndCleanOutput(parsed as Record<string, unknown>) as Record<string, unknown>;
      const zodResult = SynthesisResultSchema.safeParse(cleaned);
      if (zodResult.success) {
        return zodResult.data;
      }
      console.warn("[Agent] Synthesis Zod validation failed, falling back:", zodResult.error.issues.slice(0, 3).map(i => i.path.join(".")).join(", "));
      return {
        title: (cleaned.title as string) || "Research Report",
        executiveSummary: (cleaned.executiveSummary as string) || (cleaned.executive_summary as string) || "",
        keyInsights: Array.isArray(cleaned.keyInsights) ? cleaned.keyInsights as string[] : [],
        sections: Array.isArray(cleaned.sections) ? cleaned.sections as Array<{heading: string; content: string}> : [],
        detailedAnalysis: (cleaned.detailedAnalysis as string) || (cleaned.detailed_analysis as string) || (cleaned.conclusion as string) || "",
        implications: (cleaned.implications as string) || "",
        limitations: (cleaned.limitations as string) || "",
        conclusion: (cleaned.conclusion as string) || "",
        references: Array.isArray(cleaned.references) ? cleaned.references as string[] : [],
      };
    }
  } catch (e) {
    // Fall through to regex parsing
  }

  // Fallback: parse markdown format
  const titleMatch =
    text.match(/##\s*Title\s*\n(.+)/i) || text.match(/^#\s*(.+)/m);
  const title = titleMatch ? titleMatch[1].trim() : "Research Report";

  const summaryMatch = text.match(
    /##\s*Executive\s*Summary\s*\n([\s\S]*?)(?=##|\Z)/i,
  );
  const executiveSummary = summaryMatch ? summaryMatch[1].trim() : "";

  const insightsMatch = text.match(
    /##\s*Key\s*Insights\s*\n([\s\S]*?)(?=##|\Z)/i,
  );
  const keyInsights = insightsMatch
    ? insightsMatch[1]
        .split("\n")
        .filter((line) => line.trim().startsWith("-"))
        .map((s) => s.replace(/^-\s*/, "").trim())
    : [];

  const sectionRegex = /##\s*(\d+:)?\s*([^\n]+)\s*\n([\s\S]*?)(?=##|\Z)/gi;
  const sections: Array<{ heading: string; content: string }> = [];
  let match;
  while ((match = sectionRegex.exec(text)) !== null) {
    const heading = match[2].trim();
    if (
      ![
        "title",
        "executive summary",
        "key insights",
        "conclusion",
        "references",
      ].includes(heading.toLowerCase())
    ) {
      sections.push({ heading, content: match[3].trim() });
    }
  }

  const conclusionMatch = text.match(
    /##\s*Conclusion\s*\n([\s\S]*?)(?=##|\Z)/i,
  );
  const conclusion = conclusionMatch ? conclusionMatch[1].trim() : "";

  const referencesMatch = text.match(/##\s*References\s*\n([\s\S]*?)$/i);
  const references = referencesMatch
    ? referencesMatch[1]
        .split("\n")
        .filter((line) => line.trim())
        .map((s) => s.replace(/^\d+\.\s*/, "").trim())
    : [];

  // Catch-all: if both parses failed and we have raw text, use it directly
  if (!executiveSummary && sections.length === 0 && text.trim().length > 10) {
    const lines = text.split("\n").filter(Boolean);
    return {
      title: lines[0]?.replace(/^["#\s]+/, "").slice(0, 100) || "Research Report",
      executiveSummary: text.slice(0, 800),
      keyInsights: [],
      sections: [{ heading: "Content", content: text.slice(0, 4000) }],
      detailedAnalysis: text.slice(0, 2000),
      implications: "",
      limitations: "",
      conclusion: text.slice(-500),
      references: [],
    };
  }

  return {
    title,
    executiveSummary,
    keyInsights,
    sections,
    detailedAnalysis: conclusion,
    implications: "",
    limitations: "",
    conclusion,
    references,
  };
}

function calculateFinalConfidence(
  reliability: number,
  consistency: number,
  reflection: number,
): number {
  return Math.round(reliability * 0.4 + consistency * 0.3 + reflection * 0.3);
}