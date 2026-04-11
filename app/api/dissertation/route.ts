import { NextRequest, NextResponse } from "next/server";
import { generateDissertation } from "@/lib/generator/dissertation";

interface DissertationRequest {
  reportContent: string;
  query: string;
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const body: DissertationRequest = await request.json();

    if (!body.reportContent || typeof body.reportContent !== "string") {
      return NextResponse.json(
        { error: "Report content is required" },
        { status: 400 },
      );
    }

    if (!body.query || typeof body.query !== "string") {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 },
      );
    }

    const dissertation = await generateDissertation(body.reportContent, body.query);

    return NextResponse.json({
      success: true,
      dissertation,
    });
  } catch (error) {
    console.error("Dissertation generation error:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : "Failed to generate dissertation" 
      },
      { status: 500 },
    );
  }
}