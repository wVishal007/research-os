import { PipelineGuard, startPipeline, endPipeline, assertPipelineWithContext } from "./pipeline-guard";
import { EventBus } from "../../.opencode/core/event-bus";
import { ErrorHandler } from "../../.opencode/core/error-handler";

import { plannerAgent } from "../agents/planner";
import { researcherAgent, ResearchResult } from "../agents/researcher";
import { factCheckerAgent, FactCheckResult } from "../agents/factChecker";
import { contradictionAgent, ContradictionResult } from "../agents/contradiction";
import { reflectionAgent, ReflectionResult } from "../agents/reflection";
import { synthesisAgent, SynthesisResult } from "../agents/synthesis";
import { reportAgent, ReportResult } from "../agents/report";

import { promptMemoryPlugin } from "../../.opencode/plugins/prompt-memory";
import { validatorPlugin } from "../../.opencode/plugins/validator-plugin";
import { plagiarismPlugin } from "../../.opencode/plugins/plagiarism-plugin";
import { trustScorePlugin } from "../../.opencode/plugins/trust-score-plugin";
import { outputFormatterPlugin } from "../../.opencode/plugins/output-formatter";
import { rewritePlugin } from "../../.opencode/plugins/rewrite-plugin";
import { debatePlugin } from "../../.opencode/plugins/debate-plugin";

import type { ResearchOutput, PlagiarismResult, TrustScoreResult, DebateOutput } from "../../.opencode/core/schema";

export interface PipelineContext {
  query: string;
  depth: "basic" | "medium" | "deep";
  userId?: string;
  sessionId?: string;
  input?: unknown;
  output?: unknown;
  state?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface PipelineResult {
  success: boolean;
  output?: ResearchOutput;
  error?: string;
  executionTime: number;
  metadata: {
    pluginsRun: string[];
    validationPassed: boolean;
    plagiarismScore: number;
    trustScore: number;
    needsRewrite: boolean;
  };
}

const LLM_TIMEOUT_MS = 180000;

async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  errorMsg: string,
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error(`${errorMsg} (timeout after ${ms}ms)`)), ms),
  );
  return Promise.race([promise, timeoutPromise]);
}

function getIterations(depth: string): number {
  switch (depth) {
    case "basic": return 1;
    case "deep": return 3;
    default: return 2;
  }
}

