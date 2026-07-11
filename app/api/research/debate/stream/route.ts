import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { runParallelDebate, DebateAnalysisResult } from "@/lib/agents/pro-con-judge";

interface DebateRequest {
  query: string;
  researchContent: string;
  forLabel?: string;
  againstLabel?: string;
  testMode?: boolean;
}

const MOCK_DEBATE_RESULT: DebateAnalysisResult = {
  forPosition: {
    arguments: [
      {
        claim: "AI improves diagnostic accuracy in healthcare",
        evidence: "Studies show AI systems achieve 95% accuracy in detecting diseases vs 87% for human doctors",
        sources: ["Nature Medicine", "The Lancet"],
      },
      {
        claim: "AI reduces healthcare costs",
        evidence: "Automated analysis reduces diagnostic time by 40% and costs by 30%",
        sources: ["Health Affairs", "JAMA Internal Medicine"],
      },
      {
        claim: "AI enables early detection",
        evidence: "AI can identify disease markers years before symptoms appear",
        sources: ["Nature Biomedical Engineering"],
      },
    ],
    evidence: "Multiple peer-reviewed studies demonstrate significant improvements",
    strongestPoint: "Early detection capability saves lives",
  },
  againstPosition: {
    arguments: [
      {
        claim: "AI lacks contextual understanding",
        evidence: "AI cannot understand patient history and nuances like human doctors",
        sources: ["BMJ", "Annals of Internal Medicine"],
      },
      {
        claim: "Privacy concerns with health data",
        evidence: "AI systems require sensitive patient data, raising HIPAA concerns",
        sources: ["Journal of Medical Ethics"],
      },
      {
        claim: "Liability unclear when AI makes mistakes",
        evidence: "No clear legal framework for AI diagnostic errors",
        sources: ["Health Law Review"],
      },
    ],
    evidence: "Significant ethical and legal concerns remain unresolved",
    strongestPoint: "Liability framework is unclear",
  },
  balancedConclusion:
    "The evidence presents a balanced view on AI in healthcare. The technology offers significant benefits in accuracy and efficiency, but important concerns around context, privacy, and liability need addressing. A hybrid approach combining AI capabilities with human oversight appears most promising.",
  judgeAnalysis: {
    winner: "pro",
    score: { pro: 72, con: 58 },
    reasoning:
      "While both sides present valid points, the PRO arguments are supported by more peer-reviewed evidence. The CON concerns are valid but represent challenges to overcome rather than fundamental flaws.",
    keyInsights: [
      "Early detection is the strongest Pro argument",
      "Liability reform needed before widespread adoption",
      "Hybrid AI-human models show most promise",
      "Privacy frameworks are evolving rapidly",
    ],
    confidence: 65,
  },
};

function createEventMessage(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new Response(
        createEventMessage("error", { message: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "text/event-stream" } }
      );
    }

    const body: DebateRequest = await request.json();

    if (!body.query || !body.researchContent) {
      return new Response(
        createEventMessage("error", { message: "Query and research content required" }),
        { status: 400, headers: { "Content-Type": "text/event-stream" } }
      );
    }

    const encoder = new TextEncoder();
    let isSent = false;

    const send = async (event: string, data: unknown) => {
      const message = createEventMessage(event, data);
      const bytes = encoder.encode(message);
      return bytes;
    };

    if (body.testMode) {
      const stream = new ReadableStream({
        async pull(controller) {
          if (!isSent) {
            controller.enqueue(await send("stage", { status: "debate_start", message: "Starting debate analysis..." }));
            await new Promise((r) => setTimeout(r, 400));
            controller.enqueue(await send("stage", { status: "pro_analyzing", message: "Pro agent analyzing..." }));
            await new Promise((r) => setTimeout(r, 800));
            controller.enqueue(await send("pro_progress", { arguments: MOCK_DEBATE_RESULT.forPosition.arguments.slice(0, 1) }));
            controller.enqueue(await send("stage", { status: "con_analyzing", message: "Con agent analyzing..." }));
            await new Promise((r) => setTimeout(r, 800));
            controller.enqueue(await send("con_progress", { arguments: MOCK_DEBATE_RESULT.againstPosition.arguments.slice(0, 1) }));
            controller.enqueue(await send("stage", { status: "judge_evaluating", message: "Judge evaluating..." }));
            await new Promise((r) => setTimeout(r, 600));
            controller.enqueue(await send("complete", { debate: MOCK_DEBATE_RESULT }));
            isSent = true;
          }
          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    try {
      const debateResult = await runParallelDebate(
        body.query,
        body.researchContent.slice(0, 3000),
        body.forLabel,
        body.againstLabel
      );

      return new Response(
        createEventMessage("complete", { debate: debateResult }),
        {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        }
      );
    } catch (error) {
      return new Response(
        createEventMessage("error", { message: error instanceof Error ? error.message : "Analysis failed" }),
        { status: 500, headers: { "Content-Type": "text/event-stream" } }
      );
    }
  } catch (error) {
    return new Response(
      createEventMessage("error", { message: error instanceof Error ? error.message : "Internal error" }),
      { status: 500, headers: { "Content-Type": "text/event-stream" } }
    );
  }
}
