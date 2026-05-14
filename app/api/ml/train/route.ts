import { NextRequest, NextResponse } from "next/server";
import { trainModel, TrainRequest } from "@/lib/ml/trainer";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const targetColumn = formData.get("targetColumn") as string;
    const modelName = formData.get("modelName") as string;
    const problemType = formData.get("problemType") as "classification" | "regression" || "classification";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "CSV file is required" },
        { status: 400 }
      );
    }
    if (!targetColumn) {
      return NextResponse.json(
        { success: false, error: "Target column is required" },
        { status: 400 }
      );
    }
    if (!modelName) {
      return NextResponse.json(
        { success: false, error: "Model name is required" },
        { status: 400 }
      );
    }

    const text = await file.text();
    const lines = text.split("\n").filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      return NextResponse.json(
        { success: false, error: "CSV file must have a header row and at least one data row" },
        { status: 400 }
      );
    }

    const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
    const rows = lines.slice(1).map((line) => {
      const vals: string[] = [];
      let current = "";
      let inQuotes = false;
      for (const ch of line) {
        if (ch === '"') { inQuotes = !inQuotes; continue; }
        if (ch === "," && !inQuotes) { vals.push(current.trim()); current = ""; continue; }
        current += ch;
      }
      vals.push(current.trim());
      return vals.map((v) => {
        const num = Number(v);
        return isNaN(num) || v === "" ? v : num;
      });
    });

    const trainRequest: TrainRequest = {
      headers,
      rows,
      targetColumn,
      modelName,
      problemType,
    };

    const metrics = trainModel(trainRequest);

    return NextResponse.json({ success: true, metrics });
  } catch (error: any) {
    console.error("Error training model:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Training failed" },
      { status: 500 }
    );
  }
}
