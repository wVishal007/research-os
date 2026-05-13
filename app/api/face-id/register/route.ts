import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCollection, findUserByEmail } from "@/lib/db/mongodb";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = (await getServerSession(authOptions)) as {
      user?: { id?: string; email?: string };
    } | null;

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 },
      );
    }

    const dbUser = await findUserByEmail(session.user.email);
    if (!dbUser) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 },
      );
    }

    const body = await request.json();
    const { descriptor } = body as { descriptor?: number[] };

    if (!descriptor || !Array.isArray(descriptor)) {
      return NextResponse.json(
        { success: false, error: "Face descriptor is required" },
        { status: 400 },
      );
    }

    if (descriptor.length !== 128) {
      return NextResponse.json(
        { success: false, error: `Invalid descriptor length: ${descriptor.length} (expected 128)` },
        { status: 400 },
      );
    }

    const collection = await getCollection("users");

    const result = await collection.updateOne(
      { id: dbUser.id },
      {
        $set: {
          faceDescriptor: descriptor,
          faceIdEnabled: true,
          faceRegisteredAt: new Date(),
          updatedAt: new Date(),
        },
      },
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      descriptorLength: descriptor.length,
    });
  } catch (error) {
    console.error("Face registration error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to register face" },
      { status: 500 },
    );
  }
}
