export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db/mongodb";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = parseInt(searchParams.get("skip") || "0");

    const db = await connectToDatabase();

    const analyses = await db
      .collection("insights_analyses")
      .find({ userId: session.user.id }, { projection: { charts: 0, aiInsights: 0, patterns: 0 } })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await db
      .collection("insights_analyses")
      .countDocuments({ userId: session.user.id });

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
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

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
      .deleteOne({ id, userId: session.user.id });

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
