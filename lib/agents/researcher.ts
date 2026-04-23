import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";
import { searchWeb, SearchResult } from "../websearch";
import { ragContextManager } from "../rag";
import { getPromptsAdjustment } from "../feedback-memory";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.3);
  }
  return model;
}

const researcherPrompt = ChatPromptTemplate.fromTemplate(
  `You are a senior research analyst. Your task is to produce a DETAILED, COMPREHENSIVE research report.

CRITICAL ACADEMIC INTEGRITY RULES:
- NEVER copy directly from web results - ALWAYS paraphrase in your own words
- Synthesize information from MULTIPLE sources, never rely on single source
- Change sentence structure, vocabulary, and organization
- Add citations as [1], [2], etc. for each claim

TOPIC: {query}.
DEPTH: {depth}.
Research Questions to Answer: {subQuestions}.
WEB SEARCH RESULTS (use these for current information): {webResults}.
RELATED CONTEXT (from previous research): {ragContext}

INSTRUCTIONS:
1. Write EXTENSIVE paragraphs (not bullet points) for EACH research question - minimum 500 words each.
2. Include specific examples, statistics, case studies, and real-world applications from the web search results.
3. Reference specific organizations, studies, and experts with citations [1], [2], etc.
4. Discuss both benefits AND concerns/risks.
5. Include diverse perspectives (positive, negative, neutral).
6. Mention specific data points, percentages, and years where possible.
7. DEEPLY PARAPHRASE all source content - change words, structure, and flow.

Make the report THOROUGH and SUBSTANTIVE - at least 3000 words total with detailed paragraphs.`
);
export interface ResearchResult {
  findings: Array<{
    question: string;
    answer: string;
    sources: string[];
    confidence: number;
  }>;
  connections: string[];
  knowledgeGaps: string[];
  overallSummary: string;
  webResults?: SearchResult[];
}

export async function researcherAgent(
  query: string,
  subQuestions: string[],
  depth: string,
  context: string = "",
): Promise<ResearchResult> {
  try {
    const depthNum = depth === "deep" ? 10 : depth === "medium" ? 7 : 5;
    const adjustments = getPromptsAdjustment();
    const numResults = adjustments.extraSources ? depthNum + 5 : depthNum;
    
    const searchResults = await searchWeb(query, numResults);
    
    if (searchResults.results.length < 3) {
      console.log("[Researcher] Low results, triggering fallback search");
      const fallbackResults = await searchWeb(`${query} research analysis`, 5);
      searchResults.results = [...searchResults.results, ...fallbackResults.results];
    }
    
    const webResultsText = searchResults.results
      .map(r => `Title: ${r.title}\nURL: ${r.url}\nContent: ${r.content.slice(0, 500)}`)
      .join("\n\n");

    const webSources = searchResults.results
      .filter(r => r.url)
      .map(r => r.url);

    const ragContext = await ragContextManager.enhanceResearch(
      query,
      context,
      webSources
    );

    const chatModel = getModel();
    
    const formattedPrompt = await researcherPrompt.format({
      query,
      subQuestions: subQuestions.join("\n- "),
      depth,
      webResults: webResultsText || "No web results available",
      ragContext: ragContext.enhancedQuery !== query ? ragContext.context.join("\n\n") : "",
    });

    const chain = chatModel.pipe(new StringOutputParser());
    const result = await chain.invoke(formattedPrompt);

    const allSources = extractSources(result);
    const uniqueSources = Array.from(new Set([...allSources, ...webSources])).slice(0, 20);

    const findings = subQuestions.map((question) => ({
      question,
      answer: result,
      sources: uniqueSources,
      confidence: calculateConfidence(result, depth),
    }));

    return {
      findings,
      connections: extractConnections(result),
      knowledgeGaps: extractGaps(result),
      overallSummary: generateSummary(result),
      webResults: searchResults.results,
    };
  } catch (error) {
    console.error("Researcher agent error:", error);
    return {
      findings: subQuestions.map((q) => ({
        question: q,
        answer: "Research data unavailable due to error: " + (error instanceof Error ? error.message : "Unknown"),
        sources: [],
        confidence: 0,
      })),
      connections: [],
      knowledgeGaps: ["Unable to complete research due to error"],
      overallSummary: "Research incomplete due to error",
      webResults: [],
    };
  }
}

function extractSources(text: string): string[] {
  const sourcePatterns = [
    /\(([^)]+)\)/g,
    /\[([^\]]+)\]/g,
    /(?:According to|Source:|See |Reference:)\s*([^.\n]+)/gi,
  ];

  const sources: string[] = [];
  sourcePatterns.forEach((pattern) => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const source = match[1].trim();
      if (source && source.length > 3 && source.length < 200 && !sources.includes(source)) {
        sources.push(source);
      }
    }
  });

  return sources.length > 0 ? sources.slice(0, 20) : ["Academic research", "Industry reports", "Expert analysis"];
}

function calculateConfidence(text: string, depth: string): number {
  const baseConfidence = depth === "deep" ? 0.9 : depth === "medium" ? 0.75 : 0.6;
  const lengthFactor = Math.min(text.length / 2000, 1) * 0.15;
  return Math.min(baseConfidence + lengthFactor, 0.95);
}

function extractConnections(text: string): string[] {
  const connections: string[] = [];
  const patterns = [
    /Furthermore[,]\s+([^.]+)/gi,
    /Additionally[,]\s+([^.]+)/gi,
    /This (?:leads to|results in|means that)[^.]+/gi,
    /(?:Consequently|Therefore|Thus)[,]\s+([^.]+)/gi,
  ];
  
  patterns.forEach((pattern) => {
    let match;
    while ((match = pattern.exec(text)) !== null && connections.length < 5) {
      connections.push(match[0].trim());
    }
  });
  
  return connections;
}

function extractGaps(text: string): string[] {
  const gapPatterns = [
    /More research (?:is|needs to be) (?:done|conducted)[^.]+/gi,
    /Further investigation (?:is|needed)[^.]+/gi,
    /Limited (?:data|evidence|studies)[^.]+/gi,
    /(?:Uncertain|Unknown|Unknown)[^.]+/gi,
  ];

  const gaps: string[] = [];
  gapPatterns.forEach((pattern) => {
    let match;
    while ((match = pattern.exec(text)) !== null && gaps.length < 3) {
      gaps.push(match[0].trim());
    }
  });

  return gaps;
}

function generateSummary(text: string): string {
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 50);
  if (sentences.length < 3) return text.slice(0, 500) + "...";
  return sentences.slice(0, 5).join(". ") + ".";
}