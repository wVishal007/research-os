import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";
import { validateAndCleanOutput } from "../utils";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel(temperature = 0.7) {
  if (!model) {
    model = createFastModel(temperature);
  }
  return model;
}

const PRO_AGENT_PROMPT = `You are the PRO agent in a structured debate. Your role is to argue IN FAVOR of the given topic.

TOPIC: {query}

RESEARCH CONTENT:
{researchContent}

YOUR TASK:
1. Identify and list all arguments that SUPPORT this topic
2. For each argument, provide:
   - A clear claim statement
   - Supporting evidence from the research
   - Source references
3. Identify your STRONGEST point

Return ONLY a JSON object with this exact structure:
{{
  "arguments": [
    {{
      "claim": "clear statement of the argument",
      "evidence": "supporting evidence from research",
      "sources": ["source1", "source2"]
    }}
  ],
  "evidence": "Overall evidence summary",
  "strongestPoint": "Your most compelling argument"
}}

Do NOT include any text outside the JSON.`;

const CON_AGENT_PROMPT = `You are the CON agent in a structured debate. Your role is to argue AGAINST the given topic.

TOPIC: {query}

RESEARCH CONTENT:
{researchContent}

YOUR TASK:
1. Identify and list all arguments that OPPOSE this topic
2. For each argument, provide:
   - A clear claim statement
   - Supporting evidence from the research
   - Source references
3. Identify your STRONGEST point

Return ONLY a JSON object with this exact structure:
{{
  "arguments": [
    {{
      "claim": "clear statement of the argument",
      "evidence": "supporting evidence from research",
      "sources": ["source1", "source2"]
    }}
  ],
  "evidence": "Overall evidence summary",
  "strongestPoint": "Your most compelling argument"
}}

Do NOT include any text outside the JSON.`;

const JUDGE_AGENT_PROMPT = `You are the JUDGE agent. Your role is to evaluate the PRO and CON arguments fairly and determine a winner.

TOPIC: {query}

PRO ARGUMENTS:
{proArguments}

CON ARGUMENTS:
{conArguments}

YOUR TASK:
1. Score each side (0-100) based on:
   - Quality and relevance of evidence
   - Logical strength of arguments
   - Number of compelling points
2. Determine the winner: "pro", "con", or "tie"
3. Provide clear reasoning
4. Extract key insights for the balanced conclusion

Return ONLY a JSON object with this exact structure:
{{
  "winner": "pro" | "con" | "tie",
  "score": {{ "pro": number, "con": number }},
  "reasoning": "Your detailed analysis",
  "keyInsights": ["insight1", "insight2", "insight3"]
}}

Do NOT include any text outside the JSON.`;

export interface Argument {
  claim: string;
  evidence: string;
  sources: string[];
}

export interface AgentPosition {
  arguments: Argument[];
  evidence: string;
  strongestPoint: string;
}

export interface DebateAnalysisResult {
  forPosition: AgentPosition;
  againstPosition: AgentPosition;
  balancedConclusion: string;
  judgeAnalysis: {
    winner: "pro" | "con" | "tie";
    score: { pro: number; con: number };
    reasoning: string;
    keyInsights: string[];
  };
}

async function runProAgent(
  query: string,
  researchContent: string,
): Promise<AgentPosition> {
  try {
    const chatModel = getModel(0.7);
    const prompt = ChatPromptTemplate.fromTemplate(PRO_AGENT_PROMPT);
    const chain = prompt.pipe(chatModel).pipe(new StringOutputParser());
    
    const result = await chain.invoke({
      query,
      researchContent: researchContent.slice(0, 4000),
    });

    return parsePositionResult(result);
  } catch (error) {
    console.error("Pro agent error:", error);
    return {
      arguments: [],
      evidence: "Analysis unavailable",
      strongestPoint: "N/A",
    };
  }
}

async function runConAgent(
  query: string,
  researchContent: string,
): Promise<AgentPosition> {
  try {
    const chatModel = getModel(0.7);
    const prompt = ChatPromptTemplate.fromTemplate(CON_AGENT_PROMPT);
    const chain = prompt.pipe(chatModel).pipe(new StringOutputParser());
    
    const result = await chain.invoke({
      query,
      researchContent: researchContent.slice(0, 4000),
    });

    return parsePositionResult(result);
  } catch (error) {
    console.error("Con agent error:", error);
    return {
      arguments: [],
      evidence: "Analysis unavailable",
      strongestPoint: "N/A",
    };
  }
}

