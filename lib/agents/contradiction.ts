import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.4);
  }
  return model;
}

const contradictionPrompt =
  ChatPromptTemplate.fromTemplate(`You are an expert at detecting conflicting information and contradictions in research content.

Research Content to Analyze:
{researchContent}

Query: {query}

Your task:
1. Identify any contradictory statements or conflicting information
2. Analyze differences in perspectives or conflicting data
3. Note areas where experts disagree
4. Highlight potential biases in information sources

Return a JSON object:
{{
  "contradictions": [
    {{
      "statement1": "...",
      "statement2": "...",
      "severity": "high|medium|low",
      "resolution": "..."
    }}
  ],
  "conflictingPerspectives": ["..."],
  "expertDisagreements": ["..."],
  "overallConsistency": 0-100,
  "notes": "..."
}}`);

export interface ContradictionResult {
  contradictions: Array<{
    statement1: string;
    statement2: string;
    severity: "high" | "medium" | "low";
    resolution: string;
  }>;
  conflictingPerspectives: string[];
  expertDisagreements: string[];
  overallConsistency: number;
  notes: string;
}

export async function contradictionAgent(
  researchContent: string,
  query: string,
): Promise<ContradictionResult> {
  try {
    const chatModel = getModel();
    const chain = contradictionPrompt
      .pipe(chatModel)
      .pipe(new StringOutputParser());
    const result = await chain.invoke({ researchContent, query });

    try {
      const parsed = JSON.parse(result);
      return {
        contradictions: parsed.contradictions || [],
        conflictingPerspectives: parsed.conflictingPerspectives || [],
        expertDisagreements: parsed.expertDisagreements || [],
        overallConsistency: parsed.overallConsistency || 85,
        notes: parsed.notes || "",
      };
    } catch {
      const sentences = researchContent
        .split(/[.!?]+/)
        .filter((s) => s.trim().length > 30);
      const duplicates = sentences.filter((s, i) =>
        sentences.some((t, j) => i !== j && (s.includes(t) || t.includes(s))),
      );

      return {
        contradictions: duplicates.slice(0, 3).map((s) => ({
          statement1: s,
          statement2: "Similar statement found elsewhere",
          severity: "low" as const,
          resolution: "Minor repetition detected",
        })),
        conflictingPerspectives: [],
        expertDisagreements: [],
        overallConsistency: 85,
        notes: result.slice(0, 500),
      };
    }
  } catch (error) {
    console.error("Contradiction agent error:", error);
    return {
      contradictions: [],
      conflictingPerspectives: [],
      expertDisagreements: [],
      overallConsistency: 80,
      notes: "Analysis failed due to error",
    };
  }
}