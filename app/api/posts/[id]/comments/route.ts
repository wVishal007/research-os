import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { addComment, getComments, deleteComment, getCollection, findUserById } from "@/lib/db/mongodb";
import { createNotification } from "@/lib/notifications";

/**
 * GET /api/posts/[id]/comments - Get comments for a post
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { id } = params;
    const comments = await getComments(id);

    return NextResponse.json({ success: true, comments });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/posts/[id]/comments - Add a comment to a post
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

    const { id: postId } = params;
    const body = await request.json();
    const { content } = body;

    if (!content || !content.trim()) {
      return NextResponse.json(
        { success: false, error: "Comment content is required" },
        { status: 400 }
      );
    }

    const commentId = await addComment({
      id: crypto.randomUUID(),
      postId,
      userId: session.user.id,
      content: content.trim(),
    });

    // Notify post owner on comment
    try {
      const { ObjectId } = await import("mongodb");
      const posts = await getCollection("posts");
      const post = await posts.findOne({ _id: new ObjectId(postId) });
      if (post && post.userId !== session.user.id) {
        const actor = await findUserById(session.user.id);
        createNotification({
          userId: post.userId,
          actorId: session.user.id,
          actorName: actor?.name || "Someone",
          actorImage: actor?.image,
          type: "comment",
          message: `commented on your post: "${content.trim().slice(0, 50)}${content.trim().length > 50 ? "..." : ""}"`,
        });
      }
    } catch {}

    return NextResponse.json({
      success: true,
      commentId,
      message: "Comment added",
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    return NextResponse.json(
      { success: false, error: "Failed to add comment" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/posts/[id]/comments - Delete a comment
 */
export async function DELETE(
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

    const { searchParams } = new URL(request.url);
    const commentId = searchParams.get("commentId");

    if (!commentId) {
      return NextResponse.json(
        { success: false, error: "Comment ID required" },
        { status: 400 }
      );
    }

    const deleted = await deleteComment(commentId, session.user.id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Comment not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete comment" },
      { status: 500 }
    );
  }
}