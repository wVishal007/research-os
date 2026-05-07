/**
 * Dataset Analyzer - ML Module
 * 
 * Analyzes CSV data to detect:
 * - Column types (numeric, categorical, text)
 * - Missing values
 * - Target column characteristics
 * - Basic statistics
 */

export interface ColumnInfo {
  name: string;
  type: "numeric" | "categorical" | "boolean" | "date" | "text" | "unknown";
  uniqueValues: number;
  missingCount: number;
  missingPercent: number;
  sampleValues: string[];
  numericStats?: {
    min: number;
    max: number;
    mean: number;
    median: number;
    std: number;
  };
  categoricalStats?: {
    topValues: { value: string; count: number }[];
    cardinality: number;
  };
}

export interface DatasetAnalysis {
  fileName: string;
  rowCount: number;
  columnCount: number;
  columns: ColumnInfo[];
  targetColumn: string | null;
  missingValuesSummary: {
    totalMissing: number;
    columnsWithMissing: number;
    worstColumn: string;
    missingPercent: number;
  };
  numericColumns: string[];
  categoricalColumns: string[];
  idColumns: string[];
  features: string[];
}

interface ParsedCSV {
  headers: string[];
  rows: string[][];
}

/**
 * Parse CSV string into structured data
 */
function parseCSV(csvContent: string): ParsedCSV {
  const lines = csvContent.split("\n").filter(line => line.trim());
  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = parseCSVLine(lines[0]);
  const rows = lines.slice(1).map(line => parseCSVLine(line));

  return { headers, rows };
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

/**
 * Detect the type of a column based on its values
 */
export function detectColumnType(values: string[]): ColumnInfo["type"] {
  const nonEmpty = values.filter(v => v.trim() !== "");
  if (nonEmpty.length === 0) return "unknown";

  // Check for boolean
  const boolPatterns = ["true", "false", "yes", "no", "1", "0"];
  if (nonEmpty.every(v => boolPatterns.includes(v.toLowerCase()))) {
    return "boolean";
  }

  // Check for numeric
  const numericCount = nonEmpty.filter(v => !isNaN(parseFloat(v))).length;
  if (numericCount / nonEmpty.length > 0.8) {
    return "numeric";
  }

  // Check for date (simple pattern matching)
  const datePattern = /^\d{4}-\d{2}-\d{2}|^\d{2}\/\d{2}\/\d{4}/;
  if (nonEmpty.every(v => datePattern.test(v) || v.trim() === "")) {
    return "date";
  }

  // Check cardinality for categorical vs text
  const uniqueCount = new Set(nonEmpty).size;
  if (uniqueCount < nonEmpty.length * 0.5 && uniqueCount < 50) {
    return "categorical";
  }

  return "text";
}

/**
 * Calculate numeric statistics
 */
function calcNumericStats(values: number[]): ColumnInfo["numericStats"] {
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  const median = sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)];
  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  const std = Math.sqrt(variance);

  return {
    min: sorted[0],
    max: sorted[sorted.length - 1],
    mean: Math.round(mean * 100) / 100,
    median: Math.round(median * 100) / 100,
    std: Math.round(std * 100) / 100,
  };
}

/**
 * Get top values for categorical columns
 */
function calcCategoricalStats(values: string[]): ColumnInfo["categoricalStats"] {
  const counts: Record<string, number> = {};
  values.forEach(v => {
    const trimmed = v.trim();
    if (trimmed !== "") {
      counts[trimmed] = (counts[trimmed] || 0) + 1;
    }
  });

  const topValues = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([value, count]) => ({ value, count }));

  return {
    topValues,
    cardinality: Object.keys(counts).length,
  };
}

/**
 * Main analyzer function - analyzes entire CSV content
 */
export function analyzeDataset(csvContent: string, fileName: string, targetColumn?: string): DatasetAnalysis {
  const { headers, rows } = parseCSV(csvContent);

  if (headers.length === 0 || rows.length === 0) {
    throw new Error("Invalid CSV: no data found");
  }

  const columns: ColumnInfo[] = headers.map((header, colIndex) => {
    const values = rows.map(row => row[colIndex] || "");
    const nonEmpty = values.filter(v => v.trim() !== "");
    const missingCount = values.length - nonEmpty.length;
    const type = detectColumnType(nonEmpty);

    const columnInfo: ColumnInfo = {
      name: header,
      type,
      uniqueValues: new Set(nonEmpty).size,
      missingCount,
      missingPercent: Math.round((missingCount / values.length) * 100 * 100) / 100,
      sampleValues: nonEmpty.slice(0, 5),
    };

    // Add type-specific stats
    if (type === "numeric") {
      const numericValues = nonEmpty
        .map(v => parseFloat(v))
        .filter(v => !isNaN(v));
      if (numericValues.length > 0) {
        columnInfo.numericStats = calcNumericStats(numericValues);
      }
    } else if (type === "categorical" || type === "boolean") {
      columnInfo.categoricalStats = calcCategoricalStats(nonEmpty);
    }

    return columnInfo;
  });

  // Identify column categories
  const numericColumns = columns.filter(c => c.type === "numeric").map(c => c.name);
  const categoricalColumns = columns.filter(c => c.type === "categorical" || c.type === "boolean").map(c => c.name);

  // ID columns typically have high cardinality or "id" in name
  const idColumns = columns.filter(c => 
    c.name.toLowerCase().includes("id") ||
    c.name.toLowerCase() === "key" ||
    c.name.toLowerCase() === "uuid" ||
    (c.uniqueValues > rows.length * 0.9 && c.type === "categorical")
  ).map(c => c.name);

  // Features = all columns except target and ID columns
  const target = targetColumn || columns[columns.length - 1].name;
  const features = columns
    .filter(c => !idColumns.includes(c.name) && c.name !== target)
    .map(c => c.name);

  // Missing values summary
  const columnsWithMissing = columns.filter(c => c.missingCount > 0);
  const worstColumn = columnsWithMissing.sort((a, b) => b.missingPercent - a.missingPercent)[0];
  const totalMissing = columns.reduce((sum, c) => sum + c.missingCount, 0);

  return {
    fileName,
    rowCount: rows.length,
    columnCount: columns.length,
    columns,
    targetColumn: target,
    missingValuesSummary: {
      totalMissing,
      columnsWithMissing: columnsWithMissing.length,
      worstColumn: worstColumn?.name || "None",
      missingPercent: totalMissing > 0 ? Math.round((totalMissing / (rows.length * columns.length)) * 100 * 100) / 100 : 0,
    },
    numericColumns,
    categoricalColumns,
    idColumns,
    features,
  };
}

/**
 * Analyze a single column (for quick checks)
 */
export function analyzeColumn(values: string[]): ColumnInfo {
  const type = detectColumnType(values);
  const nonEmpty = values.filter(v => v.trim() !== "");
  const missingCount = values.length - nonEmpty.length;

  const columnInfo: ColumnInfo = {
    name: "",
    type,
    uniqueValues: new Set(nonEmpty).size,
    missingCount,
    missingPercent: Math.round((missingCount / values.length) * 100 * 100) / 100,
    sampleValues: nonEmpty.slice(0, 5),
  };

  if (type === "numeric") {
    const numericValues = nonEmpty.map(v => parseFloat(v)).filter(v => !isNaN(v));
    if (numericValues.length > 0) {
      columnInfo.numericStats = calcNumericStats(numericValues);
    }
  } else if (type === "categorical" || type === "boolean") {
    columnInfo.categoricalStats = calcCategoricalStats(nonEmpty);
  }

  return columnInfo;
}

export default { analyzeDataset, analyzeColumn };