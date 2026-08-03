import { NextRequest, NextResponse } from "next/server";
import type { ReportData } from "@/lib/report/html";
import { generateAgentHTML, generateProfessionalPDFHTML } from "@/lib/report/html";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const {
      report,
      dissertation,
      synopsis,
      query,
      confidenceScore,
      sources,
      executionTime,
    } = body;

    if (!report) {
      return NextResponse.json(
        { success: false, error: "Report data is required" },
        { status: 400 },
      );
    }

    const data: ReportData = {
      query,
      report,
      dissertation,
      synopsis,
      confidenceScore,
      sources,
      executionTime,
    };

    const htmlContent = generateAgentHTML(data);
    const pdfContent = generateProfessionalPDFHTML(data);

    return NextResponse.json({
      success: true,
      html: htmlContent,
      pdfHtml: pdfContent,
    });
  } catch (error) {
    console.error("Error generating report HTML:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate report" },
      { status: 500 },
    );
  }
}
