import type { PlagiarismResult, FlaggedSection } from "../types/schema";

export interface SimilarityConfig {
  semanticWeight: number;
  lexicalWeight: number;
  citationWeight: number;
  threshold: number;
  minSentenceLength: number;
  ngramSizes: number[];
}

export interface SimilarityResult {
  semanticScore: number;
  lexicalScore: number;
  citationCoverage: number;
  finalScore: number;
  flaggedSections: FlaggedSection[];
  needsRewrite: boolean;
}

const DEFAULT_CONFIG: SimilarityConfig = {
  semanticWeight: 0.5,
  lexicalWeight: 0.3,
  citationWeight: 0.2,
  threshold: 30,
  minSentenceLength: 20,
  ngramSizes: [3, 5],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 0);
}

function generateNgrams(tokens: string[], n: number): Map<string, number> {
  const ngrams = new Map<string, number>();

  for (let i = 0; i <= tokens.length - n; i++) {
    const ngram = tokens.slice(i, i + n).join(" ");
    ngrams.set(ngram, (ngrams.get(ngram) || 0) + 1);
  }

  return ngrams;
}

function computeNgramOverlap(
  tokens1: string[],
  tokens2: string[],
  n: number,
): number {
  const ngrams1 = generateNgrams(tokens1, n);
  const ngrams2 = generateNgrams(tokens2, n);

  if (ngrams1.size === 0 || ngrams2.size === 0) return 0;

  let overlap = 0;
  let total = 0;

  for (const [ngram, count1] of ngrams1) {
    const count2 = ngrams2.get(ngram) || 0;
    if (count2 > 0) {
      overlap += Math.min(count1, count2);
    }
    total += count1;
  }

  return total > 0 ? (overlap / total) * 100 : 0;
}

function computeLexicalSimilarity(text: string, sources: string[]): number {
  const tokens = tokenize(text);
  
  if (tokens.length === 0 || sources.length === 0) return 0;

  let maxSimilarity = 0;

  for (const source of sources) {
    const sourceTokens = tokenize(source);
    let totalOverlap = 0;

    for (const nSize of [3, 5]) {
      totalOverlap += computeNgramOverlap(tokens, sourceTokens, nSize);
    }

    const avgOverlap = totalOverlap / 2;
    maxSimilarity = Math.max(maxSimilarity, avgOverlap);
  }

  return Math.min(maxSimilarity, 100);
}

function computeCitationCoverage(text: string): number {
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
  
  if (sentences.length === 0) return 100;

  const citationPatterns = [
    /\[(\d+)\]/g,
    /\(\d+\)/g,
    /[A-Z][a-z]+\s+\d{4}/g,
    /et\s+al/gi,
    /see\s+(?:表|图|fig|table)\s+\d+/gi,
  ];

  let citedSentences = 0;

  for (const sentence of sentences) {
    for (const pattern of citationPatterns) {
      if (pattern.test(sentence)) {
        citedSentences++;
        break;
      }
    }
  }

  return (citedSentences / sentences.length) * 100;
}

function findFlaggedSections(
  text: string,
  sources: string[],
  threshold: number,
  minLength: number,
): FlaggedSection[] {
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > minLength);
  const flagged: FlaggedSection[] = [];

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i];
    let maxSimilarity = 0;
    let matchedSource: string | undefined;

    for (const source of sources) {
      const sourceTokens = tokenize(source);
      const sentenceTokens = tokenize(sentence);
      
      for (const n of [3, 5]) {
        const similarity = computeNgramOverlap(sentenceTokens, sourceTokens, n);
        if (similarity > maxSimilarity) {
          maxSimilarity = similarity;
          matchedSource = source.slice(0, 50);
        }
      }
    }

    if (maxSimilarity > threshold) {
      let startIndex = 0;
      for (let j = 0; j < i; j++) {
        startIndex += sentences[j].length + 1;
      }

      flagged.push({
        text: sentence.slice(0, 200),
        startIndex,
        endIndex: startIndex + sentence.length,
        similarity: maxSimilarity,
        matchedSource,
      });
    }
  }

  return flagged;
}

export function computeSimilarity(
  text: string,
  sources: string[],
  config: Partial<SimilarityConfig> = {},
): SimilarityResult {
  const cfg = { ...DEFAULT_CONFIG, ...config };

  const semanticScore = computeLexicalSimilarity(text, sources);

  const lexicalScore = computeLexicalSimilarity(text, sources);

  const citationCoverage = computeCitationCoverage(text);

  const finalScore =
    cfg.semanticWeight * semanticScore +
    cfg.lexicalWeight * lexicalScore +
    cfg.citationWeight * (100 - citationCoverage);

  const cappedScore = Math.min(Math.round(finalScore), 100);

  const flaggedSections = findFlaggedSections(
    text,
    sources,
    cfg.threshold,
    cfg.minSentenceLength,
  );

  return {
    semanticScore: Math.round(semanticScore),
    lexicalScore: Math.round(lexicalScore),
    citationCoverage: Math.round(citationCoverage),
    finalScore: cappedScore,
    flaggedSections: flaggedSections.slice(0, 10),
    needsRewrite: cappedScore > cfg.threshold,
  };
}

export function computePlagiarismScore(
  text: string,
  sources: string[],
  threshold = 30,
): PlagiarismResult {
  const result = computeSimilarity(text, sources, { threshold });

  return {
    plagiarismScore: result.finalScore,
    flaggedSections: result.flaggedSections,
    needsRewrite: result.needsRewrite,
  };
}

export function extractSentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
}

export function detectHighRiskSections(
  text: string,
  sources: string[],
): string[] {
  const result = computeSimilarity(text, sources, { threshold: 50 });
  return result.flaggedSections.map((s) => s.text);
}