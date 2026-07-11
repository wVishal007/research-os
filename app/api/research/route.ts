import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { runResearchFlow } from "@/lib/langgraph/flow";
import { normalizeResearch } from "@/lib/normalizer/normalizeResearch";
import { saveResearchResult } from "@/lib/db/mongodb";

interface ResearchRequest {
  query: string;
  depth: "basic" | "medium" | "deep";
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({
        success: false, report: null, dissertation: null, synopsis: null,
        progressReports: null, debate: null, confidenceScore: 0, sources: [],
        graphData: { nodes: [], edges: [] }, executionTime: 0,
        error: "Unauthorized",
      }, { status: 401 });
    }

    const body: ResearchRequest = await request.json();

    if (!body.query || typeof body.query !== "string") {
      return NextResponse.json({
        success: false, report: null, dissertation: null, synopsis: null,
        progressReports: null, debate: null, confidenceScore: 0, sources: [],
        graphData: { nodes: [], edges: [] }, executionTime: 0,
        error: "Query is required",
      }, { status: 400 });
    }

    const depth = body.depth || "medium";
    if (!["basic", "medium", "deep"].includes(depth)) {
      return NextResponse.json({
        success: false, report: null, dissertation: null, synopsis: null,
        progressReports: null, debate: null, confidenceScore: 0, sources: [],
        graphData: { nodes: [], edges: [] }, executionTime: 0,
        error: "Invalid depth. Must be basic, medium, or deep",
      }, { status: 400 });
    }

    console.log(`[API] Starting research for: "${body.query}" depth: ${depth}`);

    const researchResult = await runResearchFlow(body.query, depth);

    if (!researchResult.success) {
      return NextResponse.json({
        success: false, report: null, dissertation: null, synopsis: null,
        progressReports: null, debate: null, confidenceScore: 0, sources: [],
        graphData: researchResult.graphData, executionTime: researchResult.executionTime,
        error: researchResult.state.error || "Research failed",
      }, { status: 500 });
    }

    const rawData = {
      query: body.query,
      depth,
      reportResult: researchResult.state.reportResult,
      dissertationResult: researchResult.state.dissertationResult,
      synopsisResult: researchResult.state.synopsisResult,
      progressReports: researchResult.state.progressReports,
      debateResult: researchResult.state.debateResult,
      researchResult: researchResult.state.researchResult,
      factCheckResult: researchResult.state.factCheckResult,
      contradictionResult: researchResult.state.contradictionResult,
      confidenceScore: researchResult.state.confidenceScore,
      executionTime: researchResult.executionTime,
      graphData: researchResult.graphData,
      trustScore: researchResult.state.trustScore,
      sourceReliability: researchResult.state.sourceReliability,
      plagiarismScore: researchResult.state.plagiarismScore,
      contradictionCount: researchResult.state.contradictionCount,
    };

    const normalized = normalizeResearch(rawData);

    let savedId: string | undefined;
    try {
      savedId = await saveResearchResult({
        id: crypto.randomUUID(),
        userId: session.user.id,
        query: body.query,
        depth,
        status: "completed",
        ...normalized,
        plannerOutput: researchResult.state.plannerOutput!,
        executionTime: researchResult.executionTime,
      });
    } catch (dbError) {
      console.error("[API] Failed to save to database:", dbError);
    }

    console.log("[API] Research complete:", {
      reportTitle: normalized.report.title?.slice(0, 50),
      sourcesCount: normalized.sources.length,
      trustScore: normalized.trustScore,
      confidenceScore: normalized.confidenceScore,
    });

    return NextResponse.json({
      success: true,
      id: savedId,
      report: normalized.report,
      dissertation: normalized.dissertation,
      synopsis: normalized.synopsis,
      progressReports: normalized.progressReports,
      debate: normalized.debate,
      confidenceScore: normalized.confidenceScore,
      trustScore: normalized.trustScore,
      plagiarismScore: normalized.plagiarismScore,
      sourceReliability: normalized.sourceReliability,
      contradictionCount: normalized.contradictionCount,
      sources: normalized.sources,
      graphData: normalized.graphData,
      executionTime: normalized.executionTime,
    });
  } catch (error) {
    console.error("[API] Research error:", error);
    return NextResponse.json({
      success: false, report: null, dissertation: null, synopsis: null,
      progressReports: null, debate: null, confidenceScore: 0, sources: [],
      graphData: { nodes: [], edges: [] }, executionTime: 0,
      error: error instanceof Error ? error.message : "Internal server error",
    }, { status: 500 });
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
        body: { query: "string (required)", depth: "basic | medium | deep (optional, default: medium)" },
      },
    },
  });
}
