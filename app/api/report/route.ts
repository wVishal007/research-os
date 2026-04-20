import { NextRequest, NextResponse } from "next/server";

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

    const htmlContent = generateReportHTML({
      query,
      report,
      dissertation,
      synopsis,
      confidenceScore,
      sources,
      executionTime,
    });

    return NextResponse.json({
      success: true,
      html: htmlContent,
    });
  } catch (error) {
    console.error("Error generating report HTML:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate report" },
      { status: 500 },
    );
  }
}

interface ReportData {
  query: string;
  report: {
    title: string;
    executiveSummary: string;
    introduction: string;
    keyFindings: string[];
    detailedAnalysis: string;
    implications: string;
    limitations: string;
    conclusion: string;
    references: string[];
    markdown?: string;
  };
  dissertation?: {
    title: string;
    chapters: Array<{ number: number; title: string; content: string }>;
    references: string[];
    totalChapters: number;
    wordCount: number;
  };
  synopsis?: {
    title: string;
    introduction: string;
    objectives: string[];
    methodology: string;
    chapterPlan: Array<{ chapter: number; title: string; description: string }>;
    expectedOutcomes: string[];
    references: string[];
  };
  confidenceScore: number;
  sources: string[];
  executionTime: number;
}

function generateReportHTML(data: ReportData): string {
  const {
    query,
    report,
    dissertation,
    synopsis,
    confidenceScore,
    sources,
    executionTime,
  } = data;
  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(report.title || "Research Report")} - ResearchOS</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.8;
      color: #333;
      background: #fff;
      padding: 40px;
      max-width: 900px;
      margin: 0 auto;
    }
    .header {
      text-align: center;
      padding-bottom: 30px;
      border-bottom: 3px solid #8b5cf6;
      margin-bottom: 40px;
    }
    .header h1 {
      font-size: 32px;
      color: #1a1a2e;
      margin-bottom: 10px;
    }
    .header .meta {
      color: #666;
      font-size: 14px;
    }
    .header .query {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 8px;
      margin-top: 20px;
      font-style: italic;
      color: #555;
    }
    .stats {
      display: flex;
      justify-content: space-around;
      margin: 30px 0;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 10px;
    }
    .stat {
      text-align: center;
    }
    .stat-value {
      font-size: 28px;
      font-weight: bold;
      color: #8b5cf6;
    }
    .stat-label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
    }
    h2 {
      color: #1a1a2e;
      font-size: 24px;
      margin: 40px 0 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid #e5e7eb;
    }
    h3 {
      color: #374151;
      font-size: 18px;
      margin: 25px 0 15px;
    }
    p {
      margin-bottom: 15px;
      text-align: justify;
    }
    ul, ol {
      margin: 15px 0;
      padding-left: 25px;
    }
    li {
      margin-bottom: 8px;
    }
    .findings-list {
      list-style: none;
      padding: 0;
    }
    .findings-list li {
      padding: 12px 15px;
      background: #f9fafb;
      border-left: 4px solid #8b5cf6;
      margin-bottom: 10px;
      border-radius: 0 8px 8px 0;
    }
    .references {
      font-size: 14px;
    }
    .references li {
      margin-bottom: 10px;
      padding: 10px;
      background: #f9fafb;
      border-radius: 5px;
    }
    .dissertation-chapter {
      margin: 30px 0;
      padding: 20px;
      background: #f9fafb;
      border-radius: 10px;
    }
    .dissertation-chapter h3 {
      color: #8b5cf6;
      margin-top: 0;
    }
    .synopsis-box {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      border-radius: 15px;
      margin: 30px 0;
    }
    .synopsis-box h3 {
      color: white;
      border-bottom: 1px solid rgba(255,255,255,0.3);
      padding-bottom: 10px;
    }
    .chapter-plan {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
      margin: 20px 0;
    }
    .chapter-item {
      background: rgba(255,255,255,0.1);
      padding: 15px;
      border-radius: 8px;
    }
    .chapter-item h4 {
      color: #fff;
      margin-bottom: 5px;
    }
    .chapter-item p {
      font-size: 14px;
      color: rgba(255,255,255,0.8);
    }
    .footer {
      margin-top: 50px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
    .btn {
      display: inline-block;
      padding: 12px 24px;
      background: #8b5cf6;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      margin: 5px;
    }
    .btn:hover {
      background: #7c3aed;
    }
    .actions {
      position: fixed;
      top: 20px;
      right: 20px;
    }
    @media print {
      body {
        padding: 20px;
      }
      .actions {
        display: none;
      }
    }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn" onclick="downloadPDF()">Download PDF</button>
    <button class="btn" onclick="window.print()">Print</button>
  </div>

  <div class="header">
    <h1>${escapeHtml(report.title || "Research Report")}</h1>
    <div class="meta">
      <p>Generated on ${date}</p>
      <p>Research Depth: Medium</p>
    </div>
    ${query ? `<div class="query"><strong>Research Query:</strong> ${escapeHtml(query)}</div>` : ""}
  </div>

  <div class="stats">
    <div class="stat">
      <div class="stat-value">${confidenceScore}%</div>
      <div class="stat-label">Confidence Score</div>
    </div>
    <div class="stat">
      <div class="stat-value">${sources.length}</div>
      <div class="stat-label">Sources</div>
    </div>
    <div class="stat">
      <div class="stat-value">${(executionTime / 1000).toFixed(1)}s</div>
      <div class="stat-label">Execution Time</div>
    </div>
  </div>

  ${
    report.executiveSummary
      ? `
  <h2>Executive Summary</h2>
  <p>${escapeHtml(report.executiveSummary)}</p>
  `
      : ""
  }

  ${
    report.introduction
      ? `
  <h2>Introduction</h2>
  <p>${escapeHtml(report.introduction)}</p>
  `
      : ""
  }

  ${
    report.keyFindings && report.keyFindings.length > 0
      ? `
  <h2>Key Findings</h2>
  <ul class="findings-list">
    ${report.keyFindings.map((f) => `<li>${escapeHtml(toString(f))}</li>`).join("")}
  </ul>
  `
      : ""
  }

  ${
    report.detailedAnalysis
      ? `
  <h2>Detailed Analysis</h2>
  <p>${escapeHtml(report.detailedAnalysis)}</p>
  `
      : ""
  }

  ${
    report.implications
      ? `
  <h2>Implications</h2>
  <p>${escapeHtml(report.implications)}</p>
  `
      : ""
  }

  ${
    report.limitations
      ? `
  <h2>Limitations</h2>
  <p>${escapeHtml(report.limitations)}</p>
  `
      : ""
  }

  ${
    report.conclusion
      ? `
  <h2>Conclusion</h2>
  <p>${escapeHtml(report.conclusion)}</p>
  `
      : ""
  }

  ${
    report.references && report.references.length > 0
      ? `
  <h2>References</h2>
  <ol class="references">
    ${report.references.map((r) => `<li>${escapeHtml(toString(r))}</li>`).join("")}
  </ol>
  `
      : ""
  }

  ${
    dissertation && dissertation.chapters && dissertation.chapters.length > 0
      ? `
  <h2>Dissertation</h2>
  <p><strong>${escapeHtml(dissertation.title || "Academic Dissertation")}</strong> - ${dissertation.totalChapters || 6} Chapters | ~${dissertation.wordCount || 0} words</p>
  ${dissertation.chapters
    .map(
      (ch) => `
    <div class="dissertation-chapter">
      <h3>Chapter ${ch.number}: ${escapeHtml(toString(ch.title))}</h3>
      <p>${escapeHtml(toString(ch.content))}</p>
    </div>
  `,
    )
    .join("")}
  `
      : ""
  }

  ${
    synopsis
      ? `
  <h2>Research Synopsis</h2>
  <div class="synopsis-box">
    <h3>${escapeHtml(synopsis.title || "Synopsis")}</h3>
    ${synopsis.introduction ? `<p>${escapeHtml(synopsis.introduction)}</p>` : ""}
    
    ${
      synopsis.objectives && synopsis.objectives.length > 0
        ? `
      <h3>Objectives</h3>
      <ul>${synopsis.objectives.map((o) => `<li>${escapeHtml(toString(o))}</li>`).join("")}</ul>
    `
        : ""
    }
    
    ${
      synopsis.methodology
        ? `
      <h3>Methodology</h3>
      <p>${escapeHtml(synopsis.methodology)}</p>
    `
        : ""
    }
    
    ${
      synopsis.chapterPlan && synopsis.chapterPlan.length > 0
        ? `
      <h3>Chapter Plan</h3>
      <div class="chapter-plan">
        ${synopsis.chapterPlan
          .map(
            (ch) => `
          <div class="chapter-item">
            <h4>Chapter ${ch.chapter}: ${escapeHtml(toString(ch.title))}</h4>
            <p>${escapeHtml(toString(ch.description))}</p>
          </div>
        `,
          )
          .join("")}
      </div>
    `
        : ""
    }
    
    ${
      synopsis.expectedOutcomes && synopsis.expectedOutcomes.length > 0
        ? `
      <h3>Expected Outcomes</h3>
      <ul>${synopsis.expectedOutcomes.map((o) => `<li>${escapeHtml(toString(o))}</li>`).join("")}</ul>
    `
        : ""
    }
  </div>
  `
      : ""
  }

  <div class="footer">
    <p>Generated by ResearchOS - Autonomous AI Research System</p>
    <p>This report is for informational purposes only</p>
  </div>

  <script>
    function downloadPDF() {
      const element = document.body;
      const opt = {
        margin: 10,
        filename: 'research-report.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      html2pdf().set(opt).from(element).save();
    }
  </script>
</body>
</html>`;
}

function escapeHtml(text: unknown): string {
  if (!text) return "";
  if (typeof text !== "string") return String(text);
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function toString(val: unknown): string {
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (Array.isArray(val)) return val.map(toString).join(", ");
  if (val && typeof val === "object") return JSON.stringify(val);
  return "";
}
