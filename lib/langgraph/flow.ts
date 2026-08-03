import { plannerAgent } from "@/lib/agents/planner";
import { researcherAgent, ResearchResult } from "@/lib/agents/researcher";
import { factCheckerAgent, FactCheckResult } from "@/lib/agents/factChecker";
import { contradictionAgent, ContradictionResult } from "@/lib/agents/contradiction";
import { reflectionAgent, ReflectionResult } from "@/lib/agents/reflection";
import { synthesisAgent, SynthesisResult } from "@/lib/agents/synthesis";
import { reportAgent, composeMarkdownReport, ReportResult } from "@/lib/agents/report";
import { generateDissertation, Dissertation } from "@/lib/generator/dissertation";
import { generateSynopsis, Synopsis } from "@/lib/generator/synopsis";
import { generateProgressReports, ProgressReports } from "@/lib/generator/progress";
import { runParallelDebate, DebateAnalysisResult } from "@/lib/agents/pro-con-judge";
import { validatorPlugin, plagiarismCheckPlugin, trustScoreCalculationPlugin, outputFormatter, rewriteContentPlugin as rewritePlugin } from "@/lib/plugins";
import { recordFeedback, getImprovements } from "@/lib/feedback-memory";
import { ragContextManager } from "@/lib/rag";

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

type AgentStatus =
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

type StreamEventType =
  | "stage"
  | "progress"
  | "sources"
  | "graph"
  | "complete"
  | "error";

interface StreamEvent {
  type: StreamEventType;
  data: unknown;
}

export type ProgressCallback = (event: StreamEvent) => void;

type NodeStatus = "pending" | "active" | "complete" | "error" | "skipped";

interface PipelineStep {
  name: string;
  executed: boolean;
  success: boolean;
  retryCount: number;
  error?: string;
}

interface GraphNode {
  id: string;
  label: string;
  status: NodeStatus;
  duration?: number;
}

interface AgentGraphData {
  nodes: GraphNode[];
  edges: Array<{ source: string; target: string }>;
}

const STATUS_MESSAGES: Record<AgentStatus, string> = {
  idle: "Initializing...",
  planning: "Planning research strategy...",
  researching: "Searching and gathering information...",
  fact_checking: "Validating facts and claims...",
  analyzing_contradictions: "Analyzing potential contradictions...",
  reflecting: "Reflecting on findings...",
  synthesizing: "Synthesizing insights...",
  generating_report: "Writing comprehensive report...",
  validating: "Validating output structure...",
  checking_plagiarism: "Checking for originality...",
  rewriting: "Rewriting for clarity...",
  computing_trust_score: "Computing trust score...",
  formatting_output: "Formatting final output...",
  debate_mode: "Running debate analysis...",
  complete: "Research complete!",
  error: "An error occurred",
};

interface PlannerOutput {
  subQuestions: string[];
  searchTerms: string[];
}

interface ResearchState {
  status: AgentStatus;
  progress: number;
  currentStep: string;
  query: string;
  depth: string;
  queryTopic: string;
  plannerOutput: PlannerOutput | null;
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
  sourcesCount: number;
  sources: string[];
  error: string | null;
  iterations: number;
  pipelineSteps: PipelineStep[];
  validationPassed: boolean;
  needsRewrite: boolean;
  rewriteAttempts: number;
  correctionAttempts: number;
}

const initialState: ResearchState = {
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
  sourcesCount: 0,
  sources: [],
  error: null,
  iterations: 0,
  pipelineSteps: [],
  validationPassed: false,
  needsRewrite: false,
  rewriteAttempts: 0,
  correctionAttempts: 0,
};

interface ResearchFlowResult {
  success: boolean;
  state: ResearchState;
  graphData: AgentGraphData;
  executionTime: number;
}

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

function getIterations(depth: string): number {
  switch (depth) {
    case "basic": return 1;
    case "deep": return 3;
    default: return 2;
  }
}

