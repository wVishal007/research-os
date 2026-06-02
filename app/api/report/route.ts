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

    const pdfContent = generateProfessionalPDFHTML({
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
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      line-height: 1.8;
      color: #e2e8f0;
      background: linear-gradient(135deg, #050510 0%, #0a0a1e 50%, #1a1a2e 100%);
      min-height: 100vh;
      padding-top: 4px;
    }
    #progress-bar {
      position: fixed; top: 0; left: 0; height: 3px;
      background: linear-gradient(90deg, #00f5ff, #22d3ee, #00f5ff);
      background-size: 200% 100%;
      animation: shimmer-bar 2s linear infinite;
      z-index: 9999;
      transition: width 0.1s linear;
      box-shadow: 0 0 8px rgba(0,245,255,0.5);
    }
    @keyframes shimmer-bar {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    .layout {
      display: flex;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      gap: 30px;
    }
    .sidebar {
      width: 180px;
      flex-shrink: 0;
      position: sticky;
      top: 20px;
      align-self: flex-start;
      padding: 24px 0;
    }
    .sidebar h3 {
      color: #00f5ff;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 2px;
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(0,245,255,0.15);
    }
    .sidebar a {
      display: block;
      color: #94a3b8;
      text-decoration: none;
      font-size: 13px;
      padding: 6px 12px;
      margin-bottom: 2px;
      border-left: 2px solid transparent;
      transition: all 0.2s;
      border-radius: 0 4px 4px 0;
    }
    .sidebar a:hover {
      color: #00f5ff;
      border-left-color: #00f5ff;
      background: rgba(0,245,255,0.05);
    }
    .content {
      flex: 1;
      min-width: 0;
      padding: 24px 0;
    }
    .header {
      text-align: center;
      padding-bottom: 30px;
      border-bottom: 1px solid rgba(0,245,255,0.15);
      margin-bottom: 40px;
      position: relative;
    }
    .header::after {
      content: '';
      position: absolute;
      bottom: -1px;
      left: 20%;
      width: 60%;
      height: 1px;
      background: linear-gradient(90deg, transparent, #00f5ff, transparent);
    }
    .header h1 {
      font-size: 32px;
      background: linear-gradient(135deg, #00f5ff, #22d3ee, #0ea5e9);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 10px;
      text-shadow: 0 0 20px rgba(0,245,255,0.3);
    }
    .header .meta { color: #64748b; font-size: 14px; }
    .header .query {
      background: rgba(0,245,255,0.05);
      border: 1px solid rgba(0,245,255,0.12);
      padding: 15px;
      border-radius: 8px;
      margin-top: 20px;
      font-style: italic;
      color: #22d3ee;
    }
    .stats-row {
      display: flex;
      gap: 16px;
      margin: 30px 0;
    }
    .stat-box {
      flex: 1;
      padding: 20px;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(0,245,255,0.08);
      border-radius: 12px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .stat-box::before {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, transparent, #00f5ff, transparent);
      animation: bar-pulse 2s ease-in-out infinite;
    }
    @keyframes bar-pulse {
      0%, 100% { opacity: 0.3; }
      50% { opacity: 1; }
    }
    .stat-box .val {
      font-size: 28px;
      font-weight: bold;
      background: linear-gradient(135deg, #00f5ff, #22d3ee);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .stat-box .lbl {
      font-size: 11px;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-top: 4px;
    }
    h2 {
      font-size: 22px;
      margin: 40px 0 20px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(0,245,255,0.15);
      color: #22d3ee;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    h2::before {
      content: '';
      display: inline-block;
      width: 3px;
      height: 20px;
      background: #00f5ff;
      border-radius: 2px;
      box-shadow: 0 0 8px rgba(0,245,255,0.5);
    }
    h3 {
      color: #22d3ee;
      font-size: 18px;
      margin: 25px 0 15px;
    }
    p {
      margin-bottom: 15px;
      text-align: justify;
      color: #cbd5e1;
    }
    ul, ol { margin: 15px 0; padding-left: 25px; }
    li { margin-bottom: 8px; color: #cbd5e1; }
    .findings-list { list-style: none; padding: 0; }
    .findings-list li {
      padding: 14px 18px;
      background: rgba(0,245,255,0.04);
      border-left: 3px solid #00f5ff;
      margin-bottom: 10px;
      border-radius: 0 8px 8px 0;
      transition: background 0.2s;
    }
    .findings-list li:hover { background: rgba(0,245,255,0.08); }
    .references { font-size: 14px; }
    .references li {
      margin-bottom: 10px;
      padding: 10px;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(0,245,255,0.06);
      border-radius: 6px;
    }
    .dissertation-chapter {
      margin: 30px 0;
      padding: 24px;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(0,245,255,0.1);
      border-radius: 12px;
      transition: border-color 0.2s;
    }
    .dissertation-chapter:hover { border-color: rgba(0,245,255,0.25); }
    .dissertation-chapter h3 { color: #22d3ee; margin-top: 0; }
    .synopsis-box {
      background: linear-gradient(135deg, rgba(0,245,255,0.08) 0%, rgba(34,211,238,0.05) 100%);
      border: 1px solid rgba(0,245,255,0.15);
      color: #e2e8f0;
      padding: 30px;
      border-radius: 16px;
      margin: 30px 0;
    }
    .synopsis-box h3 {
      color: #22d3ee;
      border-bottom: 1px solid rgba(0,245,255,0.15);
      padding-bottom: 10px;
    }
    .chapter-plan {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
      margin: 20px 0;
    }
    .chapter-item {
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(0,245,255,0.08);
      padding: 16px;
      border-radius: 10px;
      transition: all 0.2s;
    }
    .chapter-item:hover {
      border-color: rgba(0,245,255,0.25);
      transform: translateY(-2px);
    }
    .chapter-item h4 { color: #22d3ee; margin-bottom: 5px; }
    .chapter-item p { font-size: 14px; color: #94a3b8; }
    .footer {
      margin-top: 50px;
      padding-top: 20px;
      border-top: 1px solid rgba(0,245,255,0.1);
      text-align: center;
      color: #475569;
      font-size: 12px;
    }
    .btn {
      display: inline-block;
      padding: 10px 20px;
      background: linear-gradient(135deg, #00f5ff, #22d3ee);
      color: #050510;
      font-weight: 600;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      transition: box-shadow 0.2s, transform 0.2s;
    }
    .btn:hover {
      box-shadow: 0 0 20px rgba(0,245,255,0.4);
      transform: translateY(-1px);
    }
    .btn-outline {
      background: transparent;
      border: 1px solid rgba(0,245,255,0.3);
      color: #00f5ff;
    }
    .btn-outline:hover {
      background: rgba(0,245,255,0.1);
      box-shadow: 0 0 12px rgba(0,245,255,0.2);
    }
    .actions {
      position: sticky;
      bottom: 20px;
      display: flex;
      justify-content: center;
      gap: 10px;
      padding: 12px;
      margin-top: 40px;
      background: rgba(5,5,16,0.8);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(0,245,255,0.12);
      border-radius: 12px;
    }
    .section-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: rgba(0,245,255,0.1);
      color: #00f5ff;
      font-size: 11px;
      font-weight: bold;
      margin-right: 8px;
      flex-shrink: 0;
    }
    @media (max-width: 800px) {
      .layout { flex-direction: column; padding: 0 12px; gap: 0; }
      .sidebar { display: none; }
      .stats-row { flex-direction: row; gap: 6px; }
      .stat-box { padding: 10px 6px; }
      .stat-box .val { font-size: 16px; }
      .stat-box .lbl { font-size: 8px; letter-spacing: 0.5px; }
      body { padding-top: 3px; }
      .header h1 { font-size: 20px; }
      .header { padding-bottom: 20px; margin-bottom: 20px; }
      .header .query { padding: 10px; font-size: 13px; }
      .content { padding: 12px 0; }
      h2 { font-size: 18px; margin: 24px 0 14px; }
      p { font-size: 14px; }
      .actions { flex-wrap: wrap; gap: 6px; }
      .actions .btn { font-size: 12px; padding: 8px 14px; }
      .findings-list li { padding: 10px 12px; font-size: 13px; }
      .synopsis-box { padding: 16px; }
      .dissertation-chapter { padding: 14px; }
      .chapter-plan { grid-template-columns: 1fr; }
    }
    @media print {
      body { padding: 20px; color: #333; background: #fff; }
      #progress-bar { display: none; }
      .sidebar { display: none; }
      .layout { max-width: 100%; padding: 0; }
      .header h1 { -webkit-text-fill-color: #1a1a2e; text-shadow: none; }
      .stat-box .val { -webkit-text-fill-color: #0891b2; }
      h2 { color: #1a1a2e; border-color: #e2e8f0; }
      h2::before { background: #0891b2; }
      h3 { color: #374151; }
      p, li { color: #444; }
      .actions { display: none; }
      .synopsis-box { background: #f8fafc; border-color: #e2e8f0; color: #333; }
      .synopsis-box h3 { color: #333; border-color: #e2e8f0; }
    }
  </style>
</head>
<body>
  <div id="progress-bar"></div>

  <div class="layout">
    <div class="sidebar">
      <h3>Contents</h3>
      <a href="#summary">Executive Summary</a>
      <a href="#introduction">Introduction</a>
      <a href="#findings">Key Findings</a>
      <a href="#analysis">Detailed Analysis</a>
      <a href="#implications">Implications</a>
      <a href="#limitations">Limitations</a>
      <a href="#conclusion">Conclusion</a>
      <a href="#references">References</a>
    </div>
    <div class="content">

  <div class="header">
    <h1>${escapeHtml(report.title || "Research Report")}</h1>
    <div class="meta">
      <p>Generated on ${date}</p>
      <p>Research Depth: Medium</p>
    </div>
    ${query ? `<div class="query"><strong>Research Query:</strong> ${escapeHtml(query)}</div>` : ""}
  </div>

  <div class="stats-row">
    <div class="stat-box">
      <div class="val">${confidenceScore}%</div>
      <div class="lbl">Confidence</div>
    </div>
    <div class="stat-box">
      <div class="val">${sources.length}</div>
      <div class="lbl">Sources</div>
    </div>
    <div class="stat-box">
      <div class="val">${(executionTime / 1000).toFixed(1)}s</div>
      <div class="lbl">Exec Time</div>
    </div>
  </div>

  ${
    report.executiveSummary
      ? `
  <h2 id="summary"><span class="section-badge">1</span> Executive Summary</h2>
  <p>${escapeHtml(report.executiveSummary)}</p>
  `
      : ""
  }

  ${
    report.introduction
      ? `
  <h2 id="introduction"><span class="section-badge">2</span> Introduction</h2>
  <p>${escapeHtml(report.introduction)}</p>
  `
      : ""
  }

  ${
    report.keyFindings && report.keyFindings.length > 0
      ? `
  <h2 id="findings"><span class="section-badge">3</span> Key Findings</h2>
  <ul class="findings-list">
    ${report.keyFindings.map((f) => `<li>${escapeHtml(toString(f))}</li>`).join("")}
  </ul>
  `
      : ""
  }

  ${
    report.detailedAnalysis
      ? `
  <h2 id="analysis"><span class="section-badge">4</span> Detailed Analysis</h2>
  <p>${escapeHtml(report.detailedAnalysis)}</p>
  `
      : ""
  }

  ${
    report.implications
      ? `
  <h2 id="implications"><span class="section-badge">5</span> Implications</h2>
  <p>${escapeHtml(report.implications)}</p>
  `
      : ""
  }

  ${
    report.limitations
      ? `
  <h2 id="limitations"><span class="section-badge">6</span> Limitations</h2>
  <p>${escapeHtml(report.limitations)}</p>
  `
      : ""
  }

  ${
    report.conclusion
      ? `
  <h2 id="conclusion"><span class="section-badge">7</span> Conclusion</h2>
  <p>${escapeHtml(report.conclusion)}</p>
  `
      : ""
  }

  ${
    report.references && report.references.length > 0
      ? `
  <h2 id="references"><span class="section-badge">8</span> References</h2>
  <ol class="references">
    ${report.references.map((r) => `<li>${escapeHtml(toString(r))}</li>`).join("")}
  </ol>
  `
      : ""
  }

  ${
    dissertation && dissertation.chapters && dissertation.chapters.length > 0
      ? `
  <h2 id="dissertation"><span class="section-badge">—</span> Dissertation</h2>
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
    <p>Generated by ResearchOS — Autonomous AI Research System</p>
    <p>This report is for informational purposes only</p>
  </div>

  <div class="actions">
    <button class="btn" onclick="downloadPDF()">Download PDF</button>
    <button class="btn btn-outline" onclick="window.print()">Print</button>
  </div>

    </div>
  </div>

  <script>
    var pdfHtml = ${JSON.stringify(generateProfessionalPDFHTML(data))};

    window.addEventListener('scroll', function() {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      document.getElementById('progress-bar').style.width = scrolled + '%';
    });

    function downloadPDF() {
      var win = window.open('', '_blank');
      win.document.write(pdfHtml);
      win.document.close();
    }
  </script>
</body>
</html>`;
}

function generateProfessionalPDFHTML(data: ReportData): string {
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
  <title>${escapeHtml(report.title || "Research Report")}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: Georgia, 'Times New Roman', Times, serif;
      font-size: 12pt;
      line-height: 1.7;
      color: #1e293b;
      background: #fff;
      padding: 0.8in 1in;
      max-width: 800px;
      margin: 0 auto;
    }
    .header {
      text-align: center;
      padding-bottom: 24pt;
      border-bottom: 2px solid #1e293b;
      margin-bottom: 28pt;
    }
    .header h1 {
      font-size: 24pt;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 6pt;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }
    .header .meta {
      font-size: 10pt;
      color: #64748b;
    }
    .header .query {
      margin-top: 14pt;
      padding: 10pt 14pt;
      background: #f8fafc;
      border-left: 3px solid #334155;
      font-style: italic;
      color: #475569;
      text-align: left;
    }
    .stats-row {
      display: flex;
      gap: 12pt;
      margin: 24pt 0;
    }
    .stat-box {
      flex: 1;
      padding: 14pt;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 4pt;
      text-align: center;
    }
    .stat-box .val {
      font-size: 20pt;
      font-weight: 700;
      color: #0f172a;
      font-family: 'Segoe UI', system-ui, sans-serif;
    }
    .stat-box .lbl {
      font-size: 8pt;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.5pt;
      margin-top: 2pt;
    }
    h2 {
      font-size: 16pt;
      font-weight: 700;
      color: #0f172a;
      margin: 28pt 0 14pt;
      padding-bottom: 6pt;
      border-bottom: 1px solid #e2e8f0;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }
    h3 {
      font-size: 13pt;
      font-weight: 600;
      color: #334155;
      margin: 18pt 0 10pt;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }
    p {
      margin-bottom: 10pt;
      text-align: justify;
    }
    ul, ol { margin: 10pt 0; padding-left: 24pt; }
    li { margin-bottom: 6pt; }
    .findings-list { list-style: none; padding: 0; }
    .findings-list li {
      padding: 10pt 14pt;
      background: #f8fafc;
      border-left: 3px solid #334155;
      margin-bottom: 8pt;
      border-radius: 0 4pt 4pt 0;
    }
    .references { font-size: 10pt; }
    .references li {
      margin-bottom: 6pt;
      padding: 6pt 10pt;
      background: #f8fafc;
      border-radius: 3pt;
    }
    .dissertation-chapter {
      margin: 20pt 0;
      padding: 16pt 20pt;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6pt;
    }
    .dissertation-chapter h3 { margin-top: 0; }
    .synopsis-box {
      border: 1px solid #e2e8f0;
      padding: 20pt;
      border-radius: 6pt;
      margin: 20pt 0;
      background: #fafafa;
    }
    .synopsis-box h3 {
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 6pt;
    }
    .chapter-plan {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180pt, 1fr));
      gap: 10pt;
      margin: 14pt 0;
    }
    .chapter-item {
      background: #fff;
      border: 1px solid #e2e8f0;
      padding: 12pt;
      border-radius: 4pt;
    }
    .chapter-item h4 { margin-bottom: 4pt; font-size: 11pt; }
    .chapter-item p { font-size: 10pt; color: #475569; }
    .footer {
      margin-top: 36pt;
      padding-top: 14pt;
      border-top: 1px solid #e2e8f0;
      text-align: center;
      color: #94a3b8;
      font-size: 9pt;
    }
    @media print {
      body { padding: 0; }
    }
  </style>
</head>
<body onload="window.print()">
  <div class="header">
    <h1>${escapeHtml(report.title || "Research Report")}</h1>
    <div class="meta">
      <p>Generated on ${date} | ResearchOS</p>
    </div>
    ${query ? `<div class="query"><strong>Research Query:</strong> ${escapeHtml(query)}</div>` : ""}
  </div>

  <div class="stats-row">
    <div class="stat-box">
      <div class="val">${confidenceScore}%</div>
      <div class="lbl">Confidence Score</div>
    </div>
    <div class="stat-box">
      <div class="val">${sources.length}</div>
      <div class="lbl">Sources</div>
    </div>
    <div class="stat-box">
      <div class="val">${(executionTime / 1000).toFixed(1)}s</div>
      <div class="lbl">Execution Time</div>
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
  <p><strong>${escapeHtml(dissertation.title || "Academic Dissertation")}</strong> &mdash; ${dissertation.totalChapters || 6} Chapters | ~${dissertation.wordCount || 0} words</p>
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
    <p>Generated by ResearchOS — Autonomous AI Research System</p>
  </div>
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
