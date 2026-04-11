import { NextRequest, NextResponse } from "next/server";
import { runResearchFlow, StreamEvent, ProgressCallback } from "@/lib/langgraph/flow";
import { generateSynopsis } from "@/lib/generator/synopsis";
import { generateProgressReports } from "@/lib/generator/progress";
import { saveResearchResult } from "@/lib/db/mongodb";

interface ResearchRequest {
  query: string;
  depth: "basic" | "medium" | "deep";
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const body: ResearchRequest = await request.json();

    if (!body.query || typeof body.query !== "string") {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 },
      );
    }

    const depth = body.depth || "medium";
    if (!["basic", "medium", "deep"].includes(depth)) {
      return NextResponse.json(
        { error: "Invalid depth. Must be basic, medium, or deep" },
        { status: 400 },
      );
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (event: StreamEvent) => {
          const data = `data: ${JSON.stringify(event)}\n\n`;
          controller.enqueue(encoder.encode(data));
        };

        const onProgress: ProgressCallback = (event) => {
          sendEvent(event);
        };

        try {
          sendEvent({ type: "stage", data: { status: "planning", message: "🧠 Planning research strategy..." } });

          const researchResult = await runResearchFlow(body.query, depth, onProgress);

          if (!researchResult.success) {
            sendEvent({ 
              type: "error", 
              data: { message: researchResult.state.error || "Research failed" } 
            });
            controller.close();
            return;
          }

            sendEvent({ 
              type: "stage", 
              data: { status: "generating_extras", message: "📝 Generating dissertation and synopsis..." } 
            });

          const reportContent =
            researchResult.state.reportResult?.markdown ||
            JSON.stringify(researchResult.state.synthesisResult);

          let synopsis = null;
          let progressReports = null;

          try {
            [synopsis, progressReports] = await Promise.all([
              generateSynopsis(reportContent, body.query).catch(e => {
                console.error("Synopsis generation failed:", e);
                return null;
              }),
              generateProgressReports(reportContent, body.query).catch(e => {
                console.error("Progress reports generation failed:", e);
                return null;
              }),
            ]);
          } catch (genError) {
            console.error("Generator error:", genError);
          }

          const sources =
            researchResult.state.researchResult?.findings
              .flatMap((f) => f.sources)
              .filter((s, i, arr) => arr.indexOf(s) === i) || [];

          try {
            await saveResearchResult({
              id: Math.random().toString(36).substring(2, 15),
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

          sendEvent({
            type: "complete",
            data: {
              success: true,
              report: researchResult.state.reportResult
                ? {
                    title: researchResult.state.reportResult.title,
                    executiveSummary: researchResult.state.reportResult.executiveSummary,
                    introduction: researchResult.state.reportResult.introduction,
                    keyFindings: researchResult.state.reportResult.keyFindings,
                    detailedAnalysis: researchResult.state.reportResult.detailedAnalysis,
                    implications: researchResult.state.reportResult.implications,
                    limitations: researchResult.state.reportResult.limitations,
                    conclusion: researchResult.state.reportResult.conclusion,
                    references: researchResult.state.reportResult.references,
                    markdown: researchResult.state.reportResult.markdown,
                  }
                : null,
              dissertation: null,
              synopsis,
              progressReports,
              confidenceScore: researchResult.state.confidenceScore,
              sources,
              graphData: researchResult.graphData,
              executionTime: researchResult.executionTime,
            },
          });

        } catch (error) {
          console.error("Research flow error:", error);
          try {
            sendEvent({ 
              type: "error", 
              data: { message: error instanceof Error ? error.message : "Internal server error" } 
            });
          } catch (sendError) {
            console.error("Failed to send error event:", sendError);
          }
        }

        controller.close();
      },
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Research API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    message: "ResearchOS Streaming API",
    version: "1.0.0",
    endpoints: {
      POST: {
        path: "/api/research/stream",
        description: "Run autonomous research with streaming updates",
        body: {
          query: "string (required) - Research query",
          depth: "basic | medium | deep (optional, default: medium)",
        },
        response: "Server-Sent Events (SSE) stream",
      },
    },
  });
}