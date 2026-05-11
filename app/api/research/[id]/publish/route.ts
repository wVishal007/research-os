import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { togglePublishResearch, getResearchResult } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

/**
 * PATCH /api/research/[id]/publish - Toggle publish status of research
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const researchId = params.id;

    // Validate research exists and user owns it
    const existingResearch = await getResearchResult(researchId);
    if (!existingResearch) {
      return NextResponse.json(
        { success: false, error: "Research not found" },
        { status: 404 }
      );
    }

    if (existingResearch.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Not authorized to publish this research" },
        { status: 403 }
      );
    }

    const result = await togglePublishResearch(researchId, session.user.id);

    if (!result) {
      return NextResponse.json(
        { success: false, error: "Failed to toggle publish status" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      published: result.published,
      message: result.published
        ? "Research published successfully"
        : "Research unpublished",
    });
  } catch (error) {
    console.error("Error toggling publish status:", error);
    return NextResponse.json(
      { success: false, error: "Failed to toggle publish status" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/research/[id]/publish - Check publish status of research
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const researchId = params.id;
    const research = await getResearchResult(researchId);

    if (!research) {
      return NextResponse.json(
        { success: false, error: "Research not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      published: research.published || false,
      publishedAt: research.publishedAt || null,
    });
  } catch (error) {
    console.error("Error checking publish status:", error);
    return NextResponse.json(
      { success: false, error: "Failed to check publish status" },
      { status: 500 }
    );
  }
}
