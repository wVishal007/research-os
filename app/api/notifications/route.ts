import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getNotifications, getUnreadCount, markAllAsRead } from "@/lib/notifications";

export async function GET(): Promise<NextResponse> {
  try {
    const session = (await getServerSession(authOptions)) as { user?: { id?: string } } | null;
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    const [notifications, unreadCount] = await Promise.all([
      getNotifications(session.user.id),
      getUnreadCount(session.user.id),
    ]);

    return NextResponse.json({ success: true, notifications, unreadCount });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch notifications" }, { status: 500 });
  }
}

export async function PATCH(): Promise<NextResponse> {
  try {
    const session = (await getServerSession(authOptions)) as { user?: { id?: string } } | null;
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    await markAllAsRead(session.user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error marking notifications:", error);
    return NextResponse.json({ success: false, error: "Failed to mark notifications" }, { status: 500 });
  }
}
