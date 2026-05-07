export const dynamic = "force-dynamic";

/**
 * GET /api/user/search?username=xxx
 * Search user by username/email and return profile + research history
 */
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (!username || username.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: "Username must be at least 2 characters" },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();

    // Search user by name or email (case-insensitive)
    const user = await db.collection("users").findOne({
      $or: [
        { name: { $regex: username, $options: "i" } },
        { email: { $regex: username, $options: "i" } },
      ],
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // Get research history
    const researchHistory = await db
      .collection("research_results")
      .find({ userId: user._id.toString() })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    // Get insights history
    const insightsHistory = await db
      .collection("insights_analyses")
      .find({ userId: user._id.toString() })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    return NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image || null,
        createdAt: user.createdAt,
      },
      researchHistory: researchHistory.map((r: any) => ({
        id: r.id || r._id.toString(),
        query: r.query || r.researchResult?.query || "Untitled",
        trustScore: r.trustScore || 0,
        createdAt: r.createdAt,
      })),
      insightsHistory: insightsHistory.map((i: any) => ({
        id: i.id,
        fileName: i.fileName,
        rowCount: i.rowCount,
        createdAt: i.createdAt,
      })),
    });
  } catch (error) {
    console.error("User search error:", error);
    return NextResponse.json(
      { success: false, error: "Search failed" },
      { status: 500 }
    );
  }
}
