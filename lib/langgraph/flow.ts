import { plannerAgent } from "@/lib/agents/planner";
import { researcherAgent, ResearchResult } from "@/lib/agents/researcher";
import { factCheckerAgent, FactCheckResult } from "@/lib/agents/factChecker";
import {
  contradictionAgent,
  ContradictionResult,
} from "@/lib/agents/contradiction";
import { reflectionAgent, ReflectionResult } from "@/lib/agents/reflection";
import { synthesisAgent, SynthesisResult } from "@/lib/agents/synthesis";
import { reportAgent, ReportResult } from "@/lib/agents/report";
import { generateDissertation, Dissertation } from "@/lib/generator/dissertation";
import { generateSynopsis, Synopsis } from "@/lib/generator/synopsis";
import { generateProgressReports, ProgressReports } from "@/lib/generator/progress";
import { runParallelDebate, DebateAnalysisResult } from "@/lib/agents/pro-con-judge";

import { validatorPlugin, plagiarismCheckPlugin, trustScoreCalculationPlugin, outputFormatter, rewriteContentPlugin as rewritePlugin } from "@/lib/plugins";
import { recordFeedback } from "@/lib/feedback-memory";

const LLM_TIMEOUT_MS = 180000; // 3 minute timeout per LLM call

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

export type AgentStatus =
  | "idle"
  | "planning"
  | "researching"
  | "fact_checking"
  | "analyzing_contradictions"
  | "reflecting"
  | "synthesizing"
  | "generating_report"
  | "validating"
  | "checking_plagiarism"
  | "rewriting"
  | "computing_trust_score"
  | "formatting_output"
  | "debate_mode"
  | "complete"
  | "error";

export interface PipelineStep {
  name: string;
  executed: boolean;
  success: boolean;
  retryCount: number;
  error?: string;
  duration?: number;
}

export interface PipelineState {
  steps: PipelineStep[];
  currentStepIndex: number;
  maxRetries: number;
}

export interface AgentState {
  status: AgentStatus;
  progress: number;
  currentStep: string;
  query: string;
  depth: string;
  queryTopic: string;
  plannerOutput: { subQuestions: string[]; searchTerms: string[] } | null;
  researchResult: ResearchResult | null;
  factCheckResult: FactCheckResult | null;
  contradictionResult: ContradictionResult | null;
  reflectionResult: ReflectionResult | null;
  synthesisResult: SynthesisResult | null;
  reportResult: ReportResult | null;
  dissertationResult: Dissertation | null;
  synopsisResult: Synopsis | null;
  progressReports: ProgressReports | null;
  debateResult: DebateAnalysisResult | null;
  confidenceScore: number;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  error: string | null;
  iterations: number;
  sourcesCount: number;
  pipelineSteps: PipelineStep[];
  validationPassed: boolean;
  needsRewrite: boolean;
  rewriteAttempts: number;
  correctionAttempts: number;
}

const initialState: AgentState = {
  status: "idle",
  progress: 0,
  currentStep: "Initializing...",
  query: "",
  depth: "medium",
  queryTopic: "",
  plannerOutput: null,
  researchResult: null,
  factCheckResult: null,
  contradictionResult: null,
  reflectionResult: null,
  synthesisResult: null,
  reportResult: null,
  dissertationResult: null,
  synopsisResult: null,
  progressReports: null,
  debateResult: null,
  confidenceScore: 0,
  trustScore: 0,
  plagiarismScore: 0,
  sourceReliability: 0,
  contradictionCount: 0,
  error: null,
  iterations: 0,
  sourcesCount: 0,
  pipelineSteps: [],
  validationPassed: false,
  needsRewrite: false,
  rewriteAttempts: 0,
  correctionAttempts: 0,
};

export interface ResearchFlowResult {
  success: boolean;
  state: AgentState;
  graphData: AgentGraphData;
  executionTime: number;
}

export interface AgentGraphData {
  nodes: Array<{
    id: string;
    label: string;
    status: "pending" | "active" | "complete" | "error" | "skipped";
    duration?: number;
  }>;
  edges: Array<{
    source: string;
    target: string;
  }>;
}

export type StreamEventType =
  | "stage"
  | "progress"
  | "sources"
  | "graph"
  | "flow_complete"
  | "complete"
  | "error";

