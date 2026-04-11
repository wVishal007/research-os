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

const dissertationPrompt =
  ChatPromptTemplate.fromTemplate(`You are an expert academic writer specializing in dissertations. Generate a comprehensive academic dissertation based on the provided research.

Research Report:
{reportContent}

Original Query: {query}

Generate a complete academic dissertation with the following structure:

---
CHAPTER 1: INTRODUCTION
1.1 Background of the Study
1.2 Problem Statement
1.3 Research Questions
1.4 Significance of the Study
1.5 Scope and Limitations
1.6 Definition of Terms

CHAPTER 2: LITERATURE REVIEW
2.1 Introduction
2.2 Theoretical Framework
2.3 Conceptual Framework
2.4 Review of Related Literature
2.5 Synthesis and Gap Analysis

CHAPTER 3: OBJECTIVES AND HYPOTHESIS
3.1 Research Objectives
3.2 Research Hypotheses
3.3 Variables and Operationalization
3.4 Assumptions

CHAPTER 4: METHODOLOGY
4.1 Research Design
4.2 Population and Sampling
4.3 Data Collection Methods
4.4 Data Analysis Techniques
4.5 Ethical Considerations
4.6 Validity and Reliability

CHAPTER 5: RESULTS AND DISCUSSION
5.1 Presentation of Findings
5.2 Analysis of Data
5.3 Discussion of Results
5.4 Comparison with Literature
5.5 Implications

CHAPTER 6: CONCLUSION AND RECOMMENDATIONS
6.1 Summary of Findings
6.2 Conclusions
6.3 Recommendations
6.4 Future Research Directions

REFERENCES (APA Format)
---`);

export interface DissertationChapter {
  number: number;
  title: string;
  content: string;
}

export interface Dissertation {
  title: string;
  chapters: DissertationChapter[];
  references: string[];
  totalChapters: number;
  wordCount: number;
}

export async function generateDissertation(
  reportContent: string,
  query: string,
): Promise<Dissertation> {
  try {
    const chatModel = getModel();
    const chain = dissertationPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({ reportContent, query });

    return parseDissertation(result, query);
  } catch (error) {
    console.error("Dissertation generation error:", error);
    return {
      title: query,
      chapters: [
        {
          number: 1,
          title: "Introduction",
          content: "Chapter content unavailable due to error.",
        },
        {
          number: 2,
          title: "Literature Review",
          content: "Chapter content unavailable due to error.",
        },
        {
          number: 3,
          title: "Objectives and Hypothesis",
          content: "Chapter content unavailable due to error.",
        },
        {
          number: 4,
          title: "Methodology",
          content: "Chapter content unavailable due to error.",
        },
        {
          number: 5,
          title: "Results and Discussion",
          content: "Chapter content unavailable due to error.",
        },
        {
          number: 6,
          title: "Conclusion and Recommendations",
          content: "Chapter content unavailable due to error.",
        },
      ],
      references: [],
      totalChapters: 6,
      wordCount: 0,
    };
  }
}

function parseDissertation(text: string, fallbackTitle: string): Dissertation {
  const chapterRegex =
    /(?:CHAPTER|Chapter)\s+(\d+)[:\s]+([^\n]+)\n([\s\S]*?)(?=(?:CHAPTER|Chapter)\s+\d+:|$)/gi;
  const chapters: DissertationChapter[] = [];

  let match;
  while ((match = chapterRegex.exec(text)) !== null) {
    chapters.push({
      number: parseInt(match[1]),
      title: match[2].trim(),
      content: match[3].trim(),
    });
  }

  if (chapters.length === 0) {
    const sectionRegex = /(?:CHAPTER|Chapter)\s+(\d+)[:\s]+([^\n]+)/gi;
    const sections: string[] = [];
    while ((match = sectionRegex.exec(text)) !== null) {
      sections.push(`${match[1]}. ${match[2].trim()}`);
    }

    chapters.push({
      number: 1,
      title: "Introduction",
      content:
        sections.length > 0
          ? `Chapters include: ${sections.join(", ")}`
          : text.slice(0, 2000),
    });
  }

  const referencesMatch = text.match(
    /(?:REFERENCES|References)(?:\s+\([^)]+\))?\s*\n([\s\S]*?)$/i,
  );
  const references = referencesMatch
    ? referencesMatch[1]
        .split("\n")
        .filter((l) => l.trim())
        .map((l) => l.trim())
    : [];

  const wordCount = text.split(/\s+/).length;

  return {
    title: extractTitle(text) || fallbackTitle,
    chapters,
    references,
    totalChapters: chapters.length,
    wordCount,
  };
}

function extractTitle(text: string): string | null {
  const titleMatch = text.match(/(?:TITLE|Title)[:\s]*(.+)/i);
  return titleMatch ? titleMatch[1].trim() : null;
}