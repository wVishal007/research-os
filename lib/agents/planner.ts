import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.7);
  }
  return model;
}

const plannerPrompt =
  ChatPromptTemplate.fromTemplate(`You are an expert research planner. Your task is to break down a complex research query into structured, manageable sub-questions.

Original Query: {query}

Research Depth: {depth}

Analyze the query and break it down into clear, researchable sub-questions that will guide the research process. Consider:
1. Core concepts and definitions needed
2. Key aspects to investigate
3. Related topics and dependencies
4. Logical flow of information gathering

Return a JSON array of sub-questions that cover all aspects of the query. Format as:
{{"subQuestions": ["question1", "question2", ...], "searchTerms": ["term1", "term2", ...]}}
`);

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