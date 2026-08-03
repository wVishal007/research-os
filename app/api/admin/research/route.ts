import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";
import { getAllResearch } from "@/lib/admin/queries";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const depth = searchParams.get("depth") || undefined;
    const data = await getAllResearch({
      search: searchParams.get("search") || undefined,
      depth: depth && ["basic", "medium", "deep"].includes(depth) ? depth : undefined,
      page: parseInt(searchParams.get("page") || "1", 10) || 1,
      pageSize: parseInt(searchParams.get("pageSize") || "20", 10) || 20,
    });
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("[Admin] Error fetching research:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch research" },
      { status: 500 },
    );
  }
}
