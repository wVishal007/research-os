import type { Plugin, PluginContext, PluginResult, DebateOutput, Argument, JudgeVerdict } from "../types/schema";
import { EventBus } from "../../.opencode/core/event-bus";

export { DebateOutput, Argument, JudgeVerdict };

export interface DebateConfig {
  forLabel: string;
  conLabel: string;
  minArguments: number;
  maxArguments: number;
}

const DEFAULT_CONFIG: DebateConfig = {
  forLabel: "Benefits",
  conLabel: "Concerns",
  minArguments: 2,
  maxArguments: 5,
};

function parseArguments(text: string, type: "pro" | "con"): Argument[] {
  const args: Argument[] = [];

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const positions = parsed.for_position || parsed.forPosition || parsed.pro || parsed[type];
      
      if (positions && Array.isArray(positions.arguments)) {
        for (const arg of positions.arguments) {
          args.push({
            claim: String(arg.claim || arg.argument || ""),
            evidence: String(arg.evidence || arg.supporting_evidence || ""),
            source: Array.isArray(arg.sources) ? arg.sources[0] : undefined,
          });
        }
      }
    }
  } catch {
    // Fall through to regex parsing
  }

  if (args.length === 0) {
    const claimPattern = type === "pro" 
      ? /(?:benefits?|advantages?|pros?|supporting|for)(?:\s+position)?:?\s*([^.]{20,})/gi
      : /(?:concerns?|disadvantages?|cons?|against|opposing)(?:\s+position)?:?\s*([^.]{20,})/gi;
    
    let match;
    while ((match = claimPattern.exec(text)) !== null && args.length < DEFAULT_CONFIG.maxArguments) {
      args.push({
        claim: match[1].trim(),
        evidence: "",
        source: undefined,
      });
    }
  }

  return args.slice(0, DEFAULT_CONFIG.maxArguments);
}

function parseJudge(text: string): JudgeVerdict {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      
      return {
        verdict: String(parsed.verdict || parsed.reasoning || ""),
        reasoning: String(parsed.reasoning || ""),
        winner: (parsed.winner as "pro" | "con" | "neutral") || "neutral",
        score: {
          pro: typeof parsed.score?.pro === "number" ? parsed.score.pro : 50,
          con: typeof parsed.score?.con === "number" ? parsed.score.con : 50,
        },
        keyInsights: Array.isArray(parsed.keyInsights) 
          ? parsed.keyInsights.map(String) 
          : [],
      };
    }
  } catch {
    // Fall through
  }

  const winnerMatch = text.match(/(?:winner|verdict):\s*(pro|con|neutral)/i);
  const scoreMatch = text.match(/score:?\s*(\d+)\s*[-–]\s*(\d+)/i);

  return {
    verdict: text.slice(0, 200),
    reasoning: text.slice(0, 500),
    winner: winnerMatch ? (winnerMatch[1].toLowerCase() as "pro" | "con" | "neutral") : "neutral",
    score: scoreMatch 
      ? { pro: parseInt(scoreMatch[1]), con: parseInt(scoreMatch[2]) }
      : { pro: 50, con: 50 },
    keyInsights: [],
  };
}

async function runProAgent(
  query: string,
  researchContent: string,
): Promise<Argument[]> {
  const prompt = `Analyze the following topic from a SUPPORTING/FOR perspective.

TOPIC: ${query}

RESEARCH CONTENT:
${researchContent.slice(0, 3000)}

Provide your arguments in JSON format:
{
  "arguments": [
    {"claim": "argument statement", "evidence": "supporting evidence", "sources": ["source1"]}
  ]
}

Return ONLY valid JSON.`;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, temperature: 0.7 }),
    });

    const data = await response.json();
    return parseArguments(data.content || "", "pro");
  } catch (error) {
    console.error("Pro agent error:", error);
    return [];
  }
}

async function runConAgent(
  query: string,
  researchContent: string,
): Promise<Argument[]> {
  const prompt = `Analyze the following topic from an OPPOSING/AGAINST perspective.

TOPIC: ${query}

RESEARCH CONTENT:
${researchContent.slice(0, 3000)}

Provide your arguments in JSON format:
{
  "arguments": [
    {"claim": "argument statement", "evidence": "supporting evidence", "sources": ["source1"]}
  ]
}

Return ONLY valid JSON.`;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, temperature: 0.7 }),
    });

    const data = await response.json();
    return parseArguments(data.content || "", "con");
  } catch (error) {
    console.error("Con agent error:", error);
    return [];
  }
}

