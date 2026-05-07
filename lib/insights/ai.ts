/**
 * ai.ts - AI Insights Generator for Insights Engine
 * Generates AI-powered insights from CSV data
 */

import { CSVData } from "@/types/insights";
import { DatasetAnalysis, ColumnInfo } from "@/lib/ml/analyzer";
import { DataPattern } from "@/types/insights";
import { AIInsight } from "@/types/insights";

/**
 * Generate AI insights from CSV data and analysis
 */
export async function generateAIInsights(
  csvData: CSVData,
  analysis: DatasetAnalysis,
  patterns: DataPattern[]
): Promise<AIInsight[]> {
  const insights: AIInsight[] = [];

  // Generate summary insight
  insights.push({
    id: `insight-${Date.now()}-summary`,
    type: "summary",
    title: "Dataset Overview",
    description: `Dataset contains ${csvData.rowCount} rows and ${csvData.columnCount} columns. ${analysis.numericColumns.length} numeric and ${analysis.categoricalColumns.length} categorical columns identified.`,
    confidence: 0.95,
    relatedColumns: analysis.columns.map(c => c.name),
  });

  // Generate pattern-based insights
  patterns.forEach((pattern, idx) => {
    insights.push({
      id: `insight-${Date.now()}-pattern-${idx}`,
      type: pattern.type as InsightType,
      title: `Pattern detected in ${pattern.column}`,
      description: pattern.description,
      confidence: pattern.confidence,
      relatedColumns: [pattern.column],
    });
  });

  // Generate missing values insight
  if (analysis.missingValuesSummary.totalMissing > 0) {
    insights.push({
      id: `insight-${Date.now()}-missing`,
      type: "anomaly",
      title: "Missing Values Detected",
      description: `Found ${analysis.missingValuesSummary.totalMissing} missing values across ${analysis.missingValuesSummary.columnsWithMissing} columns. Worst column: ${analysis.missingValuesSummary.worstColumn}.`,
      confidence: 1.0,
      relatedColumns: analysis.columns
        .filter(c => c.missingCount > 0)
        .map(c => c.name),
    });
  }

  return insights;
}

/**
 * Generate a text summary of the data
 */
export function generateDataSummary(
  csvData: CSVData,
  analysis: DatasetAnalysis
): string {
  const parts = [
    `Dataset: ${csvData.fileName}`,
    `Rows: ${csvData.rowCount}`,
    `Columns: ${csvData.columnCount}`,
    `Numeric columns: ${analysis.numericColumns.join(", ") || "none"}`,
    `Categorical columns: ${analysis.categoricalColumns.join(", ") || "none"}`,
  ];

  if (analysis.missingValuesSummary.totalMissing > 0) {
    parts.push(`Missing values: ${analysis.missingValuesSummary.totalMissing}`);
  }

  return parts.join("\n");
}

type InsightType = "pattern" | "trend" | "anomaly" | "summary" | "recommendation";
