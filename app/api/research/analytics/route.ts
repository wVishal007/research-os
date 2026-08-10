export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getRecentResearch } from "@/lib/db/mongodb";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    const userId = session?.user?.id;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 },
      );
    }

    const limit = 100;
    const results = await getRecentResearch(userId, limit);

    const totalResearch = results.length;
    const avgConfidence = totalResearch > 0
      ? Math.round(results.reduce((acc, r) => acc + (r.confidenceScore || 0), 0) / totalResearch)
      : 0;
    const totalExecutionTime = results.reduce((acc, r) => acc + (r.executionTime || 0), 0);
    const avgExecutionTime = totalResearch > 0 ? Math.round(totalExecutionTime / totalResearch) : 0;

    const depthCounts = { basic: 0, medium: 0, deep: 0 };
    results.forEach(r => {
      if (r.depth === 'basic') depthCounts.basic++;
      else if (r.depth === 'medium') depthCounts.medium++;
      else if (r.depth === 'deep') depthCounts.deep++;
    });

    const recent7Days = results.filter(r => {
      const created = new Date(r.createdAt);
      const now = new Date();
      const diff = now.getTime() - created.getTime();
      return diff < 7 * 24 * 60 * 60 * 1000;
    }).length;

    const recent30Days = results.filter(r => {
      const created = new Date(r.createdAt);
      const now = new Date();
      const diff = now.getTime() - created.getTime();
      return diff < 30 * 24 * 60 * 60 * 1000;
    }).length;

    const monthlyData: Record<string, number> = {};
    results.forEach(r => {
      const date = new Date(r.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
    });

    const last12Months: { month: string; count: number }[] = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      last12Months.push({
        month: d.toLocaleString('default', { month: 'short' }),
        count: monthlyData[monthKey] || 0,
      });
    }

    const topQueries = results
      .slice(0, 10)
      .map(r => ({
        query: r.query,
        confidenceScore: r.confidenceScore || 0,
        createdAt: r.createdAt,
      }));

    return NextResponse.json({
      success: true,
      stats: {
        totalResearch,
        avgConfidence,
        avgExecutionTime,
        depthCounts,
        recent7Days,
        recent30Days,
        last12Months,
        topQueries,
      },
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch analytics" },
      { status: 500 },
    );
  }
}