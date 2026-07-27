import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { markAsRead } from "@/lib/notifications";

export async function PATCH(
  _request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = (await getServerSession(authOptions)) as { user?: { id?: string } } | null;
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    const success = await markAsRead(params.id, session.user.id);
    return NextResponse.json({ success });
  } catch (error) {
    console.error("Error marking notification:", error);
    return NextResponse.json({ success: false, error: "Failed to mark notification" }, { status: 500 });
  }
}
