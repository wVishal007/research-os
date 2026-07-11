import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { analyzeData } from "@/lib/data-insight-engine";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    if (!file.name.endsWith('.csv')) {
      return NextResponse.json(
        { error: 'Only CSV files are supported' },
        { status: 400 }
      );
    }

    const csvContent = await file.text();
    
    if (csvContent.length > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 10MB' },
        { status: 400 }
      );
    }

    const result = await analyzeData(csvContent);
    return NextResponse.json(result);

  } catch (error) {
    console.error('Data Insight API Error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to analyze data',
        summary: { rows: 0, columns: 0 },
        columns: [],
        dataQuality: { missingValues: false, duplicates: 0, issues: [] },
        visualizations: [],
        outliers: [],
        correlations: [],
        insights: []
      },
      { status: 500 }
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    message: 'Data Insight Engine API',
    version: '1.0.0',
    endpoints: {
      POST: {
        path: '/api/data-insight',
        description: 'Upload CSV to generate insights',
        body: {
          file: 'CSV file (multipart/form-data)'
        }
      }
    }
  });
}
