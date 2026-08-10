import { NextRequest, NextResponse } from "next/server";
import { findUserById } from "@/lib/db/mongodb";
import { connectToDatabase } from "@/lib/db/mongodb";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const user = await findUserById(params.id);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const db = await connectToDatabase();

    const researchHistory = await db
      .collection("research_results")
      .find({ userId: params.id })
      .sort({ createdAt: -1, _id: -1 })
      .limit(10)
      .toArray();

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        bio: user.bio,
        followers: user.followers || [],
        following: user.following || [],
        createdAt: user.createdAt,
      },
      researchHistory: researchHistory.map((r: any) => ({
        id: r.id || r._id.toString(),
        query: r.query || r.researchResult?.query || "Untitled",
        trustScore: r.trustScore || 0,
        createdAt: r.createdAt,
      })),
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}
