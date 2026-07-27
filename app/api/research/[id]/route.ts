import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCollection } from "@/lib/db/mongodb";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { id } = params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Research ID is required" },
        { status: 400 }
      );
    }

    const collection = await getCollection("research_results");
    const { ObjectId } = await import("mongodb");

    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    let research = null;

    if (isValidObjectId) {
      research = await collection.findOne({ _id: new ObjectId(id) });
    }
    if (!research) {
      research = await collection.findOne({ id });
    }
    if (!research) {
      return NextResponse.json(
        { success: false, error: "Research not found" },
        { status: 404 }
      );
    }

    if (!research.published) {
      const session = await getServerSession(authOptions);
      if (!session?.user?.id || session.user.id !== research.userId) {
        return NextResponse.json(
          { success: false, error: "Research not found" },
          { status: 404 }
        );
      }
    }

    const usersCollection = await getCollection("users");
    const author = research.userId
      ? await usersCollection.findOne(
          { id: research.userId },
          { projection: { name: 1, image: 1, email: 1, id: 1 } }
        )
      : null;

    return NextResponse.json({
      success: true,
      research: {
        id: research.id || research._id.toString(),
        query: research.query,
        depth: research.depth,
        status: research.status,
        report: research.report || null,
        debate: research.debate || null,
        sources: research.sources || [],
        trustScore: research.trustScore ?? 0,
        confidenceScore: research.confidenceScore ?? 0,
        plagiarismScore: research.plagiarismScore ?? 0,
        sourceReliability: research.sourceReliability ?? 0,
        contradictionCount: research.contradictionCount ?? 0,
        executionTime: research.executionTime ?? 0,
        graphData: research.graphData || null,
        author: author
          ? {
              id: author.id,
              name: author.name,
              image: author.image,
            }
          : null,
        publishedAt: research.publishedAt || null,
        createdAt: research.createdAt,
      },
    });
  } catch (error) {
    console.error("Error fetching research:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch research" },
      { status: 500 }
    );
  }
}
