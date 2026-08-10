export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserDocuments } from "@/lib/db/mongodb";

export async function GET(_request: NextRequest): Promise<NextResponse> {
  try {
    const session = (await getServerSession(authOptions)) as {
      user?: { id?: string };
    } | null;
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const documents = await getUserDocuments(session.user.id);

    return NextResponse.json({
      success: true,
      documents: documents.map((d) => ({
        id: d.id,
        name: d.name,
        size: d.size,
        pageCount: d.pageCount,
        status: d.status,
        createdAt: d.createdAt,
      })),
    });
  } catch (error) {
    console.error("Error fetching documents:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch documents" },
      { status: 500 }
    );
  }
}
