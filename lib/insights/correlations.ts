import { CorrelationResult } from "@/types/insights";
import { DatasetAnalysis } from "@/lib/ml/analyzer";

interface CSVDataLike {
  headers: string[];
  rows: string[][];
}

export function pearsonCorrelation(x: number[], y: number[]): number {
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

export function computeCorrelations(
  csvData: CSVDataLike,
  analysis: { numericColumns: string[] }
): CorrelationResult[] {
  const results: CorrelationResult[] = [];
  const numericCols = analysis.numericColumns;
  if (numericCols.length < 2) return [];

  const numericData: Record<string, number[]> = {};
  numericCols.forEach(col => {
    const idx = csvData.headers.indexOf(col);
    numericData[col] = csvData.rows
      .map(row => parseFloat(row[idx]))
      .filter(v => !isNaN(v));
  });

  for (let i = 0; i < numericCols.length; i++) {
    for (let j = i + 1; j < numericCols.length; j++) {
      const score = pearsonCorrelation(
        numericData[numericCols[i]],
        numericData[numericCols[j]]
      );
      if (!isNaN(score)) {
        results.push({
          columnA: numericCols[i],
          columnB: numericCols[j],
          score,
        });
      }
    }
  }

  return results.sort((a, b) => Math.abs(b.score) - Math.abs(a.score));
}

export function getCorrelationColor(score: number): string {
  const abs = Math.abs(score);
  if (abs < 0.2) return "rgba(255,255,255,0.1)";
  if (abs < 0.4) return score > 0
    ? "rgba(59,130,246,0.3)" : "rgba(239,68,68,0.3)";
  if (abs < 0.6) return score > 0
    ? "rgba(59,130,246,0.5)" : "rgba(239,68,68,0.5)";
  if (abs < 0.8) return score > 0
    ? "rgba(59,130,246,0.7)" : "rgba(239,68,68,0.7)";
  return score > 0
    ? "rgba(59,130,246,0.9)" : "rgba(239,68,68,0.9)";
}