async function runJudgeAgent(
  query: string,
  proArguments: string,
  conArguments: string,
): Promise<DebateAnalysisResult["judgeAnalysis"]> {
  try {
    const chatModel = getModel(0.5);
    const prompt = ChatPromptTemplate.fromTemplate(JUDGE_AGENT_PROMPT);
    const chain = prompt.pipe(chatModel).pipe(new StringOutputParser());
    
    const result = await chain.invoke({
      query,
      proArguments,
      conArguments,
    });

    return parseJudgeResult(result);
  } catch (error) {
    console.error("Judge agent error:", error);
    return {
      winner: "tie",
      score: { pro: 50, con: 50 },
      reasoning: "Unable to determine winner",
      keyInsights: [],
    };
  }
}

function parsePositionResult(text: string): AgentPosition {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const cleaned = validateAndCleanOutput(parsed as Record<string, unknown>) as Record<string, unknown>;
      
      const args = cleaned.arguments as Array<Record<string, unknown>> | undefined;
      
      return {
        arguments: Array.isArray(args) 
          ? args.map(a => ({
              claim: String(a.claim || ""),
              evidence: String(a.evidence || ""),
              sources: Array.isArray(a.sources) ? a.sources.map(String) : [],
            }))
          : [],
        evidence: String(cleaned.evidence || ""),
        strongestPoint: String(cleaned.strongestPoint || cleaned.strongest_point || ""),
      };
    }
  } catch (e) {
    console.error("Parse error:", e);
  }
  
  return {
    arguments: [],
    evidence: "Unable to parse",
    strongestPoint: "N/A",
  };
}

function parseJudgeResult(text: string): DebateAnalysisResult["judgeAnalysis"] {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const cleaned = validateAndCleanOutput(parsed as Record<string, unknown>) as Record<string, unknown>;
      
      const score = cleaned.score as Record<string, number> | undefined;
      const insights = cleaned.keyInsights as Array<unknown> | undefined;
      
      return {
        winner: (cleaned.winner as "pro" | "con" | "tie") || "tie",
        score: {
          pro: typeof score?.pro === "number" ? score.pro : 50,
          con: typeof score?.con === "number" ? score.con : 50,
        },
        reasoning: String(cleaned.reasoning || ""),
        keyInsights: Array.isArray(insights) ? insights.map(String).slice(0, 5) : [],
      };
    }
  } catch (e) {
    console.error("Parse error:", e);
  }
  
  return {
    winner: "tie",
    score: { pro: 50, con: 50 },
    reasoning: "Unable to parse judge response",
    keyInsights: [],
  };
}

function generateBalancedConclusion(
  query: string,
  pro: AgentPosition,
  con: AgentPosition,
  judge: DebateAnalysisResult["judgeAnalysis"],
): string {
  const winner = judge?.winner || "tie";
  const winnerText = winner === "pro" 
    ? "The evidence slightly favors the PRO position" 
    : winner === "con" 
      ? "The evidence slightly favors the CON position"
      : "The evidence presents a balanced view";
  
  const proStrength = pro.arguments.length > 0 
    ? `${pro.arguments.length} arguments supporting the topic were identified.` 
    : "";
  const conStrength = con.arguments.length > 0 
    ? `${con.arguments.length} arguments opposing the topic were identified.` 
    : "";

  return `${winnerText} ${proStrength} ${conStrength} The analysis reveals nuanced perspectives on "${query}" that should be carefully considered when forming conclusions.`;
}

export async function runParallelDebate(
  query: string,
  researchContent: string,
  forLabel: string = "Benefits",
  againstLabel: string = "Concerns",
): Promise<DebateAnalysisResult> {
  const [proResult, conResult] = await Promise.all([
    runProAgent(query, researchContent),
    runConAgent(query, researchContent),
  ]);

  const proArgsText = JSON.stringify(proResult.arguments);
  const conArgsText = JSON.stringify(conResult.arguments);

  const judgeResult = await runJudgeAgent(query, proArgsText, conArgsText);

  const balancedConclusion = generateBalancedConclusion(
    query,
    proResult,
    conResult,
    judgeResult,
  );

  return {
    forPosition: proResult,
    againstPosition: conResult,
    balancedConclusion,
    judgeAnalysis: judgeResult,
  };
}