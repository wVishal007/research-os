import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCollection, findUserByEmail } from "@/lib/db/mongodb";

/**
 * PUT /api/user/profile - Update user profile (name, bio, image)
 */
export async function PUT(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string; email?: string } } | null;
    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const dbUser = await findUserByEmail(session.user.email);
    if (!dbUser) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { name, bio, image } = body;

    // Validate inputs
    if (name !== undefined && (typeof name !== "string" || name.trim().length < 2)) {
      return NextResponse.json(
        { success: false, error: "Name must be at least 2 characters" },
        { status: 400 }
      );
    }

    if (bio !== undefined && typeof bio !== "string") {
      return NextResponse.json(
        { success: false, error: "Bio must be a string" },
        { status: 400 }
      );
    }

    if (bio !== undefined && bio.length > 500) {
      return NextResponse.json(
        { success: false, error: "Bio must be less than 500 characters" },
        { status: 400 }
      );
    }

    // Build update object with only provided fields
    const updateData: any = { updatedAt: new Date() };
    if (name !== undefined) updateData.name = name.trim();
    if (bio !== undefined) updateData.bio = bio.trim();
    if (image !== undefined) updateData.image = image;

    const usersCollection = await getCollection("users");
    const result = await usersCollection.updateOne(
      { id: dbUser.id },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const updatedUser = await usersCollection.findOne(
      { id: dbUser.id }
    );

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser?.id || updatedUser?._id?.toString(),
        name: updatedUser?.name,
        email: updatedUser?.email,
        image: updatedUser?.image,
        bio: updatedUser?.bio,
      },
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update profile" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/user/profile - Get current user's profile
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string; email?: string } } | null;
    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const dbUser = await findUserByEmail(session.user.email);
    if (!dbUser) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        image: dbUser.image,
        bio: dbUser.bio,
        followers: dbUser.followers || [],
        following: dbUser.following || [],
        createdAt: dbUser.createdAt,
      },
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}