export async function runResearchPipeline(
  context: PipelineContext,
): Promise<PipelineResult> {
  const pipelineName = "runResearchPipeline";
  const startTime = Date.now();

  startPipeline(pipelineName);

  try {
    await EventBus.emit("beforeAI", { context, timestamp: new Date().toISOString() });

    const pluginsRun: string[] = [];
    let validationPassed = false;
    let plagiarismScore = 0;
    let trustScore = 0;
    let needsRewrite = false;

    await EventBus.emit("onPluginStart", { plugin: "prompt-memory", context });
    const memoryResult = await promptMemoryPlugin.execute({
      query: context.query,
      depth: context.depth,
      input: context.query,
    });
    pluginsRun.push("prompt-memory");
    const enhancedQuery = (memoryResult.data as string) || context.query;
    await EventBus.emit("onPluginComplete", { plugin: "prompt-memory" });

    await EventBus.emit("onPluginStart", { plugin: "planner", context });
    const plannerStart = Date.now();
    assertPipelineWithContext("Planner agent execution");
    const plannerResult = await withTimeout(
      plannerAgent(enhancedQuery, context.depth),
      LLM_TIMEOUT_MS,
      "Planner agent",
    );
    pluginsRun.push("planner");
    const plannerDuration = Date.now() - plannerStart;
    await EventBus.emit("onPluginComplete", { plugin: "planner", duration: plannerDuration });

    const subQuestions = plannerResult.subQuestions?.slice(0, 5) || [context.query];
    const iterations = getIterations(context.depth);

    let researchResult: ResearchResult = {
      findings: [],
      connections: [],
      knowledgeGaps: [],
      overallSummary: "",
    };

    for (let i = 0; i < iterations; i++) {
      await EventBus.emit("onPluginStart", { plugin: "researcher", context: { iteration: i + 1 } });
      assertPipelineWithContext(`Researcher agent iteration ${i + 1}`);
      
      const iterationSubQuestions = i < iterations - 1
        ? subQuestions.slice(0, Math.ceil(subQuestions.length / 2))
        : subQuestions;

      researchResult = await withTimeout(
        researcherAgent(context.query, iterationSubQuestions, context.depth, ""),
        LLM_TIMEOUT_MS,
        "Researcher agent",
      );
      pluginsRun.push("researcher");
      await EventBus.emit("onPluginComplete", { plugin: "researcher", iteration: i + 1 });
    }

    const researchContent = researchResult.findings
      .map((f) => f.answer)
      .join("\n\n");

    await EventBus.emit("onPluginStart", { plugin: "fact-checker" });
    await EventBus.emit("onPluginStart", { plugin: "contradiction" });
    assertPipelineWithContext("Fact-checker and contradiction agents (parallel)");

    const [factCheckResult, contradictionResult] = await Promise.all([
      withTimeout(factCheckerAgent(researchContent, context.query), LLM_TIMEOUT_MS, "Fact checker"),
      withTimeout(contradictionAgent(researchContent, context.query), LLM_TIMEOUT_MS, "Contradiction"),
    ]);
    pluginsRun.push("fact-checker", "contradiction");
    await EventBus.emit("onPluginComplete", { plugin: "fact-checker" });
    await EventBus.emit("onPluginComplete", { plugin: "contradiction" });

    let reflectionResult: ReflectionResult;

    if ((factCheckResult.overallReliability || 0) < 80) {
      await EventBus.emit("onPluginStart", { plugin: "reflection" });
      assertPipelineWithContext("Reflection agent");
      
      reflectionResult = await withTimeout(
        reflectionAgent(
          researchContent,
          JSON.stringify(factCheckResult),
          JSON.stringify(contradictionResult),
          context.query,
          context.depth,
        ),
        LLM_TIMEOUT_MS,
        "Reflection agent",
      );
      pluginsRun.push("reflection");
      await EventBus.emit("onPluginComplete", { plugin: "reflection" });
    } else {
      reflectionResult = {
        weaknesses: [],
        suggestedImprovements: [],
        filledGaps: [],
        enhancedContent: researchContent,
        additionalPerspectives: [],
        reflectionScore: factCheckResult.overallReliability || 0,
      };
    }

    await EventBus.emit("onPluginStart", { plugin: "synthesis" });
    assertPipelineWithContext("Synthesis agent");
    const synthesisResult = await withTimeout(
      synthesisAgent(
        context.query,
        context.depth,
        { subQuestions, searchTerms: plannerResult.searchTerms || [] },
        reflectionResult.enhancedContent || researchContent,
        factCheckResult,
        contradictionResult,
        reflectionResult,
      ),
      LLM_TIMEOUT_MS,
      "Synthesis agent",
    );
    pluginsRun.push("synthesis");
    await EventBus.emit("onPluginComplete", { plugin: "synthesis" });

    await EventBus.emit("onPluginStart", { plugin: "report" });
    assertPipelineWithContext("Report agent");
    const reportResult = await withTimeout(
      reportAgent(
        context.query,
        context.depth,
        synthesisResult.executiveSummary?.slice(0, 4000) || "",
        factCheckResult,
        contradictionResult,
      ),
      LLM_TIMEOUT_MS,
      "Report agent",
    );
    pluginsRun.push("report");
    await EventBus.emit("onPluginComplete", { plugin: "report" });

    const sourcesList = researchResult.findings.flatMap((f) => f.sources || []).slice(0, 20);
    
    let rawOutput: Record<string, unknown> = {
      title: synthesisResult.title || context.query,
      summary: synthesisResult.executiveSummary || "",
      sections: (synthesisResult.sections || []).map((s: { heading?: string; content?: string }) => ({
        title: s.heading || "",
        content: s.content || "",
      })),
      sources: sourcesList as string[],
      trustScore: 0,
      plagiarismScore: 0,
      confidenceScore: synthesisResult.confidenceScore || 0,
      keyFindings: synthesisResult.keyInsights || [],
      limitations: synthesisResult.limitations,
      implications: synthesisResult.implications,
      conclusion: synthesisResult.conclusion,
    };

    await EventBus.emit("onPluginStart", { plugin: "validator", context: rawOutput });
    const validatorResult = await validatorPlugin.execute({
      query: context.query,
      depth: context.depth,
      output: rawOutput,
    });
    pluginsRun.push("validator");
    validationPassed = validatorResult.success;
    await EventBus.emit("onPluginComplete", { plugin: "validator", passed: validationPassed });

    if (!validationPassed) {
      await EventBus.emit("onPluginStart", { plugin: "rewrite", context: rawOutput });
      assertPipelineWithContext("Rewrite after validation failure");
      
      const rewriteResult = await rewritePlugin.execute({
        query: context.query,
        depth: context.depth,
        output: rawOutput,
      });
      pluginsRun.push("rewrite");
      
      if (rewriteResult.success && rewriteResult.data) {
        rawOutput = { ...rawOutput, ...(rewriteResult.data as Partial<ResearchOutput>) };
        await EventBus.emit("onPluginComplete", { plugin: "rewrite" });
      }
    }

    await EventBus.emit("onPluginStart", { plugin: "plagiarism", context: rawOutput });
    assertPipelineWithContext("Plagiarism check");
    const plagiarismResult = await plagiarismPlugin.execute({
      query: context.query,
      depth: context.depth,
      output: rawOutput,
    });
    pluginsRun.push("plagiarism");
    
    const plagiarismData = plagiarismResult.data as PlagiarismResult | undefined;
    plagiarismScore = plagiarismData?.plagiarismScore || 0;
    needsRewrite = plagiarismData?.needsRewrite || false;
    await EventBus.emit("onPluginComplete", { plugin: "plagiarism", score: plagiarismScore });

    if (needsRewrite) {
      await EventBus.emit("onPluginStart", { plugin: "rewrite", context: rawOutput });
      assertPipelineWithContext("Rewrite after plagiarism detection");
      
      const rewriteResult = await rewritePlugin.execute({
        query: context.query,
        depth: context.depth,
        output: { ...rawOutput, plagiarismScore },
      });
      pluginsRun.push("rewrite");
      
      if (rewriteResult.success && rewriteResult.data) {
        rawOutput = { ...rawOutput, ...(rewriteResult.data as Partial<ResearchOutput>) };
      }
      await EventBus.emit("onPluginComplete", { plugin: "rewrite" });
    }

    await EventBus.emit("onPluginStart", { plugin: "trust-score", context: rawOutput });
    assertPipelineWithContext("Trust score calculation");
    const trustResult = await trustScorePlugin.execute({
      query: context.query,
      depth: context.depth,
      output: {
        ...rawOutput,
        sources: rawOutput.sources,
        factCheckResult,
        contradictionResult,
        plagiarismScore,
      },
    });
    pluginsRun.push("trust-score");
    
    const trustData = trustResult.data as TrustScoreResult | undefined;
    trustScore = trustData?.trustScore || 0;
    await EventBus.emit("onPluginComplete", { plugin: "trust-score", score: trustScore });

    await EventBus.emit("onPluginStart", { plugin: "output-formatter", context: rawOutput });
    assertPipelineWithContext("Output formatting");
    const formatterResult = await outputFormatterPlugin.execute({
      query: context.query,
      depth: context.depth,
      output: {
        ...rawOutput,
        trustScore,
        plagiarismScore,
      },
    });
    pluginsRun.push("output-formatter");
    await EventBus.emit("onPluginComplete", { plugin: "output-formatter" });

    await EventBus.emit("onPluginStart", { plugin: "debate", context: rawOutput });
    assertPipelineWithContext("Debate mode");
    const debateResult = await debatePlugin.execute({
      query: context.query,
      depth: context.depth,
      input: rawOutput.summary || "",
    });

    if (debateResult.success && debateResult.data) {
      const debateData = debateResult.data as DebateOutput;
      rawOutput = {
        ...rawOutput,
        debate: debateData,
      };
      console.log("[Pipeline] Debate output generated:", {
        hasProArgs: debateData.pro?.length || 0,
        hasConArgs: debateData.con?.length || 0,
        hasJudge: !!debateData.judge,
      });
    } else {
      console.warn("[Pipeline] Debate output missing - plugin failed or returned no data:", {
        success: debateResult.success,
        hasData: !!debateResult.data,
      });
    }
    pluginsRun.push("debate");
    await EventBus.emit("onPluginComplete", { plugin: "debate" });

    await EventBus.emit("afterAI", {
      output: rawOutput,
      timestamp: new Date().toISOString(),
    });

    endPipeline();

    const executionTime = Date.now() - startTime;

    return {
      success: true,
      output: rawOutput as unknown as ResearchOutput,
      executionTime,
      metadata: {
        pluginsRun,
        validationPassed,
        plagiarismScore,
        trustScore,
        needsRewrite,
      },
    };
  } catch (error) {
    endPipeline();

    const errorMessage = error instanceof Error ? error.message : "Pipeline execution failed";

    await EventBus.emit("onError", {
      error,
      context,
      timestamp: new Date().toISOString(),
    });

    const errorContext = { query: context.query, depth: context.depth };
    const handlerResult = await ErrorHandler.withErrorHandling(
      async () => { throw error; },
      errorContext,
      "runResearchPipeline",
    );

    return {
      success: false,
      error: errorMessage,
      executionTime: Date.now() - startTime,
      metadata: {
        pluginsRun: [],
        validationPassed: false,
        plagiarismScore: 0,
        trustScore: 0,
        needsRewrite: false,
      },
    };
  }
}

export default runResearchPipeline;