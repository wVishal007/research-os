/**
 * Unified Insights Engine
 * Merges CSV parsing, ML analysis, and AI insights
 */
import { analyzeDataset, ColumnInfo, DatasetAnalysis } from "@/lib/ml/analyzer";
import { suggestModels, ModelSuggestion, ProblemAnalysis } from "@/lib/ml/model-suggester";
import { generateMLCode, GeneratedCode } from "@/lib/ml/code-generator";
import { detectPatterns, DataPattern } from "@/lib/insights/patterns";
import { generateAIInsights } from "./ai";
import { AIInsight } from "@/types/insights";
import { generateCharts } from "./charts";
import { ChartConfig } from "@/types/insights";
import { CSVData, ParsedData, InsightsResult, CorrelationResult, DataSummary } from "@/types/insights";

/**
 * Process CSV data through the full insights pipeline
 */
export async function processInsights(
  csvData: CSVData,
  onProgress?: (stage: string, progress: number) => void
): Promise<InsightsResult> {
  // Stage 1: Parse and analyze dataset
  onProgress?.("Analyzing dataset...", 10);
  const analysis = analyzeDataset(csvData.rawText, csvData.fileName);

  const parsedData: ParsedData = {
    analysis,
    targetColumn: detectTargetColumn(analysis),
  };

  onProgress?.("Detecting patterns...", 30);
  const patterns = detectPatterns(csvData, analysis);

  onProgress?.("Generating AI insights...", 50);
  const aiInsights = await generateAIInsights(csvData, analysis, patterns);

  onProgress?.("Creating visualizations...", 70);
  const charts = generateCharts(csvData, analysis);

  onProgress?.("Computing correlations...", 75);
  const correlations = computeCorrelations(csvData, analysis);
  const dataSummary = computeDataSummary(analysis);

  // Stage 2: ML analysis (if numeric columns exist)
  let problemAnalysis: ProblemAnalysis | undefined;
  let generatedCode: GeneratedCode | undefined;

  if (analysis.numericColumns.length > 0) {
    onProgress?.("Detecting problem type...", 80);
    problemAnalysis = await suggestModels({
      targetColumn: parsedData.targetColumn || "",
      columns: analysis.columns.map(c => ({
        name: c.name,
        type: c.type,
        uniqueValues: c.uniqueValues,
        missingCount: c.missingCount,
      })),
      rowCount: csvData.rowCount,
      numericColumns: analysis.numericColumns,
      categoricalColumns: analysis.categoricalColumns,
      missingValuesSummary: {
        totalMissing: analysis.missingValuesSummary.totalMissing,
      },
    });

    if (problemAnalysis) {
      onProgress?.("Generating ML code...", 90);
      generatedCode = await generateMLCode({
        problemType: problemAnalysis.type,
        modelName: problemAnalysis.recommendedModels[0]?.name || "",
        datasetAnalysis: {
          fileName: csvData.fileName,
          targetColumn: parsedData.targetColumn || "",
          features: analysis.features,
          numericColumns: analysis.numericColumns,
          categoricalColumns: analysis.categoricalColumns,
          missingValuesSummary: {
            columnsWithMissing: analysis.missingValuesSummary.columnsWithMissing,
          },
        },
      });
    }
  }

  onProgress?.("Complete!", 100);

  return {
    csvData,
    parsedData,
    patterns,
    aiInsights,
    charts,
    correlations,
    dataSummary,
    problemAnalysis,
    generatedCode,
  };
}

/**
 * Detect the most likely target column
 */
function detectTargetColumn(analysis: DatasetAnalysis): string | null {
  // Look for common target column names
  const targetKeywords = ["target", "label", "y", "output", "result", "class"];
  for (const col of analysis.columns) {
    if (targetKeywords.some(kw => col.name.toLowerCase().includes(kw))) {
      return col.name;
    }
  }

  // Fallback: use the last numeric column with few unique values (likely categorical target)
  const numericCols = analysis.columns.filter(c => c.type === "numeric");
  if (numericCols.length > 0) {
    const categorical = numericCols.find(c =>
      c.uniqueValues > 2 && c.uniqueValues < 20
    );
    if (categorical) return categorical.name;
  }

  return analysis.targetColumn;
}

/**
 * Compute Pearson correlation between two numeric arrays
 */
function pearsonCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 3) return 0;
  const xMean = x.slice(0, n).reduce((a, b) => a + b, 0) / n;
  const yMean = y.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let num = 0, denX = 0, denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - xMean;
    const dy = y[i] - yMean;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  if (denX === 0 || denY === 0) return 0;
  return Math.round((num / Math.sqrt(denX * denY)) * 100) / 100;
}

/**
 * Compute correlations between all numeric column pairs
 */
function computeCorrelations(csvData: CSVData, analysis: DatasetAnalysis): CorrelationResult[] {
  const results: CorrelationResult[] = [];
  const numericCols = analysis.numericColumns;
  if (numericCols.length < 2) return [];

  const numericData: Record<string, number[]> = {};
  numericCols.forEach(col => {
    const idx = csvData.headers.indexOf(col);
    numericData[col] = csvData.rows
      .map(row => parseFloat(row[idx]))
      .filter(v => !isNaN(v));
  });

  for (let i = 0; i < numericCols.length; i++) {
    for (let j = i + 1; j < numericCols.length; j++) {
      const score = pearsonCorrelation(numericData[numericCols[i]], numericData[numericCols[j]]);
      if (!isNaN(score)) {
        results.push({
          columnA: numericCols[i],
          columnB: numericCols[j],
          score,
        });
      }
    }
  }

  return results.sort((a, b) => Math.abs(b.score) - Math.abs(a.score));
}

/**
 * Compute data summary from analysis
 */
function computeDataSummary(analysis: DatasetAnalysis): DataSummary {
  return {
    rowCount: analysis.rowCount,
    columnCount: analysis.columnCount,
    numericCount: analysis.numericColumns.length,
    categoricalCount: analysis.categoricalColumns.length,
    missingValueCount: analysis.missingValuesSummary.totalMissing,
    duplicateCount: 0,
    qualityScore: Math.max(0, 100 - analysis.missingValuesSummary.totalMissing),
  };
}

/**
 * Quick insights summary for dashboard
 */
export function getQuickSummary(result: InsightsResult): {
  rowCount: number;
  columnCount: number;
  hasML: boolean;
  patternCount: number;
  insightCount: number;
  chartCount: number;
} {
  return {
    rowCount: result.csvData.rowCount,
    columnCount: result.csvData.columnCount,
    hasML: !!result.problemAnalysis,
    patternCount: result.patterns.length,
    insightCount: result.aiInsights.length,
    chartCount: result.charts.length,
  };
}
