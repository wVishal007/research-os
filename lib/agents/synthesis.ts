import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import type { FactCheckResult } from "./factChecker";
import type { ContradictionResult } from "./contradiction";
import type { ReflectionResult } from "./reflection";
import { createFastModel } from "../model";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.7);
  }
  return model;
}

const synthesisPrompt =
  ChatPromptTemplate.fromTemplate(`You are an expert synthesis agent. Your role is to combine all research findings into a cohesive, well-structured output.

Original Query: {query}
Research Depth: {depth}

Planner Output (Sub-questions):
{plannerOutput}

Research Findings:
{researchFindings}

Fact-Check Results:
{factCheckResults}

Contradiction Analysis:
{contradictionAnalysis}

Reflection & Improvements:
{reflectionResults}

Your task:
1. Synthesize all findings into a coherent narrative
2. Organize information logically by themes or topics
3. Highlight key insights and takeaways
4. Ensure logical flow and progression of ideas
5. Balance different perspectives fairly
6. Maintain academic rigor while being accessible

Generate a comprehensive synthesis with the following structure:

## Title
[Clear, descriptive title]

## Executive Summary
[2-3 paragraph overview of the research]

## Key Insights
- [Bullet point 1]
- [Bullet point 2]
- [etc.]

## Section 1: [Topic Name]
[Detailed analysis]

## Section 2: [Topic Name]
[Detailed analysis]

[Continue with relevant sections...]

## Conclusion
[Summary of findings and implications]

## References
[Source 1]
[Source 2]
[etc.]`);

export interface SynthesisResult {
  title: string;
  executiveSummary: string;
  keyInsights: string[];
  sections: Array<{
    heading: string;
    content: string;
  }>;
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
      conclusion: "Unable to generate conclusion",
      references: [],
      confidenceScore: 50,
    };
  }
}

function parseSynthesisResult(
  text: string,
): Omit<SynthesisResult, "confidenceScore"> {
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

  return {
    title,
    executiveSummary,
    keyInsights,
    sections,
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