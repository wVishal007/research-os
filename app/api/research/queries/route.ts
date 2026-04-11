import { NextRequest, NextResponse } from "next/server";
import { getSavedQueries, saveQuery } from "@/lib/db/mongodb";

export async function GET(): Promise<NextResponse> {
  try {
    const queries = await getSavedQueries();
    return NextResponse.json({ success: true, queries });
  } catch (error) {
    console.error("Error fetching saved queries:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch saved queries" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { query, title, preview, confidenceScore } = body;

    if (!query || !title) {
      return NextResponse.json(
        { success: false, error: "Query and title are required" },
        { status: 400 },
      );
    }

    const id = await saveQuery(
      query,
      title,
      preview || query.slice(0, 100),
      confidenceScore || 0,
    );

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("Error saving query:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save query" },
      { status: 500 },
    );
  }
}
