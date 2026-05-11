/**
 * patterns.ts - Pattern Detection for Insights Engine
 * Detects patterns, trends, and anomalies in data
 */

import { CSVData } from "@/types/insights";
import { DatasetAnalysis, ColumnInfo } from "@/lib/ml/analyzer";
import { DataPattern } from "@/types/insights";

// Re-export DataPattern for use in engine.ts
export type { DataPattern };

/**
 * Detect patterns in CSV data based on analysis
 */
export function detectPatterns(
  csvData: CSVData,
  analysis: DatasetAnalysis
): DataPattern[] {
  const patterns: DataPattern[] = [];

  // Detect missing value patterns
  analysis.columns.forEach(col => {
    if (col.missingCount > 0) {
      const percent = col.missingPercent;
      if (percent > 20) {
        patterns.push({
          type: "anomaly",
          column: col.name,
          description: `High missing value rate (${(percent * 100).toFixed(1)}%) in column ${col.name}`,
          confidence: 0.9,
          metadata: {
            missingCount: col.missingCount,
            missingPercent: percent,
          },
        });
      }
    }
  });

  // Detect numeric column distributions
  analysis.numericColumns.forEach(colName => {
    const column = analysis.columns.find(c => c.name === colName);
    if (!column || !column.numericStats) return;

    const stats = column.numericStats;

    // Check for potential outliers (simplified: mean far from median)
    if (Math.abs(stats.mean - stats.median) > stats.std) {
      patterns.push({
        type: "outlier",
        column: colName,
        description: `Potential outliers detected in ${colName}: mean (${stats.mean.toFixed(2)}) deviates significantly from median (${stats.median.toFixed(2)})`,
        confidence: 0.7,
        metadata: {
          mean: stats.mean,
          median: stats.median,
          std: stats.std,
        },
      });
    }

    // Check for low variance (potential constant or near-constant)
    if (stats.std / Math.abs(stats.mean) < 0.1 && stats.mean !== 0) {
      patterns.push({
        type: "trend",
        column: colName,
        description: `Low variance detected in ${colName}: values are relatively constant`,
        confidence: 0.8,
        metadata: {
          std: stats.std,
          mean: stats.mean,
          coefficientOfVariation: stats.std / Math.abs(stats.mean),
        },
      });
    }
  });

  // Detect categorical column patterns
  analysis.categoricalColumns.forEach(colName => {
    const column = analysis.columns.find(c => c.name === colName);
    if (!column || !column.categoricalStats) return;

    const stats = column.categoricalStats;

    // Check for high cardinality (potential ID or text field)
    if (stats.cardinality > csvData.rowCount * 0.8) {
      patterns.push({
        type: "correlation",
        column: colName,
        description: `High cardinality in ${colName}: ${stats.cardinality} unique values may indicate an ID or text field`,
        confidence: 0.75,
        metadata: {
          cardinality: stats.cardinality,
          rowCount: csvData.rowCount,
        },
      });
    }

    // Check for imbalanced categories
    if (stats.topValues.length > 0) {
      const topValue = stats.topValues[0];
      const topPercent = topValue.count / csvData.rowCount;
      if (topPercent > 0.8) {
        patterns.push({
          type: "trend",
          column: colName,
          description: `Imbalanced categories in ${colName}: "${topValue.value}" represents ${(topPercent * 100).toFixed(1)}% of values`,
          confidence: 0.85,
          metadata: {
            topValue: topValue.value,
            topCount: topValue.count,
            percent: topPercent,
          },
        });
      }
    }
  });

  return patterns;
}