async function runJudgeAgent(
  query: string,
  proArgs: Argument[],
  conArgs: Argument[],
): Promise<JudgeVerdict> {
  const prompt = `Evaluate the following debate arguments and determine a winner.

TOPIC: ${query}

PRO (SUPPORTING) ARGUMENTS:
${proArgs.map((a, i) => `${i + 1}. ${a.claim}`).join("\n")}

CON (OPPOSING) ARGUMENTS:
${conArgs.map((a, i) => `${i + 1}. ${a.claim}`).join("\n")}

Provide your judgment in JSON format:
{
  "winner": "pro" | "con" | "neutral",
  "score": {"pro": 0-100, "con": 0-100},
  "reasoning": "your analysis",
  "keyInsights": ["insight1", "insight2"]
}

Return ONLY valid JSON.`;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, temperature: 0.5 }),
    });

    const data = await response.json();
    return parseJudge(data.content || "");
  } catch (error) {
    console.error("Judge agent error:", error);
    return {
      verdict: "Unable to determine winner",
      reasoning: "Analysis failed",
      winner: "neutral",
      score: { pro: 50, con: 50 },
      keyInsights: [],
    };
  }
}

export function createDebatePlugin(config: Partial<DebateConfig> = {}): Plugin {
  const pluginConfig = { ...DEFAULT_CONFIG, ...config };

  return {
    name: "debate-plugin",
    purpose: "Implements 3-agent system (Pro/Con/Judge) for structured debate analysis",
    
    async execute(context: PluginContext): Promise<PluginResult<DebateOutput>> {
      const query = context.query;
      const researchContent = typeof context.input === "string" 
        ? context.input 
        : JSON.stringify(context.input);

      if (!query || !researchContent) {
        return {
          success: false,
          error: "Query and research content required for debate",
          data: createDefaultDebateOutput(),
        };
      }

      await EventBus.emit("onDebateStart", { query });

      const startTime = Date.now();

      const [proArgs, conArgs] = await Promise.all([
        runProAgent(query, researchContent),
        runConAgent(query, researchContent),
      ]);

      const judgeVerdict = await runJudgeAgent(query, proArgs, conArgs);

      const balancedConclusion = generateBalancedConclusion(
        query,
        proArgs,
        conArgs,
        judgeVerdict,
      );

      const debateOutput: DebateOutput = {
        pro: proArgs,
        con: conArgs,
        judge: judgeVerdict,
        balancedConclusion,
        timestamp: new Date().toISOString(),
      };

      await EventBus.emit("onDebateComplete", {
        query,
        executionTime: Date.now() - startTime,
        proCount: proArgs.length,
        conCount: conArgs.length,
        winner: judgeVerdict.winner,
      });

      return {
        success: true,
        data: debateOutput,
        metadata: {
          executionTime: Date.now() - startTime,
          argumentsCount: proArgs.length + conArgs.length,
        },
      };
    },
  };
}

function generateBalancedConclusion(
  query: string,
  proArgs: Argument[],
  conArgs: Argument[],
  judge: JudgeVerdict,
): string {
  const winner = judge.winner;
  const winnerLabel = winner === "pro" ? "supporting" : winner === "con" ? "opposing" : "neutral on";
  
  const summary = `This analysis examined ${query} from both perspectives. The evidence analyzed shows ${proArgs.length} arguments supporting and ${conArgs.length} arguments opposing the topic. After evaluation, the analysis leans towards the ${winnerLabel} position based on the quality and quantity of evidence presented.`;
  
  return summary;
}

export const debatePlugin = createDebatePlugin();

export function createDefaultDebateOutput(): DebateOutput {
  return {
    pro: [],
    con: [],
    judge: {
      verdict: "",
      reasoning: "",
      winner: "neutral",
      score: { pro: 0, con: 0 },
      keyInsights: [],
    },
    balancedConclusion: "",
    timestamp: new Date().toISOString(),
  };
}
