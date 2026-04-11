import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.5);
  }
  return model;
}

const researcherPrompt =
  ChatPromptTemplate.fromTemplate(`You are an expert research agent specializing in comprehensive information gathering and multi-hop reasoning.

Original Query: {query}
Sub-questions to investigate: {subQuestions}
Research Depth: {depth}

Your task is to:
1. Research each sub-question thoroughly
2. Find connections between different pieces of information (multi-hop reasoning)
3. Gather diverse sources and perspectives
4. Identify key facts, statistics, and expert opinions
5. Note any gaps in the available information

Previous Research Context: {context}

Provide a comprehensive research summary including:
- Key findings for each sub-question
- Connections and patterns discovered
- Supporting evidence and sources
- Any areas requiring further investigation

Format your response with clear sections for each sub-question.`);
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
}

export async function researcherAgent(
  query: string,
  subQuestions: string[],
  depth: string,
  context: string = "",
): Promise<ResearchResult> {
  try {
    const chatModel = getModel();
    const formattedPrompt = await researcherPrompt.format({
      query,
      subQuestions: subQuestions.join("; "),
      depth,
      context,
    });

    const chain = chatModel.pipe(new StringOutputParser());
    const result = await chain.invoke(formattedPrompt);

    const findings = subQuestions.map((question, index) => {
      const sectionRegex = new RegExp(
        `${index + 1}[.)\\s].*?(?=\\d+\\.|${index + 2}[.)\\s]|$)`,
        "s",
      );
      const sectionMatch = result.match(sectionRegex);
      const answer = sectionMatch ? sectionMatch[0].trim() : result;

      return {
        question,
        answer,
        sources: extractSources(answer),
        confidence: calculateConfidence(answer, depth),
      };
    });

    return {
      findings,
      connections: extractConnections(result),
      knowledgeGaps: extractGaps(result),
      overallSummary: generateSummary(result),
    };
  } catch (error) {
    console.error("Researcher agent error:", error);
    return {
      findings: subQuestions.map((q) => ({
        question: q,
        answer: "Research data unavailable",
        sources: [],
        confidence: 0,
      })),
      connections: [],
      knowledgeGaps: ["Unable to complete research due to error"],
      overallSummary: "Research incomplete due to error",
    };
  }
}

function extractSources(text: string): string[] {
  const sourcePatterns = [
    /\(([^)]+)\)/g,
    /\[([^\]]+)\]/g,
    /According to ([^.]+)/gi,
    /Source: ([^.]+)/gi,
  ];

  const sources: string[] = [];
  sourcePatterns.forEach((pattern) => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const source = match[1].trim();
      if (source && !sources.includes(source)) {
        sources.push(source);
      }
    }
  });

  return sources.length > 0
    ? sources
    : ["General knowledge", "Research synthesis"];
}

function calculateConfidence(text: string, depth: string): number {
  const baseConfidence =
    depth === "deep" ? 0.9 : depth === "medium" ? 0.75 : 0.6;
  const lengthFactor = Math.min(text.length / 1000, 1) * 0.1;
  const sourceFactor = (text.match(/\d+\s+sources/gi) || []).length * 0.05;

  return Math.min(baseConfidence + lengthFactor + sourceFactor, 1);
}

function extractConnections(text: string): string[] {
  const connectionPatterns = [
    /This suggests that (.+)/gi,
    /Furthermore, (.+)/gi,
    /Additionally, (.+)/gi,
    /Related to (.+)/gi,
    /Connected to (.+)/gi,
  ];

  const connections: string[] = [];
  connectionPatterns.forEach((pattern) => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      connections.push(match[1].trim());
    }
  });

  return connections.slice(0, 5);
}

function extractGaps(text: string): string[] {
  const gapPatterns = [
    /More research needed on (.+)/gi,
    /Further investigation required for (.+)/gi,
    /Limited information available about (.+)/gi,
    /Gap in (.+)/gi,
  ];

  const gaps: string[] = [];
  gapPatterns.forEach((pattern) => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      gaps.push(match[1].trim());
    }
  });

  return gaps.length > 0 ? gaps : [];
}

function generateSummary(text: string): string {
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 30);
  if (sentences.length < 3) {
    return text.slice(0, 500) + "...";
  }
  return sentences.slice(0, 3).join(". ") + ".";
}