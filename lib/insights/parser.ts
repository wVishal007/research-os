/**
 * parser.ts - CSV Parser for Insights Engine
 * Provides CSV parsing and analysis functions
 */

import { analyzeDataset, DatasetAnalysis, ColumnInfo } from "@/lib/ml/analyzer";
import { CSVData, ParsedData } from "@/types/insights";

/**
 * Parse CSV text into structured CSVData
 */
export function parseCSVText(text: string, fileName: string): CSVData {
  const lines = text.split("\n").filter(line => line.trim());
  const headers = parseCSVLine(lines[0] || "");
  const rows = lines.slice(1).map(line => parseCSVLine(line));

  return {
    fileName,
    fileSize: new Blob([text]).size,
    rowCount: rows.length,
    columnCount: headers.length,
    headers,
    rows,
    rawText: text,
  };
}

/**
 * Analyze CSV data and return parsed data with analysis
 */
export function analyzeCSVData(csvData: CSVData, targetColumn?: string): ParsedData {
  const analysis = analyzeDataset(csvData.rawText, csvData.fileName);

  return {
    analysis,
    targetColumn: targetColumn || analysis.targetColumn,
  };
}

/**
 * Parse a single CSV line handling quotes
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());

  return result;
}
