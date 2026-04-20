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
  | "complete"
  | "error";

export interface AgentState {
  status: AgentStatus;
  progress: number;
  currentStep: string;
  query: string;
  depth: string;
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
  confidenceScore: number;
  error: string | null;
  iterations: number;
  sourcesCount: number;
}

const initialState: AgentState = {
  status: "idle",
  progress: 0,
  currentStep: "Initializing...",
  query: "",
  depth: "medium",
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
  confidenceScore: 0,
  error: null,
  iterations: 0,
  sourcesCount: 0,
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
    ],
    edges: [
      { source: "planner", target: "researcher" },
      { source: "researcher", target: "fact-checker" },
      { source: "fact-checker", target: "contradiction" },
      { source: "contradiction", target: "reflection" },
      { source: "reflection", target: "synthesis" },
      { source: "synthesis", target: "report" },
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

      researchResult = await withTimeout(
        researcherAgent(query, state.plannerOutput.subQuestions, depth, ""),
        LLM_TIMEOUT_MS,
        "Researcher agent",
      );

      const sourcesCount = researchResult.findings
        .flatMap((f) => f.sources)
        .filter((s, idx, arr) => arr.indexOf(s) === idx).length;
      state.sourcesCount = sourcesCount;
      emit("sources", { count: sourcesCount });

      if (i < iterations - 1) {
        state.plannerOutput.subQuestions = state.plannerOutput.subQuestions.slice(
          0,
          Math.ceil(state.plannerOutput.subQuestions.length / 2),
        );
      }
    }

    state.researchResult = researchResult;
    updateNodeStatus("researcher", "complete");

    const researchContent = state.researchResult.findings
      .map((f) => f.answer)
      .join("\n\n");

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

    const reportResult = await withTimeout(
      reportAgent(
        query,
        depth,
        synthesisContent.slice(0, 4000),
        factCheckResult,
        state.contradictionResult,
      ),
      LLM_TIMEOUT_MS,
      "Report agent",
    );
    state.reportResult = reportResult;
    updateNodeStatus("report", "complete");
    graphData.nodes.find((n) => n.id === "report")!.duration =
      Date.now() - reportStart;

    // Generate dissertation, synopsis, and progress reports using structured synthesis data
    const synthesisJson = JSON.stringify({
      title: synthesisResult.title,
      executiveSummary: synthesisResult.executiveSummary,
      keyInsights: synthesisResult.keyInsights,
      sections: synthesisResult.sections.map(s => ({ heading: s.heading, content: s.content.slice(0, 800) })),
      conclusion: synthesisResult.conclusion,
      implications: synthesisResult.implications,
      limitations: synthesisResult.limitations,
    });

    const [dissertationResult, synopsisResult, progressResult] = await Promise.all([
      withTimeout(generateDissertation(synthesisJson, query), LLM_TIMEOUT_MS, "Dissertation generator"),
      withTimeout(generateSynopsis(synthesisJson, query), LLM_TIMEOUT_MS, "Synopsis generator"),
      withTimeout(generateProgressReports(synthesisJson, query), LLM_TIMEOUT_MS, "Progress generator"),
    ]);

    state.dissertationResult = dissertationResult;
    state.synopsisResult = synopsisResult;
    state.progressReports = progressResult;

    state.progress = 100;
    state.status = "complete";
    state.currentStep = "Research complete!";
    emit("flow_complete", { state, graphData }); // Different event name for internal flow completion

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