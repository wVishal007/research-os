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

const PRO_AGENT_PROMPT = `You are the PRO agent in a structured debate. Your role is to argue IN FAVOR of the given topic with substantial depth and evidence.

TOPIC: {query}

RESEARCH CONTENT:
{researchContent}

YOUR TASK:
1. Identify 4-6 detailed arguments that SUPPORT this topic
2. For each argument, provide:
   - A clear, detailed claim statement (50-100 words)
   - Specific supporting evidence from the research (100-200 words)
   - Source references (2-4 sources per argument)
3. Identify your STRONGEST point with detailed reasoning (100-200 words)

STRICT REQUIREMENTS:
- arguments array: exactly 4-6 argument objects
- evidence field: comprehensive evidence summary synthesizing all arguments (200-400 words)
- strongestPoint field: your most compelling argument with full explanation (100-200 words)

Return ONLY a JSON object with this exact structure:
{{
  "arguments": [
    {{
      "claim": "detailed statement of the argument (50-100 words)",
      "evidence": "specific supporting evidence from research (100-200 words)",
      "sources": ["source1", "source2", "source3"]
    }}
  ],
  "evidence": "Comprehensive evidence summary synthesizing all arguments (200-400 words)",
  "strongestPoint": "Most compelling argument with detailed reasoning (100-200 words)"
}}

Do NOT include any text outside the JSON.`;

const CON_AGENT_PROMPT = `You are the CON agent in a structured debate. Your role is to argue AGAINST the given topic with substantial depth and evidence.

TOPIC: {query}

RESEARCH CONTENT:
{researchContent}

YOUR TASK:
1. Identify 4-6 detailed arguments that OPPOSE this topic
2. For each argument, provide:
   - A clear, detailed claim statement (50-100 words)
   - Specific supporting evidence from the research (100-200 words)
   - Source references (2-4 sources per argument)
3. Identify your STRONGEST point with detailed reasoning (100-200 words)

STRICT REQUIREMENTS:
- arguments array: exactly 4-6 argument objects
- evidence field: comprehensive evidence summary synthesizing all arguments (200-400 words)
- strongestPoint field: your most compelling argument with full explanation (100-200 words)

Return ONLY a JSON object with this exact structure:
{{
  "arguments": [
    {{
      "claim": "detailed statement of the argument (50-100 words)",
      "evidence": "specific supporting evidence from research (100-200 words)",
      "sources": ["source1", "source2", "source3"]
    }}
  ],
  "evidence": "Comprehensive evidence summary synthesizing all arguments (200-400 words)",
  "strongestPoint": "Most compelling argument with detailed reasoning (100-200 words)"
}}

Do NOT include any text outside the JSON.`;

const JUDGE_AGENT_PROMPT = `You are the JUDGE agent. Your role is to evaluate the PRO and CON arguments with thorough analysis and determine a winner.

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
   - Depth of reasoning
2. Determine the winner: "pro", "con", or "tie"
3. Provide detailed reasoning (400-600 words)
4. Extract 5-8 key insights for the balanced conclusion

STRICT REQUIREMENTS:
- reasoning field: comprehensive analysis weighing each side (400-600 words)
- keyInsights array: 5-8 specific insights extracted from both arguments

Return ONLY a JSON object with this exact structure:
{{
  "winner": "pro" | "con" | "tie",
  "score": {{ "pro": number, "con": number }},
  "reasoning": "Your detailed analysis weighing each side (400-600 words)",
  "keyInsights": ["insight1", "insight2", "insight3", "insight4", "insight5"]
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
    confidence: number;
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
      confidence: 50,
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

function repairJSON(text: string): string {
  let fixed = text;
  fixed = fixed.replace(/,\s*([}\]])/g, '$1');
  fixed = fixed.replace(/([{,]\s*)(\w[\w]*)(\s*:\s*)/g, '$1"$2"$3');
  fixed = fixed.replace(/\\'/g, "'");
  let depth = 0;
  for (let i = 0; i < fixed.length; i++) {
    const ch = fixed[i];
    if (ch === '{' || ch === '[') depth++;
    else if (ch === '}' || ch === ']') depth--;
  }
  while (depth > 0) { fixed += '}'; depth--; }
  while (depth < 0) { fixed = fixed.replace(/^[^{[]+/, ''); depth = 0; }
  return fixed;
}

function parseJudgeResult(text: string): DebateAnalysisResult["judgeAnalysis"] {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const repaired = repairJSON(jsonMatch[0]);
      const parsed = JSON.parse(repaired);
      const cleaned = validateAndCleanOutput(parsed as Record<string, unknown>) as Record<string, unknown>;
      
      const score = cleaned.score as Record<string, number> | undefined;
      const insights = cleaned.keyInsights as Array<unknown> | undefined;
      const pro = typeof score?.pro === "number" ? score.pro : 50;
      const con = typeof score?.con === "number" ? score.con : 50;
      
      return {
        winner: (cleaned.winner as "pro" | "con" | "tie") || "tie",
        score: { pro, con },
        reasoning: String(cleaned.reasoning || ""),
        keyInsights: Array.isArray(insights) ? insights.map(String).slice(0, 5) : [],
        confidence: Math.round((pro + con) / 2),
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
    confidence: 50,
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
  let [proResult, conResult] = await Promise.all([
    runProAgent(query, researchContent),
    runConAgent(query, researchContent),
  ]);
  if (proResult.arguments.length === 0) {
    console.log("[Debate] Pro returned 0 args, retrying once");
    proResult = await runProAgent(query, researchContent);
  }
  if (conResult.arguments.length === 0) {
    console.log("[Debate] Con returned 0 args, retrying once");
    conResult = await runConAgent(query, researchContent);
  }

  const proArgsText = JSON.stringify(proResult.arguments);
  const conArgsText = JSON.stringify(conResult.arguments);

  const judgeResult = await runJudgeAgent(query, proArgsText, conArgsText);

  const balancedConclusion = generateBalancedConclusion(
    query,
    proResult,
    conResult,
    judgeResult,
  );

  console.log(`[Debate] Pro: ${proResult.arguments.length} args, Con: ${conResult.arguments.length} args, Winner: ${judgeResult.winner}`);

  return {
    forPosition: proResult,
    againstPosition: conResult,
    balancedConclusion,
    judgeAnalysis: judgeResult,
  };
}