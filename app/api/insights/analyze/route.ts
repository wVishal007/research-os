export const dynamic = "force-dynamic";

/**
 * POST /api/insights/analyze
 * Unified insights analysis endpoint
 */
import { NextRequest, NextResponse } from "next/server";
import { parseCSVText, analyzeCSVData } from "@/lib/insights/parser";
import { suggestModels, generateMLCode } from "@/lib/ml";
import { generateAIInsights, generateDataSummary } from "@/lib/insights/ai";
import { generateCharts } from "@/lib/insights/charts";
import { detectPatterns } from "@/lib/insights/patterns";
import { connectToDatabase } from "@/lib/db/mongodb";
import { v4 as uuidv4 } from "uuid";
import { CorrelationResult, DataSummary } from "@/types/insights";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const targetColumn = formData.get("targetColumn") as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    // Parse and analyze
    const text = await file.text();
    const csvData = parseCSVText(text, file.name);
    const parsedData = analyzeCSVData(csvData, targetColumn || undefined);

    if (!parsedData.analysis) {
      return NextResponse.json(
        { success: false, error: "Failed to analyze CSV" },
        { status: 400 }
      );
    }

    const analysis = parsedData.analysis;
    const finalTarget = targetColumn || parsedData.targetColumn;

    // Generate patterns
    const patterns = detectPatterns(csvData, analysis);

    // Generate AI insights
    const aiInsights = await generateAIInsights(csvData, analysis, patterns);

    // Generate chart configs
    const charts = generateCharts(csvData, analysis);

    // Compute correlations between numeric columns
    const correlations = computeCorrelations(csvData, analysis);

    // ML model suggestions
    const problemAnalysis = suggestModels({
      targetColumn: analysis.targetColumn || "",
      columns: analysis.columns.map((c: any) => ({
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

    // Generate Python code for first recommended model
    let generatedCode = null;
    if (problemAnalysis.recommendedModels?.length > 0) {
      const firstModel = problemAnalysis.recommendedModels[0];
      generatedCode = generateMLCode({
        problemType: problemAnalysis.type,
        modelName: firstModel.name,
        datasetAnalysis: {
          fileName: file.name,
          targetColumn: analysis.targetColumn || "",
          features: analysis.features,
          numericColumns: analysis.numericColumns,
          categoricalColumns: analysis.categoricalColumns,
          missingValuesSummary: {
            columnsWithMissing: analysis.missingValuesSummary.columnsWithMissing,
          },
        },
      });
    }

    // Data quality assessment (inline)
    const totalMissing = analysis.missingValuesSummary.totalMissing;
    const quality = {
      score: Math.max(0, 100 - totalMissing),
      issues: totalMissing > 0 ? [`${totalMissing} missing values detected`] : [],
      hasMissing: totalMissing > 0,
      duplicateCount: 0,
    };

    // Save to MongoDB
    const db = await connectToDatabase();

    const insightDoc = {
      id: uuidv4(),
      fileName: file.name,
      fileSize: file.size,
      rowCount: csvData.rowCount,
      columnCount: csvData.columnCount,
      analysis,
      patterns,
      aiInsights,
      charts: charts.map((c: any) => ({ id: c.id, type: c.type, title: c.title })),
      problemAnalysis: problemAnalysis || null,
      generatedCode: generatedCode || null,
      quality,
      targetColumn: finalTarget,
      createdAt: new Date().toISOString(),
    };

    await db.collection("insights_analyses").insertOne(insightDoc);

    const dataSummary: DataSummary = {
      rowCount: csvData.rowCount,
      columnCount: csvData.columnCount,
      numericCount: analysis.numericColumns.length,
      categoricalCount: analysis.categoricalColumns.length,
      missingValueCount: analysis.missingValuesSummary.totalMissing,
      duplicateCount: 0,
      qualityScore: Math.max(0, 100 - analysis.missingValuesSummary.totalMissing),
    };

    return NextResponse.json({
      success: true,
      data: {
        id: insightDoc.id,
        fileName: file.name,
        rowCount: csvData.rowCount,
        columnCount: csvData.columnCount,
        analysis,
        patterns,
        aiInsights,
        charts,
        correlations,
        dataSummary,
        problemAnalysis: problemAnalysis || undefined,
        generatedCode: generatedCode || undefined,
        quality,
      },
    });
  } catch (error) {
    console.error("Insights analyze error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Analysis failed",
      },
      { status: 500 }
    );
  }
}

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

function computeCorrelations(csvData: { headers: string[]; rows: string[][] }, analysis: { numericColumns: string[] }): CorrelationResult[] {
  const results: CorrelationResult[] = [];
  const numericCols = analysis.numericColumns;
  if (numericCols.length < 2) return [];

  const numericData: Record<string, number[]> = {};
  numericCols.forEach(col => {
    const idx = csvData.headers.indexOf(col);
    numericData[col] = csvData.rows.map(row => parseFloat(row[idx])).filter(v => !isNaN(v));
  });

  for (let i = 0; i < numericCols.length; i++) {
    for (let j = i + 1; j < numericCols.length; j++) {
      const score = pearsonCorrelation(numericData[numericCols[i]], numericData[numericCols[j]]);
      if (!isNaN(score)) {
        results.push({ columnA: numericCols[i], columnB: numericCols[j], score });
      }
    }
  }

  return results.sort((a, b) => Math.abs(b.score) - Math.abs(a.score));
}
