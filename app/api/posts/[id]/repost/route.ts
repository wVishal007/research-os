import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { toggleRepost } from "@/lib/db/mongodb";

/**
 * POST /api/posts/[id]/repost - Toggle repost on a post
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const result = await toggleRepost(id, session.user.id);

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Error toggling repost:", error);
    return NextResponse.json(
      { success: false, error: "Failed to toggle repost" },
      { status: 500 }
    );
  }
}