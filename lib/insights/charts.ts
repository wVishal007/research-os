/**
 * charts.ts - Chart Configuration for Insights Engine
 * Generates chart configurations based on data analysis
 */

import { CSVData, CorrelationResult } from "@/types/insights";
import { DatasetAnalysis, ColumnInfo } from "@/lib/ml/analyzer";
import { ChartConfig, ChartType } from "@/types/insights";

/**
 * Generate chart configurations based on CSV data and analysis
 */
export function generateCharts(
  csvData: CSVData,
  analysis: DatasetAnalysis
): ChartConfig[] {
  const charts: ChartConfig[] = [];

  // Histogram for each numeric column
  analysis.numericColumns.slice(0, 3).forEach((colName, idx) => {
    const column = analysis.columns.find(c => c.name === colName);
    if (!column) return;

    const values = csvData.rows
      .map(row => parseFloat(row[csvData.headers.indexOf(colName)]))
      .filter(v => !isNaN(v));

    charts.push({
      id: `chart-${Date.now()}-hist-${idx}`,
      type: "histogram",
      title: `Distribution of ${colName}`,
      description: `Histogram showing the distribution of values in ${colName}`,
      data: createHistogram(values, 10),
      config: {
        xAxisKey: "range",
        yAxisKey: "count",
        fill: "#8884d8",
      },
    });
  });

  // Bar chart for categorical columns
  analysis.categoricalColumns.slice(0, 3).forEach((colName, idx) => {
    const column = analysis.columns.find(c => c.name === colName);
    if (!column || !column.categoricalStats) return;

    charts.push({
      id: `chart-${Date.now()}-bar-${idx}`,
      type: "bar",
      title: `Top values in ${colName}`,
      description: `Bar chart showing the most frequent values in ${colName}`,
      data: column.categoricalStats.topValues.map(v => ({
        name: v.value,
        value: v.count,
      })),
      config: {
        xAxisKey: "name",
        yAxisKey: "value",
        fill: "#82ca9d",
      },
    });
  });

  // Scatter plot for first two numeric columns
  if (analysis.numericColumns.length >= 2) {
    const col1 = analysis.numericColumns[0];
    const col2 = analysis.numericColumns[1];
    const idx1 = csvData.headers.indexOf(col1);
    const idx2 = csvData.headers.indexOf(col2);

    charts.push({
      id: `chart-${Date.now()}-scatter-0`,
      type: "scatter",
      title: `${col1} vs ${col2}`,
      description: `Scatter plot showing relationship between ${col1} and ${col2}`,
      data: csvData.rows.map(row => ({
        x: parseFloat(row[idx1]),
        y: parseFloat(row[idx2]),
      })).filter(d => !isNaN(d.x) && !isNaN(d.y)),
      config: {
        xAxisKey: "x",
        yAxisKey: "y",
      },
    });
  }

  return charts;
}

/**
 * Generate a scatter-plot-based correlation matrix chart config
 */
export function generateCorrelationHeatmap(
  correlations: CorrelationResult[],
  numericColumns: string[]
): ChartConfig | null {
  if (correlations.length === 0 || numericColumns.length < 2) return null;

  const colIndices: Record<string, number> = {};
  numericColumns.forEach((col, i) => { colIndices[col] = i; });

  const data = correlations.map(c => ({
    x: colIndices[c.columnA] ?? 0,
    y: colIndices[c.columnB] ?? 0,
    colA: c.columnA,
    colB: c.columnB,
    score: c.score,
    absScore: Math.abs(c.score),
  }));

  return {
    id: `chart-${Date.now()}-corr-heatmap`,
    type: "scatter",
    title: "Correlation Matrix",
    description: "Scatter-based correlation heatmap of numeric columns",
    data,
    config: {
      xAxisKey: "x",
      yAxisKey: "y",
      zAxisKey: "absScore",
      numericColumns,
      isHeatmap: true,
    },
  };
}

/**
 * Create histogram data from numeric values
 */
function createHistogram(values: number[], binCount: number): Array<{ range: string; count: number }> {
  if (values.length === 0) return [];

  const min = Math.min(...values);
  const max = Math.max(...values);
  const binWidth = (max - min) / binCount;

  const bins = Array.from({ length: binCount }, (_, i) => ({
    min: min + i * binWidth,
    max: min + (i + 1) * binWidth,
    count: 0,
  }));

  values.forEach(v => {
    const binIndex = Math.min(Math.floor((v - min) / binWidth), binCount - 1);
    bins[binIndex].count++;
  });

  return bins.map(b => ({
    range: `${b.min.toFixed(1)}-${b.max.toFixed(1)}`,
    count: b.count,
  }));
}

/**
 * Get recharts-compatible props for a chart configuration
 */
export function getRechartsProps(chart: ChartConfig): Record<string, any> {
  return {
    data: chart.data,
    ...chart.config,
  };
}
