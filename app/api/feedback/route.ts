import { NextRequest, NextResponse } from "next/server";
import { recordFeedback, getImprovements, getPromptsAdjustment } from "@/lib/feedback-memory";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { query, topic, scores, success, failures, correctionsMade } = body;
    
    if (!query || !scores) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }
    
    recordFeedback(
      query,
      topic || query.slice(0, 100),
      scores,
      success ?? true,
      failures || [],
      correctionsMade || 0
    );
    
    return NextResponse.json({
      success: true,
      message: "Feedback recorded successfully"
    });
  } catch (error) {
    console.error("Feedback API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to record feedback" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const improvements = getImprovements();
    const adjustments = getPromptsAdjustment();
    
    return NextResponse.json({
      success: true,
      data: {
        improvements,
        adjustments,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error("Feedback retrieval error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get improvements" },
      { status: 500 }
    );
  }
}