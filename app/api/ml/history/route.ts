import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserMLAnalyses, getMLAnalysis, deleteMLAnalysis } from "@/lib/db/mongodb";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    const userId = session?.user?.id;
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    // Get single analysis by ID
    if (id) {
      const analysis = await getMLAnalysis(id);
      if (!analysis) {
        return NextResponse.json(
          { success: false, error: "Analysis not found" },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, analysis });
    }

    // Get all analyses for user
    const limit = parseInt(searchParams.get("limit") || "20");
    const analyses = await getUserMLAnalyses(userId, limit);
    
    return NextResponse.json({ success: true, analyses });
  } catch (error) {
    console.error("Error fetching ML analyses:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch analyses" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Analysis ID required" },
        { status: 400 }
      );
    }

    const deleted = await deleteMLAnalysis(id);
    
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Analysis not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting ML analysis:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete analysis" },
      { status: 500 }
    );
  }
}