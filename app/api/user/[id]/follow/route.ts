import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { followUser, unfollowUser, isFollowing, findUserById, findUserByEmail } from "@/lib/db/mongodb";
import { createNotification } from "@/lib/notifications";

async function resolveUserId(session: { user?: { email?: string } } | null): Promise<string | null> {
  if (!session?.user?.email) return null;
  const dbUser = await findUserByEmail(session.user.email);
  return dbUser?.id || null;
}

/**
 * POST /api/user/[id]/follow - Follow a user
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { email?: string } } | null;
    const userId = await resolveUserId(session);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const targetUserId = params.id;

    // Validate target user exists
    const targetUser = await findUserById(targetUserId);
    if (!targetUser) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // Can't follow yourself
    if (userId === targetUserId) {
      return NextResponse.json(
        { success: false, error: "Cannot follow yourself" },
        { status: 400 }
      );
    }

    const success = await followUser(userId, targetUserId);

    if (!success) {
      return NextResponse.json(
        { success: false, error: "Failed to follow user" },
        { status: 500 }
      );
    }

    // Notify the target user
    const actorUser = await findUserById(userId);
    createNotification({
      userId: targetUserId,
      actorId: userId,
      actorName: actorUser?.name || "Someone",
      actorImage: actorUser?.image,
      type: "follow",
      message: "started following you",
      link: `/user/${userId}`,
    });

    return NextResponse.json({
      success: true,
      following: true,
      message: `Now following ${targetUser.name}`,
    });
  } catch (error) {
    console.error("Error following user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to follow user" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/user/[id]/follow - Unfollow a user
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { email?: string } } | null;
    const userId = await resolveUserId(session);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const targetUserId = params.id;

    // Validate target user exists
    const targetUser = await findUserById(targetUserId);
    if (!targetUser) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const success = await unfollowUser(userId, targetUserId);

    return NextResponse.json({
      success: true,
      following: false,
      message: `Unfollowed ${targetUser.name}`,
    });
  } catch (error) {
    console.error("Error unfollowing user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to unfollow user" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/user/[id]/follow - Check if current user is following target user
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { email?: string } } | null;
    const userId = await resolveUserId(session);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const targetUserId = params.id;
    const following = await isFollowing(userId, targetUserId);

    return NextResponse.json({
      success: true,
      following,
    });
  } catch (error) {
    console.error("Error checking follow status:", error);
    return NextResponse.json(
      { success: false, error: "Failed to check follow status" },
      { status: 500 }
    );
  }
}
