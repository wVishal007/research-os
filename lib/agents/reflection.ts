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

const reflectionPrompt =
  ChatPromptTemplate.fromTemplate(`You are an expert reflection and improvement agent. Your role is to critically analyze research content and improve its clarity, completeness, and depth.

Research Content to Reflect On:
{researchContent}

Fact-Check Results:
{factCheckResults}

Contradiction Analysis:
{contradictionAnalysis}

Query: {query}
Depth: {depth}

Your task:
1. Identify weak or incomplete areas in the research
2. Suggest improvements for clarity and depth
3. Fill in knowledge gaps where possible
4. Enhance the overall quality of the content
5. Provide alternative perspectives or approaches

Return a JSON object:
{{
  "weaknesses": ["..."],
  "suggestedImprovements": ["..."],
  "filledGaps": ["..."],
  "enhancedContent": "...",
  "additionalPerspectives": ["..."],
  "reflectionScore": 0-100
}}`);

export interface ReflectionResult {
  weaknesses: string[];
  suggestedImprovements: string[];
  filledGaps: string[];
  enhancedContent: string;
  additionalPerspectives: string[];
  reflectionScore: number;
}

export async function reflectionAgent(
  researchContent: string,
  factCheckResults: string,
  contradictionAnalysis: string,
  query: string,
  depth: string,
): Promise<ReflectionResult> {
  try {
    const chatModel = getModel();
    const chain = reflectionPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({
      researchContent,
      factCheckResults,
      contradictionAnalysis,
      query,
      depth,
    });

    try {
      const parsed = JSON.parse(result);
      return {
        weaknesses: parsed.weaknesses || [],
        suggestedImprovements: parsed.suggestedImprovements || [],
        filledGaps: parsed.filledGaps || [],
        enhancedContent: parsed.enhancedContent || researchContent,
        additionalPerspectives: parsed.additionalPerspectives || [],
        reflectionScore: parsed.reflectionScore || 75,
      };
    } catch {
      const contentLength = researchContent.length;
      const depthScore = depth === "deep" ? 30 : depth === "medium" ? 20 : 10;

      return {
        weaknesses: ["Content could benefit from more detailed analysis"],
        suggestedImprovements: ["Add more specific examples and citations"],
        filledGaps: [],
        enhancedContent: researchContent,
        additionalPerspectives: [],
        reflectionScore: Math.min(
          50 + depthScore + Math.min(contentLength / 100, 30),
          95,
        ),
      };
    }
  } catch (error) {
    console.error("Reflection agent error:", error);
    return {
      weaknesses: ["Unable to complete reflection analysis"],
      suggestedImprovements: [],
      filledGaps: [],
      enhancedContent: researchContent,
      additionalPerspectives: [],
      reflectionScore: 50,
    };
  }
}