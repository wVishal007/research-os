import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { analyzeDataset } from "@/lib/ml/analyzer";
import { suggestModels } from "@/lib/ml/model-suggester";
import { generateMLCode } from "@/lib/ml/code-generator";
import { saveMLAnalysis } from "@/lib/db/mongodb";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    const userId = session?.user?.id;

    // Parse form data (for file upload) or JSON
    const contentType = request.headers.get("content-type") || "";
    
    let csvContent: string;
    let fileName: string;
    let targetColumn: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File;
      const target = formData.get("targetColumn") as string | undefined;
      
      if (!file) {
        return NextResponse.json(
          { success: false, error: "No file provided" },
          { status: 400 }
        );
      }

      csvContent = await file.text();
      fileName = file.name || "dataset.csv";
      targetColumn = target || undefined;
    } else {
      const body = await request.json();
      csvContent = body.csvContent;
      fileName = body.fileName || "dataset.csv";
      targetColumn = body.targetColumn;
    }

    if (!csvContent) {
      return NextResponse.json(
        { success: false, error: "No CSV content provided" },
        { status: 400 }
      );
    }

    // Step 1: Analyze the dataset
    const analysis = analyzeDataset(csvContent, fileName, targetColumn);

    // Step 2: Suggest models
    const problemAnalysis = suggestModels({
      targetColumn: analysis.targetColumn!,
      columns: analysis.columns.map(c => ({
        name: c.name,
        type: c.type,
        uniqueValues: c.uniqueValues,
        missingCount: c.missingCount,
      })),
      rowCount: analysis.rowCount,
      numericColumns: analysis.numericColumns,
      categoricalColumns: analysis.categoricalColumns,
      missingValuesSummary: {
        totalMissing: analysis.missingValuesSummary.totalMissing,
      },
    });

    // Step 3: Generate code for top recommended model
    const topModel = problemAnalysis.recommendedModels[0];
    const generatedCode = generateMLCode({
      problemType: problemAnalysis.type,
      modelName: topModel?.name || "Random Forest",
      datasetAnalysis: {
        fileName,
        targetColumn: analysis.targetColumn!,
        features: analysis.features,
        numericColumns: analysis.numericColumns,
        categoricalColumns: analysis.categoricalColumns,
        missingValuesSummary: {
          columnsWithMissing: analysis.missingValuesSummary.columnsWithMissing,
        },
      },
    });

    // Step 4: Save to database
    const analysisId = await saveMLAnalysis({
      userId: userId || "anonymous",
      id: Math.random().toString(36).substring(2, 15),
      fileName,
      analysis,
      problemType: problemAnalysis.type,
      models: problemAnalysis.recommendedModels,
      code: generatedCode.code,
      explanation: generatedCode.explanation,
      requirements: generatedCode.requirements,
    });

    return NextResponse.json({
      success: true,
      id: analysisId,
      analysis,
      problemType: problemAnalysis.type,
      subType: problemAnalysis.subType,
      reasoning: problemAnalysis.reasoning,
      models: problemAnalysis.recommendedModels,
      preprocessingNotes: problemAnalysis.preprocessingNotes,
      evaluationMetrics: problemAnalysis.evaluationMetrics,
      code: generatedCode.code,
      explanation: generatedCode.explanation,
      requirements: generatedCode.requirements,
      fileName: generatedCode.fileName,
    });
  } catch (error) {
    console.error("ML Analysis error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Analysis failed" },
      { status: 500 }
    );
  }
}