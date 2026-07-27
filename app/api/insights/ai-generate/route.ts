export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { summary } = body;

    if (!summary) {
      return NextResponse.json(
        { success: false, error: "No summary provided" },
        { status: 400 }
      );
    }

    // Generate rule-based insights (LLM service unavailable in current build)
    const insights = generateFallbackInsights(summary);

    return NextResponse.json({
      success: true,
      insights,
    });
  } catch (error) {
    console.error("AI generate error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Generation failed",
      },
      { status: 500 }
    );
  }
}

/**
 * Fallback rule-based insights when LLM is unavailable
 */
function generateFallbackInsights(summary: any): Array<{ title: string; description: string; type: string }> {
  const insights: Array<{ title: string; description: string; type: string }> = [];

  insights.push({
    title: "Dataset Size",
    description: `This dataset contains ${summary.rowCount?.toLocaleString()} rows and ${summary.columnCount} columns. It's ${summary.rowCount > 10000 ? "a large" : summary.rowCount > 1000 ? "a medium-sized" : "a small"} dataset suitable for ${summary.rowCount > 1000 ? "comprehensive" : "exploratory"} analysis.`,
    type: "summary",
  });

  if (summary.columns) {
    const numericCols = summary.columns.filter((c: any) => c.type === "numeric");
    const catCols = summary.columns.filter((c: any) => c.type === "categorical");

    if (numericCols.length > 0) {
      insights.push({
        title: "Numeric Columns",
        description: `Found ${numericCols.length} numeric column(s): ${numericCols.map((c: any) => c.name).join(", ")}. Consider analyzing distributions and correlations.`,
        type: "pattern",
      });
    }

    if (catCols.length > 0) {
      insights.push({
        title: "Categorical Columns",
        description: `Found ${catCols.length} categorical column(s): ${catCols.map((c: any) => c.name).join(", ")}. Bar charts and frequency analysis recommended.`,
        type: "pattern",
      });
    }

    const missingCols = summary.columns.filter((c: any) => (c.missingPercent || 0) > 0);
    if (missingCols.length > 0) {
      insights.push({
        title: "Missing Data",
        description: `${missingCols.length} column(s) have missing values: ${missingCols.map((c: any) => `${c.name} (${c.missingPercent}%)`).join(", ")}. Consider imputation strategies.`,
        type: "recommendation",
      });
    }
  }

  return insights;
}
