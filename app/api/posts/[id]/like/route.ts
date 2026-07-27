import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { toggleLike, getCollection, findUserById } from "@/lib/db/mongodb";
import { createNotification } from "@/lib/notifications";

/**
 * POST /api/posts/[id]/like - Toggle like on a post
 */
export async function POST(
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

    const { id } = params;
    const result = await toggleLike(id, session.user.id);

    // Notify post owner on like (not unlike)
    if (result.liked) {
      try {
        const { ObjectId } = await import("mongodb");
        const posts = await getCollection("posts");
        const post = await posts.findOne({ _id: new ObjectId(id) });
        if (post && post.userId !== session.user.id) {
          const actor = await findUserById(session.user.id);
          createNotification({
            userId: post.userId,
            actorId: session.user.id,
            actorName: actor?.name || "Someone",
            actorImage: actor?.image,
            type: "like",
            message: "liked your post",
          });
        }
      } catch {}
    }

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Error toggling like:", error);
    return NextResponse.json(
      { success: false, error: "Failed to toggle like" },
      { status: 500 }
    );
  }
}