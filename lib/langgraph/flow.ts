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
  confidenceScore: number;
  error: string | null;
  iterations: number;
}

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
    status: "pending" | "active" | "complete" | "error";
    duration?: number;
  }>;
  edges: Array<{
    source: string;
    target: string;
  }>;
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
  confidenceScore: 0,
  error: null,
  iterations: 0,
};

export async function runResearchFlow(
  query: string,
  depth: string = "medium",
): Promise<ResearchFlowResult> {
  const startTime = Date.now();
  const state: AgentState = { ...initialState, query, depth };
  const graphData: AgentGraphData = {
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

  const updateNodeStatus = (
    nodeId: string,
    status: AgentGraphData["nodes"][0]["status"],
  ) => {
    const node = graphData.nodes.find((n) => n.id === nodeId);
    if (node) node.status = status;
  };

  try {
    state.status = "planning";
    state.progress = 5;
    state.currentStep = "Analyzing query and creating research plan...";
    updateNodeStatus("planner", "active");
    const plannerStart = Date.now();

    const plannerResult = await plannerAgent(query, depth);
    state.plannerOutput = plannerResult;
    state.iterations = 1;
    updateNodeStatus("planner", "complete");
    graphData.nodes.find((n) => n.id === "planner")!.duration =
      Date.now() - plannerStart;

    if (!plannerResult.success || plannerResult.subQuestions.length === 0) {
      state.plannerOutput = {
        subQuestions: [query],
        searchTerms: query.split(" ").slice(0, 10),
      };
    }

    state.progress = 20;
    state.status = "researching";
    state.currentStep = "Conducting comprehensive research...";
    updateNodeStatus("researcher", "active");
    const researcherStart = Date.now();

    const researchResult = await researcherAgent(
      query,
      state.plannerOutput.subQuestions,
      depth,
      "",
    );
    state.researchResult = researchResult;
    updateNodeStatus("researcher", "complete");
    graphData.nodes.find((n) => n.id === "researcher")!.duration =
      Date.now() - researcherStart;

    state.progress = 40;
    state.status = "fact_checking";
    state.currentStep = "Validating facts and claims...";
    updateNodeStatus("fact-checker", "active");
    const factCheckStart = Date.now();

    const researchContent = state.researchResult.findings
      .map((f) => f.answer)
      .join("\n\n");

    const factCheckResult = await factCheckerAgent(researchContent, query);
    state.factCheckResult = factCheckResult;
    updateNodeStatus("fact-checker", "complete");
    graphData.nodes.find((n) => n.id === "fact-checker")!.duration =
      Date.now() - factCheckStart;

    state.progress = 55;
    state.status = "analyzing_contradictions";
    state.currentStep = "Detecting contradictions and conflicts...";
    updateNodeStatus("contradiction", "active");
    const contradictionStart = Date.now();

    const contradictionResult = await contradictionAgent(
      researchContent,
      query,
    );
    state.contradictionResult = contradictionResult;
    updateNodeStatus("contradiction", "complete");
    graphData.nodes.find((n) => n.id === "contradiction")!.duration =
      Date.now() - contradictionStart;

    state.progress = 70;
    state.status = "reflecting";
    state.currentStep = "Reflecting and improving content...";
    updateNodeStatus("reflection", "active");
    const reflectionStart = Date.now();

    const reflectionResult = await reflectionAgent(
      researchContent,
      JSON.stringify(factCheckResult),
      JSON.stringify(contradictionResult),
      query,
      depth,
    );
    state.reflectionResult = reflectionResult;
    updateNodeStatus("reflection", "complete");
    graphData.nodes.find((n) => n.id === "reflection")!.duration =
      Date.now() - reflectionStart;

    state.progress = 85;
    state.status = "synthesizing";
    state.currentStep = "Synthesizing all findings...";
    updateNodeStatus("synthesis", "active");
    const synthesisStart = Date.now();

    const synthesisResult = await synthesisAgent(
      query,
      depth,
      state.plannerOutput,
      reflectionResult.enhancedContent || researchContent,
      factCheckResult,
      contradictionResult,
      reflectionResult,
    );
    state.synthesisResult = synthesisResult;
    state.confidenceScore = synthesisResult.confidenceScore;
    updateNodeStatus("synthesis", "complete");
    graphData.nodes.find((n) => n.id === "synthesis")!.duration =
      Date.now() - synthesisStart;

    state.progress = 95;
    state.status = "generating_report";
    state.currentStep = "Generating final report...";
    updateNodeStatus("report", "active");
    const reportStart = Date.now();

    const reportResult = await reportAgent(
      query,
      depth,
      synthesisResult.executiveSummary +
        "\n\n" +
        synthesisResult.sections.map((s) => s.content).join("\n\n"),
      factCheckResult,
      contradictionResult,
    );
    state.reportResult = reportResult;
    updateNodeStatus("report", "complete");
    graphData.nodes.find((n) => n.id === "report")!.duration =
      Date.now() - reportStart;

    state.progress = 100;
    state.status = "complete";
    state.currentStep = "Research complete!";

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