export interface StreamEvent {
  type: StreamEventType;
  data: unknown;
}

export type ProgressCallback = (event: StreamEvent) => void;

const STATUS_MESSAGES: Record<AgentStatus, string> = {
  idle: "Initializing...",
  planning: "🧠 Planning research strategy...",
  researching: "🔍 Searching and gathering information...",
  fact_checking: "✅ Validating facts and claims...",
  analyzing_contradictions: "🔀 Analyzing potential contradictions...",
  reflecting: "💡 Reflecting on findings...",
  synthesizing: "✨ Synthesizing insights...",
  generating_report: "✍️ Writing comprehensive report...",
  validating: "🔎 Validating output structure...",
  checking_plagiarism: "📝 Checking for originality...",
  rewriting: "✏️ Rewriting for clarity...",
  computing_trust_score: "📊 Computing trust score...",
  formatting_output: "📦 Formatting final output...",
  debate_mode: "⚖️ Running debate analysis...",
  complete: "✅ Research complete!",
  error: "❌ An error occurred",
};

function createGraphData(): AgentGraphData {
  return {
    nodes: [
      { id: "planner", label: "Planner", status: "pending" },
      { id: "researcher", label: "Researcher", status: "pending" },
      { id: "fact-checker", label: "Fact Checker", status: "pending" },
      { id: "contradiction", label: "Contradiction", status: "pending" },
      { id: "reflection", label: "Reflection", status: "pending" },
      { id: "synthesis", label: "Synthesis", status: "pending" },
      { id: "report", label: "Report", status: "pending" },
      { id: "validator", label: "Validator", status: "pending" },
      { id: "plagiarism", label: "Plagiarism", status: "pending" },
      { id: "rewrite", label: "Rewrite", status: "pending" },
      { id: "trust-score", label: "Trust Score", status: "pending" },
      { id: "output-formatter", label: "Output Formatter", status: "pending" },
      { id: "debate", label: "Debate", status: "pending" },
    ],
    edges: [
      { source: "planner", target: "researcher" },
      { source: "researcher", target: "fact-checker" },
      { source: "researcher", target: "contradiction" },
      { source: "fact-checker", target: "reflection" },
      { source: "contradiction", target: "reflection" },
      { source: "reflection", target: "synthesis" },
      { source: "synthesis", target: "report" },
      { source: "report", target: "validator" },
      { source: "validator", target: "plagiarism" },
      { source: "plagiarism", target: "rewrite" },
      { source: "rewrite", target: "trust-score" },
      { source: "trust-score", target: "output-formatter" },
      { source: "output-formatter", target: "debate" },
    ],
  };
}

const nodeStatusCache = new Map<string, AgentGraphData["nodes"][0]["status"]>();

function getIterations(depth: string): number {
  switch (depth) {
    case "basic":
      return 1;
    case "deep":
      return 3;
    default:
      return 2;
  }
}

