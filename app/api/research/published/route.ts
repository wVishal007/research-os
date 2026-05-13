import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPublishedResearch, getCollection } from "@/lib/db/mongodb";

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

    const usersCollection = await getCollection("users");

    const researchWithAuthor = await Promise.all(
      research.map(async (r: any) => {
        const author = r.userId
          ? await usersCollection.findOne(
              { id: r.userId },
              { projection: { name: 1, image: 1, email: 1, id: 1 } }
            )
          : null;

        return {
          id: r.id || r._id.toString(),
          query: r.query,
          title: r.report?.title || r.synthesisResult?.title || r.query,
          summary: r.report?.executiveSummary || r.synthesisResult?.executiveSummary || "",
          confidenceScore: r.confidenceScore || 0,
          authorId: r.userId,
          author: author
            ? {
                id: author.id,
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
