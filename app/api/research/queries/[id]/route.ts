import { NextRequest, NextResponse } from "next/server";
import { deleteSavedQuery } from "@/lib/db/mongodb";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const { id } = await params;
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
