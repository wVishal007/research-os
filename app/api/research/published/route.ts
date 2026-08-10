export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCollection } from "@/lib/db/mongodb";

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
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "20") || 20, 1), 100);
    const offset = Math.max(parseInt(searchParams.get("offset") || "0") || 0, 0);

    const collection = await getCollection("research_results");
    const docs = await collection
      .aggregate<Record<string, unknown>>([
        { $match: { published: true } },
        { $lookup: { from: "users", localField: "userId", foreignField: "id", as: "author" } },
        { $sort: { publishedAt: -1 } },
        { $skip: offset },
        { $limit: limit },
      ])
      .toArray();

    const research = docs.map((doc) => {
      const r = doc as any;
      const author = Array.isArray(r.author) ? r.author[0] : undefined;
      return {
        id: r.id || r._id?.toString(),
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
    });

    return NextResponse.json({
      success: true,
      research,
      count: research.length,
    });
  } catch (error) {
    console.error("Error fetching published research:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch published research" },
      { status: 500 }
    );
  }
}
