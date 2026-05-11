import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPublishedResearch } from "@/lib/db/mongodb";

/**
 * GET /api/research/published - Get public feed of published research
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    const research = await getPublishedResearch(limit, offset);

    // Get author info for each research
    const { getCollection } = await import("@/lib/db/mongodb");
    const usersCollection = await getCollection("users");

    const researchWithAuthor = await Promise.all(
      research.map(async (r: any) => {
        const author = r.userId
          ? await usersCollection.findOne(
              { _id: (await import("mongodb")).ObjectId.createFromHexString(r.userId) },
              { projection: { name: 1, image: 1, email: 1 } }
            )
          : null;

        return {
          id: r._id.toString(),
          query: r.query,
          title: r.synthesisResult?.title || r.query,
          summary: r.synthesisResult?.executiveSummary || "",
          confidenceScore: r.confidenceScore || 0,
          author: author
            ? {
                id: author._id.toString(),
                name: author.name,
                image: author.image,
              }
            : null,
          publishedAt: r.publishedAt,
          createdAt: r.createdAt,
        };
      })
    );

    return NextResponse.json({
      success: true,
      research: researchWithAuthor,
      count: researchWithAuthor.length,
    });
  } catch (error) {
    console.error("Error fetching published research:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch published research" },
      { status: 500 }
    );
  }
}
