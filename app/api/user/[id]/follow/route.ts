import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { followUser, unfollowUser, isFollowing, findUserById } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

/**
 * POST /api/user/[id]/follow - Follow a user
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
    if (session.user.id === targetUserId) {
      return NextResponse.json(
        { success: false, error: "Cannot follow yourself" },
        { status: 400 }
      );
    }

    const success = await followUser(session.user.id, targetUserId);

    if (!success) {
      return NextResponse.json(
        { success: false, error: "Failed to follow user" },
        { status: 500 }
      );
    }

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
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    if (!session?.user?.id) {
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

    const success = await unfollowUser(session.user.id, targetUserId);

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
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const targetUserId = params.id;
    const following = await isFollowing(session.user.id, targetUserId);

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
