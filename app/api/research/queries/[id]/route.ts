import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { deleteSavedQuery, getSavedQuery } from "@/lib/db/mongodb";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = params;
    const query = await getSavedQuery(id);

    if (!query) {
      return NextResponse.json(
        { success: false, error: "Query not found" },
        { status: 404 },
      );
    }

    if (query.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 },
      );
    }

    const success = await deleteSavedQuery(id);

    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json(
        { success: false, error: "Query not found" },
        { status: 404 },
      );
    }
  } catch (error) {
    console.error("Error deleting query:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete query" },
      { status: 500 },
    );
  }
}
