import { z } from "zod";
import type { Plugin, PluginContext, PluginResult, PlagiarismResult, FlaggedSection } from "../types/schema";

const PlagiarismResultSchema = z.object({
  plagiarismScore: z.number().min(0).max(100).default(0),
  flaggedSections: z.array(z.object({
    text: z.string(),
    startIndex: z.number(),
    endIndex: z.number(),
    similarity: z.number(),
    matchedSource: z.string().optional(),
  })).default([]),
  needsRewrite: z.boolean().default(false),
});

function calculateSimilarity(text1: string, text2: string): number {
  const words1 = text1.toLowerCase().split(/\s+/);
  const words2 = text2.toLowerCase().split(/\s+/);
  
  if (words1.length === 0 || words2.length === 0) return 0;

  const set1 = new Set(words1);
  const set2 = new Set(words2);
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  
  return (intersection.size / Math.max(set1.size, set2.size)) * 100;
}

function findFlaggedSections(text: string, sources: string[]): FlaggedSection[] {
  const flagged: FlaggedSection[] = [];
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);

  for (const sentence of sentences.slice(0, 20)) {
    for (const source of sources.slice(0, 10)) {
      const similarity = calculateSimilarity(sentence, source);
      if (similarity > 60) {
        flagged.push({
          text: sentence.trim(),
          startIndex: text.indexOf(sentence),
          endIndex: text.indexOf(sentence) + sentence.length,
          similarity,
          matchedSource: source.slice(0, 100),
        });
        break;
      }
    }
  }

  return flagged;
}

const COMMON_PHRASES = [
  "in conclusion", "it is important to note", "research shows",
  "studies have shown", "according to", "as mentioned",
  "on the other hand", "furthermore", "moreover",
];

function countRepetitions(text: string): number {
  const words = text.toLowerCase().split(/\s+/);
  const wordFreq = new Map<string, number>();
  
  for (const word of words) {
    if (word.length > 4) {
      wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
    }
  }

  let repetitions = 0;
  for (const count of wordFreq.values()) {
    if (count > 3) repetitions += count - 3;
  }

  return repetitions;
}

export async function plagiarismPlugin(context: PluginContext): Promise<PluginResult<PlagiarismResult>> {
  try {
    const { output } = context;

    if (!output || typeof output !== "object") {
      return { success: false, error: "No output to check" };
    }

    const o = output as Record<string, unknown>;
    const sections = (o.sections as string[] | undefined) || [];
    const summary = String(o.summary || "");
    
    const fullText = [...sections, summary].join(" ");
    const sources = (o.sources as string[] | undefined) || [];

    if (fullText.length < 50) {
      return {
        success: true,
        data: { plagiarismScore: 0, flaggedSections: [], needsRewrite: false },
      };
    }

    const flaggedSections = findFlaggedSections(fullText, sources);
    const repetitionCount = countRepetitions(fullText);
    
    let similarityScore = 0;
    if (sources.length > 0) {
      for (const section of sections.slice(0, 5)) {
        for (const source of sources.slice(0, 5)) {
          similarityScore = Math.max(similarityScore, calculateSimilarity(section, source));
        }
      }
    }

    const repetitionPenalty = Math.min(repetitionCount * 5, 30);
    const flaggedPenalty = Math.min(flaggedSections.length * 8, 25);
    
    const plagiarismScore = Math.min(100, Math.round(similarityScore * 0.5 + repetitionPenalty + flaggedPenalty));
    const needsRewrite = plagiarismScore > 60;

    const pluginOutput = { plagiarismScore, flaggedSections, needsRewrite };
    const zodCheck = PlagiarismResultSchema.safeParse(pluginOutput);
    if (!zodCheck.success) {
      console.warn("[PlagiarismPlugin] Zod validation failed:", zodCheck.error.issues.slice(0, 2).map(i => i.message).join(", "));
    }

    return { success: true, data: pluginOutput };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Plagiarism check failed" };
  }
}

export const plagiarismCheckPlugin: Plugin = {
  name: "plagiarism",
  execute: plagiarismPlugin,
};
