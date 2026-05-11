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

const dissertationPrompt = ChatPromptTemplate.fromTemplate(
  "Write a comprehensive academic dissertation about: {query}. " +
  "Use this research data: {synthesisData}. " +
  "The dissertation MUST have at least 6 chapters, each with substantial content (500-1000 words per chapter). " +
  "Include chapters such as: Introduction, Literature Review, Methodology, Analysis, Discussion, Conclusion. " +
  "Return ONLY valid JSON format with title (string), chapters (array of objects with title and content as strings), and references (array of strings)."
);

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
  synthesisData: string,
  query: string,
): Promise<Dissertation> {
  try {
    const chatModel = getModel();
    const chain = dissertationPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({ synthesisData, query });

    const dissResult = parseDissertation(result, query);
    const dissWords = dissResult.chapters.reduce((s, ch) => s + ch.content.split(/\s+/).length, 0);
    console.log(`[Dissertation] ${dissResult.chapters.length} chapters, ~${dissWords}w, ${dissResult.references.length} refs`);
    return dissResult;
  } catch (error) {
    console.error("Dissertation generation error:", error);
    return {
      title: query,
      chapters: [
        { number: 1, title: "Introduction", content: "Chapter content unavailable due to error." },
        { number: 2, title: "Literature Review", content: "Chapter content unavailable due to error." },
        { number: 3, title: "Research Methodology", content: "Chapter content unavailable due to error." },
        { number: 4, title: "Data Analysis and Findings", content: "Chapter content unavailable due to error." },
        { number: 5, title: "Discussion", content: "Chapter content unavailable due to error." },
        { number: 6, title: "Conclusion and Recommendations", content: "Chapter content unavailable due to error." },
      ],
      references: [],
      totalChapters: 6,
      wordCount: 0,
    };
  }
}

function parseDissertation(text: string, fallbackTitle: string): Dissertation {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const cleaned = validateAndCleanOutput(parsed as Record<string, unknown>, true) as Record<string, unknown>;
      const chapters = Array.isArray(cleaned.chapters) ? (cleaned.chapters as Array<{title?: string; content?: string}>).map((ch: any, idx: number) => ({
        number: idx + 1,
        title: ch?.title || `Chapter ${idx + 1}`,
        content: ch?.content || "",
      })) : [];
      
      return {
        title: (cleaned.title as string) || fallbackTitle,
        chapters,
        references: Array.isArray(cleaned.references) ? cleaned.references.filter(Boolean) as string[] : [],
        totalChapters: chapters.length,
        wordCount: text.split(/\s+/).length,
      };
    }
  } catch (e) {
    // Fall through to markdown parser
  }

  // Fallback: parse markdown format
  const chapterRegex = /(?:CHAPTER|Chapter)\s+(\d+)[:\s]+([^\n]+)\n([\s\S]*?)(?=(?:CHAPTER|Chapter)\s+\d+:|$)/gi;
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
    const words = text.split(/\s+/);
    const wordsPerChapter = Math.max(500, Math.floor(words.length / 6));
    const sectionTitles = [
      "Introduction", "Literature Review", "Methodology",
      "Analysis and Findings", "Discussion", "Conclusion and Recommendations",
    ];
    sectionTitles.forEach((title, idx) => {
      const start = idx * wordsPerChapter;
      const end = Math.min(start + wordsPerChapter, words.length);
      const content = words.slice(start, end).join(" ");
      if (content.trim().length > 50) {
        chapters.push({ number: idx + 1, title, content: content.trim() });
      }
    });
    if (chapters.length === 0) {
      chapters.push({ number: 1, title: "Introduction", content: text.slice(0, 3000) });
    }
  }

  const referencesMatch = text.match(/(?:REFERENCES|References)(?:\s+\([^)]+\))?\s*\n([\s\S]*?)$/i);
  const references = referencesMatch
    ? referencesMatch[1].split("\n").filter((l) => l.trim()).map((l) => l.trim())
    : [];

  return {
    title: extractTitle(text) || fallbackTitle,
    chapters,
    references,
    totalChapters: chapters.length,
    wordCount: text.split(/\s+/).length,
  };
}

function extractTitle(text: string): string | null {
  const titleMatch = text.match(/(?:TITLE|Title)[:\s]*(.+)/i);
  return titleMatch ? titleMatch[1].trim() : null;
}