import { NextRequest, NextResponse } from "next/server";
import { runResearchFlow } from "@/lib/langgraph/flow";
import { generateSynopsis } from "@/lib/generator/synopsis";
import { generateProgressReports } from "@/lib/generator/progress";
import { saveResearchResult } from "@/lib/db/mongodb";

interface ResearchRequest {
  query: string;
  depth: "basic" | "medium" | "deep";
}

interface Argument {
  claim: string;
  evidence: string;
  source?: string;
}

interface JudgeVerdict {
  verdict: string;
  reasoning: string;
  winner: "pro" | "con" | "neutral";
  score: { pro: number; con: number };
  keyInsights: string[];
}

interface DebateData {
  pro: Argument[];
  con: Argument[];
  judge: JudgeVerdict;
  balancedConclusion: string;
}

interface ResearchResponse {
  success: boolean;
  report: {
    title: string;
    executiveSummary: string;
    introduction: string;
    keyFindings: string[];
    detailedAnalysis: string;
    implications: string;
    limitations: string;
    conclusion: string;
    references: string[];
    markdown: string;
  } | null;
  dissertation: {
    title: string;
    chapters: Array<{
      number: number;
      title: string;
      content: string;
    }>;
    references: string[];
    totalChapters: number;
    wordCount: number;
  } | null;
  synopsis: {
    title: string;
    introduction: string;
    objectives: string[];
    methodology: string;
    chapterPlan: Array<{
      chapter: string;
      title: string;
      description: string;
    }>;
    expectedOutcomes: string[];
    references: string[];
  } | null;
  progressReports: {
    reports: Array<{
      reportNumber: number;
      title: string;
      period: string;
      status: string;
      sections: Array<{
        heading: string;
        content: string;
      }>;
      completedTasks: string[];
      pendingTasks: string[];
      overallProgress: number;
    }>;
    totalProgress: number;
    currentPhase: string;
    estimatedCompletion: string;
  } | null;
  debate: DebateData | null;
  confidenceScore: number;
  sources: string[];
  graphData: {
    nodes: Array<{
      id: string;
      label: string;
      status: string;
      duration?: number;
    }>;
    edges: Array<{
      source: string;
      target: string;
    }>;
  };
  executionTime: number;
  error?: string;
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<ResearchResponse>> {
  try {
    const body: ResearchRequest = await request.json();

    if (!body.query || typeof body.query !== "string") {
      return NextResponse.json(
        {
          success: false,
          report: null,
          dissertation: null,
          synopsis: null,
          progressReports: null,
          debate: null,
          confidenceScore: 0,
          sources: [],
          graphData: { nodes: [], edges: [] },
          executionTime: 0,
          error: "Query is required",
        },
        { status: 400 },
      );
    }

    const depth = body.depth || "medium";
    if (!["basic", "medium", "deep"].includes(depth)) {
      return NextResponse.json(
        {
          success: false,
          report: null,
          dissertation: null,
          synopsis: null,
          progressReports: null,
          debate: null,
          confidenceScore: 0,
          sources: [],
          graphData: { nodes: [], edges: [] },
          executionTime: 0,
          error: "Invalid depth. Must be basic, medium, or deep",
        },
        { status: 400 },
      );
    }

    console.log(
      `Starting research for query: "${body.query}" with depth: ${depth}`,
    );

    const researchResult = await runResearchFlow(body.query, depth);

    if (!researchResult.success) {
      return NextResponse.json(
        {
          success: false,
          report: null,
          dissertation: null,
          synopsis: null,
          progressReports: null,
          debate: null,
          confidenceScore: 0,
          sources: [],
          graphData: researchResult.graphData,
          executionTime: researchResult.executionTime,
          error: researchResult.state.error || "Research failed",
        },
        { status: 500 },
      );
    }

    const reportContent =
      researchResult.state.reportResult?.markdown ||
      JSON.stringify(researchResult.state.synthesisResult);

    const [synopsis, progressReports] = await Promise.all([
      generateSynopsis(reportContent, body.query),
      generateProgressReports(reportContent, body.query),
    ]);

    const sources =
      researchResult.state.researchResult?.findings
        .flatMap((f) => f.sources)
        .filter((s, i, arr) => arr.indexOf(s) === i) || [];

    try {
      await saveResearchResult({
        id: crypto.randomUUID(),
        query: body.query,
        depth,
        status: "completed",
        plannerOutput: researchResult.state.plannerOutput!,
        researchResult: researchResult.state.researchResult!,
        factCheckResult: researchResult.state.factCheckResult!,
        contradictionResult: researchResult.state.contradictionResult!,
        synthesisResult: researchResult.state.synthesisResult!,
        reportResult: researchResult.state.reportResult!,
        confidenceScore: researchResult.state.confidenceScore,
        executionTime: researchResult.executionTime,
        graphData: researchResult.graphData,
      });
    } catch (dbError) {
      console.error("Failed to save to database:", dbError);
    }

    const debateData: DebateData | null = researchResult.state.debateResult
      ? {
          pro: researchResult.state.debateResult.forPosition.arguments.slice(0, 5),
          con: researchResult.state.debateResult.againstPosition.arguments.slice(0, 5),
          judge: {
            verdict: researchResult.state.debateResult.judgeAnalysis.winner === "tie" ? "neutral" : researchResult.state.debateResult.judgeAnalysis.winner,
            reasoning: researchResult.state.debateResult.judgeAnalysis.reasoning,
            winner: (researchResult.state.debateResult.judgeAnalysis.winner === "tie" ? "neutral" : researchResult.state.debateResult.judgeAnalysis.winner) as "pro" | "con" | "neutral",
            score: researchResult.state.debateResult.judgeAnalysis.score,
            keyInsights: researchResult.state.debateResult.judgeAnalysis.keyInsights.slice(0, 5),
          },
          balancedConclusion: researchResult.state.debateResult.balancedConclusion,
        }
      : null;

    console.log("[API] Debate data flow:", {
      hasDebateResult: !!researchResult.state.debateResult,
      debateDataKeys: debateData ? Object.keys(debateData) : null,
      proArgsCount: debateData?.pro.length || 0,
      conArgsCount: debateData?.con.length || 0,
    });

    return NextResponse.json({
      success: true,
      report: researchResult.state.reportResult
        ? {
            title: researchResult.state.reportResult.title,
            executiveSummary:
              researchResult.state.reportResult.executiveSummary,
            introduction: researchResult.state.reportResult.introduction,
            keyFindings: researchResult.state.reportResult.keyFindings,
            detailedAnalysis:
              researchResult.state.reportResult.detailedAnalysis,
            implications: researchResult.state.reportResult.implications,
            limitations: researchResult.state.reportResult.limitations,
            conclusion: researchResult.state.reportResult.conclusion,
            references: researchResult.state.reportResult.references,
            markdown: researchResult.state.reportResult.markdown,
          }
        : null,
      dissertation: researchResult.state.dissertationResult || null,
      synopsis: synopsis || null,
      progressReports: progressReports || null,
      debate: debateData,
      confidenceScore: researchResult.state.confidenceScore,
      sources,
      graphData: researchResult.graphData,
      executionTime: researchResult.executionTime,
    });
  } catch (error) {
    console.error("Research API error:", error);

    return NextResponse.json(
      {
        success: false,
        report: null,
        dissertation: null,
        synopsis: null,
        progressReports: null,
        debate: null,
        confidenceScore: 0,
        sources: [],
        graphData: { nodes: [], edges: [] },
        executionTime: 0,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 },
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    message: "ResearchOS API",
    version: "1.0.0",
    endpoints: {
      POST: {
        path: "/api/research",
        description: "Run autonomous research with multi-agent system",
        body: {
          query: "string (required) - Research query",
          depth: "basic | medium | deep (optional, default: medium)",
        },
      },
    },
  });
}
