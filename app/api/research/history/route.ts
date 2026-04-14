import { NextRequest, NextResponse } from "next/server";
import { getRecentResearch, getResearchResult } from "@/lib/db/mongodb";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id) {
      const result = await getResearchResult(id);
      if (!result) {
        return NextResponse.json(
          { success: false, error: "Research result not found" },
          { status: 404 },
        );
      }
      return NextResponse.json({ success: true, research: result });
    }

    const limit = parseInt(searchParams.get("limit") || "10");
    const results = await getRecentResearch(limit);
    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error("Error fetching research history:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch research history" },
      { status: 500 },
    );
  }
}