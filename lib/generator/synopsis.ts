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

const synopsisPrompt =
  ChatPromptTemplate.fromTemplate(`You are an expert academic writer. Generate a concise academic synopsis based on the provided research.

Research Report:
{reportContent}

Original Query: {query}

Generate a professional synopsis with the following structure:

---
TITLE: [Dissertation Title]

1. INTRODUCTION
[Brief introduction to the research topic and its importance]

2. OBJECTIVES
[List of research objectives]

3. METHODOLOGY
[Overview of research methods and approach]

4. CHAPTER PLAN
[Outline of dissertation chapters]

5. EXPECTED OUTCOMES
[Anticipated results and contributions]

6. REFERENCES
[Key references in APA format]
---`);

export interface Synopsis {
  title: string;
  introduction: string;
  objectives: string[];
  methodology: string;
  chapterPlan: Array<{
    chapter: number;
    title: string;
    description: string;
  }>;
  expectedOutcomes: string[];
  references: string[];
}

export async function generateSynopsis(
  reportContent: string,
  query: string,
): Promise<Synopsis> {
  try {
    const chatModel = getModel();
    const chain = synopsisPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({ reportContent, query });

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
  const titleMatch = text.match(/TITLE[:\s]*(.+)/i);
  const title = titleMatch ? titleMatch[1].trim() : fallbackTitle;

  const introMatch = text.match(
    /1\.\s*INTRODUCTION\s*\n([\s\S]*?)(?=2\.\s*OBJECTIVES|$)/i,
  );
  const introduction = introMatch ? introMatch[1].trim() : "";

  const objectivesMatch = text.match(
    /2\.\s*OBJECTIVES\s*\n([\s\S]*?)(?=3\.\s*METHODOLOGY|$)/i,
  );
  const objectives = objectivesMatch
    ? objectivesMatch[1]
        .split("\n")
        .filter((l) => l.trim().startsWith("-") || l.trim().match(/^\d+\./))
        .map((l) => l.replace(/^[-\d.]\s*/, "").trim())
        .filter(Boolean)
    : [];

  const methodologyMatch = text.match(
    /3\.\s*METHODOLOGY\s*\n([\s\S]*?)(?=4\.\s*CHAPTER|$)/i,
  );
  const methodology = methodologyMatch ? methodologyMatch[1].trim() : "";

  const chapterPlan: Synopsis["chapterPlan"] = [];
  const chapterRegex = /(\d+)\.\s*([^:]+)[:\s]*([^\n]+)/gi;
  let match;
  while ((match = chapterRegex.exec(text)) !== null) {
    const chapterNum = parseInt(match[1]);
    if (chapterNum >= 4 && chapterNum <= 8) {
      chapterPlan.push({
        chapter: chapterNum - 3,
        title: match[2].trim(),
        description: match[3].trim(),
      });
    }
  }

  const outcomesMatch = text.match(
    /5\.\s*EXPECTED\s*OUTCOMES\s*\n([\s\S]*?)(?=6\.\s*REFERENCES|$)/i,
  );
  const expectedOutcomes = outcomesMatch
    ? outcomesMatch[1]
        .split("\n")
        .filter((l) => l.trim().startsWith("-") || l.trim().match(/^\d+\./))
        .map((l) => l.replace(/^[-\d.]\s*/, "").trim())
        .filter(Boolean)
    : [];

  const referencesMatch = text.match(/6\.\s*REFERENCES\s*\n([\s\S]*?)$/i);
  const references = referencesMatch
    ? referencesMatch[1]
        .split("\n")
        .filter((l) => l.trim())
        .map((l) => l.trim())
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