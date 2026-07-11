import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateDissertation } from "@/lib/generator/dissertation";

interface DissertationRequest {
  synthesisData: string;
  query: string;
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: DissertationRequest = await request.json();

    if (!body.synthesisData || typeof body.synthesisData !== "string") {
      return NextResponse.json(
        { error: "Synthesis data is required" },
        { status: 400 },
      );
    }

    if (!body.query || typeof body.query !== "string") {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 },
      );
    }

    const dissertation = await generateDissertation(body.synthesisData, body.query);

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