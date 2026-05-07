import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getFollowers, findUserById } from "@/lib/db/mongodb";

/**
 * GET /api/user/[id]/followers - Get list of user's followers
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

    // Validate user exists
    const targetUser = await findUserById(targetUserId);
    if (!targetUser) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    const followers = await getFollowers(targetUserId, limit, offset);

    return NextResponse.json({
      success: true,
      followers,
      count: targetUser.followers?.length || 0,
    });
  } catch (error) {
    console.error("Error fetching followers:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch followers" },
      { status: 500 }
    );
  }
}
