import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.5);
  }
  return model;
}

const plannerPrompt = ChatPromptTemplate.fromTemplate(`You are a senior research strategist. Your job is to create a COMPREHENSIVE research plan.

QUERY: {query}
DEPTH: {depth}

Create 5-8 detailed research questions that will lead to a thorough research report. For "medium" or "deep" depth, cover:
- Historical background and current state
- Benefits and positive impacts
- Challenges, risks, and negative aspects
- Real-world examples and case studies
- Future trends and implications
- Ethical considerations and controversies

Return ONLY valid JSON in this exact format:
{{"subQuestions": ["1. Detailed question...", "2. Another detailed question...", ...], "searchTerms": ["term1", "term2", ...]}}

Ensure questions are open-ended and will generate extensive research, not short answers.`);

export async function plannerAgent(query: string, depth: string) {
  try {
    const chatModel = getModel();
    const chain = plannerPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({ query, depth });

    try {
      const parsed = JSON.parse(result);
      return {
        subQuestions: parsed.subQuestions || [],
        searchTerms: parsed.searchTerms || [],
        success: true,
      };
    } catch {
      const subQuestions = result
        .split("\n")
        .filter((line) => line.trim() && line.includes("?"))
        .map((q) => q.replace(/^\d+\.\s*/, "").trim());

      return {
        subQuestions,
        searchTerms: query.split(" ").slice(0, 10),
        success: true,
      };
    }
  } catch (error) {
    console.error("Planner agent error:", error);
    return {
      subQuestions: [query],
      searchTerms: query.split(" ").slice(0, 10),
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}