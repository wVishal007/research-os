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

const synopsisPrompt = ChatPromptTemplate.fromTemplate(
  "Write a HIGHLY DETAILED, comprehensive research synopsis about: {query}. " +
  "Use this research data: {synthesisData}. " +
  "CRITICAL — STRICT MINIMUM LENGTH REQUIREMENTS for every field:\n" +
  "- introduction: 300-500 words covering background, research problem, significance, and scope\n" +
  "- objectives: 5-8 specific, measurable objectives (each 50-100 words)\n" +
  "- methodology: 300-500 words describing research design, data collection, analysis methods, and justification\n" +
  "- Each chapterPlan description: 80-150 words explaining chapter purpose and content\n" +
  "- Each expectedOutcome: 80-150 words describing specific, concrete results\n" +
  "- references: minimum 8-12 specific, real academic references\n" +
  "TOTAL CONTENT MUST EXCEED 2000 WORDS. Write with academic rigor and specificity.\n" +
  "Return ONLY JSON format with title, introduction, objectives array, methodology, chapterPlan array, expectedOutcomes array, and references array."
);

export interface Synopsis {
  title: string;
  introduction: string;
  objectives: string[];
  methodology: string;
  chapterPlan: Array<{
    chapter: string;
    title: string;
    description: string;
  }>;
  expectedOutcomes: string[];
  references: string[];
}

export async function generateSynopsis(
  synthesisData: string,
  query: string,
): Promise<Synopsis> {
  try {
    const chatModel = getModel();
    const chain = synopsisPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({ synthesisData, query });

    return parseSynopsis(result, query);
  } catch (error) {
    console.error("Synopsis generation error:", error);
    return {
      title: query,
      introduction: "Synopsis generation failed due to error.",
      objectives: [],
      methodology: "Methodology unavailable.",
      chapterPlan: [],
      expectedOutcomes: [],
      references: [],
    };
  }
}

function parseSynopsis(text: string, fallbackTitle: string): Synopsis {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const cleaned = validateAndCleanOutput(parsed as Record<string, unknown>, true) as Record<string, unknown>;
      return {
        title: (cleaned.title as string) || fallbackTitle,
        introduction: (cleaned.introduction as string) || "",
        objectives: Array.isArray(cleaned.objectives) ? cleaned.objectives.filter(Boolean) as string[] : [],
        methodology: (cleaned.methodology as string) || "",
        chapterPlan: Array.isArray(cleaned.chapterPlan) ? (cleaned.chapterPlan as Array<{chapter?: string; title?: string; description?: string}>).map((ch: any, idx: number) => ({
          chapter: ch?.chapter || `Chapter ${idx + 1}`,
          title: ch?.title || "",
          description: ch?.description || "",
        })) : [],
        expectedOutcomes: Array.isArray(cleaned.expectedOutcomes) ? cleaned.expectedOutcomes.filter(Boolean) as string[] : [],
        references: Array.isArray(cleaned.references) ? cleaned.references.filter(Boolean) as string[] : [],
      };
    }
  } catch (e) {
    // Fall through to markdown parser
  }

  // Fallback: parse markdown format
  const titleMatch = text.match(/TITLE[:\s]*(.+)/i);
  const title = titleMatch ? titleMatch[1].trim() : fallbackTitle;

  const introMatch = text.match(/1\.\s*INTRODUCTION\s*\n([\s\S]*?)(?=2\.\s*OBJECTIVES|$)/i);
  const introduction = introMatch ? introMatch[1].trim() : "";

  const objectivesMatch = text.match(/2\.\s*OBJECTIVES\s*\n([\s\S]*?)(?=3\.\s*METHODOLOGY|$)/i);
  const objectives = objectivesMatch
    ? objectivesMatch[1].split("\n").filter((l) => l.trim().startsWith("-") || l.trim().match(/^\d+\./))
        .map((l) => l.replace(/^[-\d.]\s*/, "").trim()).filter(Boolean)
    : [];

  const methodologyMatch = text.match(/3\.\s*METHODOLOGY\s*\n([\s\S]*?)(?=4\.\s*CHAPTER|$)/i);
  const methodology = methodologyMatch ? methodologyMatch[1].trim() : "";

  const chapterPlan: Synopsis["chapterPlan"] = [];
  const chapterRegex = /(\d+)\.\s*([^:]+)[:\s]*([^\n]+)/gi;
  let match;
  while ((match = chapterRegex.exec(text)) !== null) {
    const chapterNum = parseInt(match[1]);
    if (chapterNum >= 4 && chapterNum <= 8) {
      chapterPlan.push({
        chapter: `Chapter ${chapterNum - 3}`,
        title: match[2].trim(),
        description: match[3].trim(),
      });
    }
  }

  const outcomesMatch = text.match(/5\.\s*EXPECTED\s*OUTCOMES\s*\n([\s\S]*?)(?=6\.\s*REFERENCES|$)/i);
  const expectedOutcomes = outcomesMatch
    ? outcomesMatch[1].split("\n").filter((l) => l.trim().startsWith("-") || l.trim().match(/^\d+\./))
        .map((l) => l.replace(/^[-\d.]\s*/, "").trim()).filter(Boolean)
    : [];

  const referencesMatch = text.match(/6\.\s*REFERENCES\s*\n([\s\S]*?)$/i);
  const references = referencesMatch
    ? referencesMatch[1].split("\n").filter((l) => l.trim()).map((l) => l.trim())
    : [];

  return {
    title,
    introduction,
    objectives,
    methodology,
    chapterPlan,
    expectedOutcomes,
    references,
  };
}