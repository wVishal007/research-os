/**
 * Composes a clean, structured Markdown document from report fields.
 * Pure helper shared by the report agent and the report export route so both
 * produce readable Markdown with proper headings, lists, and line breaks.
 */

export function composeMarkdownReport(data: {
  title: string;
  executiveSummary: string;
  introduction: string;
  keyFindings: string[];
  detailedAnalysis: string;
  implications: string;
  limitations: string;
  conclusion: string;
  references: string[];
}): string {
  const lines: string[] = [];

  if (data.title) {
    lines.push(`# ${data.title}`, "");
  }

  if (data.executiveSummary) {
    lines.push("## Executive Summary", "", data.executiveSummary, "");
  }

  if (data.introduction) {
    lines.push("## Introduction", "", data.introduction, "");
  }

  if (data.keyFindings.length > 0) {
    lines.push("## Key Findings", "");
    data.keyFindings.forEach((finding, index) => {
      lines.push(`${index + 1}. ${finding}`);
    });
    lines.push("");
  }

  if (data.detailedAnalysis) {
    lines.push("## Detailed Analysis", "", data.detailedAnalysis, "");
  }

  if (data.implications) {
    lines.push("## Implications", "", data.implications, "");
  }

  if (data.limitations) {
    lines.push("## Limitations", "", data.limitations, "");
  }

  if (data.conclusion) {
    lines.push("## Conclusion", "", data.conclusion, "");
  }

  if (data.references.length > 0) {
    lines.push("## References", "");
    data.references.forEach((reference, index) => {
      lines.push(`${index + 1}. ${reference}`);
    });
    lines.push("");
  }

  return lines.join("\n").trim();
}
