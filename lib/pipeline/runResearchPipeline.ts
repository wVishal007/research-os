/**
 * Research Pipeline
 * 
 * This is the main pipeline that runs research through multiple agents.
 * Refactored to be readable and easy to understand.
 * 
 * Uses LOCAL plugins from lib/plugins/ - NO OpenCode dependency!
 * 
 * This runs:
 * 1. Planning (break query into questions)
 * 2. Research (search web for answers)
 * 3. Fact check (verify claims)
 * 4. Analyze contradictions
 * 5. Reflect (improve if needed)
 * 6. Synthesize (combine findings)
 * 7. Generate report
 * 8. Validate output
 * 9. Check plagiarism
 * 10. Rewrite if needed
 * 11. Calculate trust score
 * 12. Format output
 * 13. Run debate
 */

import { startPipeline, endPipeline } from "./pipeline-guard";

import { plannerAgent } from "../agents/planner";
import { researcherAgent } from "../agents/researcher";
import { factCheckerAgent } from "../agents/factChecker";
import { contradictionAgent } from "../agents/contradiction";
import { reflectionAgent } from "../agents/reflection";
import { synthesisAgent } from "../agents/synthesis";
import { reportAgent } from "../agents/report";

// LOCAL plugins from lib/plugins/ - no OpenCode dependency!
import { validatorPlugin, plagiarismCheckPlugin, trustScoreCalculationPlugin } from "../plugins";
import { outputFormatter } from "../plugins/formatter";
import { rewriteContentPlugin } from "../plugins/rewrite";
import { debatePlugin } from "../plugins/debate";

/**
 * Pipeline context - what gets passed into the pipeline
 */
export interface PipelineContext {
  query: string;
  depth: "basic" | "medium" | "deep";
  userId?: string;
  sessionId?: string;
}

/**
 * Pipeline result - what comes out of the pipeline
 */
export interface PipelineResult {
  success: boolean;
  output?: any;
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

// How long to wait for LLM calls (3 minutes)
const LLM_TIMEOUT_MS = 180000;

/**
 * Wait for a promise with timeout
 * If it takes too long, reject with error
 */
async function withTimeout<T>(promise: Promise<T>, ms: number, errorMsg: string): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error(`${errorMsg} (timeout after ${ms}ms)`)), ms),
  );
  return Promise.race([promise, timeoutPromise]);
}

/**
 * Get number of research iterations based on depth
 * basic = 1, medium = 2, deep = 3
 */
function getIterations(depth: string): number {
  switch (depth) {
    case "basic": return 1;
    case "deep": return 3;
    default: return 2;
  }
}

// ============================================
// Main Pipeline Function
// ============================================

