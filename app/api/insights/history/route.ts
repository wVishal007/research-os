export const dynamic = "force-dynamic";

/**
 * GET /api/insights/history
 * Get insights analysis history
 */
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = parseInt(searchParams.get("skip") || "0");

    const db = await connectToDatabase();

    const analyses = await db
      .collection("insights_analyses")
      .find({}, { projection: { charts: 0, aiInsights: 0, patterns: 0 } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await db.collection("insights_analyses").countDocuments();

    return NextResponse.json({
      success: true,
      analyses: analyses.map((a: any) => ({
        _id: a._id.toString(),
        id: a.id,
        fileName: a.fileName,
        rowCount: a.rowCount,
        columnCount: a.columnCount,
        problemType: a.analysis?.targetColumn ? "classification" : "regression",
        createdAt: a.createdAt,
      })),
      total,
      hasMore: skip + limit < total,
    });
  } catch (error) {
    console.error("Insights history error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load history" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/insights/history?id=xxx
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "No ID provided" },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();

    const result = await db
      .collection("insights_analyses")
      .deleteOne({ id });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Analysis not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Insights delete error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete" },
      { status: 500 }
    );
  }
}