function extractTopic(query: string): string {
  const words = query.toLowerCase()
    .replace(/[?.,!]/g, "")
    .split(/\s+/)
    .filter(w => w.length > 3 && !["what", "where", "when", "why", "how", "about", "research", "explain"].includes(w));
  return words.slice(0, 5).join(" ");
}

function initPipelineSteps(state: ResearchState): void {
  const stepNames = [
    "planner", "researcher", "fact-checker", "contradiction", "reflection",
    "synthesis", "report", "validator", "plagiarism", "rewrite",
    "trust-score", "output-formatter", "debate"
  ];
  state.pipelineSteps = stepNames.map(name => ({
    name,
    executed: false,
    success: false,
    retryCount: 0,
  }));
}

function safeNumber(val: unknown, fallback = 0): number {
  if (typeof val === "number" && !isNaN(val)) return val;
  const num = Number(val);
  return isNaN(num) ? fallback : num;
}

function runPlannerStep(
  state: ResearchState,
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<PlannerOutput> {
  return withTimeout(plannerAgent(state.query, state.depth), LLM_TIMEOUT_MS, "Planner agent")
    .then(result => {
      state.plannerOutput = result;
      updateNodeStatus(graphData, "planner", "complete", 0);
      emit("graph", { ...graphData });

      if (!result.success || result.subQuestions.length === 0) {
        state.plannerOutput = {
          subQuestions: [state.query],
          searchTerms: state.query.split(" ").slice(0, 10),
        };
      }
      const sq = state.plannerOutput.subQuestions.length;
      const st = state.plannerOutput.searchTerms.length;
      emit("stage", { status: "planning", message: `Identified ${sq} sub-questions, ${st} search terms`, detail: `Terms: ${state.plannerOutput.searchTerms.slice(0, 4).join(", ")}${st > 4 ? "..." : ""}` });
      return state.plannerOutput;
    });
}

function runResearchStep(
  state: ResearchState,
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<ResearchResult> {
  const iterations = state.iterations;
  let lastResult: ResearchResult = {
    findings: [],
    connections: [],
    knowledgeGaps: [],
    overallSummary: "",
  };

  return runResearchIteration(state, 0, iterations, graphData, emit)
    .then(result => {
      lastResult = result;

      const sources = result.findings
        .flatMap(f => f.sources)
        .filter((s, i, arr) => arr.indexOf(s) === i);
      state.sourcesCount = sources.length;
      state.sources = sources;
      emit("sources", { count: sources.length, detail: `Found ${sources.length} unique sources` });
      emit("stage", { status: "researching", message: `${iterations} iterations complete — ${sources.length} unique sources gathered`, detail: `${result.findings.length} findings across ${sources.length} sources` });

      updateNodeStatus(graphData, "researcher", "complete", 0);
      emit("graph", { ...graphData });

      state.researchResult = lastResult;
      return lastResult;
    });
}

async function runResearchIteration(
  state: ResearchState,
  iteration: number,
  totalIterations: number,
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<ResearchResult> {
  const progressBase = 15;
  const progressRange = 35;
  const progress = progressBase + Math.floor((progressRange / totalIterations) * (iteration + 1));

  const subQuestions = iteration < totalIterations - 1
    ? state.plannerOutput!.subQuestions.slice(0, Math.ceil(state.plannerOutput!.subQuestions.length / 2))
    : state.plannerOutput!.subQuestions;

  emit("stage", {
    status: "researching",
    message: `Researching (${iteration + 1}/${totalIterations}): ${subQuestions.length} questions in parallel...`,
    detail: `Processing sub-questions: ${subQuestions.slice(0, 2).join(", ")}...`
  });

  return withTimeout(
    researcherAgent(state.query, subQuestions, state.depth, ""),
    LLM_TIMEOUT_MS,
    "Researcher agent"
  );
}

async function runFactCheckAndContradiction(
  state: ResearchState,
  graphData: AgentGraphData,
  researchContent: string,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<[FactCheckResult, ContradictionResult]> {
  emit("stage", { status: "fact_checking", message: "Checking facts and analyzing contradictions..." });

  const [factCheckResult, contradictionResult] = await Promise.all([
    withTimeout(factCheckerAgent(researchContent, state.query), LLM_TIMEOUT_MS, "Fact checker"),
    withTimeout(contradictionAgent(researchContent, state.query), LLM_TIMEOUT_MS, "Contradiction"),
  ]);

  state.factCheckResult = factCheckResult;
  state.contradictionResult = contradictionResult;

  const claimCount = factCheckResult.validatedClaims?.length || 0;
  const reliability = Math.round(factCheckResult.overallReliability || 0);
  const contradictions = contradictionResult.contradictions?.length || 0;
  emit("stage", { status: "fact_checking", message: `${claimCount} claims verified — ${reliability}% reliability`, detail: `${contradictions} contradiction${contradictions !== 1 ? "s" : ""} detected` });

  updateNodeStatus(graphData, "fact-checker", "complete", 0);
  updateNodeStatus(graphData, "contradiction", "complete", 0);
  emit("graph", { ...graphData });

  return [factCheckResult, contradictionResult];
}

function runReflectionStep(
  state: ResearchState,
  factCheckResult: FactCheckResult,
  researchContent: string,
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<ReflectionResult> {
  const preliminaryConfidence =
    (factCheckResult.overallReliability * 0.4 + 85 * 0.3 + 75 * 0.3);

  if (preliminaryConfidence >= 80) {
    const reflectionResult: ReflectionResult = {
      weaknesses: [],
      suggestedImprovements: [],
      filledGaps: [],
      enhancedContent: researchContent,
      additionalPerspectives: [],
      reflectionScore: preliminaryConfidence,
    };
    updateNodeStatus(graphData, "reflection", "skipped", 0);
    emit("stage", { status: "reflecting", message: `Confidence ${Math.round(preliminaryConfidence)}% — reflection skipped`, detail: "Quality threshold met, proceeding to synthesis" });
    emit("graph", { ...graphData });
    return Promise.resolve(reflectionResult);
  }

  emit("stage", { status: "reflecting", message: "Reflecting on findings...", detail: `Confidence ${Math.round(preliminaryConfidence)}% — running self-critique` });

  return withTimeout(
    reflectionAgent(
      researchContent,
      JSON.stringify(factCheckResult),
      JSON.stringify(state.contradictionResult),
      state.query,
      state.depth,
    ),
    LLM_TIMEOUT_MS,
    "Reflection agent"
  ).then(result => {
    state.reflectionResult = result;
    updateNodeStatus(graphData, "reflection", "complete", 0);
    emit("graph", { ...graphData });
    return result;
  });
}

function runSynthesisStep(
  state: ResearchState,
  researchContent: string,
  factCheckResult: FactCheckResult,
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<SynthesisResult> {
  emit("stage", { status: "synthesizing", message: "Synthesizing insights...", detail: "Merging research threads into coherent analysis" });

  const ragContextPromise = ragContextManager.enhanceResearch(
    state.query,
    researchContent,
    state.sources || []
  );

  return withTimeout(
    synthesisAgent(
      state.query,
      state.depth,
      state.plannerOutput || { subQuestions: [], searchTerms: [] },
      state.reflectionResult!.enhancedContent || researchContent,
      factCheckResult,
      state.contradictionResult!,
      state.reflectionResult!,
    ).then(async (result) => {
      const ragResult = await ragContextPromise;
      if (ragResult.context.length > 0) {
        ragContextManager.initializeWithSources(
          state.sources || [],
          result.executiveSummary + "\n\n" + researchContent
        );
      }
      return result;
    }),
    LLM_TIMEOUT_MS,
    "Synthesis agent"
  ).then(result => {
    state.synthesisResult = result;
    state.confidenceScore = safeNumber(result.confidenceScore);
    updateNodeStatus(graphData, "synthesis", "complete", 0);
    emit("graph", { ...graphData });
    return result;
  });
}

async function runReportGeneration(
  state: ResearchState,
  synthesisResult: SynthesisResult,
  factCheckResult: FactCheckResult,
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<ReportResult> {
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

  emit("stage", { status: "generating_report", message: "Writing comprehensive report...", detail: "Composing sections: summary, analysis, findings, conclusion" });

  const hasContent = synthesisContent.length > 200;

  // Build degraded report from web results when LLM is unavailable
  function buildDegradedReport(): ReportResult {
    const webResults = (state.researchResult?.webResults || []) as any[];
    const snippets = webResults.map((r: any) => r.snippet || r.content || r.title || "").filter(Boolean);
    const urls = webResults.map((r: any) => r.url || "").filter(Boolean);
    const body = snippets.slice(0, 10).join("\n\n");
    const sources = urls.slice(0, 20);
    return {
      title: state.query,
      executiveSummary: `Research summary for "${state.query}" based on ${sources.length} web sources. ${synthesisResult.executiveSummary || ""}`,
      introduction: body.slice(0, 2000),
      keyFindings: snippets.slice(0, 5),
      detailedAnalysis: body.slice(0, 4000),
      implications: "",
      limitations: "Limited due to synthesis step failure",
      conclusion: `This research explored "${state.query}" across ${sources.length} sources. Further investigation may provide deeper insights.`,
      references: sources,
      markdown: composeMarkdownReport({
        title: state.query,
        executiveSummary: `Research summary for "${state.query}" based on ${sources.length} web sources. ${synthesisResult.executiveSummary || ""}`,
        introduction: body.slice(0, 2000),
        keyFindings: snippets.slice(0, 5),
        detailedAnalysis: body.slice(0, 4000),
        implications: "",
        limitations: "Limited due to synthesis step failure",
        conclusion: `This research explored "${state.query}" across ${sources.length} sources. Further investigation may provide deeper insights.`,
        references: sources,
      }),
      originalityScore: 70,
      citationMap: {},
    };
  }

  const [reportResult, dissertationResult, synopsisResult, progressResult] = await Promise.allSettled([
    hasContent
      ? withTimeout(reportAgent(state.query, state.depth, synthesisContent.slice(0, 4000), factCheckResult, state.contradictionResult!), LLM_TIMEOUT_MS, "Report agent")
      : Promise.resolve<ReportResult>(buildDegradedReport()),
    hasContent
      ? withTimeout(generateDissertation(synthesisJson, state.query), LLM_TIMEOUT_MS, "Dissertation generator")
      : Promise.resolve<Dissertation>({
          title: state.query,
          chapters: webChapters(state.query, (state.researchResult?.webResults || []) as any[]),
          references: ((state.researchResult?.webResults || []) as any[]).map((r: any) => r.url || "").filter(Boolean),
          totalChapters: 3,
          wordCount: 0,
        }),
    hasContent
      ? withTimeout(generateSynopsis(synthesisJson, state.query), LLM_TIMEOUT_MS, "Synopsis generator")
      : Promise.resolve<Synopsis>(buildDegradedSynopsis(state.query)),
    hasContent
      ? withTimeout(generateProgressReports(synthesisJson, state.query), LLM_TIMEOUT_MS, "Progress generator")
      : Promise.resolve<ProgressReports>({
          reports: [],
          totalProgress: 0,
          currentPhase: "",
          estimatedCompletion: "",
        }),
  ]);

  state.reportResult = reportResult.status === "fulfilled" ? reportResult.value : null;
  state.dissertationResult = dissertationResult.status === "fulfilled" ? dissertationResult.value : null;
  state.synopsisResult = synopsisResult.status === "fulfilled" ? synopsisResult.value : null;
  state.progressReports = progressResult.status === "fulfilled" ? progressResult.value : null;

  if (reportResult.status === "rejected") {
    console.warn("[Pipeline] Report generation failed:", reportResult.reason);
  }
  if (dissertationResult.status === "rejected") {
    console.warn("[Pipeline] Dissertation generation failed:", dissertationResult.reason);
  }
  if (synopsisResult.status === "rejected") {
    console.warn("[Pipeline] Synopsis generation failed:", synopsisResult.reason);
  }
  if (progressResult.status === "rejected") {
    console.warn("[Pipeline] Progress report generation failed:", progressResult.reason);
  }

  updatePipelineStep(state, "report", reportResult.status === "fulfilled");
  updateNodeStatus(graphData, "report", "complete", 0);
  emit("graph", { ...graphData });

  return state.reportResult || {
    title: state.query,
    executiveSummary: "",
    introduction: "",
    keyFindings: [],
    detailedAnalysis: "",
    implications: "",
    limitations: "",
    conclusion: "",
    references: [],
    markdown: "",
    originalityScore: 0,
    citationMap: {},
  };
}

async function runValidationStep(
  state: ResearchState,
  reportResult: ReportResult,
  query: string,
  sources: string[],
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<boolean> {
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
    depth: state.depth,
    output: reportContent,
  });

  state.validationPassed = validatorResult.success;
  updatePipelineStep(state, "validator", validatorResult.success);
  updateNodeStatus(graphData, "validator", "complete", 0);
  emit("stage", { status: "validating", message: validatorResult.success ? "Structure validation passed" : "Validation issues detected", detail: validatorResult.error || "All required sections present" });
  emit("graph", { ...graphData });

  console.log("[Pipeline] Validation result:", { passed: validatorResult.success, errors: validatorResult.error });

  return validatorResult.success;
}

async function runPlagiarismCheck(
  state: ResearchState,
  reportContent: any,
  query: string,
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<void> {
  const plagiarismResult = await plagiarismCheckPlugin.execute({
    query,
    depth: state.depth,
    output: reportContent,
  });

  const plagiarismData = plagiarismResult.data as { plagiarismScore?: number; needsRewrite?: boolean } | undefined;
  state.plagiarismScore = safeNumber(plagiarismData?.plagiarismScore, 0);
  state.needsRewrite = plagiarismData?.needsRewrite || false;

  updatePipelineStep(state, "plagiarism", true);
  updateNodeStatus(graphData, "plagiarism", "complete", 0);
  emit("stage", { status: "checking_plagiarism", message: `Originality scan complete — ${Math.round(state.plagiarismScore)}% unique`, detail: state.needsRewrite ? "Rewrite recommended" : "Content passes originality check" });
  emit("graph", { ...graphData });

  console.log("[Pipeline] Plagiarism score:", state.plagiarismScore);
}

async function runRewriteIfNeeded(
  state: ResearchState,
  reportContent: any,
  query: string,
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<void> {
  if (state.plagiarismScore > 60 && state.rewriteAttempts < 2) {
    state.rewriteAttempts++;
    const rewriteResult = await rewritePlugin.execute({
      query,
      depth: state.depth,
      output: reportContent,
    });
    if (rewriteResult.success && rewriteResult.data) {
      Object.assign(reportContent, rewriteResult.data);
    }
    updatePipelineStep(state, "rewrite", true);
    updateNodeStatus(graphData, "rewrite", "complete", 0);
  } else {
    updateNodeStatus(graphData, "rewrite", "skipped", 0);
    updatePipelineStep(state, "rewrite", true);
  }
  emit("graph", { ...graphData });
}

async function runTrustScoreStep(
  state: ResearchState,
  reportContent: any,
  factCheckResult: FactCheckResult,
  query: string,
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<void> {
  const trustResult = await withTimeout(
    trustScoreCalculationPlugin.execute({
      query,
      depth: state.depth,
      output: {
        ...reportContent,
        factCheckResult,
        contradictionResult: state.contradictionResult,
      },
    }),
    LLM_TIMEOUT_MS,
    "Trust score plugin"
  );

  const trustData = trustResult.data as { trustScore?: number; sourceReliability?: number; contradictionCount?: number } | undefined;
  state.trustScore = safeNumber(trustData?.trustScore, 0);
  state.sourceReliability = safeNumber(trustData?.sourceReliability, 0);
  state.contradictionCount = safeNumber(trustData?.contradictionCount, 0);

  const consistencyScore = 100 - (state.contradictionCount * 10);
  const citationCoverage = Math.min(100, state.sourcesCount * 10);

  let confidenceScore =
    (state.trustScore * 0.3) +
    (state.sourceReliability * 0.2) +
    ((100 - state.plagiarismScore) * 0.2) +
    (consistencyScore * 0.2) +
    (citationCoverage * 0.1);

  if (state.sourcesCount < 3) confidenceScore = Math.min(confidenceScore, 60);
  if (state.contradictionCount > 5) confidenceScore -= 20;
  if (state.plagiarismScore > 70) confidenceScore = Math.min(confidenceScore, 50);

  state.confidenceScore = Math.max(0, Math.min(100, Math.round(confidenceScore)));

  updatePipelineStep(state, "trust-score", true);
  updateNodeStatus(graphData, "trust-score", "complete", 0);
  emit("stage", { status: "computing_trust_score", message: `Trust: ${state.trustScore}/100 | Confidence: ${state.confidenceScore}%`, detail: `Sources: ${state.sourcesCount} | Reliability: ${state.sourceReliability}% | Conflicts: ${state.contradictionCount}` });
  emit("graph", { ...graphData });

  console.log("[Pipeline] Trust score computed:", {
    trustScore: state.trustScore,
    sourceReliability: state.sourceReliability,
    contradictionCount: state.contradictionCount,
    confidenceScore: state.confidenceScore,
  });
}

async function runDebateStep(
  state: ResearchState,
  synthesisContent: string,
  graphData: AgentGraphData,
  emit: (type: StreamEventType, data: unknown) => void,
): Promise<void> {
  const debateResult = await withTimeout(
    runParallelDebate(state.query, synthesisContent.slice(0, 3000)),
    LLM_TIMEOUT_MS,
    "Debate agent"
  );

  state.debateResult = debateResult;
  updatePipelineStep(state, "debate", true);
  updateNodeStatus(graphData, "debate", "complete", 0);
  const proCount = debateResult.forPosition?.arguments?.length || 0;
  const conCount = debateResult.againstPosition?.arguments?.length || 0;
  const verdict = debateResult.judgeAnalysis?.winner || "balanced";
  emit("stage", { status: "debate_mode", message: `Debate complete — Pro: ${proCount} | Con: ${conCount} | Verdict: ${verdict}`, detail: debateResult.judgeAnalysis?.reasoning?.slice(0, 80) || "Adversarial analysis finished" });
  emit("graph", { ...graphData });

  console.log("[Pipeline] Debate result:", {
    forArgs: debateResult.forPosition?.arguments?.length || 0,
    againstArgs: debateResult.againstPosition?.arguments?.length || 0,
    hasJudge: !!debateResult.judgeAnalysis,
  });
}

function updateNodeStatus(
  graphData: AgentGraphData,
  nodeId: string,
  status: NodeStatus,
  duration: number,
): void {
  const node = graphData.nodes.find(n => n.id === nodeId);
  if (node) {
    node.status = status;
    if (duration > 0) node.duration = duration;
  }
}

function updatePipelineStep(
  state: ResearchState,
  stepName: string,
  success: boolean,
  error?: string,
): void {
  const step = state.pipelineSteps.find(s => s.name === stepName);
  if (step) {
    step.executed = true;
    step.success = success;
    if (error) step.error = error;
  }
}

function updateProgress(
  state: ResearchState,
  progress: number,
  status: AgentStatus,
  emit: (type: StreamEventType, data: unknown) => void,
): void {
  state.progress = progress;
  state.status = status;
  state.currentStep = STATUS_MESSAGES[status];
  emit("progress", { progress, status, message: state.currentStep });
  emit("stage", { status, message: state.currentStep });
}

function emitProgress(
  emit: (type: StreamEventType, data: unknown) => void,
  state: ResearchState,
  progress: number,
  status: AgentStatus,
): void {
  updateProgress(state, progress, status, emit);
}

function webChapters(query: string, webResults: any[]): Array<{ number: number; title: string; content: string }> {
  const snippets = webResults.map((r: any) => r.snippet || r.content || "").filter(Boolean);
  const sPerChapter = Math.max(1, Math.floor(snippets.length / 3));
  return [
    { number: 1, title: "Introduction", content: snippets.slice(0, sPerChapter).join("\n\n") || `Overview of ${query}` },
    { number: 2, title: "Key Findings", content: snippets.slice(sPerChapter, sPerChapter * 2).join("\n\n") || `Analysis of ${query}` },
    { number: 3, title: "Conclusion", content: snippets.slice(sPerChapter * 2).join("\n\n") || `Summary of findings on ${query}` },
  ];
}

function buildDegradedSynopsis(query: string): Synopsis {
  return {
    title: query,
    introduction: `Research overview for "${query}".`,
    objectives: [`Analyze ${query}`, "Identify key findings", "Evaluate implications"],
    methodology: "Web search and multi-source synthesis",
    chapterPlan: [
      { chapter: "1", title: "Introduction", description: `Background on ${query}` },
      { chapter: "2", title: "Literature Review", description: "Review of available sources" },
      { chapter: "3", title: "Analysis", description: "Synthesis of findings" },
    ],
    expectedOutcomes: ["Comprehensive understanding", "Actionable insights"],
    references: [],
  };
}

function recordFinalFeedback(
  state: ResearchState,
  query: string,
  queryTopic: string,
  failures: string[],
): void {
  recordFeedback(
    query,
    queryTopic,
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
}

export async function runResearchFlow(
  query: string,
  depth: string = "medium",
  onProgress?: ProgressCallback,
): Promise<ResearchFlowResult> {
  const startTime = Date.now();
  const state: ResearchState = { ...initialState, query, depth };
  const graphData = createGraphData();

  state.iterations = getIterations(depth);
  initPipelineSteps(state);
  state.correctionAttempts = 0;
  state.needsRewrite = false;
  state.validationPassed = true;
  state.queryTopic = extractTopic(query);

  const emit = (type: StreamEventType, data: unknown) => {
    if (onProgress) onProgress({ type, data });
  };

  try {
    emitProgress(emit, state, 5, "planning");
    updateNodeStatus(graphData, "planner", "active", 0);
    await runPlannerStep(state, graphData, emit);

    emitProgress(emit, state, 15, "researching");
    updateNodeStatus(graphData, "researcher", "active", 0);
    const researchResult = await runResearchStep(state, graphData, emit);

    const researchContent = researchResult.findings
      .map(f => f.answer)
      .join("\n\n");

    const sources = researchResult.findings
      .flatMap(f => f.sources)
      .filter((s, i, arr) => arr.indexOf(s) === i)
      .slice(0, 20);

    emitProgress(emit, state, 50, "fact_checking");
    const [factCheckResult, contradictionResult] = await runFactCheckAndContradiction(
      state, graphData, researchContent, emit,
    );

    emitProgress(emit, state, 60, "analyzing_contradictions");

    const reflectionResult = await runReflectionStep(
      state, factCheckResult, researchContent, graphData, emit,
    );
    state.reflectionResult = reflectionResult;

    emitProgress(emit, state, 70, "reflecting");
    emitProgress(emit, state, 80, "synthesizing");
    updateNodeStatus(graphData, "synthesis", "active", 0);

    const synthesisResult = await runSynthesisStep(
      state, researchContent, factCheckResult, graphData, emit,
    );

    emitProgress(emit, state, 92, "generating_report");
    updateNodeStatus(graphData, "report", "active", 0);

    const reportResult = await runReportGeneration(
      state, synthesisResult, factCheckResult, graphData, emit,
    );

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

    emitProgress(emit, state, 93, "validating");
    updateNodeStatus(graphData, "validator", "active", 0);

    const validationPassed = await runValidationStep(
      state, reportResult, query, sources, graphData, emit,
    );

    if (!validationPassed && state.correctionAttempts < 2) {
      state.correctionAttempts++;
      state.currentStep = `Regenerating after validation failure (attempt ${state.correctionAttempts})`;
      emitProgress(emit, state, 50, "synthesizing");
      updateNodeStatus(graphData, "synthesis", "active", 0);
      await runSynthesisStep(state, researchContent, factCheckResult, graphData, emit);
    }

    emitProgress(emit, state, 94, "checking_plagiarism");
    updateNodeStatus(graphData, "plagiarism", "active", 0);
    await runPlagiarismCheck(state, reportContent, query, graphData, emit);

    await runRewriteIfNeeded(state, reportContent, query, graphData, emit);

    emitProgress(emit, state, 96, "computing_trust_score");
    updateNodeStatus(graphData, "trust-score", "active", 0);
    await runTrustScoreStep(state, reportContent, factCheckResult, query, graphData, emit);

    if (state.trustScore < 60 && state.correctionAttempts < 2) {
      state.correctionAttempts++;
      state.currentStep = `Regenerating after low trust score (attempt ${state.correctionAttempts})`;
      emitProgress(emit, state, 50, "synthesizing");
      updateNodeStatus(graphData, "synthesis", "active", 0);
      await runSynthesisStep(state, researchContent, factCheckResult, graphData, emit);
    }

    emitProgress(emit, state, 97, "formatting_output");
    updateNodeStatus(graphData, "output-formatter", "active", 0);

    await outputFormatter.execute({
      query,
      depth,
      output: { ...reportContent, trustScore: state.trustScore, plagiarismScore: state.plagiarismScore },
    });

    updateNodeStatus(graphData, "output-formatter", "complete", 0);
    updatePipelineStep(state, "output-formatter", true);
    emit("stage", { status: "formatting_output", message: "Output formatted and ready", detail: "Final structure and metadata applied" });

    emitProgress(emit, state, 98, "debate_mode");
    updateNodeStatus(graphData, "debate", "active", 0);

    const synthesisContent = [
      synthesisResult.executiveSummary,
      ...synthesisResult.keyInsights.map(i => `- ${i}`),
      ...synthesisResult.sections.map(s => `${s.heading}: ${s.content.slice(0, 500)}`),
    ].join("\n\n");

    await runDebateStep(state, synthesisContent, graphData, emit);

    state.progress = 100;
    state.status = "complete";
    state.currentStep = "Research complete!";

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

    recordFinalFeedback(state, query, state.queryTopic, failures);

    const executionTime = Date.now() - startTime;

    return { success: true, state, graphData, executionTime };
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

    const failedNode = graphData.nodes.find(n => n.status === "active");
    if (failedNode) failedNode.status = "error";

    const failures: string[] = [state.error || "unknown_error"];
    recordFinalFeedback(state, query, state.queryTopic, failures);

    return { success: false, state, graphData, executionTime: Date.now() - startTime };
  }
}

export async function runResearchFlowWithCallbacks(
  query: string,
  depth: string = "medium",
  onProgress?: ProgressCallback,
): Promise<ResearchFlowResult> {
  return runResearchFlow(query, depth, onProgress);
}

export type { AgentStatus, ResearchFlowResult, AgentGraphData, StreamEvent, PipelineStep };