export async function runResearchPipeline(context: PipelineContext): Promise<PipelineResult> {
  const pipelineName = "runResearchPipeline";
  const startTime = Date.now();

  startPipeline(pipelineName);

  try {
    // Track what plugins we've run
    const pluginsRun: string[] = [];
    
    console.log("[Pipeline] Starting research for:", context.query);

    // ============================================
    // STEP 1: Planning
    // Break the query into research questions
    // ============================================
    console.log("[Pipeline] Running planner...");
    const plannerStart = Date.now();
    
    const plannerResult = await withTimeout(
      plannerAgent(context.query, context.depth),
      LLM_TIMEOUT_MS,
      "Planner agent",
    );
    pluginsRun.push("planner");
    console.log("[Pipeline] Planner completed in", Date.now() - plannerStart, "ms");

    // Get sub-questions to research
    const subQuestions = plannerResult.subQuestions?.slice(0, 5) || [context.query];
    const iterations = getIterations(context.depth);

    // ============================================
    // STEP 2: Research (runs multiple times)
    // Search web for each question
    // ============================================
    let researchResult: any = {
      findings: [],
      connections: [],
      knowledgeGaps: [],
      overallSummary: "",
    };

    for (let i = 0; i < iterations; i++) {
      console.log("[Pipeline] Running researcher iteration", i + 1, "of", iterations);
      
      // For intermediate iterations, use fewer questions
      const iterationSubQuestions = i < iterations - 1
        ? subQuestions.slice(0, Math.ceil(subQuestions.length / 2))
        : subQuestions;

      researchResult = await withTimeout(
        researcherAgent(context.query, iterationSubQuestions, context.depth, ""),
        LLM_TIMEOUT_MS,
        "Researcher agent",
      );
      pluginsRun.push("researcher");
    }

    // Combine all findings into one text
    const researchContent = researchResult.findings
      .map((f: any) => f.answer)
      .join("\n\n");

    // ============================================
    // STEP 3: Fact Check & Contradiction (run parallel)
    // Both run at the same time
    // ============================================
    console.log("[Pipeline] Running fact-checker and contradiction...");
    const [factCheckResult, contradictionResult] = await Promise.all([
      withTimeout(factCheckerAgent(researchContent, context.query), LLM_TIMEOUT_MS, "Fact checker"),
      withTimeout(contradictionAgent(researchContent, context.query), LLM_TIMEOUT_MS, "Contradiction"),
    ]);
    pluginsRun.push("fact-checker", "contradiction");
    console.log("[Pipeline] Fact-checking completed");

    // ============================================
    // STEP 4: Reflection (only if reliability is low)
    // Improve content if fact check found issues
    // ============================================
    let reflectionResult: any;

    if ((factCheckResult.overallReliability || 0) < 80) {
      console.log("[Pipeline] Running reflection (reliability < 80)...");
      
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
    } else {
      // If reliability is good, skip reflection
      reflectionResult = {
        weaknesses: [],
        suggestedImprovements: [],
        filledGaps: [],
        enhancedContent: researchContent,
        additionalPerspectives: [],
        reflectionScore: factCheckResult.overallReliability || 0,
      };
    }

    // ============================================
    // STEP 5: Synthesis
    // Combine everything into structured output
    // ============================================
    console.log("[Pipeline] Running synthesis...");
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

    // ============================================
    // STEP 6: Report Generation
    // Create final report
    // ============================================
    console.log("[Pipeline] Running report generation...");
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

    // Get sources
    const sourcesList = researchResult.findings.flatMap((f: any) => f.sources || []).slice(0, 20);
    
    // Build output object
    let rawOutput: any = {
      title: synthesisResult.title || context.query,
      summary: synthesisResult.executiveSummary || "",
      sections: (synthesisResult.sections || []).map((s: any) => ({
        title: s.heading || "",
        content: s.content || "",
      })),
      sources: sourcesList,
      trustScore: 0,
      plagiarismScore: 0,
      confidenceScore: synthesisResult.confidenceScore || 0,
      keyFindings: synthesisResult.keyInsights || [],
      limitations: synthesisResult.limitations,
      implications: synthesisResult.implications,
      conclusion: synthesisResult.conclusion,
    };

    // ============================================
    // STEP 7: Validation
    // Check if output has required fields
    // ============================================
    console.log("[Pipeline] Running validator...");
    let validationPassed = false;
    const validatorResult = await validatorPlugin.execute({
      query: context.query,
      depth: context.depth,
      output: rawOutput,
    });
    pluginsRun.push("validator");
    validationPassed = validatorResult.success;
    console.log("[Pipeline] Validation passed:", validationPassed);

    // ============================================
    // STEP 8: Rewrite if validation failed
    // ============================================
    if (!validationPassed) {
      console.log("[Pipeline] Rewriting after validation failure...");
      
      const rewriteResult = await rewriteContentPlugin.execute({
        query: context.query,
        depth: context.depth,
        output: rawOutput,
      });
      pluginsRun.push("rewrite");
      
      if (rewriteResult.success && rewriteResult.data) {
        rawOutput = { ...rawOutput, ...rewriteResult.data };
      }
    }

    // ============================================
    // STEP 9: Plagiarism Check
    // ============================================
    console.log("[Pipeline] Running plagiarism check...");
    const plagiarismResult = await plagiarismCheckPlugin.execute({
      query: context.query,
      depth: context.depth,
      output: rawOutput,
    });
    pluginsRun.push("plagiarism");
    
    const plagiarismData = plagiarismResult.data as any;
    let plagiarismScore = plagiarismData?.plagiarismScore || 0;
    let needsRewrite = plagiarismData?.needsRewrite || false;
    console.log("[Pipeline] Plagiarism score:", plagiarismScore);

    // ============================================
    // STEP 10: Rewrite if plagiarism is high
    // ============================================
    if (needsRewrite) {
      console.log("[Pipeline] Rewriting due to high plagiarism...");
      
      const rewriteResult = await rewriteContentPlugin.execute({
        query: context.query,
        depth: context.depth,
        output: { ...rawOutput, plagiarismScore },
      });
      pluginsRun.push("rewrite");
      
      if (rewriteResult.success && rewriteResult.data) {
        rawOutput = { ...rawOutput, ...rewriteResult.data };
      }
    }

    // ============================================
    // STEP 11: Trust Score Calculation
    // ============================================
    console.log("[Pipeline] Running trust score calculation...");
    const trustResult = await trustScoreCalculationPlugin.execute({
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
    
    const trustData = trustResult.data as any;
    let trustScore = trustData?.trustScore || 0;
    console.log("[Pipeline] Trust score:", trustScore);

    // ============================================
    // STEP 12: Output Formatting
    // ============================================
    console.log("[Pipeline] Running output formatter...");
    await outputFormatter.execute({
      query: context.query,
      depth: context.depth,
      output: {
        ...rawOutput,
        trustScore,
        plagiarismScore,
      },
    });
    pluginsRun.push("output-formatter");

    // ============================================
    // STEP 13: Debate Mode
    // Generate pro/con analysis
    // ============================================
    console.log("[Pipeline] Running debate mode...");
    const debateResult = await debatePlugin.execute({
      query: context.query,
      depth: context.depth,
      input: rawOutput.summary || "",
    });

    if (debateResult.success && debateResult.data) {
      const debateData = debateResult.data as any;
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
      console.warn("[Pipeline] Debate output missing:", {
        success: debateResult.success,
        hasData: !!debateResult.data,
      });
    }
    pluginsRun.push("debate");

    endPipeline();

    // Calculate execution time
    const executionTime = Date.now() - startTime;
    console.log("[Pipeline] Completed in", executionTime, "ms");

    return {
      success: true,
      output: rawOutput,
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
    console.error("[Pipeline] Error:", errorMessage);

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