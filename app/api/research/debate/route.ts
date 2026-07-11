import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { runParallelDebate, DebateAnalysisResult } from "@/lib/agents/pro-con-judge";

interface DebateRequest {
  query: string;
  researchContent: string;
  forLabel?: string;
  againstLabel?: string;
  testMode?: boolean;
  stream?: boolean;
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

export async function POST(
  request: NextRequest,
): Promise<NextResponse<{ success: boolean; debate?: DebateAnalysisResult; error?: string }>> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body: DebateRequest = await request.json();

    if (!body.query || typeof body.query !== "string") {
      return NextResponse.json(
        { success: false, error: "Query is required" },
        { status: 400 }
      );
    }

    if (!body.researchContent || typeof body.researchContent !== "string") {
      return NextResponse.json(
        { success: false, error: "Research content is required" },
        { status: 400 }
      );
    }

    if (body.testMode) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return NextResponse.json({
        success: true,
        debate: MOCK_DEBATE_RESULT,
      });
    }

    const debate = await runParallelDebate(
      body.query,
      body.researchContent,
      body.forLabel,
      body.againstLabel,
    );

    return NextResponse.json({
      success: true,
      debate,
    });
  } catch (error) {
    console.error("Debate API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    message: "Debate Analysis API",
    version: "1.0.0",
    endpoints: {
      POST: {
        path: "/api/research/debate",
        description: "Run parallel Pro/Con/Judge debate analysis",
        body: {
          query: "string (required) - Topic to debate",
          researchContent: "string (required) - Research content as context",
          forLabel: "string (optional) - Pro position label, default: Benefits",
          againstLabel: "string (optional) - Con position label, default: Concerns",
          testMode: "boolean (optional) - Use mock results",
        },
      },
    },
  });
}