export async function runResearchFlow(
  query: string,
  depth: string = "medium",
  onProgress?: ProgressCallback,
): Promise<ResearchFlowResult> {
  const startTime = Date.now();
  const state: AgentState = { ...initialState, query, depth };
  const graphData = createGraphData();
  const iterations = getIterations(depth);
  state.iterations = iterations;

  const PIPELINE_STEPS = [
    "planner", "researcher", "fact-checker", "contradiction", "reflection",
    "synthesis", "report", "validator", "plagiarism", "rewrite",
    "trust-score", "output-formatter", "debate"
  ];
  
  state.pipelineSteps = PIPELINE_STEPS.map(name => ({
    name,
    executed: false,
    success: false,
    retryCount: 0,
  }));
  state.correctionAttempts = 0;
  state.needsRewrite = false;
  state.validationPassed = true;

  const extractTopic = (q: string): string => {
    const words = q.toLowerCase()
      .replace(/[?.,!]/g, "")
      .split(/\s+/)
      .filter(w => w.length > 3 && !["what", "where", "when", "why", "how", "about", "research", "explain"].includes(w));
    return words.slice(0, 5).join(" ");
  };
  state.queryTopic = extractTopic(query);

  const emit = (type: StreamEventType, data: unknown) => {
    if (onProgress) {
      onProgress({ type, data });
    }
  };

  const updateNodeStatus = (
    nodeId: string,
    status: AgentGraphData["nodes"][0]["status"],
  ) => {
    const node = graphData.nodes.find((n) => n.id === nodeId);
    if (node) node.status = status;
    emit("graph", { ...graphData });
  };

  const updatePipelineStep = (stepName: string, success: boolean, error?: string) => {
    const step = state.pipelineSteps.find(s => s.name === stepName);
    if (step) {
      step.executed = true;
      step.success = success;
      if (error) step.error = error;
    }
  };

  const updateProgress = (progress: number, status: AgentStatus) => {
    state.progress = progress;
    state.status = status;
    state.currentStep = STATUS_MESSAGES[status];
    emit("progress", { progress, status: status, message: state.currentStep });
    emit("stage", { status, message: state.currentStep });
  };

  try {
    updateProgress(5, "planning");
    updateNodeStatus("planner", "active");
    const plannerStart = Date.now();

    const plannerResult = await withTimeout(
      plannerAgent(query, depth),
      LLM_TIMEOUT_MS,
      "Planner agent",
    );
    state.plannerOutput = plannerResult;
    updateNodeStatus("planner", "complete");
    graphData.nodes.find((n) => n.id === "planner")!.duration =
      Date.now() - plannerStart;

    if (!plannerResult.success || plannerResult.subQuestions.length === 0) {
      state.plannerOutput = {
        subQuestions: [query],
        searchTerms: query.split(" ").slice(0, 10),
      };
    }

    updateProgress(15, "researching");
    updateNodeStatus("researcher", "active");

    let researchResult: ResearchResult = {
      findings: [],
      connections: [],
      knowledgeGaps: [],
      overallSummary: "",
    };
    let factCheckResult: FactCheckResult = {
      validatedClaims: [],
      overallReliability: 0,
      verificationNotes: "",
    };
    let contradictionResult: ContradictionResult = {
      contradictions: [],
      conflictingPerspectives: [],
      expertDisagreements: [],
      overallConsistency: 0,
      notes: "",
    };

    for (let i = 0; i < iterations; i++) {
      const iterationProgress = 15 + Math.floor((35 / iterations) * (i + 1));
      updateProgress(iterationProgress, "researching");

      const subQuestions = i < iterations - 1 
        ? state.plannerOutput.subQuestions.slice(0, Math.ceil(state.plannerOutput.subQuestions.length / 2))
        : state.plannerOutput.subQuestions;
      
      emit("stage", { 
        status: "researching", 
        message: `🔍 Researching (${i + 1}/${iterations}): ${subQuestions.length} questions in parallel...`,
        detail: `Processing sub-questions: ${subQuestions.slice(0, 2).join(", ")}...`
      });

      researchResult = await withTimeout(
        researcherAgent(query, subQuestions, depth, ""),
        LLM_TIMEOUT_MS,
        "Researcher agent",
      );

      const sourcesCount = researchResult.findings
        .flatMap((f) => f.sources)
        .filter((s, idx, arr) => arr.indexOf(s) === idx).length;
      state.sourcesCount = sourcesCount;
      emit("sources", { count: sourcesCount, detail: `Found ${sourcesCount} unique sources` });
    }

    state.researchResult = researchResult;
    updateNodeStatus("researcher", "complete");

    const researchContent = state.researchResult.findings
      .map((f) => f.answer)
      .join("\n\n");

    const sources = researchResult.findings
      .flatMap((f) => f.sources)
      .filter((s, i, arr) => arr.indexOf(s) === i)
      .slice(0, 20);

    updateProgress(50, "fact_checking");
    updateNodeStatus("fact-checker", "active");

    const [factCheckResultRaw, contradictionResultRaw] = await Promise.all([
      withTimeout(factCheckerAgent(researchContent, query), LLM_TIMEOUT_MS, "Fact checker"),
      withTimeout(contradictionAgent(researchContent, query), LLM_TIMEOUT_MS, "Contradiction"),
    ]);

    factCheckResult = factCheckResultRaw;
    state.factCheckResult = factCheckResult;
    updateNodeStatus("fact-checker", "complete");

    updateProgress(60, "analyzing_contradictions");
    updateNodeStatus("contradiction", "active");

    contradictionResult = contradictionResultRaw;
    state.contradictionResult = contradictionResult;
    updateNodeStatus("contradiction", "complete");

    const preliminaryConfidence =
      (factCheckResult.overallReliability * 0.4 +
        85 * 0.3 +
        75 * 0.3);

    if (preliminaryConfidence < 80) {
      updateProgress(70, "reflecting");
      updateNodeStatus("reflection", "active");
      const reflectionStart = Date.now();

      const reflectionResult = await withTimeout(
        reflectionAgent(
          researchContent,
          JSON.stringify(factCheckResult),
          JSON.stringify(state.contradictionResult),
          query,
          depth,
        ),
        LLM_TIMEOUT_MS,
        "Reflection agent",
      );
      state.reflectionResult = reflectionResult;
      updateNodeStatus("reflection", "complete");
      graphData.nodes.find((n) => n.id === "reflection")!.duration =
        Date.now() - reflectionStart;
    } else {
      graphData.nodes.find((n) => n.id === "reflection")!.status = "skipped";
      state.reflectionResult = {
        weaknesses: [],
        suggestedImprovements: [],
        filledGaps: [],
        enhancedContent: researchContent,
        additionalPerspectives: [],
        reflectionScore: preliminaryConfidence,
      };
    }

    updateProgress(80, "synthesizing");
    updateNodeStatus("synthesis", "active");
    const synthesisStart = Date.now();

    const synthesisResult = await withTimeout(
      synthesisAgent(
        query,
        depth,
        state.plannerOutput,
        state.reflectionResult.enhancedContent || researchContent,
        factCheckResult,
        state.contradictionResult,
        state.reflectionResult,
      ),
      LLM_TIMEOUT_MS,
      "Synthesis agent",
    );
    state.synthesisResult = synthesisResult;
    state.confidenceScore = synthesisResult.confidenceScore;
    updateNodeStatus("synthesis", "complete");
    graphData.nodes.find((n) => n.id === "synthesis")!.duration =
      Date.now() - synthesisStart;

    updateProgress(92, "generating_report");
    updateNodeStatus("report", "active");
    const reportStart = Date.now();

    const synthesisContent = [
      synthesisResult.executiveSummary,
      ...synthesisResult.keyInsights.map(i => `- ${i}`),
      ...synthesisResult.sections.map(s => `${s.heading}: ${s.content.slice(0, 500)}`),
    ].join("\n\n");

    const synthesisJson = JSON.stringify({
      title: synthesisResult.title,
      executiveSummary: synthesisResult.executiveSummary,
      keyInsights: synthesisResult.keyInsights,
      sections: synthesisResult.sections.map(s => ({ heading: s.heading, content: s.content.slice(0, 800) })),
      conclusion: synthesisResult.conclusion,
      implications: synthesisResult.implications,
      limitations: synthesisResult.limitations,
    });

    const [reportResult, dissertationResult, synopsisResult, progressResult] = await Promise.all([
      withTimeout(
        reportAgent(
          query,
          depth,
          synthesisContent.slice(0, 4000),
          factCheckResult,
          state.contradictionResult,
        ),
        LLM_TIMEOUT_MS,
        "Report agent",
      ),
      withTimeout(generateDissertation(synthesisJson, query), LLM_TIMEOUT_MS, "Dissertation generator"),
      withTimeout(generateSynopsis(synthesisJson, query), LLM_TIMEOUT_MS, "Synopsis generator"),
      withTimeout(generateProgressReports(synthesisJson, query), LLM_TIMEOUT_MS, "Progress generator"),
    ]);

    state.reportResult = reportResult;
    state.dissertationResult = dissertationResult;
    state.synopsisResult = synopsisResult;
    state.progressReports = progressResult;
    
    updateNodeStatus("report", "complete");
    graphData.nodes.find((n) => n.id === "report")!.duration =
      Date.now() - reportStart;
    updatePipelineStep("report", true);

    updateProgress(93, "validating");
    updateNodeStatus("validator", "active");
    const validatorStart = Date.now();

    const reportContent = {
      title: reportResult?.title || "",
      summary: reportResult?.executiveSummary || "",
      sections: [
        { heading: "Introduction", content: reportResult?.introduction || "" },
        { heading: "Key Findings", content: (reportResult?.keyFindings || []).join("\n") },
        { heading: "Detailed Analysis", content: reportResult?.detailedAnalysis || "" },
        { heading: "Implications", content: reportResult?.implications || "" },
        { heading: "Limitations", content: reportResult?.limitations || "" },
        { heading: "Conclusion", content: reportResult?.conclusion || "" },
      ],
      sources: sources,
    };

    const validatorResult = await validatorPlugin.execute({
      query,
      depth,
      output: reportContent,
    });

    state.validationPassed = validatorResult.success;
    updateNodeStatus("validator", "complete");
    graphData.nodes.find((n) => n.id === "validator")!.duration = Date.now() - validatorStart;
    updatePipelineStep("validator", validatorResult.success);

    if (!state.validationPassed && state.correctionAttempts < 2) {
      state.correctionAttempts++;
      state.currentStep = `Regenerating after validation failure (attempt ${state.correctionAttempts})`;
      updateProgress(50, "synthesizing");
      updateNodeStatus("synthesis", "active");
      const retryStart = Date.now();

      const retryResult = await withTimeout(
        synthesisAgent(
          query,
          depth,
          state.plannerOutput,
          researchContent,
          factCheckResult,
          contradictionResult,
          state.reflectionResult!,
        ),
        LLM_TIMEOUT_MS,
        "Synthesis retry",
      );
      state.synthesisResult = retryResult;
      updateNodeStatus("synthesis", "complete");
      graphData.nodes.find((n) => n.id === "synthesis")!.duration = Date.now() - retryStart;
    }

    updateProgress(94, "checking_plagiarism");
    updateNodeStatus("plagiarism", "active");
    const plagiarismStart = Date.now();

    const plagiarismResult = await plagiarismCheckPlugin.execute({
      query,
      depth,
      output: reportContent,
    });

    const plagiarismData = plagiarismResult.data as { plagiarismScore?: number; needsRewrite?: boolean } | undefined;
    state.plagiarismScore = plagiarismData?.plagiarismScore || 0;
    state.needsRewrite = plagiarismData?.needsRewrite || false;
    updateNodeStatus("plagiarism", "complete");
    graphData.nodes.find((n) => n.id === "plagiarism")!.duration = Date.now() - plagiarismStart;
    updatePipelineStep("plagiarism", true);

    if (state.plagiarismScore > 60 && state.rewriteAttempts < 2) {
      state.rewriteAttempts++;
      updateProgress(95, "rewriting");
      updateNodeStatus("rewrite", "active");
      const rewriteStart = Date.now();

      const rewriteResult = await rewritePlugin.execute({
        query,
        depth,
        output: reportContent,
      });

      if (rewriteResult.success && rewriteResult.data) {
        Object.assign(reportContent, rewriteResult.data);
      }
      updateNodeStatus("rewrite", "complete");
      graphData.nodes.find((n) => n.id === "rewrite")!.duration = Date.now() - rewriteStart;
      updatePipelineStep("rewrite", true);
    } else {
      updateNodeStatus("rewrite", "skipped");
      updatePipelineStep("rewrite", true);
    }

    updateProgress(96, "computing_trust_score");
    updateNodeStatus("trust-score", "active");
    const trustStart = Date.now();

    const trustResult = await withTimeout(
      trustScoreCalculationPlugin.execute({
        query,
        depth,
        output: {
          ...reportContent,
          factCheckResult,
          contradictionResult,
        },
      }),
      LLM_TIMEOUT_MS,
      "Trust score plugin",
    );

    const trustData = trustResult.data as { trustScore?: number; sourceReliability?: number; contradictionCount?: number } | undefined;
    state.trustScore = trustData?.trustScore || 0;
    state.sourceReliability = trustData?.sourceReliability || 0;
    state.contradictionCount = trustData?.contradictionCount || 0;

    updateNodeStatus("trust-score", "complete");
    graphData.nodes.find((n) => n.id === "trust-score")!.duration = Date.now() - trustStart;
    updatePipelineStep("trust-score", true);

    const finalConfidence = 
      (state.trustScore * 0.4) +
      (state.sourceReliability * 0.3) +
      ((100 - state.contradictionCount * 10) * 0.2) +
      Math.min(100, sources.length * 10);
    state.confidenceScore = Math.min(100, finalConfidence);

    if (state.trustScore < 60 && state.correctionAttempts < 2) {
      state.correctionAttempts++;
      state.currentStep = `Regenerating after low trust score (attempt ${state.correctionAttempts})`;
      updateProgress(50, "synthesizing");
      updateNodeStatus("synthesis", "active");

      const retryResult = await withTimeout(
        synthesisAgent(
          query,
          depth,
          state.plannerOutput,
          state.reflectionResult?.enhancedContent || researchContent,
          factCheckResult,
          contradictionResult,
          state.reflectionResult!,
        ),
        LLM_TIMEOUT_MS,
        "Synthesis retry for trust",
      );
      state.synthesisResult = retryResult;
    }

    updateProgress(97, "formatting_output");
    updateNodeStatus("output-formatter", "active");
    const formatterStart = Date.now();

    await outputFormatter.execute({
      query,
      depth,
      output: {
        ...reportContent,
        trustScore: state.trustScore,
        plagiarismScore: state.plagiarismScore,
      },
    });

    updateNodeStatus("output-formatter", "complete");
    graphData.nodes.find((n) => n.id === "output-formatter")!.duration = Date.now() - formatterStart;
    updatePipelineStep("output-formatter", true);

    updateProgress(98, "debate_mode");
    updateNodeStatus("debate", "active");
    const debateStart = Date.now();

    const debateResult = await withTimeout(
      runParallelDebate(query, synthesisContent.slice(0, 3000)),
      LLM_TIMEOUT_MS,
      "Debate agent",
    );

    state.debateResult = debateResult;
    updateNodeStatus("debate", "complete");
    graphData.nodes.find((n) => n.id === "debate")!.duration = Date.now() - debateStart;
    updatePipelineStep("debate", true);

    state.progress = 100;
    state.status = "complete";
    state.currentStep = "Research complete!";
    emit("flow_complete", { state, graphData, debateResult });

    console.log("[Pipeline] Execution complete:", {
      stepsExecuted: state.pipelineSteps.filter(s => s.executed).length,
      totalSteps: state.pipelineSteps.length,
      trustScore: state.trustScore,
      plagiarismScore: state.plagiarismScore,
      validationPassed: state.validationPassed,
    });

    const failures: string[] = [];
    if (!state.validationPassed) failures.push("validation");
    if (state.trustScore < 60) failures.push("low_trust");
    if (state.plagiarismScore > 60) failures.push("high_plagiarism");
    if (state.correctionAttempts > 0) failures.push(`corrections_${state.correctionAttempts}`);

    recordFeedback(
      query,
      state.queryTopic,
      {
        trustScore: state.trustScore,
        plagiarismScore: state.plagiarismScore,
        sourceReliability: state.sourceReliability,
        contradictionCount: state.contradictionCount,
        sourcesCount: state.sourcesCount,
      },
      state.trustScore >= 60 && state.plagiarismScore <= 60,
      failures,
      state.correctionAttempts
    );

    const executionTime = Date.now() - startTime;

    return {
      success: true,
      state,
      graphData,
      executionTime,
    };
  } catch (error) {
    console.error("Research flow error:", error);
    state.status = "error";
    state.error = error instanceof Error ? error.message : "Unknown error";
    state.progress = Math.max(state.progress, 0);

    try {
      emit("error", { message: state.error });
    } catch (e) {
      console.error("Failed to emit error:", e);
    }

    const failedNode = graphData.nodes.find((n) => n.status === "active");
    if (failedNode) {
      failedNode.status = "error";
    }

    recordFeedback(
      query,
      state.queryTopic,
      {
        trustScore: state.trustScore,
        plagiarismScore: state.plagiarismScore,
        sourceReliability: state.sourceReliability,
        contradictionCount: state.contradictionCount,
        sourcesCount: state.sourcesCount,
      },
      false,
      [state.error || "unknown_error"],
      state.correctionAttempts
    );

    return {
      success: false,
      state,
      graphData,
      executionTime: Date.now() - startTime,
    };
  }
}

export async function runResearchFlowWithCallbacks(
  query: string,
  depth: string = "medium",
  onProgress?: ProgressCallback,
): Promise<ResearchFlowResult> {
  return runResearchFlow(query, depth, onProgress);
}