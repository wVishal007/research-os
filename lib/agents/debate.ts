import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";
import { validateAndCleanOutput } from "../utils";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.7);
  }
  return model;
}

const debatePrompt = ChatPromptTemplate.fromTemplate(
  `Generate a HIGHLY DETAILED, rigorous debate analysis on: {query}

Based on this research content: {researchContent}

Create a structured debate with substantial depth:

1. FOR position: {forLabel}
   - 4-6 detailed arguments, each 100-200 words with: clear claim statement, specific supporting evidence from research, source references, and reasoning
   - Comprehensive supporting evidence summary: 300-500 words synthesizing all supporting evidence
   - Strongest point explained in detail: 100-200 words with full reasoning

2. AGAINST position: {againstLabel}
   - 4-6 detailed arguments, each 100-200 words with: clear claim statement, specific supporting evidence from research, source references, and reasoning
   - Comprehensive supporting evidence summary: 300-500 words synthesizing all opposing evidence
   - Strongest point explained in detail: 100-200 words with full reasoning

3. Balanced conclusion: 300-500 words that weighs evidence quality, evaluates argument strength, acknowledges limitations, and provides a nuanced final synthesis

Return JSON with: for_position (object with arguments array, evidence, strongest_point), against_position (object with arguments array, evidence, strongest_point), balanced_conclusion`
);

export interface DebateResult {
  forPosition: {
    arguments: string[];
    evidence: string;
    strongestPoint: string;
  };
  againstPosition: {
    arguments: string[];
    evidence: string;
    strongestPoint: string;
  };
  balancedConclusion: string;
}

export async function debateAgent(
  query: string,
  researchContent: string,
  forLabel: string = "Benefits",
  againstLabel: string = "Concerns",
): Promise<DebateResult> {
  try {
    const chatModel = getModel();
    const chain = debatePrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({
      query,
      researchContent: researchContent.slice(0, 3000),
      forLabel,
      againstLabel,
    });

    return parseDebateResult(result, query);
  } catch (error) {
    console.error("Debate agent error:", error);
    return {
      forPosition: {
        arguments: [],
        evidence: "Analysis unavailable",
        strongestPoint: "N/A",
      },
      againstPosition: {
        arguments: [],
        evidence: "Analysis unavailable",
        strongestPoint: "N/A",
      },
      balancedConclusion: "Unable to generate debate analysis",
    };
  }
}

function parseDebateResult(text: string, fallbackQuery: string): DebateResult {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const cleaned = validateAndCleanOutput(parsed as Record<string, unknown>) as Record<string, unknown>;
      
      const forPos = (cleaned.for_position || cleaned.forPosition || cleaned.pro) as Record<string, unknown> || {};
      const againstPos = (cleaned.against_position || cleaned.againstPosition || cleaned.con) as Record<string, unknown> || {};
      
      return {
        forPosition: {
          arguments: Array.isArray(forPos.arguments) ? forPos.arguments as string[] : [],
          evidence: String(forPos.evidence || forPos.supporting_evidence || ""),
          strongestPoint: String(forPos.strongest_point || forPos.key_point || ""),
        },
        againstPosition: {
          arguments: Array.isArray(againstPos.arguments) ? againstPos.arguments as string[] : [],
          evidence: String(againstPos.evidence || againstPos.supporting_evidence || ""),
          strongestPoint: String(againstPos.strongest_point || againstPos.key_point || ""),
        },
        balancedConclusion: String(cleaned.balanced_conclusion || cleaned.conclusion || ""),
      };
    }
  } catch (e) {
    // Fall through
  }
  
  return {
    forPosition: {
      arguments: [],
      evidence: "Unable to parse",
      strongestPoint: "N/A",
    },
    againstPosition: {
      arguments: [],
      evidence: "Unable to parse",
      strongestPoint: "N/A",
    },
    balancedConclusion: text.slice(0, 500),
  };
}